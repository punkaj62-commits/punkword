import React from 'react';
import { motion } from 'framer-motion';

interface KeycapShowcaseProps {
  platform: NodeJS.Platform | string;
}

export const KeycapShowcase: React.FC<KeycapShowcaseProps> = ({ platform }) => {
  const isMac = platform === 'darwin';
  const keys = isMac ? ['Ctrl', '⌘', 'W'] : ['Ctrl', 'Alt', 'W'];

  return (
    <div className="relative flex flex-col items-center justify-center py-4">
      {/* Ambient pulse glow behind keycaps */}
      <motion.div
        animate={{
          opacity: [0.25, 0.7, 0.25],
          scale: [0.95, 1.08, 0.95]
        }}
        transition={{
          duration: 2.4,
          repeat: Infinity,
          ease: 'easeInOut'
        }}
        className="absolute w-52 h-16 rounded-full bg-gradient-to-r from-cyan-400/30 via-violet-500/30 to-cyan-400/30 blur-xl pointer-events-none"
      />

      <div className="relative flex items-center gap-2.5">
        {keys.map((label, idx) => (
          <React.Fragment key={label}>
            <motion.div
              animate={{
                y: [0, 0, 4, 0, 0],
                boxShadow: [
                  '0 6px 0 0 rgba(15,23,42,0.9), 0 10px 20px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.28)',
                  '0 6px 0 0 rgba(15,23,42,0.9), 0 10px 20px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.28)',
                  '0 2px 0 0 rgba(15,23,42,0.9), 0 4px 12px rgba(34,211,238,0.45), inset 0 1px 0 rgba(255,255,255,0.4)',
                  '0 6px 0 0 rgba(15,23,42,0.9), 0 10px 20px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.28)',
                  '0 6px 0 0 rgba(15,23,42,0.9), 0 10px 20px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.28)'
                ]
              }}
              transition={{
                duration: 2.4,
                repeat: Infinity,
                times: [0, 0.35 + idx * 0.05, 0.48 + idx * 0.05, 0.62 + idx * 0.05, 1],
                ease: 'easeInOut'
              }}
              className="relative flex items-center justify-center min-w-[54px] h-12 px-3.5 rounded-xl bg-gradient-to-b from-slate-700/90 to-slate-900/95 border border-white/20 text-slate-100 font-mono text-sm font-semibold tracking-wide select-none"
            >
              <span className="relative z-10">{label}</span>
              <span className="absolute inset-x-1.5 top-1 h-2 rounded-t-lg bg-white/10 pointer-events-none" />
            </motion.div>
            {idx < keys.length - 1 && (
              <span className="text-slate-400 text-xs font-bold">+</span>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};
