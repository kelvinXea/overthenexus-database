<script lang="ts">
	import { data, collection, prefs } from '#lib/data/store.svelte.ts';
	import {
		automaticPacks,
		UNLOCK_GROUPS,
		unlockGroup,
		type UnlockGroup
	} from '#lib/rules/unlock.ts';
	import { localName } from '#lib/ui/catalog.ts';
	import { normalize } from '#lib/search/normalize.ts';
	import { staticUrl } from '#lib/data/static.ts';
	import { UI, uiLang } from '#lib/ui/strings.ts';

	/** Longer sentences are folded to three lines. */
	const LONG_TEXT = 150;

	const uiLanguage = $derived(uiLang(prefs.lang));
	const ui = $derived(UI[uiLanguage]);
	const game = $derived(data.loaded);

	const packs = $derived(
		game.packs.filter((pack) => pack.unlock).sort((first, second) => first.pack - second.pack)
	);
	const automatic = $derived(automaticPacks(packs, new Set(collection.marked)));
	const isOwned = (number: number) => collection.owned.has(number);
	const ownedCount = $derived(packs.filter((pack) => isOwned(pack.pack)).length);

	let query = $state('');
	let group = $state<UnlockGroup | null>(null);
	let hideOwned = $state(false);
	let expanded = $state<number[]>([]);

	const groupCounts = $derived(
		UNLOCK_GROUPS.map((key) => ({
			key,
			count: packs.filter((pack) => pack.unlock && unlockGroup(pack.unlock.type) === key).length
		}))
	);

	const visible = $derived.by(() => {
		const words = normalize(query).split(' ').filter(Boolean);
		return packs.filter((pack) => {
			if (!pack.unlock) return false;
			if (group && unlockGroup(pack.unlock.type) !== group) return false;
			if (hideOwned && isOwned(pack.pack)) return false;
			const haystack = normalize(`${pack.name[prefs.lang] ?? ''} ${pack.name.en ?? ''}`);
			return words.every((word) => haystack.includes(word));
		});
	});

	const toggleExpanded = (number: number) => {
		expanded = expanded.includes(number)
			? expanded.filter((other) => other !== number)
			: [...expanded, number];
	};
</script>

<svelte:head>
	<title>{ui.packsTitle} · {ui.shortTitle}</title>
</svelte:head>

<div class="flex flex-col gap-4">
	<div class="flex flex-wrap items-end justify-between gap-4">
		<div>
			<h1 class="display text-4xl leading-none font-bold">{ui.packsTitle}</h1>
		</div>
		<div class="w-full max-w-xs min-w-60 flex-1">
			<div class="mb-1.5 flex justify-between text-sm text-muted">
				<span>{ui.unlocked}</span>
				<strong class="text-text">{ownedCount} / {packs.length}</strong>
			</div>
			<div class="h-2 overflow-hidden rounded-sm bg-surface-2" aria-hidden="true">
				<div
					class="h-full bg-signal"
					style:width="{packs.length ? (ownedCount / packs.length) * 100 : 0}%"
				></div>
			</div>
		</div>
	</div>

	<div class="flex flex-wrap items-center gap-2">
		<input
			type="search"
			class="field min-w-48 flex-1"
			placeholder={ui.searchPacks}
			aria-label={ui.searchPacks}
			bind:value={query}
		/>
		<label class="flex min-h-11 items-center gap-2 text-sm text-muted">
			<input type="checkbox" class="size-4.5 accent-signal" bind:checked={hideOwned} />
			{ui.hideOwned}
		</label>
	</div>

	<div class="flex flex-wrap gap-2">
		<button type="button" class="chip" aria-pressed={group === null} onclick={() => (group = null)}>
			{ui.allGroups}
			<span class="opacity-70">{packs.length}</span>
		</button>
		{#each groupCounts as { key, count } (key)}
			<button
				type="button"
				class="chip"
				aria-pressed={group === key}
				onclick={() => (group = group === key ? null : key)}
			>
				{ui.unlockGroups[key]}
				<span class="opacity-70">{count}</span>
			</button>
		{/each}
	</div>

	<ul class="grid grid-cols-[repeat(auto-fill,minmax(min(100%,22rem),1fr))] gap-3">
		{#each visible as pack (pack.pack)}
			{@const unlock = pack.unlock}
			{@const owned = isOwned(pack.pack)}
			{@const name = localName(pack.name, prefs.lang) ?? `#${pack.pack}`}
			{@const sentence = unlock?.text[uiLanguage] ?? ''}
			{@const folded = sentence.length > LONG_TEXT && !expanded.includes(pack.pack)}
			<li
				class="relative flex gap-3.5 rounded-sm border p-3.5 transition-colors hover:border-muted
					{owned ? 'border-signal/70 bg-signal/10' : 'border-border bg-surface'}"
			>
				{#if pack.cover}
					<img
						class="h-32 w-16 shrink-0 rounded pixelated"
						src={staticUrl(`packs/${pack.cover}`)}
						alt=""
						width="64"
						height="128"
						loading="lazy"
					/>
				{:else}
					<div class="h-32 w-16 shrink-0 rounded bg-surface-2"></div>
				{/if}
				<div class="flex min-w-0 flex-1 flex-col gap-1.5">
					<div class="flex items-start gap-2">
						<div class="min-w-0 flex-1">
							<a
								href="#/?pk={pack.pack}"
								class="display text-lg leading-tight font-semibold after:absolute after:inset-0 after:rounded-sm hover:text-signal"
							>
								{name}
							</a>
							{#if prefs.lang !== 'en'}
								<div class="text-xs text-muted">{pack.name.en}</div>
							{/if}
						</div>
						<label
							class="relative z-10 -mt-2 -mr-2 flex size-11 shrink-0 items-center justify-center"
							title={automatic.has(pack.pack) ? ui.automatic : ui.haveIt}
						>
							<input
								type="checkbox"
								class="size-5.5 accent-signal disabled:opacity-60"
								aria-label="{ui.haveIt}: {name}"
								checked={owned}
								disabled={automatic.has(pack.pack)}
								onchange={() => {
									collection.toggle(pack.pack);
								}}
							/>
						</label>
					</div>
					{#if unlock}
						<span
							class="w-fit rounded-full bg-surface-2 px-2.5 py-0.5 text-xs font-semibold text-signal"
						>
							{ui.unlockGroups[unlockGroup(unlock.type)]}
						</span>
					{/if}
					<p class="text-sm leading-snug text-text/90 {folded ? 'line-clamp-3' : ''}">{sentence}</p>
					{#if sentence.length > LONG_TEXT}
						<button
							type="button"
							class="relative z-10 w-fit text-xs font-semibold text-muted hover:text-text"
							aria-expanded={!folded}
							onclick={() => {
								toggleExpanded(pack.pack);
							}}
						>
							{folded ? ui.showMore : ui.showLess}
						</button>
					{/if}
				</div>
			</li>
		{/each}
	</ul>
	{#if visible.length === 0}
		<p class="py-8 text-center text-muted">{ui.noPacks}</p>
	{/if}
</div>
