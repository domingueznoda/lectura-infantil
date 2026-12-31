import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { resolveTtsEntry } from './src/data/ttsCatalog.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Dedicated v1beta client for Gemini 3.8 TTS
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const BUNDLED_AUDIO_DIR = path.resolve(__dirname, 'src', 'assets', 'audio');
const CACHE_DIR = path.resolve(__dirname, '.tts-cache');
const memoryCache = new Map<string, Buffer>();
const inFlight = new Map<string, Promise<Buffer>>();

try {
  fs.mkdirSync(CACHE_DIR, { recursive: true });
} catch {
  // Ignore if filesystem is read-only; memory cache still works
}

async function generateSpanishClip(key: string): Promise<Buffer> {
  const entry = resolveTtsEntry(key);
  if (!entry) {
    throw Object.assign(new Error(`Invalid TTS clip key: ${key}`), { status: 400 });
  }

  // 1. Memory cache hit
  const mem = memoryCache.get(key);
  if (mem) return mem;

  // 2. Bundled studio audio clip hit (zero API calls, zero rate limits)
  const bundledFile = path.join(BUNDLED_AUDIO_DIR, `${key}.wav`);
  try {
    if (fs.existsSync(bundledFile)) {
      const bundledBuf = fs.readFileSync(bundledFile);
      if (bundledBuf.length > 44) {
        memoryCache.set(key, bundledBuf);
        return bundledBuf;
      }
    }
  } catch {
    // Fall through to cache
  }

  // 3. Runtime disk cache hit
  const cacheFile = path.join(CACHE_DIR, `${key}.wav`);
  try {
    if (fs.existsSync(cacheFile)) {
      const diskBuf = fs.readFileSync(cacheFile);
      if (diskBuf.length > 44) {
        memoryCache.set(key, diskBuf);
        return diskBuf;
      }
    }
  } catch {
    // Proceed to API generation
  }

  // 4. Deduplicate concurrent requests for the same key
  const existing = inFlight.get(key);
  if (existing) return existing;

  const task = (async () => {
    if (!process.env.GEMINI_API_KEY) {
      throw Object.assign(new Error('GEMINI_API_KEY is not configured'), { status: 503 });
    }

    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.8-flash-lite-tts',
      input: [
        {
          type: 'text',
          text: entry.text,
          annotations: [
            {
              type: 'speech_metadata',
              style: entry.style,
            },
          ],
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [
          {
            language: 'es-ES',
            voice: 'Kore',
          },
        ],
      },
      store: false,
    });

    const audioData = interaction.output_audio?.data;
    if (!audioData) {
      throw Object.assign(new Error('No audio returned by Gemini TTS'), { status: 502 });
    }

    const wavBuffer = Buffer.from(audioData, 'base64');
    memoryCache.set(key, wavBuffer);

    try {
      fs.writeFileSync(cacheFile, wavBuffer);
    } catch {
      // Non-fatal if disk cache cannot be written
    }

    return wavBuffer;
  })();

  inFlight.set(key, task);
  try {
    return await task;
  } finally {
    inFlight.delete(key);
  }
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, ttsReady: Boolean(process.env.GEMINI_API_KEY) });
  });

  app.get('/api/tts/:key', async (req, res) => {
    const key = String(req.params.key || '').trim();
    if (!/^[a-zA-Z0-9_]{2,40}$/.test(key) || !resolveTtsEntry(key)) {
      res.status(400).json({ error: 'Clave de audio no válida' });
      return;
    }

    try {
      const wavBuffer = await generateSpanishClip(key);
      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(wavBuffer);
    } catch (err: unknown) {
      const status =
        typeof err === 'object' && err !== null && 'status' in err && typeof (err as { status: unknown }).status === 'number'
          ? (err as { status: number }).status
          : 500;
      const message = err instanceof Error ? err.message : 'Error generando voz';
      console.error(`[TTS error for ${key}]`, message);
      res.status(status).json({ error: message });
    }
  });

  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const disableHmr = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: disableHmr ? false : { server: httpServer },
        watch: disableHmr ? null : {},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`SonidoMapa server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start SonidoMapa server:', err);
  process.exit(1);
});
