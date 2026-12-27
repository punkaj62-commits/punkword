import { app } from 'electron';
import fs from 'fs';
import path from 'path';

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

const DEFAULT_HOTKEY =
  process.platform === 'darwin' ? 'Control+Command+W' : 'Control+Alt+W';

const DEFAULT_SETTINGS: AppSettings = {
  dialect: 'US',
  theme: 'obsidian-glass',
  hotkey: DEFAULT_HOTKEY,
  launchAtStartup: true,
  onboardingCompleted: false
};

class SettingsStore {
  private filePath: string;
  private data: AppSettings;

  constructor() {
    const userData = app.getPath('userData');
    this.filePath = path.join(userData, 'punkword-settings.json');
    this.data = this.load();
  }

  private load(): AppSettings {
    try {
      if (fs.existsSync(this.filePath)) {
        const raw = fs.readFileSync(this.filePath, 'utf-8');
        return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
      }
    } catch {
      // Fallback to defaults if corrupted
    }
    return { ...DEFAULT_SETTINGS };
  }

  private save(): void {
    try {
      fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
      fs.writeFileSync(this.filePath, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (err) {
      console.error('Failed to save settings:', err);
    }
  }

  getAll(): AppSettings {
    return { ...this.data };
  }

  update(partial: Partial<AppSettings>): AppSettings {
    this.data = { ...this.data, ...partial };
    this.save();
    return this.getAll();
  }
}

export const settingsStore = new SettingsStore();
