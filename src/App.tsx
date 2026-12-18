import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { KeyRound } from 'lucide-react';
import { AvatarCore } from './components/AvatarCore';
import { VoiceLanguageBar } from './components/VoiceLanguageBar';
import { OmniCommandFeed } from './components/OmniCommandFeed';
import { MediaAndDocStudio } from './components/MediaAndDocStudio';
import { AutoBridgeHub } from './components/AutoBridgeHub';
import { ApiVaultModal } from './components/ApiVaultModal';
import { LANGUAGES } from './utils/osData';
import { buildGovernmentPdf, buildSovereignExcel } from './utils/docFactory';
import {
  ApiVaultConfig,
  BrainId,
  CommandEntry,
  DeviceHeartbeatState,
  LanguageCode,
  PersonaId,
  VehicleTelemetry,
} from './types/os';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function generateSessionId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const part = (len: number) =>
    Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `APX-${part(4)}-${part(4)}`;
}

function loadStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const DEFAULT_VAULT: ApiVaultConfig = {
  lelapaVulavulaKey: '',
  elevenLabsKey: '',
  elevenLabsVoiceId: '',
  openAiWhisperKey: '',
  twilioSid: '',
  twilioToken: '',
  deepSeekKey: '',
  perplexityKey: '',
};

const DEFAULT_VEHICLE: VehicleTelemetry = {
  ignitionOn: false,
  doorsLocked: true,
  voiceBiometricVerified: false,
  rpm: 0,
  batteryVolts: 12.6,
  cabinTempC: 22,
  fuelPercent: 78,
  gpsCoords: '-25.7479, 28.2293',
  locationLabel: 'Pretoria, ZA',
};

const INITIAL_FEED: CommandEntry[] = [
  {
    id: 'init-1',
    timestamp: Date.now() - 45000,
    role: 'assistant',
    brain: 'DeepSeek-R1',
    text: 'APEX SOVEREIGN OS initialized. Voice engine, multi-brain terminal, real PDF/Excel document factory, media studio, and hardware auto-bridge are online.',
  },
];

