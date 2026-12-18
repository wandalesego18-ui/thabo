import React, { useEffect, useRef, useState } from 'react';
import { Send, Cpu, Trash2, Sparkles, Loader2 } from 'lucide-react';
import { BRAINS } from '../utils/osData';
import { BrainId, CommandEntry } from '../types/os';

interface OmniCommandFeedProps {
  selectedBrain: BrainId;
  onSelectBrain: (brain: BrainId) => void;
  entries: CommandEntry[];
  isProcessing: boolean;
  onSendCommand: (command: string) => void;
  onClearFeed: () => void;
}

const QUICK_DIRECTIVES = [
  'Build Gov PDF',
  'Export Excel Sheet',
  'Render Sovereign Video',
  'Play Amapiano Beat',
  'Summarize SADC energy grid priorities',
];

export const OmniCommandFeed: React.FC<OmniCommandFeedProps> = ({
  selectedBrain,
  onSelectBrain,
  entries,
  isProcessing,
  onSendCommand,
  onClearFeed,
}) => {
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [entries, isProcessing]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isProcessing) return;
    setInput('');
    onSendCommand(trimmed);
  };

  return (
    <section
      aria-label="Multi-Brain Orchestrator Terminal"
      className="sovereign-surface rounded-2xl p-5 flex flex-col h-full min-h-[500px] max-h-[580px]"
    >
      {/* Header & Multi-Brain Routing Bar */}
      <div className="flex flex-col gap-3 pb-3.5 border-b border-slate-800/80">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-[#00F0FF] shrink-0" />
            <h2 className="font-display text-base font-semibold text-white">
              Multi-Brain Orchestrator
            </h2>
          </div>

          <button
            type="button"
            onClick={onClearFeed}
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Log</span>
          </button>
        </div>

        {/* Visual Brain Selector Badges */}
        <div
          role="group"
          aria-label="Select Orchestrator Brain"
          className="flex items-center gap-1.5 overflow-x-auto pb-1"
        >
          {BRAINS.map((brain) => {
            const active = selectedBrain === brain.id;
            return (
              <button
                key={brain.id}
                type="button"
                onClick={() => onSelectBrain(brain.id)}
                title={brain.specialty}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                  active
                    ? 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/50'
                    : 'bg-[#06080D]/70 text-slate-300 border-slate-800 hover:text-white hover:border-slate-700'
                }`}
              >
                {brain.id}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Command & Intelligence Feed */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto py-4 space-y-3.5 pr-1"
      >
        {entries.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-6">
            <Sparkles className="w-7 h-7 text-[#00F0FF] mb-2" />
            <p className="text-sm font-medium text-slate-200">
              Unified Sovereign Command Terminal
            </p>
            <p className="text-xs text-slate-400 mt-1 max-w-md">
              Speak naturally or enter a directive below to route tasks across brains, generate PDF or Excel files, launch media synthesis, or control paired hardware.
            </p>
          </div>
        ) : (
          entries.map((entry) => {
            const timeLabel = new Date(entry.timestamp).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
            });
            const isUser = entry.role === 'user';
            const isSystem = entry.role === 'system';

            return (
              <div
                key={entry.id}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
              >
                <div className="flex items-center gap-2 text-[11px] text-slate-400 mb-1 px-1">
                  <span className="font-medium text-slate-300">
                    {isUser ? 'Commander' : isSystem ? 'System Action' : entry.brain || selectedBrain}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">{timeLabel}</span>
                  {entry.artifactTag && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#F59E0B]">{entry.artifactTag}</span>
                    </>
                  )}
                </div>

                <div
                  className={`max-w-[90%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    isUser
                      ? 'bg-[#00F0FF]/12 text-slate-100 border border-[#00F0FF]/30'
                      : isSystem
                      ? 'bg-[#F59E0B]/10 text-amber-200 border border-[#F59E0B]/30'
                      : 'bg-[#06080D]/80 text-slate-200 border border-slate-800'
                  }`}
                >
                  {entry.text}
                </div>
              </div>
            );
          })
        )}

        {isProcessing && (
          <div className="flex items-center gap-2 text-xs text-[#00F0FF] px-2">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>Routing directive through {selectedBrain}...</span>
          </div>
        )}
      </div>

      {/* Quick Action Presets + Input Composer */}
      <div className="pt-3 border-t border-slate-800/80 space-y-2.5">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {QUICK_DIRECTIVES.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => onSendCommand(preset)}
              disabled={isProcessing}
              className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-slate-900/90 text-slate-300 border border-slate-800 hover:border-[#00F0FF]/40 hover:text-[#00F0FF] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
            >
              {preset}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Issue directive to ${selectedBrain}...`}
            aria-label="Command input"
            className="flex-1 bg-[#06080D]/90 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#00F0FF]/60"
          />
          <button
            type="submit"
            disabled={!input.trim() || isProcessing}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#00F0FF] text-[#06080D] text-xs font-semibold hover:bg-[#33F3FF] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Execute</span>
          </button>
        </form>
      </div>
    </section>
  );
};
