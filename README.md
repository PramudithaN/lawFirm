# Faiz Law — Colombo legal website

A multilingual client-facing website concept for a Colombo legal practice, designed to help clients in Sri Lanka and abroad understand the firm's services and arrange an initial consultation.

## Design inspiration

The visual direction pairs the clarity and restraint expected of a legal practice with a contemporary Colombo identity. Architectural imagery, generous white space, deep ink tones, and a restrained blue accent keep the experience professional without feeling institutional. The content and language options are shaped around Sri Lankan clients at home and in the diaspora.

## Experience and techniques

- English, Sinhala, and Tamil content is organized in typed dictionaries and generated as localized routes.
- Responsive layouts use Tailwind CSS 4 utilities alongside a small set of global design tokens and custom styles.
- Next.js App Router and React Server Components render the language pages, while focused client components handle interactive sections.
- Motion adds transitions and map animations, with reduced-motion preferences respected.
- The world reach visualization is drawn as SVG, and regional clocks use the browser's `Intl.DateTimeFormat` time-zone support.
- Cal.com provides the external consultation-booking experience; the site's layout and contact links provide the surrounding client journey.

## Project structure

```text
src/
  app/                 Routes, layouts, metadata, and global styles
  features/
    site/components/   Public-facing website sections and interactions
    admin/components/  Demonstration booking dashboard
  data/                Firm settings and geographic map data
  i18n/                Locale configuration and translations
public/                Images used by the site
docs/third-party-licenses/
                       Preserved font and asset notices
.github/workflows/     GitHub Pages deployment
```

## GitHub Pages

The GitHub Actions workflow exports the site as static files and deploys it to GitHub Pages on pushes to `main` (or when manually run). Localized pages are published under the repository path:

<https://pramudithan.github.io/lawFirm/>

The deployment is static: it does not provide a server, database, authentication, or private APIs. The `/en/admin`, `/si/admin`, and `/ta/admin` pages are an unauthenticated front-end demonstration populated with sample records only. Do not enter real client or payment information; replace this demo with an authenticated, server-backed system before operational use.
