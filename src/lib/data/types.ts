/** The 7 card languages of the game. */
export const LANGS = ['es', 'en', 'fr', 'de', 'it', 'ja', 'ko'] as const;
export type Lang = (typeof LANGS)[number];

export type CardType = 'M' | 'S' | 'T';
export type Attribute = 'DARK' | 'LIGHT' | 'EARTH' | 'WATER' | 'FIRE' | 'WIND' | 'DIVINE';
export type Icon =
	'Normal' | 'Continuous' | 'Equip' | 'Quick-Play' | 'Counter' | 'Field' | 'Ritual';
export type Rarity = 'Common' | 'Rare' | 'Super Rare' | 'Ultra Rare';

export const CARD_TYPE_LIST: readonly CardType[] = ['M', 'S', 'T'];
export const ATTRIBUTE_LIST: readonly Attribute[] = [
	'DARK',
	'LIGHT',
	'EARTH',
	'WATER',
	'FIRE',
	'WIND',
	'DIVINE'
];
export const ICON_LIST: readonly Icon[] = [
	'Normal',
	'Continuous',
	'Equip',
	'Quick-Play',
	'Field',
	'Ritual',
	'Counter'
];
export const RARITY_LIST: readonly Rarity[] = ['Common', 'Rare', 'Super Rare', 'Ultra Rare'];
/** 0 forbidden, 1 limited, 2 semi-limited. */
export type BanStatus = 0 | 1 | 2;
/** The game's frame names (frame in generar.py). */
export type Frame =
	| 'Normal'
	| 'Effect'
	| 'Tuner'
	| 'Tuner/Effect'
	| 'Synchro'
	| 'Synchro/Effect'
	| 'Synchro/Tuner/Effect'
	| 'Fusion'
	| 'Fusion/Effect'
	| 'Ritual'
	| 'Ritual/Effect'
	| 'Gemini'
	| 'Spirit'
	| 'Toon'
	| 'Union'
	| 'Token'
	| 'Spell'
	| 'Trap';
/** m main, e extra, s side. */
export type DeckSection = 'm' | 'e' | 's';
/** ATK or DEF: '?' when the game stores 511. */
export type Stat = number | '?';

/** A row of data/cards.json (short keys, written by exportar_web.py). */
/**
 * Keys are short because the file is loaded whole; each comment names the long field of
 * generar.py's cartas.json it comes from. Optional keys are left out when the source is null
 * or empty.
 */
