import type { Attribute, CardType, Icon, Lang, Rarity } from '#lib/data/types.ts';
import type { Rejection } from '#lib/rules/deck.ts';
import type { Sort, Trait } from '#lib/search/filters.ts';

/** Interface language: Spanish when cards are shown in Spanish, English otherwise [D]. */
export type UiLang = 'es' | 'en';
export const uiLang = (lang: Lang): UiLang => (lang === 'es' ? 'es' : 'en');

const ES = {
	title: 'Base de datos de Over the Nexus',
	shortTitle: 'OtN',
	description:
		"Buscador de las 4 305 cartas de Yu-Gi-Oh! 5D's World Championship 2011: Over the Nexus.",
	searchLabel: 'Buscador',
	modeNormal: 'Duelo normal',
	modeTurbo: 'Duelo Turbo',
	modeLabel: 'Modo de duelo',
	modeNormalShort: 'Normal',
	modeTurboShort: 'Turbo',
	modeHelpNormal: 'Como el editor de deck normal del juego: sin Magias de Velocidad.',
	modeHelpTurbo:
		'Como el editor del deck Turbo: de las mágicas solo salen las Magias de Velocidad.',
	cardLang: 'Idioma de las cartas',
	search: 'Nombre o texto (cualquier idioma): «robar», "draw", dragón…',
	filters: 'Filtros',
	clear: 'Limpiar',
	clearSearch: 'Borrar búsqueda',
	close: 'Cerrar',
	removeFilter: (name: string) => `Quitar ${name}`,
	textsError: 'No se pudieron cargar los textos de las cartas.',
	results: (count: number) => (count === 1 ? '1 carta' : `${count.toLocaleString('es')} cartas`),
	showResults: (count: number) => `Ver ${count.toLocaleString('es')} cartas`,
	cardType: 'Tipo de carta',
	attribute: 'Atributo',
	race: 'Tipo de monstruo',
	monsterClass: 'Clase de monstruo',
	icon: 'Clase de mágica/trampa',
	rarity: 'Rareza',
	level: 'Nivel/Rango',
	atk: 'ATK',
	def: 'DEF',
	min: 'mín.',
	max: 'máx.',
	effects: 'Efectos',
	archetypes: 'Arquetipo',
	characteristics: 'Características',
	packs: 'Pack o baraja',
	sort: 'Orden',
	loading: 'Cargando cartas…',
	loadingTexts: 'Cargando textos para buscar…',
	error: 'No se pudieron cargar los datos.',
	noResults: 'Ninguna carta cumple todo eso.',
	noOptions: 'Nada coincide.',
	clearFilters: 'Quitar filtros',
	dimNote: 'Atenuadas: cartas de packs que no has desbloqueado.',
	managePacks: 'Gestionar packs',
	packLocked: 'Pack no desbloqueado',
	back: 'Volver',
	pageNotFound: 'Esta página no existe.',
	cardNotFound: 'Esta carta no existe.',
	toSearch: 'Ir al buscador',
	password: 'Contraseña',
	dpPrice: 'Precio (DP)',
	score: 'Nota del análisis de deck',
	whereToGet: 'Dónde sale',
	banlist: 'Lista de prohibidas y limitadas',
	related: 'Cartas relacionadas',
	originalCard: 'Carta original',
	altArts: 'Artes alternativos',
	otherAltArts: 'Otros artes alternativos',
	notInMode: 'Esta carta no se puede usar en el modo actual.',
	noArt: 'Sin ilustración disponible.',
	zoomCard: 'Ampliar carta',
	viewCard: 'Ver ficha',
	navCards: 'Cartas',
	navPacks: 'Packs',
	dimLocked: 'Resaltar mis cartas',
	dimLockedHelp: 'Atenúa las cartas cuyos packs no has desbloqueado.',
	packsTitle: 'Packs',
	unlocked: 'Desbloqueados',
	hideOwned: 'Ocultar los que tengo',
	searchPacks: 'Buscar pack',
	allGroups: 'Todos',
	haveIt: 'Tengo',
	automatic: 'Se marca solo',
	showMore: 'Ver más',
	showLess: 'Ver menos',
	noPacks: 'Ningún pack coincide.',
	unlockGroups: {
		start: 'Inicio',
		story: 'Historia',
		duels: 'Duelos',
		rivals: 'Rivales',
		event: 'Evento',
		cpu: 'Duelo CPU',
		special: 'Especial'
	},
	banStatus: ['Prohibida', 'Limitada', 'Semilimitada'],
	navDeck: 'Mazo',
	saveDeck: 'Guardar',
	newDeck: 'Nuevo',
	savedDecks: 'Mis mazos',
	deckSaved: 'Mazo guardado.',
	unsavedChanges: 'Cambios sin guardar',
	unsavedLost: 'Los cambios sin guardar se perderán al abrir otro mazo.',
	noSavedDecks: 'Todavía no has guardado ningún mazo.',
	incompleteDeck: 'Mazo incompleto',
	deleteDeck: (name: string) => `Borrar ${name}`,
	confirmDelete: 'Confirmar',
	discard: 'Descartar',
	cancel: 'Cancelar',
	deckTitle: 'Constructor de mazos',
	deckName: 'Nombre del mazo',
	deckNameDefault: 'Mazo nuevo',
	mainDeck: 'Main Deck',
	extraDeck: 'Extra Deck',
	mainHint: 'Monstruos, magias y trampas',
	extraHint: 'Solo Fusión y Sincronía',
	emptyZone: 'Arrastra cartas aquí o haz doble clic en ellas en el buscador.',
	deckHelp:
		'Arrastra una carta a su fila o haz doble clic en ella. En el mazo, doble clic o clic derecho quita una copia.',
	sortDeck: 'Ordenar',
	clearDeck: 'Vaciar',
	noBanlist: 'Ninguna',
	addCard: (name: string) => `Añadir ${name}`,
	removeCard: (name: string) => `Quitar ${name}`,
	missingToMinimum: (count: number) => `faltan ${count}`,
	deckPruned: (count: number) =>
		count === 1
			? 'Se quitó 1 carta que el modo o la lista ya no permiten.'
			: `Se quitaron ${count} cartas que el modo o la lista ya no permiten.`,
	rejection: (reason: Rejection, name: string, limit: number) => {
		switch (reason) {
			case 'token':
				return `${name} es una ficha.`;
			case 'mode':
				return `${name}: no se puede usar en el modo actual.`;
			case 'extra_only':
				return 'Solo las cartas de Fusión y Sincronía van al Extra Deck.';
			case 'main_only':
				return 'Las cartas de Fusión y Sincronía van al Extra Deck.';
			case 'forbidden':
				return `${name} está prohibida.`;
			case 'copies':
				return limit < 3
					? `La lista solo permite ${limit} ${limit === 1 ? 'copia' : 'copias'} de ${name}.`
					: `Ya tienes 3 copias de ${name}.`;
			case 'full':
				return 'Esa fila está llena.';
		}
	},
	notice:
		'Yu-Gi-Oh! es una marca de Konami y de Kazuki Takahashi/Studio Dice. Las ilustraciones, los nombres y textos de las cartas y los datos del juego son © Konami. Ilustraciones de YGOPRODeck; portadas de los packs sacadas del juego. Web de fans sin ánimo de lucro, sin relación con Konami.'
};

