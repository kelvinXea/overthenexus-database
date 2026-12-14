import type { Card } from '#lib/data/types.ts';

/** Background class for the card frame colour (--color-frame-* variables). */
export function frameColor(c: Card): string {
	if (c.t === 'S') return 'bg-frame-spell';
	if (c.t === 'T') return 'bg-frame-trap';
	const mk = c.mk ?? '';
	if (mk.includes('k')) return 'bg-frame-token';
	if (mk.includes('y')) return 'bg-frame-synchro';
	if (mk.includes('f')) return 'bg-frame-fusion';
	if (mk.includes('r')) return 'bg-frame-ritual';
	if (mk.includes('e')) return 'bg-frame-effect';
	return 'bg-frame-normal';
}
