import { asset } from '$app/paths';

/**
 * URL of a file in static/. The game data is generated locally and is not in the repo, so asset()'s
 * list of known paths does not include it.
 */
export function staticUrl(path: string): string {
	return asset(path as Parameters<typeof asset>[0]);
}
