<script lang="ts">
	import { staticUrl } from '#lib/data/static.ts';
	import { data } from '#lib/data/store.svelte.ts';
	import type { Card } from '#lib/data/types.ts';

	/** A cell of the art sheets: "s" (48 px) for lists, "l" (224 px) for the card page. */
	let {
		card,
		size = 's',
		class: className = ''
	}: { card: Card; size?: 's' | 'l'; class?: string } = $props();

	const style = $derived.by(() => {
		const game = data.game;
		if (!game || !card.img) return '';
		const [sheet, cell] = card.img;
		const cols = game.art.per_row;
		const rows = game.sheetRows[sheet] ?? 1;
		const offsetX = cols > 1 ? ((cell % cols) / (cols - 1)) * 100 : 0;
		const offsetY = rows > 1 ? (Math.floor(cell / cols) / (rows - 1)) * 100 : 0;
		const url = staticUrl(`art/${size}_${String(sheet).padStart(2, '0')}.webp`);
		return `background-image:url(${url});background-size:${cols * 100}% ${rows * 100}%;background-position:${offsetX}% ${offsetY}%`;
	});
</script>

<div
	class="aspect-square shrink-0 overflow-hidden rounded-sm bg-surface-2 bg-no-repeat {className}"
	{style}
	aria-hidden="true"
></div>
