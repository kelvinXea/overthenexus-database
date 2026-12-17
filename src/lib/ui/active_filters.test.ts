import { describe, expect, it } from 'vitest';
import { emptyFilter } from '#lib/search/filters.ts';
import type { Catalogs } from '#lib/data/types.ts';
import { activeFilters } from './active_filters.ts';

const catalogs = {
	archetypes: { '5': { es: 'Dragón', en: 'Dragon', ja: '', ko: '', fr: '', de: '', it: '' } },
	characteristics: {},
	races: { Dragon: { es: 'Dragón', en: 'Dragon' } },
	sort_order: {},
	search_genre_bits: { '2': { es: 'Robar', en: 'Draw' }, '28': null }
} as unknown as Catalogs;
const names = { catalogs, packs: [], lang: 'es' } as const;

describe('activeFilters', () => {
	it('is empty for an empty filter', () => {
		expect(activeFilters(emptyFilter(), names)).toEqual([]);
	});

	it('names each value in the chosen language, with a fallback for unknown ids', () => {
		const filter = {
			...emptyFilter(),
			types: ['M' as const],
			races: ['Dragon'],
			effects: [2, 28],
			archetypes: [5],
			packs: [7]
		};
		expect(activeFilters(filter, names).map((entry) => entry.label)).toEqual([
			'Monstruo',
			'Dragón',
			'Robar',
			'#28',
			'Dragón',
			'#7'
		]);
	});

	it('writes ranges by their bounds', () => {
		const filter = {
			...emptyFilter(),
			level: [4, 4] as [number, number],
			atk: [1000, null] as [number, null]
		};
		filter.def = [null, 2000];
		expect(activeFilters(filter, { ...names, lang: 'en' }).map((entry) => entry.label)).toEqual([
			'Level/Rank 4',
			'ATK ≥ 1000',
			'DEF ≤ 2000'
		]);
	});

	it('removes only its own value', () => {
		const filter = {
			...emptyFilter(),
			types: ['M' as const, 'T' as const],
			atk: [1, 2] as [number, number]
		};
		const [first, , range] = activeFilters(filter, names);
		expect(first?.remove(filter).types).toEqual(['T']);
		expect(range?.remove(filter).atk).toEqual([null, null]);
		expect(filter.types).toEqual(['M', 'T']);
	});
});
