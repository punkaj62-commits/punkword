import type { ThemeId } from '../types/dictionary';

export interface ThemeTokens {
  id: ThemeId;
  name: string;
  description: string;
  isLight: boolean;
  surface: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  accentBg: string;
  pillBg: string;
  pillActiveBg: string;
  pillActiveText: string;
  chipBg: string;
  chipHoverBg: string;
  glowPrimary: string;
  glowSecondary: string;
  previewGradient: string;
}

export const THEMES: Record<ThemeId, ThemeTokens> = {
  'obsidian-glass': {
    id: 'obsidian-glass',
    name: 'Obsidian Glass',
    description: 'Smoked glass with electric cyan & violet rim glow',
    isLight: false,
    surface: 'rgba(13, 16, 23, 0.88)',
    border: 'rgba(255, 255, 255, 0.14)',
    textPrimary: 'text-slate-50',
    textSecondary: 'text-slate-300',
    textMuted: 'text-slate-400',
    accent: 'text-cyan-300',
    accentBg: 'bg-cyan-400/15',
    pillBg: 'bg-white/[0.06]',
    pillActiveBg: 'bg-gradient-to-r from-cyan-400/25 to-violet-500/25 border border-cyan-300/30',
    pillActiveText: 'text-cyan-200',
    chipBg: 'bg-white/[0.06] border-white/10 text-slate-200',
    chipHoverBg: 'hover:bg-cyan-400/15 hover:border-cyan-300/35 hover:text-cyan-100',
    glowPrimary: 'rgba(34, 211, 238, 0.24)',
    glowSecondary: 'rgba(139, 92, 246, 0.22)',
    previewGradient: 'from-slate-950 via-cyan-950/60 to-violet-950/60'
  },
  'frost-light': {
    id: 'frost-light',
    name: 'Frost Light',
    description: 'Crisp white acrylic glass with sky-blue highlights',
    isLight: true,
    surface: 'rgba(248, 250, 252, 0.84)',
    border: 'rgba(15, 23, 42, 0.10)',
    textPrimary: 'text-slate-900',
    textSecondary: 'text-slate-700',
    textMuted: 'text-slate-500',
    accent: 'text-sky-600',
    accentBg: 'bg-sky-500/12',
    pillBg: 'bg-slate-900/[0.06]',
    pillActiveBg: 'bg-white shadow-sm border border-sky-200',
    pillActiveText: 'text-sky-700',
    chipBg: 'bg-slate-900/[0.05] border-slate-900/10 text-slate-700',
    chipHoverBg: 'hover:bg-sky-500/12 hover:border-sky-400/40 hover:text-sky-800',
    glowPrimary: 'rgba(56, 189, 248, 0.25)',
    glowSecondary: 'rgba(99, 102, 241, 0.15)',
    previewGradient: 'from-white via-sky-50 to-slate-100'
  },
  'cyber-aurora': {
    id: 'cyber-aurora',
    name: 'Cyber Aurora',
    description: 'Midnight glass with drifting neon teal & magenta glow',
    isLight: false,
    surface: 'rgba(10, 12, 24, 0.80)',
    border: 'rgba(244, 114, 182, 0.20)',
    textPrimary: 'text-zinc-50',
    textSecondary: 'text-zinc-200',
    textMuted: 'text-zinc-400',
    accent: 'text-teal-300',
    accentBg: 'bg-teal-400/15',
    pillBg: 'bg-white/[0.07]',
    pillActiveBg: 'bg-gradient-to-r from-teal-400/25 to-fuchsia-500/25 border border-teal-300/35',
    pillActiveText: 'text-teal-200',
    chipBg: 'bg-white/[0.06] border-white/10 text-zinc-200',
    chipHoverBg: 'hover:bg-fuchsia-500/20 hover:border-fuchsia-400/40 hover:text-fuchsia-100',
    glowPrimary: 'rgba(45, 212, 191, 0.28)',
    glowSecondary: 'rgba(232, 121, 249, 0.25)',
    previewGradient: 'from-slate-950 via-teal-950/70 to-fuchsia-950/70'
  },
  'amber-mono': {
    id: 'amber-mono',
    name: 'Amber Mono',
    description: 'Warm smoked bronze glass with golden filament glow',
    isLight: false,
    surface: 'rgba(22, 17, 13, 0.82)',
    border: 'rgba(251, 191, 36, 0.18)',
    textPrimary: 'text-amber-50',
    textSecondary: 'text-amber-100/80',
    textMuted: 'text-amber-200/55',
    accent: 'text-amber-300',
    accentBg: 'bg-amber-400/15',
    pillBg: 'bg-amber-100/[0.06]',
    pillActiveBg: 'bg-amber-400/20 border border-amber-300/35',
    pillActiveText: 'text-amber-200',
    chipBg: 'bg-amber-100/[0.06] border-amber-200/10 text-amber-100',
    chipHoverBg: 'hover:bg-amber-400/20 hover:border-amber-300/40 hover:text-amber-50',
    glowPrimary: 'rgba(251, 191, 36, 0.24)',
    glowSecondary: 'rgba(245, 158, 11, 0.16)',
    previewGradient: 'from-stone-950 via-amber-950/60 to-stone-900'
  },
  'minimal-slate': {
    id: 'minimal-slate',
    name: 'Minimal Slate',
    description: 'Matte-gloss neutral charcoal for distraction-free focus',
    isLight: false,
    surface: 'rgba(24, 24, 27, 0.86)',
    border: 'rgba(255, 255, 255, 0.11)',
    textPrimary: 'text-zinc-100',
    textSecondary: 'text-zinc-300',
    textMuted: 'text-zinc-400',
    accent: 'text-zinc-100',
    accentBg: 'bg-white/10',
    pillBg: 'bg-white/[0.05]',
    pillActiveBg: 'bg-white/15 border border-white/20',
    pillActiveText: 'text-white',
    chipBg: 'bg-white/[0.05] border-white/10 text-zinc-300',
    chipHoverBg: 'hover:bg-white/15 hover:border-white/25 hover:text-white',
    glowPrimary: 'rgba(255, 255, 255, 0.08)',
    glowSecondary: 'rgba(161, 161, 170, 0.08)',
    previewGradient: 'from-zinc-900 via-zinc-800 to-zinc-950'
  },
  'emerald-mist': {
    id: 'emerald-mist',
    name: 'Emerald Mist',
    description: 'Deep forest glass with bioluminescent mint glow',
    isLight: false,
    surface: 'rgba(8, 22, 18, 0.82)',
    border: 'rgba(52, 211, 153, 0.18)',
    textPrimary: 'text-emerald-50',
    textSecondary: 'text-emerald-100/85',
    textMuted: 'text-emerald-300/60',
    accent: 'text-emerald-300',
    accentBg: 'bg-emerald-400/15',
    pillBg: 'bg-emerald-100/[0.06]',
    pillActiveBg: 'bg-emerald-400/20 border border-emerald-300/35',
    pillActiveText: 'text-emerald-200',
    chipBg: 'bg-emerald-100/[0.06] border-emerald-200/10 text-emerald-100',
    chipHoverBg: 'hover:bg-emerald-400/20 hover:border-emerald-300/40 hover:text-emerald-50',
    glowPrimary: 'rgba(52, 211, 153, 0.24)',
    glowSecondary: 'rgba(16, 185, 129, 0.18)',
    previewGradient: 'from-emerald-950 via-teal-950/70 to-slate-950'
  },
  'crimson-velvet': {
    id: 'crimson-velvet',
    name: 'Crimson Velvet',
    description: 'Rich burgundy glass with rose-gold rim glow',
    isLight: false,
    surface: 'rgba(24, 10, 16, 0.84)',
    border: 'rgba(251, 113, 133, 0.18)',
    textPrimary: 'text-rose-50',
    textSecondary: 'text-rose-100/85',
    textMuted: 'text-rose-300/60',
    accent: 'text-rose-300',
    accentBg: 'bg-rose-400/15',
    pillBg: 'bg-rose-100/[0.06]',
    pillActiveBg: 'bg-rose-400/20 border border-rose-300/35',
    pillActiveText: 'text-rose-200',
    chipBg: 'bg-rose-100/[0.06] border-rose-200/10 text-rose-100',
    chipHoverBg: 'hover:bg-rose-400/20 hover:border-rose-300/40 hover:text-rose-50',
    glowPrimary: 'rgba(251, 113, 133, 0.24)',
    glowSecondary: 'rgba(244, 63, 94, 0.18)',
    previewGradient: 'from-rose-950 via-red-950/70 to-stone-950'
  },
  'nordic-ice': {
    id: 'nordic-ice',
    name: 'Nordic Ice',
    description: 'Cool arctic slate-blue glass with frost-cyan highlights',
    isLight: false,
    surface: 'rgba(15, 23, 36, 0.82)',
    border: 'rgba(125, 211, 252, 0.18)',
    textPrimary: 'text-sky-50',
    textSecondary: 'text-sky-100/85',
    textMuted: 'text-sky-300/60',
    accent: 'text-sky-300',
    accentBg: 'bg-sky-400/15',
    pillBg: 'bg-sky-100/[0.06]',
    pillActiveBg: 'bg-sky-400/20 border border-sky-300/35',
    pillActiveText: 'text-sky-200',
    chipBg: 'bg-sky-100/[0.06] border-sky-200/10 text-sky-100',
    chipHoverBg: 'hover:bg-sky-400/20 hover:border-sky-300/40 hover:text-sky-50',
    glowPrimary: 'rgba(125, 211, 252, 0.22)',
    glowSecondary: 'rgba(56, 189, 248, 0.16)',
    previewGradient: 'from-slate-900 via-sky-950/70 to-cyan-950'
  },
  'sakura-bloom': {
    id: 'sakura-bloom',
    name: 'Sakura Bloom',
    description: 'Soft translucent blush-ivory glass with cherry-blossom accents',
    isLight: true,
    surface: 'rgba(255, 247, 250, 0.86)',
    border: 'rgba(244, 114, 182, 0.22)',
    textPrimary: 'text-rose-950',
    textSecondary: 'text-rose-900/80',
    textMuted: 'text-rose-700/60',
    accent: 'text-pink-600',
    accentBg: 'bg-pink-500/12',
    pillBg: 'bg-rose-950/[0.06]',
    pillActiveBg: 'bg-white shadow-sm border border-pink-200',
    pillActiveText: 'text-pink-700',
    chipBg: 'bg-rose-950/[0.05] border-rose-900/10 text-rose-900',
    chipHoverBg: 'hover:bg-pink-500/15 hover:border-pink-400/40 hover:text-pink-800',
    glowPrimary: 'rgba(244, 114, 182, 0.22)',
    glowSecondary: 'rgba(251, 113, 133, 0.15)',
    previewGradient: 'from-rose-50 via-pink-100 to-white'
  },
  'midnight-indigo': {
    id: 'midnight-indigo',
    name: 'Midnight Indigo',
    description: 'Cosmic indigo glass with electric lavender & starlight glow',
    isLight: false,
    surface: 'rgba(13, 12, 30, 0.84)',
    border: 'rgba(167, 139, 250, 0.20)',
    textPrimary: 'text-indigo-50',
    textSecondary: 'text-indigo-100/85',
    textMuted: 'text-indigo-300/60',
    accent: 'text-violet-300',
    accentBg: 'bg-violet-400/15',
    pillBg: 'bg-indigo-100/[0.06]',
    pillActiveBg: 'bg-violet-400/20 border border-violet-300/35',
    pillActiveText: 'text-violet-200',
    chipBg: 'bg-indigo-100/[0.06] border-indigo-200/10 text-indigo-100',
    chipHoverBg: 'hover:bg-violet-400/20 hover:border-violet-300/40 hover:text-violet-50',
    glowPrimary: 'rgba(167, 139, 250, 0.26)',
    glowSecondary: 'rgba(99, 102, 241, 0.20)',
    previewGradient: 'from-indigo-950 via-violet-950/70 to-slate-950'
  }
};
