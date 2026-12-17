<script lang="ts">
	import { Combobox } from 'bits-ui';
	import { tick } from 'svelte';
	import { prefs } from '#lib/data/store.svelte.ts';
	import { normalize } from '#lib/search/normalize.ts';
	import { UI, uiLang } from '#lib/ui/strings.ts';

	interface NumericOption {
		key: number;
		name: string;
	}

	let {
		label,
		options,
		selected = $bindable()
	}: { label: string; options: NumericOption[]; selected: number[] } = $props();

	const ui = $derived(UI[uiLang(prefs.lang)]);
	let search = $state('');
	let open = $state(false);
	let input = $state<HTMLInputElement | null>(null);
	const normalizedOptions = $derived(
		options.map((option) => ({ ...option, text: ' ' + normalize(option.name) }))
	);
	const shown = $derived.by(() => {
		const words = normalize(search).split(' ').filter(Boolean);
		return normalizedOptions.filter((option) =>
			words.every((word) => option.text.includes(' ' + word))
		);
	});
</script>

<Combobox.Root
	type="multiple"
	bind:open
	inputValue={search}
	value={selected.map(String)}
	onValueChange={(values) => {
		selected = values.map(Number);
		search = '';
		// Bits fills the input with the picked label; the next search starts empty.
		void tick().then(() => {
			if (input) input.value = '';
		});
	}}
	onOpenChangeComplete={(isOpen) => {
		if (!isOpen) search = '';
	}}
>
	<div class="relative">
		<Combobox.Input
			bind:ref={input}
			class="field w-full pr-9"
			placeholder="—"
			aria-label={label}
			autocomplete="off"
			spellcheck="false"
			oninput={(event) => (search = event.currentTarget.value)}
			onclick={() => (open = true)}
		/>
		<Combobox.Trigger
			class="absolute inset-y-0 right-0 flex w-9 items-center justify-center text-xs text-muted"
			aria-label={label}
			tabindex={-1}
		>
			▾
		</Combobox.Trigger>
	</div>
	<Combobox.Portal>
		<Combobox.Content sideOffset={4} class="menu w-(--bits-combobox-anchor-width)">
			{#each shown as option (option.key)}
				<Combobox.Item value={String(option.key)} label={option.name} class="menu-item">
					{#snippet children({ selected: isSelected })}
						{option.name}
						{#if isSelected}<span aria-hidden="true">✓</span>{/if}
					{/snippet}
				</Combobox.Item>
			{:else}
				<p class="px-3 py-2 text-sm text-muted">{ui.noOptions}</p>
			{/each}
		</Combobox.Content>
	</Combobox.Portal>
</Combobox.Root>
