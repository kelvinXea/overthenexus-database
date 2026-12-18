import type { Card } from '#lib/data/types.ts';

const HOLD_DELAY_MS = 500;
/** Finger travel that turns a press into a scroll. */
const MOVE_TOLERANCE_PX = 10;

export interface PreviewState {
	card: Card;
	anchor: DOMRect;
	touch: boolean;
}

/** The preview on screen; `CardPreviewHost` renders it. */
export const cardPreview = $state<{ current: PreviewState | null }>({ current: null });

export function hideCardPreview() {
	cardPreview.current = null;
}

/**
 * Shows the card preview after resting the mouse on the node, or holding a finger on it, for
 * 0.5 s. A touch hold also swallows the click and the context menu that follow it.
 */
export function previewOnHold(node: HTMLElement, initialCard: Card) {
	let card = initialCard;
	let timer: ReturnType<typeof setTimeout> | undefined;
	let origin: { x: number; y: number } | null = null;
	let lastPointerIsMouse = true;
	let swallowClick = false;

	function cancel() {
		clearTimeout(timer);
		origin = null;
	}

	function schedule(touch: boolean) {
		cancel();
		timer = setTimeout(() => {
			cardPreview.current = { card, anchor: node.getBoundingClientRect(), touch };
			swallowClick = touch;
		}, HOLD_DELAY_MS);
	}

	function hide() {
		cancel();
		hideCardPreview();
	}

	const listeners: [string, (event: never) => void, boolean?][] = [
		[
			'pointerenter',
			(event: PointerEvent) => {
				if (event.pointerType === 'mouse') schedule(false);
			}
		],
		[
			'pointerleave',
			(event: PointerEvent) => {
				if (event.pointerType === 'mouse') hide();
			}
		],
		[
			'pointerdown',
			(event: PointerEvent) => {
				lastPointerIsMouse = event.pointerType === 'mouse';
				swallowClick = false;
				if (lastPointerIsMouse) {
					hide();
					return;
				}
				origin = { x: event.clientX, y: event.clientY };
				schedule(true);
			}
		],
		[
			'pointermove',
			(event: PointerEvent) => {
				if (
					origin &&
					Math.hypot(event.clientX - origin.x, event.clientY - origin.y) > MOVE_TOLERANCE_PX
				)
					cancel();
			}
		],
		['pointerup', cancel],
		['pointercancel', cancel],
		['dragstart', hide],
		[
			'contextmenu',
			(event: Event) => {
				// Capture phase: runs before the component's own handlers (e.g. remove on right-click).
				if (!lastPointerIsMouse) {
					event.preventDefault();
					event.stopPropagation();
				}
			},
			true
		],
		[
			'click',
			(event: Event) => {
				if (!swallowClick) return;
				swallowClick = false;
				event.preventDefault();
				event.stopPropagation();
			},
			true
		]
	];
	for (const [type, listener, capture] of listeners)
		node.addEventListener(type, listener as EventListener, capture);

	return {
		update(nextCard: Card) {
			card = nextCard;
		},
		destroy() {
			hide();
			for (const [type, listener, capture] of listeners)
				node.removeEventListener(type, listener as EventListener, capture);
		}
	};
}
