import { env } from "cloudflare:workers";
import type { APIRoute } from "astro";
import { callbackHtml, exchangeCode, STATE_COOKIE } from "@/lib/oauth.ts";

export const prerender = false;

export const GET: APIRoute = async ({ url, cookies }) => {
  const html = (status: "success" | "error", content: Record<string, string>) =>
    new Response(callbackHtml(status, content, url.origin), {
      status: status === "success" ? 200 : 400,
      headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
    });

  const expected = cookies.get(STATE_COOKIE)?.value;
  cookies.delete(STATE_COOKIE, { path: "/api/oauth/" });
  const code = url.searchParams.get("code");
  if (!code || !expected || url.searchParams.get("state") !== expected)
    return html("error", { message: "Invalid sign-in state. Please try again." });
  if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET)
    return html("error", { message: "OAuth is not configured." });

  const token = await exchangeCode(env.GITHUB_CLIENT_ID, env.GITHUB_CLIENT_SECRET, code);
  return token
    ? html("success", { token, provider: "github" })
    : html("error", { message: "GitHub did not return a token." });
};
