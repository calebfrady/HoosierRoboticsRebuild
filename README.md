# Hoosier Robotics website

Public STEM outreach site for Hoosier Robotics: the Lending Library, Engineer in Training field trips,
Summer Camp, the NSWC Crane Science Fair, the Engineering Design Challenge, the newsletter, internships,
and a contact page, plus a programs index, a key dates page, and an about page. Built with
[Astro](https://astro.build) as a static site with structured, version-controlled content and styled to the
Hoosier Robotics Brand Kit v3. No database, authentication, or secrets are needed to build or host it.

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

`npm run brand:images` regenerates the share image (`public/images/brand/og-default.png`) and the Apple touch
icon from the badge and brand fonts. Run it only after changing the badge, tagline, or brand colors; the
generated files are committed.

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

Pages are built as `route/index.html` and served without a trailing slash. `vercel.json` pins that behaviour on
Vercel (`cleanUrls`, `trailingSlash: false`) and carries real 301 rules for the old Canva paths; Astro also emits
HTML redirect pages for them so other hosts still work. `docs/migration.md` lists the mapping.

After every deploy, run the route check against the live origin. It visits every page with and without a
trailing slash, follows each legacy redirect, and confirms unknown paths return 404:

```bash
npm run check:routes -- https://your-production-host
```

## Repository layout

```text
astro.config.mjs        site URL, redirects, sitemap
public/
  favicon.svg           simplified Crew Badge (no color ring) for small sizes
  robots.txt            copied as-is; update the Sitemap line with the production host
  images/brand/         crew-badge.svg, crew-badge-reversed.svg, process-wheel.svg,
                        eit-badge.svg, og-default.png, apple-touch-icon.png
  images/scenes/        the illustration library: <id>.svg (website illustration set, 1-1 through 7-5)
scripts/
  validate-content.mjs  cross-record content checks (runs before every build)
  brand-images.mjs      regenerates og-default.png and apple-touch-icon.png
src/
  content.config.ts     content schemas (the content contracts)
  content/              one JSON file per record, grouped by collection
    programs/           card copy, accent color, icon and hero scene for each program
    seasons/            one record per program per year; exactly one featured per program
    activities/         field trip activities with grade placement
    results/            competition placements by year and division
    newsletter/         one record per issue, named YYYY-MM.json
    contacts/           staff cards (draft until verified)
    resources/          every external link: catalogs, PDFs, forms, albums
  data/site.ts          site name, tagline, emails, navigation, audience groups, process steps
  data/scenes.ts        titles, alt text and dimensions for every illustration
  layouts/SiteLayout.astro
  components/           Header, Footer, Logo, GearChip, Icon, ProcessStripe, Scene,
                        ProgramCard, ProgramHero, EventDates, DateTile, RegistrationAction,
                        ResourceLink, ResultsList, ContactCard
  lib/                  date formatting and season helpers
  pages/                one file per route plus 404
  styles/global.css     brand tokens, type scale, shared layout and component styles
docs/migration.md       URL mapping, pending verifications, update routines
```

## Brand system

The visual system follows the Hoosier Robotics Brand Kit v3. Everything below is defined in code, so a
maintainer never needs the kit open to make an on-brand change.

- **Colors** are CSS custom properties in `src/styles/global.css`: Crane Navy `--navy`, Ink `--ink`,
  Paper `--paper`, Brass Gold `--gold`, and the five engineering design process colors `--red` (Ask),
  `--orange` (Research), `--yellow` (Plan), `--green` (Create), `--blue` (Improve), plus `--sky`.
- **Rule of one.** Each program owns exactly one process color, set in its program record as `accent`
  (`red`, `orange`, `yellow`, `green`, `blue`, `sky`, or `navy`). Wrapping any element in
  `.accent-<color>` recolors its cards, chips, buttons and hero. Do not mix two accents in one section.
- **Type.** Archivo (headlines, self-hosted via `@fontsource-variable/archivo`) and Figtree (body, via
  `@fontsource-variable/figtree`). `h1` is set in caps, Archivo weight 850 at 88% width; body text is at
  least 17px with 1.5 line height. No new fonts.
- **Logo.** `<Logo />` renders the Crew Badge. Use `reversed` on navy or process-color backgrounds (white
  gear, five-color ring kept), `variant="stacked"` for the footer, and `variant="badge"` for the mark alone.
  Sizes under 32px automatically fall back to the simplified favicon badge without the ring.
- **Program marks.** `<GearChip icon="…" />` draws the navy gear chip with one of the 20 line icons in
  `Icon.astro`. Program records choose their icon with the `icon` field.
- **Process stripe.** `<ProcessStripe />` is the five-color band under the header and above the footer's
  closing line. It appears nowhere else.
- **Illustrations.** `<Scene id="3-2" />` places an illustration from the library in `public/images/scenes/`
  with its alt text from `src/data/scenes.ts`. Scene ids follow the kit's board numbering (`1-1` through
  `7-5`). The files are the transparent variant of the website illustration set (December 2026 delivery),
  minified with svgo (`npx svgo --multipass` keeping the viewBox), so they stay sharp at any size and need
  no srcset. The `.scene` figure supplies the white card behind them. Each program hero uses the scene named in its
  `heroScene` field; the build fails if the file is missing.
- **Writing.** Dates render as "April 8, 2027", times as "9 a.m.–2 p.m. (Indianapolis)", and month-only
  announcements as the month name alone. The helpers in `src/lib/dates.ts` produce these formats; do not
  hand-format dates in templates.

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
- **Add a program**: add a record under `src/content/programs/` with its `accent`, `icon`, `heroScene`,
  `shortDescription` and `cta`, add a page under `src/pages/`, and add it to `programNav` in
  `src/data/site.ts`. The programs index and the home page pick it up from the record.

Drafts (`"status": "draft"`) never render and never appear in the sitemap.

## Content rules enforced at build time

- Calendar values are date-only (`YYYY-MM-DD`) or month-only (`YYYY-MM`). A month-only value never shows a day.
- Registration status is explicit. It is never inferred from today's date.
- An open registration must carry an approved URL. A registration may not link to a resource marked `historical`.
- Every season's dates must fall in the season's year, and each program has exactly one featured season.
- Published contacts must be verified and have at least one public channel. Portraits and result media must be
  marked approved before they render.
- References between records (program, contact, resource) must resolve.
- A program's `heroScene` must exist in the illustration library in both sizes.
