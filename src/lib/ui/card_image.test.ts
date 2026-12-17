import { describe, expect, it, vi } from 'vitest';

vi.mock('$app/paths', () => ({ asset: (path: string) => `./${path}` }));

const { cardImageUrl } = await import('./card_image.ts');

describe('cardImageUrl', () => {
	it('uses Spanish images for Spanish only', () => {
		expect(cardImageUrl(4041, 'es', 'list')).toBe('./list/en/4041.webp');
		expect(cardImageUrl(4041, 'es', 'thumbs')).toBe('./thumbs/es/4041.webp');
		for (const lang of ['en', 'fr', 'de', 'it', 'ja', 'ko'] as const)
			expect(cardImageUrl(4041, lang, 'cards')).toBe('./cards/en/4041.webp');
	});
});
