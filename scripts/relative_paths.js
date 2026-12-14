// adapter-static's fallback page points to /app/… (absolute). With hash routing everything is served from
// index.html, so they become ./app/… and the site works from any folder (GitHub Pages /repo/, artifact, local).
import { readFileSync, writeFileSync } from 'node:fs';

const path = new URL('../build/index.html', import.meta.url);
const before = readFileSync(path, 'utf-8');
const count = before.split('"/app/').length - 1;
if (count === 0) throw new Error('relative_paths: no /app/ paths to rewrite');
writeFileSync(path, before.replaceAll('"/app/', '"./app/'));
console.log(`relative_paths: ${count} paths rewritten to ./app/`);
