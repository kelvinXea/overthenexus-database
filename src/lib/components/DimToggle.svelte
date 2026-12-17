<script lang="ts">
	import { prefs } from '#lib/data/store.svelte.ts';
	import { UI, uiLang } from '#lib/ui/strings.ts';

	const ui = $derived(UI[uiLang(prefs.lang)]);
</script>

<button
	type="button"
	role="switch"
	aria-checked={prefs.dimUnowned}
	title={ui.dimLockedHelp}
	class="flex min-h-9 shrink-0 items-center gap-1.5 rounded-sm border px-2 text-sm font-semibold transition-colors sm:px-2.5
		{prefs.dimUnowned
		? 'border-signal bg-signal/15 text-signal'
		: 'border-border bg-surface text-muted hover:text-text'}"
	onclick={() => {
		prefs.dimUnowned = !prefs.dimUnowned;
		if (prefs.dimUnowned && !prefs.dimNoteSeen) {
			prefs.dimNoteSeen = true;
			prefs.dimNoteOpen = true;
		}
	}}
>
	<svg
		viewBox="0 0 16 16"
		class="size-4"
		fill="none"
		stroke="currentColor"
		stroke-width="1.5"
		aria-hidden="true"
	>
		<rect x="3" y="7" width="10" height="7" rx="1.5" />
		<path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
	</svg>
	<span class="hidden sm:inline">{ui.dimLocked}</span>
	<span class="sr-only sm:hidden">{ui.dimLocked}</span>
</button>