type Dictionary = typeof ES;

const EN: Dictionary = {
	title: 'Over the Nexus Card Database',
	shortTitle: 'OtN',
	description: "Search the 4,305 cards of Yu-Gi-Oh! 5D's World Championship 2011: Over the Nexus.",
	searchLabel: 'Search',
	modeNormal: 'Normal Duel',
	modeTurbo: 'Turbo Duel',
	modeLabel: 'Duel mode',
	modeNormalShort: 'Normal',
	modeTurboShort: 'Turbo',
	modeHelpNormal: "Like the game's normal deck editor: no Speed Spells.",
	modeHelpTurbo: 'Like the Turbo deck editor: the only Spells listed are Speed Spells.',
	cardLang: 'Card language',
	search: 'Name or text (any language): "draw", robar, dragon…',
	filters: 'Filters',
	clear: 'Clear',
	clearSearch: 'Clear search',
	close: 'Close',
	removeFilter: (name: string) => `Remove ${name}`,
	textsError: 'Could not load the card texts.',
	results: (count: number) => (count === 1 ? '1 card' : `${count.toLocaleString('en')} cards`),
	showResults: (count: number) => `Show ${count.toLocaleString('en')} cards`,
	cardType: 'Card type',
	attribute: 'Attribute',
	race: 'Monster type',
	monsterClass: 'Monster class',
	icon: 'Spell/Trap class',
	rarity: 'Rarity',
	level: 'Level/Rank',
	atk: 'ATK',
	def: 'DEF',
	min: 'min',
	max: 'max',
	effects: 'Effects',
	archetypes: 'Archetype',
	characteristics: 'Characteristics',
	packs: 'Pack or deck',
	sort: 'Sort',
	loading: 'Loading cards…',
	loadingTexts: 'Loading card texts for search…',
	error: 'Could not load the data.',
	noResults: 'No card matches all of that.',
	noOptions: 'No matches.',
	clearFilters: 'Remove filters',
	dimNote: 'Dimmed: cards from packs you have not unlocked.',
	managePacks: 'Manage packs',
	packLocked: 'Pack not unlocked',
	back: 'Back',
	pageNotFound: 'This page does not exist.',
	cardNotFound: 'This card does not exist.',
	toSearch: 'Go to search',
	password: 'Password',
	dpPrice: 'Price (DP)',
	score: 'Deck analysis score',
	whereToGet: 'Where to get it',
	banlist: 'Forbidden & Limited lists',
	related: 'Related cards',
	originalCard: 'Original card',
	altArts: 'Alternate artworks',
	otherAltArts: 'Other alternate artworks',
	notInMode: 'This card cannot be used in the current mode.',
	noArt: 'No artwork available.',
	zoomCard: 'Enlarge card',
	viewCard: 'Open card page',
	navCards: 'Cards',
	navPacks: 'Packs',
	dimLocked: 'Highlight my cards',
	dimLockedHelp: 'Greys out cards whose packs you have not unlocked.',
	packsTitle: 'Packs',
	unlocked: 'Unlocked',
	hideOwned: 'Hide the ones I have',
	searchPacks: 'Search packs',
	allGroups: 'All',
	haveIt: 'Have it',
	automatic: 'Ticked automatically',
	showMore: 'Show more',
	showLess: 'Show less',
	noPacks: 'No pack matches.',
	unlockGroups: {
		start: 'Start',
		story: 'Story',
		duels: 'Duels',
		rivals: 'Rivals',
		event: 'Event',
		cpu: 'CPU Duel',
		special: 'Special'
	},
	banStatus: ['Forbidden', 'Limited', 'Semi-Limited'],
	navDeck: 'Deck',
	saveDeck: 'Save',
	newDeck: 'New',
	savedDecks: 'My decks',
	deckSaved: 'Deck saved.',
	unsavedChanges: 'Unsaved changes',
	unsavedLost: 'Unsaved changes are lost when you open another deck.',
	noSavedDecks: 'You have not saved any deck yet.',
	incompleteDeck: 'Incomplete deck',
	deleteDeck: (name: string) => `Delete ${name}`,
	confirmDelete: 'Confirm',
	discard: 'Discard',
	cancel: 'Cancel',
	deckTitle: 'Deck builder',
	deckName: 'Deck name',
	deckNameDefault: 'New deck',
	mainDeck: 'Main Deck',
	extraDeck: 'Extra Deck',
	mainHint: 'Monsters, Spells and Traps',
	extraHint: 'Fusion and Synchro only',
	emptyZone: 'Drag cards here or double-click them in the search.',
	deckHelp:
		'Drag a card to its row or double-click it. In the deck, double-click or right-click removes one copy.',
	sortDeck: 'Sort',
	clearDeck: 'Clear',
	noBanlist: 'None',
	addCard: (name: string) => `Add ${name}`,
	removeCard: (name: string) => `Remove ${name}`,
	missingToMinimum: (count: number) => `${count} short`,
	deckPruned: (count: number) =>
		count === 1
			? 'Removed 1 card the mode or list no longer allows.'
			: `Removed ${count} cards the mode or list no longer allows.`,
	rejection: (reason: Rejection, name: string, limit: number) => {
		switch (reason) {
			case 'token':
				return `${name} is a token.`;
			case 'mode':
				return `${name}: cannot be used in the current mode.`;
			case 'extra_only':
				return 'Only Fusion and Synchro cards go in the Extra Deck.';
			case 'main_only':
				return 'Fusion and Synchro cards go in the Extra Deck.';
			case 'forbidden':
				return `${name} is forbidden.`;
			case 'copies':
				return limit < 3
					? `The list allows only ${limit} ${limit === 1 ? 'copy' : 'copies'} of ${name}.`
					: `You already have 3 copies of ${name}.`;
			case 'full':
				return 'That row is full.';
		}
	},
	notice:
		'Yu-Gi-Oh! is a trademark of Konami and Kazuki Takahashi/Studio Dice. Card artwork, names, texts and game data are © Konami. Artwork from YGOPRODeck; pack covers taken from the game. Non-profit fan site, not affiliated with Konami.'
};

