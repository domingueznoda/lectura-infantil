import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  Delete,
  Lightbulb,
  Play,
  RotateCcw,
  Star,
  Trophy,
  Volume2,
} from 'lucide-react';
import {
  ConsonantId,
  DecodableWord,
  formatCase,
  getSyllablesForConsonants,
  getWordsForConsonants,
  LETTERS,
  LetterId,
  STORYBOOK_IMAGES,
  SyllableDef,
  VOWEL_IDS,
} from '../data/phonicsData';
import { normalizeWordKey } from '../data/ttsCatalog';
import { GuideClipKey, phonicsAudio } from '../audio/phonicsAudio';
import { ConceptIcon, StorybookImage, VowelArt } from './PhonicsIllustrations';

type GameLevel = 'letters' | 'syllables' | 'words';
type GameScreen = 'MENU' | 'PLAYING' | 'VICTORY';

interface RoundQuestion {
  kind: GameLevel;
  targetLetters: LetterId[];
  displayLabel: string;
  clipKey: string;
  guideKey: GuideClipKey;
  syllable?: SyllableDef;
  word?: DecodableWord;
}

interface PhonicsGameProps {
  lowercase: boolean;
  enabledConsonants: ConsonantId[];
  totalStars: number;
  onEarnStar: (count?: number) => void;
  onDiscoverSyllable: (syllableId: string) => void;
}

const QUESTIONS_PER_ROUND = 6;

const LEVEL_STAR_MULTIPLIER: Record<GameLevel, number> = {
  letters: 1,
  syllables: 2,
  words: 3,
};

