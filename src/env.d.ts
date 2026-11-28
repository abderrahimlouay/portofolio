/** Secrets and settings the Worker reads (set with `wrangler secret put`, or .dev.vars locally). */
declare module "cloudflare:workers" {
  export const env: {
    /** GitHub OAuth app for the /admin editor login */
    GITHUB_CLIENT_ID?: string;
    GITHUB_CLIENT_SECRET?: string;
    /** Resend delivery for the contact form */
    RESEND_API_KEY?: string;
    CONTACT_TO?: string;
    CONTACT_FROM?: string;
    /** signs the contact form's fill-time token */
    CONTACT_SECRET?: string;
    /** the built static files (added by the adapter); used to serve 404.html from on-demand routes */
    ASSETS?: { fetch(input: Request | URL | string): Promise<Response> };
  };
}
