const DAY = 86_400_000;

/** True while `date` is less than `days` days old relative to `now`. Future dates count as new. */
export function isNew(date: Date, now: Date = new Date(), days = 14): boolean {
  return now.getTime() - date.getTime() < days * DAY;
}

/** Epoch ms after which an item stops being "new" (lets the client hide stale badges). */
export function newUntil(date: Date, days = 14): number {
  return date.getTime() + days * DAY;
}
