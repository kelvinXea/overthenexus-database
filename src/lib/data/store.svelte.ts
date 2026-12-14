import { staticUrl } from './static.ts';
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
	const nav = (typeof navigator !== 'undefined' ? navigator.language : 'es').slice(0, 2);
	return (LANGS as readonly string[]).includes(nav) ? (nav as Lang) : 'en';
}

function readPrefs(): { lang: Lang; mode: Mode } {
	try {
		const p = JSON.parse(localStorage.getItem(PREFS_KEY) ?? '{}') as {
			lang?: unknown;
			mode?: unknown;
		};
		return {
			lang: LANGS.find((l) => l === p.lang) ?? initialLang(),
			mode: p.mode === 'turbo' ? 'turbo' : 'normal'
		};
	} catch {
		return { lang: initialLang(), mode: 'normal' };
	}
}

class Prefs {
	lang = $state<Lang>('es');
	mode = $state<Mode>('normal');

	init() {
		const p = readPrefs();
		this.lang = p.lang;
		this.mode = p.mode;
		$effect.root(() => {
			$effect(() => {
				localStorage.setItem(PREFS_KEY, JSON.stringify({ lang: this.lang, mode: this.mode }));
			});
		});
	}
}
export const prefs = new Prefs();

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
	const r = await fetch(staticUrl(path));
	if (!r.ok) throw new Error(`${path}: ${r.status}`);
	return r.json() as Promise<T>;
}

class DataStore {
	game = $state.raw<GameData | null>(null);
	error = $state<string | null>(null);
	/** Card texts per language, loaded on demand. */
	texts = $state.raw<Partial<Record<Lang, string[]>>>({});
	#loading = new Map<Lang, Promise<void>>();

	/** For pages: the layout renders them only once the data has loaded. */
	get loaded(): GameData {
		if (!this.game) throw new Error('Game data is not loaded yet');
		return this.game;
	}

	async load() {
		if (this.game) return;
		try {
			const [c, names, catalogs, packs] = await Promise.all([
				fetchJson<{ art: ArtInfo; cards: RawCard[] }>('data/cards.json'),
				fetchJson<Record<Lang, string[]>>('data/names.json'),
				fetchJson<Catalogs>('data/catalogs.json'),
				fetchJson<Pack[]>('data/packs.json')
			]);
			const cards: Card[] = c.cards.map((x, i) => ({ ...x, i }));
			const cellsPerSheet: number[] = [];
			for (const x of cards)
				if (x.img) cellsPerSheet[x.img[0]] = Math.max(cellsPerSheet[x.img[0]] ?? 0, x.img[1] + 1);
			this.game = {
				cards,
				byId: new Map(cards.map((x) => [x.id, x])),
				names,
				catalogs,
				packs,
				art: c.art,
				sheetRows: Array.from(cellsPerSheet, (n: number | undefined) =>
					Math.ceil((n ?? 1) / c.art.per_row)
				),
				normalizedNames: cards.map(
					(_, i) => ' ' + LANGS.map((l) => normalize(names[l][i])).join(' | ')
				)
			};
		} catch (e) {
			this.error = String(e);
		}
	}

	loadTexts(lang: Lang): Promise<void> {
		let p = this.#loading.get(lang);
		if (!p) {
			p = fetchJson<string[]>(`data/texts/${lang}.json`).then((t) => {
				this.texts = { ...this.texts, [lang]: t };
			});
			this.#loading.set(lang, p);
		}
		return p;
	}
}
export const data = new DataStore();

/** Search index: names in the 7 languages, plus texts in the chosen language and English. */
export function buildTextIndex(
	game: GameData,
	texts: Partial<Record<Lang, string[]>>,
	lang: Lang
): TextIndex | null {
	const langs: Lang[] = lang === 'en' ? ['en'] : [lang, 'en'];
	const lists = langs.map((l) => texts[l]).filter((x) => x !== undefined);
	if (lists.length < langs.length) return null;
	return {
		names: game.normalizedNames,
		texts: game.cards.map((_, i) => ' ' + lists.map((x) => normalize(x[i] ?? '')).join(' | '))
	};
}
