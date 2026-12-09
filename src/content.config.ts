import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Content contracts for the site. Every record lives as one JSON file under
 * src/content/<collection>/<id>.json. The file name is the stable ID.
 *
 * Calendar values are date-only strings. Month-only announcements use YYYY-MM so a
 * month can be published without inventing a day. Registration state is explicit;
 * it is never inferred from the calendar.
 */

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use a date-only value, YYYY-MM-DD');
const isoMonth = z.string().regex(/^\d{4}-\d{2}$/, 'Use a month-only value, YYYY-MM');
const httpUrl = z.url().refine((u) => /^https?:\/\//.test(u), 'Must be an http(s) URL');
const slug = z.string().regex(/^[a-z0-9-]+$/, 'Lowercase letters, digits and hyphens only');
const publishStatus = z.enum(['published', 'draft']);

const action = z.object({
  label: z.string().min(1),
  href: z.string().min(1),
  external: z.boolean().default(false),
});

const media = z.object({
  src: z.string().min(1),
  alt: z.string(),
  caption: z.string().optional(),
  approved: z.boolean().default(false),
});

const programs = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/programs' }),
  schema: z.object({
    title: z.string().min(1),
    shortTitle: z.string().optional(),
    description: z.string().min(1),
    kind: z.enum(['program', 'resource', 'page']).default('program'),
    group: z.enum(['educators', 'students-families', 'stay-informed']),
    audience: z.array(z.enum(['educators', 'students', 'families', 'everyone'])).min(1),
    href: z.string().min(1),
    legacyPath: z.string().optional(),
    primaryAction: action,
    order: z.number().int().nonnegative(),
    audienceLabel: z.string().min(1),
    icon: z.enum(['ask', 'research', 'plan', 'create', 'improve', 'anchor', 'gear', 'box', 'bus', 'sun', 'flask', 'trophy', 'mail', 'brief', 'users', 'book', 'rocket', 'code', 'cal', 'ext']),
    /** Each program owns ONE process color (Brand Kit §03 rule of one). */
    accent: z.enum(['red', 'orange', 'yellow', 'green', 'blue', 'sky', 'navy']),
    /** Scene id from the brand illustration library, e.g. "1-1". Hero of the program page. */
    heroScene: z.string().regex(/^[1-7]-[1-5]$/).optional(),
    /** Short line for the home and program grid cards. */
    shortDescription: z.string().min(1),
    /** Card call-to-action label. */
    cta: z.string().min(1),
    art: media.optional(),
    status: publishStatus.default('published'),
  }),
});

const registration = z
  .object({
    division: slug.optional(),
    label: z.string().optional(),
    status: z.enum(['not-announced', 'upcoming', 'open', 'closed', 'by-request']),
    url: httpUrl.optional(),
    opensOn: isoDate.optional(),
    closesOn: isoDate.optional(),
    note: z.string().optional(),
  })
  .refine((r) => r.status !== 'open' || Boolean(r.url), {
    message: 'An open registration needs an approved URL',
  })
  .refine((r) => !(r.opensOn && r.closesOn) || r.opensOn <= r.closesOn, {
    message: 'Registration must open before it closes',
  });

const seasonEvent = z
  .object({
    label: z.string().min(1),
    date: isoDate.optional(),
    startDate: isoDate.optional(),
    endDate: isoDate.optional(),
    month: isoMonth.optional(),
    timeNote: z.string().optional(),
  })
  .refine((e) => Boolean(e.date || e.month || (e.startDate && e.endDate)), {
    message: 'An event needs a date, a start and end date, or a month',
  })
  .refine((e) => !(e.startDate && e.endDate) || e.startDate <= e.endDate, {
    message: 'Event start must not be after its end',
  });

const seasons = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/seasons' }),
  schema: z.object({
    program: reference('programs'),
    year: z.number().int().min(2000).max(2100),
    status: z.enum(['upcoming', 'announced', 'open', 'closed', 'completed', 'archived']),
    featured: z.boolean().default(false),
    title: z.string().optional(),
    summary: z.string().optional(),
    infoReleaseMonth: isoMonth.optional(),
    infoReleaseDate: isoDate.optional(),
    events: z.array(seasonEvent).default([]),
    registrations: z.array(registration).default([]),
    location: z.string().optional(),
    contact: reference('contacts').optional(),
    resources: z.array(reference('resources')).default([]),
    pending: z.array(z.string()).default([]),
  }),
});

const activities = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/activities' }),
  schema: z.object({
    title: z.string().min(1),
    grades: z.array(z.number().int().min(4).max(6)).default([]),
    gradesApproved: z.boolean().default(false),
    order: z.number().int().nonnegative(),
    description: z.string().optional(),
    duration: z.string().optional(),
    objective: z.string().optional(),
    image: media.optional(),
    resource: reference('resources').optional(),
    status: publishStatus.default('published'),
  }),
});

const results = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/results' }),
  schema: z.object({
    program: reference('programs'),
    year: z.number().int().min(2000).max(2100),
    division: z.enum(['middle-school', 'high-school']),
    placement: z.number().int().min(1).max(3),
    name: z.string().min(1),
    school: z.string().min(1),
    media: media.optional(),
    status: publishStatus.default('published'),
  }),
});

const newsletter = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/newsletter' }),
  schema: z.object({
    month: isoMonth,
    title: z.string().min(1),
    url: httpUrl,
    summary: z.string().optional(),
    cover: media.optional(),
    status: publishStatus.default('published'),
  }),
});

const contacts = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/contacts' }),
  schema: z
    .object({
      name: z.string().min(1),
      role: z.string().optional(),
      email: z.email().optional(),
      phone: z.string().regex(/^\+1\d{10}$/, 'Use E.164, e.g. +18125551234').optional(),
      topics: z.array(z.string()).default([]),
      order: z.number().int().nonnegative(),
      portrait: media.optional(),
      verified: z.boolean().default(false),
      status: publishStatus.default('draft'),
    })
    .refine((c) => c.status !== 'published' || c.verified, {
      message: 'A published contact must be verified against the authoritative contact sheet',
    }),
});

const resources = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/resources' }),
  schema: z.object({
    title: z.string().min(1),
    url: httpUrl,
    type: z.enum(['catalog', 'pdf', 'form', 'album', 'external', 'social', 'email']),
    description: z.string().optional(),
    program: reference('programs').optional(),
    year: z.number().int().optional(),
    division: z.enum(['middle-school', 'high-school']).optional(),
    status: z.enum(['current', 'historical', 'pending-verification']).default('current'),
    note: z.string().optional(),
  }),
});

export const collections = {
  programs,
  seasons,
  activities,
  results,
  newsletter,
  contacts,
  resources,
};
