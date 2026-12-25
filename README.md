# VerseAtlas

A mobile-first, unofficial atlas of Marvel stories. Explore realities, follow shared appearances, compare incarnations and save a reading or viewing path on this device.

## Run locally

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Use Ctrl/Cmd + K to search. On mobile, open the top-right menu for spoiler settings, the story index and the daily challenge.

## Checks and static hosting

```sh
npm test
npm run build
npx playwright install chromium
npm run e2e
```

The production build runs the catalogue tests and generates static pages in `out/`. Serve that folder at the origin root with directory indexes and `404.html`. For a private beta, put the host behind access control. No server database, environment variables or credentials are needed. To use an installed Edge browser in PowerShell, set `$env:PW_CHANNEL="msedge"` before running the browser tests.

## Railway deployment

Railway builds the root Dockerfile. The build stage installs locked dependencies, runs the tests, and validates the static export. Caddy serves only the exported site on the Railway-provided port (8080 locally). Direct links use directory indexes and missing routes return the custom 404 page.

## Editorial workflow

- Edit the JSON files under `content/`. IDs must stay unique across the whole catalogue. World IDs represent continuity groups. Numeric Earth labels are scoped display names. Animated Spider-Verse entries group several worlds by film series.
- A variant points to one person and one continuity. A shared mantle does not imply a shared identity. Teams are selected affiliations, not exhaustive memberships.
- Each work is a primary citation by title, year and issue range where applicable. Its cast defines documented appearances. An appearance from a different continuity creates a crossover. External links provide additional context where available. The timeline uses relative story positions only when supplied. See [Disney’s guide](https://www.disneyplus.com/explore/articles/marvel-movies-in-order), [Marvel’s Ghost-Spider list](https://share.marvel.com/comics/discover/1029/ghost-spider) and [Spider-Verse event list](https://share.marvel.com/comics/discover/1020/spider-verse-the-complete-event).
- Keep public descriptions, guide notes, quiz prompts, options and ordinary cast lists premise-safe. Add sensitive outcomes and appearances only in `claims.json` with a primary work and required works. Review each record before inclusion. Browser filtering is a display preference. All site files are public.
- Record corrections in Git with sources. The catalogue is a curated first edition. Review the primary works and links before wider publication. The orbital layout is decorative. Artwork is original AI-generated celestial and landscape imagery.

Progress is stored in `verseatlas.v1` in localStorage. Collection offers export and reset. There are no user accounts or analytics.
