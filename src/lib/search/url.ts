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

function rangeToText([min, max]: Range): string | null {
	if (min === null && max === null) return null;
	if (min !== null && min === max) return String(min);
	return `${min ?? ''}-${max ?? ''}`;
}

function textToRange(text: string | null): Range {
	if (!text) return [null, null];
	const match = /^(\d*)-(\d*)$/.exec(text);
	const bound = (digits: string) => (digits === '' ? null : Number(digits));
	if (match) return [bound(match[1] ?? ''), bound(match[2] ?? '')];
	if (/^\d+$/.test(text)) return [Number(text), Number(text)];
	return [null, null];
}

/**
 * With hash routing the query is inside the hash (#/?q=…), and SvelteKit's page.url.searchParams only
 * reads the part outside it.
 */
export function hashParams(url: Pick<URL, 'hash' | 'search'>): URLSearchParams {
	const start = url.hash.indexOf('?');
	return new URLSearchParams(start >= 0 ? url.hash.slice(start + 1) : url.search);
}

export function filterToParams(filter: Filter): URLSearchParams {
	const params = new URLSearchParams();
	if (filter.q.trim()) params.set('q', filter.q.trim());
	for (const [key, field] of Object.entries(LISTS)) {
		const values = filter[field] as string[];
		if (values.length) params.set(key, values.join('.'));
	}
	for (const [key, field] of Object.entries(NUMBERS)) {
		const values = filter[field];
		if (values.length) params.set(key, values.join('.'));
	}
	for (const [key, field] of Object.entries(RANGES)) {
		const text = rangeToText(filter[field]);
		if (text) params.set(key, text);
	}
	if (filter.sort !== 'game') params.set('o', filter.sort);
	return params;
}

export function paramsToFilter(params: Pick<URLSearchParams, 'get'>): Filter {
	const filter = emptyFilter();
	filter.q = params.get('q') ?? '';
	const list = (key: string) => (params.get(key) ?? '').split('.').filter(Boolean);
	filter.types = list('t').filter((type): type is CardType => ['M', 'S', 'T'].includes(type));
	filter.attributes = list('at') as Attribute[];
	filter.races = list('ra');
	filter.traits = list('tr').filter((trait): trait is Trait =>
		(TRAITS as readonly string[]).includes(trait)
	);
	filter.icons = list('ic') as Icon[];
	filter.rarities = list('rr') as Rarity[];
	for (const [key, field] of Object.entries(NUMBERS)) {
		filter[field] = list(key)
			.map(Number)
			.filter((id) => Number.isInteger(id));
	}
	for (const [key, field] of Object.entries(RANGES)) filter[field] = textToRange(params.get(key));
	const sort = params.get('o');
	if (sort && (SORTS as readonly string[]).includes(sort)) filter.sort = sort as Sort;
	return filter;
}
