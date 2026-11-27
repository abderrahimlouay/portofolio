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

## Edit the pixel icons

Each icon is a 16×16 text grid in `icons/<name>.txt` (`#` = ink, `.` = empty). `pnpm icons`
(also run before dev, build and check) turns them into `src/icons/generated.ts`.
Use one with `<PixelIcon name="home" />`.

## Licences

- **Code:** MIT, see [`LICENSE`](./LICENSE).
- **Articles, project write-ups, the avatar and the CV:** all rights reserved, see
  [`CONTENT-LICENSE.md`](./CONTENT-LICENSE.md).
- **Fonts:** Press Start 2P, IBM Plex Sans / Mono (SIL OFL 1.1), self-hosted via Fontsource.
