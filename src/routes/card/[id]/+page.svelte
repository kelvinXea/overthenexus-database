<script lang="ts">
	import { page } from '$app/state';
	import CardArt from '#lib/components/CardArt.svelte';
	import { data, prefs } from '#lib/data/store.svelte.ts';
	import { LANGS, type Card } from '#lib/data/types.ts';
	import { allowedInMode } from '#lib/rules/mode.ts';
	import { artVariants } from '#lib/rules/variants.ts';
	import NotFound from '#lib/components/NotFound.svelte';
	import { localName } from '#lib/ui/catalog.ts';
	import { navigation } from '#lib/ui/navigation.ts';
	import { frameColor, monsterClass } from '#lib/ui/frame.ts';
	import {
		ATTRIBUTES,
		CARD_TYPES,
		ICONS,
		LANG_NAMES,
		RARITIES,
		UI,
		uiLang
	} from '#lib/ui/strings.ts';

	const uiLanguage = $derived(uiLang(prefs.lang));
	const ui = $derived(UI[uiLanguage]);
	const game = $derived(data.loaded);
	const card = $derived(game.byId.get(Number(page.params.id)));

	$effect(() => {
		void data.loadTexts(prefs.lang);
	});

	const nameOf = (target: Card) => game.names[prefs.lang][target.i];
	const packName = (number: number) =>
		localName(game.packs.find((pack) => pack.pack === number)?.name, prefs.lang) ?? `#${number}`;

	const banlists = $derived(
		card?.bl ? Object.entries(card.bl).sort(([first], [second]) => second.localeCompare(first)) : []
	);
	/** The name in the other languages, once each, tagged so screen readers pronounce them. */
	const otherNames = $derived(
		card
			? LANGS.filter((lang) => lang !== prefs.lang)
					.map((lang) => ({ lang, name: game.names[lang][card.i] ?? '' }))
					.filter(
						(other, position, all) =>
							other.name !== nameOf(card) &&
							all.findIndex((first) => first.name === other.name) === position
					)
			: []
	);
	const related = $derived(
		(card?.rc ?? [])
			.filter((id) => id !== card?.id)
			.map((id) => game.byId.get(id))
			.filter((other) => other !== undefined)
	);
	const variants = $derived(card ? artVariants(card, game.byId) : null);
	const isOriginal = $derived(variants?.original === card);
	const otherAlternates = $derived(variants?.alternates.filter((other) => other !== card) ?? []);
	/** Packs that are also listed as structure decks are shown once, with their copies. */
	const packsOnly = $derived(
		(card?.pk ?? []).filter((pack) => !card?.sd?.some(([deck]) => deck === pack))
	);

	const details = $derived.by(() => {
		if (!card) return [];
		const rows: [string, string][] = [];
		rows.push([
			ui.cardType,
			CARD_TYPES[uiLanguage][card.t] + (card.ic ? ` · ${ICONS[uiLanguage][card.ic]}` : '')
		]);
		if (card.at) rows.push([ui.attribute, ATTRIBUTES[uiLanguage][card.at]]);
		if (card.ra)
			rows.push([ui.race, localName(game.catalogs.races[card.ra], prefs.lang) ?? card.ra]);
		if (card.t === 'M') rows.push([ui.monsterClass, monsterClass(card, uiLanguage)]);
		if (card.lv) rows.push([ui.level, '★'.repeat(card.lv) + ` ${card.lv}`]);
		if (card.rr) rows.push([ui.rarity, RARITIES[uiLanguage][card.rr]]);
		return rows;
	});
	const meta = $derived.by(() => {
		if (!card) return [];
		const rows: [string, string][] = [];
		if (card.pw) rows.push([ui.password, card.pw]);
		if (card.dp) rows.push([ui.dpPrice, String(card.dp)]);
		if (card.sc !== undefined) rows.push([ui.score, String(card.sc)]);
		return rows;
	});
</script>

<svelte:head>
	<title>{card ? `${nameOf(card)} · ${ui.shortTitle}` : ui.title}</title>
</svelte:head>

