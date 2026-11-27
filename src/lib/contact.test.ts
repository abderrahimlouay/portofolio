import assert from "node:assert/strict";
import {
  checkToken,
  issueToken,
  readFields,
  resendPayload,
  sendMail,
  validate,
} from "./contact.ts";

const ok = { name: "Ada", email: "ada@example.com", message: "Hello, I have a role for you." };
assert.deepEqual(validate(ok), {});
assert.deepEqual(validate({ name: "", email: "", message: "hi" }), {
  name: "contact.err.nameRequired",
  email: "contact.err.emailRequired",
  message: "contact.err.messageShort",
});
for (const bad of ["ada", "ada@", "ada@example", "a b@example.com", "<a>@x.io"])
  assert.equal(validate({ ...ok, email: bad }).email, "contact.err.emailInvalid", bad);
assert.equal(validate({ ...ok, message: "x".repeat(5001) }).message, "contact.err.messageLong");

const fd = new FormData();
fd.set("name", "  Ada  ");
assert.equal(readFields(fd).name, "Ada");
assert.equal(readFields(fd).email, "");

const secret = "s3cret";
const t0 = 1_700_000_000_000;
const token = await issueToken(secret, t0);
assert.equal(await checkToken(token, secret, t0 + 1000), "tooFast");
assert.equal(await checkToken(token, secret, t0 + 5000), "ok");
assert.equal(await checkToken(token, secret, t0 + 2 * 86_400_000), "expired");
assert.equal(await checkToken(token, "other", t0 + 5000), "invalid");
assert.equal(await checkToken(`${t0 - 9000}.${token.split(".")[1]}`, secret, t0 + 5000), "invalid");
assert.equal(await checkToken("garbage", secret), "invalid");

const env = { RESEND_API_KEY: "k", CONTACT_TO: "me@example.com", CONTACT_FROM: "Site <a@b.dev>" };
const p = resendPayload(env, { ...ok, name: "Ada\r\nBcc: x" }, "Site");
assert.ok(!p.subject.includes("\n"), "no header injection through the name");
assert.equal(p.reply_to, ok.email);

let called = 0;
const fakeFetch = (async () => {
  called++;
  return new Response("{}", { status: 200 });
}) as typeof fetch;
assert.equal(await sendMail({}, ok, "Site", fakeFetch), false, "missing config never sends");
assert.equal(called, 0);
assert.equal(await sendMail(env, ok, "Site", fakeFetch), true);
assert.equal(called, 1);
console.log("contact: validation, fill-time token and delivery ok");
