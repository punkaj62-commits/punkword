import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, Sparkles, Volume2 } from 'lucide-react';
import type { AppSettings, Dialect } from '../types/dictionary';
import { KeycapShowcase } from './KeycapShowcase';

interface OnboardingWizardProps {
  platform: NodeJS.Platform | string;
  initialSettings: AppSettings;
  onComplete: (finalSettings: Partial<AppSettings>) => void;
}

export const OnboardingWizard: React.FC<OnboardingWizardProps> = ({
  platform,
  initialSettings,
  onComplete
}) => {
  const [step, setStep] = useState(0);
  const [dialect, setDialect] = useState<Dialect>(initialSettings.dialect);
  const [launchAtStartup, setLaunchAtStartup] = useState(
    initialSettings.launchAtStartup
  );
  const [sandboxText, setSandboxText] = useState(
    'Highlight "serendipity" here and press your shortcut.'
  );
  const [sandboxWord, setSandboxWord] = useState<string | null>(null);

  const handleSandboxKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const isShortcut =
      (e.ctrlKey && (e.altKey || e.metaKey) && e.key.toLowerCase() === 'w') ||
      e.key === 'Enter';
    if (!isShortcut) return;
    e.preventDefault();
    const el = e.currentTarget;
    const start = el.selectionStart ?? 0;
    const end = el.selectionEnd ?? 0;
    const selected = el.value.slice(start, end).trim() || 'serendipity';
    setSandboxWord(selected.replace(/[^a-zA-Z'-]/g, '') || 'serendipity');
  };

  const next = () => {
    if (step < 3) {
      setStep((s) => s + 1);
    } else {
      onComplete({
        dialect,
        launchAtStartup,
        onboardingCompleted: true
      });
    }
  };

  return (
    <div className="flex flex-col justify-between min-h-[420px] p-5 text-slate-100">
      {/* Progress Dots */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === step
                  ? 'w-5 bg-cyan-400'
                  : i < step
                  ? 'w-2 bg-cyan-400/50'
                  : 'w-2 bg-white/15'
              }`}
            />
          ))}
        </div>
        <span className="text-[11px] font-medium text-slate-400">
          Step {step + 1} of 4
        </span>
      </div>

      {/* Step Content */}
      <div className="my-auto py-4">
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div
              key="step-0"
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col items-center text-center space-y-3"
            >
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                className="relative flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-400/25 to-violet-500/25 border border-white/20 shadow-lg"
              >
                <span className="text-2xl font-black tracking-tight bg-gradient-to-br from-cyan-200 to-violet-200 bg-clip-text text-transparent">
                  P
                </span>
                <Sparkles className="absolute -top-1.5 -right-1.5 w-4 h-4 text-cyan-300" />
              </motion.div>
              <h1 className="text-xl font-bold tracking-tight">
                Welcome to PunkWord
              </h1>
              <p className="text-xs text-slate-300 leading-relaxed max-w-[290px]">
                Instant, zero-friction US &amp; British English definitions
                without ever leaving your active window.
              </p>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              transition={{ duration: 0.2 }}
              className="space-y-3"
            >
              <div className="text-center space-y-1">
                <h2 className="text-base font-bold">Choose Primary Dialect</h2>
                <p className="text-[11px] text-slate-400">
                  You can switch between US &amp; UK anytime with one click.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                {(
                  [
                    {
                      id: 'US' as Dialect,
                      flag: '🇺🇸',
                      title: 'US English',
                      sub: 'color · /ˈkʌl.ɚ/'
                    },
                    {
                      id: 'UK' as Dialect,
                      flag: '🇬🇧',
                      title: 'UK English',
                      sub: 'colour · /ˈkʌl.ə/'
                    }
                  ] as const
                ).map((item) => {
                  const active = dialect === item.id;
                  return (
                    <motion.button
                      key={item.id}
                      type="button"
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setDialect(item.id)}
                      className={`relative flex flex-col items-center p-3.5 rounded-2xl border text-center transition-colors ${
                        active
                          ? 'bg-cyan-400/15 border-cyan-300/50 shadow-lg shadow-cyan-500/10'
                          : 'bg-white/[0.04] border-white/10 hover:bg-white/[0.08]'
                      }`}
                    >
                      {active && (
                        <span className="absolute top-2 right-2 w-4 h-4 rounded-full bg-cyan-400 text-slate-950 flex items-center justify-center">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </span>
                      )}
                      <span className="text-2xl mb-1.5">{item.flag}</span>
                      <span className="text-xs font-semibold">{item.title}</span>
                      <span className="text-[10px] font-mono text-slate-400 mt-0.5">
                        {item.sub}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              transition={{ duration: 0.2 }}
              className="space-y-3.5"
            >
              <div className="text-center space-y-1">
                <h2 className="text-base font-bold">Always Ready in Your Tray</h2>
                <p className="text-[11px] text-slate-400">
                  PunkWord runs silently in the background with near-zero memory.
                </p>
              </div>

              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-white/[0.05] border border-white/10">
                <div>
                  <div className="text-xs font-semibold">
                    Launch PunkWord at system startup?
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    Recommended for instant availability
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={launchAtStartup}
                  onClick={() => setLaunchAtStartup((v) => !v)}
                  className={`relative w-10 h-5 rounded-full transition-colors ${
                    launchAtStartup ? 'bg-cyan-400' : 'bg-white/15'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-slate-950 transition-transform ${
                      launchAtStartup ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-black/30 border border-white/10 text-[11px] text-slate-300">
                <span className="inline-flex items-center justify-center w-5 h-5 rounded bg-white/15 font-bold text-[10px]">
                  P
                </span>
                <span>Lives in your {platform === 'darwin' ? 'Menu Bar' : 'System Tray'}</span>
                <Volume2 className="w-3.5 h-3.5 text-cyan-300 ml-1" />
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step-3"
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              transition={{ duration: 0.2 }}
              className="space-y-3"
            >
              <div className="text-center space-y-1">
                <h2 className="text-base font-bold">Highlight &amp; Summon</h2>
                <p className="text-[11px] text-slate-400">
                  Select any word in any app and press your shortcut:
                </p>
              </div>

              <KeycapShowcase platform={platform} />

              <div className="space-y-1.5">
                <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Try it now (highlight &amp; press shortcut or Enter)
                </label>
                <input
                  type="text"
                  value={sandboxText}
                  onChange={(e) => setSandboxText(e.target.value)}
                  onKeyDown={handleSandboxKeyDown}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.06] border border-white/15 text-xs text-slate-200 focus:outline-none focus:border-cyan-400/60 select-text"
                />
                {sandboxWord && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-2.5 rounded-xl bg-cyan-400/10 border border-cyan-300/30 text-left space-y-0.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-cyan-200">
                        {sandboxWord}
                      </span>
                      <span className="text-[10px] font-mono text-cyan-300/80">
                        {dialect} · /ˌsɛr.ənˈdɪp.ɪ.ti/
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 leading-snug">
                      The occurrence of finding valuable or agreeable things not sought for.
                    </p>
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer CTA */}
      <button
        type="button"
        onClick={next}
        className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 text-slate-950 text-xs font-bold tracking-wide shadow-lg shadow-cyan-500/20 hover:brightness-110 active:scale-[0.99] transition-all"
      >
        <span>{step === 3 ? 'Start Using PunkWord' : 'Continue'}</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
