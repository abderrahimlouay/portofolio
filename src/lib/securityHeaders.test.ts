import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { securityHeaders } from "./securityHeaders.ts";

const file = readFileSync(new URL("../../public/_headers", import.meta.url), "utf8");
const inFile = Object.fromEntries(
  [...file.matchAll(/^\s+([A-Za-z-]+):\s*(.+)$/gm)].map((m) => [m[1], (m[2] ?? "").trim()]),
);
assert.deepEqual(inFile, securityHeaders, "public/_headers matches src/lib/securityHeaders.ts");
assert.ok(!("Cross-Origin-Opener-Policy" in securityHeaders), "COOP would break the editor login");
console.log("security headers: static and Worker responses match");
