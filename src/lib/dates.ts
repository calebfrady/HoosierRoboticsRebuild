import { site } from '@data/site';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function parts(iso: string): { y: number; m: number; d: number } {
  const [y, m, d = 1] = iso.split('-').map(Number);
  return { y, m, d };
}

/** "2027-04-08" -> "April 8, 2027". Date-only values never shift with time zones. */
export function formatDate(iso: string): string {
  const { y, m, d } = parts(iso);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}

/** "2027-01" -> "January 2027" */
export function formatMonth(isoMonth: string): string {
  const { y, m } = parts(isoMonth);
  return `${MONTHS[m - 1]} ${y}`;
}

/** "2027-04-04", "2027-04-10" -> "April 4–10, 2027" */
export function formatRange(start: string, end: string): string {
  const a = parts(start);
  const b = parts(end);
  if (a.y === b.y && a.m === b.m) return `${MONTHS[a.m - 1]} ${a.d}–${b.d}, ${a.y}`;
  if (a.y === b.y) return `${MONTHS[a.m - 1]} ${a.d} – ${MONTHS[b.m - 1]} ${b.d}, ${a.y}`;
  return `${formatDate(start)} – ${formatDate(end)}`;
}

/** Machine-readable value for <time datetime>. */
export function dateTimeAttr(iso: string): string {
  return iso;
}

/** Format a wall-clock time in the program's time zone, e.g. "9:00 AM". */
export function formatTime(hours: number, minutes = 0): string {
  const date = new Date(Date.UTC(2000, 0, 1, hours, minutes));
  return new Intl.DateTimeFormat(site.locale, {
    hour: 'numeric',
    minute: minutes ? '2-digit' : undefined,
    timeZone: 'UTC',
  }).format(date);
}
