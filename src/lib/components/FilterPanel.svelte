<script lang="ts">
	import { Tooltip } from 'bits-ui';
	import type { Snippet } from 'svelte';
	import { staticUrl } from '#lib/data/static.ts';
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

	const uiLanguage = $derived(uiLang(prefs.lang));
	const ui = $derived(UI[uiLanguage]);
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

	const slug = (name: string) => name.toLowerCase().replaceAll(' ', '-');

	function toggle<T>(list: T[], item: T): T[] {
		return list.includes(item) ? list.filter((other) => other !== item) : [...list, item];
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
			.filter((pack) => pack.kind !== 'unknown')
			.map((pack) => ({
				key: pack.pack,
				name: localName(pack.name, prefs.lang) ?? `#${pack.pack}`
			}))
	);

	function parseNumber(text: string): number | null {
		const number = parseInt(text, 10);
		return Number.isFinite(number) ? number : null;
	}
	function setRange(field: 'level' | 'atk' | 'def', side: 0 | 1, text: string) {
		const range: Range = [...filter[field]];
		range[side] = parseNumber(text);
		filter[field] = range;
	}
	const ranges = $derived([
		{ field: 'level' as const, label: ui.level, step: 1, max: 12 },
		{ field: 'atk' as const, label: ui.atk, step: 100, max: 5000 },
		{ field: 'def' as const, label: ui.def, step: 100, max: 5000 }
	]);

	type ListField = 'archetypes' | 'characteristics' | 'packs';
	function addFromSelect(field: ListField, event: Event) {
		const select = event.currentTarget as HTMLSelectElement;
		const id = Number(select.value);
		if (select.value && !filter[field].includes(id)) filter[field] = [...filter[field], id];
		select.value = '';
	}
	const selectGroups = $derived([
		{ field: 'archetypes' as const, label: ui.archetypes, options: archetypes },
		{ field: 'characteristics' as const, label: ui.characteristics, options: characteristics },
		{ field: 'packs' as const, label: ui.packs, options: packs }
	]);
</script>

