export interface TtsEntry {
  text: string;
  style: string;
}

const LETTER_STYLE_S =
  "Warm, cheerful Spanish kindergarten teacher demonstrating ONLY the pure sustained consonant sound of the letter S: a soft, continuous, airy hissing 'ssssss' like a friendly snake. Never say the letter name 'ese' and never add any vowel.";

const LETTER_STYLE_L =
  "Warm, cheerful Spanish kindergarten teacher demonstrating ONLY the pure sustained alveolar lateral sound of the Spanish letter L with the tip of the tongue touching the roof of the mouth: a clear, bright, open continuous 'llllll'. Never say the letter name 'ele', never sound like 'mmm', and do not add a vowel.";

const vowelStyle = (vowel: string, cue: string) =>
  `Warm, cheerful Spanish kindergarten teacher pronouncing ONLY the pure Spanish vowel '${vowel}' (as in '${cue}'), held smoothly and clearly for a young child learning to read. Say nothing else.`;

const syllableStyle = (syllable: string, example: string) =>
  `Warm, cheerful Spanish kindergarten teacher pronouncing ONLY the single Spanish syllable '${syllable}' clearly and naturally for a 5-year-old child, exactly as it sounds at the beginning of the Spanish word '${example}'. Say ONLY that one syllable. Never spell out individual letters and never mention accents or punctuation.`;

const wordStyle = (word: string) =>
  `Warm, cheerful Spanish kindergarten teacher pronouncing the Spanish word '${word}' clearly and warmly for a 5-year-old learning to read. Say ONLY the word.`;

export const TTS_CATALOG: Record<string, TtsEntry> = {
  // 7 Core Phonemes
  letter_S: { text: 'ssssss', style: LETTER_STYLE_S },
  letter_L: { text: 'llllll', style: LETTER_STYLE_L },
  letter_A: { text: 'Aaaa', style: vowelStyle('a', 'avión') },
  letter_E: { text: 'Eeee', style: vowelStyle('e', 'estrella') },
  letter_I: { text: 'Iiii', style: vowelStyle('i', 'isla') },
  letter_O: { text: 'Oooo', style: vowelStyle('o', 'oso') },
  letter_U: { text: 'Uuuu', style: vowelStyle('u', 'uvas') },

  // Directas con S
  syl_SA: { text: 'sa', style: syllableStyle('sa', 'sala') },
  syl_SE: { text: 'se', style: syllableStyle('se', 'sello') },
  syl_SI: { text: 'si', style: syllableStyle('si', 'sirena') },
  syl_SO: { text: 'so', style: syllableStyle('so', 'sol') },
  syl_SU: { text: 'su', style: syllableStyle('su', 'suma') },

  // Inversas con S
  syl_AS: { text: 'as', style: syllableStyle('as', 'astro') },
  syl_ES: { text: 'es', style: syllableStyle('es', 'estrella') },
  syl_IS: { text: 'is', style: syllableStyle('is', 'isla') },
  syl_OS: { text: 'os', style: syllableStyle('os', 'oso') },
  syl_US: { text: 'us', style: syllableStyle('us', 'uso') },

  // Directas con L
  syl_LA: { text: 'la', style: syllableStyle('la', 'lazo') },
  syl_LE: { text: 'le', style: syllableStyle('le', 'león') },
  syl_LI: { text: 'li', style: syllableStyle('li', 'lila') },
  syl_LO: { text: 'lo', style: syllableStyle('lo', 'losa') },
  syl_LU: { text: 'lu', style: syllableStyle('lu', 'luna') },

  // Inversas con L
  syl_AL: { text: 'al', style: syllableStyle('al', 'ala') },
  syl_EL: { text: 'el', style: syllableStyle('el', 'elefante') },
  syl_IL: { text: 'il', style: syllableStyle('il', 'ilusión') },
  syl_OL: { text: 'ol', style: syllableStyle('ol', 'ola') },
  syl_UL: { text: 'ul', style: syllableStyle('ul', 'último') },

  // Decodable & example words
  word_sol: { text: 'sol', style: wordStyle('sol') },
  word_sal: { text: 'sal', style: wordStyle('sal') },
  word_ola: { text: 'ola', style: wordStyle('ola') },
  word_ala: { text: 'ala', style: wordStyle('ala') },
  word_oso: { text: 'oso', style: wordStyle('oso') },
  word_isla: { text: 'isla', style: wordStyle('isla') },
  word_lila: { text: 'lila', style: wordStyle('lila') },
  word_sala: { text: 'sala', style: wordStyle('sala') },
  word_sello: { text: 'sello', style: wordStyle('sello') },
  word_sirena: { text: 'sirena', style: wordStyle('sirena') },
  word_suma: { text: 'suma', style: wordStyle('suma') },
  word_astro: { text: 'astro', style: wordStyle('astro') },
  word_estrella: { text: 'estrella', style: wordStyle('estrella') },
  word_uso: { text: 'uso', style: wordStyle('uso') },
  word_lazo: { text: 'lazo', style: wordStyle('lazo') },
  word_leon: { text: 'león', style: wordStyle('león') },
  word_losa: { text: 'losa', style: wordStyle('losa') },
  word_luna: { text: 'luna', style: wordStyle('luna') },
  word_elefante: { text: 'elefante', style: wordStyle('elefante') },
  word_ilusion: { text: 'ilusión', style: wordStyle('ilusión') },
  word_ultimo: { text: 'último', style: wordStyle('último') },

  // Spoken voice prompts for young non-readers
  guide_welcome: {
    text: '¡Hola! Toca una letra para escucharla.',
    style: wordStyle('¡Hola! Toca una letra para escucharla.'),
  },
  guide_letter: {
    text: '¿Qué letra suena así?',
    style: wordStyle('¿Qué letra suena así?'),
  },
  guide_syllable: {
    text: 'Junta dos letras para formar este sonido.',
    style: wordStyle('Junta dos letras para formar este sonido.'),
  },
  guide_word: {
    text: 'Forma la palabra.',
    style: wordStyle('Forma la palabra.'),
  },
  guide_bravo: {
    text: '¡Muy bien!',
    style: wordStyle('¡Muy bien!'),
  },
  guide_try_again: {
    text: '¡Casi! Prueba otra vez.',
    style: wordStyle('¡Casi! Prueba otra vez.'),
  },
  guide_reverse: {
    text: '¡Casi! Pon las letras al revés.',
    style: wordStyle('¡Casi! Pon las letras al revés.'),
  },
};

const VOWEL_SET = new Set(['A', 'E', 'I', 'O', 'U']);

/**
 * Resolves a validated TTS key to its spoken text & style direction.
 * Supports all cataloged letters, syllables, words, plus vowel+vowel diphthongs (e.g. syl_AI).
 */
export function resolveTtsEntry(key: string): TtsEntry | null {
  if (Object.prototype.hasOwnProperty.call(TTS_CATALOG, key)) {
    return TTS_CATALOG[key];
  }

  // Allow 2-vowel diphthongs like syl_AI, syl_UE, syl_OI
  const match = /^syl_([AEIOU])([AEIOU])$/.exec(key);
  if (match && VOWEL_SET.has(match[1]) && VOWEL_SET.has(match[2])) {
    const pair = `${match[1]}${match[2]}`.toLowerCase();
    return {
      text: pair,
      style: `Warm, cheerful Spanish kindergarten teacher smoothly blending the two Spanish vowels '${pair}' together in one breath for a young child learning to read. Say ONLY '${pair}'.`,
    };
  }

  return null;
}

export function normalizeWordKey(word: string): string {
  const clean = word
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z]/g, '');
  return `word_${clean}`;
}
