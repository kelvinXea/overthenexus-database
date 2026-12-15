import type { Card } from '#lib/data/types.ts';
import type { Trait } from '#lib/search/filters.ts';
import { TRAIT_NAMES, type UiLang } from './strings.ts';

/** Background class for the card frame colour (--color-frame-* variables). */
export function frameColor(card: Card): string {
	if (card.t === 'S') return 'bg-frame-spell';
	if (card.t === 'T') return 'bg-frame-trap';
	const mk = card.mk ?? '';
	if (mk.includes('k')) return 'bg-frame-token';
	if (mk.includes('y')) return 'bg-frame-synchro';
	if (mk.includes('f')) return 'bg-frame-fusion';
	if (mk.includes('r')) return 'bg-frame-ritual';
	if (mk.includes('e')) return 'bg-frame-effect';
	return 'bg-frame-normal';
}

const FRAME_PART: Record<string, Trait> = {
	Normal: 'normal',
	Effect: 'effect',
	Tuner: 'tuner',
	Synchro: 'synchro',
	Fusion: 'fusion',
	Ritual: 'ritual',
	Toon: 'toon',
	Spirit: 'spirit',
	Union: 'union',
	Gemini: 'gemini',
	Token: 'token'
};
/** Classes whose frame is Effect but the game's frame name leaves it out. */
const IMPLIED_EFFECT = new Set(['Toon', 'Spirit', 'Union', 'Gemini']);

/** Monster class as printed in the TCG: «Tuner/Effect», «Fusion/Effect», «Normal»… Empty for non-monsters. */
export function monsterClass(card: Card, uiLanguage: UiLang): string {
	if (card.t !== 'M') return '';
	const parts = card.fr.split('/');
	const last = parts.at(-1) ?? '';
	// A Tuner with no effect is a Normal Tuner.
	if (card.fr === 'Tuner') parts.push('Normal');
	else if (IMPLIED_EFFECT.has(last)) parts.push('Effect');
	return parts
		.map((part) => {
			const trait = FRAME_PART[part];
			return trait ? TRAIT_NAMES[uiLanguage][trait] : part;
		})
		.join('/');
}
