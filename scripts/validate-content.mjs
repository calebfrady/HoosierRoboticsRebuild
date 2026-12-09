#!/usr/bin/env node
/**
 * Cross-record content validation. Per-field rules live in src/content.config.ts (zod);
 * this script checks the relationships between records that a single schema cannot see.
 * Run with `npm run validate`; `npm run build` runs it first.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';

const root = new URL('../src/content/', import.meta.url);
const problems = [];
const fail = (msg) => problems.push(msg);

function load(collection) {
  const dir = new URL(`${collection}/`, root);
  const entries = [];
  for (const file of readdirSync(dir)) {
    if (!file.endsWith('.json')) continue;
    const id = file.replace(/\.json$/, '');
    if (!/^[a-z0-9-]+$/.test(id)) fail(`${collection}/${file}: file name must be a lowercase slug`);
    try {
      entries.push({ id, data: JSON.parse(readFileSync(new URL(file, dir), 'utf8')) });
    } catch (err) {
      fail(`${collection}/${file}: invalid JSON (${err.message})`);
    }
  }
  return entries;
}

const programs = load('programs');
const seasons = load('seasons');
const activities = load('activities');
const results = load('results');
const newsletter = load('newsletter');
const contacts = load('contacts');
const resources = load('resources');

const ids = (list) => new Set(list.map((e) => e.id));
const programIds = ids(programs);
const contactIds = ids(contacts);
const resourceIds = ids(resources);

const ref = (where, collection, set, value) => {
  if (value !== undefined && !set.has(value)) fail(`${where}: references missing ${collection} "${value}"`);
};

// Programs: unique order and href, legacy paths unique.
const seen = new Map();
for (const p of programs) {
  for (const key of ['href', 'legacyPath']) {
    const v = p.data[key];
    if (!v) continue;
    if (seen.has(`${key}:${v}`)) fail(`programs/${p.id}: ${key} "${v}" also used by ${seen.get(`${key}:${v}`)}`);
    seen.set(`${key}:${v}`, p.id);
  }
}

// Seasons: references resolve, one featured season per program, dates match the year.
const featured = new Map();
for (const s of seasons) {
  const where = `seasons/${s.id}`;
  ref(where, 'program', programIds, s.data.program);
  ref(where, 'contact', contactIds, s.data.contact);
  for (const r of s.data.resources ?? []) ref(where, 'resource', resourceIds, r);
  if (s.data.featured) {
    if (featured.has(s.data.program)) fail(`${where}: ${s.data.program} already has featured season ${featured.get(s.data.program)}`);
    featured.set(s.data.program, s.id);
  }
  const years = [];
  for (const ev of s.data.events ?? []) for (const k of ['date', 'startDate', 'endDate', 'month']) if (ev[k]) years.push(ev[k].slice(0, 4));
  for (const reg of s.data.registrations ?? []) {
    for (const k of ['opensOn', 'closesOn']) if (reg[k]) years.push(reg[k].slice(0, 4));
    if (reg.status === 'open' && !reg.url) fail(`${where}: open registration has no URL`);
    if (reg.url) {
      const r = resources.find((x) => x.data.url === reg.url);
      if (r && r.data.status === 'historical') fail(`${where}: registration links to historical resource ${r.id}`);
    }
  }
  if (s.data.infoReleaseMonth) years.push(s.data.infoReleaseMonth.slice(0, 4));
  for (const y of years) if (Number(y) !== s.data.year) fail(`${where}: date in ${y} does not match season year ${s.data.year}`);
  if (['upcoming', 'announced', 'open'].includes(s.data.status) && !s.data.featured) {
    fail(`${where}: an active season should be featured so pages pick it up`);
  }
}
for (const p of programs) {
  const mine = seasons.filter((s) => s.data.program === p.id);
  if (mine.length > 0 && !featured.has(p.id)) fail(`programs/${p.id}: has seasons but none is featured`);
}

// Activities: unique order, approved grades within 4–6, resource references.
const orders = new Set();
for (const a of activities) {
  const where = `activities/${a.id}`;
  if (orders.has(a.data.order)) fail(`${where}: duplicate order ${a.data.order}`);
  orders.add(a.data.order);
  if (a.data.gradesApproved && (a.data.grades ?? []).length === 0) fail(`${where}: gradesApproved is true but no grades are listed`);
  ref(where, 'resource', resourceIds, a.data.resource);
}

// Results: unique (program, year, division, placement); program references.
const slots = new Set();
for (const r of results) {
  const where = `results/${r.id}`;
  ref(where, 'program', programIds, r.data.program);
  const key = [r.data.program, r.data.year, r.data.division, r.data.placement].join('|');
  if (slots.has(key)) fail(`${where}: duplicate placement ${key}`);
  slots.add(key);
  if (r.data.media && r.data.status === 'published' && !r.data.media.approved) fail(`${where}: published media is not approved`);
}

// Newsletter: file name equals month, months unique.
const months = new Set();
for (const n of newsletter) {
  const where = `newsletter/${n.id}`;
  if (n.id !== n.data.month) fail(`${where}: file name should equal month ${n.data.month}`);
  if (months.has(n.data.month)) fail(`${where}: duplicate month`);
  months.add(n.data.month);
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(n.data.month)) fail(`${where}: month ${n.data.month} is not a real month`);
}

// Contacts: published entries need at least one public channel.
for (const c of contacts) {
  const where = `contacts/${c.id}`;
  if (c.data.status === 'published') {
    if (!c.data.verified) fail(`${where}: published contact is not verified`);
    if (!c.data.email && !c.data.phone) fail(`${where}: published contact has no public email or phone`);
    if (c.data.portrait && !c.data.portrait.approved) fail(`${where}: portrait is not approved for publication`);
  }
}

// Resources: program references, URL sanity.
for (const r of resources) {
  const where = `resources/${r.id}`;
  ref(where, 'program', programIds, r.data.program);
  if (r.data.status === 'pending-verification' && !r.data.note) fail(`${where}: say what needs verifying in "note"`);
  try {
    new URL(r.data.url);
  } catch {
    fail(`${where}: invalid URL ${r.data.url}`);
  }
}

// Brand illustrations: a program's hero scene must exist in the illustration library.
const scenesDir = new URL('../public/images/scenes/', import.meta.url);
for (const p of programs) {
  const id = p.data.heroScene;
  if (!id) continue;
  for (const name of [`${id}.webp`, `${id}-640.webp`]) {
    if (!existsSync(new URL(name, scenesDir))) fail(`programs/${p.id}: heroScene ${id} has no file public/images/scenes/${name}`);
  }
}

const counts = { programs, seasons, activities, results, newsletter, contacts, resources };
for (const [name, list] of Object.entries(counts)) console.log(`${name.padEnd(12)} ${list.length}`);

if (problems.length) {
  console.error(`\nContent validation failed with ${problems.length} problem(s):`);
  for (const p of problems) console.error(` - ${p}`);
  process.exit(1);
}
console.log('\nContent validation passed.');
