<script lang="ts">
	import { Tooltip } from 'bits-ui';
	import { staticUrl } from '#lib/data/static.ts';

	let {
		name,
		icon,
		pressed,
		onclick,
		labeled = false
	}: {
		name: string;
		icon: string | null;
		pressed: boolean;
		onclick: () => void;
		labeled?: boolean;
	} = $props();

	const LONG_PRESS_MS = 400;
	const TOUCH_TOOLTIP_MS = 2000;

	const triggerId = $props.id();
	let open = $state(false);
	let activeTriggerId = $state<string | null>(null);
	let pressTimer: ReturnType<typeof setTimeout> | undefined;
	let closeTimer: ReturnType<typeof setTimeout> | undefined;
	let longPressed = false;
	let pointerType = '';

	$effect(() => () => {
		clearTimeout(pressTimer);
		clearTimeout(closeTimer);
	});

	// Bits UI never opens tooltips for touch pointers, so a long press does it.
	function onpointerdown(event: PointerEvent) {
		pointerType = event.pointerType;
		if (event.pointerType !== 'touch') return;
		longPressed = false;
		clearTimeout(pressTimer);
		pressTimer = setTimeout(() => {
			longPressed = true;
			activeTriggerId = triggerId;
			open = true;
			clearTimeout(closeTimer);
			closeTimer = setTimeout(() => (open = false), TOUCH_TOOLTIP_MS);
		}, LONG_PRESS_MS);
	}
	function cancelPress() {
		clearTimeout(pressTimer);
	}
	function handleClick() {
		if (longPressed) {
			longPressed = false;
			return;
		}
		onclick();
	}
</script>

<Tooltip.Root disableCloseOnTriggerClick bind:open bind:triggerId={activeTriggerId}>
	<Tooltip.Trigger
		id={triggerId}
		type="button"
		class="icon-button select-none [-webkit-touch-callout:none] {labeled && icon
			? 'h-auto w-[4.5rem] flex-col gap-0.5 py-1'
			: ''}"
		aria-label={name}
		aria-pressed={pressed}
		{onpointerdown}
		onpointerup={cancelPress}
		onpointercancel={cancelPress}
		onpointerleave={cancelPress}
		oncontextmenu={(event) => {
			// The long press of a finger would open the browser menu; the mouse keeps its own.
			if (pointerType === 'touch') event.preventDefault();
		}}
		onclick={handleClick}
	>
		{#if icon}
			<img src={staticUrl(`icons/${icon}.svg`)} alt="" width="32" height="32" class="pixelated" />
			{#if labeled}
				<span
					class="line-clamp-2 w-full px-0.5 text-center text-[10px] leading-tight"
					aria-hidden="true"
				>
					{name}
				</span>
			{/if}
		{:else}
			<span class="px-2 text-xs">{name}</span>
		{/if}
	</Tooltip.Trigger>
	<Tooltip.Portal>
		<Tooltip.Content
			sideOffset={6}
			class="z-50 rounded-sm border border-border bg-surface-2 px-2 py-1 text-xs text-text shadow-lg"
		>
			{name}
		</Tooltip.Content>
	</Tooltip.Portal>
</Tooltip.Root>
