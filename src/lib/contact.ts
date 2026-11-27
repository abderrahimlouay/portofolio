/**
 * Contact form logic, shared by the on-demand /contact/ page (runs in the Worker):
 * validation, a signed timestamp that enforces a minimum fill time without JS, and delivery
 * through the Resend API. No storage: the message goes straight to your inbox.
 */
import type { UiKey } from "@/i18n/index.ts";

export interface ContactFields {
  name: string;
  email: string;
  message: string;
}
export type FieldErrors = Partial<Record<keyof ContactFields, UiKey>>;

const EMAIL = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/;

export function readFields(form: FormData): ContactFields {
  const get = (k: string) => String(form.get(k) ?? "").trim();
  return { name: get("name"), email: get("email"), message: get("message") };
}

export function validate(f: ContactFields): FieldErrors {
  const e: FieldErrors = {};
  if (!f.name) e.name = "contact.err.nameRequired";
  else if (f.name.length > 100) e.name = "contact.err.nameLong";
  if (!f.email) e.email = "contact.err.emailRequired";
  else if (f.email.length > 254 || !EMAIL.test(f.email)) e.email = "contact.err.emailInvalid";
  if (f.message.length < 10) e.message = "contact.err.messageShort";
  else if (f.message.length > 5000) e.message = "contact.err.messageLong";
  return e;
}

// ---- minimum fill time: the page embeds "<issued-at>.<hmac>" in a hidden field ----

const enc = new TextEncoder();
async function hmac(secret: string, data: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(data)));
  return Array.from(sig, (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function issueToken(secret: string, now = Date.now()): Promise<string> {
  return `${now}.${await hmac(secret, String(now))}`;
}

export type TokenCheck = "ok" | "invalid" | "tooFast" | "expired";
export async function checkToken(
  token: string,
  secret: string,
  now = Date.now(),
  minMs = 3000,
  maxMs = 24 * 60 * 60 * 1000,
): Promise<TokenCheck> {
  const [ts, sig] = token.split(".");
  if (!ts || !sig || !/^\d+$/.test(ts)) return "invalid";
  const expected = await hmac(secret, ts);
  // compare without early exit
  let diff = expected.length ^ sig.length;
  for (let i = 0; i < expected.length; i++)
    diff |= expected.charCodeAt(i) ^ (sig.charCodeAt(i) || 0);
  if (diff !== 0) return "invalid";
  const age = now - Number(ts);
  if (age < minMs) return "tooFast";
  if (age > maxMs || age < -60_000) return "expired";
  return "ok";
}

// ---- delivery ----

export interface MailEnv {
  RESEND_API_KEY?: string;
  CONTACT_TO?: string;
  CONTACT_FROM?: string;
}

export function resendPayload(env: Required<MailEnv>, f: ContactFields, siteName: string) {
  return {
    from: env.CONTACT_FROM,
    to: [env.CONTACT_TO],
    reply_to: f.email,
    subject: `${siteName} · message from ${f.name.replace(/[\r\n]+/g, " ")}`,
    text: `${f.message}\n\n--\n${f.name} <${f.email}>`,
  };
}

export async function sendMail(
  env: MailEnv,
  f: ContactFields,
  siteName: string,
  fetchImpl: typeof fetch = fetch,
): Promise<boolean> {
  if (!env.RESEND_API_KEY || !env.CONTACT_TO || !env.CONTACT_FROM) return false;
  const res = await fetchImpl("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(resendPayload(env as Required<MailEnv>, f, siteName)),
  });
  return res.ok;
}
