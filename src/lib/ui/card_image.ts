import { staticUrl } from '#lib/data/static.ts';
import type { Lang } from '#lib/data/types.ts';
import { uiLang } from './strings.ts';

/** list: search rows; thumbs: card page; cards: zoom. */
export type CardImageKind = 'list' | 'thumbs' | 'cards';

export const CARD_IMAGE_SIZE = {
	list: { width: 82, height: 120 },
	thumbs: { width: 223, height: 326 },
	cards: { width: 465, height: 677 }
} as const;

/** Spanish for the Spanish interface, English for the rest. The list image is English only: at 60 px the text is unreadable. */
export function cardImageUrl(cardId: number, lang: Lang, kind: CardImageKind): string {
	const imageLang = kind === 'list' ? 'en' : uiLang(lang);
	return staticUrl(`${kind}/${imageLang}/${cardId}.webp`);
}
