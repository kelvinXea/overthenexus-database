import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ATTRIBUTES } from '#lib/ui/strings.ts';
import {
	CARD_TYPE_ICONS,
	EFFECT_ICONS,
	PROPERTY_ICONS,
	TRAIT_ICONS,
	attributeIcon,
	effectIcon,
	raceIcon
} from './icons.ts';

const ICON_DIR = 'static/icons';
const hasIcons = existsSync(ICON_DIR);

describe.skipIf(!hasIcons)('filter icons', () => {
	const paths = [
		...Object.values(CARD_TYPE_ICONS),
		...Object.values(TRAIT_ICONS).filter((path) => path !== null),
		...Object.values(PROPERTY_ICONS),
		...Object.keys(EFFECT_ICONS).map((bit) => effectIcon(Number(bit))),
		...Object.keys(ATTRIBUTES.en).map((attribute) =>
			attributeIcon(attribute as keyof typeof ATTRIBUTES.en)
		),
		raceIcon('Sea Serpent'),
		raceIcon('Divine-Beast')
	];

	it.each(paths)('%s exists', (path) => {
		expect(path).not.toBeNull();
		expect(existsSync(`${ICON_DIR}/${path}.svg`)).toBe(true);
	});
});
