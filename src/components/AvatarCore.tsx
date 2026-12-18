import React, { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Volume2, VolumeX, Radio } from 'lucide-react';
import { LanguageOption, PersonaId } from '../types/os';

interface AvatarCoreProps {
  persona: PersonaId;
  onPersonaChange: (persona: PersonaId) => void;
  isSpeaking: boolean;
  isListening: boolean;
  alwaysListening: boolean;
  onToggleAlwaysListening: () => void;
  onManualMicToggle: () => void;
  onStopSpeaking: () => void;
  activeLanguage: LanguageOption;
  lastSpokenText: string;
  speechPulse: number;
  speechSupported: boolean;
}

export const AvatarCore: React.FC<AvatarCoreProps> = ({
  persona,
  onPersonaChange,
  isSpeaking,
  isListening,
  alwaysListening,
  onToggleAlwaysListening,
  onManualMicToggle,
  onStopSpeaking,
  activeLanguage,
  lastSpokenText,
  speechPulse,
  speechSupported,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [blinkAmount, setBlinkAmount] = useState(0);
  const [mouthOpen, setMouthOpen] = useState(0);
  const [breathOffset, setBreathOffset] = useState(0);

  // Natural eye blink cadence
  useEffect(() => {
    let blinkTimeout: ReturnType<typeof setTimeout>;
    let closeTimeout: ReturnType<typeof setTimeout>;

    const scheduleBlink = () => {
      const nextDelay = 2600 + Math.random() * 2800;
      blinkTimeout = setTimeout(() => {
        setBlinkAmount(1);
        closeTimeout = setTimeout(() => {
          setBlinkAmount(0);
          scheduleBlink();
        }, 145);
      }, nextDelay);
    };

    scheduleBlink();
    return () => {
      clearTimeout(blinkTimeout);
      clearTimeout(closeTimeout);
    };
  }, []);

  // Continuous idle breathing + real-time lip-sync modulation
  useEffect(() => {
    let rafId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const t = (now - start) / 1000;
      setBreathOffset(Math.sin(t * 1.45) * 3.2);

      if (isSpeaking) {
        // Multi-harmonic speech mouth oscillation blended with SpeechSynthesis boundary pulse
        const wave =
          0.42 +
          0.28 * Math.sin(t * 18.5) +
          0.18 * Math.cos(t * 27.3) +
          0.12 * Math.sin(t * 9.7);
        const pulseBoost = Math.min(0.25, speechPulse * 0.25);
        setMouthOpen(Math.max(0.08, Math.min(1, wave + pulseBoost)));
      } else {
        setMouthOpen((prev) => (prev > 0.02 ? prev * 0.72 : 0));
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isSpeaking, speechPulse]);

  // HTML5 Canvas shader: Audio-reactive circular visualizer ring + geometric sovereign field
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let frame = 0;

    const render = () => {
      frame += 1;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;

      if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(height * dpr)) {
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2 - 6;
      const baseRadius = Math.min(width, height) * 0.37;
      const time = frame * 0.022;

      // Ambient radial aura
      const aura = ctx.createRadialGradient(cx, cy, baseRadius * 0.25, cx, cy, baseRadius * 1.45);
      if (persona === 'ZURI') {
        aura.addColorStop(0, isSpeaking ? 'rgba(0, 240, 255, 0.16)' : 'rgba(245, 158, 11, 0.10)');
        aura.addColorStop(0.55, 'rgba(0, 240, 255, 0.05)');
        aura.addColorStop(1, 'rgba(6, 8, 13, 0)');
      } else {
        aura.addColorStop(0, isSpeaking ? 'rgba(245, 158, 11, 0.16)' : 'rgba(0, 240, 255, 0.10)');
        aura.addColorStop(0.55, 'rgba(245, 158, 11, 0.05)');
        aura.addColorStop(1, 'rgba(6, 8, 13, 0)');
      }
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, width, height);

      // Subtle sacred geometry outer segmented ring
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(time * 0.18);
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.28)';
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 12; i++) {
        const a0 = (i * Math.PI * 2) / 12 + 0.06;
        const a1 = ((i + 1) * Math.PI * 2) / 12 - 0.06;
        ctx.beginPath();
        ctx.arc(0, 0, baseRadius + 24, a0, a1);
        ctx.stroke();
      }
      ctx.restore();

      // Inner counter-rotating cyan circuit ring
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-time * 0.25);
      ctx.strokeStyle = isListening ? 'rgba(0, 240, 255, 0.55)' : 'rgba(0, 240, 255, 0.25)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([8, 10]);
      ctx.beginPath();
      ctx.arc(0, 0, baseRadius + 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Audio-reactive circular frequency bars
      const barCount = 64;
      for (let i = 0; i < barCount; i++) {
        const angle = (i / barCount) * Math.PI * 2 - Math.PI / 2;
        const energy = isSpeaking
          ? 8 +
            Math.abs(Math.sin(time * 6.5 + i * 0.45)) * 16 +
            Math.abs(Math.cos(time * 10.2 - i * 0.3)) * 10
          : isListening
          ? 4 + Math.abs(Math.sin(time * 3.8 + i * 0.35)) * 9
          : 2 + Math.abs(Math.sin(time * 1.3 + i * 0.2)) * 3;

        const rInner = baseRadius - 2;
        const rOuter = rInner + energy;

        const x1 = cx + Math.cos(angle) * rInner;
        const y1 = cy + Math.sin(angle) * rInner;
        const x2 = cx + Math.cos(angle) * rOuter;
        const y2 = cy + Math.sin(angle) * rOuter;

        const isGoldBar = i % 4 === 0;
        ctx.strokeStyle = isGoldBar
          ? isSpeaking
            ? 'rgba(245, 158, 11, 0.92)'
            : 'rgba(245, 158, 11, 0.42)'
          : isSpeaking || isListening
          ? 'rgba(0, 240, 255, 0.85)'
          : 'rgba(0, 240, 255, 0.32)';
        ctx.lineWidth = isGoldBar ? 2.2 : 1.6;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [persona, isSpeaking, isListening]);

  const eyeScaleY = blinkAmount > 0.5 ? 0.08 : 1;
  const lipGap = mouthOpen * 12;
  const jawDrop = mouthOpen * 3.5;

  return (
    <section
      aria-label="Sovereign AI Avatar Core"
      className="sovereign-surface-elevated rounded-2xl p-5 flex flex-col justify-between relative overflow-hidden"
    >
      {/* Top Bar inside Avatar Card: Persona Switch & Voice State */}
      <div className="flex items-center justify-between gap-3 z-10">
        <div>
          <h2 className="font-display text-lg font-semibold tracking-tight text-white">
            {persona === 'ZURI' ? 'Zuri Sovereign Core' : 'Thabo Sovereign Core'}
          </h2>
          <p className="text-xs text-slate-400">
            {persona === 'ZURI' ? 'Executive Intelligence' : 'Strategic Command'} · {activeLanguage.name}
          </p>
        </div>

        {/* Persona Toggle */}
        <div
          role="group"
          aria-label="Select AI Persona"
          className="inline-flex items-center rounded-lg bg-[#06080D]/90 p-1 border border-slate-800"
        >
          <button
            type="button"
            onClick={() => onPersonaChange('ZURI')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              persona === 'ZURI'
                ? 'bg-[#F59E0B] text-[#06080D]'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            ZURI
          </button>
          <button
            type="button"
            onClick={() => onPersonaChange('THABO')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              persona === 'THABO'
                ? 'bg-[#00F0FF] text-[#06080D]'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            THABO
          </button>
        </div>
      </div>

      {/* Centerpiece Canvas + Layered Afro-Futuristic SVG Portrait */}
      <div className="relative w-full h-[350px] sm:h-[380px] my-2 flex items-center justify-center">
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none"
        />

        <div
          className="relative z-10 w-[260px] h-[310px] flex items-center justify-center"
          style={{ transform: `translateY(${breathOffset.toFixed(2)}px)` }}
        >
          <svg
            viewBox="0 0 320 380"
            className="w-full h-full drop-shadow-[0_16px_32px_rgba(0,0,0,0.75)]"
            role="img"
            aria-label={persona === 'ZURI' ? 'Zuri Afro-futuristic AI Portrait' : 'Thabo Afro-futuristic AI Portrait'}
          >
            <defs>
              <radialGradient id="skinZuri" cx="50%" cy="42%" r="55%">
                <stop offset="0%" stopColor="#7C4D34" />
                <stop offset="55%" stopColor="#52301E" />
                <stop offset="100%" stopColor="#2B170E" />
              </radialGradient>
              <radialGradient id="skinThabo" cx="50%" cy="40%" r="56%">
                <stop offset="0%" stopColor="#6D432C" />
                <stop offset="55%" stopColor="#462819" />
                <stop offset="100%" stopColor="#22120B" />
              </radialGradient>
              <linearGradient id="goldCircuit" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FCD34D" />
                <stop offset="50%" stopColor="#F59E0B" />
                <stop offset="100%" stopColor="#B45309" />
              </linearGradient>
              <linearGradient id="cyanCircuit" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#67E8F9" />
                <stop offset="50%" stopColor="#00F0FF" />
                <stop offset="100%" stopColor="#0891B2" />
              </linearGradient>
              <linearGradient id="mantleObsidian" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#171E2E" />
                <stop offset="50%" stopColor="#0B0F1A" />
                <stop offset="100%" stopColor="#05070C" />
              </linearGradient>
              <radialGradient id="eyeGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="35%" stopColor="#00F0FF" />
                <stop offset="75%" stopColor="#F59E0B" />
                <stop offset="100%" stopColor="#091521" />
              </radialGradient>
              <filter id="softGlow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="2.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Sovereign Back Halo Plate */}
            <circle
              cx="160"
              cy="172"
              r="116"
              fill="#080C15"
              stroke={persona === 'ZURI' ? 'url(#goldCircuit)' : 'url(#cyanCircuit)'}
              strokeWidth="1.2"
              strokeOpacity="0.4"
            />

            {persona === 'ZURI' ? (
              <g id="zuri-portrait">
                {/* Regal Braided Crown Silhouette */}
                <path
                  d="M78 164 C66 112, 88 52, 160 44 C232 52, 254 112, 242 164 L232 220 C215 190, 105 190, 88 220 Z"
                  fill="#0D1017"
                  stroke="url(#goldCircuit)"
                  strokeWidth="1.4"
                />
                {/* Sculpted Crown Braids & Gold Rings */}
                <path
                  d="M96 92 C112 62, 140 50, 160 50 C180 50, 208 62, 224 92"
                  fill="none"
                  stroke="#1E2536"
                  strokeWidth="16"
                  strokeLinecap="round"
                />
                <path
                  d="M84 128 C92 92, 122 68, 160 66 C198 68, 228 92, 236 128"
                  fill="none"
                  stroke="#161C29"
                  strokeWidth="13"
                  strokeLinecap="round"
                />
                {/* Crown Diadem Center Crest */}
                <polygon
                  points="160,34 172,56 160,72 148,56"
                  fill="url(#goldCircuit)"
                  filter="url(#softGlow)"
                />
                <circle cx="160" cy="54" r="4" fill="#00F0FF" />
                <circle cx="114" cy="70" r="3.5" fill="#F59E0B" />
                <circle cx="206" cy="70" r="3.5" fill="#F59E0B" />

                {/* Shoulders & High Sovereign Collar */}
                <path
                  d="M46 368 L68 296 C84 268, 120 258, 160 258 C200 258, 236 268, 252 296 L274 368 Z"
                  fill="url(#mantleObsidian)"
                  stroke="url(#goldCircuit)"
                  strokeWidth="1.6"
                />
                <path
                  d="M98 274 L126 322 L160 338 L194 322 L222 274"
                  fill="none"
                  stroke="url(#cyanCircuit)"
                  strokeWidth="1.6"
                  strokeOpacity="0.85"
                />
                {/* Neck */}
                <path
                  d="M136 226 L132 278 C144 288, 176 288, 188 278 L184 226 Z"
                  fill="url(#skinZuri)"
                />
                {/* Neck Cyber-Collar Rings */}
                <path
                  d="M133 258 Q160 268 187 258"
                  fill="none"
                  stroke="url(#goldCircuit)"
                  strokeWidth="2.2"
                />
                <path
                  d="M131 268 Q160 278 189 268"
                  fill="none"
                  stroke="url(#cyanCircuit)"
                  strokeWidth="1.4"
                />

                {/* Face Silhouette */}
                <path
                  d={`M102 142 C102 104, 128 84, 160 84 C192 84, 218 104, 218 142 C218 180, 206 ${210 + jawDrop}, 182 ${234 + jawDrop} C170 ${245 + jawDrop}, 150 ${245 + jawDrop}, 138 ${234 + jawDrop} C114 ${210 + jawDrop}, 102 180, 102 142 Z`}
                  fill="url(#skinZuri)"
                  stroke="rgba(245, 158, 11, 0.35)"
                  strokeWidth="1"
                />

                {/* Ears & Cybernetic Ear Cuffs */}
                <path d="M101 152 C92 152, 92 178, 103 182" fill="#462717" stroke="url(#goldCircuit)" strokeWidth="1.3" />
                <path d="M219 152 C228 152, 228 178, 217 182" fill="#462717" stroke="url(#goldCircuit)" strokeWidth="1.3" />
                <circle cx="96" cy="172" r="3" fill="#00F0FF" filter="url(#softGlow)" />
                <circle cx="224" cy="172" r="3" fill="#00F0FF" filter="url(#softGlow)" />

                {/* Golden Geometric Facial Circuitry */}
                <path
                  d="M160 88 L160 118 M152 102 L160 110 L168 102"
                  fill="none"
                  stroke="url(#goldCircuit)"
                  strokeWidth="1.4"
                />
                <path
                  d="M108 154 L122 164 L122 188 L136 206"
                  fill="none"
                  stroke="url(#goldCircuit)"
                  strokeWidth="1.3"
                  strokeOpacity="0.9"
                />
                <path
                  d="M212 154 L198 164 L198 188 L184 206"
                  fill="none"
                  stroke="url(#goldCircuit)"
                  strokeWidth="1.3"
                  strokeOpacity="0.9"
                />
                <circle cx="122" cy="164" r="2.2" fill="#00F0FF" />
                <circle cx="198" cy="164" r="2.2" fill="#00F0FF" />
                <path
                  d={`M154 ${228 + jawDrop} L160 ${236 + jawDrop} L166 ${228 + jawDrop}`}
                  fill="none"
                  stroke="url(#cyanCircuit)"
                  strokeWidth="1.3"
                />

                {/* Expressive Arched Eyebrows */}
                <path d="M118 136 Q134 128 148 135" fill="none" stroke="#180D08" strokeWidth="3.4" strokeLinecap="round" />
                <path d="M202 136 Q186 128 172 135" fill="none" stroke="#180D08" strokeWidth="3.4" strokeLinecap="round" />

                {/* Eyes with Smooth Blink & Glowing Cyan/Amber Iris */}
                <g transform={`translate(134, 150) scale(1, ${eyeScaleY})`}>
                  <path d="M-15 0 Q0 -9 15 0 Q0 8 -15 0 Z" fill="#F8FAFC" />
                  <circle cx="0" cy="0" r="6.5" fill="url(#eyeGlow)" />
                  <circle cx="0" cy="0" r="2.8" fill="#06080D" />
                  <circle cx="2" cy="-2" r="1.4" fill="#FFFFFF" />
                  <path d="M-16 0 Q0 -10 16 0" fill="none" stroke="#0B0F17" strokeWidth="2.2" />
                </g>
                <g transform={`translate(186, 150) scale(1, ${eyeScaleY})`}>
                  <path d="M-15 0 Q0 -9 15 0 Q0 8 -15 0 Z" fill="#F8FAFC" />
                  <circle cx="0" cy="0" r="6.5" fill="url(#eyeGlow)" />
                  <circle cx="0" cy="0" r="2.8" fill="#06080D" />
                  <circle cx="2" cy="-2" r="1.4" fill="#FFFFFF" />
                  <path d="M-16 0 Q0 -10 16 0" fill="none" stroke="#0B0F17" strokeWidth="2.2" />
                </g>

                {/* Sculpted Nose */}
                <path
                  d="M160 146 L157 178 Q160 183 163 178"
                  fill="none"
                  stroke="#361C10"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <path
                  d="M151 180 Q160 186 169 180"
                  fill="none"
                  stroke="#361C10"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />

                {/* Animated Lip-Sync Mouth */}
                <g transform={`translate(160, ${205 + jawDrop * 0.4})`}>
                  {/* Mouth Cavity when speaking */}
                  <ellipse
                    cx="0"
                    cy={lipGap * 0.35}
                    rx={14 - mouthOpen * 1.5}
                    ry={Math.max(0.8, lipGap * 0.6)}
                    fill="#160808"
                  />
                  {/* Subtle Voice Core Glow inside Mouth during Speech */}
                  {mouthOpen > 0.15 && (
                    <ellipse
                      cx="0"
                      cy={lipGap * 0.35}
                      rx={8}
                      ry={Math.max(0.6, lipGap * 0.32)}
                      fill="#00F0FF"
                      fillOpacity={0.35 * mouthOpen}
                    />
                  )}
                  {/* Upper Lip */}
                  <path
                    d="M-19 0 Q-9 -6 0 -3 Q9 -6 19 0 Q9 2 0 1 Q-9 2 -19 0 Z"
                    fill="#5C261D"
                    stroke="#3E1711"
                    strokeWidth="0.8"
                  />
                  {/* Lower Lip */}
                  <path
                    d={`M-17 ${lipGap * 0.55} Q0 ${9 + lipGap * 0.8} 17 ${lipGap * 0.55} Q0 ${3 + lipGap * 0.65} -17 ${lipGap * 0.55} Z`}
                    fill="#7A3427"
                    stroke="#4A1B14"
                    strokeWidth="0.8"
                  />
                </g>
              </g>
            ) : (
              <g id="thabo-portrait">
                {/* Architectural Fade & Cybernetic Crown Contour */}
                <path
                  d="M96 136 C96 76, 124 54, 160 54 C196 54, 224 76, 224 136 L216 144 C210 100, 192 84, 160 84 C128 84, 110 100, 104 144 Z"
                  fill="#0D111A"
                  stroke="url(#cyanCircuit)"
                  strokeWidth="1.4"
                />
                {/* Temple Cybernetic Seams */}
                <path
                  d="M104 114 L124 102 L144 102 M216 114 L196 102 L176 102"
                  fill="none"
                  stroke="url(#goldCircuit)"
                  strokeWidth="1.5"
                />

                {/* Sharp Structured Collar & Sovereign Armor Mantle */}
                <path
                  d="M42 368 L62 288 C82 260, 118 252, 160 252 C202 252, 238 260, 258 288 L278 368 Z"
                  fill="url(#mantleObsidian)"
                  stroke="url(#cyanCircuit)"
                  strokeWidth="1.6"
                />
                <path
                  d="M92 268 L112 332 L160 348 L208 332 L228 268"
                  fill="none"
                  stroke="url(#goldCircuit)"
                  strokeWidth="1.8"
                />
                <polygon points="160,308 168,324 160,340 152,324" fill="#00F0FF" filter="url(#softGlow)" />

                {/* Strong Neck */}
                <path
                  d="M130 222 L126 278 C142 290, 178 290, 194 278 L190 222 Z"
                  fill="url(#skinThabo)"
                />
                <path
                  d="M128 256 L160 272 L192 256"
                  fill="none"
                  stroke="url(#cyanCircuit)"
                  strokeWidth="1.6"
                />

                {/* Chiseled Male Jaw & Face */}
                <path
                  d={`M100 138 C100 98, 126 82, 160 82 C194 82, 220 98, 220 138 L216 ${192 + jawDrop * 0.6} L190 ${232 + jawDrop} C176 ${244 + jawDrop}, 144 ${244 + jawDrop}, 130 ${232 + jawDrop} L104 ${192 + jawDrop * 0.6} Z`}
                  fill="url(#skinThabo)"
                  stroke="rgba(0, 240, 255, 0.32)"
                  strokeWidth="1"
                />

                {/* Ears & Neural Transceiver */}
                <path d="M99 150 C90 150, 90 180, 102 184" fill="#3B2014" stroke="url(#cyanCircuit)" strokeWidth="1.4" />
                <path d="M221 150 C230 150, 230 180, 218 184" fill="#3B2014" stroke="url(#cyanCircuit)" strokeWidth="1.4" />
                <rect x="92" y="158" width="5" height="14" rx="2" fill="#F59E0B" />
                <rect x="223" y="158" width="5" height="14" rx="2" fill="#F59E0B" />

                {/* Sleek Gold & Cyan Facial Contours */}
                <path
                  d="M106 146 L118 158 L118 186 L134 212"
                  fill="none"
                  stroke="url(#cyanCircuit)"
                  strokeWidth="1.5"
                />
                <path
                  d="M214 146 L202 158 L202 186 L186 212"
                  fill="none"
                  stroke="url(#cyanCircuit)"
                  strokeWidth="1.5"
                />
                <path
                  d="M148 92 L160 104 L172 92"
                  fill="none"
                  stroke="url(#goldCircuit)"
                  strokeWidth="1.5"
                />
                <circle cx="118" cy="158" r="2.4" fill="#F59E0B" />
                <circle cx="202" cy="158" r="2.4" fill="#F59E0B" />

                {/* Authoritative Straight Eyebrows */}
                <path d="M116 135 L149 139" fill="none" stroke="#120905" strokeWidth="4.2" strokeLinecap="round" />
                <path d="M204 135 L171 139" fill="none" stroke="#120905" strokeWidth="4.2" strokeLinecap="round" />

                {/* Eyes with Blink & Cyan/Amber Cyber Iris */}
                <g transform={`translate(133, 151) scale(1, ${eyeScaleY})`}>
                  <path d="M-15 0 Q0 -8 15 0 Q0 7 -15 0 Z" fill="#F1F5F9" />
                  <circle cx="0" cy="0" r="6.2" fill="url(#eyeGlow)" />
                  <circle cx="0" cy="0" r="2.7" fill="#06080D" />
                  <circle cx="2" cy="-2" r="1.3" fill="#FFFFFF" />
                  <path d="M-16 0 Q0 -9 16 0" fill="none" stroke="#080C12" strokeWidth="2.4" />
                </g>
                <g transform={`translate(187, 151) scale(1, ${eyeScaleY})`}>
                  <path d="M-15 0 Q0 -8 15 0 Q0 7 -15 0 Z" fill="#F1F5F9" />
                  <circle cx="0" cy="0" r="6.2" fill="url(#eyeGlow)" />
                  <circle cx="0" cy="0" r="2.7" fill="#06080D" />
                  <circle cx="2" cy="-2" r="1.3" fill="#FFFFFF" />
                  <path d="M-16 0 Q0 -9 16 0" fill="none" stroke="#080C12" strokeWidth="2.4" />
                </g>

                {/* Defined Nose Bridge */}
                <path
                  d="M160 144 L156 179 Q160 184 164 179"
                  fill="none"
                  stroke="#2C160C"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <path
                  d="M149 181 Q160 187 171 181"
                  fill="none"
                  stroke="#2C160C"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />

                {/* Clean Geometric Beard / Chin Line */}
                <path
                  d={`M122 ${208 + jawDrop * 0.5} Q160 ${244 + jawDrop} 198 ${208 + jawDrop * 0.5}`}
                  fill="none"
                  stroke="#170C07"
                  strokeWidth="3.5"
                  strokeOpacity="0.65"
                  strokeLinecap="round"
                />

                {/* Animated Lip-Sync Mouth */}
                <g transform={`translate(160, ${204 + jawDrop * 0.4})`}>
                  <ellipse
                    cx="0"
                    cy={lipGap * 0.35}
                    rx={15 - mouthOpen * 1.4}
                    ry={Math.max(0.8, lipGap * 0.58)}
                    fill="#140707"
                  />
                  {mouthOpen > 0.15 && (
                    <ellipse
                      cx="0"
                      cy={lipGap * 0.35}
                      rx={8}
                      ry={Math.max(0.6, lipGap * 0.32)}
                      fill="#F59E0B"
                      fillOpacity={0.35 * mouthOpen}
                    />
                  )}
                  <path
                    d="M-19 0 Q-9 -4.5 0 -2 Q9 -4.5 19 0 Q9 2 0 1 Q-9 2 -19 0 Z"
                    fill="#472118"
                    stroke="#2A110B"
                    strokeWidth="0.8"
                  />
                  <path
                    d={`M-17 ${lipGap * 0.52} Q0 ${7.5 + lipGap * 0.78} 17 ${lipGap * 0.52} Q0 ${2.5 + lipGap * 0.6} -17 ${lipGap * 0.52} Z`}
                    fill="#5B2C20"
                    stroke="#33150E"
                    strokeWidth="0.8"
                  />
                </g>
              </g>
            )}
          </svg>
        </div>
      </div>

      {/* Spoken Caption & Hands-Free Sovereign Voice Controls */}
      <div className="space-y-3 z-10 pt-2 border-t border-slate-800/80">
        <div className="min-h-[44px] flex items-center justify-between gap-3 px-3 py-2 rounded-xl bg-[#06080D]/80 border border-slate-800/90">
          <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
            {lastSpokenText || activeLanguage.greeting}
          </p>
          <span className="text-[11px] font-mono text-[#00F0FF] whitespace-nowrap shrink-0">
            {isSpeaking ? 'Speaking' : isListening ? 'Listening' : 'Standby'}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onToggleAlwaysListening}
            disabled={!speechSupported}
            className={`flex-1 min-w-[180px] inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
              alwaysListening
                ? 'bg-[#00F0FF]/15 text-[#00F0FF] border-[#00F0FF]/50'
                : 'bg-slate-900/90 text-slate-300 border-slate-800 hover:text-white hover:border-slate-700'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            <Radio className="w-4 h-4 shrink-0" />
            <span>{alwaysListening ? 'Always-Listening: On' : 'Always-Listening Mode'}</span>
          </button>

          <button
            type="button"
            onClick={onManualMicToggle}
            disabled={!speechSupported}
            aria-label={isListening ? 'Stop Microphone' : 'Speak Command'}
            className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isListening
                ? 'bg-[#F59E0B] text-[#06080D]'
                : 'bg-[#00F0FF] text-[#06080D] hover:bg-[#33F3FF]'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {isListening ? <MicOff className="w-4 h-4 shrink-0" /> : <Mic className="w-4 h-4 shrink-0" />}
            <span>{isListening ? 'Stop Mic' : 'Speak'}</span>
          </button>

          {isSpeaking && (
            <button
              type="button"
              onClick={onStopSpeaking}
              aria-label="Mute Speech"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold bg-slate-900 text-amber-400 border border-amber-500/40 hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <VolumeX className="w-4 h-4 shrink-0" />
              <span>Mute</span>
            </button>
          )}
          {!isSpeaking && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-2 text-[11px] font-mono text-slate-400 whitespace-nowrap shrink-0">
              <Volume2 className="w-3.5 h-3.5 text-[#F59E0B]" />
              <span>{activeLanguage.code}</span>
            </span>
          )}
        </div>
      </div>
    </section>
  );
};
