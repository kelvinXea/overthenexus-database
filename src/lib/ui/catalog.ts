import type { CatalogEntry, Lang } from '#lib/data/types.ts';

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
		const name = entry?.[lang] ?? entry?.en;
		if (name) options.push({ key, name });
	}
	return alphabetical ? options.sort((a, b) => a.name.localeCompare(b.name, lang)) : options;
}
