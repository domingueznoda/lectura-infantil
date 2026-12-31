import { useEffect, useState } from 'react';
import {
  Blocks,
  Map,
  SlidersHorizontal,
  Star,
  Trash2,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { phonicsAudio } from './audio/phonicsAudio';
import { SoundExplorer } from './components/SoundExplorer';
import { SyllableMap } from './components/SyllableMap';
import { PhonicsGame } from './components/PhonicsGame';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';

type AppTab = 'explore' | 'map' | 'game';

interface SavedProgress {
  discoveredSyllables: string[];
  stars: number;
  lowercase: boolean;
}

const STORAGE_KEY = 'sonidomapa_progress_v1';

function loadProgress(): SavedProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { discoveredSyllables: [], stars: 0, lowercase: false };
    }
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    return {
      discoveredSyllables: Array.isArray(parsed.discoveredSyllables)
        ? parsed.discoveredSyllables
        : [],
      stars: typeof parsed.stars === 'number' ? parsed.stars : 0,
      lowercase: Boolean(parsed.lowercase),
    };
  } catch {
    return { discoveredSyllables: [], stars: 0, lowercase: false };
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('explore');
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState<SavedProgress>(loadProgress);
  const [showParentDrawer, setShowParentDrawer] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    phonicsAudio.preloadCoreVoices();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    phonicsAudio.setMuted(next);
  };

  const handleDiscoverSyllable = (syllableId: string) => {
    setProgress((prev) => {
      if (prev.discoveredSyllables.includes(syllableId)) return prev;
      return {
        ...prev,
        discoveredSyllables: [...prev.discoveredSyllables, syllableId],
      };
    });
  };

  const handleEarnStar = (count = 1) => {
    setProgress((prev) => ({
      ...prev,
      stars: prev.stars + count,
    }));
  };

  const handleSetLowercase = (lowercase: boolean) => {
    setProgress((prev) => ({ ...prev, lowercase }));
  };

  const handleResetProgress = () => {
    setProgress((prev) => ({
      ...prev,
      discoveredSyllables: [],
      stars: 0,
    }));
    setConfirmReset(false);
  };

  const handleSwitchTab = (tab: AppTab) => {
    phonicsAudio.stopAll();
    setActiveTab(tab);
  };

  return (
    <div className="min-h-screen storybook-canvas flex flex-col">
      <OfflineIndicator />

      {/* Top Bar: Compact 52px on Mobile (<=15% combined with bottom nav), 3-Zone Contract on Desktop */}
      <header className="bg-white/95 backdrop-blur-sm border-b border-slate-200/90 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-13 md:h-16 flex items-center justify-between gap-4 md:gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => handleSwitchTab('explore')}
            className="font-letter text-xl md:text-2xl font-bold tracking-tight text-blue-700 hover:text-blue-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            SonidoMapa
          </button>

          {/* Zone 2 (Desktop): Clean single-line text navigation links */}
          <nav
            aria-label="Secciones principales"
            className="hidden md:flex items-center gap-7 text-sm font-semibold"
          >
            {(
              [
                { id: 'explore', label: 'Explora y Junta' },
                { id: 'map', label: 'Mapa de Sílabas' },
                { id: 'game', label: 'Juego' },
              ] as const
            ).map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSwitchTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`py-1 transition-colors cursor-pointer whitespace-nowrap shrink-0 border-b-2 ${
                    active
                      ? 'text-blue-700 border-blue-600'
                      : 'text-slate-600 border-transparent hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 2 (Mobile): Quiet unboxed star counter */}
          <div className="flex md:hidden items-center gap-1.5 text-sm font-semibold text-amber-700 tabular-nums">
            <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
            <span>{progress.stars}</span>
          </div>

          {/* Zone 3: 1 primary action (Parent Settings / Audio / Install) */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => {
                setConfirmReset(false);
                setShowParentDrawer(true);
              }}
              aria-label="Ajustes para papás e instalar app"
              className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center gap-2 px-3 md:px-4 py-2 rounded-xl bg-slate-100 text-slate-800 hover:bg-slate-200 text-xs md:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span className="hidden sm:inline">Papás</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container (extra bottom padding on mobile for fixed thumb tab bar) */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-3.5 sm:px-6 pt-3.5 sm:pt-6 pb-24 md:pb-8 space-y-4 sm:space-y-5">
        {/* Desktop Workspace Utility Bar (hidden on phone to keep screen 100% kid-focused!) */}
        <div className="hidden md:flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <span className="font-semibold text-slate-800">Letras S, L y 5 vocales</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
              {progress.stars} estrellas
            </span>
          </div>

          <div className="flex items-center gap-3">
            <PWAInstallButton compact />

            <div
              className="inline-flex items-center gap-1 p-1 bg-white border border-slate-200/90 rounded-xl"
              role="group"
              aria-label="Tipo de letra"
            >
              <button
                type="button"
                onClick={() => handleSetLowercase(false)}
                aria-pressed={!progress.lowercase}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  !progress.lowercase
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                ABC
              </button>
              <button
                type="button"
                onClick={() => handleSetLowercase(true)}
                aria-pressed={progress.lowercase}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  progress.lowercase
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                abc
              </button>
            </div>
          </div>
        </div>

        {/* Active View */}
        {activeTab === 'explore' && (
          <SoundExplorer
            lowercase={progress.lowercase}
            discoveredSyllables={progress.discoveredSyllables}
            onDiscoverSyllable={handleDiscoverSyllable}
            onOpenMap={() => handleSwitchTab('map')}
          />
        )}

        {activeTab === 'map' && (
          <SyllableMap
            lowercase={progress.lowercase}
            discoveredSyllables={progress.discoveredSyllables}
            onDiscoverSyllable={handleDiscoverSyllable}
          />
        )}

        {activeTab === 'game' && (
          <PhonicsGame
            lowercase={progress.lowercase}
            totalStars={progress.stars}
            onEarnStar={handleEarnStar}
            onDiscoverSyllable={handleDiscoverSyllable}
          />
        )}
      </main>

      {/* Mobile Fixed Bottom Thumb-Zone Navigation Bar (3 big colorful kid tabs!) */}
      <nav
        aria-label="Navegación infantil"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-3 h-16 max-w-md mx-auto px-2">
          {(
            [
              {
                id: 'explore' as const,
                label: 'Letras',
                Icon: Blocks,
                activeColor: 'text-blue-700',
                activeBg: 'bg-blue-50',
              },
              {
                id: 'map' as const,
                label: 'Mapa',
                Icon: Map,
                activeColor: 'text-emerald-700',
                activeBg: 'bg-emerald-50',
              },
              {
                id: 'game' as const,
                label: 'Juego',
                Icon: Trophy,
                activeColor: 'text-amber-600',
                activeBg: 'bg-amber-50',
              },
            ]
          ).map(({ id, label, Icon, activeColor, activeBg }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSwitchTab(id)}
                aria-current={active ? 'page' : undefined}
                className="flex flex-col items-center justify-center gap-0.5 cursor-pointer"
              >
                <span
                  className={`w-12 h-8 rounded-2xl flex items-center justify-center transition-colors ${
                    active ? `${activeBg} ${activeColor}` : 'text-slate-500'
                  }`}
                >
                  <Icon className="w-6 h-6" />
                </span>
                <span
                  className={`text-[11px] font-semibold tracking-tight ${
                    active ? activeColor : 'text-slate-500'
                  }`}
                >
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Parent Settings Bottom Sheet / Modal (keeps grown-up controls safe from kid taps) */}
      {showParentDrawer && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/45 backdrop-blur-xs p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Ajustes para papás"
        >
          <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white p-6 pb-8 sm:pb-6 shadow-xl border border-slate-200 space-y-5">
            <div className="w-10 h-1.5 bg-slate-200 rounded-full mx-auto sm:hidden -mt-2" />

            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-slate-900">Ajustes para papás</h2>
              <button
                type="button"
                onClick={() => setShowParentDrawer(false)}
                aria-label="Cerrar ajustes"
                className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Install App (PWA) */}
            <div className="space-y-2">
              <PWAInstallButton />
              <p className="text-xs text-slate-500">
                Al instalar SonidoMapa en el móvil, se abre a pantalla completa y todos los sonidos funcionan incluso sin internet.
              </p>
            </div>

            {/* Uppercase / Lowercase */}
            <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100">
              <div>
                <p className="text-sm font-semibold text-slate-900">Tipo de letra</p>
                <p className="text-xs text-slate-500">Mayúsculas o minúsculas escolares</p>
              </div>
              <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
                <button
                  type="button"
                  onClick={() => handleSetLowercase(false)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    !progress.lowercase ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  ABC
                </button>
                <button
                  type="button"
                  onClick={() => handleSetLowercase(true)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    progress.lowercase ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  abc
                </button>
              </div>
            </div>

            {/* Sound Toggle */}
            <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100">
              <div>
                <p className="text-sm font-semibold text-slate-900">Audio</p>
                <p className="text-xs text-slate-500">Voz en español y efectos</p>
              </div>
              <button
                type="button"
                onClick={handleToggleMute}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                  muted
                    ? 'bg-slate-200 text-slate-800'
                    : 'bg-blue-600 text-white'
                }`}
              >
                {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                <span>{muted ? 'Silenciado' : 'Activo'}</span>
              </button>
            </div>

            {/* Progress & Reset */}
            <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100">
              <div className="text-xs text-slate-600">
                <strong className="text-slate-900 tabular-nums">
                  {progress.discoveredSyllables.length}/20
                </strong>{' '}
                sílabas ·{' '}
                <strong className="text-slate-900 tabular-nums">{progress.stars}</strong> estrellas
              </div>

              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-700 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Reiniciar</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleResetProgress}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-rose-600 text-white hover:bg-rose-700 cursor-pointer"
                >
                  <span>Confirmar reinicio</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Quiet Desktop Footer */}
      <footer className="hidden md:flex max-w-6xl w-full mx-auto px-6 py-4 text-xs text-slate-500 items-center justify-between gap-2 border-t border-slate-200/70">
        <span>SonidoMapa · Método fonético visual para primeros lectores</span>
        <span>Funciona sin conexión al instalarla en el móvil</span>
      </footer>
    </div>
  );
}
