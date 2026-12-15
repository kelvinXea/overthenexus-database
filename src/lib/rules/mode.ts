import type { RawCard, Mode } from '#lib/data/types.ts';

/**
 * Mark "v" is set by exportar_web.py with the game's rule (main 0x02023df8):
 * a Spell with 3401 <= id < 3600 and id != 3500.
 */
export function isSpeedSpell(card: Pick<RawCard, 'mk'>): boolean {
	return card.mk?.includes('v') ?? false;
}

/**
 * What the game's deck editor lists in each mode (ov008):
 * - normal: everything except Speed Spells;
 * - turbo: monsters and traps, and Speed Spells as the only spells.
 */
export function allowedInMode(card: Pick<RawCard, 't' | 'mk'>, mode: Mode): boolean {
	if (mode === 'normal') return !isSpeedSpell(card);
	return card.t !== 'S' || isSpeedSpell(card);
}
