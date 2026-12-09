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

export type MilestoneKind = 'info' | 'registration' | 'event';
export type Milestone = {
  kind: MilestoneKind;
  /** Full sentence for the home strip, e.g. "Summer Camp registration, April 4–10, 2027". */
  text: string;
  /** Short status for a program card, e.g. "Registration · April 4–10, 2027". */
  short: string;
  accent: string;
  href: string;
  sort: string;
};

export const milestoneKindLabels: Record<MilestoneKind, string> = {
  info: 'Details',
  registration: 'Registration',
  event: 'Event',
};

export function nextMilestone(season: Season, program: string, accent: string, href: string): Milestone | undefined {
  const { registrations, events, infoReleaseMonth } = season.data;
  if (['archived', 'completed'].includes(season.data.status)) return undefined;
  const base = { accent, href };
  const open = registrations.find((r) => r.status === 'open');
  if (open) {
    const until = open.closesOn ? ` until ${formatDate(open.closesOn)}` : ' now';
    return { ...base, kind: 'registration', text: `${program} registration open${until}`, short: `Registration open${until}`, sort: open.closesOn ?? '0000' };
  }
  const win = registrations.find((r) => r.opensOn);
  if (win?.opensOn) {
    const when = win.closesOn ? formatRange(win.opensOn, win.closesOn) : `opens ${formatDate(win.opensOn)}`;
    return { ...base, kind: 'registration', text: `${program} registration, ${when}`, short: `Registration · ${when}`, sort: win.opensOn };
  }
  const dated = events.find((e) => e.date || e.startDate);
  if (dated) {
    const when = dated.startDate && dated.endDate ? formatRange(dated.startDate, dated.endDate) : formatDate(dated.date!);
    return { ...base, kind: 'event', text: `${program}, ${when}`, short: `${dated.label} · ${when}`, sort: dated.date ?? dated.startDate! };
  }
  if (infoReleaseMonth) {
    const when = formatMonth(infoReleaseMonth);
    return { ...base, kind: 'info', text: `${program} details expected in ${when}`, short: `Details expected in ${when}`, sort: `${infoReleaseMonth}-00` };
  }
  const monthOnly = events.find((e) => e.month);
  if (monthOnly?.month) {
    const when = formatMonth(monthOnly.month);
    return { ...base, kind: 'event', text: `${program} ${monthOnly.label.toLowerCase()}, ${when}`, short: `${monthOnly.label} · ${when}`, sort: `${monthOnly.month}-00` };
  }
  return undefined;
}
