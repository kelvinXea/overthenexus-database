import type { Card, Mode } from '#lib/data/types.ts';
import { allowedInMode } from './mode.ts';
import { artVariants } from './variants.ts';

export type DeckZone = 'main' | 'extra';

/** Main 40..60 and Extra 0..15, confirmed by the user [V]. */
export const DECK_LIMITS = {
	main: { min: 40, max: 60 },
	extra: { min: 0, max: 15 },
	copies: 3
} as const;

export interface DeckCards {
	main: number[];
	extra: number[];
}

export interface DeckRules {
	mode: Mode;
	/** Banlist date (YYYY-MM), or null for no banlist. */
	banlist: string | null;
}

export type Rejection =
	'token' | 'mode' | 'extra_only' | 'main_only' | 'forbidden' | 'copies' | 'full';

/** Fusion and Synchro monsters go to the Extra Deck, everything else to the Main Deck. */
export function zoneOf(card: Pick<Card, 'mk'>): DeckZone {
	const marks = card.mk ?? '';
	return marks.includes('f') || marks.includes('y') ? 'extra' : 'main';
}

/** Copies allowed under a banlist: 0 forbidden, 1 limited, 2 semi-limited, 3 otherwise. */
export function banLimit(card: Pick<Card, 'bl'>, banlist: string | null): number {
	if (banlist === null) return DECK_LIMITS.copies;
	return card.bl?.[banlist] ?? DECK_LIMITS.copies;
}

/** Banlist dates present in the data, newest first. */
export function banlistDates(cards: Pick<Card, 'bl'>[]): string[] {
	const dates = new Set<string>();
	for (const card of cards) for (const date of Object.keys(card.bl ?? {})) dates.add(date);
	return [...dates].sort().reverse();
}

/** The cards the builder lists: no tokens, and only the original of each alternate-art group. */
export function builderCards(cards: Card[], byId: Map<number, Card>): Card[] {
	return cards.filter((card) => {
		if (card.mk?.includes('k')) return false;
		const variants = artVariants(card, byId);
		return !variants || variants.original === card;
	});
}

export function countCopies(deck: DeckCards, cardId: number): number {
	let copies = 0;
	for (const id of deck.main) if (id === cardId) copies++;
	for (const id of deck.extra) if (id === cardId) copies++;
	return copies;
}

/** Why the card cannot be added to the zone, or null when it can. */
export function checkAdd(
	deck: DeckCards,
	card: Card,
	zone: DeckZone,
	rules: DeckRules
): Rejection | null {
	if (card.mk?.includes('k')) return 'token';
	if (!allowedInMode(card, rules.mode)) return 'mode';
	const home = zoneOf(card);
	if (zone !== home) return zone === 'extra' ? 'extra_only' : 'main_only';
	const limit = banLimit(card, rules.banlist);
	if (limit === 0) return 'forbidden';
	if (countCopies(deck, card.id) >= limit) return 'copies';
	if (deck[zone].length >= DECK_LIMITS[zone].max) return 'full';
	return null;
}

/** A deck the game would accept for a duel: a full Main Deck and an Extra Deck within its limit. */
export function isDeckComplete(deck: DeckCards): boolean {
	return (
		deck.main.length >= DECK_LIMITS.main.min &&
		deck.main.length <= DECK_LIMITS.main.max &&
		deck.extra.length <= DECK_LIMITS.extra.max
	);
}

/** Keeps, in order, the cards that still fit the rules; `removed` counts the rest. */
export function pruneDeck(
	deck: DeckCards,
	byId: Map<number, Card>,
	rules: DeckRules
): { deck: DeckCards; removed: number } {
	const kept: DeckCards = { main: [], extra: [] };
	let removed = 0;
	for (const zone of ['main', 'extra'] as const) {
		for (const id of deck[zone]) {
			const card = byId.get(id);
			if (card && checkAdd(kept, card, zone, rules) === null) kept[zone].push(id);
			else removed++;
		}
	}
	return { deck: kept, removed };
}

/** Normal monsters, effect monsters, rituals, fusions, synchros, spells, traps. */
function sortGroup(card: Card): number {
	if (card.t === 'S') return 5;
	if (card.t === 'T') return 6;
	const marks = card.mk ?? '';
	if (marks.includes('y')) return 4;
	if (marks.includes('f')) return 3;
	if (marks.includes('r')) return 2;
	return marks.includes('e') ? 1 : 0;
}

/** Orders a zone by card class, then level (high first), then the game's alphabetical order. */
export function sortDeckIds(
	ids: number[],
	byId: Map<number, Card>,
	gameRank: Map<number, number>
): number[] {
	const rank = (id: number) => gameRank.get(id) ?? Number.MAX_SAFE_INTEGER;
	return ids
		.map((id) => ({ id, card: byId.get(id) }))
		.sort((first, second) => {
			if (!first.card || !second.card) return 0;
			return (
				sortGroup(first.card) - sortGroup(second.card) ||
				(second.card.lv ?? 0) - (first.card.lv ?? 0) ||
				rank(first.id) - rank(second.id)
			);
		})
		.map((entry) => entry.id);
}
