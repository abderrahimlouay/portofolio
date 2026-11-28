/**
 * Security headers for every response. Static files get them from public/_headers (Cloudflare
 * reads that file); pages the Worker renders (contact, OAuth) get them from src/middleware.ts.
 * A test keeps the two in step.
 *
 * Not set on purpose: Cross-Origin-Opener-Policy, which would cut the link between /admin and
 * the GitHub sign-in popup (the popup reports back through window.opener).
 */
export const securityHeaders: Record<string, string> = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "DENY",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  "Strict-Transport-Security": "max-age=31536000",
};
