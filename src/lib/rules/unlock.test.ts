import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { Card, Pack } from '#lib/data/types.ts';
import { automaticPacks, isUnavailable } from './unlock.ts';

const FILE = resolve(__dirname, '../../../static/data/packs.json');
const present = existsSync(FILE);

describe.skipIf(!present)('automaticPacks (real data)', () => {
	const packs = present ? (JSON.parse(readFileSync(FILE, 'utf-8')) as Pack[]) : [];
	const withUnlock = packs.filter((pack) => pack.unlock);

	it('only the 7 starting packs are automatic at first', () => {
		expect(
			[...automaticPacks(withUnlock, new Set())].sort((first, second) => first - second)
		).toEqual([1, 2, 3, 4, 32, 33, 34]);
	});

	it('World Championship 11 needs packs 47-55 and the end of the story', () => {
		const worldChampionship = new Set([47, 48, 49, 50, 51, 52, 53, 54, 55]);
		expect(automaticPacks(withUnlock, worldChampionship).has(56)).toBe(false);
		expect(automaticPacks(withUnlock, new Set([23])).has(56)).toBe(false);
		expect(automaticPacks(withUnlock, new Set([...worldChampionship, 23])).has(56)).toBe(true);
		expect(automaticPacks(withUnlock, new Set([...worldChampionship, 59])).has(56)).toBe(true);
	});

	it('pack 60 is never automatic', () => {
		const everything = new Set(withUnlock.map((pack) => pack.pack));
		expect(automaticPacks(withUnlock, everything).has(60)).toBe(false);
	});
});

describe('isUnavailable', () => {
	const unlockable = new Set([1, 2, 60]);
	const card = (pk?: number[]) => ({ pk }) as Card;

	it('dims a card only when none of its unlockable packs is owned', () => {
		expect(isUnavailable(card([2]), new Set([1]), unlockable)).toBe(true);
		expect(isUnavailable(card([1, 2]), new Set([1]), unlockable)).toBe(false);
	});

	it('never dims cards without an unlockable pack', () => {
		expect(isUnavailable(card([70, 75]), new Set(), unlockable)).toBe(false);
		expect(isUnavailable(card(), new Set(), unlockable)).toBe(false);
	});
});
