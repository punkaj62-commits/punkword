import { contextBridge, ipcRenderer } from 'electron';
import type { AppSettings, Dialect } from './store';

export interface PunkWordAPI {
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
}

const api: PunkWordAPI = {
  getSettings: () => ipcRenderer.invoke('settings:get'),
  updateSettings: (partial) => ipcRenderer.invoke('settings:update', partial),
  hideWindow: () => ipcRenderer.invoke('window:hide'),
  resizeWindow: (height) => ipcRenderer.invoke('window:resize', height),
  getPlatform: () => process.platform,
  getClipboardText: () => ipcRenderer.invoke('clipboard:read'),
  onLookupWord: (callback) => {
    const listener = (_: Electron.IpcRendererEvent, word: string) => callback(word);
    ipcRenderer.on('punkword:lookup', listener);
    return () => ipcRenderer.removeListener('punkword:lookup', listener);
  },
  onClear: (callback) => {
    const listener = () => callback();
    ipcRenderer.on('punkword:clear', listener);
    return () => ipcRenderer.removeListener('punkword:clear', listener);
  },
  onOpenSettings: (callback) => {
    const listener = () => callback();
    ipcRenderer.on('punkword:open-settings', listener);
    return () => ipcRenderer.removeListener('punkword:open-settings', listener);
  },
  onDialectChanged: (callback) => {
    const listener = (_: Electron.IpcRendererEvent, dialect: Dialect) => callback(dialect);
    ipcRenderer.on('punkword:dialect-changed', listener);
    return () => ipcRenderer.removeListener('punkword:dialect-changed', listener);
  }
};

contextBridge.exposeInMainWorld('punkword', api);
