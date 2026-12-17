<script lang="ts">
	import { collection, data, prefs } from '#lib/data/store.svelte.ts';
	import type { Card } from '#lib/data/types.ts';
	import { isSpeedSpell } from '#lib/rules/mode.ts';
	import { isUnavailable } from '#lib/rules/unlock.ts';
	import { ATTRIBUTES, CARD_TYPES, ICONS, UI, uiLang } from '#lib/ui/strings.ts';
	import { localName } from '#lib/ui/catalog.ts';
	import { frameColor, monsterClass } from '#lib/ui/frame.ts';
	import CardArt from './CardArt.svelte';

	let { card }: { card: Card } = $props();

	const dimmed = $derived(
		prefs.dimUnowned && isUnavailable(card, collection.owned, collection.unlockable)
	);
	const uiLanguage = $derived(uiLang(prefs.lang));
	const ui = $derived(UI[uiLanguage]);
	const name = $derived(data.game?.names[prefs.lang][card.i] ?? '');
	const race = $derived(
		card.ra ? (localName(data.game?.catalogs.races[card.ra], prefs.lang) ?? card.ra) : ''
	);
	const summary = $derived(
		card.t === 'M'
			? [
					card.at ? ATTRIBUTES[uiLanguage][card.at] : '',
					race,
					monsterClass(card, uiLanguage),
					card.lv ? `★${card.lv}` : '',
					`${card.atk ?? '?'}/${card.def ?? '?'}`
				]
					.filter(Boolean)
					.join(' · ')
			: [CARD_TYPES[uiLanguage][card.t], card.ic ? ICONS[uiLanguage][card.ic] : '']
					.filter(Boolean)
					.join(' · ')
	);
</script>

<a
	href="#/card/{card.id}"
	class="flex h-full items-center gap-3 rounded-lg px-2 transition-colors hover:bg-surface {dimmed
		? 'opacity-40 grayscale'
		: ''}"
>
	<div class="relative">
		<CardArt {card} class="size-12" />
		<span
			class="absolute right-1 -bottom-0.5 left-1 h-1 rounded-full {frameColor(card)}"
			aria-hidden="true"
		></span>
	</div>
	<div class="min-w-0 flex-1">
		<div class="truncate font-medium">{name}</div>
		{#if dimmed}<span class="sr-only">{ui.packLocked}</span>{/if}
		<div class="truncate text-sm text-muted">{summary}</div>
	</div>
	{#if isSpeedSpell(card)}
		<span class="rounded bg-turbo/20 px-1.5 text-xs font-semibold text-turbo">SP</span>
	{/if}
</a>
