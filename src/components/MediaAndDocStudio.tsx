import React, { useEffect, useRef, useState } from 'react';
import {
  FileText,
  FileSpreadsheet,
  Film,
  Image as ImageIcon,
  Music,
  Play,
  Pause,
  Square,
  Download,
  RefreshCw,
} from 'lucide-react';
import { LanguageOption, PersonaId } from '../types/os';
import { buildGovernmentPdf, buildSovereignExcel } from '../utils/docFactory';

interface MediaAndDocStudioProps {
  persona: PersonaId;
  sessionId: string;
  activeLanguage: LanguageOption;
  externalVideoTrigger: number;
  externalImageTrigger: number;
  externalBeatTrigger: number;
  onArtifactAction: (message: string, tag: string) => void;
}

type BeatStyle = 'amapiano' | 'afrotech' | 'ambient';

export const MediaAndDocStudio: React.FC<MediaAndDocStudioProps> = ({
  persona,
  sessionId,
  activeLanguage,
  externalVideoTrigger,
  externalImageTrigger,
  externalBeatTrigger,
  onArtifactAction,
}) => {
  // Document Factory state
  const [docSubject, setDocSubject] = useState(
    'Sovereign Digital Infrastructure & Regional Operations Directive'
  );
  const [lastExportName, setLastExportName] = useState<string>('');

  // Video Generator state
  const videoCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [videoPrompt, setVideoPrompt] = useState('Johannesburg Solar Corridor Dawn Aerial');
  const [videoPlaying, setVideoPlaying] = useState(true);
  const [videoProgress, setVideoProgress] = useState(0); // 0..100
  const videoProgressRef = useRef(0);
  const [manualScrubTick, setManualScrubTick] = useState(0);
  const [videoSeed, setVideoSeed] = useState(1);

  // Image Generator state
  const imageCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [imagePrompt, setImagePrompt] = useState('Afro-Futuristic Civic Citadel Gold & Cyan');
  const [imageSeed, setImageSeed] = useState(1);

  // Music & Beat Studio state (Web Audio API)
  const [beatPlaying, setBeatPlaying] = useState(false);
  const [beatStyle, setBeatStyle] = useState<BeatStyle>('amapiano');
  const [bpm, setBpm] = useState(112);
  const [waveformBars, setWaveformBars] = useState<number[]>(() =>
    Array.from({ length: 24 }, (_, i) => 18 + ((i * 11) % 34))
  );
  const audioCtxRef = useRef<AudioContext | null>(null);
  const stepTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Respond to voice/command triggers from parent
  useEffect(() => {
    if (externalVideoTrigger > 0) {
      setVideoSeed((s) => s + 1);
      videoProgressRef.current = 0;
      setVideoProgress(0);
      setVideoPlaying(true);
    }
  }, [externalVideoTrigger]);

  useEffect(() => {
    if (externalImageTrigger > 0) {
      setImageSeed((s) => s + 1);
    }
  }, [externalImageTrigger]);

  useEffect(() => {
    if (externalBeatTrigger > 0 && !beatPlaying) {
      startBeatEngine();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalBeatTrigger]);

  // 1) Animated Video Canvas Player
  useEffect(() => {
    const canvas = videoCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();
    let lastUiSync = performance.now();

    const drawVideoFrame = (now: number) => {
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      if (videoPlaying) {
        videoProgressRef.current = (videoProgressRef.current + dt * 8.33) % 100;
        if (now - lastUiSync > 180) {
          lastUiSync = now;
          setVideoProgress(videoProgressRef.current);
        }
      }

      const nextProg = videoProgressRef.current;
      const w = canvas.width;
      const h = canvas.height;
      const t = (nextProg / 100) * Math.PI * 2;

      // Sky gradient
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#050811');
      sky.addColorStop(0.55, '#0F1B2E');
      sky.addColorStop(1, '#1A1308');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Orbital solar ring
      const sunX = w * 0.5 + Math.sin(t) * 28;
      const sunY = h * 0.36 + Math.cos(t * 0.5) * 8;
      const sunGlow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 64);
      sunGlow.addColorStop(0, 'rgba(245, 158, 11, 0.95)');
      sunGlow.addColorStop(0.45, 'rgba(245, 158, 11, 0.28)');
      sunGlow.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = sunGlow;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 64, 0, Math.PI * 2);
      ctx.fill();

      // Parallax cybernetic skyline silhouettes
      const towerCount = 14;
      for (let i = 0; i < towerCount; i++) {
        const seedVal = ((i + 1) * (videoSeed * 17 + 31)) % 100;
        const bx = ((i / towerCount) * (w + 60) - ((nextProg * 1.4) % 40)) - 20;
        const bw = 22 + (seedVal % 16);
        const bh = 38 + (seedVal % 66);
        const by = h - bh - 18;

        ctx.fillStyle = '#090D16';
        ctx.fillRect(bx, by, bw, bh + 18);

        ctx.strokeStyle = i % 2 === 0 ? 'rgba(0, 240, 255, 0.55)' : 'rgba(245, 158, 11, 0.5)';
        ctx.lineWidth = 1;
        ctx.strokeRect(bx, by, bw, bh + 18);

        // Tower beacon
        ctx.fillStyle = i % 2 === 0 ? '#00F0FF' : '#F59E0B';
        ctx.fillRect(bx + bw * 0.45, by + 6, 3, Math.max(8, bh * 0.45));
      }

      // Perspective ground grid
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.26)';
      ctx.lineWidth = 1;
      const horizonY = h - 22;
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.lineTo(w, horizonY);
      ctx.stroke();

      for (let g = -6; g <= 6; g++) {
        ctx.beginPath();
        ctx.moveTo(w / 2 + g * 18, horizonY);
        ctx.lineTo(w / 2 + g * 68, h);
        ctx.stroke();
      }

      // Caption strip
      ctx.fillStyle = 'rgba(6, 8, 13, 0.72)';
      ctx.fillRect(8, 8, w - 16, 22);
      ctx.fillStyle = '#E2E8F0';
      ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.fillText(videoPrompt.slice(0, 36), 14, 22);

      if (videoPlaying) {
        rafId = requestAnimationFrame(drawVideoFrame);
      }
    };

    rafId = requestAnimationFrame(drawVideoFrame);
    return () => cancelAnimationFrame(rafId);
  }, [videoPlaying, videoPrompt, videoSeed, manualScrubTick]);

  // 2) Generative Canvas Art Renderer
  useEffect(() => {
    const canvas = imageCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    // Seed hash from prompt + imageSeed
    let hash = imageSeed * 1337;
    for (let i = 0; i < imagePrompt.length; i++) {
      hash = (hash * 31 + imagePrompt.charCodeAt(i)) % 1000003;
    }
    const rand = (n: number) => {
      hash = (hash * 48271) % 2147483647;
      return (hash % 1000) / 1000 * n;
    };

    const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, 10, w * 0.5, h * 0.5, w * 0.75);
    bg.addColorStop(0, '#131C2E');
    bg.addColorStop(0.6, '#080C15');
    bg.addColorStop(1, '#04060A');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Sacred Afro-geometric concentric polygons & radial rays
    const cx = w / 2;
    const cy = h / 2;
    const rings = 6;
    for (let r = 1; r <= rings; r++) {
      const radius = 16 + r * 14 + rand(6);
      const sides = 6 + (r % 3) * 2;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rand(Math.PI));
      ctx.beginPath();
      for (let s = 0; s <= sides; s++) {
        const a = (s / sides) * Math.PI * 2;
        const px = Math.cos(a) * radius;
        const py = Math.sin(a) * radius;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = r % 2 === 0 ? 'rgba(245, 158, 11, 0.75)' : 'rgba(0, 240, 255, 0.72)';
      ctx.lineWidth = r % 2 === 0 ? 1.8 : 1.2;
      ctx.stroke();
      ctx.restore();
    }

    // Architectural diamond pillars
    for (let i = 0; i < 18; i++) {
      const x = rand(w);
      const y = rand(h);
      const size = 4 + rand(12);
      ctx.fillStyle = i % 3 === 0 ? 'rgba(245, 158, 11, 0.35)' : 'rgba(0, 240, 255, 0.28)';
      ctx.beginPath();
      ctx.moveTo(x, y - size);
      ctx.lineTo(x + size * 0.7, y);
      ctx.lineTo(x, y + size);
      ctx.lineTo(x - size * 0.7, y);
      ctx.closePath();
      ctx.fill();
    }

    // Central luminous core
    const core = ctx.createRadialGradient(cx, cy, 2, cx, cy, 26);
    core.addColorStop(0, '#FFFFFF');
    core.addColorStop(0.35, '#00F0FF');
    core.addColorStop(0.75, 'rgba(245, 158, 11, 0.5)');
    core.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(cx, cy, 26, 0, Math.PI * 2);
    ctx.fill();
  }, [imagePrompt, imageSeed]);

  const handleDownloadGeneratedImage = () => {
    const canvas = imageCanvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `APEX_Generative_Art_${imageSeed}.png`;
    a.click();
    onArtifactAction('Exported generated artwork as PNG.', 'PNG Export');
  };

  // 3) Web Audio API Synthesizer & Live Waveform
  const stopBeatEngine = () => {
    if (stepTimerRef.current) {
      clearInterval(stepTimerRef.current);
      stepTimerRef.current = null;
    }
    setBeatPlaying(false);
    setWaveformBars(Array.from({ length: 24 }, (_, i) => 16 + ((i * 9) % 24)));
  };

  const startBeatEngine = () => {
    stopBeatEngine();
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    setBeatPlaying(true);
    let step = 0;
    const stepMs = (60 / bpm / 4) * 1000;

    const scaleNotes =
      beatStyle === 'amapiano'
        ? [130.81, 155.56, 174.61, 196.0, 233.08]
        : beatStyle === 'afrotech'
        ? [110.0, 130.81, 146.83, 164.81, 196.0]
        : [146.83, 174.61, 220.0, 261.63, 293.66];

    const triggerStep = () => {
      const now = ctx.currentTime;

      // Kick / Log Drum
      if (step % 4 === 0 || (beatStyle === 'amapiano' && step % 16 === 10)) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = beatStyle === 'amapiano' ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(beatStyle === 'amapiano' ? 140 : 120, now);
        osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
        gain.gain.setValueAtTime(0.32, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.24);
      }

      // Shaker / Hi-hat on off-beats
      if (step % 2 === 1 && beatStyle !== 'ambient') {
        const bufferSize = ctx.sampleRate * 0.04;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.value = 5200;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        noise.start(now);
      }

      // Melodic Synth Chord/Pluck
      if (step % 4 === 2 || (beatStyle === 'ambient' && step % 8 === 0)) {
        const freq = scaleNotes[(step + Math.floor(step / 4)) % scaleNotes.length];
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = beatStyle === 'ambient' ? 'sine' : 'sawtooth';
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 950;
        osc.frequency.setValueAtTime(freq * 2, now);
        gain.gain.setValueAtTime(0.07, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + (beatStyle === 'ambient' ? 0.55 : 0.18));
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.6);
      }

      // Animate live waveform bars
      setWaveformBars(
        Array.from({ length: 24 }, (_, idx) => {
          const accent = (idx + step) % 4 === 0 ? 34 : 12;
          return Math.min(96, Math.max(12, Math.round(accent + Math.random() * 58)));
        })
      );

      step = (step + 1) % 16;
    };

    triggerStep();
    stepTimerRef.current = setInterval(triggerStep, stepMs);
  };

  useEffect(() => {
    if (beatPlaying) {
      startBeatEngine();
    }
    return () => {
      if (stepTimerRef.current) clearInterval(stepTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bpm, beatStyle]);

  useEffect(() => {
    return () => {
      if (stepTimerRef.current) clearInterval(stepTimerRef.current);
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const handleBuildPdf = () => {
    const fileName = buildGovernmentPdf({
      persona,
      sessionId,
      languageName: activeLanguage.name,
      subject: docSubject.trim() || undefined,
    });
    setLastExportName(fileName);
    onArtifactAction(`Generated and downloaded official PDF: ${fileName}`, 'Gov PDF');
  };

  const handleExportExcel = () => {
    const fileName = buildSovereignExcel({
      persona,
      sessionId,
    });
    setLastExportName(fileName);
    onArtifactAction(`Generated and downloaded Excel workbook: ${fileName}`, 'Excel XLSX');
  };

  const currentSec = Math.floor((videoProgress / 100) * 12);
  const formattedTime = `00:${String(currentSec).padStart(2, '0')} / 00:12`;

  return (
    <section
      aria-label="Media Studio and Real Document Factory"
      className="space-y-5"
    >
      {/* Real Document Factory */}
      <div className="sovereign-surface rounded-2xl p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-base font-semibold text-white">
              Real Document Factory
            </h2>
            <p className="text-xs text-slate-400">
              Compile and download formatted PDF governance briefs and multi-sheet Excel workbooks directly to your device.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleBuildPdf}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F59E0B] text-[#06080D] text-xs font-semibold hover:bg-[#FBBF24] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileText className="w-4 h-4 shrink-0" />
              <span>Build Gov PDF</span>
            </button>

            <button
              type="button"
              onClick={handleExportExcel}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#00F0FF] text-[#06080D] text-xs font-semibold hover:bg-[#33F3FF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4 shrink-0" />
              <span>Export Excel Sheet</span>
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-col sm:flex-row sm:items-center gap-3">
          <input
            type="text"
            value={docSubject}
            onChange={(e) => setDocSubject(e.target.value)}
            aria-label="Document Subject Title"
            placeholder="Enter PDF directive subject..."
            className="flex-1 bg-[#06080D]/80 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-[#F59E0B]/60"
          />
          {lastExportName && (
            <span className="text-xs font-mono text-[#00F0FF] whitespace-nowrap shrink-0">
              Saved: {lastExportName}
            </span>
          )}
        </div>
      </div>

      {/* Inline Media Studio Cards (3 Columns on Desktop) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Card 1: AI Video Generator */}
        <div className="sovereign-surface rounded-2xl p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Film className="w-4 h-4 text-[#00F0FF] shrink-0" />
              <h3 className="font-display text-sm font-semibold text-white">
                AI Video Generator
              </h3>
            </div>
            <span className="text-[11px] font-mono text-slate-400">{formattedTime}</span>
          </div>

          <canvas
            ref={videoCanvasRef}
            width={360}
            height={190}
            className="w-full h-[155px] rounded-xl border border-slate-800 bg-[#050811] object-cover"
          />

          {/* Timeline & Player Controls */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setVideoPlaying((p) => !p)}
                aria-label={videoPlaying ? 'Pause Video Preview' : 'Play Video Preview'}
                className="p-2 rounded-lg bg-[#06080D] border border-slate-800 text-[#00F0FF] hover:border-[#00F0FF]/50 transition-colors cursor-pointer shrink-0"
              >
                {videoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </button>
              <input
                type="range"
                min={0}
                max={99}
                value={Math.floor(videoProgress)}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setVideoPlaying(false);
                  videoProgressRef.current = val;
                  setVideoProgress(val);
                  setManualScrubTick((t) => t + 1);
                }}
                aria-label="Video Timeline Scrubber"
                className="flex-1 accent-[#00F0FF] cursor-pointer"
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={videoPrompt}
                onChange={(e) => setVideoPrompt(e.target.value)}
                aria-label="Video Scene Prompt"
                className="flex-1 min-w-0 bg-[#06080D]/80 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-[#00F0FF]/50"
              />
              <button
                type="button"
                onClick={() => {
                  setVideoSeed((s) => s + 1);
                  videoProgressRef.current = 0;
                  setVideoProgress(0);
                  setVideoPlaying(true);
                  setManualScrubTick((t) => t + 1);
                  onArtifactAction(`Rendered preview reel: "${videoPrompt}"`, 'Video Render');
                }}
                className="px-3 py-1.5 rounded-lg bg-[#00F0FF]/15 text-[#00F0FF] border border-[#00F0FF]/40 text-xs font-medium hover:bg-[#00F0FF]/25 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Render
              </button>
            </div>
          </div>
        </div>

        {/* Card 2: AI Image Generator */}
        <div className="sovereign-surface rounded-2xl p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-[#F59E0B] shrink-0" />
              <h3 className="font-display text-sm font-semibold text-white">
                AI Image Generator
              </h3>
            </div>
            <button
              type="button"
              onClick={handleDownloadGeneratedImage}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-300 hover:text-[#F59E0B] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Save PNG</span>
            </button>
          </div>

          <canvas
            ref={imageCanvasRef}
            width={360}
            height={190}
            className="w-full h-[155px] rounded-xl border border-slate-800 bg-[#050811] object-cover"
          />

          <div className="flex items-center gap-2 pt-1">
            <input
              type="text"
              value={imagePrompt}
              onChange={(e) => setImagePrompt(e.target.value)}
              aria-label="Image Artwork Prompt"
              className="flex-1 min-w-0 bg-[#06080D]/80 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-[#F59E0B]/50"
            />
            <button
              type="button"
              onClick={() => {
                setImageSeed((s) => s + 1);
                onArtifactAction(`Generated canvas artwork: "${imagePrompt}"`, 'Image Art');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/40 text-xs font-medium hover:bg-[#F59E0B]/25 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Generate</span>
            </button>
          </div>
        </div>

        {/* Card 3: AI Music & Beat Studio */}
        <div className="sovereign-surface rounded-2xl p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Music className="w-4 h-4 text-[#00F0FF] shrink-0" />
              <h3 className="font-display text-sm font-semibold text-white">
                AI Music & Beat Studio
              </h3>
            </div>
            <span className="text-[11px] font-mono text-[#F59E0B]">{bpm} BPM</span>
          </div>

          {/* Live Waveform Bars */}
          <div
            aria-label="Live Synthesizer Waveform"
            className="w-full h-[155px] rounded-xl border border-slate-800 bg-[#050811] px-3 py-4 flex items-end justify-between gap-1"
          >
            {waveformBars.map((val, idx) => (
              <div
                key={idx}
                className="flex-1 rounded-t-sm transition-all duration-100"
                style={{
                  height: `${val}%`,
                  background:
                    idx % 3 === 0
                      ? beatPlaying
                        ? '#F59E0B'
                        : 'rgba(245, 158, 11, 0.35)'
                      : beatPlaying
                      ? '#00F0FF'
                      : 'rgba(0, 240, 255, 0.32)',
                }}
              />
            ))}
          </div>

          {/* Beat Controls */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => (beatPlaying ? stopBeatEngine() : startBeatEngine())}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  beatPlaying
                    ? 'bg-[#F59E0B] text-[#06080D]'
                    : 'bg-[#00F0FF] text-[#06080D] hover:bg-[#33F3FF]'
                }`}
              >
                {beatPlaying ? (
                  <>
                    <Square className="w-3 h-3 fill-current" />
                    <span>Stop</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3 h-3 fill-current" />
                    <span>Play Beat</span>
                  </>
                )}
              </button>

              <select
                value={beatStyle}
                onChange={(e) => setBeatStyle(e.target.value as BeatStyle)}
                aria-label="Beat Style"
                className="flex-1 min-w-0 bg-[#06080D] border border-slate-800 rounded-lg px-2 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-[#00F0FF]/50"
              >
                <option value="amapiano">Amapiano Log Drum</option>
                <option value="afrotech">Afro-Tech Pulse</option>
                <option value="ambient">Sovereign Ambient</option>
              </select>

              <input
                type="range"
                min={84}
                max={132}
                value={bpm}
                onChange={(e) => setBpm(Number(e.target.value))}
                aria-label="Tempo BPM"
                className="w-20 accent-[#F59E0B] cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
