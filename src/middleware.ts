/** Adds the security headers to pages the Worker renders on demand (see lib/securityHeaders.ts). */
import { defineMiddleware } from "astro:middleware";
import { securityHeaders } from "@/lib/securityHeaders.ts";

export const onRequest = defineMiddleware(async (_context, next) => {
  const response = await next();
  for (const [name, value] of Object.entries(securityHeaders))
    if (!response.headers.has(name)) response.headers.set(name, value);
  return response;
});
