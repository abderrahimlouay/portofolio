# Abderrahim — portfolio & blog

Personal portfolio and blog with an original 16-bit pixel-art look, in English and Arabic.
Built with Astro, TypeScript and plain CSS tokens; deployed to Cloudflare Workers.

**Contents:** [Run locally](#run-locally) · [Deploy](#deploy-cloudflare-workers) ·
[Publish](#publish-an-article-or-a-project) · [English and Arabic](#english-and-arabic) ·
[Sharing](#sharing) · [Contact form](#contact-form) · [Checks](#checks) ·
[Project layout](#project-layout) · [Licences](#licences)

## Run locally

```sh
corepack enable          # once, provides pnpm
pnpm install
pnpm dev                 # http://localhost:4321 · component catalogue at /styleguide/
```

`SHOW_DRAFTS=1 pnpm dev` also shows drafts. `pnpm build && pnpm preview` runs the real Worker
(needed for the contact form) at http://localhost:8787.

## Deploy (Cloudflare Workers)

The site is a Cloudflare Worker: static pages are served as assets, and the Worker itself only
renders the contact page and the editor sign-in. The free plan is enough.

### First deploy, from your machine

1. `pnpm wrangler login` (opens the browser once).
2. `pnpm release` builds and deploys. Wrangler prints your URL:
   `https://abderrahim-portfolio.<your-subdomain>.workers.dev`.
3. Build again with that URL so canonical links, social images, the sitemap and RSS point to it:
   `SITE_URL=https://abderrahim-portfolio.<your-subdomain>.workers.dev pnpm release`.
4. Add the secrets (each command asks for the value):

   ```sh
   pnpm wrangler secret put CONTACT_SECRET     # any long random string: openssl rand -hex 32
   pnpm wrangler secret put RESEND_API_KEY     # contact form, see "Contact form"
   pnpm wrangler secret put CONTACT_TO         # where messages go (your Resend account email)
   pnpm wrangler secret put CONTACT_FROM       # Portfolio <onboarding@resend.dev>
   pnpm wrangler secret put GITHUB_CLIENT_ID   # editor sign-in, see "Editor sign-in"
   pnpm wrangler secret put GITHUB_CLIENT_SECRET
   ```

5. Check the live site: `/`, `/ar/`, send yourself a message from `/contact/`, sign in at
   `/admin/`, and paste a project link into the LinkedIn Post Inspector (see "Sharing").

Secrets stay on Cloudflare across deploys; you only set them again to change them.

### Automatic deploys (pick one)

- **GitHub Actions** (`.github/workflows/ci.yml`): every push to `main` that passes the checks is
  deployed. In Cloudflare, create an API token from the **Edit Cloudflare Workers** template.
  In the repo (Settings → Secrets and variables → Actions) add the secrets
  `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`, and the variables `SITE_URL` and
  `DEPLOY` = `true`.
- **Cloudflare Workers Builds:** in the Cloudflare dashboard, open the Worker → Settings →
  Builds → connect the GitHub repo. Build command `pnpm build`, deploy command
  `npx wrangler deploy`, and add `SITE_URL` as a build variable. Leave `DEPLOY` unset so
  GitHub Actions doesn't deploy as well.

Either way, publishing from `/admin/` merges into `main`, which deploys the change.

### Adding a domain later

Worker → Settings → Domains & Routes → add your domain. Then update `SITE_URL` (repo variable
or build variable), the GitHub OAuth app's homepage and callback URLs, and, to send from your
own address, verify the domain in Resend and change `CONTACT_FROM`.

### What the Worker adds

- **404s:** unknown URLs get the site's 404 page with a real 404 status, in both languages
  (the page carries a short Arabic note and a link to `/ar/`).
- **Security headers** on every response: `nosniff`, a strict referrer policy, no framing,
  a restrictive `Permissions-Policy` and HSTS. They live in `src/lib/securityHeaders.ts` and
  `public/_headers` (a test keeps them in step). Built CSS and JS are cached for a year; pages
  are revalidated on every visit, so a deploy shows up straight away.

## Change the colours

All colours live in `src/styles/tokens.css`: raw palette first, then semantic tokens written as
`light-dark(<light>, <dark>)`. Edit a value and run `pnpm test`: `src/styles/contrast.test.ts`
re-checks every text/background pair against WCAG AA in both themes.

## Edit the avatar

The portrait is a 64×64 text grid: `avatar/grid-neutral.txt`, one character per pixel, colours in
`avatar/palette.json` (`.` is transparent). Expressions are **overlays** of the same size where `.`
keeps the neutral pixel, so editing the neutral face updates every expression:

| File                         | Used for                    |
| :--------------------------- | :-------------------------- |
| `avatar/overlay-smile.txt`   | contact page                |
| `avatar/overlay-puzzled.txt` | 404 page                    |
| `avatar/overlay-blink.txt`   | the blink every few seconds |

`pnpm gen` (also run before dev, build and check) regenerates the inline SVG data, PNGs at 1×/4×/8×
(`public/avatar/`), the favicons, the apple-touch icon and the default social image
(`public/og/default.png`). Generated files are git-ignored.

## English and Arabic

English lives at `/`, Arabic under `/ar/` (right-to-left). Every page exists in both; one file in
`src/pages/[...lang]/` serves both (`lang` is empty for English, `ar` for Arabic).

- **Interface text:** `src/i18n/en.ts` and `src/i18n/ar.ts` (same keys; a test checks none is
  missing). Arabic plurals use all six forms (`zero`, `one`, `two`, `few`, `many`, `other`).
  Numbers and dates use Western digits in both languages.
- **Content:** the same structure per language: `src/content/<collection>/en/…` and `…/ar/…`
  (About and Contact are `en.md` / `ar.md`). A post or project and its translation share a
  `translationKey`; the language switch and the `hreflang` links use it. Without a
  translation, the switch goes to the section in the other language (e.g. `/ar/blog/`).
- **Type:** Arabic headings and labels use [Handjet](https://fonts.google.com/specimen/Handjet)
  (a pixel Arabic face), body text IBM Plex Sans Arabic. Arabic font files only download on
  Arabic pages. Sizes are in `src/styles/tokens.css` (`[lang="ar"]`): Handjet is narrower than
  Press Start 2P, so display text is scaled up with `--display-scale`.
- **Mixed text:** put Latin words straight into Arabic text (`محرك حاويات بلغة Go`); the browser
  orders them correctly. Inside Arabic, write flows with `←` (right to left).
- **Feeds and images:** `/ar/rss.xml`, and social images under `/og/ar/…` with the layout
  mirrored.

## Edit projects and the About page

- **Projects:** one Markdown file per project in `src/content/projects/en/` (Arabic: `…/ar/`). The body is the
  overview; the case-study sections come from frontmatter (`role`, `duration`, `features`,
  `challenge`, `solution`, `architecture`, `learned`, `screenshots`, `repoUrl`, `demoUrl`).
  Empty fields are simply not shown. `icon` must be one of the names in `icons/`.
- **About:** `src/content/about/en.md` (Arabic: `ar.md`). The body is the bio; skills, tools, highlights and the
  timeline are lists in the frontmatter.

## Publish an article or a project

Three ways, all ending in a Markdown file in the repo:

1. **The editor at `/admin/`** (Decap CMS). Write, upload images, then move the entry through
   **Draft → In review → Ready** and publish. Each change is a pull request, merged on publish;
   the push triggers a new deploy. Sign-in needs the GitHub OAuth app (below). To try the editor
   without signing in, run `pnpm cms` and `pnpm dev` together and open
   http://localhost:4321/admin/: it then edits your local files.
2. **A script:** `pnpm new:post "Title"` or `pnpm new:project "Name"` (add `--ar` for Arabic)
   creates a pre-filled file with `draft: true`.
3. **By hand:** add `src/content/blog/en/<slug>.mdx` or `src/content/projects/en/<slug>.md`,
   then push.

Set `draft: false` (or untick **Draft** in the editor) to publish. The new item then appears in
Latest updates, the blog or projects list, search, RSS and the sitemap, gets its own social image
(`/og/blog/<slug>.png`, `/og/projects/<slug>.png`), and is announced on Telegram when that's on.

In articles, `<Callout type="note|tip|warn|success">…</Callout>` and
`<Figure src={img} alt="…" caption="…" />` work without imports. Three or more `##` headings add
a table of contents; code blocks get syntax highlighting and a copy button.

**Site info** in the editor changes your links (email, GitHub, LinkedIn), the CV (uploaded to
`public/`), comments, the About page and the Contact FAQ.

### Editor sign-in (GitHub OAuth)

The Worker serves `/api/oauth/auth/` and `/api/oauth/callback/`, so no extra service is needed.

1. GitHub → Settings → Developer settings → OAuth Apps → **New OAuth App**.
   Homepage URL: your site. Callback URL: `https://<your-site>/api/oauth/callback/`.
2. Copy the client ID and generate a client secret, then:
   `pnpm wrangler secret put GITHUB_CLIENT_ID` and `pnpm wrangler secret put GITHUB_CLIENT_SECRET`.
3. Open `https://<your-site>/admin/` and sign in with GitHub. You need write access to the repo.

The token is only handed to this site's own origin, and the sign-in uses a one-time `state`
cookie. The editor asks for the `public_repo` scope, enough for a public repository.

## Drafts

Content with `draft: true` is hidden everywhere. Preview it locally with `SHOW_DRAFTS=1 pnpm dev`.

## Sharing

- **Share bar** at the top and bottom of every article and project: Share (the phone's share
  sheet, where supported), Copy link, LinkedIn, X, Facebook, WhatsApp, Telegram and email. These are plain links with
  no third-party scripts.
- **Social images:** every article and project gets a 1200×630 card built with resvg at build time
  (layout in `src/lib/og.ts`). After deploying, check a link with the
  [LinkedIn Post Inspector](https://www.linkedin.com/post-inspector/), the
  [Facebook Sharing Debugger](https://developers.facebook.com/tools/debug/) (also used by WhatsApp)
  or by pasting the link into a Telegram chat with yourself. These tools also refresh cached previews.
- **Announcement text:** `pnpm dev` → http://localhost:4321/admin/announce/ shows ready-to-paste
  LinkedIn and X posts for every item, with copy buttons. Set `SITE_URL` first so links point to
  the live site. The page is never built for production.
- **RSS:** `/rss.xml` and `/ar/rss.xml` (articles and projects), linked in the footer as "Subscribe via RSS".

### Telegram auto-announce (off)

`.github/workflows/announce.yml` runs after each push to `main`. It builds the site, compares the
English and Arabic feeds with the items it has already announced (kept in the Actions cache), waits until each new page is live,
then posts it (Arabic items get Arabic text). The first run only records what exists, so old items
are never posted.

1. Create a bot with [@BotFather](https://t.me/BotFather) and add it to your channel as an admin.
2. In the repo: Settings → Secrets and variables → Actions → add the secrets `TELEGRAM_BOT_TOKEN`
   and `TELEGRAM_CHAT_ID` (`@yourchannel` or its numeric id), and the variables `SITE_URL`
   (your live URL) and `ANNOUNCE` = `true`.

Discord (`DISCORD_WEBHOOK_URL`) and Mastodon (`MASTODON_URL`, `MASTODON_TOKEN`) work the same way.
Add another network as a provider in `scripts/announce.mjs`.

## Search

[Pagefind](https://pagefind.app/) indexes articles and projects after every build, with a
separate index per language: `/search/` finds English pages, `/ar/search/` Arabic ones. The
search page loads Pagefind's files only once someone starts typing.

## Contact form

`/contact/` is the one page rendered on demand by the Worker. It works without JavaScript:
server-side validation with an error for each field, a hidden honeypot field, a minimum fill time
(a signed timestamp in the form), and delivery through [Resend](https://resend.com). Nothing is
stored.

Set the secrets with `pnpm wrangler secret put <NAME>`, or put them in `.dev.vars` for
`pnpm preview` (see `.env.example`): `RESEND_API_KEY`, `CONTACT_TO`, `CONTACT_FROM` and
`CONTACT_SECRET`. Until you verify a domain in Resend, it only delivers to your own address, from
`onboarding@resend.dev`.

## Comments (off)

Giscus comments under articles use GitHub Discussions. To turn them on, enable Discussions on the
repo, install the [giscus app](https://github.com/apps/giscus), copy the repo and category IDs
from https://giscus.app into `src/config/site.json` and set `"enabled": true` (or use
**Site info** in the editor). The giscus script loads only when a reader scrolls to the comments.

## Edit the pixel icons

Each icon is a 16×16 text grid in `icons/<name>.txt` (`#` = ink, `.` = empty). `pnpm gen`
(also run before dev, build and check) turns them into `src/icons/generated.ts`.
Use one with `<PixelIcon name="home" />`.

## Checks

| Command           | What it does                                                                                           |
| :---------------- | :----------------------------------------------------------------------------------------------------- |
| `pnpm check`      | `astro check` (types in `.astro` and `.ts`)                                                            |
| `pnpm test`       | every `*.test.ts` / `*.test.mjs`: WCAG contrast of all token pairs, icon grids, i18n, no game wording… |
| `pnpm build`      | production build to `dist/`, then the Pagefind search index                                            |
| `pnpm lighthouse` | Lighthouse on the built site, English and Arabic, light and dark; fails below 95 in any category       |
| `pnpm verify`     | all of the above                                                                                       |

GitHub Actions runs the same checks on every push and pull request (`.github/workflows/ci.yml`)
and keeps the Lighthouse reports as a download for two weeks.

Two pages need more than the static build for Lighthouse:

- **Articles** (while they are drafts): `SHOW_DRAFTS=1 pnpm build && pnpm lighthouse /blog/<slug>/`
- **Contact** (rendered by the Worker): `pnpm build && pnpm preview`, then in another terminal
  `LH_ORIGIN=http://localhost:8787 pnpm lighthouse /contact/ /ar/contact/`

## Project layout

```text
avatar/            the 64×64 portrait as text grids (+ palette)
icons/             16×16 pixel icons as text grids
public/            files served as-is: /admin (editor), _headers, generated avatar and images
scripts/           generators (icons, avatar, social images), new:post, announce, Lighthouse, tests
src/config/        site facts; site.json holds the links the editor changes
src/content/       articles, projects, About, Contact and legal pages, per language
src/i18n/          interface text (en.ts, ar.ts) and language helpers
src/components/    the pixel UI: Panel, PixelButton, PixelIcon, ShareBar, LangSwitch…
src/lib/           logic with tests next to it: content queries, OG cards, contact, OAuth…
src/pages/[...lang]/  every page, once for both languages
src/pages/og/      social images · src/pages/api/oauth/  editor sign-in
src/styles/        tokens (colours, type, both themes), base styles, prose
```

## Licences

- **Code:** MIT, see [`LICENSE`](./LICENSE).
- **Articles, project write-ups, the avatar and the CV:** all rights reserved, see
  [`CONTENT-LICENSE.md`](./CONTENT-LICENSE.md).
- **Fonts:** Press Start 2P, Handjet, IBM Plex Sans / Sans Arabic / Mono (all SIL OFL 1.1),
  self-hosted via Fontsource.
