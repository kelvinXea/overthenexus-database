<script lang="ts">
	import type { Snippet } from 'svelte';
	import { data, prefs } from '#lib/data/store.svelte.ts';
	import type { Attribute, CardType, Icon, Rarity } from '#lib/data/types.ts';
	import { SORTS, TRAITS, type Filter, type Range } from '#lib/search/filters.ts';
	import { catalogOptions, localName, type Option } from '#lib/ui/catalog.ts';
	import {
		ATTRIBUTES,
		CARD_TYPES,
		ICONS,
		RARITIES,
		SORT_NAMES,
		TRAIT_NAMES,
		UI,
		uiLang
	} from '#lib/ui/strings.ts';

	let { filter = $bindable() }: { filter: Filter } = $props();

	const ul = $derived(uiLang(prefs.lang));
	const t = $derived(UI[ul]);
	const catalogs = $derived(data.game?.catalogs);

	const CARD_TYPE_LIST: CardType[] = ['M', 'S', 'T'];
	const ATTRIBUTE_LIST: Attribute[] = ['DARK', 'LIGHT', 'EARTH', 'WATER', 'FIRE', 'WIND', 'DIVINE'];
	const ICON_LIST: Icon[] = [
		'Normal',
		'Continuous',
		'Equip',
		'Quick-Play',
		'Field',
		'Ritual',
		'Counter'
	];
	const RARITY_LIST: Rarity[] = ['Common', 'Rare', 'Super Rare', 'Ultra Rare'];

	function toggle<T>(list: T[], v: T): T[] {
		return list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
	}

	type NumericOption = { key: number; name: string };
	const numeric = (options: Option[]): NumericOption[] =>
		options.map(({ key, name }) => ({ key: Number(key), name }));
	const races = $derived(catalogOptions(catalogs?.races, prefs.lang));
	const effects = $derived(numeric(catalogOptions(catalogs?.search_genre_bits, prefs.lang, false)));
	const archetypes = $derived(numeric(catalogOptions(catalogs?.archetypes, prefs.lang)));
	const characteristics = $derived(numeric(catalogOptions(catalogs?.characteristics, prefs.lang)));
	const packs = $derived(
		(data.game?.packs ?? [])
			.filter((p) => p.kind !== 'unknown')
			.map((p) => ({ key: p.pack, name: localName(p.name, prefs.lang) ?? `#${p.pack}` }))
	);

	function parseNumber(v: string): number | null {
		const n = parseInt(v, 10);
		return Number.isFinite(n) ? n : null;
	}
	function setRange(field: 'level' | 'atk' | 'def', side: 0 | 1, v: string) {
		const r: Range = [...filter[field]];
		r[side] = parseNumber(v);
		filter[field] = r;
	}
	const ranges = $derived([
		{ field: 'level' as const, label: t.level, step: 1, max: 12 },
		{ field: 'atk' as const, label: t.atk, step: 100, max: 5000 },
		{ field: 'def' as const, label: t.def, step: 100, max: 5000 }
	]);

	type ListField = 'archetypes' | 'characteristics' | 'packs';
	function addFromSelect(field: ListField, e: Event) {
		const s = e.currentTarget as HTMLSelectElement;
		const v = Number(s.value);
		if (s.value && !filter[field].includes(v)) filter[field] = [...filter[field], v];
		s.value = '';
	}
	const selectGroups = $derived([
		{ field: 'archetypes' as const, label: t.archetypes, options: archetypes },
		{ field: 'characteristics' as const, label: t.characteristics, options: characteristics },
		{ field: 'packs' as const, label: t.packs, options: packs }
	]);
</script>

