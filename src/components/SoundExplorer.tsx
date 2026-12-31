import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  RotateCcw,
  Turtle,
  Volume2,
  Star,
  Map,
} from 'lucide-react';
import {
  ConsonantId,
  formatCase,
  getSyllablesForConsonants,
  isConsonant,
  LETTERS,
  LetterId,
  STORYBOOK_IMAGES,
  SYLLABLE_BY_ID,
  VOWEL_IDS,
} from '../data/phonicsData';
import { phonicsAudio } from '../audio/phonicsAudio';
import {
  ConceptIcon,
  SoundWaveBars,
  StorybookImage,
  VowelArt,
} from './PhonicsIllustrations';

interface SoundExplorerProps {
  lowercase: boolean;
  enabledConsonants: ConsonantId[];
  discoveredSyllables: string[];
  onDiscoverSyllable: (syllableId: string) => void;
  onOpenMap: () => void;
}

export function SoundExplorer({
  lowercase,
  enabledConsonants,
  discoveredSyllables,
  onDiscoverSyllable,
  onOpenMap,
}: SoundExplorerProps) {
  const [firstLetter, setFirstLetter] = useState<LetterId | null>(null);
  const [secondLetter, setSecondLetter] = useState<LetterId | null>(null);
  const [pulseKey, setPulseKey] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [blendStep, setBlendStep] = useState<0 | 1 | 2 | 3>(0);
  const [justDiscovered, setJustDiscovered] = useState<string | null>(null);
  const [hintMessage, setHintMessage] = useState<string>(
    'Toca una letra para escucharla y luego otra para juntarlas.',
  );

  const activeSyllables = getSyllablesForConsonants(enabledConsonants);
  const activeSyllableSet = new Set(activeSyllables.map((s) => s.id));
  const activeDiscoveredCount = discoveredSyllables.filter((id) => activeSyllableSet.has(id)).length;
  const sampleConsonant: ConsonantId = enabledConsonants[0] ?? 'S';

  useEffect(() => {
    const firstDisabled = firstLetter && isConsonant(firstLetter) && !enabledConsonants.includes(firstLetter);
    const secondDisabled = secondLetter && isConsonant(secondLetter) && !enabledConsonants.includes(secondLetter);
    if (firstDisabled || secondDisabled) {
      setFirstLetter(null);
      setSecondLetter(null);
      setBlendStep(0);
      setJustDiscovered(null);
    }
  }, [enabledConsonants, firstLetter, secondLetter]);

  const combinedId = firstLetter && secondLetter ? `${firstLetter}${secondLetter}` : null;
  const syllableDef = combinedId ? SYLLABLE_BY_ID[combinedId] : null;

  const triggerSpeakPulse = useCallback((durationMs = 950) => {
    setIsSpeaking(true);
    setPulseKey((k) => k + 1);
    const id = window.setTimeout(() => setIsSpeaking(false), durationMs);
    return () => window.clearTimeout(id);
  }, []);

  const handleLetterPress = useCallback(
    (letterId: LetterId) => {
      setBlendStep(0);
      setJustDiscovered(null);
      const letterDef = LETTERS[letterId];

      if (!firstLetter || (firstLetter && secondLetter)) {
        setFirstLetter(letterId);
        setSecondLetter(null);
        phonicsAudio.playPhoneme(letterId);
        triggerSpeakPulse(1050);

        if (letterDef.kind === 'consonante') {
          setHintMessage(
            `${letterDef.phonemeLabel} · Ahora toca una vocal (A, E, I, O, U).`,
          );
        } else {
          const consonantList = enabledConsonants.join(', ');
          setHintMessage(
            `${letterDef.phonemeLabel} · Ahora toca ${consonantList} para escuchar ${formatCase(`${letterId}${sampleConsonant}`, lowercase)}.`,
          );
        }
        return;
      }

      const firstDef = LETTERS[firstLetter];

      if (firstDef.kind === 'consonante' && letterDef.kind === 'consonante') {
        setFirstLetter(letterId);
        setSecondLetter(null);
        phonicsAudio.playPhoneme(letterId);
        triggerSpeakPulse(1050);
        setHintMessage(`${letterDef.phonemeLabel} · Ahora toca una vocal.`);
        return;
      }

      setSecondLetter(letterId);
      const newId = `${firstLetter}${letterId}`;
      const match = SYLLABLE_BY_ID[newId];

      phonicsAudio.playSyllable(firstLetter, letterId, true);
      triggerSpeakPulse(1150);

      if (match) {
        if (!discoveredSyllables.includes(match.id)) {
          setJustDiscovered(match.id);
        }
        onDiscoverSyllable(match.id);
        setHintMessage(
          `¡${formatCase(match.text, lowercase)}! Como en «${match.exampleWord}».`,
        );
      } else {
        setHintMessage(`¡${formatCase(newId, lowercase)}!`);
      }
    },
    [discoveredSyllables, enabledConsonants, firstLetter, lowercase, onDiscoverSyllable, sampleConsonant, secondLetter, triggerSpeakPulse],
  );

  const handleRepeat = useCallback(() => {
    if (firstLetter && secondLetter) {
      setBlendStep(3);
      phonicsAudio.playSyllable(firstLetter, secondLetter, false);
      triggerSpeakPulse(900);
      window.setTimeout(() => setBlendStep(0), 900);
    } else if (firstLetter) {
      phonicsAudio.playPhoneme(firstLetter, true);
      triggerSpeakPulse(1250);
    } else {
      phonicsAudio.playGuide('guide_welcome');
      triggerSpeakPulse(1400);
    }
  }, [firstLetter, secondLetter, triggerSpeakPulse]);

  const handleSlowBlend = useCallback(() => {
    if (!firstLetter || !secondLetter) return;
    setIsSpeaking(true);
    phonicsAudio.playSlowBlend(firstLetter, secondLetter, (step) => {
      setBlendStep(step);
      if (step === 0) {
        setIsSpeaking(false);
      }
    });
  }, [firstLetter, secondLetter]);

  const handleFlipOrder = useCallback(() => {
    if (!firstLetter || !secondLetter) return;
    const nextFirst = secondLetter;
    const nextSecond = firstLetter;
    setFirstLetter(nextFirst);
    setSecondLetter(nextSecond);
    setBlendStep(0);

    const flippedId = `${nextFirst}${nextSecond}`;
    const match = SYLLABLE_BY_ID[flippedId];
    phonicsAudio.playSyllable(nextFirst, nextSecond, true);
    triggerSpeakPulse(1150);

    if (match) {
      if (!discoveredSyllables.includes(match.id)) {
        setJustDiscovered(match.id);
      }
      onDiscoverSyllable(match.id);
      setHintMessage(`¡Al revés suena ${formatCase(match.text, lowercase)}!`);
    } else {
      setHintMessage(`¡Al revés suena ${formatCase(flippedId, lowercase)}!`);
    }
  }, [discoveredSyllables, firstLetter, lowercase, onDiscoverSyllable, secondLetter, triggerSpeakPulse]);

  const handleClear = useCallback(() => {
    phonicsAudio.stopAll();
    setFirstLetter(null);
    setSecondLetter(null);
    setBlendStep(0);
    setIsSpeaking(false);
    setJustDiscovered(null);
    setHintMessage('Toca una letra para escucharla y luego otra para juntarlas.');
  }, []);

  useEffect(() => {
    const allowedKeys = new Set<string>([...enabledConsonants, ...VOWEL_IDS]);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const key = e.key.toUpperCase();
      if (allowedKeys.has(key)) {
        e.preventDefault();
        handleLetterPress(key as LetterId);
      } else if (e.key === 'Escape' || e.key === 'Backspace') {
        handleClear();
      } else if (e.key === ' ') {
        e.preventDefault();
        handleRepeat();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [enabledConsonants, handleClear, handleLetterPress, handleRepeat]);

  const activeLetterDef = firstLetter && !secondLetter ? LETTERS[firstLetter] : null;
  const stageColor = syllableDef
    ? LETTERS[syllableDef.first].accentHex
    : activeLetterDef?.accentHex ?? '#2563EB';

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* FOCAL ANCHOR: Compact Kid-Friendly Interactive Sound Stage */}
      <section
        aria-label="Escenario de sonidos"
        className="bg-white rounded-3xl border-2 border-slate-200/80 shadow-sm p-3.5 sm:p-6 relative overflow-hidden"
      >
        {/* Celebratory Star Burst on New Discovery */}
        {justDiscovered && (
          <div className="pointer-events-none absolute inset-x-0 top-3 flex justify-center gap-6 z-10" aria-hidden="true">
            <Star className="w-6 h-6 fill-amber-400 text-amber-500 animate-confetti-float" />
            <Star className="w-5 h-5 fill-blue-400 text-blue-500 animate-confetti-float" style={{ animationDelay: '90ms' }} />
            <Star className="w-6 h-6 fill-rose-400 text-rose-500 animate-confetti-float" style={{ animationDelay: '160ms' }} />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-6 items-center">
          {/* Top / Left: Active Sound Bridge + Mascot Visual */}
          <div className="lg:col-span-7 flex flex-col items-center gap-3">
            {!firstLetter ? (
              /* Idle Kid-Friendly Visual Welcome (tappable owl speaks!) */
              <button
                type="button"
                onClick={handleRepeat}
                className="w-full py-3.5 sm:py-5 px-4 rounded-2xl bg-blue-50/60 hover:bg-blue-50 border-2 border-dashed border-blue-200 flex items-center justify-center gap-4 text-left transition-colors cursor-pointer"
              >
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white border border-blue-100 p-1 shrink-0 flex items-center justify-center shadow-xs">
                  <StorybookImage
                    src={STORYBOOK_IMAGES.owl}
                    alt="Búho guía"
                    fallbackLabel="Búho"
                    className="w-full h-full object-contain rounded-xl"
                  />
                </div>
                <div className="flex flex-col items-start gap-1.5">
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-white border-2 flex items-center justify-center font-letter text-2xl font-bold ${LETTERS[sampleConsonant].borderClass} ${LETTERS[sampleConsonant].textClass}`}
                    >
                      {formatCase(sampleConsonant, lowercase)}
                    </span>
                    <span className="font-letter text-xl text-slate-400">+</span>
                    <span className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-white border-2 border-rose-200 flex items-center justify-center font-letter text-2xl font-bold text-rose-600">
                      {formatCase('A', lowercase)}
                    </span>
                    <span className="font-letter text-xl text-slate-400">=</span>
                    <span className="px-3 h-11 sm:h-12 rounded-xl bg-blue-600 flex items-center justify-center font-letter text-2xl font-bold text-white">
                      {formatCase(`${sampleConsonant}A`, lowercase)}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-blue-800">
                    <Volume2 className="w-4 h-4 shrink-0" />
                    <span>Toca una letra abajo</span>
                  </span>
                </div>
              </button>
            ) : !secondLetter ? (
              /* Single Letter Sounding State */
              <div
                key={`single-${firstLetter}-${pulseKey}`}
                className="w-full py-3.5 sm:py-5 px-3 sm:px-5 rounded-2xl bg-slate-50/80 border border-slate-200/80 flex items-center justify-center gap-3.5 sm:gap-6"
              >
                {/* Animated Character Art */}
                <button
                  type="button"
                  onClick={handleRepeat}
                  aria-label={`Repetir sonido ${firstLetter}`}
                  className={`w-20 h-20 sm:w-24 sm:h-24 shrink-0 rounded-2xl bg-white border-2 border-slate-200/80 flex items-center justify-center overflow-hidden p-1.5 cursor-pointer ${
                    firstLetter === 'S'
                      ? 'animate-snake-wiggle'
                      : firstLetter === 'L' || firstLetter === 'M'
                        ? 'animate-moon-float'
                        : 'animate-letter-pop'
                  }`}
                >
                  {activeLetterDef?.imagePath ? (
                    <StorybookImage
                      src={activeLetterDef.imagePath}
                      alt={activeLetterDef.cueWord}
                      fallbackLabel={activeLetterDef.cueWord}
                      className="w-full h-full object-contain rounded-xl"
                    />
                  ) : (
                    <VowelArt letter={firstLetter} className="w-16 h-16 sm:w-20 sm:h-20" />
                  )}
                </button>

                {/* Big Active Letter Block */}
                <button
                  type="button"
                  onClick={handleRepeat}
                  aria-label={`Escuchar ${firstLetter}`}
                  className={`relative w-24 h-24 sm:w-28 sm:h-28 rounded-3xl border-2 border-b-[6px] flex flex-col items-center justify-center cursor-pointer transition-transform active:translate-y-0.5 ${LETTERS[firstLetter].bgClass} ${LETTERS[firstLetter].borderClass} ${LETTERS[firstLetter].lipClass} animate-letter-pop`}
                >
                  {isSpeaking && (
                    <span
                      className="absolute inset-0 rounded-3xl border-2 animate-wave-ripple pointer-events-none"
                      style={{ borderColor: LETTERS[firstLetter].accentHex }}
                    />
                  )}
                  <span
                    className={`font-letter text-5xl sm:text-6xl font-bold leading-none ${LETTERS[firstLetter].textClass}`}
                  >
                    {formatCase(firstLetter, lowercase)}
                  </span>
                  <span
                    className="font-letter text-xs sm:text-sm font-semibold mt-1"
                    style={{ color: stageColor }}
                  >
                    {LETTERS[firstLetter].phonemeLabel}
                  </span>
                </button>

                <span className="font-letter text-2xl sm:text-3xl text-slate-300" aria-hidden="true">
                  +
                </span>

                {/* Waiting Magnetic Partner Slot */}
                <div className="w-16 h-20 sm:w-22 sm:h-24 rounded-2xl bg-white border-2 border-dashed border-slate-300 flex flex-col items-center justify-center text-center px-1">
                  <span className="font-letter text-3xl text-slate-300">?</span>
                </div>
              </div>
            ) : (
              /* Combined 2-Letter Syllable State */
              <div
                key={`syllable-${combinedId}-${pulseKey}`}
                className="w-full py-3.5 sm:py-5 px-3 sm:px-5 rounded-2xl bg-slate-50/80 border border-slate-200/80 flex flex-col items-center gap-3"
              >
                <div className="flex items-center justify-center gap-2.5 sm:gap-4 w-full">
                  {/* Illustrated Word Cue */}
                  {syllableDef && (
                    <button
                      type="button"
                      onClick={() => phonicsAudio.playWord(syllableDef.exampleWord)}
                      aria-label={`Escuchar palabra ${syllableDef.exampleWord}`}
                      className="w-18 h-18 sm:w-22 sm:h-22 shrink-0 rounded-2xl bg-white border-2 border-slate-200/80 flex flex-col items-center justify-center p-1.5 cursor-pointer hover:border-blue-300 transition-colors animate-letter-pop"
                    >
                      <ConceptIcon iconKey={syllableDef.iconKey} className="w-12 h-12 sm:w-14 sm:h-14" />
                      <span className="text-[11px] font-semibold text-slate-700 leading-none mt-0.5">
                        {formatCase(syllableDef.exampleWord, lowercase)}
                      </span>
                    </button>
                  )}

                  {/* Big Unified Syllable Block */}
                  <button
                    type="button"
                    onClick={handleRepeat}
                    aria-label={`Repetir sílaba ${combinedId}`}
                    className={`relative px-6 sm:px-8 h-22 sm:h-26 rounded-3xl bg-white border-2 border-b-[6px] border-blue-200 border-b-blue-300 shadow-sm flex items-center justify-center gap-1 cursor-pointer transition-transform active:translate-y-0.5 animate-syllable-snap ${
                      blendStep === 3 ? 'scale-105 ring-4 ring-blue-400/40' : ''
                    }`}
                  >
                    {isSpeaking && (
                      <span
                        className="absolute inset-0 rounded-3xl border-2 animate-wave-ripple pointer-events-none"
                        style={{ borderColor: stageColor }}
                      />
                    )}
                    <span
                      className={`font-letter text-6xl sm:text-7xl font-bold leading-none transition-transform ${
                        LETTERS[firstLetter].textClass
                      } ${blendStep === 1 ? 'scale-120 -translate-y-1' : ''}`}
                    >
                      {formatCase(firstLetter, lowercase)}
                    </span>
                    <span
                      className={`font-letter text-6xl sm:text-7xl font-bold leading-none transition-transform ${
                        LETTERS[secondLetter].textClass
                      } ${blendStep === 2 ? 'scale-120 -translate-y-1' : ''}`}
                    >
                      {formatCase(secondLetter, lowercase)}
                    </span>
                  </button>

                  <div className="hidden sm:flex">
                    <SoundWaveBars active={isSpeaking} color={stageColor} />
                  </div>
                </div>
              </div>
            )}

            {/* Big Kid-Friendly Tactile Icon Action Row (all >= 48px high!) */}
            <div className="grid grid-cols-4 gap-2 w-full sm:w-auto sm:flex sm:items-center sm:justify-center">
              <button
                type="button"
                onClick={handleRepeat}
                aria-label="Escuchar sonido"
                className="min-h-[48px] inline-flex items-center justify-center gap-1.5 px-3 sm:px-5 py-2.5 rounded-2xl bg-blue-600 text-white border-b-4 border-blue-800 text-xs sm:text-sm font-semibold hover:bg-blue-700 active:translate-y-0.5 active:border-b-0 transition-all cursor-pointer whitespace-nowrap"
              >
                <Volume2 className="w-5 h-5 shrink-0" />
                <span className="hidden sm:inline">Escuchar</span>
              </button>

              <button
                type="button"
                onClick={handleSlowBlend}
                disabled={!secondLetter}
                aria-label="Escuchar despacito"
                className="min-h-[48px] inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2.5 rounded-2xl bg-emerald-50 text-emerald-900 border-2 border-emerald-200 border-b-4 border-b-emerald-300 text-xs sm:text-sm font-semibold hover:bg-emerald-100 active:translate-y-0.5 disabled:opacity-35 disabled:cursor-not-allowed transition-all cursor-pointer whitespace-nowrap"
              >
                <Turtle className="w-5 h-5 text-emerald-700 shrink-0" />
                <span className="hidden sm:inline">Despacito</span>
              </button>

              <button
                type="button"
                onClick={handleFlipOrder}
                disabled={!secondLetter}
                aria-label="Dar la vuelta a las letras"
                className="min-h-[48px] inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2.5 rounded-2xl bg-amber-50 text-amber-900 border-2 border-amber-200 border-b-4 border-b-amber-300 text-xs sm:text-sm font-semibold hover:bg-amber-100 active:translate-y-0.5 disabled:opacity-35 disabled:cursor-not-allowed transition-all cursor-pointer whitespace-nowrap"
              >
                <ArrowLeftRight className="w-5 h-5 text-amber-700 shrink-0" />
                <span className="hidden sm:inline">Al revés</span>
              </button>

              <button
                type="button"
                onClick={handleClear}
                disabled={!firstLetter}
                aria-label="Limpiar"
                className="min-h-[48px] inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2.5 rounded-2xl bg-slate-100 text-slate-700 border-2 border-slate-200 border-b-4 border-b-slate-300 text-xs sm:text-sm font-semibold hover:bg-slate-200 active:translate-y-0.5 disabled:opacity-35 disabled:cursor-not-allowed transition-all cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-5 h-5 shrink-0" />
                <span className="hidden sm:inline">Limpiar</span>
              </button>
            </div>
          </div>

          {/* Desktop Guide Panel (hidden on mobile so stage + all 7 letters fit on 1 phone screen!) */}
          <div className="hidden lg:flex lg:col-span-5 flex-col justify-center gap-4 border-l border-slate-100 pl-6">
            <button
              type="button"
              onClick={() => phonicsAudio.playGuide('guide_welcome')}
              className="flex items-center gap-4 bg-slate-50/80 hover:bg-blue-50/60 rounded-2xl p-4 border border-slate-200/70 text-left transition-colors cursor-pointer"
            >
              <div className="w-20 h-20 shrink-0 rounded-2xl bg-white border border-slate-200/80 p-1.5 flex items-center justify-center">
                <StorybookImage
                  src={STORYBOOK_IMAGES.owl}
                  alt="Búho profesor guía de SonidoMapa"
                  fallbackLabel="Búho"
                  className="w-full h-full object-contain rounded-xl"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-blue-700">
                  {syllableDef
                    ? syllableDef.type === 'directa'
                      ? 'Sílaba directa'
                      : 'Sílaba inversa'
                    : activeLetterDef
                      ? `${activeLetterDef.kind === 'consonante' ? 'Consonante' : 'Vocal'} · ${activeLetterDef.cueWord}`
                      : 'Toca al búho para escuchar'}
                </p>
                <p className="mt-1 text-sm text-slate-800 leading-snug font-medium">
                  {hintMessage}
                </p>
              </div>
            </button>

            <div className="flex items-center justify-between gap-4 px-1">
              <div className="text-sm text-slate-600">
                <span className="font-semibold text-slate-900 tabular-nums">
                  {activeDiscoveredCount} / {activeSyllables.length}
                </span>{' '}
                sílabas descubiertas
              </div>
              <button
                type="button"
                onClick={onOpenMap}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Map className="w-4 h-4" />
                <span>Ver mapa</span>
              </button>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-blue-600 transition-all duration-300"
                style={{
                  width: `${activeSyllables.length > 0 ? Math.min(100, (activeDiscoveredCount / activeSyllables.length) * 100) : 0}%`,
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* HUGE SQUISHY MONTESSORI LETTER BLOCKS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-6 items-stretch">
        {/* Enabled Consonants */}
        <section
          aria-label={`Consonantes ${enabledConsonants.join(', ')}`}
          className="lg:col-span-5 bg-white rounded-3xl border-2 border-slate-200/80 p-3.5 sm:p-5 flex flex-col justify-between"
        >
          <div className="hidden sm:flex items-baseline justify-between gap-3 mb-3">
            <h2 className="text-lg font-semibold text-slate-900">
              Letras {enabledConsonants.join(', ')}
            </h2>
            <span className="text-xs text-slate-500">Consonantes</span>
          </div>

          <div
            className={`grid gap-2.5 sm:gap-3.5 flex-1 ${
              enabledConsonants.length === 1
                ? 'grid-cols-1 max-w-xs mx-auto w-full'
                : enabledConsonants.length === 3
                  ? 'grid-cols-3'
                  : 'grid-cols-2'
            }`}
          >
            {enabledConsonants.map((id) => {
              const def = LETTERS[id];
              const isSelected = firstLetter === id || secondLetter === id;
              const compactFour = enabledConsonants.length >= 3;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleLetterPress(id)}
                  className={`group relative rounded-3xl border-2 border-b-[6px] ${
                    compactFour ? 'py-2.5 px-2.5 sm:p-3' : 'py-3 px-3 sm:p-4'
                  } flex ${
                    enabledConsonants.length === 3 ? 'flex-col' : 'sm:flex-col'
                  } items-center justify-center sm:justify-between gap-2.5 sm:gap-1.5 transition-all duration-150 active:translate-y-1 active:border-b-2 cursor-pointer focus-visible:outline-none focus-visible:ring-4 ${
                    def.bgClass
                  } ${def.borderClass} ${def.lipClass} ${def.ringClass} ${
                    isSelected ? 'ring-4 ' + def.ringClass : ''
                  }`}
                >
                  <div
                    className={`${
                      compactFour ? 'w-11 h-11 sm:w-14 sm:h-14' : 'w-14 h-14 sm:w-20 sm:h-20'
                    } rounded-2xl bg-white/95 border border-slate-100 p-1 flex items-center justify-center overflow-hidden shrink-0 transition-transform duration-200 group-hover:scale-105`}
                  >
                    {def.imagePath ? (
                      <StorybookImage
                        src={def.imagePath}
                        alt={def.cueWord}
                        fallbackLabel={def.cueWord}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <VowelArt
                        letter={id}
                        className={compactFour ? 'w-10 h-10 sm:w-12 sm:h-12' : 'w-12 h-12 sm:w-16 sm:h-16'}
                      />
                    )}
                  </div>

                  <div className="flex flex-col items-center">
                    <span
                      className={`font-letter ${
                        compactFour ? 'text-4xl sm:text-5xl' : 'text-5xl sm:text-6xl'
                      } font-bold leading-none ${def.textClass}`}
                    >
                      {formatCase(def.upper, lowercase)}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500 mt-0.5">
                      {def.phonemeLabel}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* 5 Vowels: 3+2 centered giant blocks on phones, 5 across on sm+/desktop */}
        <section
          aria-label="Las 5 vocales"
          className="lg:col-span-7 bg-white rounded-3xl border-2 border-slate-200/80 p-3.5 sm:p-5 flex flex-col justify-between"
        >
          <div className="hidden sm:flex items-baseline justify-between gap-3 mb-3">
            <h2 className="text-lg font-semibold text-slate-900">Las 5 vocales</h2>
            <span className="text-xs text-slate-500">Toca para sonar o juntar</span>
          </div>

          <div className="grid grid-cols-6 sm:grid-cols-5 gap-2.5 sm:gap-3 flex-1">
            {VOWEL_IDS.map((id, idx) => {
              const def = LETTERS[id];
              const isSelected = firstLetter === id || secondLetter === id;
              // On mobile 6-col grid: A(1-2), E(3-4), I(5-6), then O(2-3), U(4-5) centered!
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
                  onClick={() => handleLetterPress(id)}
                  className={`${mobilePlacement} group relative rounded-3xl border-2 border-b-[6px] py-2.5 px-2 sm:p-3.5 flex flex-col items-center justify-between gap-1.5 transition-all duration-150 active:translate-y-1 active:border-b-2 cursor-pointer focus-visible:outline-none focus-visible:ring-4 ${
                    def.bgClass
                  } ${def.borderClass} ${def.lipClass} ${def.ringClass} ${
                    isSelected ? 'ring-4 ' + def.ringClass : ''
                  }`}
                >
                  <div className="transition-transform duration-200 group-hover:scale-110">
                    <VowelArt letter={id} className="w-11 h-11 sm:w-14 sm:h-14" />
                  </div>

                  <span
                    className={`font-letter text-5xl sm:text-6xl font-bold leading-none ${def.textClass}`}
                  >
                    {formatCase(def.upper, lowercase)}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
