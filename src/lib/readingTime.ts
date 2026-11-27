/** Minutes to read a Markdown/MDX body: ~220 words per minute, code and markup ignored. */
export function readingMinutes(body: string, wpm = 220): number {
  const text = body
    .replace(/```[\s\S]*?```/g, " ") // fenced code
    .replace(/^(import|export) .*$/gm, " ") // MDX imports/exports
    .replace(/<[^>]+>/g, " ") // tags and components
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1") // keep link and image text
    .replace(/[#>*_`~|-]/g, " ");
  const words = text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  return Math.max(1, Math.round(words / wpm));
}