{#snippet group(title: string, content: Snippet)}
	<fieldset class="space-y-2">
		<legend class="mb-2 text-xs font-semibold tracking-wide text-muted uppercase">{title}</legend>
		<div class="flex flex-wrap gap-1.5">{@render content()}</div>
	</fieldset>
{/snippet}

{#snippet iconToggle(name: string, icon: string | null, pressed: boolean, onclick: () => void)}
	<Tooltip.Root>
		<Tooltip.Trigger
			type="button"
			class="icon-button"
			aria-label={name}
			aria-pressed={pressed}
			{onclick}
		>
			{#if icon}
				<img src={staticUrl(`icons/${icon}.svg`)} alt="" width="32" height="32" class="pixelated" />
			{:else}
				<span class="px-2 text-xs">{name}</span>
			{/if}
		</Tooltip.Trigger>
		<Tooltip.Portal>
			<Tooltip.Content
				sideOffset={6}
				class="z-50 rounded-md border border-border bg-surface-2 px-2 py-1 text-xs text-text shadow-lg"
			>
				{name}
			</Tooltip.Content>
		</Tooltip.Portal>
	</Tooltip.Root>
{/snippet}

{#snippet chosen(field: ListField, options: NumericOption[])}
	{#each filter[field] as id (id)}
		<button
			type="button"
			class="chip"
			aria-pressed="true"
			onclick={() => (filter[field] = filter[field].filter((other) => other !== id))}
		>
			{options.find((option) => option.key === id)?.name ?? id}
			<span aria-hidden="true">×</span>
		</button>
	{/each}
{/snippet}

<Tooltip.Provider delayDuration={100} skipDelayDuration={0}>
	<div class="space-y-5">
		{#snippet cardTypes()}
			{#each CARD_TYPE_LIST as cardType (cardType)}
				<button
					type="button"
					class="chip"
					aria-pressed={filter.types.includes(cardType)}
					onclick={() => (filter.types = toggle(filter.types, cardType))}
				>
					{CARD_TYPES[uiLanguage][cardType]}
				</button>
			{/each}
		{/snippet}
		{@render group(ui.cardType, cardTypes)}

		{#snippet attributes()}
			{#each ATTRIBUTE_LIST as attribute (attribute)}
				{@render iconToggle(
					ATTRIBUTES[uiLanguage][attribute],
					`attributes/${slug(attribute)}`,
					filter.attributes.includes(attribute),
					() => (filter.attributes = toggle(filter.attributes, attribute))
				)}
			{/each}
		{/snippet}
		{@render group(ui.attribute, attributes)}

		{#snippet traits()}
			{#each TRAITS as trait (trait)}
				<button
					type="button"
					class="chip"
					aria-pressed={filter.traits.includes(trait)}
					onclick={() => (filter.traits = toggle(filter.traits, trait))}
				>
					{TRAIT_NAMES[uiLanguage][trait]}
				</button>
			{/each}
		{/snippet}
		{@render group(ui.monsterClass, traits)}

		<div class="grid gap-3">
			{#each ranges as range (range.field)}
				<fieldset class="grid grid-cols-[5.5rem_1fr_1fr] items-center gap-2">
					<legend class="sr-only">{range.label}</legend>
					<span class="text-sm font-semibold text-muted">{range.label}</span>
					<input
						class="field w-full"
						type="number"
						inputmode="numeric"
						min="0"
						max={range.max}
						step={range.step}
						placeholder={ui.min}
						aria-label="{range.label} {ui.min}"
						value={filter[range.field][0] ?? ''}
						oninput={(event) => {
							setRange(range.field, 0, event.currentTarget.value);
						}}
					/>
					<input
						class="field w-full"
						type="number"
						inputmode="numeric"
						min="0"
						max={range.max}
						step={range.step}
						placeholder={ui.max}
						aria-label="{range.label} {ui.max}"
						value={filter[range.field][1] ?? ''}
						oninput={(event) => {
							setRange(range.field, 1, event.currentTarget.value);
						}}
					/>
				</fieldset>
			{/each}
		</div>

		{#snippet raceChips()}
			{#each races as option (option.key)}
				{@render iconToggle(
					option.name,
					`races/${slug(option.key)}`,
					filter.races.includes(option.key),
					() => (filter.races = toggle(filter.races, option.key))
				)}
			{/each}
		{/snippet}
		{@render group(ui.race, raceChips)}

		{#snippet effectChips()}
			{#each effects as option (option.key)}
				<button
					type="button"
					class="chip"
					aria-pressed={filter.effects.includes(option.key)}
					onclick={() => (filter.effects = toggle(filter.effects, option.key))}
				>
					{option.name}
				</button>
			{/each}
		{/snippet}
		{@render group(ui.effects, effectChips)}

		{#snippet icons()}
			{#each ICON_LIST as icon (icon)}
				{@render iconToggle(
					ICONS[uiLanguage][icon],
					icon === 'Normal' ? null : `properties/${slug(icon)}`,
					filter.icons.includes(icon),
					() => (filter.icons = toggle(filter.icons, icon))
				)}
			{/each}
		{/snippet}
		{@render group(ui.icon, icons)}

		{#snippet rarities()}
			{#each RARITY_LIST as rarity (rarity)}
				<button
					type="button"
					class="chip"
					aria-pressed={filter.rarities.includes(rarity)}
					onclick={() => (filter.rarities = toggle(filter.rarities, rarity))}
				>
					{RARITIES[uiLanguage][rarity]}
				</button>
			{/each}
		{/snippet}
		{@render group(ui.rarity, rarities)}

		{#each selectGroups as selectGroup (selectGroup.field)}
			<fieldset class="space-y-2">
				<legend class="mb-2 text-xs font-semibold tracking-wide text-muted uppercase">
					{selectGroup.label}
				</legend>
				<select
					class="field w-full"
					aria-label={selectGroup.label}
					onchange={(event) => {
						addFromSelect(selectGroup.field, event);
					}}
				>
					<option value="">—</option>
					{#each selectGroup.options as option (option.key)}
						<option value={option.key}>{option.name}</option>
					{/each}
				</select>
				<div class="flex flex-wrap gap-1.5">
					{@render chosen(selectGroup.field, selectGroup.options)}
				</div>
			</fieldset>
		{/each}

		<label class="grid gap-2">
			<span class="text-xs font-semibold tracking-wide text-muted uppercase">{ui.sort}</span>
			<select class="field" bind:value={filter.sort}>
				{#each SORTS as sort (sort)}
					<option value={sort}>{SORT_NAMES[uiLanguage][sort]}</option>
				{/each}
			</select>
		</label>
	</div>
</Tooltip.Provider>
