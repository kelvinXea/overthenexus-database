<script lang="ts">
	import { prefs } from '#lib/data/store.svelte.ts';
	import type { Card } from '#lib/data/types.ts';
	import { CARD_IMAGE_SIZE, cardImageUrl } from '#lib/ui/card_image.ts';
	import { frameColor } from '#lib/ui/frame.ts';

	/** The small card image; without a file it shows a block in the frame colour with the name. */
	let {
		card,
		name,
		class: className = ''
	}: { card: Card; name: string; class?: string } = $props();

	let failedUrl = $state('');
	const url = $derived(cardImageUrl(card.id, prefs.lang, 'list'));
</script>

{#if failedUrl === url}
	<div
		class="flex aspect-[82/120] flex-col gap-1 overflow-hidden rounded-[2px] bg-surface-2 text-[10px] leading-tight {className}"
	>
		<span class="h-1 shrink-0 {frameColor(card)}" aria-hidden="true"></span>
		<span class="line-clamp-4 px-1">{name}</span>
	</div>
{:else}
	<img
		src={url}
		alt={name}
		width={CARD_IMAGE_SIZE.list.width}
		height={CARD_IMAGE_SIZE.list.height}
		loading="lazy"
		decoding="async"
		class="aspect-[82/120] rounded-[2px] {className}"
		onerror={() => (failedUrl = url)}
	/>
{/if}
