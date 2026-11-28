// Post new feed items to Telegram (and optionally Discord / Mastodon) after a deploy.
// Run by .github/workflows/announce.yml; off unless the repo variable ANNOUNCE=true.
//
//   node scripts/announce.mjs [feed.xml ...]   (default: the English and Arabic feeds)
//
// State: .announce/announced.json (kept in the Actions cache) lists links already announced.
// First run with no state: records everything as announced and posts nothing, so turning the
// job on never floods the channel with old items.
//
// Adding a network: write a provider below ({ name, enabled(env), send(item, env) }) and add
// its secrets to the workflow. Bluesky needs a login session + link facets, so it's left as a
// documented TODO rather than half-done.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { telegramText } from "../src/lib/announce.ts";

const STATE = ".announce/announced.json";

const decode = (s) =>
  s
    .replace(/^<!\[CDATA\[([\s\S]*)\]\]>$/, "$1")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&amp;/g, "&")
    .trim();

/** Minimal RSS parser for our own feed: title, link, description, categories. */
export function parseFeed(xml) {
  const lang = (/<language>([^<]+)<\/language>/.exec(xml)?.[1] ?? "en").slice(0, 2);
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, body]) => {
    const one = (tag) => decode(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`).exec(body)?.[1] ?? "");
    const cats = [...body.matchAll(/<category>([\s\S]*?)<\/category>/g)].map((m) => decode(m[1]));
    const link = one("link");
    const kind = /\/projects\//.test(link) ? "project" : "post";
    return {
      kind,
      title: one("title"),
      summary: one("description"),
      url: link,
      // first category is the kind label, posts then have their category before the tags
      tags: cats.slice(kind === "post" ? 2 : 1),
      date: one("pubDate"),
      lang: lang === "ar" ? "ar" : "en",
    };
  });
}

/** Items not announced yet, oldest first. */
export function newItems(items, announced) {
  const seen = new Set(announced);
  return items.filter((i) => !seen.has(i.url)).reverse();
}

export const providers = [
  {
    name: "telegram",
    enabled: (env) => env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID,
    async send(item, env) {
      const res = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: env.TELEGRAM_CHAT_ID,
          text: telegramText(item, item.lang),
        }),
      });
      if (!res.ok) throw new Error(`Telegram: ${res.status} ${await res.text()}`);
    },
  },
  {
    name: "discord",
    enabled: (env) => env.DISCORD_WEBHOOK_URL,
    async send(item, env) {
      const res = await fetch(env.DISCORD_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: telegramText(item, item.lang) }),
      });
      if (!res.ok) throw new Error(`Discord: ${res.status}`);
    },
  },
  {
    name: "mastodon",
    enabled: (env) => env.MASTODON_URL && env.MASTODON_TOKEN,
    async send(item, env) {
      const res = await fetch(new URL("/api/v1/statuses", env.MASTODON_URL), {
        method: "POST",
        headers: {
          Authorization: `Bearer ${env.MASTODON_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: telegramText(item, item.lang).slice(0, 500) }),
      });
      if (!res.ok) throw new Error(`Mastodon: ${res.status}`);
    },
  },
];

/** Wait until the new page is live (Cloudflare may still be deploying). */
async function waitUntilLive(url, timeoutMs = 10 * 60_000) {
  const until = Date.now() + timeoutMs;
  while (Date.now() < until) {
    try {
      const res = await fetch(url, { method: "HEAD", redirect: "follow" });
      if (res.ok) return true;
    } catch {}
    await new Promise((r) => setTimeout(r, 20_000));
  }
  return false;
}

async function main() {
  const feeds = process.argv.slice(2).length
    ? process.argv.slice(2)
    : ["dist/client/rss.xml", "dist/client/ar/rss.xml"];
  const items = feeds.filter(existsSync).flatMap((f) => parseFeed(readFileSync(f, "utf8")));
  const env = process.env;
  const active = providers.filter((p) => p.enabled(env));

  if (!existsSync(STATE)) {
    mkdirSync(dirname(STATE), { recursive: true });
    writeFileSync(
      STATE,
      JSON.stringify(
        items.map((i) => i.url),
        null,
        2,
      ),
    );
    console.log(`First run: recorded ${items.length} existing items; nothing posted.`);
    return;
  }
  const announced = JSON.parse(readFileSync(STATE, "utf8"));
  const fresh = newItems(items, announced);
  console.log(
    `${fresh.length} new item(s); providers: ${active.map((p) => p.name).join(", ") || "none"}`,
  );
  if (!active.length) return; // keep them unannounced until a provider is configured

  for (const item of fresh) {
    if (!(await waitUntilLive(item.url))) {
      console.log(`Not live yet, will retry next run: ${item.url}`);
      continue;
    }
    for (const p of active) await p.send(item, env);
    announced.push(item.url);
    writeFileSync(STATE, JSON.stringify(announced, null, 2));
    console.log(`Announced: ${item.title}`);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
}
