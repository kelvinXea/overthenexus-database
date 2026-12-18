<script lang="ts">
	import { data, prefs } from '#lib/data/store.svelte.ts';
	import type { Card } from '#lib/data/types.ts';
	import { DECK_LIMITS, type DeckZone as Zone } from '#lib/rules/deck.ts';
	import { previewOnHold } from '#lib/ui/card_preview.svelte.ts';
	import { UI, uiLang } from '#lib/ui/strings.ts';
	import CardThumb from './CardThumb.svelte';

	let {
		zone,
		title,
		hint,
		ids,
		dragged,
		accepts,
		ondropcard,
		onremove
	}: {
		zone: Zone;
		title: string;
		hint: string;
		ids: number[];
		/** The card being dragged from the search, if any. */
		dragged: Card | null;
		/** Whether the dragged card would be accepted here. */
		accepts: (card: Card) => boolean;
		ondropcard: (card: Card) => void;
		onremove: (position: number) => void;
	} = $props();

	const ui = $derived(UI[uiLang(prefs.lang)]);
	const limits = $derived(DECK_LIMITS[zone]);
	let hover = $state<'ok' | 'bad' | null>(null);

	const cardName = (card: Card) => data.game?.names[prefs.lang][card.i] ?? '';
	const tiles = $derived(
		ids.flatMap((id) => {
			const card = data.game?.byId.get(id);
			return card ? [card] : [];
		})
	);

	function remove(event: Event, position: number) {
		event.preventDefault();
		onremove(position);
	}
</script>

<section
	aria-label={title}
	class="rounded-sm border border-dashed bg-surface p-3 transition-colors
		{hover === 'ok' ? 'border-frame-spell bg-frame-spell/10' : ''}
		{hover === 'bad' ? 'border-frame-trap bg-frame-trap/10' : ''}
		{hover === null ? 'border-border' : ''}"
	ondragover={(event) => {
		if (!dragged) return;
		event.preventDefault();
		const accepted = accepts(dragged);
		hover = accepted ? 'ok' : 'bad';
		if (event.dataTransfer) event.dataTransfer.dropEffect = accepted ? 'copy' : 'none';
	}}
	ondragleave={(event) => {
		if (!event.currentTarget.contains(event.relatedTarget as Node | null)) hover = null;
	}}
	ondrop={(event) => {
		event.preventDefault();
		hover = null;
		if (dragged) ondropcard(dragged);
	}}
>
	<div class="mb-2 flex flex-wrap items-baseline gap-x-3">
		<h2 class="display text-lg font-semibold text-muted">{title}</h2>
		<span
			class="display text-3xl leading-none font-bold tabular-nums {ids.length >= limits.min &&
			ids.length > 0
				? 'text-frame-spell'
				: ''}"
		>
			{ids.length}
		</span>
		<span class="font-mono text-xs text-muted">
			{limits.min}–{limits.max}{#if ids.length < limits.min}
				· {ui.missingToMinimum(limits.min - ids.length)}{/if}
		</span>
		<span class="ml-auto text-xs text-muted">{hint}</span>
	</div>
	{#if tiles.length}
		<ul class="grid grid-cols-[repeat(auto-fill,minmax(4.25rem,1fr))] gap-1.5">
			{#each tiles as card, position (position)}
				<li>
					<button
						type="button"
						class="block w-full cursor-pointer rounded-[2px] transition-transform hover:-translate-y-0.5"
						aria-label={ui.removeCard(cardName(card))}
						use:previewOnHold={card}
						ondblclick={(event) => {
							remove(event, position);
						}}
						oncontextmenu={(event) => {
							remove(event, position);
						}}
						onkeydown={(event) => {
							if (event.key === 'Delete' || event.key === 'Backspace') remove(event, position);
						}}
					>
						<CardThumb {card} name={cardName(card)} class="h-auto w-full" />
					</button>
				</li>
			{/each}
		</ul>
	{:else}
		<p class="py-8 text-center text-sm text-muted">{ui.emptyZone}</p>
	{/if}
</section>
