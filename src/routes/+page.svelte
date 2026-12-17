<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { Dialog } from 'bits-ui';
	import { MediaQuery } from 'svelte/reactivity';
	import CardRow from '#lib/components/CardRow.svelte';
	import FilterPanel from '#lib/components/FilterPanel.svelte';
	import VirtualList from '#lib/components/VirtualList.svelte';
	import { buildTextIndex, data, prefs, textLangs } from '#lib/data/store.svelte.ts';
	import { applyFilter, emptyFilter, sortCards } from '#lib/search/filters.ts';
	import { queryWords } from '#lib/search/normalize.ts';
	import { filterToParams, hashParams, paramsToFilter } from '#lib/search/url.ts';
	import { activeFilters } from '#lib/ui/active_filters.ts';
	import { UI, uiLang } from '#lib/ui/strings.ts';

	const ui = $derived(UI[uiLang(prefs.lang)]);

	const initial = hashParams(page.url);
	let filter = $state(paramsToFilter(initial));
	// Query last read from or written to the address; tells our own writes from outside navigation.
	let syncedQuery = initial.toString();
	const mode = initial.get('m');
	if (mode === 'turbo' || mode === 'normal') prefs.mode = mode;

	// The side panel is mounted only on wide screens; phones get the same panel inside the dialog.
	const wide = new MediaQuery('min-width: 64rem');
	let panelOpen = $state(false);
	let searchInput = $state<HTMLInputElement>();

	$effect(() => {
		void data.loadTexts(prefs.lang);
		void data.loadTexts('en');
	});
	const index = $derived(data.game ? buildTextIndex(data.game, data.texts, prefs.lang) : null);
	const textsMissing = $derived(
		textLangs(prefs.lang).some((lang) => data.texts[lang] === undefined)
	);
	const textsFailed = $derived(data.textsFailed.length > 0);
	const matchingNamesOnly = $derived(queryWords(filter.q).length > 0 && textsMissing);

	const gameRank = $derived(
		new Map((data.game?.catalogs.sort_order[prefs.lang] ?? []).map((id, k) => [id, k]))
	);
	const results = $derived(
		data.game
			? sortCards(applyFilter(data.game.cards, filter, prefs.mode, index), filter.sort, gameRank)
			: []
	);

	const active = $derived(
		activeFilters(filter, {
			catalogs: data.game?.catalogs,
			packs: data.game?.packs ?? [],
			lang: prefs.lang
		})
	);
	const activeCount = $derived(active.length);

	// Keep the address in sync with the filter, without filling the history. Not shallow: a shallow entry
	// keeps the old page.url as its real URL, so Back from a card would restore the pre-filter state.
	$effect(() => {
		const params = filterToParams(filter);
		if (prefs.mode === 'turbo') params.set('m', 'turbo');
		const query = params.toString();
		const target = resolve('/') + (query ? `?${query}` : '');
		const timer = setTimeout(() => {
			if (location.hash === target) return;
			syncedQuery = query;
			// target comes from resolve('/'); the rule cannot follow the variable.
			// eslint-disable-next-line svelte/no-navigation-without-resolve
			void goto(target, { replace: true, reset: false });
		}, 300);
		// Leaving the page (a card opened within the delay) must not pull the address back here.
		return () => {
			clearTimeout(timer);
		};
	});

	// The logo and the «Cards» link reach this page again without remounting it: the filter has to follow.
	$effect(() => {
		if (page.route.id !== '/') return;
		const params = hashParams(page.url);
		const query = params.toString();
		if (query === syncedQuery) return;
		syncedQuery = query;
		filter = paramsToFilter(params);
		const urlMode = params.get('m');
		if (urlMode === 'turbo' || urlMode === 'normal') prefs.mode = urlMode;
	});

	// Announced after typing stops, not on every key.
	let announced = $state('');
	$effect(() => {
		const text = ui.results(results.length);
		const timer = setTimeout(() => (announced = text), 600);
		return () => {
			clearTimeout(timer);
		};
	});

	function clearSearch() {
		filter.q = '';
		searchInput?.focus();
	}

	function clear() {
		filter = { ...emptyFilter(), q: filter.q, sort: filter.sort };
	}
</script>

<svelte:head>
	<title>{ui.title}</title>
</svelte:head>

<h1 class="sr-only">{ui.title}</h1>

