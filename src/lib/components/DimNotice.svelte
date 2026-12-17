<script lang="ts">
	import { prefs } from '#lib/data/store.svelte.ts';
	import { UI, uiLang } from '#lib/ui/strings.ts';

	const VISIBLE_MS = 10_000;

	const ui = $derived(UI[uiLang(prefs.lang)]);

	$effect(() => {
		if (!prefs.dimNoteOpen) return;
		const timer = setTimeout(() => (prefs.dimNoteOpen = false), VISIBLE_MS);
		return () => {
			clearTimeout(timer);
		};
	});
</script>

<!-- Outside the header: its backdrop filter would make this fixed box relative to the header. -->
{#if prefs.dimNoteOpen}
	<div
		role="status"
		class="fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-md items-start gap-3 rounded-sm border border-border bg-surface-2 p-3 text-sm shadow-lg"
	>
		<p class="flex-1">
			{ui.dimNote}
			<a
				href="#/packs"
				class="text-signal hover:underline"
				onclick={() => (prefs.dimNoteOpen = false)}
			>
				{ui.managePacks} →
			</a>
		</p>
		<button
			type="button"
			class="-m-2 flex size-11 shrink-0 items-center justify-center text-muted hover:text-text"
			aria-label={ui.close}
			onclick={() => (prefs.dimNoteOpen = false)}
		>
			<svg
				viewBox="0 0 16 16"
				class="size-4"
				fill="none"
				stroke="currentColor"
				stroke-width="1.5"
				aria-hidden="true"
			>
				<path d="M4 4l8 8M12 4l-8 8" />
			</svg>
		</button>
	</div>
{/if}
