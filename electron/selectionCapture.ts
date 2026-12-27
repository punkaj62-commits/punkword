import { clipboard } from 'electron';
import { exec } from 'child_process';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

let isCapturing = false;

function runAppleScript(script: string): Promise<string> {
  return new Promise((resolve) => {
    exec(
      `osascript -e ${JSON.stringify(script)}`,
      { timeout: 1500 },
      (err, stdout) => {
        if (err) {
          resolve('');
        } else {
          resolve((stdout || '').trim());
        }
      }
    );
  });
}

/**
 * Tries to read AXSelectedText directly from the frontmost app's focused UI element.
 * Works instantaneously in native macOS apps without touching the clipboard.
 */
async function tryMacAccessibilitySelection(): Promise<string> {
  const script = `
    tell application "System Events"
      set frontApp to first application process whose frontmost is true
      set focusedEl to value of attribute "AXFocusedUIElement" of frontApp
      return value of attribute "AXSelectedText" of focusedEl
    end tell
  `;
  const text = await runAppleScript(script);
  return text.trim();
}

/**
 * Copies selection on macOS by clicking Edit -> Copy first (immune to held
 * Ctrl/Cmd shortcut keys), falling back to key code 8 (Cmd+C) if unavailable.
 */
async function macCopyToClipboard(): Promise<void> {
  const menuScript = `
    tell application "System Events"
      set frontApp to first application process whose frontmost is true
      tell frontApp
        click menu item "Copy" of menu 1 of menu bar item "Edit" of menu bar 1
      end tell
    end tell
  `;
  const ok = await new Promise<boolean>((resolve) => {
    exec(`osascript -e ${JSON.stringify(menuScript)}`, { timeout: 1200 }, (err) => {
      resolve(!err);
    });
  });

  if (!ok) {
    // Wait briefly so physical Ctrl/Cmd modifier keys finish releasing before keystroke
    await sleep(140);
    await runAppleScript(
      'tell application "System Events" to key code 8 using command down'
    );
  }
}

function simulateCopyCommand(): Promise<void> {
  return new Promise((resolve) => {
    if (process.platform === 'darwin') {
      macCopyToClipboard().then(resolve);
    } else if (process.platform === 'win32') {
      exec(
        'powershell -NoProfile -NonInteractive -Command "Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.SendKeys]::SendWait(\'^c\')"',
        () => resolve()
      );
    } else if (process.platform === 'linux') {
      exec('xdotool key --clearmodifiers ctrl+c', () => resolve());
    } else {
      resolve();
    }
  });
}

/**
 * Non-destructively captures the currently selected text in any active OS window.
 * On macOS, tries AXSelectedText first, then menu-based Edit->Copy (ignoring held
 * modifiers), then Cmd+C fallback—always preserving text & image clipboard contents.
 */
export async function captureSelectedText(): Promise<string> {
  if (isCapturing) return '';
  isCapturing = true;

  const previousText = clipboard.readText();
  const previousImage = clipboard.readImage();
  const hasImage = !previousImage.isEmpty();
  const sentinel = `__PUNKWORD_SENTINEL_${Date.now()}__`;

  try {
    if (process.platform === 'darwin') {
      const axText = await tryMacAccessibilitySelection();
      if (axText && axText !== 'missing value') {
        return axText.slice(0, 64);
      }
    }

    clipboard.writeText(sentinel);
    await simulateCopyCommand();

    // Poll clipboard every 30ms (up to 600ms) so slower apps (like MS Word) never miss
    let captured = '';
    for (let i = 0; i < 20; i++) {
      await sleep(30);
      const current = clipboard.readText().trim();
      if (current && current !== sentinel) {
        captured = current;
        break;
      }
    }

    if (!captured) {
      return '';
    }

    return captured.slice(0, 64);
  } catch {
    return '';
  } finally {
    // Restore original clipboard only if we modified it
    if (clipboard.readText() !== previousText) {
      if (hasImage) {
        clipboard.writeImage(previousImage);
      } else if (previousText) {
        clipboard.writeText(previousText);
      } else {
        clipboard.clear();
      }
    }
    isCapturing = false;
  }
}