{#snippet versionChips(cards: Card[])}
	<div class="flex flex-wrap gap-1.5">
		{#each cards as version (version.id)}
			<a class="chip pl-1" href="#/card/{version.id}">
				<CardArt card={version} class="size-7 rounded-full" />
				{nameOf(version)}
				<span class="text-xs text-muted">#{version.id}</span>
			</a>
		{/each}
	</div>
{/snippet}

<a
	href="#/"
	class="mb-4 inline-flex items-center gap-1 text-sm text-signal hover:underline"
	onclick={(event) => {
		if (navigation.internal) {
			event.preventDefault();
			history.back();
		}
	}}
>
	← {ui.back}
</a>

{#if !card}
	<NotFound message={ui.cardNotFound} />
{:else}
	<article class="grid gap-1.5 md:grid-cols-[minmax(0,30rem)_6px_minmax(0,1fr)] md:gap-0">
		<section class="space-y-5 rounded-sm border border-border bg-surface p-5 md:rounded-r-none">
			<div class="grid grid-cols-[minmax(0,13rem)_1fr] gap-5 max-sm:grid-cols-1">
				<div class="space-y-2">
					<div class="relative overflow-hidden rounded-sm border border-border">
						<CardArt {card} size="l" class="w-full rounded-none" />
						<span class="absolute inset-x-0 bottom-0 h-1.5 {frameColor(card)}" aria-hidden="true"
						></span>
					</div>
					<p class="text-xs text-muted">
						{card.img ? (card.img[2] ? ui.approxArt : '') : ui.noArt}
					</p>
				</div>
				<dl class="grid content-start gap-y-3.5 text-sm">
					{#each details as [label, value] (label)}
						<div>
							<dt class="mb-1 text-[11px] font-semibold tracking-[0.12em] text-muted uppercase">
								{label}
							</dt>
							<dd>{value}</dd>
						</div>
					{/each}
				</dl>
			</div>
			{#if card.t === 'M'}
				<div class="flex gap-8 border-t border-border pt-4">
					<div>
						<div class="mb-1 text-[11px] font-semibold tracking-[0.12em] text-muted uppercase">
							{ui.atk}
						</div>
						<div class="display text-5xl leading-none font-bold tabular-nums">
							{card.atk ?? '?'}
						</div>
					</div>
					<div>
						<div class="mb-1 text-[11px] font-semibold tracking-[0.12em] text-muted uppercase">
							{ui.def}
						</div>
						<div class="display text-5xl leading-none font-bold text-muted tabular-nums">
							{card.def ?? '?'}
						</div>
					</div>
				</div>
			{/if}
			<p
				class="flex flex-wrap gap-x-5 gap-y-1 border-t border-border pt-4 font-mono text-xs text-muted"
			>
				{#each meta as [label, value] (label)}
					<span>{label} {value}</span>
				{/each}
				<span>#{card.id} · {LANG_NAMES[prefs.lang]}</span>
			</p>
		</section>

		<div class="hidden bg-border md:block" aria-hidden="true"></div>

		<section
			class="min-w-0 space-y-5 rounded-sm border border-border bg-surface p-5 md:rounded-l-none"
		>
			<header>
				<h1 class="display text-4xl leading-none font-bold">{nameOf(card)}</h1>
				<p class="mt-2.5 font-mono text-xs leading-relaxed text-muted">
					{#each otherNames as other, position (other.lang)}
						{#if position > 0}
							·
						{/if}
						<span lang={other.lang}>{other.name}</span>
					{/each}
				</p>
				{#if !allowedInMode(card, prefs.mode)}
					<p class="mt-3 rounded-sm border border-turbo/50 bg-turbo/10 px-3 py-2 text-sm">
						{ui.notInMode}
					</p>
				{/if}
			</header>

			<div class="flex rounded-sm bg-surface-2">
				<span class="w-1 shrink-0 rounded-l-sm {frameColor(card)}" aria-hidden="true"></span>
				<p class="p-5 font-serif text-base leading-relaxed whitespace-pre-line">
					{data.texts[prefs.lang]?.[card.i] ??
						(data.textsFailed.includes(prefs.lang) ? ui.textsError : '…')}
				</p>
			</div>

			{#if variants}
				{#if isOriginal}
					<section>
						<h2 class="mb-2 display text-lg font-semibold">{ui.altArts}</h2>
						{@render versionChips(variants.alternates)}
					</section>
				{:else}
					<section>
						<h2 class="mb-2 display text-lg font-semibold">{ui.originalCard}</h2>
						{@render versionChips([variants.original])}
					</section>
					{#if otherAlternates.length}
						<section>
							<h2 class="mb-2 display text-lg font-semibold">{ui.otherAltArts}</h2>
							{@render versionChips(otherAlternates)}
						</section>
					{/if}
				{/if}
			{/if}

			{#if packsOnly.length || card.sd?.length}
				<section>
					<h2 class="mb-2 display text-lg font-semibold">{ui.whereToGet}</h2>
					<div class="flex flex-wrap gap-1.5">
						{#each packsOnly as pack (pack)}
							<a class="chip" href="#/?pk={pack}">{packName(pack)}</a>
						{/each}
						{#each card.sd ?? [] as [pack, , copies] (pack)}
							<a class="chip" href="#/?pk={pack}">{packName(pack)} ×{copies}</a>
						{/each}
					</div>
				</section>
			{/if}

			{#if banlists.length}
				<section>
					<h2 class="mb-2 display text-lg font-semibold">{ui.banlist}</h2>
					<ul class="flex flex-wrap gap-1.5 text-sm">
						{#each banlists as [date, status] (date)}
							<li class="rounded-sm border border-border px-2 py-1">
								<span class="text-muted">{date}</span>
								{ui.banStatus[status]}
							</li>
						{/each}
					</ul>
				</section>
			{/if}

			{#if related.length}
				<section>
					<h2 class="mb-2 display text-lg font-semibold">{ui.related}</h2>
					<div class="flex flex-wrap gap-1.5">
						{#each related as other (other.id)}
							<a class="chip" href="#/card/{other.id}">{nameOf(other)}</a>
						{/each}
					</div>
				</section>
			{/if}
		</section>
	</article>
{/if}
