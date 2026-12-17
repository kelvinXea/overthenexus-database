<script lang="ts">
	import { Select } from 'bits-ui';

	let {
		label,
		options,
		value,
		onchange
	}: {
		label: string;
		options: { value: string; name: string }[];
		value: string;
		onchange: (value: string) => void;
	} = $props();

	const current = $derived(options.find((option) => option.value === value)?.name ?? '');
</script>

<Select.Root
	type="single"
	{value}
	onValueChange={onchange}
	items={options.map((option) => ({ value: option.value, label: option.name }))}
>
	<Select.Trigger class="relative field w-full pr-9 text-left" aria-label={label}>
		{current}
		<span
			class="absolute inset-y-0 right-0 flex w-9 items-center justify-center text-xs text-muted"
		>
			▾
		</span>
	</Select.Trigger>
	<Select.Portal>
		<Select.Content sideOffset={4} class="menu w-(--bits-select-anchor-width)">
			<Select.Viewport>
				{#each options as option (option.value)}
					<Select.Item value={option.value} label={option.name} class="menu-item">
						{#snippet children({ selected })}
							{option.name}
							{#if selected}<span aria-hidden="true">✓</span>{/if}
						{/snippet}
					</Select.Item>
				{/each}
			</Select.Viewport>
		</Select.Content>
	</Select.Portal>
</Select.Root>
