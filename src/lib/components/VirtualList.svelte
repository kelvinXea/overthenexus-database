<script lang="ts" generics="T extends { id: number }">
	import type { Snippet } from 'svelte';

	/** Window-scrolled list that renders only the visible rows. */
	let {
		items,
		rowHeight = 64,
		row
	}: { items: T[]; rowHeight?: number; row: Snippet<[T]> } = $props();

	let container = $state<HTMLElement>();
	let scrollY = $state(0);
	let viewportHeight = $state(800);
	const OVERSCAN = 8;

	const range = $derived.by(() => {
		// Read only to recompute on scroll: the position comes from getBoundingClientRect.
		// eslint-disable-next-line @typescript-eslint/no-meaningless-void-operator
		void scrollY;
		const top = container ? container.getBoundingClientRect().top : 0;
		const from = Math.max(0, Math.floor(-top / rowHeight) - OVERSCAN);
		const to = Math.min(items.length, Math.ceil((viewportHeight - top) / rowHeight) + OVERSCAN);
		return [from, Math.max(from, to)] as const;
	});
	const visible = $derived(items.slice(range[0], range[1]));
</script>

<svelte:window bind:scrollY bind:innerHeight={viewportHeight} />

<ul bind:this={container} class="relative" style="height:{items.length * rowHeight}px">
	{#each visible as item, k (item.id)}
		<li
			class="absolute inset-x-0"
			style="top:{(range[0] + k) * rowHeight}px;height:{rowHeight}px"
			aria-setsize={items.length}
			aria-posinset={range[0] + k + 1}
		>
			{@render row(item)}
		</li>
	{/each}
</ul>
