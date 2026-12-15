import { describe, expect, it } from 'vitest';
import type { Card } from '#lib/data/types.ts';
import { monsterClass } from './frame.ts';

const card = (type: Card['t'], frame: Card['fr']) => ({ t: type, fr: frame }) as Card;

describe('monsterClass', () => {
	it('names the class like the TCG', () => {
		expect(monsterClass(card('M', 'Tuner/Effect'), 'en')).toBe('Tuner/Effect');
		expect(monsterClass(card('M', 'Fusion/Effect'), 'es')).toBe('Fusión/Efecto');
		expect(monsterClass(card('M', 'Normal'), 'es')).toBe('Normal');
		expect(monsterClass(card('M', 'Synchro/Tuner/Effect'), 'en')).toBe('Synchro/Tuner/Effect');
	});

	it('adds the effect the game frame leaves implicit', () => {
		expect(monsterClass(card('M', 'Spirit'), 'en')).toBe('Spirit/Effect');
		expect(monsterClass(card('M', 'Tuner'), 'en')).toBe('Tuner/Normal');
	});

	it('is empty for spells and traps', () => {
		expect(monsterClass(card('S', 'Spell'), 'en')).toBe('');
	});
});
