// Shared helpers for text-grid pixel art (icons and avatar).
// A grid is lines of equal length; each character is one pixel. "." is transparent.

/** Parse a grid file into rows, validating its size. */
export function parseGrid(text, { width, height, name = "grid" } = {}) {
  const rows = text
    .replace(/\r/g, "")
    .split("\n")
    .filter((l) => l.length > 0);
  if (height && rows.length !== height)
    throw new Error(`${name}: expected ${height} rows, found ${rows.length}`);
  const w = width ?? rows[0]?.length ?? 0;
  rows.forEach((r, i) => {
    if (r.length !== w) throw new Error(`${name}: row ${i + 1} is ${r.length} wide, expected ${w}`);
  });
  return rows;
}

/**
 * Turn a grid into one SVG path per palette character, merging horizontal runs so a 16×16 icon
 * is a handful of path commands rather than 256 rects. Returns Map<char, pathData>.
 */
export function gridToPaths(rows, transparent = ".") {
  const paths = new Map();
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      let end = x + 1;
      while (end < row.length && row[end] === ch) end++;
      if (ch !== transparent) {
        paths.set(ch, (paths.get(ch) ?? "") + `M${x} ${y}h${end - x}v1h-${end - x}z`);
      }
      x = end;
    }
  });
  return paths;
}