export interface RawCard {
	/** id: the game's card id (3400..), shared with card_link, banlists and decks. */
	id: number;
	/** index: the game's internal index (1..4305), the row in its per-card tables. */
	n: number;
	/** card_type: first letter of Monster, Spell or Trap. */
	t: CardType;
	/** frame: Normal, Effect, Tuner/Effect, Synchro/Tuner/Effect, Gemini, Token, Spell, Trap… */
	fr: Frame;
	/** password: 8 digits, zero-padded. Missing on 234 cards (tokens, game-only cards…). */
	pw?: string;
	/** attribute (monsters only; missing on 4 tokens that copy another monster). */
	at?: Attribute;
	/** race: English monster type, the key of catalogs.races. */
	ra?: string;
	/** level (monsters only; 0 on those tokens). */
	lv?: number;
	/** atk (monsters only; '?' on 46 cards). */
	atk?: Stat;
	/** def (monsters only; '?' on 35 cards). */
	def?: Stat;
	/** icon: Spell and Trap property (Field, Quick-Play, Counter…). */
	ic?: Icon;
	/** rarity: from card_prop; a pack may list the card at another rarity. */
	rr?: Rarity;
	/**
	 * dp_price: DP cost from card_pwcost, likely the password purchase price (150, 300, 600 or
	 * 1000; 0 on 244 cards, mostly without a password).
	 */
	dp?: number;
	/** analysis_score: 0..100 from deckdiagnosis, used by the game's deck analysis. */
	sc?: number;
	/**
	 * model_3d: 'own' = its own model in monmodel.pac (139 cards); 'shared' = listed in
	 * monbattle_index, shown in 3D with a shared model (inferred).
	 */
	m3?: 'own' | 'shared';
	/**
	 * Marks, from the is_effect, is_tuner, is_synchro, is_fusion, is_ritual and is_token flags:
	 * e effect, u tuner, y synchro, f fusion, r ritual, k token; v Speed Spell, computed by the
	 * exporter (rules/mode.ts).
	 */
	mk?: string;
	/** packs: packs.json numbers of the packs and structure decks that contain it, sorted. */
	pk?: number[];
	/** structure_decks: [pack, section, copies]. */
	sd?: [number, DeckSection, number][];
	/** banlist: list date (YYYY-MM, 2006-09..2010-09) → status; missing = unlimited. */
	bl?: Record<string, BanStatus>;
	/** search_genre_bits: the deck editor's search categories (catalogs.search_genre_bits). */
	gb?: number[];
	/** archetypes: themes from deckdiagnosis (catalogs.archetypes). */
	ar?: number[];
	/** characteristics: from deckdiagnosis (catalogs.characteristics). */
	ch?: number[];
	/** related_cards: card ids this card links to in card_link (named cards, materials…). */
	rc?: number[];
	/**
	 * related_groups: card_link targets below 3400, read as a group or series (all Gladiator
	 * Beasts, all Speed Spells…; inferred). They have no names yet.
	 */
	rg?: number[];
	/** same_name_ids: other cards with the same English name (alternate artworks). */
	sn?: number[];
	/** Artwork from arte.json: [sheet, cell, approximate match]; see cards.json `art`. */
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
/** Text the game lacks in some languages; shown with localName (#lib/ui/catalog.ts). */
export type MaybeLocalized = Partial<Record<Lang, string | null>>;

/**
 * Some search-genre bits (whole entry null) and characteristics (every language null, or only
 * Japanese) are used by the game without a visible name.
 */
export type CatalogEntry = MaybeLocalized | null;

export interface Catalogs {
	archetypes: Record<string, Localized>;
	characteristics: Record<string, CatalogEntry>;
	/** Divine-Beast has only its English name: the game has no text for it. */
	races: Record<string, Partial<Localized>>;
	/** The game's alphabetical order, as card ids, per language. */
	sort_order: Record<Lang, number[]>;
	search_genre_bits: Record<string, CatalogEntry>;
}

export interface Pack {
	pack: number;
	/** Korean is null on 25 packs (the newest sets and the rental decks). */
	name: Record<Lang, string | null>;
	/** Also null in every language on the 15 rental decks. */
	description: Record<Lang, string | null>;
	/** 'unknown' = the 15 named rental decks (packs 82..96). */
	kind: 'pack' | 'random' | 'structure_deck' | 'unknown';
	/** Structure decks only: the game's deck file (sd01..sd20, sd_starter10). */
	deck_file?: string;
	/** File name in static/packs. */
	cover?: string;
	/** Packs 1..60 only. */
	unlock?: Unlock;
}

export type Named = Record<Lang, string>;

/** Sentence ready to show, in the two interface languages. */
export interface UnlockText {
	es: string;
	en: string;
}

/** How a pack becomes available ; `text` is the full sentence. */
export type Unlock =
	| { type: 'start'; text: UnlockText }
	| {
			type: 'story';
			text: UnlockText;
			chapter: 2 | 3 | 4 | 5 | 6 | 'final';
			/** The game's internal flag. */
			flag: number;
	  }
	| { type: 'single_duels'; text: UnlockText; count: number }
	| {
			type: 'defeat';
			text: UnlockText;
			times: 3;
			/** name is null for rivals 113..118 (pack 46). */
			opponents: { id: number; name: Named | null }[];
			tag_teams: { ids: [number, number]; names: [Named, Named] }[];
			requires_story_end?: true;
	  }
	| { type: 'event'; text: UnlockText; flag: number }
	| { type: 'duel_everyone'; text: UnlockText }
	| {
			type: 'cpu_available';
			text: UnlockText;
			mode: 'duel' | 'tag' | 'turbo' | 'tag_turbo';
			count: number;
	  }
	| { type: 'all_wce'; text: UnlockText }
	| { type: 'all_packs'; text: UnlockText; completion: 95 };

/** A row of data/cpu_decks.json: an opponent's deck. */
export interface CpuDeck {
	/** The game's file name. */
	deck: string;
	/** 'other' = default_jf, not identified yet. */
	kind: 'story' | 'free_duel' | 'free_duel_riding' | 'other';
	/** Turbo Duel deck. */
	riding: boolean;
	label: string;
	/** The opponent's name, or null when it is not known. */
	character: Localized | null;
	main: number[];
	extra: number[];
	side: number[];
}

export interface Card extends RawCard {
	/** Position in cards.json, names.json and texts/*.json. */
	i: number;
}

export type Mode = 'normal' | 'turbo';
