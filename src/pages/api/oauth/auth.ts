import { env } from "cloudflare:workers";
import type { APIRoute } from "astro";
import { authorizeUrl, randomState, STATE_COOKIE } from "@/lib/oauth.ts";

export const prerender = false;

export const GET: APIRoute = ({ url, redirect, cookies }) => {
  if (!env.GITHUB_CLIENT_ID) return new Response("OAuth is not configured.", { status: 500 });
  const state = randomState();
  cookies.set(STATE_COOKIE, state, {
    httpOnly: true,
    secure: url.protocol === "https:",
    sameSite: "lax",
    path: "/api/oauth/",
    maxAge: 600,
  });
  return redirect(
    authorizeUrl(env.GITHUB_CLIENT_ID, new URL("/api/oauth/callback/", url).href, state),
    302,
  );
};
