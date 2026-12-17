<script lang="ts">
	import { Dialog } from 'bits-ui';
	import { deck } from '#lib/data/deck.svelte.ts';
	import { prefs } from '#lib/data/store.svelte.ts';
	import { isDeckComplete } from '#lib/rules/deck.ts';
	import { UI, uiLang } from '#lib/ui/strings.ts';

	/** The decks saved in the browser; incomplete ones are named in red. */
	let { open = $bindable(false) }: { open?: boolean } = $props();

	const ui = $derived(UI[uiLang(prefs.lang)]);
	let deleting = $state<string | null>(null);
	/** A deck waiting for the user to accept losing the unsaved changes. */
	let pendingOpen = $state<string | null>(null);

	function openDeck(id: string) {
		deck.open(id);
		pendingOpen = null;
		open = false;
	}

	$effect(() => {
		if (!open) {
			deleting = null;
			pendingOpen = null;
		}
	});
</script>

<Dialog.Root bind:open>
	<Dialog.Trigger class="chip">
		{ui.savedDecks}{deck.saved.length ? ` · ${deck.saved.length}` : ''}
	</Dialog.Trigger>
	<Dialog.Portal>
		<Dialog.Overlay class="fixed inset-0 z-40 bg-black/60" />
		<Dialog.Content
			class="fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[80dvh] max-w-xl flex-col rounded-t-2xl border-t border-border bg-background shadow-2xl"
		>
			<div class="flex items-center justify-between border-b border-border px-4 py-3">
				<Dialog.Title class="font-semibold">{ui.savedDecks}</Dialog.Title>
				<Dialog.Close class="-my-2 -mr-3 min-h-11 px-3 text-sm text-signal">
					{ui.close}
				</Dialog.Close>
			</div>
			{#if pendingOpen}
				<div class="flex flex-wrap items-center gap-2 border-b border-border px-4 py-2">
					<p class="min-w-0 flex-1 text-sm">{ui.unsavedLost}</p>
					<button
						type="button"
						class="chip border-frame-trap text-frame-trap"
						onclick={() => {
							if (pendingOpen) openDeck(pendingOpen);
						}}
					>
						{ui.discard}
					</button>
					<button
						type="button"
						class="chip"
						onclick={() => {
							pendingOpen = null;
						}}
					>
						{ui.cancel}
					</button>
				</div>
			{/if}
			<Dialog.Description class="sr-only">{ui.savedDecks}</Dialog.Description>
			{#if deck.saved.length}
				<ul class="overflow-y-auto pb-[env(safe-area-inset-bottom)]">
					{#each deck.saved as entry (entry.id)}
						{@const complete = isDeckComplete(entry)}
						{@const name = entry.name || ui.deckNameDefault}
						<li
							class="flex items-center gap-2 border-b border-border/60 pr-2 {entry.id ===
							deck.activeId
								? 'border-l-4 border-l-signal'
								: 'border-l-4 border-l-transparent'}"
						>
							<button
								type="button"
								class="min-w-0 flex-1 px-3 py-2.5 text-left hover:bg-surface"
								onclick={() => {
									if (deck.dirty && entry.id !== deck.activeId) pendingOpen = entry.id;
									else openDeck(entry.id);
								}}
							>
								<span
									class="block truncate font-semibold {complete ? '' : 'text-frame-trap'}"
									title={complete ? undefined : ui.incompleteDeck}
								>
									{name}
								</span>
								<span class="block truncate font-mono text-xs text-muted">
									{ui.mainDeck}
									{entry.main.length} · {ui.extraDeck}
									{entry.extra.length} · {entry.mode === 'turbo'
										? ui.modeTurboShort
										: ui.modeNormalShort}
								</span>
							</button>
							{#if deleting === entry.id}
								<button
									type="button"
									class="chip border-frame-trap text-frame-trap"
									onclick={() => {
										deck.delete(entry.id);
										deleting = null;
									}}
								>
									{ui.confirmDelete}
								</button>
							{:else}
								<button
									type="button"
									class="icon-button !h-9 !min-w-9"
									aria-label={ui.deleteDeck(name)}
									onclick={() => (deleting = entry.id)}
								>
									<svg
										viewBox="0 0 16 16"
										class="size-4"
										fill="none"
										stroke="currentColor"
										stroke-width="1.5"
										aria-hidden="true"
									>
										<path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.5 8.5h6l.5-8.5" />
									</svg>
								</button>
							{/if}
						</li>
					{/each}
				</ul>
			{:else}
				<p class="px-4 py-8 text-center text-sm text-muted">{ui.noSavedDecks}</p>
			{/if}
		</Dialog.Content>
	</Dialog.Portal>
</Dialog.Root>
