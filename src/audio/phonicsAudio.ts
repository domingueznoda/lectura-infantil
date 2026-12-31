import { LetterId, SYLLABLE_BY_ID } from '../data/phonicsData';
import { normalizeWordKey, TTS_CATALOG } from '../data/ttsCatalog';

const ASSET_BASE = import.meta.env.BASE_URL;
const AUDIO_ASSET_VERSION = 'v4';

const BUNDLED_KEYS = new Set<string>(Object.keys(TTS_CATALOG));

export type GuideClipKey =
  | 'guide_welcome'
  | 'guide_letter'
  | 'guide_syllable'
  | 'guide_word'
  | 'guide_bravo'
  | 'guide_try_again'
  | 'guide_reverse';

const CORE_STATIC_PRELOAD = [
  'letter_S',
  'letter_L',
  'letter_M',
  'letter_P',
  'letter_A',
  'letter_E',
  'letter_I',
  'letter_O',
  'letter_U',
  'syl_SA',
  'syl_SE',
  'syl_SI',
  'syl_SO',
  'syl_SU',
  'syl_AS',
  'syl_ES',
  'syl_IS',
  'syl_OS',
  'syl_US',
  'syl_LA',
  'syl_LE',
  'syl_LI',
  'syl_LO',
  'syl_LU',
  'syl_AL',
  'syl_EL',
  'syl_IL',
  'syl_OL',
  'syl_UL',
  'syl_MA',
  'syl_ME',
  'syl_MI',
  'syl_MO',
  'syl_MU',
  'syl_AM',
  'syl_EM',
  'syl_IM',
  'syl_OM',
  'syl_UM',
  'syl_PA',
  'syl_PE',
  'syl_PI',
  'syl_PO',
  'syl_PU',
  'syl_AP',
  'syl_EP',
  'syl_IP',
  'syl_OP',
  'syl_UP',
  'guide_welcome',
  'guide_letter',
  'guide_syllable',
  'guide_word',
  'guide_bravo',
  'guide_try_again',
  'guide_reverse',
];

class PhonicsAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private spanishVoice: SpeechSynthesisVoice | null = null;
  private activeSource: AudioBufferSourceNode | null = null;
  private activeTimers: number[] = [];
  private playToken = 0;

  private rawCache = new Map<string, ArrayBuffer>();
  private decodedCache = new Map<string, AudioBuffer>();
  private inFlightRaw = new Map<string, Promise<ArrayBuffer | null>>();
  private preloaded = false;

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.pickSpanishVoice();
      window.speechSynthesis.addEventListener?.('voiceschanged', () => {
        this.pickSpanishVoice();
      });
    }
  }

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private pickSpanishVoice(): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return;

    const preferredOrder = [
      (v: SpeechSynthesisVoice) =>
        v.lang.toLowerCase() === 'es-es' &&
        /monica|paulina|elena|lucia|google|natural|microsoft/i.test(v.name),
      (v: SpeechSynthesisVoice) => v.lang.toLowerCase() === 'es-es',
      (v: SpeechSynthesisVoice) =>
        v.lang.toLowerCase().startsWith('es-mx') || v.lang.toLowerCase().startsWith('es-419'),
      (v: SpeechSynthesisVoice) => v.lang.toLowerCase().startsWith('es'),
    ];

    for (const matcher of preferredOrder) {
      const found = voices.find(matcher);
      if (found) {
        this.spanishVoice = found;
        return;
      }
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (muted) {
      this.stopAll();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public stopAll(): void {
    this.playToken += 1;

    for (const id of this.activeTimers) {
      window.clearTimeout(id);
    }
    this.activeTimers = [];

    if (this.activeSource) {
      try {
        this.activeSource.stop();
        this.activeSource.disconnect();
      } catch {
        // Already stopped
      }
      this.activeSource = null;
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  private scheduleTimer(fn: () => void, ms: number): number {
    const id = window.setTimeout(fn, ms);
    this.activeTimers.push(id);
    return id;
  }

  /**
   * Preloads all static bundled letter, syllable, and voice-guide WAV clips.
   * Uses zero API quota and guarantees instant offline playback on phones.
   */
  public preloadCoreVoices(): void {
    if (this.preloaded || typeof window === 'undefined') return;
    this.preloaded = true;

    const queue = [...CORE_STATIC_PRELOAD];
    const worker = async () => {
      while (queue.length > 0) {
        const key = queue.shift();
        if (!key) break;
        await this.fetchRawAudio(key);
      }
    };

    void Promise.all([worker(), worker(), worker()]);
  }

  private async fetchRawAudio(key: string): Promise<ArrayBuffer | null> {
    const cached = this.rawCache.get(key);
    if (cached) return cached;

    const existing = this.inFlightRaw.get(key);
    if (existing) return existing;

    const task = (async () => {
      const url = BUNDLED_KEYS.has(key)
        ? `${ASSET_BASE}src/assets/audio/${encodeURIComponent(key)}.wav?v=${AUDIO_ASSET_VERSION}`
        : `${ASSET_BASE}api/tts/${encodeURIComponent(key)}`;

      try {
        const res = await fetch(url);
        if (!res.ok) {
          return null;
        }
        const buf = await res.arrayBuffer();
        if (buf.byteLength < 44) return null;
        this.rawCache.set(key, buf);
        return buf;
      } catch {
        return null;
      }
    })();

    this.inFlightRaw.set(key, task);
    try {
      return await task;
    } finally {
      this.inFlightRaw.delete(key);
    }
  }

  private async getDecodedClip(key: string): Promise<AudioBuffer | null> {
    const decoded = this.decodedCache.get(key);
    if (decoded) return decoded;

    const ctx = this.getContext();
    if (!ctx) return null;

    const raw = await this.fetchRawAudio(key);
    if (!raw) return null;

    try {
      const audioBuffer = await ctx.decodeAudioData(raw.slice(0));
      this.decodedCache.set(key, audioBuffer);
      return audioBuffer;
    } catch {
      return null;
    }
  }

  private playBuffer(buffer: AudioBuffer, token: number, playbackRate = 1.0): Promise<void> {
    return new Promise((resolve) => {
      if (this.muted || token !== this.playToken) {
        resolve();
        return;
      }
      const ctx = this.getContext();
      if (!ctx) {
        resolve();
        return;
      }

      if (this.activeSource) {
        try {
          this.activeSource.stop();
          this.activeSource.disconnect();
        } catch {
          // Ignore
        }
        this.activeSource = null;
      }

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.playbackRate.value = playbackRate;

      const gain = ctx.createGain();
      gain.gain.value = 1.08;

      source.connect(gain);
      gain.connect(ctx.destination);

      this.activeSource = source;

      source.onended = () => {
        if (this.activeSource === source) {
          this.activeSource = null;
        }
        resolve();
      };

      // Trim leading silence so taps sound immediate and crisp
      const channel = buffer.getChannelData(0);
      const maxScan = Math.min(channel.length, Math.floor(buffer.sampleRate * 0.35));
      let startSample = 0;
      for (let i = 0; i < maxScan; i++) {
        if (Math.abs(channel[i]) > 0.01) {
          startSample = Math.max(0, i - Math.floor(buffer.sampleRate * 0.01));
          break;
        }
      }
      source.start(0, startSample / buffer.sampleRate);
    });
  }

  private speakFallbackSpanish(text: string, rate = 0.82): void {
    if (this.muted) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    if (!this.spanishVoice) {
      this.pickSpanishVoice();
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = this.spanishVoice?.lang || 'es-ES';
    if (this.spanishVoice) {
      utterance.voice = this.spanishVoice;
    }
    utterance.rate = rate;
    utterance.pitch = 1.1;
    utterance.volume = 1;

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }

  private async playCatalogClip(
    key: string,
    fallbackText: string,
    token: number,
    playbackRate = 1.0,
  ): Promise<boolean> {
    const buffer = await this.getDecodedClip(key);
    if (this.muted || token !== this.playToken) return false;

    if (buffer) {
      await this.playBuffer(buffer, token, playbackRate);
      return true;
    }

    this.speakFallbackSpanish(fallbackText);
    return false;
  }

  public playPhoneme(letter: LetterId, extended = false): void {
    if (this.muted) return;
    this.stopAll();
    const token = this.playToken;

    this.playPop(letter);

    const key = `letter_${letter}`;
    const rate = extended ? 0.9 : 1.0;

    void this.playCatalogClip(key, letter.toLowerCase(), token, rate);
  }

  public playSyllable(first: LetterId, second: LetterId, withSnapChime = true): void {
    if (this.muted) return;
    this.stopAll();
    const token = this.playToken;

    if (withSnapChime) {
      this.playSnap();
    }

    const pair = `${first}${second}`;
    const def = SYLLABLE_BY_ID[pair];
    const key = `syl_${pair}`;

    const run = async () => {
      if (BUNDLED_KEYS.has(key)) {
        await this.playCatalogClip(key, def?.speechText ?? pair.toLowerCase(), token, 1.0);
        return;
      }

      // Dynamic diphthong (vowel + vowel): blend our 2 studio vowel clips smoothly so it never hits rate limits
      const [buf1, buf2] = await Promise.all([
        this.getDecodedClip(`letter_${first}`),
        this.getDecodedClip(`letter_${second}`),
      ]);
      if (this.muted || token !== this.playToken) return;

      if (buf1 && buf2) {
        await this.playBuffer(buf1, token, 1.28);
        if (this.muted || token !== this.playToken) return;
        await this.playBuffer(buf2, token, 1.18);
      } else {
        this.speakFallbackSpanish(pair.toLowerCase());
      }
    };

    this.scheduleTimer(() => {
      if (token !== this.playToken) return;
      void run();
    }, withSnapChime ? 100 : 0);
  }

  /**
   * Synchronized slow phonetic blend:
   * Step 1: Letter 1 -> Step 2: Letter 2 -> Step 3: Combined syllable.
   */
  public playSlowBlend(
    first: LetterId,
    second: LetterId,
    onStep?: (step: 0 | 1 | 2 | 3) => void,
  ): void {
    if (this.muted) {
      onStep?.(0);
      return;
    }
    this.stopAll();
    const token = this.playToken;

    const run = async () => {
      const pair = `${first}${second}`;
      const sylKey = `syl_${pair}`;

      const [buf1, buf2, bufSyl] = await Promise.all([
        this.getDecodedClip(`letter_${first}`),
        this.getDecodedClip(`letter_${second}`),
        BUNDLED_KEYS.has(sylKey) ? this.getDecodedClip(sylKey) : Promise.resolve(null),
      ]);

      if (this.muted || token !== this.playToken) {
        onStep?.(0);
        return;
      }

      const wait = (ms: number) =>
        new Promise<void>((resolve) => {
          this.scheduleTimer(resolve, ms);
        });

      onStep?.(1);
      if (buf1) {
        await this.playBuffer(buf1, token, 1.0);
      }
      if (token !== this.playToken) return;
      await wait(140);
      if (token !== this.playToken) return;

      onStep?.(2);
      if (buf2) {
        await this.playBuffer(buf2, token, 1.0);
      }
      if (token !== this.playToken) return;
      await wait(160);
      if (token !== this.playToken) return;

      onStep?.(3);
      this.playSnap();
      await wait(100);
      if (token !== this.playToken) return;

      if (bufSyl) {
        await this.playBuffer(bufSyl, token, 1.0);
      } else if (buf1 && buf2) {
        await this.playBuffer(buf1, token, 1.28);
        if (token !== this.playToken) return;
        await this.playBuffer(buf2, token, 1.18);
      }
      if (token !== this.playToken) return;

      onStep?.(0);
    };

    void run();
  }

  public playWord(
    speechText: string,
    letters?: LetterId[],
    onLetterIdx?: (idx: number) => void,
  ): void {
    if (this.muted) return;
    this.stopAll();
    const token = this.playToken;

    if (letters && onLetterIdx) {
      letters.forEach((_, idx) => {
        this.scheduleTimer(() => {
          if (token === this.playToken) onLetterIdx(idx);
        }, idx * 200);
      });
      this.scheduleTimer(() => {
        if (token === this.playToken) onLetterIdx(-1);
      }, letters.length * 200 + 550);
    }

    const key = normalizeWordKey(speechText);
    void this.playCatalogClip(key, speechText, token, 1.0);
  }

  /**
   * Plays a pre-recorded Spanish teacher guidance clip (e.g. "¡Muy bien!", "¿Qué letra suena así?").
   */
  public playGuide(guideKey: GuideClipKey): void {
    if (this.muted) return;
    this.stopAll();
    const token = this.playToken;
    const entry = TTS_CATALOG[guideKey];
    void this.playCatalogClip(guideKey, entry?.text ?? '', token, 1.0);
  }

  /**
   * Plays a spoken Spanish guidance prompt followed smoothly by a target phonics clip
   * (e.g. "¿Qué letra suena así?" -> "llllll", or "¡Muy bien!" -> "SA").
   */
  public playGuideThenClip(
    guideKey: GuideClipKey,
    targetKey: string,
    fallbackText = '',
    pauseMs = 220,
  ): void {
    if (this.muted) return;
    this.stopAll();
    const token = this.playToken;

    const run = async () => {
      const [guideBuf, targetBuf] = await Promise.all([
        this.getDecodedClip(guideKey),
        this.getDecodedClip(targetKey),
      ]);
      if (this.muted || token !== this.playToken) return;

      if (guideBuf) {
        await this.playBuffer(guideBuf, token, 1.0);
      }
      if (this.muted || token !== this.playToken) return;

      await new Promise<void>((resolve) => {
        this.scheduleTimer(resolve, pauseMs);
      });
      if (this.muted || token !== this.playToken) return;

      if (targetBuf) {
        await this.playBuffer(targetBuf, token, 1.0);
      } else if (fallbackText) {
        this.speakFallbackSpanish(fallbackText);
      }
    };

    void run();
  }

  public playPop(letter?: LetterId): void {
    if (this.muted) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const pitches: Record<LetterId, number> = {
      S: 523.25,
      L: 587.33,
      M: 466.16,
      P: 698.46,
      A: 440.0,
      E: 493.88,
      I: 659.25,
      O: 392.0,
      U: 349.23,
    };

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const base = letter ? pitches[letter] : 520;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.15, now + 0.055);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.075, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  public playSnap(): void {
    if (this.muted) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [523.25, 659.25];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.06;
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.1, t + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.17);
    });
  }

  public playSuccess(): void {
    if (this.muted) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.085;
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.14, t + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.26);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.28);
    });
  }

  public playGentleHint(): void {
    if (this.muted) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [392.0, 349.23];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + idx * 0.11;
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.09, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.2);
    });
  }
}

export const phonicsAudio = new PhonicsAudioEngine();
