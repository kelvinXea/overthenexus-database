import type { Card, Pack } from '#lib/data/types.ts';

/** Packs the player never has to mark: the starting ones and the derived ones. */
export function automaticPacks(packs: readonly Pack[], marked: ReadonlySet<number>): Set<number> {
	const automatic = new Set<number>();
	const owned = (pack: Pack) => automatic.has(pack.pack) || marked.has(pack.pack);
	for (const pack of packs) if (pack.unlock?.type === 'start') automatic.add(pack.pack);
	const worldChampionship = packs.filter((pack) => pack.unlock?.type === 'cpu_available');
	const storyEnds = packs.filter(
		(pack) => pack.unlock?.type === 'story' && pack.unlock.chapter === 'final'
	);
	// World Championship 11 asks for the other ten and the end of the story; the pack is automatic
	// once both hold. Other unlocks (e.g. the 95 % of pack 60) depend on opening packs, not on unlocking them.
	if (worldChampionship.every(owned) && storyEnds.some(owned))
		for (const pack of packs) if (pack.unlock?.type === 'all_wce') automatic.add(pack.pack);
	return automatic;
}

/**
 * True when the card only comes from unlockable packs and none is owned. Cards found only in
 * structure decks or nowhere are never unavailable: the packs page does not say how to get them.
 */
export function isUnavailable(
	card: Card,
	owned: ReadonlySet<number>,
	unlockable: ReadonlySet<number>
): boolean {
	const packs = card.pk?.filter((pack) => unlockable.has(pack)) ?? [];
	return packs.length > 0 && !packs.some((pack) => owned.has(pack));
}

/** Filter groups of the packs page. */
export const UNLOCK_GROUPS = [
	'start',
	'story',
	'duels',
	'rivals',
	'event',
	'cpu',
	'special'
] as const;
export type UnlockGroup = (typeof UNLOCK_GROUPS)[number];

export function unlockGroup(type: NonNullable<Pack['unlock']>['type']): UnlockGroup {
	switch (type) {
		case 'start':
			return 'start';
		case 'story':
			return 'story';
		case 'single_duels':
			return 'duels';
		case 'defeat':
		case 'duel_everyone':
			return 'rivals';
		case 'event':
			return 'event';
		case 'cpu_available':
			return 'cpu';
		case 'all_wce':
		case 'all_packs':
			return 'special';
	}
}
