import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Check, Coffee, Copy, Keyboard, Mail, Power } from 'lucide-react';
import type { AppSettings, Dialect, ThemeId } from '../types/dictionary';
import { THEMES, type ThemeTokens } from '../themes/themes';

interface SettingsModalProps {
  settings: AppSettings;
  theme: ThemeTokens;
  onUpdate: (partial: Partial<AppSettings>) => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  theme,
  onUpdate,
  onClose
}) => {
  const [recording, setRecording] = useState(false);
  const [copiedField, setCopiedField] = useState<'upi' | 'email' | null>(null);

  const copyText = (text: string, field: 'upi' | 'email') => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 1600);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (!recording) return;
    e.preventDefault();
    e.stopPropagation();

    const parts: string[] = [];
    if (e.ctrlKey) parts.push('Control');
    if (e.altKey) parts.push('Alt');
    if (e.shiftKey) parts.push('Shift');
    if (e.metaKey) parts.push('Command');

    // Use e.code so macOS Option/Alt combos (e.g. Option+W -> '∑') still map to 'W'
    let keyName = '';
    if (e.code.startsWith('Key')) {
      keyName = e.code.slice(3);
    } else if (e.code.startsWith('Digit')) {
      keyName = e.code.slice(5);
    } else if (e.code === 'Space') {
      keyName = 'Space';
    } else if (!['ControlLeft', 'ControlRight', 'AltLeft', 'AltRight', 'ShiftLeft', 'ShiftRight', 'MetaLeft', 'MetaRight'].includes(e.code)) {
      keyName = e.key.toUpperCase();
    }

    if (keyName && parts.length > 0) {
      parts.push(keyName);
      const accelerator = parts.join('+');
      onUpdate({ hotkey: accelerator });
      setRecording(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.16, ease: 'easeOut' }}
      className="flex flex-col gap-3.5 p-4"
    >
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onClose}
          className={`inline-flex items-center gap-1.5 text-xs font-medium ${theme.textSecondary} hover:opacity-80 transition-opacity`}
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back
        </button>
        <span className={`text-xs font-semibold tracking-wide uppercase ${theme.textMuted}`}>
          Settings
        </span>
      </div>

      {/* Theme Picker */}
      <div className="space-y-1.5">
        <label className={`text-[11px] font-semibold uppercase tracking-wider ${theme.textMuted}`}>
          Appearance (10 Themes)
        </label>
        <div className="grid grid-cols-2 gap-1.5 max-h-[210px] overflow-y-auto pr-0.5">
          {(Object.keys(THEMES) as ThemeId[]).map((id) => {
            const t = THEMES[id];
            const active = settings.theme === id;
            return (
              <motion.button
                key={id}
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onUpdate({ theme: id })}
                className={`flex items-center justify-between px-2.5 py-2 rounded-xl border text-left transition-colors ${
                  active
                    ? 'border-cyan-400/50 bg-white/10'
                    : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.07]'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`w-4 h-4 shrink-0 rounded-full bg-gradient-to-br ${t.previewGradient} border border-white/25 shadow-inner`}
                  />
                  <div className="truncate">
                    <div className={`text-[11.5px] font-medium truncate ${theme.textPrimary}`}>
                      {t.name}
                    </div>
                  </div>
                </div>
                {active && (
                  <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 25 }}>
                    <Check className={`w-3 h-3 shrink-0 ${theme.accent}`} />
                  </motion.span>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Default Dialect */}
      <div className="flex items-center justify-between py-1">
        <span className={`text-xs font-medium ${theme.textPrimary}`}>Default Dialect</span>
        <div className="flex gap-1.5">
          {(['US', 'UK'] as Dialect[]).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => onUpdate({ dialect: d })}
              className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                settings.dialect === d
                  ? `${theme.pillActiveBg} ${theme.pillActiveText}`
                  : `border-white/10 ${theme.textMuted} hover:bg-white/5`
              }`}
            >
              {d} English
            </button>
          ))}
        </div>
      </div>

      {/* Hotkey Recorder */}
      <div className="flex items-center justify-between py-1">
        <div className="flex items-center gap-2">
          <Keyboard className={`w-3.5 h-3.5 ${theme.textMuted}`} />
          <span className={`text-xs font-medium ${theme.textPrimary}`}>Global Shortcut</span>
        </div>
        <button
          type="button"
          onClick={() => setRecording(true)}
          onKeyDown={handleKeyDown}
          onBlur={() => setRecording(false)}
          className={`px-2.5 py-1 rounded-lg font-mono text-[11px] border transition-all ${
            recording
              ? 'border-cyan-400 bg-cyan-400/15 text-cyan-200 animate-pulse'
              : `border-white/15 bg-white/[0.05] ${theme.textSecondary} hover:border-white/30`
          }`}
        >
          {recording ? 'Press keys…' : settings.hotkey}
        </button>
      </div>

      {/* Launch at Startup */}
      <div className="flex items-center justify-between py-1">
        <div className="flex items-center gap-2">
          <Power className={`w-3.5 h-3.5 ${theme.textMuted}`} />
          <span className={`text-xs font-medium ${theme.textPrimary}`}>Launch at Startup</span>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={settings.launchAtStartup}
          onClick={() => onUpdate({ launchAtStartup: !settings.launchAtStartup })}
          className={`relative w-9 h-5 rounded-full transition-colors ${
            settings.launchAtStartup ? 'bg-cyan-500' : 'bg-white/15'
          }`}
        >
          <span
            className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
              settings.launchAtStartup ? 'translate-x-4' : 'translate-x-0'
            }`}
          />
        </button>
      </div>

      {/* Support / Buy Me a Coffee */}
      <div className="mt-1 p-3 rounded-xl border border-white/10 bg-white/[0.04] space-y-2">
        <div className="flex items-center gap-1.5">
          <Coffee className={`w-3.5 h-3.5 ${theme.accent}`} />
          <span className={`text-xs font-semibold ${theme.textPrimary}`}>
            Support Pankaj Naringrekar
          </span>
        </div>
        <p className={`text-[10.5px] leading-snug ${theme.textMuted}`}>
          PunkWord is 100% free software. If it helps your workflow, feel free to
          send a coffee or gift card!
        </p>

        <div className="flex flex-col gap-1.5 pt-0.5">
          <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-black/25 border border-white/10">
            <span className={`text-[11px] font-mono ${theme.textSecondary} select-text`}>
              UPI: pankajkyra19@icici
            </span>
            <button
              type="button"
              onClick={() => copyText('pankajkyra19@icici', 'upi')}
              className={`inline-flex items-center gap-1 text-[10px] font-semibold ${theme.accent} hover:opacity-80`}
            >
              {copiedField === 'upi' ? (
                <>
                  <Check className="w-3 h-3" /> Copied
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" /> Copy
                </>
              )}
            </button>
          </div>

          <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-black/25 border border-white/10">
            <a
              href="mailto:punkaj62@gmail.com?subject=PunkWord%20Gift%20%2F%20Coffee"
              className={`inline-flex items-center gap-1.5 text-[11px] ${theme.textSecondary} hover:underline`}
            >
              <Mail className="w-3 h-3" />
              punkaj62@gmail.com
            </a>
            <button
              type="button"
              onClick={() => copyText('punkaj62@gmail.com', 'email')}
              className={`inline-flex items-center gap-1 text-[10px] font-semibold ${theme.accent} hover:opacity-80`}
            >
              {copiedField === 'email' ? (
                <>
                  <Check className="w-3 h-3" /> Copied
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" /> Copy
                </>
              )}
            </button>
          </div>

          <div className="flex flex-col items-center pt-1.5">
            <img
              src="./gpay-qr.jpg"
              alt="Google Pay QR Code for Pankaj Naringrekar"
              className="w-32 h-32 object-cover rounded-xl border border-white/15 shadow-md"
            />
            <span className={`text-[10px] mt-1 ${theme.textMuted}`}>
              Scan with any UPI app
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
