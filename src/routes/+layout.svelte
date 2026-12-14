<script lang="ts">
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import Header from '#lib/components/Header.svelte';
	import { data, prefs } from '#lib/data/store.svelte.ts';
	import { UI, uiLang } from '#lib/ui/strings.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	prefs.init();
	void data.load();

	const t = $derived(UI[uiLang(prefs.lang)]);
	$effect(() => {
		document.documentElement.lang = prefs.lang;
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>{t.title}</title>
	<meta name="description" content={t.description} />
</svelte:head>

<div class="flex min-h-dvh flex-col">
	<Header />
	<main class="mx-auto w-full max-w-6xl flex-1 px-4 py-4">
		{#if data.error}
			<p class="rounded-lg border border-frame-trap/60 bg-frame-trap/10 p-4">
				{t.error} <code class="text-sm text-muted">{data.error}</code>
			</p>
		{:else if !data.game}
			<p class="animate-pulse py-16 text-center text-muted">{t.loading}</p>
		{:else}
			{@render children()}
		{/if}
	</main>
	<footer
		class="border-t border-border/70 px-4 py-6 text-center text-xs leading-relaxed text-muted"
	>
		<p class="mx-auto max-w-3xl">{t.notice}</p>
	</footer>
</div>
