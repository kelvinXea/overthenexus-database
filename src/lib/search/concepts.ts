/**
 * Effect concepts: when a query word is one of a concept's keys, every form of it is searched in every
 * loaded language, so "robo", "robar" or "draw" find "Roba 1 carta" and "Draw 1 card". Patterns run on
 * normalized text (lower case, no accents). Forms taken from the game's es/en texts [D].
 */
export interface Concept {
	id: string;
	keys: string[];
	pattern: RegExp;
}

const concept = (id: string, keys: string[], parts: string[]): Concept => ({
	id,
	keys,
	pattern: new RegExp(parts.join('|'))
});

export const CONCEPTS: Concept[] = [
	concept(
		'draw',
		[
			'robo',
			'robar',
			'roba',
			'robas',
			'roban',
			'robe',
			'draw',
			'draws',
			'pioche',
			'piocher',
			'ziehen',
			'ziehe',
			'pescare',
			'pesca'
		],
		[
			'\\brob(o|a|as|an|ar|e|es|en|aste|ado|ada|ados|adas|ando|ara|aras)\\b',
			'\\bdraw(s|n|ing)?\\b',
			'\\bpioch\\w*',
			'\\bzieh\\w*',
			'\\bpesc(a|are|hi|ato|ata|ate)\\b',
			'ドロー',
			'드로우'
		]
	),
	concept(
		'destroy',
		[
			'destruir',
			'destruye',
			'destruccion',
			'destroy',
			'destroys',
			'destruction',
			'detruire',
			'zerstoren',
			'distruggere'
		],
		[
			'\\bdestru\\w*',
			'\\bdestr(oy|oys|oyed|oying|uction)\\b',
			'\\bdetrui\\w*',
			'\\bzerst\\w*',
			'\\bdistr(ugg|utt)\\w*',
			'破壊',
			'파괴'
		]
	),
	concept(
		'negate',
		['negar', 'niega', 'anular', 'anula', 'negate', 'negates', 'annuler', 'annullare'],
		[
			'\\b(nieg|neg)(a|as|an|ar|ue|ado|ada|ados|adas)\\b',
			'\\banul\\w*',
			'\\bnegat(e|es|ed|ing)\\b',
			'\\bannul\\w*',
			'\\bnegier\\w*',
			'無効',
			'무효'
		]
	),
	concept(
		'add',
		['anadir', 'anade', 'buscar', 'add', 'search', 'ajouter', 'aggiungi'],
		[
			'\\banad\\w*',
			'\\badd(s|ed)?\\b',
			'\\bsearch\\w*',
			'\\bajout\\w*',
			'\\bhinzu\\w*',
			'\\baggiung\\w*',
			'手札に加え',
			'패에 넣'
		]
	),
	concept(
		'discard',
		['descartar', 'descarta', 'descarte', 'discard', 'discards', 'defausser', 'scartare'],
		[
			'\\bdescart\\w*',
			'\\bdiscard\\w*',
			'\\bdefauss\\w*',
			'\\babwerf\\w*',
			'\\bscart\\w*',
			'捨て',
			'버리'
		]
	),
	concept(
		'special-summon',
		['especial', 'special'],
		[
			'invoca\\w*( de modo)? especial\\w*',
			'special summon\\w*',
			'invocation speciale',
			'spezialbeschwor\\w*',
			'evocazione speciale',
			'特殊召喚',
			'특수 소환'
		]
	),
	concept(
		'banish',
		['desterrar', 'destierra', 'retirar', 'banish', 'remove'],
		[
			'\\bretir\\w*[^.]{0,40}(del juego|de la partida)',
			'\\bremove\\w*[^.]{0,40}from play',
			'\\bbanish\\w*',
			'retir\\w*[^.]{0,40}du jeu',
			'aus dem spiel',
			'rimuov\\w*[^.]{0,40}dal gioco',
			'ゲームから除外',
			'게임에서 제외'
		]
	),
	concept(
		'damage',
		['dano', 'danos', 'damage', 'degats', 'schaden', 'danno'],
		[
			'\\bdan(o|os)\\b',
			'\\bdamage\\b',
			'\\bdegats?\\b',
			'\\bschaden\\w*',
			'\\bdann(o|i)\\b',
			'ダメージ',
			'데미지'
		]
	)
];

const BY_KEY = new Map<string, Concept>();
for (const entry of CONCEPTS) for (const key of entry.keys) BY_KEY.set(key, entry);

export function conceptOf(word: string): Concept | undefined {
	return BY_KEY.get(word);
}