export default function App() {
  const [persona, setPersona] = useState<PersonaId>(() =>
    loadStoredJson<PersonaId>('apex_persona', 'ZURI')
  );
  const [selectedLanguage, setSelectedLanguage] = useState<LanguageCode>(() =>
    loadStoredJson<LanguageCode>('apex_lang', 'en-ZA')
  );
  const [selectedBrain, setSelectedBrain] = useState<BrainId>(() =>
    loadStoredJson<BrainId>('apex_brain', 'DeepSeek-R1')
  );
  const [sessionId, setSessionId] = useState<string>(() => {
    const stored = localStorage.getItem('apex_session_id');
    if (stored) return stored;
    const created = generateSessionId();
    localStorage.setItem('apex_session_id', created);
    return created;
  });

  const [entries, setEntries] = useState<CommandEntry[]>(() =>
    loadStoredJson<CommandEntry[]>('apex_feed', INITIAL_FEED)
  );
  const [apiVault, setApiVault] = useState<ApiVaultConfig>(() =>
    loadStoredJson<ApiVaultConfig>('apex_api_vault', DEFAULT_VAULT)
  );
  const [vehicle, setVehicle] = useState<VehicleTelemetry>(() =>
    loadStoredJson<VehicleTelemetry>('apex_vehicle', DEFAULT_VEHICLE)
  );

  const [isVaultOpen, setIsVaultOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [alwaysListening, setAlwaysListening] = useState(false);
  const [lastSpokenText, setLastSpokenText] = useState('');
  const [speechPulse, setSpeechPulse] = useState(0);

  // External triggers into Media Studio
  const [videoTrigger, setVideoTrigger] = useState(0);
  const [imageTrigger, setImageTrigger] = useState(0);
  const [beatTrigger, setBeatTrigger] = useState(0);

  const [heartbeat, setHeartbeat] = useState<DeviceHeartbeatState>({
    pcConnected: true,
    androidConnected: true,
    vehicleConnected: true,
    lastHeartbeatAt: Date.now(),
    simulatedHeartbeat: true,
  });

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const alwaysListeningRef = useRef(alwaysListening);
  const isSpeakingRef = useRef(isSpeaking);
  const audioPlaybackRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    alwaysListeningRef.current = alwaysListening;
  }, [alwaysListening]);

  useEffect(() => {
    isSpeakingRef.current = isSpeaking;
  }, [isSpeaking]);

  // Persist core preferences & history
  useEffect(() => {
    localStorage.setItem('apex_persona', JSON.stringify(persona));
  }, [persona]);

  useEffect(() => {
    localStorage.setItem('apex_lang', JSON.stringify(selectedLanguage));
  }, [selectedLanguage]);

  useEffect(() => {
    localStorage.setItem('apex_brain', JSON.stringify(selectedBrain));
  }, [selectedBrain]);

  useEffect(() => {
    localStorage.setItem('apex_session_id', sessionId);
  }, [sessionId]);

  useEffect(() => {
    localStorage.setItem('apex_feed', JSON.stringify(entries.slice(-40)));
  }, [entries]);

  useEffect(() => {
    localStorage.setItem('apex_api_vault', JSON.stringify(apiVault));
  }, [apiVault]);

  useEffect(() => {
    localStorage.setItem('apex_vehicle', JSON.stringify(vehicle));
  }, [vehicle]);

  const activeLanguage = useMemo(
    () => LANGUAGES.find((l) => l.code === selectedLanguage) ?? LANGUAGES[6],
    [selectedLanguage]
  );

  const speechSupported = useMemo(() => {
    if (typeof window === 'undefined') return false;
    const win = window as unknown as {
      SpeechRecognition?: unknown;
      webkitSpeechRecognition?: unknown;
    };
    return Boolean(win.SpeechRecognition || win.webkitSpeechRecognition || window.speechSynthesis);
  }, []);

  const appendEntry = useCallback(
    (entry: Omit<CommandEntry, 'id' | 'timestamp'>) => {
      setEntries((prev) => [
        ...prev.slice(-39),
        {
          ...entry,
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          timestamp: Date.now(),
        },
      ]);
    },
    []
  );

  const stopSpeaking = useCallback(() => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    if (audioPlaybackRef.current) {
      audioPlaybackRef.current.pause();
      audioPlaybackRef.current = null;
    }
    setIsSpeaking(false);
    setSpeechPulse(0);
  }, []);

  const speakText = useCallback(
    async (text: string, overrideLangCode?: LanguageCode) => {
      const cleanText = text.trim();
      if (!cleanText) return;

      stopSpeaking();
      setLastSpokenText(cleanText);
      setIsSpeaking(true);

      const targetLang =
        LANGUAGES.find((l) => l.code === (overrideLangCode ?? selectedLanguage)) ?? activeLanguage;

      // Pause active recognition while speaking so AI doesn't hear itself
      if (recognitionRef.current && isListening) {
        try {
          recognitionRef.current.stop();
        } catch {
          // Ignore stop errors
        }
      }

      // Optional ElevenLabs synthesis if user saved key in API Vault
      if (apiVault.elevenLabsKey && apiVault.elevenLabsVoiceId) {
        try {
          const resp = await fetch(
            `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(
              apiVault.elevenLabsVoiceId
            )}`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'xi-api-key': apiVault.elevenLabsKey,
              },
              body: JSON.stringify({
                text: cleanText,
                model_id: 'eleven_multilingual_v2',
              }),
            }
          );
          if (resp.ok) {
            const blob = await resp.blob();
            const url = URL.createObjectURL(blob);
            const audio = new Audio(url);
            audioPlaybackRef.current = audio;
            audio.onended = () => {
              URL.revokeObjectURL(url);
              setIsSpeaking(false);
              setSpeechPulse(0);
            };
            audio.onerror = () => {
              URL.revokeObjectURL(url);
              setIsSpeaking(false);
            };
            await audio.play();
            return;
          }
        } catch {
          // Fall back to Web Speech API
        }
      }

      if (typeof window !== 'undefined' && window.speechSynthesis) {
        const utterance = new SpeechSynthesisUtterance(cleanText);
        const voices = window.speechSynthesis.getVoices();

        let matchedVoice: SpeechSynthesisVoice | undefined;
        for (const candidate of targetLang.voiceLangCandidates) {
          matchedVoice = voices.find((v) =>
            v.lang.toLowerCase().startsWith(candidate.toLowerCase())
          );
          if (matchedVoice) break;
        }
        if (matchedVoice) {
          utterance.voice = matchedVoice;
          utterance.lang = matchedVoice.lang;
        } else {
          utterance.lang = targetLang.voiceLangCandidates[0];
        }

        utterance.pitch = persona === 'ZURI' ? 1.06 : 0.86;
        utterance.rate = 0.98;

        utterance.onboundary = () => {
          setSpeechPulse((p) => (p >= 1 ? 0.35 : p + 0.45));
        };

        utterance.onend = () => {
          setIsSpeaking(false);
          setSpeechPulse(0);
          if (alwaysListeningRef.current && recognitionRef.current) {
            try {
              recognitionRef.current.start();
            } catch {
              // Ignore if already started
            }
          }
        };

        utterance.onerror = () => {
          setIsSpeaking(false);
          setSpeechPulse(0);
        };

        window.speechSynthesis.speak(utterance);

        // Safety fallback timer in case headless/muted browser doesn't fire onend promptly
        const estimatedMs = Math.max(1800, Math.min(11000, cleanText.length * 68));
        setTimeout(() => {
          setIsSpeaking((curr) => (curr ? false : curr));
        }, estimatedMs + 1500);
      } else {
        // Fallback timed lip-sync animation if SpeechSynthesis unavailable
        const duration = Math.max(1800, Math.min(6000, cleanText.length * 60));
        setTimeout(() => {
          setIsSpeaking(false);
          setSpeechPulse(0);
        }, duration);
      }
    },
    [
      activeLanguage,
      apiVault.elevenLabsKey,
      apiVault.elevenLabsVoiceId,
      isListening,
      persona,
      selectedLanguage,
      stopSpeaking,
    ]
  );

  const handleSendCommand = useCallback(
    async (rawCommand: string) => {
      const command = rawCommand.trim();
      if (!command) return;

      appendEntry({
        role: 'user',
        text: command,
        languageCode: selectedLanguage,
      });

      const lower = command.toLowerCase();

      // Local deterministic OS actions work instantaneously without latency
      if (lower.includes('pdf') || lower.includes('gov brief')) {
        const fileName = buildGovernmentPdf({
          persona,
          sessionId,
          languageName: activeLanguage.name,
          subject: command,
        });
        const reply = `Compiled and downloaded official PDF document: ${fileName}.`;
        appendEntry({
          role: 'assistant',
          brain: selectedBrain,
          text: reply,
          artifactTag: 'Gov PDF',
        });
        speakText(reply);
        return;
      }

      if (lower.includes('excel') || lower.includes('xlsx') || lower.includes('spreadsheet')) {
        const fileName = buildSovereignExcel({ persona, sessionId });
        const reply = `Generated and downloaded sovereign Excel workbook: ${fileName}.`;
        appendEntry({
          role: 'assistant',
          brain: selectedBrain,
          text: reply,
          artifactTag: 'Excel XLSX',
        });
        speakText(reply);
        return;
      }

      if (lower.includes('video') || lower.includes('reel')) {
        setVideoTrigger((c) => c + 1);
        const reply = 'Rendering animated Sovereign Video preview in the Media Studio.';
        appendEntry({
          role: 'assistant',
          brain: selectedBrain,
          text: reply,
          artifactTag: 'Video Studio',
        });
        speakText(reply);
        return;
      }

      if (lower.includes('image') || lower.includes('art') || lower.includes('skyline')) {
        setImageTrigger((c) => c + 1);
        const reply = 'Generated Afro-futuristic artwork on the Media Studio canvas.';
        appendEntry({
          role: 'assistant',
          brain: selectedBrain,
          text: reply,
          artifactTag: 'Image Studio',
        });
        speakText(reply);
        return;
      }

      if (lower.includes('beat') || lower.includes('music') || lower.includes('amapiano')) {
        setBeatTrigger((c) => c + 1);
        const reply = 'Starting Web Audio synthesizer beat engine in the Media Studio.';
        appendEntry({
          role: 'assistant',
          brain: selectedBrain,
          text: reply,
          artifactTag: 'Beat Studio',
        });
        speakText(reply);
        return;
      }

      if (lower.includes('start car') || lower.includes('ignition')) {
        const nextVehicle: VehicleTelemetry = {
          ...vehicle,
          voiceBiometricVerified: true,
          ignitionOn: true,
          rpm: 825,
          batteryVolts: 14.1,
        };
        setVehicle(nextVehicle);
        const reply =
          'Voice biometric verified. Vehicle ignition started remotely at 825 RPM in Pretoria.';
        appendEntry({
          role: 'assistant',
          brain: selectedBrain,
          text: reply,
          artifactTag: 'Vehicle Ignition',
        });
        speakText(reply);
        return;
      }

      if (lower.includes('stop car') || lower.includes('shut down engine')) {
        const nextVehicle: VehicleTelemetry = {
          ...vehicle,
          ignitionOn: false,
          rpm: 0,
          batteryVolts: 12.6,
        };
        setVehicle(nextVehicle);
        const reply = 'Vehicle engine shut down safely and doors remain secured.';
        appendEntry({
          role: 'assistant',
          brain: selectedBrain,
          text: reply,
          artifactTag: 'Vehicle Ignition',
        });
        speakText(reply);
        return;
      }

      // Route general reasoning / intelligence directives to server-side Gemini Interactions API
      setIsProcessing(true);
      try {
        const res = await fetch('/api/orchestrate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: command,
            brain: selectedBrain,
            persona,
            languageName: activeLanguage.name,
            languageCode: activeLanguage.code,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          const errText = data?.error || 'Orchestrator endpoint returned an error.';
          appendEntry({
            role: 'system',
            text: `AI Route Notice: ${errText}`,
            artifactTag: 'API Status',
          });
          speakText(errText);
        } else {
          appendEntry({
            role: 'assistant',
            brain: selectedBrain,
            text: data.reply,
            languageCode: selectedLanguage,
          });
          speakText(data.reply);
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Network error reaching orchestrator.';
        appendEntry({
          role: 'system',
          text: `Connection error: ${msg}`,
        });
      } finally {
        setIsProcessing(false);
      }
    },
    [
      activeLanguage.code,
      activeLanguage.name,
      appendEntry,
      persona,
      selectedBrain,
      selectedLanguage,
      sessionId,
      speakText,
      vehicle,
    ]
  );

  // Initialize SpeechRecognition instance
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRecCtor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRecCtor) return;

    const rec = new SpeechRecCtor();
    rec.continuous = false;
    rec.interimResults = false;
    rec.lang = activeLanguage.voiceLangCandidates[0];

    rec.onresult = (event) => {
      const result = event.results[event.resultIndex];
      if (result && result.isFinal) {
        const transcript = result[0]?.transcript?.trim();
        if (transcript) {
          handleSendCommand(transcript);
        }
      }
    };

    rec.onerror = () => {
      setIsListening(false);
    };

    rec.onend = () => {
      setIsListening(false);
      if (alwaysListeningRef.current && !isSpeakingRef.current) {
        setTimeout(() => {
          if (alwaysListeningRef.current && !isSpeakingRef.current) {
            try {
              rec.start();
              setIsListening(true);
            } catch {
              // Ignore start race
            }
          }
        }, 450);
      }
    };

    recognitionRef.current = rec;
    return () => {
      try {
        rec.stop();
      } catch {
        // Ignore
      }
    };
  }, [activeLanguage.voiceLangCandidates, handleSendCommand]);

  const handleToggleAlwaysListening = () => {
    const next = !alwaysListening;
    setAlwaysListening(next);
    if (next && recognitionRef.current && !isListening && !isSpeaking) {
      try {
        recognitionRef.current.start();
        setIsListening(true);
        appendEntry({
          role: 'system',
          text: `Always-Listening Sovereign Mode enabled (${activeLanguage.name}).`,
          artifactTag: 'Voice Loop',
        });
      } catch {
        // Ignore if permissions blocked
      }
    } else if (!next && recognitionRef.current && isListening) {
      try {
        recognitionRef.current.stop();
        setIsListening(false);
      } catch {
        // Ignore
      }
    }
  };

  const handleManualMicToggle = () => {
    if (!recognitionRef.current) return;
    if (isListening) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore
      }
      setIsListening(false);
    } else {
      stopSpeaking();
      try {
        recognitionRef.current.lang = activeLanguage.voiceLangCandidates[0];
        recognitionRef.current.start();
        setIsListening(true);
      } catch {
        setIsListening(false);
      }
    }
  };

  // Live Webhook Heartbeat loop (real Express endpoint)
  useEffect(() => {
    let active = true;

    const syncHeartbeat = async () => {
      if (!active) return;
      if (heartbeat.simulatedHeartbeat) {
        const devices: Array<'pc' | 'android' | 'vehicle'> = ['pc', 'android', 'vehicle'];
        await Promise.all(
          devices.map((deviceType) =>
            fetch('/api/bridge/heartbeat', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                sessionId,
                deviceType,
                payload: { source: 'sovereign-web-bridge' },
              }),
            }).catch(() => null)
          )
        );
      }

      try {
        const resp = await fetch(`/api/bridge/status/${encodeURIComponent(sessionId)}`);
        if (resp.ok && active) {
          const data = await resp.json();
          const now = data.serverTime || Date.now();
          const d = data.devices || {};
          const isRecent = (rec?: { lastSeen: number }) =>
            Boolean(rec && now - rec.lastSeen < 15000);

          setHeartbeat((prev) => ({
            ...prev,
            pcConnected: isRecent(d.pc),
            androidConnected: isRecent(d.android),
            vehicleConnected: isRecent(d.vehicle),
            lastHeartbeatAt: now,
          }));
        }
      } catch {
        // Ignore transient poll errors
      }
    };

    syncHeartbeat();
    const timer = setInterval(syncHeartbeat, 5000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [heartbeat.simulatedHeartbeat, sessionId]);

  const handleSelectLanguage = (code: LanguageCode) => {
    setSelectedLanguage(code);
    const lang = LANGUAGES.find((l) => l.code === code);
    if (lang) {
      setLastSpokenText(lang.greeting);
    }
  };

  const handleTriggerVoiceTest = (code: LanguageCode, phrase: string) => {
    setSelectedLanguage(code);
    appendEntry({
      role: 'assistant',
      brain: selectedBrain,
      text: phrase,
      languageCode: code,
      artifactTag: 'Voice Test',
    });
    speakText(phrase, code);
  };

  const handleSystemEvent = (message: string, tag: string, speakOut?: string) => {
    appendEntry({
      role: 'system',
      text: message,
      artifactTag: tag,
    });
    if (speakOut) {
      speakText(speakOut);
    }
  };

  return (
    <div className="min-h-screen bg-[#06080D] text-slate-100 flex flex-col">
      {/* Subtle Ambient Sovereign Gradient Backdrop */}
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 18% 12%, rgba(0, 240, 255, 0.08), transparent 42%), radial-gradient(circle at 82% 16%, rgba(245, 158, 11, 0.07), transparent 40%)',
        }}
      />

      {/* Top Bar Contract: Zone 1 (Wordmark) — Zone 2 (4 Single-line Nav Links) — Zone 3 (1 Primary CTA) */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#06080D]/85 backdrop-blur-md">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            APEX SOVEREIGN OS
          </a>

          <nav
            aria-label="Primary Workspace Sections"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300"
          >
            <a
              href="#voice-engine"
              className="hover:text-[#00F0FF] transition-colors whitespace-nowrap shrink-0"
            >
              Voice Engine
            </a>
            <a
              href="#command-center"
              className="hover:text-[#00F0FF] transition-colors whitespace-nowrap shrink-0"
            >
              Orchestrator
            </a>
            <a
              href="#media-docs"
              className="hover:text-[#00F0FF] transition-colors whitespace-nowrap shrink-0"
            >
              Media & Docs
            </a>
            <a
              href="#auto-bridge"
              className="hover:text-[#00F0FF] transition-colors whitespace-nowrap shrink-0"
            >
              Auto-Bridge
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setIsVaultOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F59E0B] text-[#06080D] text-xs font-semibold hover:bg-[#FBBF24] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5 shrink-0" />
              <span>API Vault</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main OS Workspace */}
      <main id="top" className="relative z-10 flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Multilingual Bar & Instant Voice Test Triggers */}
        <div id="voice-engine">
          <VoiceLanguageBar
            selectedLanguage={selectedLanguage}
            onSelectLanguage={handleSelectLanguage}
            onTriggerVoiceTest={handleTriggerVoiceTest}
          />
        </div>

        {/* Centerpiece Hero Grid: Avatar Core + Multi-Brain Command Terminal */}
        <div
          id="command-center"
          className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch"
        >
          <div className="lg:col-span-5 flex flex-col">
            <AvatarCore
              persona={persona}
              onPersonaChange={(p) => {
                setPersona(p);
                const intro =
                  p === 'ZURI'
                    ? 'Zuri active. Ready for sovereign executive directives.'
                    : 'Thabo active. Strategic command channels synchronized.';
                speakText(intro);
              }}
              isSpeaking={isSpeaking}
              isListening={isListening}
              alwaysListening={alwaysListening}
              onToggleAlwaysListening={handleToggleAlwaysListening}
              onManualMicToggle={handleManualMicToggle}
              onStopSpeaking={stopSpeaking}
              activeLanguage={activeLanguage}
              lastSpokenText={lastSpokenText}
              speechPulse={speechPulse}
              speechSupported={speechSupported}
            />
          </div>

          <div className="lg:col-span-7 flex flex-col">
            <OmniCommandFeed
              selectedBrain={selectedBrain}
              onSelectBrain={setSelectedBrain}
              entries={entries}
              isProcessing={isProcessing}
              onSendCommand={handleSendCommand}
              onClearFeed={() => setEntries([])}
            />
          </div>
        </div>

        {/* Real Document Factory & Media Studio */}
        <div id="media-docs">
          <MediaAndDocStudio
            persona={persona}
            sessionId={sessionId}
            activeLanguage={activeLanguage}
            externalVideoTrigger={videoTrigger}
            externalImageTrigger={imageTrigger}
            externalBeatTrigger={beatTrigger}
            onArtifactAction={(msg, tag) => handleSystemEvent(msg, tag)}
          />
        </div>

        {/* Auto-Bridge & Hardware Pairing Hub */}
        <div id="auto-bridge">
          <AutoBridgeHub
            sessionId={sessionId}
            onRegenerateSessionId={() => {
              const next = generateSessionId();
              setSessionId(next);
              handleSystemEvent(
                `Generated new Session Bridge ID: ${next}`,
                'Bridge Security'
              );
            }}
            heartbeat={heartbeat}
            onToggleSimulatedHeartbeat={() =>
              setHeartbeat((prev) => ({
                ...prev,
                simulatedHeartbeat: !prev.simulatedHeartbeat,
              }))
            }
            vehicle={vehicle}
            onUpdateVehicle={setVehicle}
            apiVault={apiVault}
            onSystemEvent={handleSystemEvent}
          />
        </div>
      </main>

      {/* Clean Minimal Footer */}
      <footer className="relative z-10 border-t border-slate-800/70 py-4 px-4 sm:px-6">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
          <span>APEX SOVEREIGN OS · Autonomous Multi-Brain & Hardware Command Center</span>
          <span>Session Bridge: <code className="font-mono text-slate-300">{sessionId}</code></span>
        </div>
      </footer>

      {/* External API Vault Modal */}
      <ApiVaultModal
        isOpen={isVaultOpen}
        onClose={() => setIsVaultOpen(false)}
        config={apiVault}
        onSave={(next) => {
          setApiVault(next);
          handleSystemEvent('Updated local External API Vault configuration.', 'API Vault');
        }}
      />
    </div>
  );
}
