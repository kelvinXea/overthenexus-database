<script lang="ts">
	import { collection, data, prefs } from '#lib/data/store.svelte.ts';
	import type { Card } from '#lib/data/types.ts';
	import { isSpeedSpell } from '#lib/rules/mode.ts';
	import { isUnavailable } from '#lib/rules/unlock.ts';
	import { ATTRIBUTES, CARD_TYPES, ICONS, UI, uiLang } from '#lib/ui/strings.ts';
	import { localName } from '#lib/ui/catalog.ts';
	import { frameColor, monsterClass } from '#lib/ui/frame.ts';
	import { CARD_IMAGE_SIZE, cardImageUrl } from '#lib/ui/card_image.ts';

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
	const level = $derived(card.t === 'M' && card.lv ? `★${card.lv}` : '');
	const stats = $derived(card.t === 'M' ? `${card.atk ?? '?'} / ${card.def ?? '?'}` : '');
	const summary = $derived(
		card.t === 'M'
			? [card.at ? ATTRIBUTES[uiLanguage][card.at] : '', race, monsterClass(card, uiLanguage)]
					.filter(Boolean)
					.join(' · ')
			: [CARD_TYPES[uiLanguage][card.t], card.ic ? ICONS[uiLanguage][card.ic] : '']
					.filter(Boolean)
					.join(' · ')
	);
	let failedUrl = $state('');
	const imageUrl = $derived(cardImageUrl(card.id, prefs.lang, 'list'));
	const imageMissing = $derived(failedUrl === imageUrl);
</script>

<a
	href="#/card/{card.id}"
	class="group flex h-full items-center gap-3 rounded-sm px-2 transition-colors hover:bg-surface {dimmed
		? 'opacity-40 grayscale'
		: ''}"
>
	<div
		class="flex w-[51px] shrink-0 justify-center transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:-rotate-3"
	>
		{#if imageMissing}
			<span class="w-[3px] rounded-l-sm {frameColor(card)}" aria-hidden="true"></span>
			<span class="h-15 w-[41px] rounded-r-[2px] bg-surface-2" aria-hidden="true"></span>
		{:else}
			<img
				src={imageUrl}
				alt=""
				width={CARD_IMAGE_SIZE.list.width}
				height={CARD_IMAGE_SIZE.list.height}
				loading="lazy"
				decoding="async"
				class="h-15 w-auto rounded-[2px]"
				onerror={() => (failedUrl = imageUrl)}
			/>
		{/if}
	</div>
	<div class="min-w-0 flex-1">
		<div class="truncate font-medium">{name}</div>
		{#if dimmed}<span class="sr-only">{ui.packLocked}</span>{/if}
		<div class="truncate text-sm text-muted">
			{summary}<span class="sm:hidden">
				{[level, stats]
					.filter(Boolean)
					.map((part) => ` · ${part}`)
					.join('')}
			</span>
		</div>
	</div>
	{#if stats}
		<div class="hidden shrink-0 items-baseline gap-4 tabular-nums sm:flex">
			<span class="w-10 text-right display text-xl font-semibold text-muted">{level}</span>
			<span class="w-32 text-right display text-2xl font-bold">{stats}</span>
		</div>
	{/if}
	{#if isSpeedSpell(card)}
		<span class="rounded bg-turbo/20 px-1.5 text-xs font-semibold text-turbo">SP</span>
	{/if}
</a>
