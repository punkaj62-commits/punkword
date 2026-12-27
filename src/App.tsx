import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { AppSettings, Dialect, DictionaryResult } from './types/dictionary';
import { THEMES } from './themes/themes';
import { lookupWord, WordNotFoundError } from './services/dictionaryService';
import { LookupCard } from './components/LookupCard';
import { OnboardingWizard } from './components/OnboardingWizard';
import { SettingsModal } from './components/SettingsModal';

const DEFAULT_SETTINGS: AppSettings = {
  dialect: 'US',
  theme: 'obsidian-glass',
  hotkey: 'Control+Alt+W',
  launchAtStartup: true,
  onboardingCompleted: false
};

export const App: React.FC = () => {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [view, setView] = useState<'lookup' | 'settings'>('lookup');
  const [query, setQuery] = useState('');
  const [dialect, setDialect] = useState<Dialect>('US');
  const [result, setResult] = useState<DictionaryResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [history, setHistory] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('punkword_history') || '[]');
    } catch {
      return [];
    }
  });
  const [pinnedWords, setPinnedWords] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('punkword_pins') || '[]');
    } catch {
      return [];
    }
  });
  const [isDismissing, setIsDismissing] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const platform = window.punkword?.getPlatform() ?? 'darwin';
  const theme = THEMES[settings.theme] ?? THEMES['obsidian-glass'];

  const handleSearch = useCallback(async (word: string) => {
    setView('lookup');
    setQuery(word);
    setLoading(true);
    setError(null);
    setSuggestions([]);
    try {
      const data = await lookupWord(word);
      setResult(data);
      const normalized = word.trim().toLowerCase();
      setHistory((prev) => {
        const next = [normalized, ...prev.filter((w) => w !== normalized)].slice(0, 25);
        localStorage.setItem('punkword_history', JSON.stringify(next));
        return next;
      });
    } catch (err) {
      setResult(null);
      if (err instanceof WordNotFoundError) {
        setSuggestions(err.suggestions);
      }
      setError(err instanceof Error ? err.message : 'Lookup failed.');
    } finally {
      setLoading(false);
    }
  }, []);

  const togglePin = useCallback((word: string) => {
    const clean = word.trim().toLowerCase();
    setPinnedWords((prev) => {
      const next = prev.includes(clean)
        ? prev.filter((w) => w !== clean)
        : [clean, ...prev].slice(0, 20);
      localStorage.setItem('punkword_pins', JSON.stringify(next));
      return next;
    });
  }, []);

  const handleDismiss = useCallback(() => {
    setIsDismissing(true);
    setTimeout(() => {
      window.punkword?.hideWindow();
      setIsDismissing(false);
    }, 140);
  }, []);

  useEffect(() => {
    window.punkword?.getSettings().then((loaded) => {
      setSettings(loaded);
      setDialect(loaded.dialect);
    });

    const unsubLookup = window.punkword?.onLookupWord((word) => {
      handleSearch(word);
    });
    const unsubClear = window.punkword?.onClear(() => {
      setView('lookup');
      setQuery('');
      setResult(null);
      setError(null);
      setSuggestions([]);
    });
    const unsubSettings = window.punkword?.onOpenSettings(() => {
      setView('settings');
    });
    const unsubDialect = window.punkword?.onDialectChanged((d) => {
      setDialect(d);
      setSettings((prev) => ({ ...prev, dialect: d }));
    });

    return () => {
      unsubLookup?.();
      unsubClear?.();
      unsubSettings?.();
      unsubDialect?.();
    };
  }, [handleSearch]);

  // Keyboard shortcuts: Esc to dismiss, Tab to toggle US/UK when in lookup view
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (view === 'settings') {
          setView('lookup');
        } else {
          handleDismiss();
        }
      } else if (e.key === 'Tab' && view === 'lookup' && settings.onboardingCompleted) {
        e.preventDefault();
        setDialect((d) => (d === 'US' ? 'UK' : 'US'));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [view, settings.onboardingCompleted, handleDismiss]);

  // Auto-resize Electron window to fit content
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      const height = entries[0]?.contentRect.height;
      if (height && height > 0) {
        window.punkword?.resizeWindow(height + 16);
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  const updateSettings = async (partial: Partial<AppSettings>) => {
    const next = { ...settings, ...partial };
    setSettings(next);
    if (partial.dialect) setDialect(partial.dialect);
    if (window.punkword) {
      const saved = await window.punkword.updateSettings(partial);
      setSettings(saved);
    }
  };

  return (
    <div className="p-2 w-full">
      <motion.div
        ref={containerRef}
        initial={{ opacity: 0, scale: 0.92 }}
        animate={
          isDismissing
            ? { opacity: 0, scale: 0.96, y: 8 }
            : { opacity: 1, scale: 1, y: 0 }
        }
        transition={{
          duration: isDismissing ? 0.14 : 0.2,
          ease: [0.22, 1, 0.36, 1]
        }}
        style={{ backgroundColor: theme.surface }}
        className="relative w-full rounded-2xl glass-surface specular-border gloss-sheen overflow-hidden"
      >
        {/* Ambient drifting glow */}
        <div
          style={{
            background: `radial-gradient(circle at 18% 12%, ${theme.glowPrimary}, transparent 55%), radial-gradient(circle at 85% 85%, ${theme.glowSecondary}, transparent 55%)`
          }}
          className="absolute inset-0 pointer-events-none animate-aurora-drift"
        />

        <div className="relative z-10">
          {!settings.onboardingCompleted ? (
            <OnboardingWizard
              platform={platform}
              initialSettings={settings}
              onComplete={updateSettings}
            />
          ) : (
            <AnimatePresence mode="wait">
              {view === 'settings' ? (
                <SettingsModal
                  key="settings"
                  settings={settings}
                  theme={theme}
                  onUpdate={updateSettings}
                  onClose={() => setView('lookup')}
                />
              ) : (
                <LookupCard
                  key="lookup"
                  query={query}
                  onQueryChange={setQuery}
                  onSearch={handleSearch}
                  dialect={dialect}
                  onDialectChange={setDialect}
                  result={result}
                  loading={loading}
                  error={error}
                  suggestions={suggestions}
                  theme={theme}
                  onOpenSettings={() => setView('settings')}
                  onDismiss={handleDismiss}
                  history={history}
                  pinnedWords={pinnedWords}
                  onTogglePin={togglePin}
                />
              )}
            </AnimatePresence>
          )}
        </div>
      </motion.div>
    </div>
  );
};
