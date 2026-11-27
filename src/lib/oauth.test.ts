import assert from "node:assert/strict";
import { authorizeUrl, callbackHtml, exchangeCode, randomState, readCookie } from "./oauth.ts";

const u = new URL(authorizeUrl("id", "https://x.dev/api/oauth/callback", "abc"));
assert.equal(u.searchParams.get("client_id"), "id");
assert.equal(u.searchParams.get("state"), "abc");
assert.match(randomState(), /^[0-9a-f]{32}$/);
assert.notEqual(randomState(), randomState());

assert.equal(readCookie("a=1; decap_oauth_state=xyz; b=2", "decap_oauth_state"), "xyz");
assert.equal(readCookie(null, "a"), undefined);

const html = callbackHtml("success", { token: "t</script>", provider: "github" }, "https://x.dev");
assert.ok(!html.includes("t</script>"), "token can't break out of the script");
assert.ok(html.includes('var origin = "https://x.dev"'), "only posts to our own origin");
assert.ok(!html.includes('"*"'), "never posts to any origin");

const fake = (async () => Response.json({ access_token: "tok" })) as typeof fetch;
assert.equal(await exchangeCode("id", "secret", "code", fake), "tok");
const fail = (async () => new Response("", { status: 500 })) as typeof fetch;
assert.equal(await exchangeCode("id", "secret", "code", fail), undefined);
console.log("oauth: authorize URL, state cookie, safe callback page ok");
