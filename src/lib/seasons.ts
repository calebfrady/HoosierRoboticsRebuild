import type { CollectionEntry } from 'astro:content';
import { formatDate, formatMonth, formatRange } from './dates';

export type Season = CollectionEntry<'seasons'>;
export type Registration = Season['data']['registrations'][number];
export type SeasonEvent = Season['data']['events'][number];

export const registrationLabels: Record<Registration['status'], string> = {
  'not-announced': 'Registration not yet announced',
  upcoming: 'Registration opens soon',
  open: 'Registration open',
  closed: 'Registration closed',
  'by-request': 'Available by request',
};

/** Plain-language description of a registration window. Never invents a date. */
export function describeRegistration(reg: Registration): string {
  if (reg.opensOn && reg.closesOn) return `Registration window: ${formatRange(reg.opensOn, reg.closesOn)}`;
  if (reg.opensOn) return `Registration opens ${formatDate(reg.opensOn)}`;
  if (reg.closesOn) return `Registration closes ${formatDate(reg.closesOn)}`;
  return registrationLabels[reg.status];
}

/** Human-readable date text for an event. */
export function describeEvent(ev: SeasonEvent): string {
  if (ev.startDate && ev.endDate) return formatRange(ev.startDate, ev.endDate);
  if (ev.date) return formatDate(ev.date);
  if (ev.month) return formatMonth(ev.month);
  return '';
}

/** Machine-readable value for the event's <time> element, when a single value fits. */
export function eventDateTime(ev: SeasonEvent): string | undefined {
  if (ev.date) return ev.date;
  if (ev.month) return ev.month;
  return undefined;
}

export const seasonStatusLabels: Record<Season['data']['status'], string> = {
  upcoming: 'Coming up',
  announced: 'Announced',
  open: 'Open now',
  closed: 'Closed',
  completed: 'Completed',
  archived: 'Archive',
};

/** Pick the one featured season for a program, falling back to the newest year. */
export function featuredSeason(seasons: Season[], programId: string): Season | undefined {
  const mine = seasons.filter((s) => s.data.program.id === programId);
  return mine.find((s) => s.data.featured) ?? mine.sort((a, b) => b.data.year - a.data.year)[0];
}

const MON_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const monthName = (iso: string) => MON_SHORT[Number(iso.slice(5, 7)) - 1];
const shortDay = (iso: string) => `${monthName(iso)} ${Number(iso.slice(8, 10))}`;
const shortRange = (a: string, b: string) =>
  a.slice(0, 7) === b.slice(0, 7) ? `${monthName(a)} ${Number(a.slice(8, 10))}–${Number(b.slice(8, 10))}` : `${shortDay(a)} – ${shortDay(b)}`;

export type StatusChip = { label: string; tone: 'open' | 'upcoming' | 'info' | 'closed' };

/** The one explicit status chip for a season's hero. Never inferred from today's date. */
export function seasonStatusChip(season: Season): StatusChip | undefined {
  const { registrations, infoReleaseMonth, infoReleaseDate, status, events } = season.data;
  const open = registrations.find((r) => r.status === 'open');
  if (open) return { label: 'Registration open', tone: 'open' };
  const upcoming = registrations.find((r) => r.status === 'upcoming' && r.opensOn);
  if (upcoming?.opensOn) return { label: `Opens ${shortDay(upcoming.opensOn).replace(/^(\w+) /, (_, m) => fullMonth(m) + ' ')}`, tone: 'upcoming' };
  if (infoReleaseDate) return { label: `Details ${formatDate(infoReleaseDate)}`, tone: 'info' };
  if (infoReleaseMonth) return { label: `Details in ${formatMonth(infoReleaseMonth).replace(/ \d{4}$/, '')}`, tone: 'info' };
  const monthOnly = events.find((e) => e.month);
  if (monthOnly?.month) return { label: `${monthOnly.label} in ${formatMonth(monthOnly.month).replace(/ \d{4}$/, '')}`, tone: 'info' };
  if (status === 'archived' || status === 'completed' || status === 'closed') return { label: 'Closed', tone: 'closed' };
  return undefined;
}

function fullMonth(short: string): string {
  const i = MON_SHORT.indexOf(short);
  return ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][i] ?? short;
}

export type Milestone = { label: string; when: string; accent: string; href: string; sort: string };

/** Short "Coming up" line per season, e.g. "Camp registration · Apr 4–10". Only from active records. */
export function nextMilestone(season: Season, programShort: string, accent: string, href: string): Milestone | undefined {
  const { registrations, events, infoReleaseMonth } = season.data;
  if (['archived', 'completed'].includes(season.data.status)) return undefined;
  const open = registrations.find((r) => r.status === 'open');
  if (open) return { label: `${programShort} registration`, when: open.closesOn ? `open until ${shortDay(open.closesOn)}` : 'open now', accent, href, sort: open.closesOn ?? '0000' };
  const win = registrations.find((r) => r.opensOn);
  if (win?.opensOn) return { label: `${programShort} registration`, when: win.closesOn ? shortRange(win.opensOn, win.closesOn) : shortDay(win.opensOn), accent, href, sort: win.opensOn };
  const dated = events.find((e) => e.date || e.startDate);
  if (dated) {
    const when = dated.startDate && dated.endDate ? shortRange(dated.startDate, dated.endDate) : shortDay(dated.date!);
    return { label: programShort === dated.label ? programShort : `${programShort}`, when, accent, href, sort: dated.date ?? dated.startDate! };
  }
  if (infoReleaseMonth) return { label: `${programShort} details`, when: monthName(infoReleaseMonth), accent, href, sort: `${infoReleaseMonth}-00` };
  const monthOnly = events.find((e) => e.month);
  if (monthOnly?.month) return { label: `${programShort} ${monthOnly.label.toLowerCase()}`, when: monthName(monthOnly.month), accent, href, sort: `${monthOnly.month}-00` };
  return undefined;
}
