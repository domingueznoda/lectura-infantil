import { useEffect, useState } from 'react';
import { ArrowLeftRight, Star, Turtle, Volume2 } from 'lucide-react';
import {
  ConsonantId,
  DecodableWord,
  formatCase,
  getSyllablesForConsonants,
  getWordsForConsonants,
  LETTERS,
  STORYBOOK_IMAGES,
  SYLLABLE_BY_ID,
  SYLLABLES,
  SyllableDef,
} from '../data/phonicsData';
import { phonicsAudio } from '../audio/phonicsAudio';
import { ConceptIcon, StorybookImage } from './PhonicsIllustrations';

interface SyllableMapProps {
  lowercase: boolean;
  enabledConsonants: ConsonantId[];
  discoveredSyllables: string[];
  onDiscoverSyllable: (syllableId: string) => void;
}

type MapFilter = 'all' | 'directa' | 'inversa';

const DIRECT_ROW_BORDER: Record<ConsonantId, string> = {
  S: 'border-blue-200 border-b-blue-300',
  L: 'border-emerald-200 border-b-emerald-300',
  M: 'border-purple-200 border-b-purple-300',
  P: 'border-orange-200 border-b-orange-300',
};

const INVERSE_ROW_BORDER: Record<ConsonantId, string> = {
  S: 'border-rose-200 border-b-rose-300',
  L: 'border-amber-200 border-b-amber-300',
  M: 'border-fuchsia-200 border-b-fuchsia-300',
  P: 'border-orange-200 border-b-orange-300',
};

