<script lang="ts">
	import { Dialog } from 'bits-ui';
	import { prefs } from '#lib/data/store.svelte.ts';
	import type { Card } from '#lib/data/types.ts';
	import { CARD_IMAGE_SIZE, cardImageUrl } from '#lib/ui/card_image.ts';
	import { UI, uiLang } from '#lib/ui/strings.ts';

	/** The full card image; opens a larger one on click. Shows a placeholder when the file is missing. */
	let { card, name }: { card: Card; name: string } = $props();

	const ui = $derived(UI[uiLang(prefs.lang)]);
	let failedUrl = $state('');
	const thumbUrl = $derived(cardImageUrl(card.id, prefs.lang, 'thumbs'));
	const missing = $derived(failedUrl === thumbUrl);
	let open = $state(false);
</script>

{#if missing}
	<div
		class="flex aspect-[223/326] items-center justify-center bg-surface-2 p-4 text-center text-xs text-muted"
	>
		{ui.noArt}
	</div>
{:else}
	<Dialog.Root bind:open>
		<Dialog.Trigger class="block w-full cursor-zoom-in" aria-label={ui.zoomCard}>
			<img
				src={thumbUrl}
				alt={name}
				width={CARD_IMAGE_SIZE.thumbs.width}
				height={CARD_IMAGE_SIZE.thumbs.height}
				loading="lazy"
				decoding="async"
				class="block h-auto w-full"
				onerror={() => (failedUrl = thumbUrl)}
			/>
		</Dialog.Trigger>
		<Dialog.Portal>
			<Dialog.Overlay class="fixed inset-0 z-40 bg-black/80" />
			<Dialog.Content
				class="fixed top-1/2 left-1/2 z-50 max-h-[95dvh] w-[min(95vw,29rem)] -translate-x-1/2 -translate-y-1/2 outline-none"
			>
				<Dialog.Title class="sr-only">{name}</Dialog.Title>
				<Dialog.Description class="sr-only">{ui.zoomCard}</Dialog.Description>
				<Dialog.Close class="block w-full cursor-zoom-out" aria-label={ui.close}>
					<img
						src={cardImageUrl(card.id, prefs.lang, 'cards')}
						alt={name}
						width={CARD_IMAGE_SIZE.cards.width}
						height={CARD_IMAGE_SIZE.cards.height}
						class="mx-auto block h-auto max-h-[95dvh] w-auto max-w-full"
					/>
				</Dialog.Close>
			</Dialog.Content>
		</Dialog.Portal>
	</Dialog.Root>
{/if}
