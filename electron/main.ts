import {
  app,
  BrowserWindow,
  clipboard,
  globalShortcut,
  ipcMain,
  Menu,
  nativeImage,
  screen,
  systemPreferences,
  Tray
} from 'electron';
import path from 'path';
import { captureSelectedText } from './selectionCapture';
import { AppSettings, Dialect, settingsStore } from './store';

let mainWindow: BrowserWindow | null = null;
let tray: Tray | null = null;
let currentHotkey = '';
let isQuitting = false;

const WINDOW_WIDTH = 388;
const DEFAULT_HEIGHT = 460;
const MIN_HEIGHT = 155;
const MAX_HEIGHT = 540;

function createTrayIcon(): Electron.NativeImage {
  // Crisp 18x18 monochrome/glowing PunkWord 'P' emblem as SVG data URL
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 18 18">
      <rect x="1.5" y="1.5" width="15" height="15" rx="4.5" fill="none" stroke="white" stroke-width="1.6"/>
      <path d="M6.2 13V5.2h3.3c1.7 0 2.7.9 2.7 2.4s-1 2.4-2.7 2.4H7.7V13H6.2zm1.5-4.3h1.6c.9 0 1.4-.4 1.4-1.1s-.5-1.1-1.4-1.1H7.7v2.2z" fill="white"/>
    </svg>
  `.trim();
  const dataUrl = `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
  const img = nativeImage.createFromDataURL(dataUrl);
  if (process.platform === 'darwin') {
    img.setTemplateImage(true);
  }
  return img;
}

function positionWindowNearCursor(): void {
  if (!mainWindow) return;
  const cursor = screen.getCursorScreenPoint();
  const display = screen.getDisplayNearestPoint(cursor);
  const { x: waX, y: waY, width: waW, height: waH } = display.workArea;
  const [, winH] = mainWindow.getSize();

  let targetX = Math.round(cursor.x - WINDOW_WIDTH / 2);
  let targetY = Math.round(cursor.y + 18);

  // Keep within active display bounds
  if (targetX < waX + 12) targetX = waX + 12;
  if (targetX + WINDOW_WIDTH > waX + waW - 12) {
    targetX = waX + waW - WINDOW_WIDTH - 12;
  }
  if (targetY + winH > waY + waH - 12) {
    targetY = Math.max(waY + 12, cursor.y - winH - 14);
  }

  mainWindow.setPosition(targetX, targetY, false);
}

function showWindow(word?: string, nearCursor = true): void {
  if (!mainWindow) return;
  if (nearCursor) {
    positionWindowNearCursor();
  } else {
    mainWindow.center();
  }
  mainWindow.show();
  mainWindow.focus();
  if (word) {
    mainWindow.webContents.send('punkword:lookup', word);
  } else if (word === '') {
    mainWindow.webContents.send('punkword:clear');
  }
}

function hideWindow(): void {
  if (mainWindow && mainWindow.isVisible()) {
    const wasFocused = mainWindow.isFocused();
    mainWindow.hide();
    if (process.platform === 'darwin' && wasFocused) {
      app.hide();
    }
  }
}

function registerGlobalHotkey(accelerator: string): boolean {
  if (currentHotkey) {
    globalShortcut.unregister(currentHotkey);
  }
  try {
    const ok = globalShortcut.register(accelerator, async () => {
      if (process.platform === 'darwin' && !systemPreferences.isTrustedAccessibilityClient(false)) {
        systemPreferences.isTrustedAccessibilityClient(true);
      }
      // Ensure PunkWord isn't stealing focus from the target app before capture
      if (mainWindow?.isVisible()) {
        hideWindow();
        await new Promise((r) => setTimeout(r, 40));
      }
      const selected = await captureSelectedText();
      if (selected) {
        showWindow(selected, true);
      } else {
        showWindow('', true);
      }
    });
    if (ok) {
      currentHotkey = accelerator;
    }
    return ok;
  } catch {
    return false;
  }
}

function updateTrayMenu(): void {
  if (!tray) return;
  const settings = settingsStore.getAll();
  const nextDialect: Dialect = settings.dialect === 'US' ? 'UK' : 'US';

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Lookup Clipboard',
      click: () => {
        const text = clipboard.readText().trim().slice(0, 64);
        showWindow(text || undefined, false);
      }
    },
    {
      label: `Switch Default (${settings.dialect} → ${nextDialect})`,
      click: () => {
        const updated = settingsStore.update({ dialect: nextDialect });
        mainWindow?.webContents.send('punkword:dialect-changed', updated.dialect);
        updateTrayMenu();
      }
    },
    { type: 'separator' },
    {
      label: 'Settings',
      click: () => {
        showWindow(undefined, false);
        mainWindow?.webContents.send('punkword:open-settings');
      }
    },
    {
      label: 'Check Updates',
      click: () => {
        showWindow(undefined, false);
      }
    },
    { type: 'separator' },
    {
      label: 'Quit PunkWord',
      click: () => {
        isQuitting = true;
        app.quit();
      }
    }
  ]);

  tray.setContextMenu(contextMenu);
}

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: WINDOW_WIDTH,
    height: DEFAULT_HEIGHT,
    frame: false,
    transparent: true,
    resizable: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    show: false,
    hasShadow: false,
    backgroundColor: '#00000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  if (process.env.VITE_DEV_SERVER_URL || !app.isPackaged) {
    mainWindow.loadURL('http://localhost:5173');
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.on('blur', () => {
    const settings = settingsStore.getAll();
    if (settings.onboardingCompleted) {
      hideWindow();
    }
  });

  mainWindow.on('close', (e) => {
    if (!isQuitting) {
      e.preventDefault();
      hideWindow();
    }
  });

  mainWindow.once('ready-to-show', () => {
    const settings = settingsStore.getAll();
    if (!settings.onboardingCompleted) {
      showWindow(undefined, false);
    }
  });
}

app.whenReady().then(() => {
  if (process.platform === 'darwin' && app.dock) {
    app.dock.hide();
  }

  createWindow();

  tray = new Tray(createTrayIcon());
  tray.setToolTip('PunkWord Dictionary');
  tray.on('click', () => {
    if (mainWindow?.isVisible()) {
      hideWindow();
    } else {
      showWindow(undefined, false);
    }
  });
  updateTrayMenu();

  const settings = settingsStore.getAll();
  registerGlobalHotkey(settings.hotkey);

  if (settings.launchAtStartup) {
    app.setLoginItemSettings({ openAtLogin: true });
  }
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});

// IPC Handlers
ipcMain.handle('settings:get', () => settingsStore.getAll());

ipcMain.handle('settings:update', (_e, partial: Partial<AppSettings>) => {
  const prev = settingsStore.getAll();
  const updated = settingsStore.update(partial);

  if (partial.hotkey && partial.hotkey !== prev.hotkey) {
    registerGlobalHotkey(partial.hotkey);
  }
  if (typeof partial.launchAtStartup === 'boolean') {
    app.setLoginItemSettings({ openAtLogin: partial.launchAtStartup });
  }
  if (partial.dialect && partial.dialect !== prev.dialect) {
    updateTrayMenu();
  }

  return updated;
});

ipcMain.handle('window:hide', () => hideWindow());

ipcMain.handle('window:resize', (_e, height: number) => {
  if (!mainWindow) return;
  const clamped = Math.max(MIN_HEIGHT, Math.min(MAX_HEIGHT, Math.round(height)));
  mainWindow.setSize(WINDOW_WIDTH, clamped, false);
});

ipcMain.handle('clipboard:read', () => clipboard.readText().trim().slice(0, 64));