function pickShuffled<T>(items: T[], count: number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

function buildRound(level: GameLevel, enabledConsonants: ConsonantId[]): RoundQuestion[] {
  if (level === 'letters') {
    const consonants = pickShuffled<LetterId>(
      enabledConsonants,
      Math.min(enabledConsonants.length, 3),
    );
    const vowelSlots = Math.max(2, QUESTIONS_PER_ROUND - consonants.length);
    const vowels = pickShuffled<LetterId>(VOWEL_IDS, vowelSlots);
    const chosen = pickShuffled<LetterId>([...consonants, ...vowels], QUESTIONS_PER_ROUND);
    return chosen.map((l) => ({
      kind: 'letters',
      targetLetters: [l],
      displayLabel: l,
      clipKey: `letter_${l}`,
      guideKey: 'guide_letter',
    }));
  }

  if (level === 'syllables') {
    const activeSyllables = getSyllablesForConsonants(enabledConsonants);
    const direct = pickShuffled(
      activeSyllables.filter((s) => s.type === 'directa'),
      3,
    );
    const inverse = pickShuffled(
      activeSyllables.filter((s) => s.type === 'inversa'),
      3,
    );
    const chosen = pickShuffled([...direct, ...inverse], QUESTIONS_PER_ROUND);
    return chosen.map((s) => ({
      kind: 'syllables',
      targetLetters: [s.first, s.second],
      displayLabel: s.text,
      clipKey: `syl_${s.id}`,
      guideKey: 'guide_syllable',
      syllable: s,
    }));
  }

  const activeWords = getWordsForConsonants(enabledConsonants);
  const chosen = pickShuffled(activeWords, Math.min(QUESTIONS_PER_ROUND, activeWords.length));
  return chosen.map((w) => ({
    kind: 'words',
    targetLetters: w.letters,
    displayLabel: w.word,
    clipKey: normalizeWordKey(w.speechText),
    guideKey: 'guide_word',
    word: w,
  }));
}

export function PhonicsGame({
  lowercase,
  enabledConsonants,
  totalStars,
  onEarnStar,
  onDiscoverSyllable,
}: PhonicsGameProps) {
  const [screen, setScreen] = useState<GameScreen>('MENU');
  const [level, setLevel] = useState<GameLevel>('letters');
  const [questions, setQuestions] = useState<RoundQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [entered, setEntered] = useState<LetterId[]>([]);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'hint'>('idle');
  const [showHint, setShowHint] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [roundStars, setRoundStars] = useState(0);

  const starMultiplier = LEVEL_STAR_MULTIPLIER[level];
  const currentQuestion = questions[currentIdx] ?? null;
  const firstConsonant: ConsonantId = enabledConsonants[0] ?? 'S';
  const secondConsonant: ConsonantId = enabledConsonants[1] ?? firstConsonant;
  const activeWords = getWordsForConsonants(enabledConsonants);

  // If parent toggles consonants while a game is in progress, return cleanly to MENU
  useEffect(() => {
    if (screen === 'PLAYING') {
      phonicsAudio.stopAll();
      setScreen('MENU');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabledConsonants.join(',')]);

  const speakTargetOnly = useCallback((q: RoundQuestion) => {
    if (q.kind === 'letters') {
      phonicsAudio.playPhoneme(q.targetLetters[0], false);
    } else if (q.kind === 'syllables' && q.syllable) {
      phonicsAudio.playSyllable(q.syllable.first, q.syllable.second, false);
    } else if (q.kind === 'words' && q.word) {
      phonicsAudio.playWord(q.word.speechText);
    }
  }, []);

  const speakQuestionWithGuide = useCallback((q: RoundQuestion) => {
    phonicsAudio.playGuideThenClip(q.guideKey, q.clipKey, q.displayLabel.toLowerCase(), 220);
  }, []);

  const startLevel = useCallback(
    (chosenLevel: GameLevel) => {
      const nextQuestions = buildRound(chosenLevel, enabledConsonants);
      if (nextQuestions.length === 0) return;
      setLevel(chosenLevel);
      setQuestions(nextQuestions);
      setCurrentIdx(0);
      setEntered([]);
      setFeedback('idle');
      setShowHint(false);
      setCorrectCount(0);
      setRoundStars(0);
      setScreen('PLAYING');

      window.setTimeout(() => {
        if (nextQuestions[0]) {
          speakQuestionWithGuide(nextQuestions[0]);
        }
      }, 220);
    },
    [enabledConsonants, speakQuestionWithGuide],
  );

  useEffect(() => {
    return () => {
      phonicsAudio.stopAll();
    };
  }, []);

  const advanceToNext = useCallback(
    (nextIndex: number) => {
      if (nextIndex >= questions.length) {
        setScreen('VICTORY');
        phonicsAudio.playSuccess();
        window.setTimeout(() => {
          phonicsAudio.playGuide('guide_bravo');
        }, 420);
        return;
      }
      setCurrentIdx(nextIndex);
      setEntered([]);
      setFeedback('idle');
      setShowHint(false);
      window.setTimeout(() => {
        if (questions[nextIndex]) {
          speakTargetOnly(questions[nextIndex]);
        }
      }, 260);
    },
    [questions, speakTargetOnly],
  );

  const handleTileTap = (letterId: LetterId) => {
    if (!currentQuestion || feedback === 'correct') return;

    const target = currentQuestion.targetLetters;
    const nextEntered = [...entered, letterId];
    setEntered(nextEntered);

    if (nextEntered.length < target.length) {
      phonicsAudio.playPhoneme(letterId, false);
      setFeedback('idle');
      return;
    }

    const isMatch = nextEntered.every((l, i) => l === target[i]);

    if (isMatch) {
      setFeedback('correct');
      setCorrectCount((c) => c + 1);
      setRoundStars((s) => s + starMultiplier);
      onEarnStar(starMultiplier);
      if (currentQuestion.syllable) {
        onDiscoverSyllable(currentQuestion.syllable.id);
      }

      phonicsAudio.playSuccess();
      window.setTimeout(() => {
        phonicsAudio.playGuide('guide_bravo');
      }, 320);

      window.setTimeout(() => {
        advanceToNext(currentIdx + 1);
      }, 1650);
    } else {
      phonicsAudio.playGentleHint();
      setFeedback('hint');

      const isReversedSyllable =
        currentQuestion.kind === 'syllables' &&
        nextEntered[0] === target[1] &&
        nextEntered[1] === target[0];

      window.setTimeout(() => {
        if (isReversedSyllable) {
          phonicsAudio.playGuideThenClip(
            'guide_reverse',
            currentQuestion.clipKey,
            currentQuestion.displayLabel.toLowerCase(),
            220,
          );
        } else {
          phonicsAudio.playGuideThenClip(
            'guide_try_again',
            currentQuestion.clipKey,
            currentQuestion.displayLabel.toLowerCase(),
            220,
          );
        }
      }, 200);

      window.setTimeout(() => {
        setEntered([]);
        setFeedback('idle');
      }, 1100);
    }
  };

  const handleBackspace = () => {
    if (feedback === 'correct' || entered.length === 0) return;
    setEntered((prev) => prev.slice(0, -1));
    phonicsAudio.playPop();
  };

  const handleShowHint = () => {
    if (!currentQuestion) return;
    setShowHint(true);
    const nextNeeded =
      currentQuestion.targetLetters[entered.length] ?? currentQuestion.targetLetters[0];
    phonicsAudio.playPhoneme(nextNeeded, true);
  };

  if (screen === 'MENU') {
    return (
      <div className="space-y-4 sm:space-y-6">
        {/* Friendly Owl Banner (tap owl to hear intro) */}
        <section className="bg-white rounded-3xl border-2 border-slate-200/80 p-4 sm:p-6 flex items-center gap-4">
          <button
            type="button"
            onClick={() => phonicsAudio.playGuide('guide_welcome')}
            aria-label="Escuchar al búho"
            className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-blue-50/70 border border-blue-100 p-1.5 shrink-0 flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
          >
            <StorybookImage
              src={STORYBOOK_IMAGES.owl}
              alt="Búho profesor"
              fallbackLabel="Búho"
              className="w-full h-full object-contain rounded-xl"
            />
          </button>
          <div className="min-w-0 flex-1">
            <h2 className="text-xl sm:text-2xl font-semibold text-slate-900">
              Elige un juego
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Escucha y toca las letras. Cada acierto da una estrella.
            </p>
            <div className="inline-flex items-center gap-1.5 mt-2 text-sm font-semibold text-amber-700 tabular-nums">
              <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
              <span>{totalStars}</span>
            </div>
          </div>
        </section>

        {/* 3 Visual-First Level Cards (no reading needed to recognize 1 letter vs 2 letters vs word!) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Level 1: 1 Letter */}
          <button
            type="button"
            onClick={() => startLevel('letters')}
            className="bg-white rounded-3xl border-2 border-b-[6px] border-blue-200 border-b-blue-300 hover:bg-blue-50/40 active:translate-y-1 active:border-b-2 p-5 flex md:flex-col items-center justify-between gap-4 text-left md:text-center transition-all cursor-pointer"
          >
            <div className="flex items-center justify-center gap-2 shrink-0">
              <span
                className={`w-16 h-16 rounded-2xl border-2 flex items-center justify-center font-letter text-4xl font-bold ${LETTERS[firstConsonant].bgClass} ${LETTERS[firstConsonant].borderClass} ${LETTERS[firstConsonant].textClass}`}
              >
                {formatCase(firstConsonant, lowercase)}
              </span>
            </div>

            <div className="flex-1 md:flex-none space-y-1">
              <p className="text-xs font-semibold text-blue-700">Nivel 1</p>
              <h3 className="text-lg sm:text-xl font-semibold text-slate-900">1 letra</h3>
              <div className="inline-flex items-center md:justify-center gap-1" aria-label="1 estrella por acierto">
                <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                <span className="font-letter text-xs font-bold text-amber-700 tabular-nums">×1</span>
              </div>
            </div>

            <span className="w-12 h-12 md:w-full md:h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center gap-2 font-semibold text-sm shrink-0">
              <Play className="w-5 h-5 fill-current" />
              <span className="hidden md:inline">Jugar</span>
            </span>
          </button>

          {/* Level 2: 2 Letters (Syllables) — x2 stars */}
          <button
            type="button"
            onClick={() => startLevel('syllables')}
            className="bg-white rounded-3xl border-2 border-b-[6px] border-emerald-200 border-b-emerald-300 hover:bg-emerald-50/40 active:translate-y-1 active:border-b-2 p-5 flex md:flex-col items-center justify-between gap-4 text-left md:text-center transition-all cursor-pointer"
          >
            <div className="flex items-center justify-center gap-1.5 shrink-0">
              <span
                className={`w-13 h-14 rounded-2xl border-2 flex items-center justify-center font-letter text-3xl font-bold ${LETTERS[secondConsonant].bgClass} ${LETTERS[secondConsonant].borderClass} ${LETTERS[secondConsonant].textClass}`}
              >
                {formatCase(secondConsonant, lowercase)}
              </span>
              <span className="font-letter text-lg text-slate-400">+</span>
              <span className="w-13 h-14 rounded-2xl bg-rose-50 border-2 border-rose-200 flex items-center justify-center font-letter text-3xl font-bold text-rose-600">
                {formatCase('A', lowercase)}
              </span>
            </div>

            <div className="flex-1 md:flex-none space-y-1">
              <p className="text-xs font-semibold text-emerald-700">Nivel 2</p>
              <h3 className="text-lg sm:text-xl font-semibold text-slate-900">2 letras</h3>
              <div
                className="inline-flex items-center md:justify-center gap-1 px-2 py-0.5 rounded-lg bg-amber-50 border border-amber-200/80"
                aria-label="2 estrellas por acierto"
              >
                <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                <span className="font-letter text-xs font-bold text-amber-700 tabular-nums ml-0.5">×2</span>
              </div>
            </div>

            <span className="w-12 h-12 md:w-full md:h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center gap-2 font-semibold text-sm shrink-0">
              <Play className="w-5 h-5 fill-current" />
              <span className="hidden md:inline">Jugar</span>
            </span>
          </button>

          {/* Level 3: Words with Picture — x3 stars */}
          <button
            type="button"
            onClick={() => startLevel('words')}
            disabled={activeWords.length === 0}
            className="bg-white rounded-3xl border-2 border-b-[6px] border-amber-200 border-b-amber-300 hover:bg-amber-50/40 active:translate-y-1 active:border-b-2 disabled:opacity-45 p-5 flex md:flex-col items-center justify-between gap-4 text-left md:text-center transition-all cursor-pointer"
          >
            <div className="flex items-center justify-center gap-2 shrink-0">
              <ConceptIcon iconKey={activeWords[0]?.iconKey ?? 'sun'} className="w-14 h-14" />
            </div>

            <div className="flex-1 md:flex-none space-y-1">
              <p className="text-xs font-semibold text-amber-700">Nivel 3</p>
              <h3 className="text-lg sm:text-xl font-semibold text-slate-900">Palabras</h3>
              <div
                className="inline-flex items-center md:justify-center gap-1 px-2 py-0.5 rounded-lg bg-amber-50 border border-amber-200/80"
                aria-label="3 estrellas por acierto"
              >
                <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                <span className="font-letter text-xs font-bold text-amber-700 tabular-nums ml-0.5">×3</span>
              </div>
            </div>

            <span className="w-12 h-12 md:w-full md:h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center gap-2 font-semibold text-sm shrink-0">
              <Play className="w-5 h-5 fill-current" />
              <span className="hidden md:inline">Jugar</span>
            </span>
          </button>
        </div>
      </div>
    );
  }

  if (screen === 'VICTORY') {
    return (
      <section className="bg-white rounded-3xl border-2 border-amber-200 p-7 sm:p-10 text-center max-w-xl mx-auto space-y-6">
        <div className="w-24 h-24 rounded-3xl bg-amber-50 border-2 border-amber-200 mx-auto flex items-center justify-center animate-letter-pop">
          <Trophy className="w-12 h-12 text-amber-500" />
        </div>

        <div className="space-y-1.5">
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900">¡Muy bien!</h2>
          <div className="inline-flex items-center justify-center gap-2 px-4 py-1.5 rounded-2xl bg-amber-50 border-2 border-amber-200 text-amber-800 font-letter text-xl sm:text-2xl font-bold tabular-nums">
            <Star className="w-6 h-6 fill-amber-400 text-amber-500" />
            <span>+{roundStars}</span>
            {starMultiplier > 1 && (
              <span className="text-sm sm:text-base font-bold text-amber-600">
                ({correctCount} × {starMultiplier})
              </span>
            )}
          </div>
        </div>

        {/* Visual star clusters showing 1, 2, or 3 stars earned on each solved challenge */}
        <div
          className="flex flex-wrap items-center justify-center gap-2.5"
          aria-label={`${roundStars} estrellas ganadas`}
        >
          {Array.from({ length: Math.max(1, correctCount) }).map((_, groupIdx) => (
            <div
              key={groupIdx}
              className={`inline-flex items-center justify-center gap-0.5 rounded-2xl animate-letter-pop ${
                starMultiplier > 1
                  ? 'bg-amber-50/90 border border-amber-200 px-2.5 py-1.5'
                  : 'p-0.5'
              }`}
              style={{ animationDelay: `${groupIdx * 70}ms` }}
            >
              {Array.from({ length: starMultiplier }).map((__, sIdx) => (
                <Star
                  key={sIdx}
                  className={`${
                    starMultiplier === 3
                      ? 'w-5 h-5 sm:w-6 sm:h-6'
                      : starMultiplier === 2
                        ? 'w-6 h-6 sm:w-7 sm:h-7'
                        : 'w-8 h-8 sm:w-9 sm:h-9'
                  } fill-amber-400 text-amber-500`}
                />
              ))}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <button
            type="button"
            onClick={() => startLevel(level)}
            className="min-h-[56px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-blue-600 text-white border-b-4 border-blue-800 text-base font-semibold hover:bg-blue-700 active:translate-y-0.5 cursor-pointer"
          >
            <RotateCcw className="w-5 h-5" />
            <span>Otra vez</span>
          </button>

          <button
            type="button"
            onClick={() => setScreen('MENU')}
            className="min-h-[56px] inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-slate-100 text-slate-800 border-2 border-slate-200 border-b-4 border-b-slate-300 text-base font-semibold hover:bg-slate-200 active:translate-y-0.5 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Niveles</span>
          </button>
        </div>
      </section>
    );
  }

  if (!currentQuestion) return null;

  const nextHintLetter =
    currentQuestion.targetLetters[entered.length] ?? currentQuestion.targetLetters[0];

  return (
    <div className="space-y-4">
      {/* Visual Kid HUD: Back + 6-Star Trail + Lightbulb Hint */}
      <div className="flex items-center justify-between gap-2 bg-white rounded-2xl border-2 border-slate-200/80 px-3 py-2.5">
        <button
          type="button"
          onClick={() => {
            phonicsAudio.stopAll();
            setScreen('MENU');
          }}
          aria-label="Volver a niveles"
          className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        {/* Visual Star Trail + Multiplier Indicator */}
        <div className="flex items-center gap-2">
          <div
            className="flex items-center gap-1 sm:gap-1.5"
            aria-label={`Progreso: ${correctCount} de ${questions.length}`}
          >
            {Array.from({ length: questions.length }).map((_, i) => (
              <Star
                key={i}
                className={`w-5 h-5 sm:w-6 sm:h-6 transition-transform ${
                  i < correctCount
                    ? 'fill-amber-400 text-amber-500 scale-110'
                    : i === currentIdx
                      ? 'text-blue-400 scale-105'
                      : 'text-slate-200'
                }`}
              />
            ))}
          </div>

          {starMultiplier > 1 && (
            <span
              className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-lg bg-amber-50 border border-amber-200 font-letter text-xs sm:text-sm font-bold text-amber-700 tabular-nums shrink-0"
              aria-label={`Cada acierto vale ${starMultiplier} estrellas`}
            >
              ×{starMultiplier}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleShowHint}
          aria-label="Escuchar pista"
          className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-1.5 px-3 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 font-semibold text-xs hover:bg-amber-100 cursor-pointer"
        >
          <Lightbulb className="w-5 h-5 text-amber-600" />
          <span className="hidden sm:inline">Pista</span>
        </button>
      </div>

      {/* Main Kid Challenge Card */}
      <section className="bg-white rounded-3xl border-2 border-slate-200/80 p-4 sm:p-6 flex flex-col items-center gap-5 relative overflow-hidden">
        {feedback === 'correct' && (
          <div
            className="pointer-events-none absolute inset-x-0 top-3 z-20 flex justify-center"
            aria-live="polite"
          >
            <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-2xl bg-amber-50/95 border-2 border-amber-300 shadow-md animate-star-reward">
              <div className="flex items-center gap-1">
                {Array.from({ length: starMultiplier }).map((_, idx) => (
                  <Star
                    key={idx}
                    className="w-6 h-6 sm:w-7 sm:h-7 fill-amber-400 text-amber-500 animate-letter-pop"
                    style={{ animationDelay: `${idx * 90}ms` }}
                  />
                ))}
              </div>
              <span className="font-letter text-xl sm:text-2xl font-bold text-amber-700 tabular-nums">
                +{starMultiplier}
              </span>
            </div>
          </div>
        )}

        {/* Giant Speaker + Picture (for words) */}
        <div className="flex items-center justify-center gap-4">
          {currentQuestion.word && (
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-slate-50 border-2 border-slate-200/80 flex items-center justify-center shrink-0">
              <ConceptIcon iconKey={currentQuestion.word.iconKey} className="w-16 h-16" />
            </div>
          )}

          <button
            type="button"
            onClick={() => speakTargetOnly(currentQuestion)}
            aria-label="Escuchar sonido"
            className="min-h-[68px] px-7 sm:px-9 rounded-3xl bg-blue-600 text-white border-b-[6px] border-blue-800 shadow-sm hover:bg-blue-700 active:translate-y-1 active:border-b-2 inline-flex items-center gap-3 font-letter text-xl sm:text-2xl font-bold transition-all cursor-pointer"
          >
            <Volume2 className="w-8 h-8" />
            <span>Escuchar</span>
          </button>
        </div>

        {/* Big Answer Slots */}
        <div
          className={`flex items-center justify-center gap-2.5 sm:gap-3 ${
            feedback === 'hint' ? 'animate-gentle-shake' : ''
          }`}
        >
          {currentQuestion.targetLetters.map((_, idx) => {
            const filledLetter = entered[idx];
            const isNext = idx === entered.length && feedback !== 'correct';
            return (
              <div
                key={idx}
                className={`w-18 h-18 sm:w-24 sm:h-24 rounded-2xl border-2 flex items-center justify-center font-letter text-5xl sm:text-6xl font-bold transition-all ${
                  filledLetter
                    ? feedback === 'correct'
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-700 animate-syllable-snap'
                      : `${LETTERS[filledLetter].bgClass} ${LETTERS[filledLetter].borderClass} ${LETTERS[filledLetter].textClass} animate-letter-pop`
                    : isNext
                      ? 'bg-blue-50/70 border-blue-400 border-dashed text-blue-300'
                      : 'bg-slate-50 border-slate-300 border-dashed text-slate-300'
                }`}
              >
                {filledLetter ? formatCase(filledLetter, lowercase) : '?'}
              </div>
            );
          })}

          {entered.length > 0 && feedback !== 'correct' && (
            <button
              type="button"
              onClick={handleBackspace}
              aria-label="Borrar última letra"
              className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-600 hover:bg-slate-200 flex items-center justify-center transition-colors cursor-pointer"
            >
              <Delete className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Same Huge 2-Family Kid Keyboard as SoundExplorer (builds muscle memory!) */}
        <div className="w-full space-y-2.5 pt-3 border-t border-slate-100">
          {/* Enabled Consonants */}
          <div
            className={`grid gap-2.5 sm:mx-auto ${
              enabledConsonants.length === 1
                ? 'grid-cols-1 max-w-[180px] mx-auto'
                : enabledConsonants.length === 2
                  ? 'grid-cols-2 sm:max-w-md'
                  : enabledConsonants.length === 3
                    ? 'grid-cols-3 sm:max-w-lg'
                    : 'grid-cols-2 sm:grid-cols-4 sm:max-w-2xl'
            }`}
          >
            {enabledConsonants.map((id) => {
              const def = LETTERS[id];
              const isHinted = showHint && id === nextHintLetter;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleTileTap(id)}
                  className={`rounded-2xl border-2 border-b-[6px] py-2.5 px-3 flex items-center justify-center gap-2.5 transition-all duration-150 active:translate-y-1 active:border-b-2 cursor-pointer ${
                    def.bgClass
                  } ${def.borderClass} ${def.lipClass} ${
                    isHinted ? 'ring-4 ring-amber-400 scale-105' : ''
                  }`}
                >
                  <VowelArt letter={id} className="w-9 h-9 shrink-0" />
                  <span className={`font-letter text-4xl sm:text-5xl font-bold leading-none ${def.textClass}`}>
                    {formatCase(def.upper, lowercase)}
                  </span>
                </button>
              );
            })}
          </div>

          {/* 5 Vowels: 3+2 centered on phone, 5 across on sm+ */}
          <div className="grid grid-cols-6 sm:grid-cols-5 gap-2.5">
            {VOWEL_IDS.map((id, idx) => {
              const def = LETTERS[id];
              const isHinted = showHint && id === nextHintLetter;
              const mobilePlacement =
                idx === 3
                  ? 'col-span-2 col-start-2 sm:col-span-1 sm:col-start-auto'
                  : idx === 4
                    ? 'col-span-2 col-start-4 sm:col-span-1 sm:col-start-auto'
                    : 'col-span-2 sm:col-span-1';

              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleTileTap(id)}
                  className={`${mobilePlacement} rounded-2xl border-2 border-b-[6px] py-2.5 px-2 flex flex-col items-center justify-center gap-1 transition-all duration-150 active:translate-y-1 active:border-b-2 cursor-pointer ${
                    def.bgClass
                  } ${def.borderClass} ${def.lipClass} ${
                    isHinted ? 'ring-4 ring-amber-400 scale-105' : ''
                  }`}
                >
                  <VowelArt letter={id} className="w-9 h-9" />
                  <span className={`font-letter text-4xl sm:text-5xl font-bold leading-none ${def.textClass}`}>
                    {formatCase(def.upper, lowercase)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
