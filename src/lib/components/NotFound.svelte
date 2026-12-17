<script lang="ts">
	import { prefs } from '#lib/data/store.svelte.ts';
	import { UI, uiLang } from '#lib/ui/strings.ts';

	let { message }: { message: string } = $props();

	const ui = $derived(UI[uiLang(prefs.lang)]);
</script>

<div class="py-16 text-center">
	<p class="text-lg">{message}</p>
	<a
		href="#/"
		class="mt-4 inline-flex min-h-11 items-center rounded-sm bg-signal px-4 font-semibold text-background"
	>
		{ui.toSearch}
	</a>
</div>
