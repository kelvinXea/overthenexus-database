<script lang="ts">
	import { prefs } from '#lib/data/store.svelte.ts';
	import type { Mode } from '#lib/data/types.ts';
	import { UI, uiLang } from '#lib/ui/strings.ts';

	const t = $derived(UI[uiLang(prefs.lang)]);
	const modes: Mode[] = ['normal', 'turbo'];
</script>

<div
	class="inline-flex shrink-0 rounded-full border border-border bg-surface p-0.5"
	role="radiogroup"
	aria-label={t.modeLabel}
>
	{#each modes as m (m)}
		<button
			type="button"
			role="radio"
			aria-checked={prefs.mode === m}
			title={m === 'normal' ? t.modeHelpNormal : t.modeHelpTurbo}
			class="min-h-9 rounded-full px-3 text-sm font-semibold whitespace-nowrap transition-colors
				{prefs.mode === m
				? m === 'turbo'
					? 'bg-turbo text-background'
					: 'bg-gold text-background'
				: 'text-muted hover:text-text'}"
			onclick={() => (prefs.mode = m)}
		>
			<span class="sm:hidden">{m === 'normal' ? t.modeNormalShort : t.modeTurboShort}</span>
			<span class="hidden sm:inline">{m === 'normal' ? t.modeNormal : t.modeTurbo}</span>
		</button>
	{/each}
</div>
