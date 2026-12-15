import type { Attribute, CardType, Icon } from '#lib/data/types.ts';
import type { Trait } from '#lib/search/filters.ts';

/** Paths under static/icons, without extension. `null` means the option has no icon and is shown as text. */
const slug = (name: string) => name.toLowerCase().replaceAll(' ', '-');

export const raceIcon = (race: string) => `races/${slug(race)}`;
export const attributeIcon = (attribute: Attribute) => `attributes/${slug(attribute)}`;

export const CARD_TYPE_ICONS: Record<CardType, string> = {
	M: 'frames/all-monsters',
	S: 'frames/spell',
	T: 'frames/trap'
};

export const TRAIT_ICONS: Record<Trait, string | null> = {
	normal: 'frames/normal',
	effect: 'frames/effect',
	tuner: 'effects/tuner',
	synchro: 'frames/synchro',
	fusion: 'frames/fusion',
	ritual: 'frames/ritual',
	toon: 'effects/toon',
	spirit: 'effects/spirit',
	union: 'effects/union',
	gemini: 'effects/gemini',
	flip: 'effects/flip-effect',
	token: 'effects/token'
};

export const PROPERTY_ICONS: Record<Icon, string> = {
	Normal: 'properties/normal',
	Continuous: 'properties/continuous',
	Equip: 'properties/equip',
	'Quick-Play': 'properties/quick-play',
	Counter: 'properties/counter',
	Field: 'properties/field',
	Ritual: 'properties/ritual'
};

/**
 * Icon per search_genre_bits key. Bits 35 and 36 are matched to tuner and synchro by the cards that carry them.
 * Absent keys have no icon in the game's editor.
 */
export const EFFECT_ICONS: Record<number, string> = {
	0: 'recover-life-points',
	1: 'reduce-life-points',
	2: 'increase-draw',
	3: 'increase-decrease-atk-def',
	4: 'cancel-out-effect',
	5: 'search-deck',
	6: 'recover-cards-from-graveyard',
	7: 'special-summon',
	8: 'change-card-position',
	9: 'change-control',
	10: 'destroy-monster',
	11: 'destroy-spell-trap',
	12: 'hand-destruction',
	13: 'deck-destruction',
	14: 'remove-card-from-play',
	15: 'return-card',
	16: 'pierce',
	17: 'direct-attack',
	18: 'multiple-attack',
	19: 'cannot-be-destroyed',
	20: 'restrict-attack',
	21: 'cannot-perform-normal-summon',
	22: 'flip-effect',
	23: 'toon',
	24: 'spirit',
	25: 'union',
	26: 'gemini',
	27: 'lv-monsters',
	29: 'fusion',
	30: 'token',
	31: 'spell-counter',
	32: 'gamble',
	35: 'tuner',
	36: 'synchro',
	39: 'light',
	40: 'dark',
	41: 'earth',
	42: 'water',
	43: 'fire',
	44: 'wind'
};
export const effectIcon = (bit: number): string | null => {
	const name = EFFECT_ICONS[bit];
	return name ? `effects/${name}` : null;
};
