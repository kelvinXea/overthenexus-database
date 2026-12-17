import { staticUrl } from './static.ts';
import { automaticPacks } from '#lib/rules/unlock.ts';
import { normalize } from '#lib/search/normalize.ts';
import type { TextIndex } from '#lib/search/filters.ts';
import {
	LANGS,
	type ArtInfo,
	type Card,
	type Catalogs,
	type Lang,
	type Mode,
	type Pack,
	type RawCard
} from './types.ts';

const PREFS_KEY = 'otn.preferences.v1';

function initialLang(): Lang {
	const browserLang = (typeof navigator !== 'undefined' ? navigator.language : 'es').slice(0, 2);
	return (LANGS as readonly string[]).includes(browserLang) ? (browserLang as Lang) : 'en';
}

function readPrefs(): { lang: Lang; mode: Mode; dimUnowned: boolean; dimNoteSeen: boolean } {
	try {
		const stored = JSON.parse(localStorage.getItem(PREFS_KEY) ?? '{}') as {
			lang?: unknown;
			mode?: unknown;
			dimUnowned?: unknown;
			dimNoteSeen?: unknown;
		};
		return {
			lang: LANGS.find((code) => code === stored.lang) ?? initialLang(),
			mode: stored.mode === 'turbo' ? 'turbo' : 'normal',
			dimUnowned: stored.dimUnowned === true,
			dimNoteSeen: stored.dimNoteSeen === true
		};
	} catch {
		return { lang: initialLang(), mode: 'normal', dimUnowned: false, dimNoteSeen: false };
	}
}

class Prefs {
	lang = $state<Lang>('es');
	mode = $state<Mode>('normal');
	/** Greys out cards whose packs the player has not unlocked. */
	dimUnowned = $state(false);
	/** The dimming explanation is shown once, the first time the switch is turned on. */
	dimNoteSeen = $state(false);
	dimNoteOpen = $state(false);

	#started = false;

	init() {
		if (this.#started) return;
		this.#started = true;
		const stored = readPrefs();
		this.lang = stored.lang;
		this.mode = stored.mode;
		this.dimUnowned = stored.dimUnowned;
		this.dimNoteSeen = stored.dimNoteSeen;
		$effect.root(() => {
			$effect(() => {
				localStorage.setItem(
					PREFS_KEY,
					JSON.stringify({
						lang: this.lang,
						mode: this.mode,
						dimUnowned: this.dimUnowned,
						dimNoteSeen: this.dimNoteSeen
					})
				);
			});
		});
	}
}
export const prefs = new Prefs();

const COLLECTION_KEY = 'otn.collection.v1';

/** Packs the player marked as unlocked. */
class Collection {
	marked = $state<number[]>([]);
	/** Marked packs plus the automatic ones. */
	owned = $derived.by(() => {
		const marked = new Set(this.marked);
		return new Set([...marked, ...automaticPacks(data.game?.packs ?? [], marked)]);
	});
	/** Packs the packs page lists: the only ones that can be unlocked. */
	unlockable = $derived(
		new Set((data.game?.packs ?? []).filter((pack) => pack.unlock).map((pack) => pack.pack))
	);

	#started = false;

	init() {
		if (this.#started) return;
		this.#started = true;
		try {
			const stored = JSON.parse(localStorage.getItem(COLLECTION_KEY) ?? '[]') as unknown;
			if (Array.isArray(stored))
				this.marked = stored.filter((value): value is number => Number.isInteger(value));
		} catch {
			this.marked = [];
		}
		$effect.root(() => {
			$effect(() => {
				localStorage.setItem(COLLECTION_KEY, JSON.stringify(this.marked));
			});
		});
	}

	toggle(pack: number) {
		this.marked = this.marked.includes(pack)
			? this.marked.filter((other) => other !== pack)
			: [...this.marked, pack];
	}
}
export const collection = new Collection();

export interface GameData {
	cards: Card[];
	byId: Map<number, Card>;
	names: Record<Lang, string[]>;
	catalogs: Catalogs;
	packs: Pack[];
	art: ArtInfo;
	/** Rows of each art sheet (the last one may have fewer). */
	sheetRows: number[];
	normalizedNames: string[];
}

async function fetchJson<T>(path: string): Promise<T> {
	const response = await fetch(staticUrl(path));
	if (!response.ok) throw new Error(`${path}: ${response.status}`);
	return response.json() as Promise<T>;
}

class DataStore {
	game = $state.raw<GameData | null>(null);
	error = $state<string | null>(null);
	/** Card texts per language, loaded on demand. */
	texts = $state.raw<Partial<Record<Lang, string[]>>>({});
	/** Languages whose texts failed to load; asking again retries them. */
	textsFailed = $state.raw<Lang[]>([]);
	#loading = new Map<Lang, Promise<void>>();

