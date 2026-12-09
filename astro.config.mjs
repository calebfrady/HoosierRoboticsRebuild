// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

/**
 * SITE_URL must be the approved production origin before launch.
 * The fallback uses the reserved .example TLD so a missing value is obvious.
 */
const site = process.env.SITE_URL ?? 'https://hoosierrobotics.example';

/**
 * Permanent redirects for paths that changed between the Canva site and this build.
 * These only take effect on the new host. Mirror them in the host's redirect rules
 * where the host supports real 301 responses (see docs/migration.md).
 */
/** @type {Record<string, import('astro').RedirectConfig>} */
const legacyRedirects = {
  '/lending-library-website-page': { status: 301, destination: '/lending-library' },
  '/field-trip-curriculum': { status: 301, destination: '/field-trips' },
  '/nswc-crane-science-fair-2026-website': { status: 301, destination: '/science-fair' },
  '/onstruction': { status: 301, destination: '/design-challenge' },
  '/newsletter-website-page': { status: 301, destination: '/newsletter' },
};

export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'never',
  // Directory output (route/index.html) is served correctly by every static host.
  // Vercel's clean-URL and trailing-slash behaviour is pinned in vercel.json.
  build: { format: 'directory' },
  redirects: legacyRedirects,
  integrations: [
    sitemap({
      // Redirect stubs and the 404 page do not belong in the sitemap.
      filter: (page) => {
        const path = new URL(page).pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/';
        return !(path in legacyRedirects) && path !== '/404';
      },
    }),
  ],
});
