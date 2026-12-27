export type Dialect = 'US' | 'UK';

export type ThemeId =
  | 'obsidian-glass'
  | 'frost-light'
  | 'cyber-aurora'
  | 'amber-mono'
  | 'minimal-slate'
  | 'emerald-mist'
  | 'crimson-velvet'
  | 'nordic-ice'
  | 'sakura-bloom'
  | 'midnight-indigo';

export interface AppSettings {
  dialect: Dialect;
  theme: ThemeId;
  hotkey: string;
  launchAtStartup: boolean;
  onboardingCompleted: boolean;
}

export interface DefinitionItem {
  definition: string;
  example?: string;
  examples?: string[];
  synonyms: string[];
}

export interface MeaningGroup {
  partOfSpeech: string;
  definitions: DefinitionItem[];
  synonyms: string[];
}

export interface DialectData {
  word: string;
  phonetic: string;
  audioUrl?: string;
  meanings: MeaningGroup[];
}

export interface DictionaryResult {
  query: string;
  us: DialectData;
  uk: DialectData;
  source: 'cache' | 'network';
  cachedAt: number;
}

declare global {
  interface Window {
    punkword?: {
      getSettings: () => Promise<AppSettings>;
      updateSettings: (partial: Partial<AppSettings>) => Promise<AppSettings>;
      hideWindow: () => Promise<void>;
      resizeWindow: (height: number) => Promise<void>;
      getPlatform: () => NodeJS.Platform;
      getClipboardText: () => Promise<string>;
      onLookupWord: (callback: (word: string) => void) => () => void;
      onClear: (callback: () => void) => () => void;
      onOpenSettings: (callback: () => void) => () => void;
      onDialectChanged: (callback: (dialect: Dialect) => void) => () => void;
    };
  }
}
