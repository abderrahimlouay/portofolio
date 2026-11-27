/**
 * GitHub OAuth for the Decap CMS editor at /admin, served by the same Worker:
 *   /api/oauth/auth      → redirect to GitHub (with a random state stored in a cookie)
 *   /api/oauth/callback  → check state, swap the code for a token, hand it to the editor window
 * The token is only ever posted to this site's own origin.
 */
export const STATE_COOKIE = "decap_oauth_state";
/** Enough to edit a public repo's content. */
export const SCOPE = "public_repo,user:email";

export function authorizeUrl(clientId: string, redirectUri: string, state: string): string {
  const u = new URL("https://github.com/login/oauth/authorize");
  u.searchParams.set("client_id", clientId);
  u.searchParams.set("redirect_uri", redirectUri);
  u.searchParams.set("scope", SCOPE);
  u.searchParams.set("state", state);
  return u.href;
}

export function randomState(): string {
  const b = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
}

export function readCookie(header: string | null, name: string): string | undefined {
  for (const part of (header ?? "").split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return decodeURIComponent(v.join("="));
  }
  return undefined;
}

/**
 * The page shown in the login popup. Decap's handshake: the popup says "authorizing:github",
 * the editor answers, then the popup sends "authorization:github:<status>:<json>".
 */
export function callbackHtml(
  status: "success" | "error",
  content: Record<string, string>,
  origin: string,
): string {
  const message = `authorization:github:${status}:${JSON.stringify(content)}`;
  const js = JSON.stringify;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Signing in…</title></head>
<body><p>${status === "success" ? "Signed in. You can close this window." : "Sign-in failed. Close this window and try again."}</p>
<script>
(function () {
  var origin = ${js(origin).replace(/</g, "\\u003c")};
  var message = ${js(message).replace(/</g, "\\u003c")};
  function receive(e) {
    if (e.origin !== origin) return;
    window.removeEventListener("message", receive);
    window.opener && window.opener.postMessage(message, origin);
    setTimeout(function () { window.close(); }, 300);
  }
  window.addEventListener("message", receive);
  window.opener && window.opener.postMessage("authorizing:github", origin);
})();
</script></body></html>`;
}

export async function exchangeCode(
  clientId: string,
  clientSecret: string,
  code: string,
  fetchImpl: typeof fetch = fetch,
): Promise<string | undefined> {
  const res = await fetchImpl("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({ client_id: clientId, client_secret: clientSecret, code }),
  });
  if (!res.ok) return undefined;
  const data = (await res.json()) as { access_token?: string };
  return data.access_token;
}