export const UI: Record<UiLang, Dictionary> = { es: ES, en: EN };

export const CARD_TYPES: Record<UiLang, Record<CardType, string>> = {
	es: { M: 'Monstruo', S: 'Mágica', T: 'Trampa' },
	en: { M: 'Monster', S: 'Spell', T: 'Trap' }
};

export const ATTRIBUTES: Record<UiLang, Record<Attribute, string>> = {
	es: {
		DARK: 'Oscuridad',
		LIGHT: 'Luz',
		EARTH: 'Tierra',
		WATER: 'Agua',
		FIRE: 'Fuego',
		WIND: 'Viento',
		DIVINE: 'Divinidad'
	},
	en: {
		DARK: 'Dark',
		LIGHT: 'Light',
		EARTH: 'Earth',
		WATER: 'Water',
		FIRE: 'Fire',
		WIND: 'Wind',
		DIVINE: 'Divine'
	}
};

export const ICONS: Record<UiLang, Record<Icon, string>> = {
	es: {
		Normal: 'Normal',
		Continuous: 'Continua',
		Equip: 'Equipo',
		'Quick-Play': 'Rápida',
		Counter: 'Contraefecto',
		Field: 'Campo',
		Ritual: 'Ritual'
	},
	en: {
		Normal: 'Normal',
		Continuous: 'Continuous',
		Equip: 'Equip',
		'Quick-Play': 'Quick-Play',
		Counter: 'Counter',
		Field: 'Field',
		Ritual: 'Ritual'
	}
};

