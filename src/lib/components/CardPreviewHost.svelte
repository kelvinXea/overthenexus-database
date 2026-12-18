<script lang="ts">
	import { cardPreview, hideCardPreview } from '#lib/ui/card_preview.svelte.ts';
	import CardPreview from './CardPreview.svelte';
</script>

<!-- The row moves under a still cursor when the list scrolls. -->
<svelte:window onwheel={hideCardPreview} />

{#if cardPreview.current}
	{@const { card, anchor, touch } = cardPreview.current}
	<CardPreview {card} {anchor} {touch} onclose={hideCardPreview} />
{/if}
