/**
 * Comparable text: NFKC (Japanese full-width letters and digits become ASCII), lower case, no accents
 * or diaereses. Quotes and punctuation become spaces.
 */
export function normalize(text: string | null | undefined): string {
	return (text ?? '')
		.normalize('NFKC')
		.toLowerCase()
		.normalize('NFD')
		.replace(/[̀-ͯ]/g, '')
		.replace(/[«»"“”„'‘’`´()[\]{}.,;:!¡?¿●・、。「」『』]/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
}

/** Splits the query into words, keeping "quoted phrases" together. */
export function queryWords(query: string): string[] {
	const out: string[] = [];
	const pattern = /"([^"]+)"|(\S+)/g;
	let match: RegExpExecArray | null;
	while ((match = pattern.exec(query)) !== null) {
		const word = normalize(match[1] ?? match[2]);
		if (word) out.push(word);
	}
	return out;
}
