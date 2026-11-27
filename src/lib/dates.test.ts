import assert from "node:assert/strict";
import { isNew, newUntil } from "./dates.ts";

const now = new Date("2026-11-27T12:00:00Z");
assert.equal(isNew(new Date("2026-11-20"), now), true, "7 days old is new");
assert.equal(isNew(new Date("2026-11-14T12:00:01Z"), now), true, "just under 14 days is new");
assert.equal(isNew(new Date("2026-11-13T12:00:00Z"), now), false, "14 days is no longer new");
assert.equal(isNew(new Date("2026-12-01"), now), true, "future-dated counts as new");
assert.equal(newUntil(new Date(0), 1), 86_400_000);
console.log("dates: ok");
