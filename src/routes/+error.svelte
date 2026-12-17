<script lang="ts">
	import { page } from '$app/state';
	import NotFound from '#lib/components/NotFound.svelte';
	import { prefs } from '#lib/data/store.svelte.ts';
	import { UI, uiLang } from '#lib/ui/strings.ts';

	const ui = $derived(UI[uiLang(prefs.lang)]);
</script>

<svelte:head>
	<title>{ui.title}</title>
</svelte:head>

<NotFound message={page.status === 404 ? ui.pageNotFound : ui.error} />
