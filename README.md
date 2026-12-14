# Over the Nexus Database

A card search tool for the 4,305 cards of _Yu-Gi-Oh! 5D's World Championship 2011: Over the Nexus_ (NDS), with the
game's rules: Normal / Turbo duel mode as in the deck editor, combinable filters and text search in 7 languages.
Non-profit fan site; Yu-Gi-Oh! and the card data are © Konami.

Static site, no server: SvelteKit 3 (Svelte 5) with hash routing (`#/…`), TypeScript, Tailwind v4 and Bits UI. User
decks will be stored in the browser.

## Getting started

```bash
export PATH=$PWD/.tools/node/bin:$PATH   # portable Node 24 (git-ignored); or any Node >= 22.17
npm ci
npm run dev
```

The card data is not part of the repository. It is expected under `static/data`, `static/art` and `static/packs`
(all git-ignored).

## Checks

```bash
npm run lint && npm run check && npm test   # tests that need the real data are skipped without static/data
npm run build                               # -> build/ (relative paths: works from any folder)
```

## Deployment

- `.github/workflows/ci.yml`: lint, type check, tests and build on every push.
- `.github/workflows/pages.yml` (manual): downloads `web-data.tar.gz` from the release tagged `data` (create it with
  `./package_data.sh` and upload it to that release) and publishes to GitHub Pages. Pages is public.

## Structure

Code is in English; the interface text is in Spanish and English.

- `src/lib/data/`: types, data loading and preferences (language, mode).
- `src/lib/search/`: filters, text concepts ("robar" = "draw"…), normalization and URL-encoded filters.
- `src/lib/rules/`: game rules (Normal/Turbo deck-editor mode, alternate artworks).
- `src/lib/components/`, `src/lib/ui/`: interface and strings (es/en).
- `src/routes/`: search page (`#/`) and card page (`#/card/<id>`).
