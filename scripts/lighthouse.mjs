// Lighthouse on the built static site. Usage: pnpm build && pnpm lighthouse [/path/ ...]
// (the article and contact pages need drafts / the Worker: see README "Checks")
// Serves dist/client on a local port, audits each page (mobile, the default), and fails when
// any category scores below 95 (after one retry: a warm-up run and a second try absorb timing
// noise on shared CI machines). Needs Chrome: set CHROME_PATH, or it uses Playwright's Chromium.
import {
  createReadStream,
  existsSync,
  mkdirSync,
  readdirSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { createServer } from "node:http";
import { homedir } from "node:os";
import { extname, join } from "node:path";
import * as chromeLauncher from "chrome-launcher";
import lighthouse from "lighthouse";

const root = new URL("../dist/client/", import.meta.url).pathname;
const pages = process.argv.slice(2).length
  ? process.argv.slice(2)
  : [
      ...["/", "/projects/", "/projects/omicvision/", "/about/", "/blog/", "/search/", "/privacy/"],
      ...[
        "/ar/",
        "/ar/projects/",
        "/ar/projects/omicvision/",
        "/ar/about/",
        "/ar/blog/",
        "/ar/search/",
      ],
    ];
const MIN = 95;
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".xml": "application/xml",
  ".txt": "text/plain",
};

function findChrome() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const base = join(homedir(), ".cache/ms-playwright");
  if (!existsSync(base)) return undefined;
  const dir = readdirSync(base)
    .filter((d) => /^chromium-\d+$/.test(d))
    .sort()
    .pop();
  const bin = dir && join(base, dir, "chrome-linux64/chrome");
  return bin && existsSync(bin) ? bin : undefined;
}

const server = createServer((req, res) => {
  let p = join(root, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (existsSync(p) && statSync(p).isDirectory()) p = join(p, "index.html");
  if (!existsSync(p)) {
    res.writeHead(404, { "content-type": "text/html" });
    return createReadStream(join(root, "404.html"))
      .on("error", () => res.end())
      .pipe(res);
  }
  res.writeHead(200, {
    "content-type": types[extname(p)] ?? "application/octet-stream",
    "cache-control": p.includes("/_astro/") ? "public, max-age=31536000, immutable" : "no-cache",
  });
  createReadStream(p).pipe(res);
});
// LH_ORIGIN audits an already running server instead (e.g. `pnpm preview` for the
// on-demand /contact/ page): LH_ORIGIN=http://localhost:8787 pnpm lighthouse /contact/
if (!process.env.LH_ORIGIN) await new Promise((r) => server.listen(0, r));
const origin = process.env.LH_ORIGIN ?? `http://localhost:${server.address().port}`;

mkdirSync(".lighthouse", { recursive: true });
let failed = false;
// Audit every page in both themes: `--force-dark-mode` makes prefers-color-scheme report dark.
for (const scheme of ["light", "dark"]) {
  const chrome = await chromeLauncher.launch({
    chromePath: findChrome(),
    chromeFlags: [
      "--headless=new",
      "--no-sandbox",
      ...(scheme === "dark" ? ["--force-dark-mode"] : []),
    ],
  });
  const audit = async (page) => {
    const result = await lighthouse(`${origin}${page}`, {
      port: chrome.port,
      output: "html",
      logLevel: "error",
    });
    const scores = Object.fromEntries(
      Object.values(result.lhr.categories).map((c) => [c.id, Math.round(c.score * 100)]),
    );
    return { result, scores, bad: Object.entries(scores).filter(([, s]) => s < MIN) };
  };
  try {
    // Warm-up: the first audit on a fresh machine (CI) runs with a cold browser and disk cache
    // and can score lower on performance. Its result is thrown away.
    await audit(pages[0]);
    for (const page of pages) {
      let { result, scores, bad } = await audit(page);
      // One retry absorbs timing noise; a real regression fails both runs.
      if (bad.length) {
        console.log(`retry ${page} (${scheme}): ${bad.map(([k, v]) => `${k} ${v}`).join(", ")}`);
        ({ result, scores, bad } = await audit(page));
      }
      if (bad.length) failed = true;
      const name = `${page.replace(/\W+/g, "_") || "_"}-${scheme}`;
      writeFileSync(`.lighthouse/${name}.html`, result.report);
      console.log(`${bad.length ? "FAIL" : "PASS"} ${page} (${scheme})`, scores);
      for (const a of Object.values(result.lhr.audits)) {
        if (
          a.score !== null &&
          a.score < 0.9 &&
          a.scoreDisplayMode !== "informative" &&
          a.scoreDisplayMode !== "notApplicable"
        )
          console.log(`   - ${a.id}: ${a.title}`);
      }
    }
  } finally {
    chrome.kill();
  }
}
if (server.listening) server.close();
process.exit(failed ? 1 : 0);