export const RARITIES: Record<UiLang, Record<Rarity, string>> = {
	es: { Common: 'Común', Rare: 'Rara', 'Super Rare': 'Súper rara', 'Ultra Rare': 'Ultra rara' },
	en: { Common: 'Common', Rare: 'Rare', 'Super Rare': 'Super Rare', 'Ultra Rare': 'Ultra Rare' }
};

export const TRAIT_NAMES: Record<UiLang, Record<Trait, string>> = {
	es: {
		normal: 'Normal',
		effect: 'Efecto',
		tuner: 'Cantante',
		synchro: 'Sincronía',
		fusion: 'Fusión',
		ritual: 'Ritual',
		toon: 'Toon',
		spirit: 'Spirit',
		union: 'Unión',
		gemini: 'Géminis',
		flip: 'Volteo',
		token: 'Ficha'
	},
	en: {
		normal: 'Normal',
		effect: 'Effect',
		tuner: 'Tuner',
		synchro: 'Synchro',
		fusion: 'Fusion',
		ritual: 'Ritual',
		toon: 'Toon',
		spirit: 'Spirit',
		union: 'Union',
		gemini: 'Gemini',
		flip: 'Flip',
		token: 'Token'
	}
};

export const SORT_NAMES: Record<UiLang, Record<Sort, string>> = {
	es: {
		game: 'Alfabético',
		id: 'Número de carta',
		atk: 'ATK',
		def: 'DEF',
		level: 'Nivel',
		score: 'Nota de análisis'
	},
	en: {
		game: 'Alphabetical',
		id: 'Card number',
		atk: 'ATK',
		def: 'DEF',
		level: 'Level',
		score: 'Analysis score'
	}
};

export const LANG_NAMES: Record<Lang, string> = {
	es: 'Español',
	en: 'English',
	fr: 'Français',
	de: 'Deutsch',
	it: 'Italiano',
	ja: '日本語',
	ko: '한국어'
};
