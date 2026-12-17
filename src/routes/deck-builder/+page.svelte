<script lang="ts">
	import { Dialog } from 'bits-ui';
	import { untrack } from 'svelte';
	import DeckCardRow from '#lib/components/DeckCardRow.svelte';
	import DeckSection from '#lib/components/DeckSection.svelte';
	import FilterPanel from '#lib/components/FilterPanel.svelte';
	import PaneList from '#lib/components/PaneList.svelte';
	import SavedDecks from '#lib/components/SavedDecks.svelte';
	import { deck, NO_BANLIST } from '#lib/data/deck.svelte.ts';
	import { buildTextIndex, collection, data, prefs } from '#lib/data/store.svelte.ts';
	import type { Card } from '#lib/data/types.ts';
	import {
		banLimit,
		banlistDates,
		builderCards,
		checkAdd,
		countCopies,
		zoneOf,
		type DeckZone as Zone
	} from '#lib/rules/deck.ts';
	import { isUnavailable } from '#lib/rules/unlock.ts';
	import { applyFilter, emptyFilter, sortCards } from '#lib/search/filters.ts';
	import { activeFilters } from '#lib/ui/active_filters.ts';
	import { UI, uiLang } from '#lib/ui/strings.ts';

	const ui = $derived(UI[uiLang(prefs.lang)]);
	const game = $derived(data.loaded);

	let filter = $state(emptyFilter());
	let panelOpen = $state(false);
	let dragged = $state<Card | null>(null);
	let notice = $state('');
	/** «New» was pressed with unsaved changes; the next press discards them. */
	let confirmingNew = $state(false);
	let noticeTimer: ReturnType<typeof setTimeout> | undefined;

	$effect(() => {
		void data.loadTexts(prefs.lang);
		void data.loadTexts('en');
	});
	const index = $derived(buildTextIndex(game, data.texts, prefs.lang));
	const gameRank = $derived(
		new Map(game.catalogs.sort_order[prefs.lang].map((id, position) => [id, position]))
	);
	const buildable = $derived(builderCards(game.cards, game.byId));
	const results = $derived(
		sortCards(applyFilter(buildable, filter, prefs.mode, index), filter.sort, gameRank)
	);
	const activeCount = $derived(
		activeFilters(filter, {
			catalogs: game.catalogs,
			packs: game.packs,
			lang: prefs.lang
		}).length
	);

	const dates = $derived(banlistDates(game.cards));

	const nameOf = (card: Card) => game.names[prefs.lang][card.i] ?? '';

	function notify(message: string) {
		notice = message;
		clearTimeout(noticeTimer);
		noticeTimer = setTimeout(() => (notice = ''), 3500);
	}

	function addCard(card: Card, zone: Zone = zoneOf(card)) {
		const rejection = deck.add(card.id, zone);
		if (rejection) notify(ui.rejection(rejection, nameOf(card), banLimit(card, deck.banlist)));
	}

	// A change of mode or banlist removes what no longer fits, as the game does when loading a deck.
	$effect(() => {
		// Read only to rerun when the mode or banlist changes.
		// eslint-disable-next-line @typescript-eslint/no-meaningless-void-operator
		void deck.rules;
		const removed = untrack(() => deck.enforce());
		if (removed) notify(ui.deckPruned(removed));
	});

	function clearFilters() {
		filter = { ...emptyFilter(), q: filter.q, sort: filter.sort };
	}
</script>

<svelte:head>
	<title>{ui.deckTitle}</title>
</svelte:head>

<h1 class="sr-only">{ui.deckTitle}</h1>

