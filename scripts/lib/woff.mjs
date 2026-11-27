// Convert a WOFF 1.0 font to a plain TrueType/OpenType (sfnt) buffer, so build scripts can hand
// Fontsource's .woff files to resvg (which only reads TTF/OTF). WOFF 1.0 is just the sfnt tables,
// each optionally zlib-compressed: decompress them and rebuild the sfnt directory.
// Spec: https://www.w3.org/TR/WOFF/
import { inflateSync } from "node:zlib";

export function woffToSfnt(woff) {
  const buf = Buffer.from(woff);
  if (buf.toString("latin1", 0, 4) !== "wOFF") throw new Error("not a WOFF 1.0 file");
  const flavor = buf.readUInt32BE(4);
  const numTables = buf.readUInt16BE(12);

  const tables = [];
  for (let i = 0; i < numTables; i++) {
    const e = 44 + i * 20;
    const tag = buf.toString("latin1", e, e + 4);
    const offset = buf.readUInt32BE(e + 4);
    const compLength = buf.readUInt32BE(e + 8);
    const origLength = buf.readUInt32BE(e + 12);
    const checksum = buf.readUInt32BE(e + 16);
    const raw = buf.subarray(offset, offset + compLength);
    const data = compLength < origLength ? inflateSync(raw) : Buffer.from(raw);
    if (data.length !== origLength) throw new Error(`table ${tag}: bad length`);
    tables.push({ tag, checksum, data });
  }
  tables.sort((a, b) => (a.tag < b.tag ? -1 : a.tag > b.tag ? 1 : 0));

  const pow2 = 2 ** Math.floor(Math.log2(numTables));
  const header = Buffer.alloc(12 + numTables * 16);
  header.writeUInt32BE(flavor, 0);
  header.writeUInt16BE(numTables, 4);
  header.writeUInt16BE(pow2 * 16, 6);
  header.writeUInt16BE(Math.log2(pow2), 8);
  header.writeUInt16BE(numTables * 16 - pow2 * 16, 10);

  const chunks = [header];
  let offset = header.length;
  tables.forEach((t, i) => {
    const r = 12 + i * 16;
    header.write(t.tag, r, "latin1");
    header.writeUInt32BE(t.checksum, r + 4);
    header.writeUInt32BE(offset, r + 8);
    header.writeUInt32BE(t.data.length, r + 12);
    const padded = Buffer.alloc((t.data.length + 3) & ~3);
    t.data.copy(padded);
    chunks.push(padded);
    offset += padded.length;
  });
  return Buffer.concat(chunks);
}

/**
 * resvg-js 2.6 only loads fonts from files (its `fontBuffers` option is ignored), so convert
 * Fontsource .woff files into TTFs under node_modules/.cache/fonts and return their paths.
 * `specs` are Fontsource file paths like "@fontsource/press-start-2p/files/…-400-normal.woff".
 */
import { createRequire } from "node:module";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";

export function fontFilesFor(specs) {
  // resolve from the project root so this also works when bundled into an Astro endpoint
  const require = createRequire(join(process.cwd(), "package.json"));
  const dir = join(process.cwd(), "node_modules/.cache/fonts");
  mkdirSync(dir, { recursive: true });
  return specs.map((spec) => {
    const out = join(dir, basename(spec).replace(/\.woff$/, ".ttf"));
    if (!existsSync(out)) writeFileSync(out, woffToSfnt(readFileSync(require.resolve(spec))));
    return out;
  });
}
