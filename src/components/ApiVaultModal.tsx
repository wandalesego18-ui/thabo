import React, { useState } from 'react';
import { X, KeyRound, Save, Trash2 } from 'lucide-react';
import { ApiVaultConfig } from '../types/os';

interface ApiVaultModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: ApiVaultConfig;
  onSave: (next: ApiVaultConfig) => void;
}

export const ApiVaultModal: React.FC<ApiVaultModalProps> = ({
  isOpen,
  onClose,
  config,
  onSave,
}) => {
  const [draft, setDraft] = useState<ApiVaultConfig>(config);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(draft);
    onClose();
  };

  const handleClear = () => {
    const empty: ApiVaultConfig = {
      lelapaVulavulaKey: '',
      elevenLabsKey: '',
      elevenLabsVoiceId: '',
      openAiWhisperKey: '',
      twilioSid: '',
      twilioToken: '',
      deepSeekKey: '',
      perplexityKey: '',
    };
    setDraft(empty);
    onSave(empty);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="api-vault-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
    >
      <div className="sovereign-surface-elevated w-full max-w-2xl rounded-2xl p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <KeyRound className="w-5 h-5 text-[#F59E0B]" />
            <div>
              <h2 id="api-vault-title" className="font-display text-lg font-semibold text-white">
                External Voice & Telecom API Vault
              </h2>
              <p className="text-xs text-slate-400">
                Optional local browser slots for Lelapa AI (Vulavula), ElevenLabs, Whisper, Twilio, and external routers.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close API Vault"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/70 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Lelapa AI (Vulavula) Token
              </label>
              <input
                type="password"
                value={draft.lelapaVulavulaKey}
                onChange={(e) => setDraft({ ...draft, lelapaVulavulaKey: e.target.value })}
                placeholder="vlv_live_..."
                className="w-full bg-[#06080D] border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-[#00F0FF]/60"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                OpenAI Whisper Key
              </label>
              <input
                type="password"
                value={draft.openAiWhisperKey}
                onChange={(e) => setDraft({ ...draft, openAiWhisperKey: e.target.value })}
                placeholder="sk-..."
                className="w-full bg-[#06080D] border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-[#00F0FF]/60"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                ElevenLabs API Key
              </label>
              <input
                type="password"
                value={draft.elevenLabsKey}
                onChange={(e) => setDraft({ ...draft, elevenLabsKey: e.target.value })}
                placeholder="xi_..."
                className="w-full bg-[#06080D] border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-[#00F0FF]/60"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                ElevenLabs Voice ID
              </label>
              <input
                type="text"
                value={draft.elevenLabsVoiceId}
                onChange={(e) => setDraft({ ...draft, elevenLabsVoiceId: e.target.value })}
                placeholder="21m00Tcm4TlvDq8ikWAM"
                className="w-full bg-[#06080D] border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-[#00F0FF]/60"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Twilio Account SID
              </label>
              <input
                type="text"
                value={draft.twilioSid}
                onChange={(e) => setDraft({ ...draft, twilioSid: e.target.value })}
                placeholder="AC..."
                className="w-full bg-[#06080D] border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-[#00F0FF]/60"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Twilio Auth Token
              </label>
              <input
                type="password"
                value={draft.twilioToken}
                onChange={(e) => setDraft({ ...draft, twilioToken: e.target.value })}
                placeholder="Token..."
                className="w-full bg-[#06080D] border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-[#00F0FF]/60"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                DeepSeek-R1 Optional Key
              </label>
              <input
                type="password"
                value={draft.deepSeekKey}
                onChange={(e) => setDraft({ ...draft, deepSeekKey: e.target.value })}
                placeholder="sk-..."
                className="w-full bg-[#06080D] border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-[#00F0FF]/60"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Perplexity Sonar Optional Key
              </label>
              <input
                type="password"
                value={draft.perplexityKey}
                onChange={(e) => setDraft({ ...draft, perplexityKey: e.target.value })}
                placeholder="pplx-..."
                className="w-full bg-[#06080D] border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-[#00F0FF]/60"
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-red-400 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Keys</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#00F0FF] text-[#06080D] text-xs font-semibold hover:bg-[#33F3FF] transition-colors cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Credentials</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
