import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

interface BridgeDeviceRecord {
  deviceType: 'pc' | 'android' | 'vehicle';
  lastSeen: number;
  payload?: Record<string, unknown>;
}

const bridgeRegistry = new Map<string, Record<string, BridgeDeviceRecord>>();

const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.post('/api/orchestrate', async (req, res) => {
    try {
      const { prompt, brain, persona, languageName, languageCode } = req.body ?? {};
      if (!prompt || typeof prompt !== 'string') {
        return res.status(400).json({ error: 'Prompt is required.' });
      }

      if (!ai) {
        return res.status(503).json({
          error: 'GEMINI_API_KEY is not configured in environment secrets.',
          code: 'MISSING_API_KEY',
        });
      }

      const personaBio =
        persona === 'THABO'
          ? 'You are THABO, the authoritative, sharp African AI Sovereign Architect in APEX SOVEREIGN OS. Speak with decisive strategic precision.'
          : 'You are ZURI, the regal, visionary African AI Sovereign Intelligence in APEX SOVEREIGN OS. Speak with poised clarity and executive insight.';

      const systemInstruction = `${personaBio}
Active Orchestrator Route: ${brain || 'DeepSeek-R1'}.
Respond concisely in ${languageName || 'English (South Africa)'} (${languageCode || 'en-ZA'}) whenever natural for the user's request. Keep responses practical, clear, and suitable for voice synthesis (2 to 4 crisp sentences unless detailed data is requested). Do not use markdown asterisks or heavy formatting that sounds awkward when spoken aloud.`;

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: prompt.slice(0, 4000),
        system_instruction: systemInstruction,
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        return res.status(502).json({ error: 'No response text returned from model.' });
      }

      return res.json({
        reply,
        brain: brain || 'DeepSeek-R1',
        modelUsed: 'gemini-4-hydrogen',
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Orchestration request failed.';
      console.error('Orchestrate API error:', message);
      return res.status(500).json({ error: message });
    }
  });

  app.post('/api/bridge/heartbeat', (req, res) => {
    const { sessionId, deviceType, payload } = req.body ?? {};
    if (
      typeof sessionId !== 'string' ||
      !sessionId.trim() ||
      (deviceType !== 'pc' && deviceType !== 'android' && deviceType !== 'vehicle')
    ) {
      return res.status(400).json({ error: 'Invalid sessionId or deviceType.' });
    }

    const current = bridgeRegistry.get(sessionId) ?? {};
    current[deviceType] = {
      deviceType,
      lastSeen: Date.now(),
      payload: typeof payload === 'object' && payload !== null ? payload : undefined,
    };
    bridgeRegistry.set(sessionId, current);

    return res.json({ ok: true, sessionId, devices: current });
  });

  app.get('/api/bridge/status/:sessionId', (req, res) => {
    const { sessionId } = req.params;
    const devices = bridgeRegistry.get(sessionId) ?? {};
    return res.json({ sessionId, devices, serverTime: Date.now() });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`APEX SOVEREIGN OS listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
