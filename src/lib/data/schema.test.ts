/**
 * Checks the real data files (static/data) against the types in types.ts. The JSON is loaded with
 * a plain cast, so this is what keeps the types honest: if the schemas below drift from the types,
 * `npm run check` fails (expectTypeOf); if the data drifts from the schemas, `npm test` fails.
 * Skipped without data, as in GitHub Actions.
 */
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, expectTypeOf, it } from 'vitest';
import { z } from 'zod';
import {
	LANGS,
	type ArtInfo,
	type Catalogs,
	type CpuDeck,
	type Frame,
	type Pack,
	type RawCard
} from './types.ts';

const lang = z.enum(LANGS);
const localized = z.record(lang, z.string());
const ids = z.array(z.int());
const opt = <T extends z.ZodType>(t: T) => t.exactOptional();

const FRAMES = [
	'Normal',
	'Effect',
	'Tuner',
	'Tuner/Effect',
	'Synchro',
	'Synchro/Effect',
	'Synchro/Tuner/Effect',
	'Fusion',
	'Fusion/Effect',
	'Ritual',
	'Ritual/Effect',
	'Gemini',
	'Spirit',
	'Toon',
	'Union',
	'Token',
	'Spell',
	'Trap'
] as const satisfies readonly Frame[];
const stat = z.union([z.int(), z.literal('?')]);

const rawCard = z.strictObject({
	id: z.int(),
	n: z.int().min(1),
	t: z.enum(['M', 'S', 'T']),
	fr: z.enum(FRAMES),
	pw: opt(z.string().regex(/^\d{8}$/)),
	at: opt(z.enum(['DARK', 'LIGHT', 'EARTH', 'WATER', 'FIRE', 'WIND', 'DIVINE'])),
	ra: opt(z.string()),
	lv: opt(z.int().min(0).max(12)),
	atk: opt(stat),
	def: opt(stat),
	ic: opt(z.enum(['Normal', 'Continuous', 'Equip', 'Quick-Play', 'Counter', 'Field', 'Ritual'])),
	rr: opt(z.enum(['Common', 'Rare', 'Super Rare', 'Ultra Rare'])),
	dp: opt(z.int().min(0)),
	sc: opt(z.int().min(0).max(100)),
	m3: opt(z.enum(['own', 'shared'])),
	mk: opt(z.string().regex(/^[euyfrkv]+$/)),
	pk: opt(ids),
	sd: opt(z.array(z.tuple([z.int(), z.enum(['m', 'e', 's']), z.int().min(1)]))),
	bl: opt(z.record(z.string().regex(/^\d{4}-\d{2}$/), z.literal([0, 1, 2]))),
	gb: opt(ids),
	ar: opt(ids),
	ch: opt(ids),
	rc: opt(ids),
	rg: opt(ids),
	sn: opt(ids),
	img: opt(z.tuple([z.int().min(0), z.int().min(0), z.boolean()]))
});

const artInfo = z.strictObject({
	tile_l: z.int(),
	tile_s: z.int(),
	per_row: z.int(),
	per_sheet: z.int(),
	source: z.string()
});

const catalogEntry = z.partialRecord(lang, z.string().nullable()).nullable();
const catalogs = z.strictObject({
	archetypes: z.record(z.string(), localized),
	characteristics: z.record(z.string(), catalogEntry),
	races: z.record(z.string(), z.partialRecord(lang, z.string())),
	sort_order: z.record(lang, ids),
	search_genre_bits: z.record(z.string(), catalogEntry)
});

const pack = z.strictObject({
	pack: z.int(),
	name: z.record(lang, z.string().nullable()),
	description: z.record(lang, z.string().nullable()),
	kind: z.enum(['pack', 'random', 'structure_deck', 'unknown']),
	deck_file: opt(z.string()),
	cover: opt(z.string())
});

const cpuDeck = z.strictObject({
	deck: z.string(),
	kind: z.enum(['story', 'free_duel', 'free_duel_riding', 'other']),
	riding: z.boolean(),
	label: z.string(),
	character: localized.nullable(),
	main: ids,
	extra: ids,
	side: ids
});

// Checked by `npm run check` (they do nothing at run time).
expectTypeOf<z.infer<typeof rawCard>>().toEqualTypeOf<RawCard>();
expectTypeOf<z.infer<typeof artInfo>>().toEqualTypeOf<ArtInfo>();
expectTypeOf<z.infer<typeof catalogs>>().toEqualTypeOf<Catalogs>();
expectTypeOf<z.infer<typeof pack>>().toEqualTypeOf<Pack>();
expectTypeOf<z.infer<typeof cpuDeck>>().toEqualTypeOf<CpuDeck>();

