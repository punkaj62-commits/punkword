import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, Search, Settings, Star, Volume2, WifiOff, X } from 'lucide-react';
import type { Dialect, DictionaryResult } from '../types/dictionary';
import type { ThemeTokens } from '../themes/themes';
import { DialectToggle } from './DialectToggle';

interface LookupCardProps {
  query: string;
  onQueryChange: (q: string) => void;
  onSearch: (word: string) => void;
  dialect: Dialect;
  onDialectChange: (d: Dialect) => void;
  result: DictionaryResult | null;
  loading: boolean;
  error: string | null;
  suggestions: string[];
  theme: ThemeTokens;
  onOpenSettings: () => void;
  onDismiss: () => void;
  history: string[];
  pinnedWords: string[];
  onTogglePin: (word: string) => void;
}

export const LookupCard: React.FC<LookupCardProps> = ({
  query,
  onQueryChange,
  onSearch,
  dialect,
  onDialectChange,
  result,
  loading,
  error,
  suggestions,
  theme,
  onOpenSettings,
  onDismiss,
  history,
  pinnedWords,
  onTogglePin
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const preloadedAudioRef = useRef<HTMLAudioElement | null>(null);
  const [focused, setFocused] = useState(false);
  const [copiedDef, setCopiedDef] = useState(false);
  const [historyIdx, setHistoryIdx] = useState(-1);

  useEffect(() => {
    inputRef.current?.focus();
    const onWinFocus = () => inputRef.current?.focus();
    window.addEventListener('focus', onWinFocus);
    return () => window.removeEventListener('focus', onWinFocus);
  }, []);

  const activeData = result ? (dialect === 'US' ? result.us : result.uk) : null;

  // Preload audio in the background so playback is instant if available
  useEffect(() => {
    preloadedAudioRef.current = null;
    if (!activeData?.audioUrl) return;
    const url = activeData.audioUrl.startsWith('//')
      ? `https:${activeData.audioUrl}`
      : activeData.audioUrl;
    const audio = new Audio(url);
    audio.preload = 'auto';
    preloadedAudioRef.current = audio;
  }, [activeData?.audioUrl]);

  const speakWithSynthesis = (word: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(word);
    const targetLang = dialect === 'US' ? 'en-US' : 'en-GB';
    utter.lang = targetLang;
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice =
      voices.find((v) => v.lang.toLowerCase() === targetLang.toLowerCase()) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('en'));
    if (preferredVoice) {
      utter.voice = preferredVoice;
    }
    window.speechSynthesis.speak(utter);
  };

  const playAudio = () => {
    if (!activeData?.word) return;
    const preloaded = preloadedAudioRef.current;
    if (preloaded && preloaded.readyState >= 3) {
      preloaded.currentTime = 0;
      preloaded.play().catch(() => speakWithSynthesis(activeData.word));
    } else {
      // Instant local TTS with zero network wait
      speakWithSynthesis(activeData.word);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      setHistoryIdx(-1);
      onSearch(query.trim());
    }
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (history.length === 0) return;
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      const nextIdx = Math.min(historyIdx + 1, history.length - 1);
      setHistoryIdx(nextIdx);
      const word = history[nextIdx];
      onQueryChange(word);
      onSearch(word);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx <= 0) {
        setHistoryIdx(-1);
        onQueryChange('');
      } else {
        const nextIdx = historyIdx - 1;
        setHistoryIdx(nextIdx);
        const word = history[nextIdx];
        onQueryChange(word);
        onSearch(word);
      }
    }
  };

  const copyDefinition = () => {
    if (!activeData) return;
    const firstMeaning = activeData.meanings[0];
    const firstDef = firstMeaning?.definitions[0]?.definition ?? '';
    const payload = `${activeData.word} ${activeData.phonetic ? `(${activeData.phonetic}) ` : ''}— ${firstDef}`;
    navigator.clipboard?.writeText(payload).catch(() => {});
    setCopiedDef(true);
    setTimeout(() => setCopiedDef(false), 1500);
  };

  return (
    <div className="flex flex-col max-h-[500px]">
      {/* Top Search Bar */}
      <form
        onSubmit={handleSubmit}
        className="relative flex items-center gap-2 px-3.5 py-2.5 border-b border-white/10"
      >
        {focused && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-x-4 -bottom-px h-px bg-gradient-to-r from-transparent via-cyan-400/70 to-transparent pointer-events-none"
          />
        )}
        <Search className={`w-4 h-4 shrink-0 ${theme.textMuted}`} />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setHistoryIdx(-1);
            onQueryChange(e.target.value);
          }}
          onKeyDown={handleInputKeyDown}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder="Type any word… (↑↓ history)"
          className={`w-full bg-transparent text-sm font-medium focus:outline-none select-text ${theme.textPrimary} placeholder:text-slate-400/60`}
        />
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onOpenSettings}
            title="Settings"
            className={`p-1.5 rounded-lg hover:bg-white/10 transition-colors ${theme.textMuted}`}
          >
            <Settings className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onDismiss}
            title="Close (Esc)"
            className={`p-1.5 rounded-lg hover:bg-white/10 transition-colors ${theme.textMuted}`}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </form>

      {/* Body */}
      <div className="overflow-y-auto px-4 py-3.5 space-y-3">
        {loading && (
          <div className="space-y-2.5 py-1">
            <div className="h-6 w-36 rounded-lg skeleton-shimmer animate-shimmer" />
            <div className="h-3.5 w-24 rounded-md skeleton-shimmer animate-shimmer" />
            <div className="h-12 w-full rounded-xl skeleton-shimmer animate-shimmer mt-2" />
            <div className="h-10 w-5/6 rounded-xl skeleton-shimmer animate-shimmer" />
          </div>
        )}

        {!loading && error && (
          <div className="flex flex-col items-center justify-center py-5 text-center space-y-2.5">
            <WifiOff className={`w-6 h-6 ${theme.textMuted}`} />
            <p className={`text-xs font-medium ${theme.textSecondary}`}>{error}</p>
            {suggestions.length > 0 ? (
              <div className="space-y-1.5 pt-1">
                <p className={`text-[11px] font-medium ${theme.textMuted}`}>
                  Did you mean:
                </p>
                    <div className="flex flex-wrap items-center justify-center gap-1.5">
                  {suggestions.map((item, idx) => (
                    <motion.button
                      key={item}
                      type="button"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: idx * 0.04, type: 'spring', stiffness: 450, damping: 28 }}
                      whileHover={{ scale: 1.06, y: -1 }}
                      whileTap={{ scale: 0.94 }}
                      onClick={() => {
                        onQueryChange(item);
                        onSearch(item);
                      }}
                      className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${theme.chipBg} ${theme.chipHoverBg}`}
                    >
                      {item}
                    </motion.button>
                  ))}
                </div>
              </div>
            ) : (
              <p className={`text-[11px] ${theme.textMuted}`}>
                Check spelling or try another word.
              </p>
            )}
          </div>
        )}

        {!loading && !error && !activeData && (
          <div className="py-5 text-center space-y-2.5">
            <div className="space-y-1">
              <p className={`text-xs font-medium ${theme.textSecondary}`}>
                Highlight any word in any app and press your shortcut
              </p>
              <p className={`text-[11px] ${theme.textMuted}`}>
                Or type a word above and press Enter.
              </p>
            </div>
            {pinnedWords.length > 0 && (
              <div className="pt-1 space-y-1.5">
                <span className={`text-[10px] font-semibold uppercase tracking-wider ${theme.textMuted}`}>
                  Saved Words
                </span>
                <div className="flex flex-wrap justify-center gap-1.5">
                  {pinnedWords.map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => {
                        onQueryChange(w);
                        onSearch(w);
                      }}
                      className={`px-2.5 py-0.5 rounded-full text-[11px] border transition-colors ${theme.chipBg} ${theme.chipHoverBg}`}
                    >
                      ★ {w}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {!loading && !error && activeData && (
          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeData.word}-${dialect}`}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.14 }}
              className="space-y-3"
            >
              {/* Word Header + Dialect Toggle */}
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h1
                      className={`text-xl font-bold tracking-tight ${theme.textPrimary} select-text`}
                    >
                      {activeData.word}
                    </h1>
                    <button
                      type="button"
                      onClick={playAudio}
                      title="Listen"
                      className={`p-1 rounded-full ${theme.accentBg} ${theme.accent} hover:scale-105 active:scale-95 transition-transform`}
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={copyDefinition}
                      title="Copy definition"
                      className={`p-1 rounded-full hover:bg-white/10 transition-colors ${theme.textMuted}`}
                    >
                      {copiedDef ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onTogglePin(activeData.word)}
                      title={pinnedWords.includes(activeData.word) ? 'Unpin word' : 'Save word'}
                      className={`p-1 rounded-full hover:bg-white/10 transition-colors ${
                        pinnedWords.includes(activeData.word) ? 'text-amber-300' : theme.textMuted
                      }`}
                    >
                      <Star
                        className="w-3.5 h-3.5"
                        fill={pinnedWords.includes(activeData.word) ? 'currentColor' : 'none'}
                      />
                    </button>
                  </div>
                  {activeData.phonetic && (
                    <span
                      className={`text-xs font-mono ${theme.textMuted} select-text`}
                    >
                      {activeData.phonetic}
                    </span>
                  )}
                </div>

                <DialectToggle
                  dialect={dialect}
                  onChange={onDialectChange}
                  theme={theme}
                />
              </div>

              {/* Meanings */}
              <div className="space-y-3">
                {activeData.meanings.map((meaning, mIdx) => (
                  <motion.div
                    key={`${meaning.partOfSpeech}-${mIdx}`}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: mIdx * 0.05, duration: 0.18, ease: 'easeOut' }}
                    className="space-y-1.5"
                  >
                    <span
                      className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider ${theme.accentBg} ${theme.accent}`}
                    >
                      {meaning.partOfSpeech}
                    </span>

                    <ol className="space-y-1.5 pl-3.5 list-decimal marker:text-slate-500">
                      {meaning.definitions.map((def, dIdx) => (
                        <li key={dIdx} className="space-y-0.5">
                          <p
                            className={`text-[12.5px] leading-snug ${theme.textSecondary} select-text`}
                          >
                            {def.definition}
                          </p>
                          {(def.examples && def.examples.length > 0
                            ? def.examples
                            : def.example
                            ? [def.example]
                            : []
                          ).map((ex, eIdx) => (
                            <p
                              key={eIdx}
                              className={`text-[11px] italic ${theme.textMuted} select-text`}
                            >
                              • “{ex}”
                            </p>
                          ))}
                        </li>
                      ))}
                    </ol>

                    {meaning.synonyms.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {meaning.synonyms.map((syn) => (
                          <motion.button
                            key={syn}
                            type="button"
                            whileHover={{ scale: 1.06, y: -1 }}
                            whileTap={{ scale: 0.94 }}
                            onClick={() => {
                              onQueryChange(syn);
                              onSearch(syn);
                            }}
                            className={`px-2 py-0.5 rounded-full text-[10.5px] border transition-colors ${theme.chipBg} ${theme.chipHoverBg}`}
                          >
                            {syn}
                          </motion.button>
                        ))}
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
};
