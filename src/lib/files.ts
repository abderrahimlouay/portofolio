/** Build-time file checks (pages prerender in Node, from the project root). */
import { existsSync } from "node:fs";
import { join } from "node:path";
import { site } from "@/config/site.ts";

/** True when the CV (public/cv.pdf by default) exists, so "Download CV" never points at a missing file. */
export const hasCv = (): boolean => existsSync(join(process.cwd(), "public", site.cv));
