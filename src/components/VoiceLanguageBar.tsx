import React from 'react';
import { Globe, Play } from 'lucide-react';
import { LANGUAGES, QUICK_VOICE_TRIGGERS } from '../utils/osData';
import { LanguageCode } from '../types/os';

interface VoiceLanguageBarProps {
  selectedLanguage: LanguageCode;
  onSelectLanguage: (code: LanguageCode) => void;
  onTriggerVoiceTest: (code: LanguageCode, phrase: string) => void;
}

export const VoiceLanguageBar: React.FC<VoiceLanguageBarProps> = ({
  selectedLanguage,
  onSelectLanguage,
  onTriggerVoiceTest,
}) => {
  return (
    <section
      aria-label="South African & African Multilingual Engine"
      className="sovereign-surface rounded-2xl px-4 py-3 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3"
    >
      {/* Language Selector Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 xl:pb-0">
        <div className="inline-flex items-center gap-1.5 pr-2 text-xs font-medium text-slate-400 whitespace-nowrap shrink-0">
          <Globe className="w-4 h-4 text-[#00F0FF]" />
          <span>Voice Language</span>
        </div>

        <div className="flex items-center gap-1.5">
          {LANGUAGES.map((lang) => {
            const active = selectedLanguage === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => onSelectLanguage(lang.code)}
                title={`${lang.name} (${lang.region})`}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                  active
                    ? 'bg-[#00F0FF]/15 text-[#00F0FF] border-[#00F0FF]/50'
                    : 'bg-[#06080D]/60 text-slate-300 border-slate-800 hover:text-white hover:border-slate-700'
                }`}
              >
                {lang.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Pre-Loaded Voice Triggers */}
      <div className="flex items-center gap-2 overflow-x-auto pt-1 xl:pt-0 border-t xl:border-t-0 border-slate-800/70">
        <span className="text-xs text-slate-400 whitespace-nowrap shrink-0">Voice Tests</span>
        {QUICK_VOICE_TRIGGERS.map((trigger) => (
          <button
            key={trigger.languageCode}
            type="button"
            onClick={() => onTriggerVoiceTest(trigger.languageCode, trigger.phrase)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#F59E0B]/12 text-[#F59E0B] border border-[#F59E0B]/35 hover:bg-[#F59E0B]/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Play className="w-3 h-3 fill-current shrink-0" />
            <span>{trigger.phrase}</span>
          </button>
        ))}
      </div>
    </section>
  );
};
