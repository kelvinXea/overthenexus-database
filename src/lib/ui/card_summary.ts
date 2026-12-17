import type { Card } from '#lib/data/types.ts';
import { monsterClass } from './frame.ts';
import { ATTRIBUTES, CARD_TYPES, ICONS, type UiLang } from './strings.ts';

/** Second line of a card row: «Light · Dragon · Normal» or «Spell · Quick-Play». */
export function cardSummary(card: Card, uiLanguage: UiLang, raceName: string): string {
	const parts =
		card.t === 'M'
			? [card.at ? ATTRIBUTES[uiLanguage][card.at] : '', raceName, monsterClass(card, uiLanguage)]
			: [CARD_TYPES[uiLanguage][card.t], card.ic ? ICONS[uiLanguage][card.ic] : ''];
	return parts.filter(Boolean).join(' · ');
}
