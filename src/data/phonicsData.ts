export type LetterId = 'S' | 'L' | 'A' | 'E' | 'I' | 'O' | 'U';
export type ConsonantId = 'S' | 'L';
export type VowelId = 'A' | 'E' | 'I' | 'O' | 'U';

export interface LetterDef {
  id: LetterId;
  upper: string;
  lower: string;
  kind: 'consonante' | 'vocal';
  phonemeLabel: string;
  sustainedText: string;
  cueWord: string;
  cueHint: string;
  accentHex: string;
  bgClass: string;
  activeBgClass: string;
  textClass: string;
  borderClass: string;
  ringClass: string;
  lipClass: string;
  animationKind: 'snake' | 'moon' | 'bounce';
  imagePath?: string;
}

export interface SyllableDef {
  id: string;
  first: LetterId;
  second: LetterId;
  text: string;
  type: 'directa' | 'inversa';
  speechText: string;
  exampleWord: string;
  exampleSplit: [string, string];
  highlightPart: 'start' | 'end';
  guideLabel: string;
  iconKey:
    | 'sun'
    | 'wave'
    | 'bear'
    | 'wing'
    | 'island'
    | 'lilac'
    | 'salt'
    | 'moon'
    | 'star'
    | 'plane'
    | 'grapes'
    | 'house'
    | 'lemon'
    | 'bow'
    | 'lion'
    | 'olive'
    | 'seal'
    | 'plus'
    | 'spark'
    | 'stone';
}

export interface DecodableWord {
  id: string;
  word: string;
  letters: LetterId[];
  syllables: string[];
  clue: string;
  speechText: string;
  scene: 'coast' | 'meadow';
  iconKey: SyllableDef['iconKey'];
}

const ASSET_BASE = import.meta.env.BASE_URL;

export const STORYBOOK_IMAGES = {
  owl: `${ASSET_BASE}src/assets/images/mascot_owl_guide_1798724048533.jpg`,
  snake: `${ASSET_BASE}src/assets/images/letter_s_snake_1798724048417.jpg`,
  moon: `${ASSET_BASE}src/assets/images/letter_l_moon_1798724049472.jpg`,
  coast: `${ASSET_BASE}src/assets/images/word_sun_wave_1798724049666.jpg`,
  meadow: `${ASSET_BASE}src/assets/images/word_bear_wing_1798724051534.jpg`,
} as const;

