/**
 * Tests against the real game data (static/data, generated locally by exportar_web.py in the
 * otn-enciclopedia-datos repo). Skipped when it is missing, as in GitHub Actions.
 */
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { applyFilter, emptyFilter, textMatcher, type TextIndex } from '#lib/search/filters.ts';
import { normalize } from '#lib/search/normalize.ts';
import { allowedInMode } from '#lib/rules/mode.ts';
import { artVariants } from '#lib/rules/variants.ts';
import { LANGS, type Card, type CpuDeck, type RawCard } from './types.ts';

const DIR = resolve(__dirname, '../../../static/data');
const present = existsSync(resolve(DIR, 'cards.json'));
// An unchecked cast on purpose: schema.test.ts checks these files against their types.
// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters
const read = <T>(file: string): T => JSON.parse(readFileSync(resolve(DIR, file), 'utf-8')) as T;

describe.skipIf(!present)('game data', () => {
	const { cards } = present ? read<{ cards: RawCard[] }>('cards.json') : { cards: [] };
	const byId = new Map(cards.map((card) => [card.id, card]));

	it('4305 cards and 148 Speed Spells', () => {
		expect(cards.length).toBe(4305);
		expect(cards.filter((card) => card.mk?.includes('v')).length).toBe(148);
	});

	it('no CPU deck breaks the rule of its mode', () => {
		const decks = read<CpuDeck[]>('cpu_decks.json');
		const failures: string[] = [];
		for (const cpuDeck of decks) {
			const mode = cpuDeck.riding ? 'turbo' : 'normal';
			for (const id of [...cpuDeck.main, ...cpuDeck.extra, ...cpuDeck.side]) {
				const card = byId.get(id);
				if (!card || !allowedInMode(card, mode)) failures.push(`${cpuDeck.deck}:${id}`);
			}
		}
		expect(decks.filter((cpuDeck) => cpuDeck.riding).length).toBeGreaterThan(0);
		expect(failures).toEqual([]);
	});

	it('alternate artworks: the obtainable card of each group is the original', () => {
		const obtainable = (card: RawCard) => Boolean(card.pk?.length || card.sd?.length);
		const groups = new Map<number, ReturnType<typeof artVariants<RawCard>>>();
		for (const card of cards) {
			const group = artVariants(card, byId);
			if (group) groups.set(group.original.id, group);
		}
		expect(groups.size).toBe(16);
		for (const group of groups.values()) {
			expect(group!.alternates.some(obtainable)).toBe(false);
			if ([group!.original, ...group!.alternates].some(obtainable))
				expect(obtainable(group!.original)).toBe(true);
		}
		expect(artVariants(byId.get(3808)!, byId)!.original.id).toBe(4041);
		expect(artVariants(byId.get(4041)!, byId)!.alternates.map((card) => card.id)).toEqual([
			3808, 3851, 5165
		]);
	});

	it('real search: "robo", English name and the combined filter', () => {
		const all: Card[] = cards.map((card, row) => ({ ...card, i: row }));
		const names = read<Record<string, string[]>>('names.json');
		const es = read<string[]>('texts/es.json');
		const en = read<string[]>('texts/en.json');
		const index: TextIndex = {
			names: all.map(
				(_, row) => ' ' + LANGS.map((code) => normalize(names[code]?.[row] ?? '')).join(' | ')
			),
			texts: all.map((_, row) => ' ' + normalize(es[row] ?? '') + ' | ' + normalize(en[row] ?? ''))
		};
		const robo = all.filter(textMatcher('robo', index)).length;
		const draw = all.filter(textMatcher('draw', index)).length;
		expect(robo).toBeGreaterThan(250);
		expect(draw).toBe(robo);
		const bewd = all.find((card) => card.pw === '89631139')!;
		expect(all.filter(textMatcher('blue-eyes white', index)).map((card) => card.id)).toContain(
			bewd.id
		);
		const filter = {
			...emptyFilter(),
			level: [4, 4] as [number, number],
			attributes: ['FIRE' as const],
			atk: [null, 1500] as [null, number],
			effects: [3]
		};
		const found = applyFilter(all, filter, 'normal', index);
		expect(found.length).toBe(6);
		expect(
			found.every(
				(card) =>
					card.lv === 4 &&
					card.at === 'FIRE' &&
					typeof card.atk === 'number' &&
					card.atk <= 1500 &&
					card.gb?.includes(3)
			)
		).toBe(true);
	});
});
