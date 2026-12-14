/**
 * Comparable text: NFKC (Japanese full-width letters and digits become ASCII), lower case, no accents
 * or diaereses. Quotes and punctuation become spaces.
 */
export function normalize(s: string | null | undefined): string {
	return (s ?? '')
		.normalize('NFKC')
		.toLowerCase()
		.normalize('NFD')
		.replace(/[̀-ͯ]/g, '')
		.replace(/[«»"“”„'‘’`´()[\]{}.,;:!¡?¿●・、。「」『』]/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
}

/** Splits the query into words, keeping "quoted phrases" together. */
export function queryWords(q: string): string[] {
	const out: string[] = [];
	const re = /"([^"]+)"|(\S+)/g;
	let m: RegExpExecArray | null;
	while ((m = re.exec(q)) !== null) {
		const w = normalize(m[1] ?? m[2]);
		if (w) out.push(w);
	}
	return out;
}