export const LETTERS: Record<LetterId, LetterDef> = {
  S: {
    id: 'S',
    upper: 'S',
    lower: 's',
    kind: 'consonante',
    phonemeLabel: 'ssssss',
    sustainedText: 'ssssssssss',
    cueWord: 'Serpiente',
    cueHint: 'Sopla suave entre los dientes: ssssss',
    accentHex: '#1D4ED8',
    bgClass: 'bg-blue-50/70 hover:bg-blue-50',
    activeBgClass: 'bg-blue-600 text-white',
    textClass: 'text-blue-700',
    borderClass: 'border-blue-200',
    ringClass: 'ring-blue-500/35',
    lipClass: 'border-b-blue-300',
    animationKind: 'snake',
    imagePath: STORYBOOK_IMAGES.snake,
  },
  L: {
    id: 'L',
    upper: 'L',
    lower: 'l',
    kind: 'consonante',
    phonemeLabel: 'llllll',
    sustainedText: 'llllllllll',
    cueWord: 'Luna',
    cueHint: 'Sube la punta de la lengua arriba: llllll',
    accentHex: '#047857',
    bgClass: 'bg-emerald-50/70 hover:bg-emerald-50',
    activeBgClass: 'bg-emerald-600 text-white',
    textClass: 'text-emerald-700',
    borderClass: 'border-emerald-200',
    ringClass: 'ring-emerald-500/35',
    lipClass: 'border-b-emerald-300',
    animationKind: 'moon',
    imagePath: STORYBOOK_IMAGES.moon,
  },
  A: {
    id: 'A',
    upper: 'A',
    lower: 'a',
    kind: 'vocal',
    phonemeLabel: 'aaaaa',
    sustainedText: 'aaaaa',
    cueWord: 'Avión',
    cueHint: 'Abre grande la boca: aaaaa',
    accentHex: '#E11D48',
    bgClass: 'bg-rose-50/60 hover:bg-rose-50',
    activeBgClass: 'bg-rose-600 text-white',
    textClass: 'text-rose-700',
    borderClass: 'border-rose-200',
    ringClass: 'ring-rose-500/35',
    lipClass: 'border-b-rose-300',
    animationKind: 'bounce',
  },
  E: {
    id: 'E',
    upper: 'E',
    lower: 'e',
    kind: 'vocal',
    phonemeLabel: 'eeeee',
    sustainedText: 'eeeee',
    cueWord: 'Estrella',
    cueHint: 'Sonríe un poco al decir: eeeee',
    accentHex: '#B45309',
    bgClass: 'bg-amber-50/70 hover:bg-amber-50',
    activeBgClass: 'bg-amber-600 text-white',
    textClass: 'text-amber-700',
    borderClass: 'border-amber-200',
    ringClass: 'ring-amber-500/35',
    lipClass: 'border-b-amber-300',
    animationKind: 'bounce',
  },
  I: {
    id: 'I',
    upper: 'I',
    lower: 'i',
    kind: 'vocal',
    phonemeLabel: 'iiiii',
    sustainedText: 'iiiii',
    cueWord: 'Isla',
    cueHint: 'Sonríe bien abierto: iiiii',
    accentHex: '#6D28D9',
    bgClass: 'bg-violet-50/65 hover:bg-violet-50',
    activeBgClass: 'bg-violet-600 text-white',
    textClass: 'text-violet-700',
    borderClass: 'border-violet-200',
    ringClass: 'ring-violet-500/35',
    lipClass: 'border-b-violet-300',
    animationKind: 'bounce',
  },
  O: {
    id: 'O',
    upper: 'O',
    lower: 'o',
    kind: 'vocal',
    phonemeLabel: 'ooooo',
    sustainedText: 'ooooo',
    cueWord: 'Oso',
    cueHint: 'Haz un círculo con los labios: ooooo',
    accentHex: '#0F766E',
    bgClass: 'bg-teal-50/65 hover:bg-teal-50',
    activeBgClass: 'bg-teal-600 text-white',
    textClass: 'text-teal-700',
    borderClass: 'border-teal-200',
    ringClass: 'ring-teal-500/35',
    lipClass: 'border-b-teal-300',
    animationKind: 'bounce',
  },
  U: {
    id: 'U',
    upper: 'U',
    lower: 'u',
    kind: 'vocal',
    phonemeLabel: 'uuuuu',
    sustainedText: 'uuuuu',
    cueWord: 'Uvas',
    cueHint: 'Junta los labios en besito: uuuuu',
    accentHex: '#4338CA',
    bgClass: 'bg-indigo-50/65 hover:bg-indigo-50',
    activeBgClass: 'bg-indigo-600 text-white',
    textClass: 'text-indigo-700',
    borderClass: 'border-indigo-200',
    ringClass: 'ring-indigo-500/35',
    lipClass: 'border-b-indigo-300',
    animationKind: 'bounce',
  },
};

export const CONSONANT_IDS: ConsonantId[] = ['S', 'L'];
export const VOWEL_IDS: VowelId[] = ['A', 'E', 'I', 'O', 'U'];
export const ALL_LETTER_IDS: LetterId[] = ['S', 'L', 'A', 'E', 'I', 'O', 'U'];