<div class="grid gap-6 lg:grid-cols-[minmax(20rem,26rem)_1fr]">
	<section
		class="flex h-[60dvh] min-h-0 flex-col rounded-sm border border-border bg-surface lg:sticky lg:top-20 lg:h-[calc(100dvh-6rem)]"
		aria-label={ui.searchLabel}
	>
		<div class="flex flex-col gap-2 border-b border-border p-3">
			<div class="flex gap-2">
				<input
					type="search"
					class="field min-w-0 flex-1 [&::-webkit-search-cancel-button]:appearance-none"
					placeholder={ui.search}
					aria-label={ui.search}
					autocomplete="off"
					spellcheck="false"
					bind:value={filter.q}
				/>
				<Dialog.Root bind:open={panelOpen}>
					<Dialog.Trigger
						class="chip shrink-0 {activeCount ? 'border-signal bg-signal/15 text-text' : ''}"
					>
						{ui.filters}{activeCount ? ` · ${activeCount}` : ''}
					</Dialog.Trigger>
					<Dialog.Portal>
						<Dialog.Overlay class="fixed inset-0 z-40 bg-black/60" />
						<Dialog.Content
							class="fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[88dvh] max-w-xl flex-col rounded-t-2xl border-t border-border bg-background shadow-2xl"
						>
							<div class="flex items-center justify-between border-b border-border px-4 py-3">
								<Dialog.Title class="font-semibold">{ui.filters}</Dialog.Title>
								<button
									type="button"
									class="-my-2 -mr-3 min-h-11 px-3 text-sm text-signal disabled:opacity-40"
									disabled={!activeCount}
									onclick={clearFilters}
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
			<p class="text-sm text-muted" aria-live="polite">{ui.results(results.length)}</p>
		</div>
		<PaneList items={results} rowHeight={68} label={ui.searchLabel}>
			{#snippet row(card: Card)}
				<DeckCardRow
					{card}
					copies={countCopies(deck, card.id)}
					limit={banLimit(card, deck.banlist)}
					blocked={checkAdd(deck, card, zoneOf(card), deck.rules) !== null}
					dimmed={prefs.dimUnowned && isUnavailable(card, collection.owned, collection.unlockable)}
					onadd={() => {
						addCard(card);
					}}
					ondragstart={() => {
						dragged = card;
					}}
					ondragend={() => {
						dragged = null;
					}}
				/>
			{/snippet}
		</PaneList>
	</section>

	<section class="flex min-w-0 flex-col gap-4" aria-label={ui.deckTitle}>
		<div class="flex flex-wrap items-center gap-2">
			<input
				type="text"
				class="field min-w-40 flex-1 font-semibold sm:max-w-xs"
				placeholder={ui.deckNameDefault}
				aria-label={ui.deckName}
				bind:value={deck.name}
			/>
			<label class="flex items-center gap-2 text-sm text-muted">
				{ui.banlist}
				<select
					class="field min-h-9 py-1 text-text"
					value={deck.banlistChoice || dates[0]}
					onchange={(event) => (deck.banlistChoice = event.currentTarget.value)}
				>
					{#each dates as date (date)}
						<option value={date}>{date}</option>
					{/each}
					<option value={NO_BANLIST}>{ui.noBanlist}</option>
				</select>
			</label>
			<span class="ml-auto flex flex-wrap gap-2">
				<button
					type="button"
					class="chip {deck.dirty ? 'border-signal bg-signal/15 text-text' : ''}"
					title={deck.dirty ? ui.unsavedChanges : undefined}
					onclick={() => {
						deck.save();
						notify(ui.deckSaved);
					}}
				>
					{ui.saveDeck}{deck.dirty ? ' ●' : ''}
				</button>
				<button
					type="button"
					class="chip {confirmingNew ? 'border-frame-trap text-frame-trap' : ''}"
					onblur={() => {
						confirmingNew = false;
					}}
					onclick={() => {
						if (deck.dirty && !confirmingNew) {
							confirmingNew = true;
							return;
						}
						confirmingNew = false;
						deck.create();
					}}
				>
					{confirmingNew ? ui.discard : ui.newDeck}
				</button>
				<SavedDecks />
				<button
					type="button"
					class="chip"
					onclick={() => {
						deck.sort(gameRank);
					}}
				>
					{ui.sortDeck}
				</button>
				<button
					type="button"
					class="chip"
					onclick={() => {
						deck.clear();
					}}
				>
					{ui.clearDeck}
				</button>
			</span>
		</div>

		<DeckSection
			zone="main"
			title={ui.mainDeck}
			hint={ui.mainHint}
			ids={deck.main}
			{dragged}
			accepts={(card: Card) => checkAdd(deck, card, 'main', deck.rules) === null}
			ondropcard={(card: Card) => {
				addCard(card, 'main');
			}}
			onremove={(position: number) => {
				deck.remove('main', position);
			}}
		/>
		<DeckSection
			zone="extra"
			title={ui.extraDeck}
			hint={ui.extraHint}
			ids={deck.extra}
			{dragged}
			accepts={(card: Card) => checkAdd(deck, card, 'extra', deck.rules) === null}
			ondropcard={(card: Card) => {
				addCard(card, 'extra');
			}}
			onremove={(position: number) => {
				deck.remove('extra', position);
			}}
		/>
		<p class="text-xs text-muted">{ui.deckHelp}</p>
	</section>
</div>

{#if notice}
	<div
		role="status"
		class="fixed bottom-5 left-1/2 z-50 max-w-[90vw] -translate-x-1/2 rounded-sm border border-border border-l-frame-trap bg-surface-2 px-4 py-2.5 text-sm shadow-lg"
	>
		{notice}
	</div>
{/if}
