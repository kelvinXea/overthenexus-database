import type { Attribute, CardType, Icon, Rarity } from '#lib/data/types.ts';
import {
	emptyFilter,
	SORTS,
	TRAITS,
	type Filter,
	type Range,
	type Sort,
	type Trait
} from './filters.ts';

/**
 * The filter lives in the address (#/?q=draw&lv=4&atk=-999…) so searches can be shared and linked to.
 * Only non-empty fields are written.
 */
const LISTS = {
	t: 'types',
	at: 'attributes',
	ra: 'races',
	tr: 'traits',
	ic: 'icons',
	rr: 'rarities'
} as const;
const NUMBERS = { ef: 'effects', ar: 'archetypes', ch: 'characteristics', pk: 'packs' } as const;
const RANGES = { lv: 'level', atk: 'atk', def: 'def' } as const;

function rangeToText([a, b]: Range): string | null {
	if (a === null && b === null) return null;
	if (a !== null && a === b) return String(a);
	return `${a ?? ''}-${b ?? ''}`;
}

function textToRange(s: string | null): Range {
	if (!s) return [null, null];
	const m = /^(\d*)-(\d*)$/.exec(s);
	const n = (x: string) => (x === '' ? null : Number(x));
	if (m) return [n(m[1] ?? ''), n(m[2] ?? '')];
	if (/^\d+$/.test(s)) return [Number(s), Number(s)];
	return [null, null];
}

/**
 * With hash routing the query is inside the hash (#/?q=…), and SvelteKit's page.url.searchParams only
 * reads the part outside it.
 */
export function hashParams(url: Pick<URL, 'hash' | 'search'>): URLSearchParams {
	const k = url.hash.indexOf('?');
	return new URLSearchParams(k >= 0 ? url.hash.slice(k + 1) : url.search);
}

export function filterToParams(f: Filter): URLSearchParams {
	const p = new URLSearchParams();
	if (f.q.trim()) p.set('q', f.q.trim());
	for (const [k, field] of Object.entries(LISTS)) {
		const v = f[field] as string[];
		if (v.length) p.set(k, v.join('.'));
	}
	for (const [k, field] of Object.entries(NUMBERS)) {
		const v = f[field];
		if (v.length) p.set(k, v.join('.'));
	}
	for (const [k, field] of Object.entries(RANGES)) {
		const v = rangeToText(f[field]);
		if (v) p.set(k, v);
	}
	if (f.sort !== 'game') p.set('o', f.sort);
	return p;
}

export function paramsToFilter(p: Pick<URLSearchParams, 'get'>): Filter {
	const f = emptyFilter();
	f.q = p.get('q') ?? '';
	const list = (k: string) => (p.get(k) ?? '').split('.').filter(Boolean);
	f.types = list('t').filter((x): x is CardType => ['M', 'S', 'T'].includes(x));
	f.attributes = list('at') as Attribute[];
	f.races = list('ra');
	f.traits = list('tr').filter((x): x is Trait => (TRAITS as readonly string[]).includes(x));
	f.icons = list('ic') as Icon[];
	f.rarities = list('rr') as Rarity[];
	for (const [k, field] of Object.entries(NUMBERS)) {
		f[field] = list(k)
			.map(Number)
			.filter((n) => Number.isInteger(n));
	}
	for (const [k, field] of Object.entries(RANGES)) f[field] = textToRange(p.get(k));
	const o = p.get('o');
	if (o && (SORTS as readonly string[]).includes(o)) f.sort = o as Sort;
	return f;
}
