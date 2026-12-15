import { describe, expect, it } from 'vitest';
import { catalogOptions, localName } from './catalog.ts';

describe('catalogOptions', () => {
	const catalog = {
		'2': { es: 'Robar', en: 'Draw' },
		'1': { es: null, en: 'Banish' },
		'28': null,
		'21': { es: null, en: null },
		'111': { es: null, en: null, ja: '★内部★' }
	};

	it('drops unnamed entries and falls back to English', () => {
		expect(catalogOptions(catalog, 'es')).toEqual([
			{ key: '1', name: 'Banish' },
			{ key: '2', name: 'Robar' }
		]);
	});

	it('keeps the game order when not alphabetical', () => {
		expect(catalogOptions(catalog, 'ja', false).map((option) => option.key)).toEqual([
			'1',
			'2',
			'111'
		]);
	});

	it('accepts a missing catalog', () => {
		expect(catalogOptions(undefined, 'en')).toEqual([]);
	});
});

describe('localName', () => {
	it('falls back to English when the language is null or missing (Korean pack names)', () => {
		expect(localName({ en: 'STARSTRIKE BLAST', ko: null }, 'ko')).toBe('STARSTRIKE BLAST');
		expect(localName({ en: 'Divine-Beast' }, 'es')).toBe('Divine-Beast');
		expect(localName({ en: null }, 'es')).toBeUndefined();
		expect(localName(undefined, 'es')).toBeUndefined();
	});
});
