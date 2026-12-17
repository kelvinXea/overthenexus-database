<script lang="ts" generics="T extends { id: number }">
	import type { Snippet } from 'svelte';

	/** List with its own scroll that renders only the visible rows. */
	let {
		items,
		rowHeight,
		label,
		row
	}: { items: T[]; rowHeight: number; label: string; row: Snippet<[T]> } = $props();

	let scroller = $state<HTMLElement>();
	let scrollTop = $state(0);
	let height = $state(600);
	const OVERSCAN = 6;

	const from = $derived(Math.max(0, Math.floor(scrollTop / rowHeight) - OVERSCAN));
	const to = $derived(
		Math.min(items.length, Math.ceil((scrollTop + height) / rowHeight) + OVERSCAN)
	);
	const visible = $derived(items.slice(from, to));

	// A new result list starts from the top.
	$effect(() => {
		// Read only to rerun when the list changes.
		// eslint-disable-next-line @typescript-eslint/no-meaningless-void-operator
		void items;
		if (scroller) scroller.scrollTop = 0;
	});
</script>

<div
	bind:this={scroller}
	bind:clientHeight={height}
	class="min-h-0 flex-1 overflow-y-auto"
	onscroll={(event) => (scrollTop = event.currentTarget.scrollTop)}
>
	<ul class="relative" style="height:{items.length * rowHeight}px" aria-label={label}>
		{#each visible as item, offset (item.id)}
			<li
				class="absolute inset-x-0"
				style="top:{(from + offset) * rowHeight}px;height:{rowHeight}px"
				aria-setsize={items.length}
				aria-posinset={from + offset + 1}
			>
				{@render row(item)}
			</li>
		{/each}
	</ul>
</div>