const DIR = resolve(__dirname, '../../../static/data');
const present = existsSync(resolve(DIR, 'cards.json'));
// The body of a skipped describe still runs, so reading must not throw without data.
const read = (f: string): unknown =>
	present ? JSON.parse(readFileSync(resolve(DIR, f), 'utf-8')) : null;

/** Data from a file whose own test failed: the tests built on it fail too, with this message. */
function need<T>(x: T | undefined, file: string): T {
	if (x === undefined) throw new Error(`${file} does not match its schema`);
	return x;
}

/** Every issue with its path: the default message is hard to read. */
const problems = (r: z.ZodSafeParseResult<unknown>) => (r.success ? '' : z.prettifyError(r.error));

describe.skipIf(!present)('real data matches the types', () => {
	const results = {
		'cards.json': z
			.strictObject({ art: artInfo, cards: z.array(rawCard) })
			.safeParse(read('cards.json')),
		'catalogs.json': catalogs.safeParse(read('catalogs.json')),
		'packs.json': z.array(pack).safeParse(read('packs.json')),
		'cpu_decks.json': z.array(cpuDeck).safeParse(read('cpu_decks.json'))
	};
	const { cards, art } = results['cards.json'].data ?? { cards: [], art: undefined };
	const catalog = () => need(results['catalogs.json'].data, 'catalogs.json');
	const packs = results['packs.json'].data ?? [];
	const decks = results['cpu_decks.json'].data ?? [];
	const cardIds = new Set(cards.map((c) => c.id));
	const packIds = new Set(packs.map((p) => p.pack));

	it.each(Object.keys(results))('%s', (file) => {
		expect(problems(results[file as keyof typeof results])).toBe('');
	});

	it('names and texts: one non-empty string per card, in every language', () => {
		const perLang = z.array(z.string().min(1)).length(4305);
		expect(problems(z.record(lang, perLang).safeParse(read('names.json')))).toBe('');
		for (const l of LANGS) expect(problems(perLang.safeParse(read(`texts/${l}.json`))), l).toBe('');
	});

	it('card ids and indexes are unique; n is 1..N', () => {
		expect(cardIds.size).toBe(cards.length);
		expect(cards.map((c) => c.n).sort((a, b) => a - b)).toEqual(cards.map((_, i) => i + 1));
	});

	it('every reference points to something that exists', () => {
		const missing: string[] = [];
		const check = (ok: boolean, what: string) => ok || missing.push(what);
		const cat = catalog();
		const perSheet = need(art, 'cards.json').per_sheet;
		const has = (rec: Record<string, unknown>, k: number | string) => Object.hasOwn(rec, k);
		for (const c of cards) {
			for (const x of [...(c.rc ?? []), ...(c.sn ?? [])])
				check(cardIds.has(x), `${c.id} card ${x}`);
			for (const p of c.pk ?? []) check(packIds.has(p), `${c.id} pk ${p}`);
			for (const [p] of c.sd ?? []) check(packIds.has(p), `${c.id} sd ${p}`);
			for (const a of c.ar ?? []) check(has(cat.archetypes, a), `${c.id} ar ${a}`);
			for (const a of c.ch ?? []) check(has(cat.characteristics, a), `${c.id} ch ${a}`);
			for (const g of c.gb ?? []) check(has(cat.search_genre_bits, g), `${c.id} gb ${g}`);
			if (c.ra) check(has(cat.races, c.ra), `${c.id} ra ${c.ra}`);
			if (c.img) check(c.img[1] < perSheet, `${c.id} img ${c.img[1]}`);
		}
		for (const d of decks)
			for (const id of [...d.main, ...d.extra, ...d.side])
				check(cardIds.has(id), `${d.deck} card ${id}`);
		expect(missing).toEqual([]);
	});

	it('sort_order lists every card once per language', () => {
		const cat = catalog();
		const sorted = [...cardIds].sort((a, b) => a - b);
		for (const l of LANGS)
			expect(
				[...cat.sort_order[l]].sort((a, b) => a - b),
				l
			).toEqual(sorted);
	});

	it('only monsters have monster fields; only spells and traps have an icon', () => {
		const wrong = cards.filter((c) =>
			c.t === 'M'
				? // Tokens that copy another monster (Clone Token…) have no attribute and level 0.
					c.ic !== undefined || c.lv === undefined || (c.at === undefined && c.fr !== 'Token')
				: [c.at, c.ra, c.lv, c.atk, c.def].some((v) => v !== undefined) || !c.ic
		);
		expect(wrong.map((c) => c.id)).toEqual([]);
	});

	it('structure decks in packs.json have their deck file', () => {
		for (const p of packs)
			expect(p.kind === 'structure_deck', `pack ${p.pack}`).toBe(!!p.deck_file);
	});
});
