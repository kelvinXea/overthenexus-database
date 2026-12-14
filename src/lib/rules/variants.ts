import type { RawCard } from '#lib/data/types.ts';

/**
 * The game's own alternate-artwork entries (Blue-Eyes, Dark Magician, the Egyptian Gods…) sit in ids
 * 3801–3859; the original cards keep their usual Konami ids [I]. Checked against the data: in every
 * same-name group with an obtainable card, that card is the original (see game_data.test.ts).
 */
const isGameAltArtId = (id: number) => id >= 3801 && id <= 3859;

export interface ArtVariants<C> {
	original: C;
	/** Every other version, by id. */
	alternates: C[];
}

/** The original and alternate artworks of a card; null when it has no other version. */
export function artVariants<C extends Pick<RawCard, 'id' | 'sn'>>(
	card: C,
	byId: Map<number, C>
): ArtVariants<C> | null {
	if (!card.sn?.length) return null;
	const group = [card, ...card.sn.map((id) => byId.get(id)).filter((c) => c !== undefined)];
	group.sort((a, b) => a.id - b.id);
	const original = group.find((c) => !isGameAltArtId(c.id)) ?? group[0];
	return { original, alternates: group.filter((c) => c !== original) };
}
