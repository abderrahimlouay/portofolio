import { telegramText } from "../src/lib/announce.ts";
import assert from "node:assert/strict";
import { newItems, parseFeed, providers } from "./announce.mjs";

const xml = `<?xml version="1.0"?><rss><channel><language>en</language>
<item><title>Go &amp; Linux</title><link>https://x.dev/blog/go/</link><description>About &lt;b&gt;</description><pubDate>Tue, 03 Feb 2026 00:00:00 GMT</pubDate><category>Article</category><category>Engineering</category><category>Go</category><category>Linux</category></item>
<item><title>Tool</title><link>https://x.dev/projects/tool/</link><description>A tool</description><category>Project</category><category>Python</category></item>
</channel></rss>`;
const items = parseFeed(xml);
assert.equal(items.length, 2);
assert.deepEqual(items[0], {
  kind: "post",
  title: "Go & Linux",
  summary: "About <b>",
  url: "https://x.dev/blog/go/",
  tags: ["Go", "Linux"],
  date: "Tue, 03 Feb 2026 00:00:00 GMT",
  lang: "en",
});
assert.equal(items[1].kind, "project");
assert.deepEqual(items[1].tags, ["Python"]);

assert.deepEqual(
  newItems(items, ["https://x.dev/projects/tool/"]).map((i) => i.title),
  ["Go & Linux"],
);
assert.deepEqual(
  newItems(items, []).map((i) => i.title),
  ["Tool", "Go & Linux"],
  "oldest first",
);

const tg = providers.find((p) => p.name === "telegram");
assert.ok(!tg.enabled({}), "off without secrets");
assert.ok(tg.enabled({ TELEGRAM_BOT_TOKEN: "t", TELEGRAM_CHAT_ID: "c" }));

// Arabic feed: items carry lang "ar", so the message gets the Arabic lead line
const arFeed = `<rss><channel><language>ar</language><item><title>مشروع</title><link>https://x.dev/ar/projects/a/</link><description>وصف</description><category>مشروع</category></item></channel></rss>`;
const [arItem] = parseFeed(arFeed);
assert.equal(arItem.lang, "ar");
assert.match(telegramText(arItem, arItem.lang), /^مشروع جديد: /);
console.log("announce job: feed parsing and new-item detection ok (en + ar)");
