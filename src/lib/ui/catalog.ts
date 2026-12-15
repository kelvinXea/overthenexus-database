import type { CatalogEntry, Lang } from '#lib/data/types.ts';

/** The text in the chosen language, or in English when the game has none (Korean lacks many). */
export function localName(entry: CatalogEntry | undefined, lang: Lang): string | undefined {
	return entry?.[lang] ?? entry?.en ?? undefined;
}

export interface Option {
	key: string;
	name: string;
}

/**
 * Filter options from a catalog, named in the chosen language (or English) and sorted alphabetically
 * unless the game's order is kept. Unnamed entries are internal marks of the game and are dropped [D].
 */
export function catalogOptions(
	catalog: Record<string, CatalogEntry> | undefined,
	lang: Lang,
	alphabetical = true
): Option[] {
	const options: Option[] = [];
	for (const [key, entry] of Object.entries(catalog ?? {})) {
		const name = localName(entry, lang);
		if (name) options.push({ key, name });
	}
	return alphabetical
		? options.sort((first, second) => first.name.localeCompare(second.name, lang))
		: options;
}
