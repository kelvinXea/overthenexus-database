import { describe, expect, it } from 'vitest';
import { emptyFilter } from './filters.ts';
import { filterToParams, paramsToFilter } from './url.ts';

describe('address filter', () => {
	it('round-trips a filter', () => {
		const filter = {
			...emptyFilter(),
			q: 'dragon',
			attributes: ['DARK' as const],
			icons: ['Field' as const],
			rarities: ['Rare' as const],
			level: [4, 4] as [number, number],
			sort: 'atk' as const
		};
		expect(paramsToFilter(filterToParams(filter))).toEqual(filter);
	});

	it('drops values that are not in the game', () => {
		const filter = paramsToFilter(
			new URLSearchParams('t=M.X&at=DARK.PLASMA&ic=Field.Nope&rr=Rare.Mythic&o=nope')
		);
		expect(filter.types).toEqual(['M']);
		expect(filter.attributes).toEqual(['DARK']);
		expect(filter.icons).toEqual(['Field']);
		expect(filter.rarities).toEqual(['Rare']);
		expect(filter.sort).toBe('game');
	});
});
