import type { Attribute, Card, CardType, Icon, Mode, Rarity, Stat } from '#lib/data/types.ts';
import { allowedInMode } from '#lib/rules/mode.ts';
import { conceptOf } from './concepts.ts';
import { queryWords } from './normalize.ts';

/** Monster traits that can be required together (Tuner + Effect…). */
export const TRAITS = [
	'normal',
	'effect',
	'tuner',
	'synchro',
	'fusion',
	'ritual',
	'toon',
	'spirit',
	'union',
	'gemini',
	'flip',
	'token'
] as const;
export type Trait = (typeof TRAITS)[number];

export type Range = [number | null, number | null];

export interface Filter {
	q: string;
	types: CardType[];
	attributes: Attribute[];
	races: string[];
	traits: Trait[];
	icons: Icon[];
	rarities: Rarity[];
	level: Range;
	atk: Range;
	def: Range;
	/** The game's search effects: the card must have all of them. */
	effects: number[];
	archetypes: number[];
	characteristics: number[];
	/** The card is in any of these (pack or structure deck). */
	packs: number[];
	sort: Sort;
}

export const SORTS = ['game', 'id', 'atk', 'def', 'level', 'score'] as const;
export type Sort = (typeof SORTS)[number];

export function emptyFilter(): Filter {
	return {
		q: '',
		types: [],
		attributes: [],
		races: [],
		traits: [],
		icons: [],
		rarities: [],
		level: [null, null],
		atk: [null, null],
		def: [null, null],
		effects: [],
		archetypes: [],
		characteristics: [],
		packs: [],
		sort: 'game'
	};
}

/** Normalized search text per card (position i), each with a leading space to match word starts. */
export interface TextIndex {
	/** Names in the 7 languages. */
	names: string[];
	/** Card texts in the loaded languages. */
	texts: string[];
}

export function hasTrait(c: Card, trait: Trait): boolean {
	const mk = c.mk ?? '';
	switch (trait) {
		case 'normal':
			return c.fr === 'Normal' || c.fr === 'Tuner';
		case 'effect':
			return mk.includes('e');
		case 'tuner':
			return mk.includes('u');
		case 'synchro':
			return mk.includes('y');
		case 'fusion':
			return mk.includes('f');
		case 'ritual':
			return mk.includes('r') && c.t === 'M';
		case 'toon':
			return c.fr === 'Toon';
		case 'spirit':
			return c.fr === 'Spirit';
		case 'union':
			return c.fr === 'Union';
		case 'gemini':
			return c.fr === 'Gemini';
		case 'flip':
			return c.gb?.includes(22) ?? false;
		case 'token':
			return mk.includes('k');
	}
}

/** A '?' stat has no number, so like a missing one it fails any active range. */
function inRange(v: Stat | undefined, [min, max]: Range): boolean {
	if (min === null && max === null) return true;
	if (v === undefined || v === '?') return false;
	return (min === null || v >= min) && (max === null || v <= max);
}

const CJK = /[぀-ヿ㐀-鿿가-힯]/;

export function textMatcher(q: string, index: TextIndex | null): (c: Card) => boolean {
	const words = queryWords(q);
	if (words.length === 0 || !index) return () => true;
	const names = (i: number) => index.names[i] ?? '';
	const texts = (i: number) => index.texts[i] ?? '';
	const tests = words.map((w) => {
		const concept = conceptOf(w);
		if (concept) {
			return (i: number) => concept.pattern.test(texts(i)) || concept.pattern.test(names(i));
		}
		// Latin words match at word start; Japanese and Korean have no spaces, so anywhere.
		const needle = CJK.test(w) ? w : ' ' + w;
		return (i: number) => names(i).includes(needle) || texts(i).includes(needle);
	});
	return (c) => tests.every((test) => test(c.i));
}

export function applyFilter(cards: Card[], f: Filter, mode: Mode, index: TextIndex | null): Card[] {
	const text = textMatcher(f.q, index);
	const types = new Set(f.types);
	const attributes = new Set(f.attributes);
	const races = new Set(f.races);
	const icons = new Set(f.icons);
	const rarities = new Set(f.rarities);
	const packs = new Set(f.packs);
	const archetypes = new Set(f.archetypes);
	const characteristics = new Set(f.characteristics);
	return cards.filter((c) => {
		if (!allowedInMode(c, mode)) return false;
		if (types.size && !types.has(c.t)) return false;
		if (attributes.size && !(c.at && attributes.has(c.at))) return false;
		if (races.size && !(c.ra && races.has(c.ra))) return false;
		if (icons.size && !(c.ic && icons.has(c.ic))) return false;
		if (rarities.size && !(c.rr && rarities.has(c.rr))) return false;
		for (const t of f.traits) if (!hasTrait(c, t)) return false;
		if (!inRange(c.lv, f.level) || !inRange(c.atk, f.atk) || !inRange(c.def, f.def)) return false;
		for (const e of f.effects) if (!c.gb?.includes(e)) return false;
		if (archetypes.size && !c.ar?.some((a) => archetypes.has(a))) return false;
		if (characteristics.size && !c.ch?.some((a) => characteristics.has(a))) return false;
		if (packs.size && !(c.pk?.some((p) => packs.has(p)) || c.sd?.some(([p]) => packs.has(p))))
			return false;
		return text(c);
	});
}

/** Returns a sorted copy. "game" is the game's alphabetical order in the card language. */
export function sortCards(cards: Card[], sort: Sort, gameRank: Map<number, number>): Card[] {
	const v = [...cards];
	// '?' and missing values go last; a '?' left in the subtraction would give NaN and an unstable sort.
	const num = (x: Stat | undefined) => (typeof x === 'number' ? x : -1);
	switch (sort) {
		case 'game':
			return v.sort((a, b) => (gameRank.get(a.id) ?? 1e9) - (gameRank.get(b.id) ?? 1e9));
		case 'id':
			return v.sort((a, b) => a.id - b.id);
		case 'atk':
			return v.sort((a, b) => num(b.atk) - num(a.atk) || a.id - b.id);
		case 'def':
			return v.sort((a, b) => num(b.def) - num(a.def) || a.id - b.id);
		case 'level':
			return v.sort((a, b) => num(b.lv) - num(a.lv) || a.id - b.id);
		case 'score':
			return v.sort((a, b) => num(b.sc) - num(a.sc) || a.id - b.id);
	}
}
