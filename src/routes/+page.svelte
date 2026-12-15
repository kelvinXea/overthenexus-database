<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { Dialog } from 'bits-ui';
	import CardRow from '#lib/components/CardRow.svelte';
	import FilterPanel from '#lib/components/FilterPanel.svelte';
	import VirtualList from '#lib/components/VirtualList.svelte';
	import { buildTextIndex, data, prefs } from '#lib/data/store.svelte.ts';
	import { applyFilter, emptyFilter, sortCards } from '#lib/search/filters.ts';
	import { queryWords } from '#lib/search/normalize.ts';
	import { filterToParams, hashParams, paramsToFilter } from '#lib/search/url.ts';
	import { UI, uiLang } from '#lib/ui/strings.ts';

	const ui = $derived(UI[uiLang(prefs.lang)]);

	const initial = hashParams(page.url);
	let filter = $state(paramsToFilter(initial));
	const mode = initial.get('m');
	if (mode === 'turbo' || mode === 'normal') prefs.mode = mode;

	let panelOpen = $state(false);

	$effect(() => {
		void data.loadTexts(prefs.lang);
		void data.loadTexts('en');
	});
	const index = $derived(data.game ? buildTextIndex(data.game, data.texts, prefs.lang) : null);
	const waitingForTexts = $derived(queryWords(filter.q).length > 0 && !index);

	const gameRank = $derived(
		new Map((data.game?.catalogs.sort_order[prefs.lang] ?? []).map((id, k) => [id, k]))
	);
	const results = $derived(
		data.game
			? sortCards(applyFilter(data.game.cards, filter, prefs.mode, index), filter.sort, gameRank)
			: []
	);

	const activeCount = $derived.by(() => {
		const lists = [
			filter.types,
			filter.attributes,
			filter.races,
			filter.traits,
			filter.icons,
			filter.rarities,
			filter.effects,
			filter.archetypes,
			filter.characteristics,
			filter.packs
		];
		const ranges = [filter.level, filter.atk, filter.def].filter(
			([min, max]) => min !== null || max !== null
		);
		return lists.reduce((total, list) => total + list.length, 0) + ranges.length;
	});

	// Keep the address in sync with the filter, without filling the history. Not shallow: a shallow entry
	// keeps the old page.url as its real URL, so Back from a card would restore the pre-filter state.
	let timer: ReturnType<typeof setTimeout>;
	$effect(() => {
		const params = filterToParams(filter);
		if (prefs.mode === 'turbo') params.set('m', 'turbo');
		const target = resolve('/') + (params.size ? `?${params.toString()}` : '');
		clearTimeout(timer);
		timer = setTimeout(() => {
			// target comes from resolve('/'); the rule cannot follow the variable.
			// eslint-disable-next-line svelte/no-navigation-without-resolve
			if (location.hash !== target) void goto(target, { replace: true, reset: false });
		}, 300);
	});

	function clear() {
		filter = { ...emptyFilter(), q: filter.q, sort: filter.sort };
	}
</script>

<div class="lg:grid lg:grid-cols-[20rem_1fr] lg:gap-8">
	<aside class="hidden lg:block">
		<div class="sticky top-20 max-h-[calc(100dvh-6rem)] overflow-y-auto pr-2 pb-8">
			<div class="mb-4 flex items-center justify-between">
				<h2 class="font-semibold">{ui.filters}</h2>
				{#if activeCount}
					<button type="button" class="text-sm text-gold hover:underline" onclick={clear}>
						{ui.clear}
					</button>
				{/if}
			</div>
			<FilterPanel bind:filter />
		</div>
	</aside>

	<section aria-label={ui.searchLabel}>
		<div class="sticky top-[3.4rem] z-20 -mx-4 bg-background/95 px-4 pt-1 pb-3 backdrop-blur">
			<div class="flex gap-2">
				<input
					type="search"
					class="field min-w-0 flex-1"
					placeholder={ui.search}
					aria-label={ui.search}
					autocomplete="off"
					spellcheck="false"
					bind:value={filter.q}
				/>
				<Dialog.Root bind:open={panelOpen}>
					<Dialog.Trigger class="chip shrink-0 lg:hidden" aria-pressed={activeCount > 0}>
						{ui.filters}{activeCount ? ` · ${activeCount}` : ''}
					</Dialog.Trigger>
					<Dialog.Portal>
						<Dialog.Overlay class="fixed inset-0 z-40 bg-black/60" />
						<Dialog.Content
							class="fixed inset-x-0 bottom-0 z-50 flex max-h-[88dvh] flex-col rounded-t-2xl border-t border-border bg-background shadow-2xl"
						>
							<div class="flex items-center justify-between border-b border-border px-4 py-3">
								<Dialog.Title class="font-semibold">{ui.filters}</Dialog.Title>
								<button
									type="button"
									class="text-sm text-gold disabled:opacity-40"
									disabled={!activeCount}
									onclick={clear}
								>
									{ui.clear}
								</button>
							</div>
							<div class="overflow-y-auto px-4 py-4">
								<FilterPanel bind:filter />
							</div>
							<div class="border-t border-border p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
								<Dialog.Close
									class="min-h-11 w-full rounded-lg bg-gold font-semibold text-background"
								>
									{ui.showResults(results.length)}
								</Dialog.Close>
							</div>
						</Dialog.Content>
					</Dialog.Portal>
				</Dialog.Root>
			</div>
			<p class="mt-2 text-sm text-muted" aria-live="polite">
				{waitingForTexts ? ui.loadingTexts : ui.results(results.length)}
				{#if prefs.mode === 'turbo'}<span class="text-turbo"> · {ui.modeTurbo}</span>{/if}
			</p>
		</div>

		{#if results.length}
			<VirtualList items={results} rowHeight={64}>
				{#snippet row(card)}
					<CardRow {card} />
				{/snippet}
			</VirtualList>
		{:else if !waitingForTexts}
			<p class="py-16 text-center text-muted">{ui.noResults}</p>
		{/if}
	</section>
</div>