export function SyllableMap({
  lowercase,
  enabledConsonants,
  discoveredSyllables,
  onDiscoverSyllable,
}: SyllableMapProps) {
  const activeSyllables = getSyllablesForConsonants(enabledConsonants);
  const activeWords = getWordsForConsonants(enabledConsonants);
  const activeSyllableIds = new Set(activeSyllables.map((s) => s.id));
  const activeDiscoveredCount = discoveredSyllables.filter((id) => activeSyllableIds.has(id)).length;

  const [filter, setFilter] = useState<MapFilter>('all');
  const [selectedSyllable, setSelectedSyllable] = useState<SyllableDef>(
    () => activeSyllables[0] ?? SYLLABLE_BY_ID['SA'],
  );
  const [blendStep, setBlendStep] = useState<0 | 1 | 2 | 3>(0);
  const [activeWordId, setActiveWordId] = useState<string | null>(null);
  const [activeWordLetterIdx, setActiveWordLetterIdx] = useState<number>(-1);

  useEffect(() => {
    if (!activeSyllableIds.has(selectedSyllable.id) && activeSyllables[0]) {
      setSelectedSyllable(activeSyllables[0]);
      setBlendStep(0);
    }
  }, [enabledConsonants, selectedSyllable.id]);

  const handleSelectSyllable = (syl: SyllableDef) => {
    setSelectedSyllable(syl);
    setBlendStep(0);
    onDiscoverSyllable(syl.id);
    phonicsAudio.playSyllable(syl.first, syl.second, true);
  };

  const handleCompareReverse = () => {
    const revId = `${selectedSyllable.second}${selectedSyllable.first}`;
    const rev = SYLLABLE_BY_ID[revId];
    if (rev) {
      handleSelectSyllable(rev);
    }
  };

  const handleSlowPlay = () => {
    phonicsAudio.playSlowBlend(selectedSyllable.first, selectedSyllable.second, (step) => {
      setBlendStep(step);
    });
  };

  const handleWordClick = (word: DecodableWord) => {
    setActiveWordId(word.id);
    phonicsAudio.playWord(word.speechText, word.letters, (idx) => {
      setActiveWordLetterIdx(idx);
      if (idx === -1) {
        setActiveWordId(null);
      }
    });
  };

  const reversePartnerId = `${selectedSyllable.second}${selectedSyllable.first}`;
  const reversePartner = SYLLABLE_BY_ID[reversePartnerId];

  const renderSyllableRow = (
    title: string,
    items: SyllableDef[],
    accentBorder: string,
  ) => (
    <div className="space-y-2">
      <h3 className="text-sm sm:text-base font-semibold text-slate-800">{title}</h3>
      <div className="grid grid-cols-5 gap-2 sm:gap-3">
        {items.map((syl) => {
          const isSelected = selectedSyllable.id === syl.id;
          const isDiscovered = discoveredSyllables.includes(syl.id);
          return (
            <button
              key={syl.id}
              type="button"
              onClick={() => handleSelectSyllable(syl)}
              className={`relative min-h-[64px] rounded-2xl border-2 border-b-4 py-2.5 px-1 flex flex-col items-center justify-center gap-0.5 transition-all duration-150 active:translate-y-0.5 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/30 ${
                isSelected
                  ? 'bg-blue-600 border-blue-700 border-b-blue-800 text-white shadow-sm'
                  : `bg-white hover:bg-slate-50 ${accentBorder} text-slate-900`
              }`}
            >
              {isDiscovered && (
                <Star
                  className={`w-3.5 h-3.5 absolute top-1.5 right-1.5 ${
                    isSelected
                      ? 'fill-amber-300 text-amber-300'
                      : 'fill-amber-400 text-amber-500'
                  }`}
                  aria-label="Descubierta"
                />
              )}
              <span className="font-letter text-2xl sm:text-3xl font-bold leading-none">
                <span className={isSelected ? 'text-white' : LETTERS[syl.first].textClass}>
                  {formatCase(syl.first, lowercase)}
                </span>
                <span className={isSelected ? 'text-blue-100' : LETTERS[syl.second].textClass}>
                  {formatCase(syl.second, lowercase)}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Compact Visual Sound Breakdown Inspector */}
      <section className="bg-white rounded-3xl border-2 border-slate-200/80 p-4 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <button
              type="button"
              onClick={() => phonicsAudio.playWord(selectedSyllable.exampleWord)}
              className="w-16 h-16 rounded-2xl bg-slate-50 border-2 border-slate-200/80 flex items-center justify-center shrink-0 cursor-pointer"
              aria-label={`Escuchar ${selectedSyllable.exampleWord}`}
            >
              <ConceptIcon iconKey={selectedSyllable.iconKey} className="w-12 h-12" />
            </button>

            <div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span
                  className={`font-letter text-3xl sm:text-4xl font-bold transition-transform inline-block ${
                    LETTERS[selectedSyllable.first].textClass
                  } ${blendStep === 1 ? 'scale-125' : ''}`}
                >
                  {formatCase(selectedSyllable.first, lowercase)}
                </span>
                <span className="font-letter text-lg text-slate-400">+</span>
                <span
                  className={`font-letter text-3xl sm:text-4xl font-bold transition-transform inline-block ${
                    LETTERS[selectedSyllable.second].textClass
                  } ${blendStep === 2 ? 'scale-125' : ''}`}
                >
                  {formatCase(selectedSyllable.second, lowercase)}
                </span>
                <span className="font-letter text-lg text-slate-400">=</span>
                <span
                  className={`font-letter text-4xl sm:text-5xl font-bold text-slate-900 transition-transform inline-block ${
                    blendStep === 3 ? 'scale-115 text-blue-700' : ''
                  }`}
                >
                  {formatCase(selectedSyllable.text, lowercase)}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {selectedSyllable.exampleWord} · {activeDiscoveredCount}/{activeSyllables.length} estrellas
              </p>
            </div>
          </div>

          {/* Big Kid Action Buttons */}
          <div className="grid grid-cols-3 gap-2 sm:flex sm:items-center">
            <button
              type="button"
              onClick={() => handleSelectSyllable(selectedSyllable)}
              className="min-h-[48px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-2xl bg-blue-600 text-white border-b-4 border-blue-800 text-xs sm:text-sm font-semibold hover:bg-blue-700 active:translate-y-0.5 cursor-pointer whitespace-nowrap"
            >
              <Volume2 className="w-5 h-5" />
              <span>{formatCase(selectedSyllable.text, lowercase)}</span>
            </button>

            <button
              type="button"
              onClick={handleSlowPlay}
              className="min-h-[48px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-2xl bg-emerald-50 text-emerald-900 border-2 border-emerald-200 border-b-4 border-b-emerald-300 text-xs sm:text-sm font-semibold hover:bg-emerald-100 active:translate-y-0.5 cursor-pointer whitespace-nowrap"
            >
              <Turtle className="w-5 h-5 text-emerald-700" />
              <span className="hidden sm:inline">Despacito</span>
            </button>

            {reversePartner && (
              <button
                type="button"
                onClick={handleCompareReverse}
                className="min-h-[48px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-2xl bg-amber-50 text-amber-900 border-2 border-amber-200 border-b-4 border-b-amber-300 text-xs sm:text-sm font-semibold hover:bg-amber-100 active:translate-y-0.5 cursor-pointer whitespace-nowrap"
              >
                <ArrowLeftRight className="w-5 h-5 text-amber-700" />
                <span>{formatCase(reversePartner.text, lowercase)}</span>
              </button>
            )}
          </div>
        </div>

        {/* Clean Filter Switcher */}
        <div
          className="grid grid-cols-3 sm:inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl"
          role="tablist"
          aria-label="Filtrar sílabas"
        >
          {(
            [
              { id: 'all', label: 'Todas' },
              { id: 'directa', label: 'Consonante primero' },
              { id: 'inversa', label: 'Vocal primero' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={filter === tab.id}
              onClick={() => setFilter(tab.id)}
              className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                filter === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      {/* Syllable Grids */}
      <div className={`grid grid-cols-1 ${filter === 'all' ? 'lg:grid-cols-2' : ''} gap-4 sm:gap-6`}>
        {(filter === 'all' || filter === 'directa') && (
          <section className="bg-white rounded-3xl border-2 border-slate-200/80 p-4 sm:p-6 space-y-5">
            {enabledConsonants.map((c) => (
              <div key={`direct-${c}`}>
                {renderSyllableRow(
                  `${formatCase(c, lowercase)} + vocal`,
                  SYLLABLES.filter((s) => s.type === 'directa' && s.first === c),
                  DIRECT_ROW_BORDER[c],
                )}
              </div>
            ))}
          </section>
        )}

        {(filter === 'all' || filter === 'inversa') && (
          <section className="bg-white rounded-3xl border-2 border-slate-200/80 p-4 sm:p-6 space-y-5">
            {enabledConsonants.map((c) => (
              <div key={`inverse-${c}`}>
                {renderSyllableRow(
                  `Vocal + ${formatCase(c, lowercase)}`,
                  SYLLABLES.filter((s) => s.type === 'inversa' && s.second === c),
                  INVERSE_ROW_BORDER[c],
                )}
              </div>
            ))}
          </section>
        )}
      </div>

      {/* Illustrated Decodable Words */}
      <section className="bg-white rounded-3xl border-2 border-slate-200/80 p-4 sm:p-6 space-y-4">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-lg sm:text-xl font-semibold text-slate-900">
            Primeras palabras ({activeWords.length})
          </h2>
          <span className="text-xs text-slate-500">Toca para escuchar</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {activeWords.map((word) => {
            const isPlaying = activeWordId === word.id;
            return (
              <button
                key={word.id}
                type="button"
                onClick={() => handleWordClick(word)}
                className={`rounded-3xl border-2 border-b-[5px] p-3.5 sm:p-4 flex flex-col items-center gap-2 transition-all duration-150 active:translate-y-0.5 cursor-pointer ${
                  isPlaying
                    ? 'bg-blue-50 border-blue-400 border-b-blue-500'
                    : 'bg-white border-slate-200 border-b-slate-300 hover:bg-slate-50'
                }`}
              >
                <ConceptIcon iconKey={word.iconKey} className="w-14 h-14" />
                <div className="flex items-center justify-center gap-0.5">
                  {word.letters.map((l, idx) => (
                    <span
                      key={`${word.id}-${idx}`}
                      className={`font-letter text-2xl sm:text-3xl font-bold transition-transform duration-150 inline-block ${
                        LETTERS[l].textClass
                      } ${isPlaying && activeWordLetterIdx === idx ? 'scale-125 -translate-y-1' : ''}`}
                    >
                      {formatCase(l, lowercase)}
                    </span>
                  ))}
                </div>
              </button>
            );
          })}
        </div>

        {/* Storybook Scenes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
          <div className="rounded-2xl overflow-hidden border border-slate-200/80 bg-slate-50">
            <StorybookImage
              src={STORYBOOK_IMAGES.coast}
              alt="Sol, ola, isla y flores lilas"
              fallbackLabel="Sol · Ola · Isla · Lila"
              className="w-full h-36 sm:h-44 object-cover"
            />
          </div>
          <div className="rounded-2xl overflow-hidden border border-slate-200/80 bg-slate-50">
            <StorybookImage
              src={STORYBOOK_IMAGES.meadow}
              alt="Oso y mariposa con alas en la pradera"
              fallbackLabel="Oso · Ala · Sala"
              className="w-full h-36 sm:h-44 object-cover"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
