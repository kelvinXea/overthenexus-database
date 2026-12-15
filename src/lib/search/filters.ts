import type { Attribute, Card, CardType, Icon, Mode, Rarity, Stat } from '#lib/data/types.ts';
import { allowedInMode } from '#lib/rules/mode.ts';
import { conceptOf } from './concepts.ts';
import { queryWords } from './normalize.ts';

/** Monster traits that can be required together (Tuner + Effect…). */
export const TRAITS = [
	'normal',
	'effect',
	'synchro',
	'fusion',
	'ritual',
	'tuner',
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

export function hasTrait(card: Card, trait: Trait): boolean {
	const mk = card.mk ?? '';
	switch (trait) {
		case 'normal':
			return card.fr === 'Normal' || card.fr === 'Tuner';
		case 'effect':
			return mk.includes('e');
		case 'tuner':
			return mk.includes('u');
		case 'synchro':
			return mk.includes('y');
		case 'fusion':
			return mk.includes('f');
		case 'ritual':
			return mk.includes('r') && card.t === 'M';
		case 'toon':
			return card.fr === 'Toon';
		case 'spirit':
			return card.fr === 'Spirit';
		case 'union':
			return card.fr === 'Union';
		case 'gemini':
			return card.fr === 'Gemini';
		case 'flip':
			return card.gb?.includes(22) ?? false;
		case 'token':
			return mk.includes('k');
	}
}

/** A '?' stat has no number, so like a missing one it fails any active range. */
function inRange(stat: Stat | undefined, [min, max]: Range): boolean {
	if (min === null && max === null) return true;
	if (stat === undefined || stat === '?') return false;
	return (min === null || stat >= min) && (max === null || stat <= max);
}

const CJK = /[぀-ヿ㐀-鿿가-힯]/;

export function textMatcher(query: string, index: TextIndex | null): (card: Card) => boolean {
	const words = queryWords(query);
	if (words.length === 0 || !index) return () => true;
	const names = (row: number) => index.names[row] ?? '';
	const texts = (row: number) => index.texts[row] ?? '';
	const tests = words.map((word) => {
		const concept = conceptOf(word);
		if (concept) {
			return (row: number) => concept.pattern.test(texts(row)) || concept.pattern.test(names(row));
		}
		// Latin words match at word start; Japanese and Korean have no spaces, so anywhere.
		const needle = CJK.test(word) ? word : ' ' + word;
		return (row: number) => names(row).includes(needle) || texts(row).includes(needle);
	});
	return (card) => tests.every((test) => test(card.i));
}

export function applyFilter(
	cards: Card[],
	filter: Filter,
	mode: Mode,
	index: TextIndex | null
): Card[] {
	const text = textMatcher(filter.q, index);
	const types = new Set(filter.types);
	const attributes = new Set(filter.attributes);
	const races = new Set(filter.races);
	const icons = new Set(filter.icons);
	const rarities = new Set(filter.rarities);
	const packs = new Set(filter.packs);
	const archetypes = new Set(filter.archetypes);
	const characteristics = new Set(filter.characteristics);
	return cards.filter((card) => {
		if (!allowedInMode(card, mode)) return false;
		if (types.size && !types.has(card.t)) return false;
		if (attributes.size && !(card.at && attributes.has(card.at))) return false;
		if (races.size && !(card.ra && races.has(card.ra))) return false;
		if (icons.size && !(card.ic && icons.has(card.ic))) return false;
		if (rarities.size && !(card.rr && rarities.has(card.rr))) return false;
		for (const trait of filter.traits) if (!hasTrait(card, trait)) return false;
		if (
			!inRange(card.lv, filter.level) ||
			!inRange(card.atk, filter.atk) ||
			!inRange(card.def, filter.def)
		)
			return false;
		for (const effect of filter.effects) if (!card.gb?.includes(effect)) return false;
		if (archetypes.size && !card.ar?.some((id) => archetypes.has(id))) return false;
		if (characteristics.size && !card.ch?.some((id) => characteristics.has(id))) return false;
		if (
			packs.size &&
			!(card.pk?.some((pack) => packs.has(pack)) || card.sd?.some(([pack]) => packs.has(pack)))
		)
			return false;
		return text(card);
	});
}

/** Returns a sorted copy. "game" is the game's alphabetical order in the card language. */
export function sortCards(cards: Card[], sort: Sort, gameRank: Map<number, number>): Card[] {
	const sorted = [...cards];
	// '?' and missing values go last; a '?' left in the subtraction would give NaN and an unstable sort.
	const rank = (stat: Stat | undefined) => (typeof stat === 'number' ? stat : -1);
	switch (sort) {
		case 'game':
			return sorted.sort(
				(first, second) => (gameRank.get(first.id) ?? 1e9) - (gameRank.get(second.id) ?? 1e9)
			);
		case 'id':
			return sorted.sort((first, second) => first.id - second.id);
		case 'atk':
			return sorted.sort(
				(first, second) => rank(second.atk) - rank(first.atk) || first.id - second.id
			);
		case 'def':
			return sorted.sort(
				(first, second) => rank(second.def) - rank(first.def) || first.id - second.id
			);
		case 'level':
			return sorted.sort(
				(first, second) => rank(second.lv) - rank(first.lv) || first.id - second.id
			);
		case 'score':
			return sorted.sort(
				(first, second) => rank(second.sc) - rank(first.sc) || first.id - second.id
			);
	}
}
