<script lang="ts">
	import { data, prefs } from '#lib/data/store.svelte.ts';
	import type { Card } from '#lib/data/types.ts';
	import { CARD_IMAGE_SIZE, cardImageUrl } from '#lib/ui/card_image.ts';
	import { localName } from '#lib/ui/catalog.ts';
	import { frameColor } from '#lib/ui/frame.ts';
	import { cardSummary } from '#lib/ui/card_summary.ts';
	import { UI, uiLang } from '#lib/ui/strings.ts';

	/** Quick look at a card: image, attribute · type · class, stats and text. Anchored beside `anchor`, or centred on touch. */
	let {
		card,
		anchor,
		touch,
		onclose
	}: { card: Card; anchor: DOMRect; touch: boolean; onclose: () => void } = $props();

	const WIDTH = 480;
	const GAP = 8;

	const uiLanguage = $derived(uiLang(prefs.lang));
	const ui = $derived(UI[uiLanguage]);
	const name = $derived(data.game?.names[prefs.lang][card.i] ?? '');
	const race = $derived(
		card.ra ? (localName(data.game?.catalogs.races[card.ra], prefs.lang) ?? card.ra) : ''
	);
	const summary = $derived(cardSummary(card, uiLanguage, race));
	const stats = $derived(
		card.t === 'M'
			? [card.lv ? `★${card.lv}` : '', `ATK ${card.atk ?? '?'} / DEF ${card.def ?? '?'}`]
					.filter(Boolean)
					.join(' · ')
			: ''
	);
	const text = $derived(data.texts[prefs.lang]?.[card.i] ?? data.texts.en?.[card.i] ?? '…');

	// The finger that opened the preview lifts over the backdrop: that release must not close it.
	const openedAt = performance.now();

	let failed = $state(false);
	let box = $state<HTMLElement>();
	let position = $state({ left: 0, top: 0 });

	$effect(() => {
		void data.loadTexts(prefs.lang);
		void data.loadTexts('en');
	});

	// Beside the row on the side with more room, kept inside the viewport. Re-runs when the text changes the height.
	$effect(() => {
		if (touch || !box || !text) return;
		const { width, height } = box.getBoundingClientRect();
		const room = { right: innerWidth - anchor.right, left: anchor.left };
		const left =
			room.right >= width + GAP ? anchor.right + GAP : Math.max(GAP, anchor.left - width - GAP);
		const top = Math.min(
			Math.max(GAP, anchor.top + anchor.height / 2 - height / 2),
			innerHeight - height - GAP
		);
		position = { left, top };
	});
</script>

<svelte:window
	onkeydown={(event: KeyboardEvent) => {
		if (event.key === 'Escape') onclose();
	}}
/>

{#if touch}
	<button
		type="button"
		class="fixed inset-0 z-40 cursor-default bg-black/60"
		aria-label={ui.close}
		onclick={() => {
			if (performance.now() - openedAt > 400) onclose();
		}}
		tabindex="-1"
	></button>
{/if}
<div
	bind:this={box}
	role="tooltip"
	class="fixed z-50 flex gap-3 rounded-sm border border-border bg-surface p-3 shadow-xl
		{touch ? 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2' : 'pointer-events-none'}"
	style:width="min({WIDTH}px, 94vw)"
	style:left={touch ? undefined : `${position.left}px`}
	style:top={touch ? undefined : `${position.top}px`}
>
	{#if !failed}
		<img
			src={cardImageUrl(card.id, prefs.lang, 'thumbs')}
			alt=""
			width={CARD_IMAGE_SIZE.thumbs.width}
			height={CARD_IMAGE_SIZE.thumbs.height}
			class="aspect-[223/326] w-32 shrink-0 self-start rounded-[2px] sm:w-40"
			onerror={() => (failed = true)}
		/>
	{/if}
	<div class="flex min-w-0 flex-1 flex-col gap-1">
		<span class="h-1 w-full shrink-0 {frameColor(card)}" aria-hidden="true"></span>
		<strong class="leading-tight">{name}</strong>
		<p class="text-xs text-muted">{summary}</p>
		{#if stats}<p class="font-mono text-xs text-muted">{stats}</p>{/if}
		<p class="max-h-72 overflow-y-auto font-serif text-sm leading-snug whitespace-pre-line">
			{text}
		</p>
		{#if touch}
			<a href="#/card/{card.id}" class="mt-1 text-sm text-signal">{ui.viewCard}</a>
		{/if}
	</div>
</div>
