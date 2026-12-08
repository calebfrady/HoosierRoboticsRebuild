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
