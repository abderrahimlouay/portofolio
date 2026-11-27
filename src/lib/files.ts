/** Build-time file checks (pages prerender in Node, from the project root). */
import { existsSync } from "node:fs";
import { join } from "node:path";

/** True when public/cv.pdf exists, so "Download CV" never points at a missing file. */
export const hasCv = (): boolean => existsSync(join(process.cwd(), "public", "cv.pdf"));
