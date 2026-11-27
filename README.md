# Abderrahim — portfolio & blog

Personal portfolio and blog with an original 16-bit pixel-art look, in English and Arabic.
Built with Astro, TypeScript and plain CSS tokens; deployed to Cloudflare Workers.

> Work in progress: built in stages. This README grows with each stage; the full guide (publishing,
> Arabic, sharing, deployment, secrets) lands in the final stage.

## Run locally

```sh
corepack enable          # once, provides pnpm
pnpm install
pnpm dev                 # http://localhost:4321 · component catalogue at /styleguide/
```

## Checks

| Command           | What it does                                                                                           |
| :---------------- | :----------------------------------------------------------------------------------------------------- |
| `pnpm check`      | `astro check` (types in `.astro` and `.ts`)                                                            |
| `pnpm test`       | every `*.test.ts` / `*.test.mjs`: WCAG contrast of all token pairs, icon grids, i18n, no game wording… |
| `pnpm build`      | production build to `dist/`                                                                            |
| `pnpm lighthouse` | Lighthouse on the built site; fails below 95 in any category                                           |
| `pnpm verify`     | all of the above                                                                                       |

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

## Edit projects and the About page

- **Projects:** one Markdown file per project in `src/content/projects/en/`. The body is the
  overview; the case-study sections come from frontmatter (`role`, `duration`, `features`,
  `challenge`, `solution`, `architecture`, `learned`, `screenshots`, `repoUrl`, `demoUrl`).
  Empty fields are simply not shown. `icon` must be one of the names in `icons/`.
- **About:** `src/content/about/en.md`. The body is the bio; skills, tools, highlights and the
  timeline are lists in the frontmatter.

## Drafts

Content with `draft: true` is hidden everywhere. Preview it locally with `SHOW_DRAFTS=1 pnpm dev`.

## Edit the pixel icons

Each icon is a 16×16 text grid in `icons/<name>.txt` (`#` = ink, `.` = empty). `pnpm gen`
(also run before dev, build and check) turns them into `src/icons/generated.ts`.
Use one with `<PixelIcon name="home" />`.

## Licences

- **Code:** MIT, see [`LICENSE`](./LICENSE).
- **Articles, project write-ups, the avatar and the CV:** all rights reserved, see
  [`CONTENT-LICENSE.md`](./CONTENT-LICENSE.md).
- **Fonts:** Press Start 2P, IBM Plex Sans / Mono (SIL OFL 1.1), self-hosted via Fontsource.
