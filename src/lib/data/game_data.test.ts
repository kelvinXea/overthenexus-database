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
const read = <T>(f: string): T => JSON.parse(readFileSync(resolve(DIR, f), 'utf-8')) as T;

describe.skipIf(!present)('game data', () => {
	const { cards } = present ? read<{ cards: RawCard[] }>('cards.json') : { cards: [] };
	const byId = new Map(cards.map((c) => [c.id, c]));

	it('4305 cards and 148 Speed Spells', () => {
		expect(cards.length).toBe(4305);
		expect(cards.filter((c) => c.mk?.includes('v')).length).toBe(148);
	});

	it('no CPU deck breaks the rule of its mode', () => {
		const decks = read<CpuDeck[]>('cpu_decks.json');
		const failures: string[] = [];
		for (const d of decks) {
			const mode = d.riding ? 'turbo' : 'normal';
			for (const id of [...d.main, ...d.extra, ...d.side]) {
				const c = byId.get(id);
				if (!c || !allowedInMode(c, mode)) failures.push(`${d.deck}:${id}`);
			}
		}
		expect(decks.filter((d) => d.riding).length).toBeGreaterThan(0);
		expect(failures).toEqual([]);
	});

	it('alternate artworks: the obtainable card of each group is the original', () => {
		const obtainable = (c: RawCard) => Boolean(c.pk?.length || c.sd?.length);
		const groups = new Map<number, ReturnType<typeof artVariants<RawCard>>>();
		for (const c of cards) {
			const v = artVariants(c, byId);
			if (v) groups.set(v.original.id, v);
		}
		expect(groups.size).toBe(16);
		for (const v of groups.values()) {
			expect(v!.alternates.some(obtainable)).toBe(false);
			if ([v!.original, ...v!.alternates].some(obtainable))
				expect(obtainable(v!.original)).toBe(true);
		}
		expect(artVariants(byId.get(3808)!, byId)!.original.id).toBe(4041);
		expect(artVariants(byId.get(4041)!, byId)!.alternates.map((c) => c.id)).toEqual([
			3808, 3851, 5165
		]);
	});

	it('real search: "robo", English name and the combined filter', () => {
		const cs: Card[] = cards.map((c, i) => ({ ...c, i }));
		const names = read<Record<string, string[]>>('names.json');
		const es = read<string[]>('texts/es.json');
		const en = read<string[]>('texts/en.json');
		const index: TextIndex = {
			names: cs.map((_, i) => ' ' + LANGS.map((l) => normalize(names[l]?.[i] ?? '')).join(' | ')),
			texts: cs.map((_, i) => ' ' + normalize(es[i] ?? '') + ' | ' + normalize(en[i] ?? ''))
		};
		const robo = cs.filter(textMatcher('robo', index)).length;
		const draw = cs.filter(textMatcher('draw', index)).length;
		expect(robo).toBeGreaterThan(250);
		expect(draw).toBe(robo);
		const bewd = cs.find((c) => c.pw === '89631139')!;
		expect(cs.filter(textMatcher('blue-eyes white', index)).map((c) => c.id)).toContain(bewd.id);
		const f = {
			...emptyFilter(),
			level: [4, 4] as [number, number],
			attributes: ['FIRE' as const],
			atk: [null, 1500] as [null, number],
			effects: [3]
		};
		const r = applyFilter(cs, f, 'normal', index);
		expect(r.length).toBe(6);
		expect(
			r.every(
				(c) =>
					c.lv === 4 &&
					c.at === 'FIRE' &&
					typeof c.atk === 'number' &&
					c.atk <= 1500 &&
					c.gb?.includes(3)
			)
		).toBe(true);
	});
});
