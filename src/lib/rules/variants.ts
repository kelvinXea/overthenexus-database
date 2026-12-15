import type { RawCard } from '#lib/data/types.ts';

/**
 * The game's own alternate-artwork entries (Blue-Eyes, Dark Magician, the Egyptian Gods…) sit in ids
 * 3801–3859; the original cards keep their usual Konami ids [I]. Checked against the data: in every
 * same-name group with an obtainable card, that card is the original (see game_data.test.ts).
 */
const isGameAltArtId = (id: number) => id >= 3801 && id <= 3859;

export interface ArtVariants<CardT> {
	original: CardT;
	/** Every other version, by id. */
	alternates: CardT[];
}

/** The original and alternate artworks of a card; null when it has no other version. */
export function artVariants<CardT extends Pick<RawCard, 'id' | 'sn'>>(
	card: CardT,
	byId: Map<number, CardT>
): ArtVariants<CardT> | null {
	if (!card.sn?.length) return null;
	const group = [card, ...card.sn.map((id) => byId.get(id)).filter((other) => other !== undefined)];
	group.sort((first, second) => first.id - second.id);
	const original = group.find((other) => !isGameAltArtId(other.id)) ?? card;
	return { original, alternates: group.filter((other) => other !== original) };
}
