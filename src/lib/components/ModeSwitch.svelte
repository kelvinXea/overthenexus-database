<script lang="ts">
	import { prefs } from '#lib/data/store.svelte.ts';
	import type { Mode } from '#lib/data/types.ts';
	import { UI, uiLang } from '#lib/ui/strings.ts';

	const ui = $derived(UI[uiLang(prefs.lang)]);
	const modes: Mode[] = ['normal', 'turbo'];
</script>

<div
	class="inline-flex shrink-0 rounded-full border border-border bg-surface p-0.5"
	role="radiogroup"
	aria-label={ui.modeLabel}
>
	{#each modes as mode (mode)}
		<button
			type="button"
			role="radio"
			aria-checked={prefs.mode === mode}
			title={mode === 'normal' ? ui.modeHelpNormal : ui.modeHelpTurbo}
			class="min-h-9 rounded-full px-3 text-sm font-semibold whitespace-nowrap transition-colors
				{prefs.mode === mode
				? mode === 'turbo'
					? 'bg-turbo text-background'
					: 'bg-gold text-background'
				: 'text-muted hover:text-text'}"
			onclick={() => (prefs.mode = mode)}
		>
			<span class="sm:hidden">{mode === 'normal' ? ui.modeNormalShort : ui.modeTurboShort}</span>
			<span class="hidden sm:inline">{mode === 'normal' ? ui.modeNormal : ui.modeTurbo}</span>
		</button>
	{/each}
</div>
