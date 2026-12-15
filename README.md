# Over the Nexus Database

Card database for _Yu-Gi-Oh! 5D's World Championship 2011: Over the Nexus_ (NDS, USA): 4,305 cards, game-accurate
rules, 7 languages. Fan project, non-profit. Yu-Gi-Oh! and its card data are © Konami.

## Features

- Search by name (all 7 languages) and by card text (selected language + English). Word-prefix matching, accent-insensitive,
  every word must match.
- Text concepts: "robar", "draw" and "pioche" are the same query (`src/lib/search/concepts.ts`).
- Combinable filters: type, attribute, race, traits, icon, rarity, in-game search effects, archetype,
  characteristic, pack, level, ATK/DEF ranges, sort order. `?`-stats are excluded from range filters and sorted last.
- Normal / Turbo duel mode as in the game's deck editor: Normal hides Speed Spells; Turbo lists only monsters, traps
  and Speed Spells.
- Card page with pack sources, structure decks, forbidden/limited history (2006-09 to 2010-09) and alternate artworks.
- Filter state lives in the URL, so every search is linkable.
- Virtualized result list; mobile filter panel.

## Stack

SvelteKit 3 (Svelte 5 runes), TypeScript (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`),
Tailwind v4, Bits UI. Static adapter with hash routing (`#/…`). Vitest, Playwright, ESLint `strictTypeChecked`,
Prettier.

## Setup

Requires Node >= 22.17.

```bash
npm ci
npm run dev
```

### Game data

Not in the repository (git-ignored). The app expects, under `static/`:

| Path                  | Content                                                                      |
| --------------------- | ---------------------------------------------------------------------------- |
| `data/cards.json`     | `{ art, cards[] }`. Short keys, typed in `src/lib/data/types.ts` (`RawCard`) |
| `data/names.json`     | Card names in 7 languages, same order as `cards`                             |
| `data/texts/<l>.json` | Card text per language, loaded on demand                                     |
| `data/catalogs.json`  | Archetypes, characteristics, races, search effects, per-language sort order  |
| `data/packs.json`     | 96 packs, structure decks and rental decks                                   |
| `data/cpu_decks.json` | 254 opponent decks                                                           |
| `art/{l,s}_NN.webp`   | Illustration sheets, 16 per row, 256 per sheet (224 px and 48 px)            |
| `packs/pack_NN.png`   | Pack covers, 64×128                                                          |

Without `static/data` the app does not load; data-dependent tests are skipped.

## Scripts

| Command             | Action                                                                           |
| ------------------- | -------------------------------------------------------------------------------- |
| `npm run dev`       | Dev server on :5173                                                              |
| `npm run lint`      | Prettier check + ESLint                                                          |
| `npm run check`     | `svelte-check`; also verifies types against the data schema                      |
| `npm test`          | Vitest (server project)                                                          |
| `npm run test:e2e`  | Playwright/Chromium against a production build on :4173; needs data              |
| `npm run build`     | Static build to `build/` with relative asset paths (`scripts/relative_paths.js`) |
| `./package_data.sh` | Packs `static/{data,art,packs,icons}` into `web-data.tar.gz`                     |

The build warns `adapter_fallback_overwrites`. Expected: the fallback is `index.html`.

## Architecture

```
src/lib/data/        types, loading (store.svelte.ts), schema tests against real data
src/lib/search/      filters, normalization, concepts, URL <-> filter state
src/lib/rules/       mode.ts (Normal/Turbo), variants.ts (alternate artworks)
src/lib/components/  UI components
src/lib/ui/          strings (es/en), catalog helpers, card frame colors
src/routes/          #/ search, #/card/<id> card page
```

Conventions:

- Import alias is `#lib/...` with the file extension (SvelteKit 3 dropped `$lib`).
- Hash routing: read query params with `hashParams(page.url)` from `#lib/search/url.ts`;
  `page.url.searchParams` does not see `#/?q=…`.
- Static files go through `staticUrl(path)` (`#lib/data/static.ts`).
- Preferences (`lang`, `mode`) persist in `localStorage` key `otn.preferences.v1`.
- Interface language: Spanish when cards are in Spanish, English otherwise.
- Missing localized text (Korean names, Divine-Beast race, rental deck descriptions) falls back to English via
  `localName` (`#lib/ui/catalog.ts`).

### Game rules implemented

- **Speed Spell:** Spell card with `3401 <= id < 3600`, `id != 3500`. 148 cards.
- **Deck editor modes:** Normal lists everything except Speed Spells. Turbo lists monsters, traps and Speed Spells
  only. The forbidden/limited list applies to both. No CPU deck violates the mode rule (tested).
- **Alternate artworks:** same English name, different id. The original is the lowest id outside the game-specific
  block 3801–3859 (lowest id overall if there is none). Tested against every group with an obtainable card.

## Tests

- `src/lib/data/schema.test.ts`: strict zod schemas against `static/data`. A new exporter key fails the test;
  `expectTypeOf` fails `npm run check` if schema and types drift.
- `src/lib/search/filters.test.ts`, `src/lib/ui/catalog.test.ts`: unit tests.
- `src/routes/page.svelte.e2e.ts`: search, filters and card page in Chromium.

## CI and deployment

- `ci.yml`, on every push: lint, check, test, build. Runs without game data.
- `pages.yml`, manual: downloads `web-data.tar.gz` from the release tagged `data`, extracts it into `static/`, runs
  tests and build, publishes to GitHub Pages. Build output is ~61 MB with data and art.

To publish data: run `./package_data.sh`, upload the tarball to the `data` release, run the Pages workflow.

## Roadmap

1. Packs page (`#/packs`): cover, description, unlock condition.
2. Decks page (`#/decks`): sample recipes (Normal and Turbo), structure decks, opponent decks.
3. Deck builder (`#/deck-builder`): IndexedDB storage, mode and forbidden-list validation, `.ydk` import/export,
   share by link.
4. Installable PWA with offline data and art.
5. Pack odds and prices, password purchases, deck-to-opponent table.
6. Card artwork for the ~158 cards without illustration (mostly Speed Spells).