	/** For pages: the layout renders them only once the data has loaded. */
	get loaded(): GameData {
		if (!this.game) throw new Error('Game data is not loaded yet');
		return this.game;
	}

	async load() {
		if (this.game) return;
		try {
			const [cardsFile, names, catalogs, packs] = await Promise.all([
				fetchJson<{ art: ArtInfo; cards: RawCard[] }>('data/cards.json'),
				fetchJson<Record<Lang, string[]>>('data/names.json'),
				fetchJson<Catalogs>('data/catalogs.json'),
				fetchJson<Pack[]>('data/packs.json')
			]);
			const cards: Card[] = cardsFile.cards.map((raw, row) => ({ ...raw, i: row }));
			const cellsPerSheet: number[] = [];
			for (const card of cards)
				if (card.img)
					cellsPerSheet[card.img[0]] = Math.max(cellsPerSheet[card.img[0]] ?? 0, card.img[1] + 1);
			this.game = {
				cards,
				byId: new Map(cards.map((card) => [card.id, card])),
				names,
				catalogs,
				packs,
				art: cardsFile.art,
				sheetRows: Array.from(cellsPerSheet, (count: number | undefined) =>
					Math.ceil((count ?? 1) / cardsFile.art.per_row)
				),
				normalizedNames: cards.map(
					(_, row) => ' ' + LANGS.map((lang) => normalize(names[lang][row])).join(' | ')
				)
			};
		} catch (error) {
			this.error = String(error);
		}
	}

	loadTexts(lang: Lang): Promise<void> {
		let pending = this.#loading.get(lang);
		if (!pending) {
			this.textsFailed = this.textsFailed.filter((failed) => failed !== lang);
			pending = fetchJson<string[]>(`data/texts/${lang}.json`)
				.then((texts) => {
					this.texts = { ...this.texts, [lang]: texts };
				})
				.catch(() => {
					this.#loading.delete(lang);
					this.textsFailed = [...this.textsFailed, lang];
				});
			this.#loading.set(lang, pending);
		}
		return pending;
	}
}
export const data = new DataStore();

let lastIndex: { game: GameData; lists: string[][]; index: TextIndex } | null = null;

/** Languages whose texts the search reads: the chosen one and English. */
export const textLangs = (lang: Lang): Lang[] => (lang === 'en' ? ['en'] : [lang, 'en']);

/**
 * Search index: names in the 7 languages, plus the texts already loaded. Without texts it matches by
 * name only instead of matching everything.
 */
export function buildTextIndex(
	game: GameData,
	texts: Partial<Record<Lang, string[]>>,
	lang: Lang
): TextIndex {
	const lists = textLangs(lang)
		.map((code) => texts[code])
		.filter((list) => list !== undefined);
	// The search page is mounted again every time the user returns from a card.
	if (
		lastIndex?.game === game &&
		lastIndex.lists.length === lists.length &&
		lastIndex.lists.every((list, position) => list === lists[position])
	)
		return lastIndex.index;
	const index = {
		names: game.normalizedNames,
		texts: game.cards.map(
			(_, row) => ' ' + lists.map((list) => normalize(list[row] ?? '')).join(' | ')
		)
	};
	lastIndex = { game, lists, index };
	return index;
}
