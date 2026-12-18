<script lang="ts">
	import { data, prefs } from '#lib/data/store.svelte.ts';
	import type { Card } from '#lib/data/types.ts';
	import { UI, uiLang } from '#lib/ui/strings.ts';
	import { localName } from '#lib/ui/catalog.ts';
	import { cardSummary } from '#lib/ui/card_summary.ts';
	import { MediaQuery } from 'svelte/reactivity';
	import { previewOnHold } from '#lib/ui/card_preview.svelte.ts';
	import CardThumb from './CardThumb.svelte';

	let {
		card,
		copies,
		limit,
		blocked,
		dimmed,
		onadd,
		ondragstart,
		ondragend
	}: {
		card: Card;
		/** Copies already in the deck. */
		copies: number;
		/** Copies the banlist allows. */
		limit: number;
		/** The card cannot be added now (limit reached, forbidden…). */
		blocked: boolean;
		dimmed: boolean;
		onadd: () => void;
		ondragstart: () => void;
		ondragend: () => void;
	} = $props();

	const hasMouse = new MediaQuery('(hover: hover) and (pointer: fine)');

	const uiLanguage = $derived(uiLang(prefs.lang));
	const ui = $derived(UI[uiLanguage]);
	const name = $derived(data.game?.names[prefs.lang][card.i] ?? '');
	const race = $derived(
		card.ra ? (localName(data.game?.catalogs.races[card.ra], prefs.lang) ?? card.ra) : ''
	);
	const details = $derived(
		[
			cardSummary(card, uiLanguage, race),
			card.t === 'M' && card.lv ? `★${card.lv}` : '',
			card.t === 'M' ? `${card.atk ?? '?'}/${card.def ?? '?'}` : ''
		]
			.filter(Boolean)
			.join(' · ')
	);
</script>

<!-- The + button is the keyboard and touch path; double-click and drag are shortcuts. -->
<div
	use:previewOnHold={card}
	role="group"
	aria-label={name}
	draggable={hasMouse.current}
	class="flex h-full cursor-grab items-center gap-3 border-b border-border/60 px-2 select-none hover:bg-surface-2
		{dimmed ? 'opacity-40 grayscale' : ''} {blocked ? 'opacity-50' : ''}"
	ondblclick={(event) => {
		// The + button already added once per click.
		if (!(event.target as Element).closest('button')) onadd();
	}}
	ondragstart={(event) => {
		event.dataTransfer?.setData('text/plain', String(card.id));
		if (event.dataTransfer) event.dataTransfer.effectAllowed = 'copy';
		ondragstart();
	}}
	{ondragend}
>
	<CardThumb {card} {name} class="h-14 w-auto shrink-0" />
	<div class="min-w-0 flex-1">
		<div class="flex items-center gap-1.5">
			<span class="truncate font-medium">{name}</span>
			{#if limit < 3}
				<span
					class="shrink-0 rounded-sm border px-1 font-mono text-xs
						{limit === 0 ? 'border-frame-trap text-frame-trap' : 'border-turbo text-turbo'}"
					title={ui.banStatus[limit]}
				>
					{limit}
				</span>
			{/if}
			{#if copies}<span class="shrink-0 font-mono text-xs text-signal">×{copies}</span>{/if}
		</div>
		<div class="truncate text-xs text-muted">{details}</div>
	</div>
	<button
		type="button"
		class="icon-button !h-9 !min-w-9 shrink-0 text-lg leading-none"
		aria-label={ui.addCard(name)}
		onclick={onadd}
	>
		+
	</button>
</div>
