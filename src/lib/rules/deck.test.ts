import { describe, expect, it } from 'vitest';
import type { Card } from '#lib/data/types.ts';
import {
	banLimit,
	banlistDates,
	builderCards,
	checkAdd,
	isDeckComplete,
	pruneDeck,
	sortDeckIds,
	zoneOf,
	type DeckCards,
	type DeckRules
} from './deck.ts';

const make = (id: number, extra: Partial<Card> = {}): Card => ({
	id,
	i: id,
	n: id,
	t: 'M',
	fr: 'Effect',
	mk: 'e',
	...extra
});

const fusion = make(1, { fr: 'Fusion', mk: 'f' });
const synchro = make(2, { fr: 'Synchro', mk: 'y', lv: 8 });
const monster = make(3, { lv: 4 });
const speedSpell = make(4, { t: 'S', fr: 'Spell', mk: 'v' });
const spell = make(5, { t: 'S', fr: 'Spell' });
const forbidden = make(6, { bl: { '2010-09': 0, '2009-09': 1 } });
const limited = make(7, { bl: { '2010-09': 1 } });
const semiLimited = make(8, { bl: { '2010-09': 2 } });
const token = make(9, { fr: 'Token', mk: 'k' });

const normal: DeckRules = { mode: 'normal', banlist: '2010-09' };
const empty = (): DeckCards => ({ main: [], extra: [] });
const indexById = (cards: Card[]) => new Map(cards.map((card) => [card.id, card]));

describe('zoneOf', () => {
	it('sends Fusion and Synchro to the Extra Deck', () => {
		expect(zoneOf(fusion)).toBe('extra');
		expect(zoneOf(synchro)).toBe('extra');
		expect(zoneOf(monster)).toBe('main');
		expect(zoneOf(spell)).toBe('main');
	});
});

describe('banLimit', () => {
	it('reads the chosen list, and allows 3 without one', () => {
		expect(banLimit(forbidden, '2010-09')).toBe(0);
		expect(banLimit(forbidden, '2009-09')).toBe(1);
		expect(banLimit(forbidden, '2008-09')).toBe(3);
		expect(banLimit(forbidden, null)).toBe(3);
	});
});

describe('checkAdd', () => {
	it('keeps Fusion/Synchro out of the Main Deck and the rest out of the Extra Deck', () => {
		expect(checkAdd(empty(), fusion, 'main', normal)).toBe('main_only');
		expect(checkAdd(empty(), monster, 'extra', normal)).toBe('extra_only');
		expect(checkAdd(empty(), fusion, 'extra', normal)).toBeNull();
		expect(checkAdd(empty(), monster, 'main', normal)).toBeNull();
	});

	it('allows 3 copies', () => {
		expect(checkAdd({ main: [3, 3, 3], extra: [] }, monster, 'main', normal)).toBe('copies');
		expect(checkAdd({ main: [3, 3], extra: [] }, monster, 'main', normal)).toBeNull();
	});

	it('follows the banlist', () => {
		expect(checkAdd(empty(), forbidden, 'main', normal)).toBe('forbidden');
		expect(checkAdd({ main: [7], extra: [] }, limited, 'main', normal)).toBe('copies');
		expect(checkAdd({ main: [8, 8], extra: [] }, semiLimited, 'main', normal)).toBe('copies');
		expect(checkAdd({ main: [8], extra: [] }, semiLimited, 'main', normal)).toBeNull();
		expect(checkAdd(empty(), forbidden, 'main', { mode: 'normal', banlist: null })).toBeNull();
	});

	it('applies the duel mode', () => {
		expect(checkAdd(empty(), speedSpell, 'main', normal)).toBe('mode');
		expect(checkAdd(empty(), spell, 'main', { ...normal, mode: 'turbo' })).toBe('mode');
		expect(checkAdd(empty(), speedSpell, 'main', { ...normal, mode: 'turbo' })).toBeNull();
	});

	it('rejects tokens and full zones', () => {
		expect(checkAdd(empty(), token, 'main', normal)).toBe('token');
		const full: DeckCards = { main: [], extra: Array.from({ length: 15 }, () => 99) };
		expect(checkAdd(full, synchro, 'extra', normal)).toBe('full');
	});
});

describe('pruneDeck', () => {
	const byId = indexById([fusion, synchro, monster, speedSpell, spell, forbidden]);

	it('drops what the rules no longer allow, in order', () => {
		const deck: DeckCards = { main: [3, 3, 3, 3, 4, 6, 77], extra: [2] };
		const result = pruneDeck(deck, byId, normal);
		expect(result.deck).toEqual({ main: [3, 3, 3], extra: [2] });
		expect(result.removed).toBe(4);
	});

	it('follows the mode', () => {
		const result = pruneDeck({ main: [4, 5], extra: [] }, byId, { ...normal, mode: 'turbo' });
		expect(result.deck.main).toEqual([4]);
	});
});

describe('banlistDates', () => {
	it('lists each date once, newest first', () => {
		expect(banlistDates([forbidden, limited, make(10)])).toEqual(['2010-09', '2009-09']);
	});
});

describe('builderCards', () => {
	it('hides tokens and alternate artworks', () => {
		const original = make(4041, { sn: [3808] });
		const alternate = make(3808, { sn: [4041] });
		const cards = [original, alternate, token, monster];
		expect(builderCards(cards, indexById(cards)).map((card) => card.id)).toEqual([4041, 3]);
	});
});

describe('sortDeckIds', () => {
	it('orders by class, then level, then the game order', () => {
		const high = make(20, { lv: 7 });
		const low = make(21, { lv: 3 });
		const normalMonster = make(22, { fr: 'Normal', mk: '', lv: 1 });
		const trap = make(23, { t: 'T', fr: 'Trap' });
		const byId = indexById([high, low, normalMonster, trap, spell]);
		expect(sortDeckIds([23, 5, 21, 20, 22], byId, new Map())).toEqual([22, 20, 21, 5, 23]);
	});
});

describe('isDeckComplete', () => {
	const cards = (count: number) => Array.from({ length: count }, () => 1);

	it('needs 40 to 60 main cards and at most 15 extra', () => {
		expect(isDeckComplete({ main: cards(40), extra: [] })).toBe(true);
		expect(isDeckComplete({ main: cards(60), extra: cards(15) })).toBe(true);
		expect(isDeckComplete({ main: cards(39), extra: [] })).toBe(false);
		expect(isDeckComplete({ main: cards(61), extra: [] })).toBe(false);
		expect(isDeckComplete({ main: cards(40), extra: cards(16) })).toBe(false);
	});
});
