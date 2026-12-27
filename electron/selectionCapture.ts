import { clipboard } from 'electron';
import { exec } from 'child_process';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function simulateCopyCommand(): Promise<void> {
  return new Promise((resolve) => {
    if (process.platform === 'darwin') {
      exec(
        'osascript -e \'tell application "System Events" to keystroke "c" using command down\'',
        () => resolve()
      );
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
 * Saves the user's previous clipboard text, simulates Cmd/Ctrl+C, reads the new
 * selection, and restores the original clipboard content.
 */
export async function captureSelectedText(): Promise<string> {
  const previousText = clipboard.readText();
  const previousImage = clipboard.readImage();
  const hasImage = !previousImage.isEmpty();
  const sentinel = `__PUNKWORD_SENTINEL_${Date.now()}__`;

  try {
    clipboard.writeText(sentinel);
    // Brief settle so user's shortcut modifier keys (Ctrl+Cmd) release before Cmd+C
    await sleep(70);
    await simulateCopyCommand();

    // Poll clipboard every 30ms (up to 450ms) so slower apps/osascript never miss
    let captured = '';
    for (let i = 0; i < 15; i++) {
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

    // Extract single word or short phrase (up to 64 chars)
    return captured.slice(0, 64);
  } catch {
    return '';
  } finally {
    // Restore original clipboard immediately
    if (hasImage) {
      clipboard.writeImage(previousImage);
    } else if (previousText) {
      clipboard.writeText(previousText);
    } else {
      clipboard.clear();
    }
  }
}