export const SYLLABLES: SyllableDef[] = [
  // Directas con S
  {
    id: 'SA',
    first: 'S',
    second: 'A',
    text: 'SA',
    type: 'directa',
    speechText: 'sa',
    exampleWord: 'sala',
    exampleSplit: ['sa', 'la'],
    highlightPart: 'start',
    guideLabel: 'sssss + a → sa',
    iconKey: 'house',
  },
  {
    id: 'SE',
    first: 'S',
    second: 'E',
    text: 'SE',
    type: 'directa',
    speechText: 'se',
    exampleWord: 'sello',
    exampleSplit: ['se', 'llo'],
    highlightPart: 'start',
    guideLabel: 'sssss + e → se',
    iconKey: 'seal',
  },
  {
    id: 'SI',
    first: 'S',
    second: 'I',
    text: 'SI',
    type: 'directa',
    speechText: 'si',
    exampleWord: 'sirena',
    exampleSplit: ['si', 'rena'],
    highlightPart: 'start',
    guideLabel: 'sssss + i → si',
    iconKey: 'wave',
  },
  {
    id: 'SO',
    first: 'S',
    second: 'O',
    text: 'SO',
    type: 'directa',
    speechText: 'so',
    exampleWord: 'sol',
    exampleSplit: ['so', 'l'],
    highlightPart: 'start',
    guideLabel: 'sssss + o → so',
    iconKey: 'sun',
  },
  {
    id: 'SU',
    first: 'S',
    second: 'U',
    text: 'SU',
    type: 'directa',
    speechText: 'su',
    exampleWord: 'suma',
    exampleSplit: ['su', 'ma'],
    highlightPart: 'start',
    guideLabel: 'sssss + u → su',
    iconKey: 'plus',
  },

  // Inversas con S
  {
    id: 'AS',
    first: 'A',
    second: 'S',
    text: 'AS',
    type: 'inversa',
    speechText: 'as',
    exampleWord: 'astro',
    exampleSplit: ['as', 'tro'],
    highlightPart: 'start',
    guideLabel: 'a + sssss → as',
    iconKey: 'star',
  },
  {
    id: 'ES',
    first: 'E',
    second: 'S',
    text: 'ES',
    type: 'inversa',
    speechText: 'es',
    exampleWord: 'estrella',
    exampleSplit: ['es', 'trella'],
    highlightPart: 'start',
    guideLabel: 'e + sssss → es',
    iconKey: 'star',
  },
  {
    id: 'IS',
    first: 'I',
    second: 'S',
    text: 'IS',
    type: 'inversa',
    speechText: 'is',
    exampleWord: 'isla',
    exampleSplit: ['is', 'la'],
    highlightPart: 'start',
    guideLabel: 'i + sssss → is',
    iconKey: 'island',
  },
  {
    id: 'OS',
    first: 'O',
    second: 'S',
    text: 'OS',
    type: 'inversa',
    speechText: 'os',
    exampleWord: 'oso',
    exampleSplit: ['os', 'o'],
    highlightPart: 'start',
    guideLabel: 'o + sssss → os',
    iconKey: 'bear',
  },
  {
    id: 'US',
    first: 'U',
    second: 'S',
    text: 'US',
    type: 'inversa',
    speechText: 'us',
    exampleWord: 'uso',
    exampleSplit: ['us', 'o'],
    highlightPart: 'start',
    guideLabel: 'u + sssss → us',
    iconKey: 'spark',
  },

  // Directas con L
  {
    id: 'LA',
    first: 'L',
    second: 'A',
    text: 'LA',
    type: 'directa',
    speechText: 'la',
    exampleWord: 'lazo',
    exampleSplit: ['la', 'zo'],
    highlightPart: 'start',
    guideLabel: 'lllll + a → la',
    iconKey: 'bow',
  },
  {
    id: 'LE',
    first: 'L',
    second: 'E',
    text: 'LE',
    type: 'directa',
    speechText: 'le',
    exampleWord: 'león',
    exampleSplit: ['le', 'ón'],
    highlightPart: 'start',
    guideLabel: 'lllll + e → le',
    iconKey: 'lion',
  },
  {
    id: 'LI',
    first: 'L',
    second: 'I',
    text: 'LI',
    type: 'directa',
    speechText: 'li',
    exampleWord: 'lila',
    exampleSplit: ['li', 'la'],
    highlightPart: 'start',
    guideLabel: 'lllll + i → li',
    iconKey: 'lilac',
  },
  {
    id: 'LO',
    first: 'L',
    second: 'O',
    text: 'LO',
    type: 'directa',
    speechText: 'lo',
    exampleWord: 'losa',
    exampleSplit: ['lo', 'sa'],
    highlightPart: 'start',
    guideLabel: 'lllll + o → lo',
    iconKey: 'stone',
  },
  {
    id: 'LU',
    first: 'L',
    second: 'U',
    text: 'LU',
    type: 'directa',
    speechText: 'lu',
    exampleWord: 'luna',
    exampleSplit: ['lu', 'na'],
    highlightPart: 'start',
    guideLabel: 'lllll + u → lu',
    iconKey: 'moon',
  },

  // Inversas con L
  {
    id: 'AL',
    first: 'A',
    second: 'L',
    text: 'AL',
    type: 'inversa',
    speechText: 'al',
    exampleWord: 'ala',
    exampleSplit: ['al', 'a'],
    highlightPart: 'start',
    guideLabel: 'a + lllll → al',
    iconKey: 'wing',
  },
  {
    id: 'EL',
    first: 'E',
    second: 'L',
    text: 'EL',
    type: 'inversa',
    speechText: 'el',
    exampleWord: 'elefante',
    exampleSplit: ['el', 'efante'],
    highlightPart: 'start',
    guideLabel: 'e + lllll → el',
    iconKey: 'spark',
  },
  {
    id: 'IL',
    first: 'I',
    second: 'L',
    text: 'IL',
    type: 'inversa',
    speechText: 'il',
    exampleWord: 'ilusión',
    exampleSplit: ['il', 'usión'],
    highlightPart: 'start',
    guideLabel: 'i + lllll → il',
    iconKey: 'spark',
  },
  {
    id: 'OL',
    first: 'O',
    second: 'L',
    text: 'OL',
    type: 'inversa',
    speechText: 'ol',
    exampleWord: 'ola',
    exampleSplit: ['ol', 'a'],
    highlightPart: 'start',
    guideLabel: 'o + lllll → ol',
    iconKey: 'wave',
  },
  {
    id: 'UL',
    first: 'U',
    second: 'L',
    text: 'UL',
    type: 'inversa',
    speechText: 'ul',
    exampleWord: 'último',
    exampleSplit: ['ul', 'timo'],
    highlightPart: 'start',
    guideLabel: 'u + lllll → ul',
    iconKey: 'grapes',
  },
];

