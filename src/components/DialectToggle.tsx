import React from 'react';
import { motion } from 'framer-motion';
import type { Dialect } from '../types/dictionary';
import type { ThemeTokens } from '../themes/themes';

interface DialectToggleProps {
  dialect: Dialect;
  onChange: (dialect: Dialect) => void;
  theme: ThemeTokens;
}

export const DialectToggle: React.FC<DialectToggleProps> = ({
  dialect,
  onChange,
  theme
}) => {
  return (
    <div
      className={`relative inline-flex items-center p-0.5 rounded-full ${theme.pillBg} border border-white/10`}
      role="tablist"
      aria-label="English Dialect"
    >
      {(['US', 'UK'] as Dialect[]).map((item) => {
        const active = dialect === item;
        return (
          <button
            key={item}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item)}
            className={`relative z-10 px-2.5 py-0.5 text-[11px] font-semibold tracking-wider rounded-full transition-colors duration-150 ${
              active ? theme.pillActiveText : theme.textMuted
            }`}
          >
            {active && (
              <motion.span
                layoutId="dialect-pill"
                transition={{ type: 'spring', stiffness: 520, damping: 36 }}
                className={`absolute inset-0 rounded-full -z-10 ${theme.pillActiveBg}`}
              />
            )}
            {item}
          </button>
        );
      })}
    </div>
  );
};
