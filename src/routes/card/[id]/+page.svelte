<script lang="ts">
	import { page } from '$app/state';
	import CardArt from '#lib/components/CardArt.svelte';
	import { data, prefs } from '#lib/data/store.svelte.ts';
	import { LANGS, type Card } from '#lib/data/types.ts';
	import { allowedInMode } from '#lib/rules/mode.ts';
	import { artVariants } from '#lib/rules/variants.ts';
	import { localName } from '#lib/ui/catalog.ts';
	import { frameColor } from '#lib/ui/frame.ts';
	import {
		ATTRIBUTES,
		CARD_TYPES,
		ICONS,
		LANG_NAMES,
		RARITIES,
		UI,
		uiLang
	} from '#lib/ui/strings.ts';

	const ul = $derived(uiLang(prefs.lang));
	const t = $derived(UI[ul]);
	const game = $derived(data.loaded);
	const card = $derived(game.byId.get(Number(page.params.id)));

	$effect(() => {
		void data.loadTexts(prefs.lang);
	});

	const nameOf = (c: Card) => game.names[prefs.lang][c.i];
	const packName = (n: number) =>
		localName(game.packs.find((p) => p.pack === n)?.name, prefs.lang) ?? `#${n}`;

	const banlists = $derived(
		card?.bl ? Object.entries(card.bl).sort(([a], [b]) => b.localeCompare(a)) : []
	);
	const related = $derived(
		(card?.rc ?? [])
			.filter((id) => id !== card?.id)
			.map((id) => game.byId.get(id))
			.filter((c) => c !== undefined)
	);
	const variants = $derived(card ? artVariants(card, game.byId) : null);
	const isOriginal = $derived(variants?.original === card);
	const otherAlternates = $derived(variants?.alternates.filter((c) => c !== card) ?? []);
	/** Packs that are also listed as structure decks are shown once, with their copies. */
	const packsOnly = $derived(
		(card?.pk ?? []).filter((p) => !card?.sd?.some(([deck]) => deck === p))
	);

	const details = $derived.by(() => {
		if (!card) return [];
		const rows: [string, string][] = [];
		rows.push([t.cardType, CARD_TYPES[ul][card.t] + (card.ic ? ` · ${ICONS[ul][card.ic]}` : '')]);
		if (card.at) rows.push([t.attribute, ATTRIBUTES[ul][card.at]]);
		if (card.ra)
			rows.push([t.race, localName(game.catalogs.races[card.ra], prefs.lang) ?? card.ra]);
		if (card.lv) rows.push([t.level, '★'.repeat(card.lv) + ` ${card.lv}`]);
		if (card.t === 'M')
			rows.push([`${t.atk} / ${t.def}`, `${card.atk ?? '?'} / ${card.def ?? '?'}`]);
		if (card.rr) rows.push([t.rarity, RARITIES[ul][card.rr]]);
		if (card.pw) rows.push([t.password, card.pw]);
		if (card.dp) rows.push([t.dpPrice, String(card.dp)]);
		if (card.sc !== undefined) rows.push([t.score, String(card.sc)]);
		return rows;
	});
</script>

<svelte:head>
	{#if card}<title>{nameOf(card)} · {t.shortTitle}</title>{/if}
</svelte:head>

{#snippet versionChips(cards: Card[])}
	<div class="flex flex-wrap gap-1.5">
		{#each cards as c (c.id)}
			<a class="chip pl-1" href="#/card/{c.id}">
				<CardArt card={c} class="size-7 rounded-full" />
				{nameOf(c)}
				<span class="text-xs text-muted">#{c.id}</span>
			</a>
		{/each}
	</div>
{/snippet}

<a
	href="#/"
	class="mb-4 inline-flex items-center gap-1 text-sm text-gold hover:underline"
	onclick={(e) => {
		if (history.length > 1) {
			e.preventDefault();
			history.back();
		}
	}}
>
	← {t.back}
</a>

{#if !card}
	<p class="py-16 text-center text-muted">404</p>
{:else}
	<article class="grid gap-6 md:grid-cols-[18rem_1fr]">
		<div class="space-y-2">
			<div class="relative overflow-hidden rounded-xl border border-border">
				<CardArt {card} size="l" class="w-full rounded-none" />
				<span class="absolute inset-x-0 bottom-0 h-1.5 {frameColor(card)}" aria-hidden="true"
				></span>
			</div>
			<p class="text-xs text-muted">
				{card.img ? (card.img[2] ? t.approxArt : '') : t.noArt}
			</p>
		</div>

		<div class="min-w-0 space-y-5">
			<header>
				<h1 class="text-2xl font-bold">{nameOf(card)}</h1>
				<p class="mt-1 text-sm text-muted">
					{LANGS.filter(
						(l) => l !== prefs.lang && game.names[l][card.i] !== game.names[prefs.lang][card.i]
					)
						.map((l) => game.names[l][card.i])
						.filter((n, k, all) => all.indexOf(n) === k)
						.join(' · ')}
				</p>
				{#if !allowedInMode(card, prefs.mode)}
					<p class="mt-3 rounded-lg border border-turbo/50 bg-turbo/10 px-3 py-2 text-sm">
						{t.notInMode}
					</p>
				{/if}
			</header>

			<dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
				{#each details as [k, v] (k)}
					<dt class="text-muted">{k}</dt>
					<dd>{v}</dd>
				{/each}
			</dl>

			<p class="rounded-lg border border-border bg-surface p-4 leading-relaxed whitespace-pre-line">
				{data.texts[prefs.lang]?.[card.i] ?? '…'}
			</p>

			{#if variants}
				{#if isOriginal}
					<section>
						<h2 class="mb-2 font-semibold">{t.altArts}</h2>
						{@render versionChips(variants.alternates)}
					</section>
				{:else}
					<section>
						<h2 class="mb-2 font-semibold">{t.originalCard}</h2>
						{@render versionChips([variants.original])}
					</section>
					{#if otherAlternates.length}
						<section>
							<h2 class="mb-2 font-semibold">{t.otherAltArts}</h2>
							{@render versionChips(otherAlternates)}
						</section>
					{/if}
				{/if}
			{/if}

			{#if packsOnly.length || card.sd?.length}
				<section>
					<h2 class="mb-2 font-semibold">{t.whereToGet}</h2>
					<div class="flex flex-wrap gap-1.5">
						{#each packsOnly as p (p)}
							<a class="chip" href="#/?pk={p}">{packName(p)}</a>
						{/each}
						{#each card.sd ?? [] as [p, , copies] (p)}
							<a class="chip" href="#/?pk={p}">{packName(p)} ×{copies}</a>
						{/each}
					</div>
				</section>
			{/if}

			{#if banlists.length}
				<section>
					<h2 class="mb-2 font-semibold">{t.banlist}</h2>
					<ul class="flex flex-wrap gap-1.5 text-sm">
						{#each banlists as [date, status] (date)}
							<li class="rounded-md border border-border px-2 py-1">
								<span class="text-muted">{date}</span>
								{t.banStatus[status]}
							</li>
						{/each}
					</ul>
				</section>
			{/if}

			{#if related.length}
				<section>
					<h2 class="mb-2 font-semibold">{t.related}</h2>
					<div class="flex flex-wrap gap-1.5">
						{#each related as c (c.id)}
							<a class="chip" href="#/card/{c.id}">{nameOf(c)}</a>
						{/each}
					</div>
				</section>
			{/if}

			<p class="text-xs text-muted">#{card.id} · {LANG_NAMES[prefs.lang]}</p>
		</div>
	</article>
{/if}
