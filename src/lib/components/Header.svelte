<script lang="ts">
	import { page } from '$app/state';
	import { staticUrl } from '#lib/data/static.ts';
	import { prefs } from '#lib/data/store.svelte.ts';
	import { LANGS } from '#lib/data/types.ts';
	import { LANG_NAMES, UI, uiLang } from '#lib/ui/strings.ts';
	import DimToggle from './DimToggle.svelte';
	import ModeSwitch from './ModeSwitch.svelte';

	const ui = $derived(UI[uiLang(prefs.lang)]);
	const onPacks = $derived(page.route.id === '/packs');
	const onDeck = $derived(page.route.id === '/deck-builder');
	const linkClass = (current: boolean) =>
		`rounded-sm px-1 py-1.5 text-sm transition-colors sm:display sm:px-3 sm:text-lg ${current ? 'bg-text text-background' : 'text-muted hover:text-text'}`;
</script>

<header
	class="sticky top-0 z-30 border-b border-border/70 bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75"
>
	<div class="mx-auto flex max-w-6xl items-center gap-1 px-2 py-2 sm:gap-4 sm:px-4">
		<a href="#/" class="-my-0.5 mr-auto inline-flex min-h-11 min-w-11 items-center gap-3 text-text">
			<img
				src={staticUrl('logo_h80.png')}
				srcset="{staticUrl('logo_h80.png')} 2x, {staticUrl('logo_h120.png')} 3x"
				width="67"
				height="40"
				alt={ui.shortTitle}
				class="h-9 w-auto sm:h-10"
			/>
			<span class="hidden truncate text-sm tracking-wide text-muted lg:inline">{ui.title}</span>
		</a>
		<nav class="flex shrink-0 gap-1 font-semibold">
			<a
				href="#/"
				aria-current={onPacks || onDeck ? undefined : 'page'}
				class="{linkClass(!onPacks && !onDeck)} max-sm:hidden"
			>
				{ui.navCards}
			</a>
			<a href="#/packs" aria-current={onPacks ? 'page' : undefined} class={linkClass(onPacks)}>
				{ui.navPacks}
			</a>
			<a href="#/deck-builder" aria-current={onDeck ? 'page' : undefined} class={linkClass(onDeck)}>
				{ui.navDeck}
			</a>
		</nav>
		<!-- Kept in the layout on the packs page so the header does not shift between routes. -->
		<div class="flex items-center gap-1 sm:gap-4 {onPacks ? 'invisible' : ''}" inert={onPacks}>
			<DimToggle /><ModeSwitch />
		</div>
		<!-- On phones the select is invisible over a short language code. -->
		<label
			class="relative shrink-0 rounded-sm text-sm has-[select:focus-visible]:outline-2 has-[select:focus-visible]:outline-offset-2 has-[select:focus-visible]:outline-signal sm:has-[select:focus-visible]:outline-0"
			title={ui.cardLang}
		>
			<span class="sr-only">{ui.cardLang}</span>
			<span
				class="flex field min-h-9 items-center gap-1 px-2 font-semibold uppercase sm:hidden"
				aria-hidden="true"
			>
				{prefs.lang}<span class="text-xs text-muted">▾</span>
			</span>
			<select
				class="absolute inset-0 field min-h-9 py-1 text-sm opacity-0 sm:static sm:opacity-100"
				bind:value={prefs.lang}
			>
				{#each LANGS as lang (lang)}
					<option value={lang}>{LANG_NAMES[lang]}</option>
				{/each}
			</select>
		</label>
	</div>
	<div
		class="ruler transition-colors {prefs.mode === 'turbo' ? 'text-turbo' : 'text-signal'}"
		aria-hidden="true"
	></div>
</header>
