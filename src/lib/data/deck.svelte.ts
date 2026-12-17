import { banlistDates, checkAdd, pruneDeck, sortDeckIds, zoneOf } from '#lib/rules/deck.ts';
import type { DeckRules, DeckZone, Rejection } from '#lib/rules/deck.ts';
import type { Mode } from './types.ts';
import { data, prefs } from './store.svelte.ts';

const DECK_KEY = 'otn.deck.v1';
const SAVED_KEY = 'otn.decks.v1';

/** A deck kept in the browser. It may be incomplete. */
export interface SavedDeck {
	id: string;
	name: string;
	main: number[];
	extra: number[];
	banlist: string;
	mode: Mode;
}

const sameIds = (first: number[], second: number[]) =>
	first.length === second.length && first.every((id, position) => id === second[position]);

function readSaved(value: unknown): SavedDeck[] {
	if (!Array.isArray(value)) return [];
	return (value as Record<string, unknown>[]).flatMap((entry) =>
		typeof entry.id === 'string'
			? [
					{
						id: entry.id,
						name: typeof entry.name === 'string' ? entry.name : '',
						main: readIds(entry.main),
						extra: readIds(entry.extra),
						banlist: typeof entry.banlist === 'string' ? entry.banlist : '',
						mode: entry.mode === 'turbo' ? ('turbo' as const) : ('normal' as const)
					}
				]
			: []
	);
}

/** Banlist choice meaning «no list». The empty string is the game's last list. */
export const NO_BANLIST = 'none';

function readIds(value: unknown): number[] {
	return Array.isArray(value)
		? value.filter((id): id is number => typeof id === 'number' && Number.isInteger(id))
		: [];
}

/** The deck being built, kept in localStorage. */
class DeckStore {
	name = $state('');
	main = $state.raw<number[]>([]);
	extra = $state.raw<number[]>([]);
	/** A banlist date, NO_BANLIST, or '' for the last list in the data. */
	banlistChoice = $state('');
	/** The decks saved in the browser. */
	saved = $state.raw<SavedDeck[]>([]);
	/** The saved deck being edited; null for a new one. */
	activeId = $state<string | null>(null);

	/** The deck on screen differs from its saved copy (or is new and not empty). */
	dirty = $derived.by(() => {
		const active = this.saved.find((entry) => entry.id === this.activeId);
		if (!active) return this.main.length + this.extra.length > 0 || this.name !== '';
		return (
			active.name !== this.name ||
			active.banlist !== this.banlistChoice ||
			active.mode !== prefs.mode ||
			!sameIds(active.main, this.main) ||
			!sameIds(active.extra, this.extra)
		);
	});

	/** The banlist date in force, or null for none. */
	banlist = $derived.by(() => {
		if (this.banlistChoice === NO_BANLIST) return null;
		return this.banlistChoice || (banlistDates(data.game?.cards ?? [])[0] ?? null);
	});
	rules = $derived<DeckRules>({ mode: prefs.mode, banlist: this.banlist });

	#started = false;

	init() {
		if (this.#started) return;
		this.#started = true;
		try {
			const stored = JSON.parse(localStorage.getItem(DECK_KEY) ?? '{}') as Record<string, unknown>;
			this.name = typeof stored.name === 'string' ? stored.name : '';
			this.main = readIds(stored.main);
			this.extra = readIds(stored.extra);
			this.banlistChoice = typeof stored.banlist === 'string' ? stored.banlist : '';
			this.saved = readSaved(JSON.parse(localStorage.getItem(SAVED_KEY) ?? '[]'));
			this.activeId =
				typeof stored.activeId === 'string' &&
				this.saved.some((entry) => entry.id === stored.activeId)
					? stored.activeId
					: null;
		} catch {
			this.main = [];
			this.extra = [];
		}
		$effect.root(() => {
			$effect(() => {
				localStorage.setItem(
					DECK_KEY,
					JSON.stringify({
						name: this.name,
						main: this.main,
						extra: this.extra,
						banlist: this.banlistChoice,
						activeId: this.activeId
					})
				);
			});
			$effect(() => {
				localStorage.setItem(SAVED_KEY, JSON.stringify(this.saved));
			});
		});
	}

	/** Adds a card to its zone (or the given one); returns why it was refused. */
	add(cardId: number, zone?: DeckZone): Rejection | null {
		const card = data.game?.byId.get(cardId);
		if (!card) return null;
		const target = zone ?? zoneOf(card);
		const rejection = checkAdd(this, card, target, this.rules);
		if (rejection) return rejection;
		this[target] = [...this[target], cardId];
		return null;
	}

	remove(zone: DeckZone, position: number) {
		this[zone] = this[zone].filter((_, index) => index !== position);
	}

	/** Saves the deck on screen: over its saved copy, or as a new one. */
	save() {
		const entry: SavedDeck = {
			id: this.activeId ?? `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`,
			name: this.name,
			main: this.main,
			extra: this.extra,
			banlist: this.banlistChoice,
			mode: prefs.mode
		};
		this.saved = this.saved.some((other) => other.id === entry.id)
			? this.saved.map((other) => (other.id === entry.id ? entry : other))
			: [...this.saved, entry];
		this.activeId = entry.id;
	}

	/** Puts a saved deck on screen, in the mode and banlist it was saved with. */
	open(id: string) {
		const entry = this.saved.find((other) => other.id === id);
		if (!entry) return;
		this.name = entry.name;
		this.main = entry.main;
		this.extra = entry.extra;
		this.banlistChoice = entry.banlist;
		prefs.mode = entry.mode;
		this.activeId = id;
	}

	/** An empty deck that is not yet saved. */
	create() {
		this.name = '';
		this.main = [];
		this.extra = [];
		this.activeId = null;
	}

	/** Deleting the deck on screen leaves it as an unsaved one. */
	delete(id: string) {
		this.saved = this.saved.filter((entry) => entry.id !== id);
		if (this.activeId === id) this.activeId = null;
	}

	clear() {
		this.main = [];
		this.extra = [];
	}

	sort(gameRank: Map<number, number>) {
		const byId = data.game?.byId;
		if (!byId) return;
		this.main = sortDeckIds(this.main, byId, gameRank);
		this.extra = sortDeckIds(this.extra, byId, gameRank);
	}

	/** Removes what the mode or banlist no longer allows; returns how many cards left. */
	enforce(): number {
		const byId = data.game?.byId;
		if (!byId) return 0;
		const { deck, removed } = pruneDeck(this, byId, this.rules);
		if (removed) {
			this.main = deck.main;
			this.extra = deck.extra;
		}
		return removed;
	}
}
export const deck = new DeckStore();