<div class="lg:grid lg:grid-cols-[20rem_1fr] lg:gap-8">
	{#if wide.current}
		<aside>
			<div class="sticky top-20 max-h-[calc(100dvh-6rem)] overflow-y-auto pr-2 pb-8">
				<div class="mb-4 flex items-center justify-between">
					<h2 class="font-semibold">{ui.filters}</h2>
					{#if activeCount}
						<button type="button" class="text-sm text-signal hover:underline" onclick={clear}>
							{ui.clear}
						</button>
					{/if}
				</div>
				<FilterPanel bind:filter />
			</div>
		</aside>
	{/if}

	<section aria-label={ui.searchLabel}>
		<p class="sr-only" aria-live="polite">{announced}</p>
		<div class="sticky top-[3.9rem] z-20 -mx-4 bg-background/95 px-4 pt-1 pb-3 backdrop-blur">
			<div class="flex gap-2">
				<div class="relative min-w-0 flex-1">
					<input
						type="search"
						class="field w-full pr-10 [&::-webkit-search-cancel-button]:appearance-none"
						placeholder={ui.search}
						aria-label={ui.search}
						autocomplete="off"
						spellcheck="false"
						bind:this={searchInput}
						bind:value={filter.q}
					/>
					{#if filter.q}
						<button
							type="button"
							class="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-muted hover:text-text"
							aria-label={ui.clearSearch}
							onclick={clearSearch}
						>
							<svg
								viewBox="0 0 16 16"
								class="size-4"
								fill="none"
								stroke="currentColor"
								stroke-width="1.5"
								aria-hidden="true"
							>
								<path d="M4 4l8 8M12 4l-8 8" />
							</svg>
						</button>
					{/if}
				</div>
				<Dialog.Root bind:open={panelOpen}>
					<Dialog.Trigger
						class="chip shrink-0 lg:hidden {activeCount
							? 'border-signal bg-signal/15 text-text'
							: ''}"
					>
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
									class="-my-2 -mr-3 min-h-11 px-3 text-sm text-signal disabled:opacity-40"
									disabled={!activeCount}
									onclick={clear}
								>
									{ui.clear}
								</button>
							</div>
							<div class="overflow-y-auto px-4 py-4">
								<FilterPanel bind:filter labeled />
							</div>
							<div class="border-t border-border p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
								<Dialog.Close
									class="min-h-11 w-full rounded-sm bg-signal font-semibold text-background"
								>
									{ui.showResults(results.length)}
								</Dialog.Close>
							</div>
						</Dialog.Content>
					</Dialog.Portal>
				</Dialog.Root>
			</div>
			<p class="mt-2 text-sm text-muted">
				{ui.results(results.length)}
				{#if matchingNamesOnly}
					<span class={textsFailed ? 'text-frame-trap' : ''}>
						· {textsFailed ? ui.textsError : ui.loadingTexts}
					</span>
				{/if}
				{#if prefs.mode === 'turbo'}<span class="text-turbo"> · {ui.modeTurbo}</span>{/if}
			</p>
		</div>

		{#if prefs.dimUnowned}
			<p class="mb-3 text-sm text-muted">
				{ui.dimNote}
				<a href="#/packs" class="text-signal hover:underline">{ui.managePacks} →</a>
			</p>
		{/if}

		{#if active.length}
			<ul class="mb-3 flex flex-wrap gap-1.5" aria-label={ui.filters}>
				{#each active as filterChip (filterChip.id)}
					<li>
						<button
							type="button"
							class="chip"
							aria-pressed="true"
							aria-label={ui.removeFilter(filterChip.label)}
							onclick={() => (filter = filterChip.remove(filter))}
						>
							{filterChip.label}
							<span aria-hidden="true">×</span>
						</button>
					</li>
				{/each}
			</ul>
		{/if}

		{#if results.length}
			<VirtualList items={results} rowHeight={64}>
				{#snippet row(card)}
					<CardRow {card} />
				{/snippet}
			</VirtualList>
		{:else if !matchingNamesOnly || textsFailed}
			<div class="py-16 text-center">
				<p class="text-muted">{ui.noResults}</p>
				<div class="mt-4 flex flex-wrap justify-center gap-2">
					{#if filter.q}
						<button type="button" class="chip" onclick={clearSearch}>
							{ui.clearSearch}
						</button>
					{/if}
					{#if activeCount}
						<button type="button" class="chip" onclick={clear}>{ui.clearFilters}</button>
					{/if}
				</div>
			</div>
		{/if}
	</section>
</div>
