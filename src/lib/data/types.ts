/** The 7 card languages of the game. */
export const LANGS = ['es', 'en', 'fr', 'de', 'it', 'ja', 'ko'] as const;
export type Lang = (typeof LANGS)[number];

export type CardType = 'M' | 'S' | 'T';
export type Attribute = 'DARK' | 'LIGHT' | 'EARTH' | 'WATER' | 'FIRE' | 'WIND' | 'DIVINE';
export type Icon =
	'Normal' | 'Continuous' | 'Equip' | 'Quick-Play' | 'Counter' | 'Field' | 'Ritual';
export type Rarity = 'Common' | 'Rare' | 'Super Rare' | 'Ultra Rare';
/** 0 forbidden, 1 limited, 2 semi-limited. */
export type BanStatus = 0 | 1 | 2;

/** A row of data/cards.json (short keys, written by exportar_web.py). */
export interface RawCard {
	id: number;
	/** The game's internal index (1..4305). */
	n: number;
	t: CardType;
	/** Frame: Effect, Tuner/Effect, Spell, Trap… */
	fr: string;
	pw?: string;
	at?: Attribute;
	ra?: string;
	lv?: number;
	atk?: number;
	def?: number;
	ic?: Icon;
	rr?: Rarity;
	dp?: number;
	sc?: number;
	m3?: 'own' | 'shared';
	/** Marks: e effect, u tuner, y synchro, f fusion, r ritual, k token, v Speed Spell. */
	mk?: string;
	pk?: number[];
	/** Structure decks: [pack, section m/e/s, copies]. */
	sd?: [number, string, number][];
	bl?: Record<string, BanStatus>;
	/** The game's search-genre bits (catalogs.search_genre_bits). */
	gb?: number[];
	ar?: number[];
	ch?: number[];
	rc?: number[];
	rg?: number[];
	/** Other cards with the same English name (alternate artworks). */
	sn?: number[];
	/** Artwork: [sheet, cell, approximate]. */
	img?: [number, number, boolean];
}

export interface ArtInfo {
	tile_l: number;
	tile_s: number;
	per_row: number;
	per_sheet: number;
	source: string;
}

export type Localized = Record<Lang, string>;

/**
 * Some search-genre bits (whole entry null) and characteristics (every language null, or only
 * Japanese) are used by the game without a visible name.
 */
export type CatalogEntry = Partial<Record<Lang, string | null>> | null;

export interface Catalogs {
	archetypes: Record<string, Localized>;
	characteristics: Record<string, CatalogEntry>;
	races: Record<string, Localized>;
	/** The game's alphabetical order, as card ids, per language. */
	sort_order: Record<Lang, number[]>;
	search_genre_bits: Record<string, CatalogEntry>;
}

export interface Pack {
	pack: number;
	name: Localized;
	description: Localized;
	kind: 'pack' | 'random' | 'structure_deck' | 'unknown';
	cover?: string;
}

export interface Card extends RawCard {
	/** Position in cards.json, names.json and texts/*.json. */
	i: number;
}

export type Mode = 'normal' | 'turbo';
