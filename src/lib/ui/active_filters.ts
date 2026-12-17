import type { Catalogs, Lang, Pack } from '#lib/data/types.ts';
import type { Filter, Range } from '#lib/search/filters.ts';
import { localName } from './catalog.ts';
import { ATTRIBUTES, CARD_TYPES, ICONS, RARITIES, TRAIT_NAMES, UI, uiLang } from './strings.ts';

export interface ActiveFilter {
	id: string;
	label: string;
	remove: (filter: Filter) => Filter;
}

interface Names {
	catalogs: Catalogs | undefined;
	packs: readonly Pack[];
	lang: Lang;
}

type ListField =
	| 'types'
	| 'attributes'
	| 'races'
	| 'traits'
	| 'icons'
	| 'rarities'
	| 'effects'
	| 'archetypes'
	| 'characteristics'
	| 'packs';

function without<Field extends ListField>(
	filter: Filter,
	field: Field,
	value: Filter[Field][number]
): Filter {
	const remaining = (filter[field] as Filter[Field][number][]).filter((other) => other !== value);
	return { ...filter, [field]: remaining };
}

function rangeLabel(name: string, [min, max]: Range): string {
	if (min !== null && min === max) return `${name} ${min}`;
	if (min !== null && max !== null) return `${name} ${min}–${max}`;
	if (min !== null) return `${name} ≥ ${min}`;
	return `${name} ≤ ${max ?? ''}`;
}

/** One entry per active filter value, in the order of the filter panel. */
export function activeFilters(filter: Filter, { catalogs, packs, lang }: Names): ActiveFilter[] {
	const uiLanguage = uiLang(lang);
	const ui = UI[uiLanguage];
	const entries: ActiveFilter[] = [];

	function addList<Field extends ListField>(
		field: Field,
		nameOf: (value: Filter[Field][number]) => string
	) {
		for (const value of filter[field] as Filter[Field][number][]) {
			entries.push({
				id: `${field}:${value}`,
				label: nameOf(value),
				remove: (current) => without(current, field, value)
			});
		}
	}

	addList('types', (value) => CARD_TYPES[uiLanguage][value]);
	addList('attributes', (value) => ATTRIBUTES[uiLanguage][value]);
	addList('traits', (value) => TRAIT_NAMES[uiLanguage][value]);
	addList('icons', (value) => ICONS[uiLanguage][value]);
	addList('rarities', (value) => RARITIES[uiLanguage][value]);
	addList('races', (value) => localName(catalogs?.races[value], lang) ?? value);
	addList(
		'effects',
		(value) =>
			localName(catalogs?.search_genre_bits[String(value)] ?? undefined, lang) ?? `#${value}`
	);
	addList(
		'archetypes',
		(value) => localName(catalogs?.archetypes[String(value)], lang) ?? `#${value}`
	);
	addList(
		'characteristics',
		(value) => localName(catalogs?.characteristics[String(value)] ?? undefined, lang) ?? `#${value}`
	);
	addList(
		'packs',
		(value) => localName(packs.find((pack) => pack.pack === value)?.name, lang) ?? `#${value}`
	);

	const ranges = [
		{ field: 'level', name: ui.level },
		{ field: 'atk', name: ui.atk },
		{ field: 'def', name: ui.def }
	] as const;
	for (const { field, name } of ranges) {
		const [min, max] = filter[field];
		if (min === null && max === null) continue;
		entries.push({
			id: field,
			label: rangeLabel(name, filter[field]),
			remove: (current) => ({ ...current, [field]: [null, null] })
		});
	}
	return entries;
}
