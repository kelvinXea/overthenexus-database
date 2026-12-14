import { describe, expect, it } from 'vitest';
import type { Card } from '#lib/data/types.ts';
import { allowedInMode } from '#lib/rules/mode.ts';
import { applyFilter, emptyFilter, sortCards, textMatcher, type TextIndex } from './filters.ts';
import { normalize } from './normalize.ts';
import { filterToParams, hashParams, paramsToFilter } from './url.ts';

// Synthetic cards, not game data.
const C = (x: Partial<Card> & { id: number }): Card => ({
	n: x.id,
	t: 'M',
	fr: 'Effect',
	i: 0,
	...x
});
const cards: Card[] = [
	C({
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
	C({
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
	C({ id: 3, i: 2, t: 'S', fr: 'Spell', ic: 'Normal' }),
	C({ id: 4, i: 3, t: 'S', fr: 'Spell', ic: 'Normal', mk: 'v' }),
	C({ id: 5, i: 4, t: 'T', fr: 'Trap', ic: 'Normal' })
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
const ids = (cs: Card[]) => cs.map((c) => c.id);

describe('Normal/Turbo mode (the game deck editor rule)', () => {
	it('normal hides only Speed Spells', () => {
		expect(ids(cards.filter((c) => allowedInMode(c, 'normal')))).toEqual([1, 2, 3, 5]);
	});
	it('turbo keeps monsters, traps and only Speed Spells among spells', () => {
		expect(ids(cards.filter((c) => allowedInMode(c, 'turbo')))).toEqual([1, 2, 4, 5]);
	});
});

describe('combined filter', () => {
	it('level 4, Tuner with effect, Spellcaster, FIRE, ATK < 1000, draws', () => {
		const f = {
			...emptyFilter(),
			level: [4, 4] as [number, number],
			traits: ['tuner' as const, 'effect' as const],
			races: ['Spellcaster'],
			attributes: ['FIRE' as const],
			atk: [null, 999] as [null, number],
			effects: [2]
		};
		expect(ids(applyFilter(cards, f, 'normal', index))).toEqual([1]);
	});
	it('an open range requires the stat (spells have no ATK)', () => {
		const f = { ...emptyFilter(), atk: [0, null] as [number, null] };
		expect(ids(applyFilter(cards, f, 'normal', index))).toEqual([1, 2]);
	});
	it("a '?' ATK fails any range and sorts after the numbers", () => {
		const unknown = [...cards, C({ id: 6, i: 5, lv: 4, atk: '?', def: '?' })];
		for (const atk of [
			[0, null],
			[null, 5000],
			[3000, null]
		] as [number | null, number | null][]) {
			const f = { ...emptyFilter(), atk };
			expect(ids(applyFilter(unknown, f, 'normal', index))).not.toContain(6);
		}
		expect(ids(sortCards(unknown, 'atk', new Map()))).toEqual([2, 1, 3, 4, 5, 6]);
	});
});

describe('text search', () => {
	const search = (q: string) => cards.filter(textMatcher(q, index)).map((c) => c.id);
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
		const f = {
			...emptyFilter(),
			q: 'robar',
			types: ['M' as const],
			traits: ['tuner' as const],
			level: [4, 4] as [number, number],
			atk: [null, 999] as [null, number],
			packs: [3, 61],
			sort: 'atk' as const
		};
		const p = filterToParams(f);
		expect(p.toString()).toBe('q=robar&t=M&tr=tuner&pk=3.61&lv=4&atk=-999&o=atk');
		expect(paramsToFilter(p)).toEqual(f);
	});
	it('ignores invalid values', () => {
		const f = paramsToFilter(new URLSearchParams('t=X.M&tr=foo&lv=abc&o=zzz&pk=1.a'));
		expect(f.types).toEqual(['M']);
		expect(f.traits).toEqual([]);
		expect(f.level).toEqual([null, null]);
		expect(f.sort).toBe('game');
		expect(f.packs).toEqual([1]);
	});
});

describe('hashParams', () => {
	it('reads the query inside the hash', () => {
		const p = hashParams(new URL('http://x/#/?q=robar&t=M&m=turbo'));
		expect(paramsToFilter(p).q).toBe('robar');
		expect(paramsToFilter(p).types).toEqual(['M']);
		expect(p.get('m')).toBe('turbo');
	});
	it('falls back to the query outside the hash', () => {
		expect(hashParams(new URL('http://x/?pk=3#/')).get('pk')).toBe('3');
		expect(hashParams(new URL('http://x/#/')).size).toBe(0);
	});
});
