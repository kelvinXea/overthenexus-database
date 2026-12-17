<script lang="ts">
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import { afterNavigate } from '$app/navigation';
	import Header from '#lib/components/Header.svelte';
	import { collection, data, prefs } from '#lib/data/store.svelte.ts';
	import { navigation } from '#lib/ui/navigation.ts';
	import { UI, uiLang } from '#lib/ui/strings.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	afterNavigate(({ from }) => {
		if (from) navigation.internal = true;
	});

	prefs.init();
	collection.init();
	void data.load();

	const SKELETON_ROWS = Array.from({ length: 10 }, (_, row) => row);
	const ui = $derived(UI[uiLang(prefs.lang)]);
	$effect(() => {
		document.documentElement.lang = prefs.lang;
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<meta name="description" content={ui.description} />
</svelte:head>

<div class="flex min-h-dvh flex-col">
	<Header />
	<main class="mx-auto w-full max-w-6xl flex-1 px-4 py-4">
		{#if data.error}
			<p class="rounded-lg border border-frame-trap/60 bg-frame-trap/10 p-4">
				{ui.error} <code class="text-sm text-muted">{data.error}</code>
			</p>
		{:else if !data.game}
			<div role="status" class="animate-pulse space-y-2 py-2">
				<span class="sr-only">{ui.loading}</span>
				{#each SKELETON_ROWS as row (row)}
					<div class="h-16 rounded-lg bg-surface" aria-hidden="true"></div>
				{/each}
			</div>
		{:else}
			{@render children()}
		{/if}
	</main>
	<footer
		class="border-t border-border/70 px-4 py-6 text-center text-xs leading-relaxed text-muted"
	>
		<p class="mx-auto max-w-3xl">{ui.notice}</p>
	</footer>
</div>