{#snippet group(title: string, content: Snippet)}
	<fieldset class="space-y-2">
		<legend class="mb-2 text-xs font-semibold tracking-wide text-muted uppercase">{title}</legend>
		<div class="flex flex-wrap gap-1.5">{@render content()}</div>
	</fieldset>
{/snippet}

{#snippet chosen(field: ListField, options: NumericOption[])}
	{#each filter[field] as v (v)}
		<button
			type="button"
			class="chip"
			aria-pressed="true"
			onclick={() => (filter[field] = filter[field].filter((x) => x !== v))}
		>
			{options.find((o) => o.key === v)?.name ?? v}
			<span aria-hidden="true">×</span>
		</button>
	{/each}
{/snippet}

<div class="space-y-5">
	{#snippet cardTypes()}
		{#each CARD_TYPE_LIST as x (x)}
			<button
				type="button"
				class="chip"
				aria-pressed={filter.types.includes(x)}
				onclick={() => (filter.types = toggle(filter.types, x))}
			>
				{CARD_TYPES[ul][x]}
			</button>
		{/each}
	{/snippet}
	{@render group(t.cardType, cardTypes)}

	{#snippet attributes()}
		{#each ATTRIBUTE_LIST as x (x)}
			<button
				type="button"
				class="chip"
				aria-pressed={filter.attributes.includes(x)}
				onclick={() => (filter.attributes = toggle(filter.attributes, x))}
			>
				{ATTRIBUTES[ul][x]}
			</button>
		{/each}
	{/snippet}
	{@render group(t.attribute, attributes)}

	{#snippet traits()}
		{#each TRAITS as x (x)}
			<button
				type="button"
				class="chip"
				aria-pressed={filter.traits.includes(x)}
				onclick={() => (filter.traits = toggle(filter.traits, x))}
			>
				{TRAIT_NAMES[ul][x]}
			</button>
		{/each}
	{/snippet}
	{@render group(t.traits, traits)}

	<div class="grid gap-3">
		{#each ranges as r (r.field)}
			<fieldset class="grid grid-cols-[5.5rem_1fr_1fr] items-center gap-2">
				<legend class="sr-only">{r.label}</legend>
				<span class="text-sm font-semibold text-muted">{r.label}</span>
				<input
					class="field w-full"
					type="number"
					inputmode="numeric"
					min="0"
					max={r.max}
					step={r.step}
					placeholder={t.min}
					aria-label="{r.label} {t.min}"
					value={filter[r.field][0] ?? ''}
					oninput={(e) => {
						setRange(r.field, 0, e.currentTarget.value);
					}}
				/>
				<input
					class="field w-full"
					type="number"
					inputmode="numeric"
					min="0"
					max={r.max}
					step={r.step}
					placeholder={t.max}
					aria-label="{r.label} {t.max}"
					value={filter[r.field][1] ?? ''}
					oninput={(e) => {
						setRange(r.field, 1, e.currentTarget.value);
					}}
				/>
			</fieldset>
		{/each}
	</div>

	{#snippet raceChips()}
		{#each races as x (x.key)}
			<button
				type="button"
				class="chip"
				aria-pressed={filter.races.includes(x.key)}
				onclick={() => (filter.races = toggle(filter.races, x.key))}
			>
				{x.name}
			</button>
		{/each}
	{/snippet}
	{@render group(t.race, raceChips)}

	{#snippet effectChips()}
		{#each effects as x (x.key)}
			<button
				type="button"
				class="chip"
				aria-pressed={filter.effects.includes(x.key)}
				onclick={() => (filter.effects = toggle(filter.effects, x.key))}
			>
				{x.name}
			</button>
		{/each}
	{/snippet}
	{@render group(t.effects, effectChips)}

	{#snippet icons()}
		{#each ICON_LIST as x (x)}
			<button
				type="button"
				class="chip"
				aria-pressed={filter.icons.includes(x)}
				onclick={() => (filter.icons = toggle(filter.icons, x))}
			>
				{ICONS[ul][x]}
			</button>
		{/each}
	{/snippet}
	{@render group(t.icon, icons)}

	{#snippet rarities()}
		{#each RARITY_LIST as x (x)}
			<button
				type="button"
				class="chip"
				aria-pressed={filter.rarities.includes(x)}
				onclick={() => (filter.rarities = toggle(filter.rarities, x))}
			>
				{RARITIES[ul][x]}
			</button>
		{/each}
	{/snippet}
	{@render group(t.rarity, rarities)}

	{#each selectGroups as g (g.field)}
		<fieldset class="space-y-2">
			<legend class="mb-2 text-xs font-semibold tracking-wide text-muted uppercase">
				{g.label}
			</legend>
			<select
				class="field w-full"
				aria-label={g.label}
				onchange={(e) => {
					addFromSelect(g.field, e);
				}}
			>
				<option value="">—</option>
				{#each g.options as x (x.key)}
					<option value={x.key}>{x.name}</option>
				{/each}
			</select>
			<div class="flex flex-wrap gap-1.5">{@render chosen(g.field, g.options)}</div>
		</fieldset>
	{/each}

	<label class="grid gap-2">
		<span class="text-xs font-semibold tracking-wide text-muted uppercase">{t.sort}</span>
		<select class="field" bind:value={filter.sort}>
			{#each SORTS as o (o)}
				<option value={o}>{SORT_NAMES[ul][o]}</option>
			{/each}
		</select>
	</label>
</div>