export const SYLLABLE_BY_ID: Record<string, SyllableDef> = Object.fromEntries(
  SYLLABLES.map((s) => [s.id, s]),
);

export const DECODABLE_WORDS: DecodableWord[] = [
  {
    id: 'SOL',
    word: 'SOL',
    letters: ['S', 'O', 'L'],
    syllables: ['SO', 'L'],
    clue: 'Brilla en el cielo de día',
    speechText: 'sol',
    scene: 'coast',
    iconKey: 'sun',
  },
  {
    id: 'SAL',
    word: 'SAL',
    letters: ['S', 'A', 'L'],
    syllables: ['SA', 'L'],
    clue: 'Blanquita y salada en la cocina',
    speechText: 'sal',
    scene: 'coast',
    iconKey: 'salt',
  },
  {
    id: 'OLA',
    word: 'OLA',
    letters: ['O', 'L', 'A'],
    syllables: ['O', 'LA'],
    clue: 'Sube y baja en el mar',
    speechText: 'ola',
    scene: 'coast',
    iconKey: 'wave',
  },
  {
    id: 'ALA',
    word: 'ALA',
    letters: ['A', 'L', 'A'],
    syllables: ['A', 'LA'],
    clue: 'Con ella vuelan las mariposas y aves',
    speechText: 'ala',
    scene: 'meadow',
    iconKey: 'wing',
  },
  {
    id: 'OSO',
    word: 'OSO',
    letters: ['O', 'S', 'O'],
    syllables: ['O', 'SO'],
    clue: 'Animal peludo del bosque',
    speechText: 'oso',
    scene: 'meadow',
    iconKey: 'bear',
  },
  {
    id: 'ISLA',
    word: 'ISLA',
    letters: ['I', 'S', 'L', 'A'],
    syllables: ['IS', 'LA'],
    clue: 'Tierra rodeada de agua',
    speechText: 'isla',
    scene: 'coast',
    iconKey: 'island',
  },
  {
    id: 'LILA',
    word: 'LILA',
    letters: ['L', 'I', 'L', 'A'],
    syllables: ['LI', 'LA'],
    clue: 'Flor suave de color morado claro',
    speechText: 'lila',
    scene: 'coast',
    iconKey: 'lilac',
  },
  {
    id: 'SALA',
    word: 'SALA',
    letters: ['S', 'A', 'L', 'A'],
    syllables: ['SA', 'LA'],
    clue: 'Habitación donde jugamos en casa',
    speechText: 'sala',
    scene: 'meadow',
    iconKey: 'house',
  },
];

export function formatCase(text: string, lowercase: boolean): string {
  return lowercase ? text.toLowerCase() : text.toUpperCase();
}
