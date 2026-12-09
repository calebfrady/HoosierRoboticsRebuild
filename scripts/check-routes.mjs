#!/usr/bin/env node
/**
 * Post-deploy route check. Visits every public route on a base URL and fails if any
 * does not return 200, if a legacy path does not redirect to its new home, or if an
 * unknown path does not return 404. Usage:
 *   node scripts/check-routes.mjs https://example.org
 *   npm run check:routes -- http://127.0.0.1:4321
 */
const base = (process.argv[2] ?? 'http://127.0.0.1:4321').replace(/\/$/, '');

const pages = ['/', '/programs', '/dates', '/about', '/lending-library', '/field-trips', '/summer-camp',
  '/science-fair', '/design-challenge', '/newsletter', '/internships', '/contact'];
const redirects = {
  '/lending-library-website-page': '/lending-library',
  '/field-trip-curriculum': '/field-trips',
  '/nswc-crane-science-fair-2026-website': '/science-fair',
  '/onstruction': '/design-challenge',
  '/newsletter-website-page': '/newsletter',
};

const problems = [];
const warnings = [];
const get = (path) => fetch(base + path, { redirect: 'manual', headers: { 'user-agent': 'route-check' } });
// Astro's own preview server answers 404 for trailing-slash variants by design (trailingSlash: 'never').
// Production hosts redirect them (vercel.json: trailingSlash false), so only warn when checking a local preview.
const localPreview = /^https?:\/\/(127\.0\.0\.1|localhost)(:|$)/.test(base);

for (const path of pages) {
  for (const variant of [path, path === '/' ? null : `${path}/`].filter(Boolean)) {
    const res = await get(variant);
    // A trailing-slash request may 200 directly or redirect to the canonical path.
    const slashVariant = variant.endsWith('/') && variant !== '/';
    const ok = res.status === 200 || (slashVariant && [301, 308].includes(res.status));
    if (!ok) (slashVariant && localPreview ? warnings : problems).push(`${variant}: expected 200 or a redirect, got ${res.status}`);
    if (res.status === 200 && !(res.headers.get('content-type') ?? '').includes('text/html')) problems.push(`${variant}: not HTML`);
  }
}

for (const [from, to] of Object.entries(redirects)) {
  const res = await get(from);
  const location = res.headers.get('location') ?? '';
  const redirected = [301, 308].includes(res.status) && location.replace(base, '').replace(/\/$/, '') === to;
  // Astro's static fallback is an HTML meta-refresh page (status 200); accept it when it points at the destination.
  const stub = res.status === 200 && (await res.text()).includes(`url=${to}`);
  if (!redirected && !stub) problems.push(`${from}: expected redirect to ${to}, got ${res.status} ${location}`);
}

const missing = await get('/this-page-does-not-exist');
if (missing.status !== 404) problems.push(`/this-page-does-not-exist: expected 404, got ${missing.status}`);

for (const asset of ['/sitemap-index.xml', '/robots.txt', '/favicon.svg']) {
  const res = await get(asset);
  if (res.status !== 200) problems.push(`${asset}: expected 200, got ${res.status}`);
}

if (warnings.length) {
  console.warn(`Trailing-slash variants not served by the local preview (production redirects them):`);
  for (const w of warnings) console.warn(` - ${w}`);
}
if (problems.length) {
  console.error(`Route check failed against ${base}:`);
  for (const p of problems) console.error(` - ${p}`);
  process.exit(1);
}
console.log(`Route check passed against ${base}: ${pages.length} pages, ${Object.keys(redirects).length} redirects, 404 and assets.`);
