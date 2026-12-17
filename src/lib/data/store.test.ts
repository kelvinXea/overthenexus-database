import { describe, expect, it } from 'vitest';
import { buildTextIndex, textLangs, type GameData } from './store.svelte.ts';

const game = {
	cards: [{ i: 0 }, { i: 1 }],
	normalizedNames: [' dragon', ' mago']
} as unknown as GameData;

describe('buildTextIndex', () => {
	it('searches names only while the texts are missing', () => {
		const index = buildTextIndex(game, {}, 'es');
		expect(index.names).toEqual([' dragon', ' mago']);
		expect(index.texts).toEqual([' ', ' ']);
	});

	it('reads the texts of the chosen language and English', () => {
		expect(textLangs('es')).toEqual(['es', 'en']);
		expect(textLangs('en')).toEqual(['en']);
		const index = buildTextIndex(game, { es: ['Roba', 'Ataca'], en: ['Draw', 'Attack'] }, 'es');
		expect(index.texts[0]).toBe(' roba | draw');
	});

	it('reuses the index while nothing changed', () => {
		const texts = { en: ['Draw', 'Attack'] };
		const first = buildTextIndex(game, texts, 'en');
		expect(buildTextIndex(game, texts, 'en')).toBe(first);
		expect(buildTextIndex(game, { en: ['Draw', 'Attack'] }, 'en')).not.toBe(first);
	});
});
