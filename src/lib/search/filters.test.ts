import { describe, expect, it } from 'vitest';
import type { Card } from '#lib/data/types.ts';
import { allowedInMode } from '#lib/rules/mode.ts';
import { applyFilter, emptyFilter, sortCards, textMatcher, type TextIndex } from './filters.ts';
import { normalize } from './normalize.ts';
import { filterToParams, hashParams, paramsToFilter } from './url.ts';

// Synthetic cards, not game data.
const makeCard = (fields: Partial<Card> & { id: number }): Card => ({
	n: fields.id,
	t: 'M',
	fr: 'Effect',
	i: 0,
	...fields
});
const cards: Card[] = [
	makeCard({
		id: 1,
		i: 0,
		t: 'M',
		fr: 'Tuner/Effect',
		mk: 'eu',
		at: 'FIRE',
		ra: 'Spellcaster',
		lv: 4,
		atk: 900,
		def: 400,
		gb: [2]
	}),
	makeCard({
		id: 2,
		i: 1,
		t: 'M',
		fr: 'Effect',
		mk: 'e',
		at: 'FIRE',
		ra: 'Spellcaster',
		lv: 4,
		atk: 1200,
		def: 400,
		gb: [2]
	}),
	makeCard({ id: 3, i: 2, t: 'S', fr: 'Spell', ic: 'Normal' }),
	makeCard({ id: 4, i: 3, t: 'S', fr: 'Spell', ic: 'Normal', mk: 'v' }),
	makeCard({ id: 5, i: 4, t: 'T', fr: 'Trap', ic: 'Normal' })
];
const index: TextIndex = {
	names: [' bruja de fuego | fire witch', ' mago', ' olla', ' sp robo', ' trampa'],
	texts: [
		' roba 1 carta | draw 1 card',
		' nada',
		' roba 2 cartas | draw 2 cards',
		' x',
		' destruye | destroy'
	]
};
const ids = (list: Card[]) => list.map((card) => card.id);

describe('Normal/Turbo mode (the game deck editor rule)', () => {
	it('normal hides only Speed Spells', () => {
		expect(ids(cards.filter((card) => allowedInMode(card, 'normal')))).toEqual([1, 2, 3, 5]);
	});
	it('turbo keeps monsters, traps and only Speed Spells among spells', () => {
		expect(ids(cards.filter((card) => allowedInMode(card, 'turbo')))).toEqual([1, 2, 4, 5]);
	});
});

describe('combined filter', () => {
	it('level 4, Tuner with effect, Spellcaster, FIRE, ATK < 1000, draws', () => {
		const filter = {
			...emptyFilter(),
			level: [4, 4] as [number, number],
			traits: ['tuner' as const, 'effect' as const],
			races: ['Spellcaster'],
			attributes: ['FIRE' as const],
			atk: [null, 999] as [null, number],
			effects: [2]
		};
		expect(ids(applyFilter(cards, filter, 'normal', index))).toEqual([1]);
	});
	it('an open range requires the stat (spells have no ATK)', () => {
		const filter = { ...emptyFilter(), atk: [0, null] as [number, null] };
		expect(ids(applyFilter(cards, filter, 'normal', index))).toEqual([1, 2]);
	});
	it("a '?' ATK fails any range and sorts after the numbers", () => {
		const unknown = [...cards, makeCard({ id: 6, i: 5, lv: 4, atk: '?', def: '?' })];
		for (const atk of [
			[0, null],
			[null, 5000],
			[3000, null]
		] as [number | null, number | null][]) {
			const filter = { ...emptyFilter(), atk };
			expect(ids(applyFilter(unknown, filter, 'normal', index))).not.toContain(6);
		}
		expect(ids(sortCards(unknown, 'atk', new Map()))).toEqual([2, 1, 3, 4, 5, 6]);
	});
});

describe('text search', () => {
	const search = (query: string) => cards.filter(textMatcher(query, index)).map((card) => card.id);
	it('"robo" and "draw" find "roba" and "draw" in texts and names', () => {
		expect(search('robo')).toEqual([1, 3, 4]);
		expect(search('draw')).toEqual([1, 3, 4]);
	});
	it('the English name works while cards are shown in Spanish', () => {
		expect(search('fire witch')).toEqual([1]);
	});
	it('word start, ignoring accents and case', () => {
		expect(search('TRÁMPA')).toEqual([5]);
		expect(search('ago')).toEqual([]);
	});
	it('normalizes Japanese full-width characters', () => {
		expect(normalize('ＡＴＫ　１０００')).toBe('atk 1000');
	});
});

describe('filter in the address', () => {
	it('round trip', () => {
		const filter = {
			...emptyFilter(),
			q: 'robar',
			types: ['M' as const],
			traits: ['tuner' as const],
			level: [4, 4] as [number, number],
			atk: [null, 999] as [null, number],
			packs: [3, 61],
			sort: 'atk' as const
		};
		const params = filterToParams(filter);
		expect(params.toString()).toBe('q=robar&t=M&tr=tuner&pk=3.61&lv=4&atk=-999&o=atk');
		expect(paramsToFilter(params)).toEqual(filter);
	});
	it('ignores invalid values', () => {
		const filter = paramsToFilter(new URLSearchParams('t=X.M&tr=foo&lv=abc&o=zzz&pk=1.a'));
		expect(filter.types).toEqual(['M']);
		expect(filter.traits).toEqual([]);
		expect(filter.level).toEqual([null, null]);
		expect(filter.sort).toBe('game');
		expect(filter.packs).toEqual([1]);
	});
});

describe('hashParams', () => {
	it('reads the query inside the hash', () => {
		const params = hashParams(new URL('http://x/#/?q=robar&t=M&m=turbo'));
		expect(paramsToFilter(params).q).toBe('robar');
		expect(paramsToFilter(params).types).toEqual(['M']);
		expect(params.get('m')).toBe('turbo');
	});
	it('falls back to the query outside the hash', () => {
		expect(hashParams(new URL('http://x/?pk=3#/')).get('pk')).toBe('3');
		expect(hashParams(new URL('http://x/#/')).size).toBe(0);
	});
});
