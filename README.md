# Hoosier Robotics website

Public STEM outreach site for Hoosier Robotics: the Lending Library, Engineer in Training field trips,
Summer Camp, the NSWC Crane Science Fair, the Engineering Design Challenge, the newsletter, internships,
and a contact page. Built with [Astro](https://astro.build) as a static site with structured, version-controlled
content. No database, authentication, or secrets are needed to build or host it.

## Requirements

- Node.js 22.23.4 or newer (`.nvmrc` pins 22.23.5). Astro 7 requires at least 22.23.4.
- npm 10 or newer. The lockfile is committed; always install with `npm ci` in CI.

## Local development

```bash
npm ci
npm run dev
```

The dev server prints a local URL (normally http://localhost:4321). Pages hot-reload when you edit files under `src/`.

## Build and preview

```bash
npm run build
npm run preview
```

`npm run build` first runs the cross-record content validation (`scripts/validate-content.mjs`), then Astro's
build, which also validates every content file against the schemas in `src/content.config.ts`. Output goes to
`dist/`. `npm run preview` serves `dist/` locally so you can check the production build.

`npm test` runs validation, `astro check` (TypeScript and template checks), and the build.

## Environment variables

Copy `.env.example` to `.env` or set these on the host:

| Variable | Purpose |
|---|---|
| `SITE_URL` | Production origin, no trailing slash. Used for canonical URLs and the sitemap. Until it is set, the build uses `https://hoosierrobotics.example` so a missing value is obvious. Also update the `Sitemap:` line in `public/robots.txt`. |
| `PUBLIC_ROBOTS_NOINDEX` | Set to `true` on preview deployments to emit a `noindex` meta tag. Leave unset or `false` in production. |

## Publishing

The site is a folder of static files. Any static host works (Netlify, Vercel, Cloudflare Pages, GitHub Pages,
an S3 bucket). Configure the host with:

- Build command: `npm run build`
- Output directory: `dist`
- Node version: 22 (read from `.nvmrc` on most hosts)
- Environment: `SITE_URL` for production, `PUBLIC_ROBOTS_NOINDEX=true` for previews

Redirects for the old Canva paths are generated as HTML redirect pages by Astro (see `astro.config.mjs`). If
the host supports real 301 rules, mirror them there as well; `docs/migration.md` lists the mapping.

## Repository layout

```text
astro.config.mjs        site URL, redirects, sitemap
public/                 favicon, robots.txt (copied as-is)
scripts/validate-content.mjs  cross-record content checks
src/
  content.config.ts     content schemas (the content contracts)
  content/              one JSON file per record, grouped by collection
    programs/           home cards and page metadata for each program
    seasons/            one record per program per year; exactly one featured per program
    activities/         field trip activities with grade placement
    results/            competition placements by year and division
    newsletter/         one record per issue, named YYYY-MM.json
    contacts/           staff cards (draft until verified)
    resources/          every external link: catalogs, PDFs, forms, albums
  data/site.ts          site name, tagline, emails, navigation
  layouts/SiteLayout.astro
  components/           Header, Footer, ProgramCard, ProgramHero, EventDates,
                        RegistrationAction, ResourceLink, ResultsList, ContactCard
  lib/                  date formatting and season helpers
  pages/                one file per route plus 404
  styles/global.css     design tokens and shared styles
docs/migration.md       URL mapping, pending verifications, update routines
```

## Updating content

Everyday updates are JSON edits. Each routine is spelled out step by step in `docs/migration.md`
under "Maintainer routines". The short version:

- **Publish a newsletter issue**: add `src/content/newsletter/YYYY-MM.json` with `title`, `url`, and
  `"status": "published"`. The newest month becomes the featured issue automatically.
- **Open registration**: in the program's featured season under `src/content/seasons/`, set the registration's
  `status` to `open` and add the approved `url`. The build refuses an `open` registration without a URL.
- **Archive a season and start the next**: set the old season's `status` to `archived` and `featured` to `false`,
  add results under `src/content/results/`, then add the new season with `"featured": true`.
- **Update a contact**: edit the record in `src/content/contacts/`. A contact only appears when `status` is
  `published` and `verified` is `true`.

Drafts (`"status": "draft"`) never render and never appear in the sitemap.

## Content rules enforced at build time

- Calendar values are date-only (`YYYY-MM-DD`) or month-only (`YYYY-MM`). A month-only value never shows a day.
- Registration status is explicit. It is never inferred from today's date.
- An open registration must carry an approved URL. A registration may not link to a resource marked `historical`.
- Every season's dates must fall in the season's year, and each program has exactly one featured season.
- Published contacts must be verified and have at least one public channel. Portraits and result media must be
  marked approved before they render.
- References between records (program, contact, resource) must resolve.
