import { clipboard } from 'electron';
import { exec } from 'child_process';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

let isCapturing = false;

interface MacFFI {
  // Accessibility
  AXUIElementCreateSystemWide: () => unknown;
  AXUIElementCopyAttributeValue: (
    element: unknown,
    attribute: unknown,
    outValue: [unknown]
  ) => number;
  CFStringCreateWithCString: (
    alloc: unknown,
    cStr: string,
    encoding: number
  ) => unknown;
  CFGetTypeID: (cf: unknown) => number | bigint;
  CFStringGetTypeID: () => number | bigint;
  CFStringGetLength: (str: unknown) => number;
  CFStringGetCString: (
    str: unknown,
    buf: Buffer,
    bufSize: number,
    encoding: number
  ) => boolean;
  CFRelease: (cf: unknown) => void;
  // CoreGraphics Keyboard Events
  CGEventSourceCreate: (stateID: number) => unknown;
  CGEventCreateKeyboardEvent: (
    source: unknown,
    virtualKey: number,
    keyDown: boolean
  ) => unknown;
  CGEventSetFlags: (event: unknown, flags: number) => void;
  CGEventPost: (tap: number, event: unknown) => void;
}

interface WinFFI {
  keybd_event: (
    bVk: number,
    bScan: number,
    dwFlags: number,
    dwExtraInfo: number
  ) => void;
}

let cachedMacFFI: MacFFI | null | undefined;
let cachedWinFFI: WinFFI | null | undefined;

function getMacFFI(): MacFFI | null {
  if (cachedMacFFI !== undefined) return cachedMacFFI;
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const koffi = require('koffi');
    const appServices = koffi.load(
      '/System/Library/Frameworks/ApplicationServices.framework/ApplicationServices'
    );
    const coreFoundation = koffi.load(
      '/System/Library/Frameworks/CoreFoundation.framework/CoreFoundation'
    );

    cachedMacFFI = {
      AXUIElementCreateSystemWide: appServices.func(
        'void* AXUIElementCreateSystemWide()'
      ),
      AXUIElementCopyAttributeValue: appServices.func(
        'int32_t AXUIElementCopyAttributeValue(void* element, void* attribute, _Out_ void** value)'
      ),
      CFStringCreateWithCString: coreFoundation.func(
        'void* CFStringCreateWithCString(void* alloc, const char* cStr, uint32_t encoding)'
      ),
      CFGetTypeID: coreFoundation.func('uint64_t CFGetTypeID(void* cf)'),
      CFStringGetTypeID: coreFoundation.func('uint64_t CFStringGetTypeID()'),
      CFStringGetLength: coreFoundation.func('long CFStringGetLength(void* str)'),
      CFStringGetCString: coreFoundation.func(
        'bool CFStringGetCString(void* str, _Out_ uint8_t* buf, long bufSize, uint32_t encoding)'
      ),
      CFRelease: coreFoundation.func('void CFRelease(void* cf)'),
      CGEventSourceCreate: appServices.func(
        'void* CGEventSourceCreate(int32_t stateID)'
      ),
      CGEventCreateKeyboardEvent: appServices.func(
        'void* CGEventCreateKeyboardEvent(void* source, uint16_t virtualKey, bool keyDown)'
      ),
      CGEventSetFlags: appServices.func(
        'void CGEventSetFlags(void* event, uint64_t flags)'
      ),
      CGEventPost: appServices.func('void CGEventPost(uint32_t tap, void* event)')
    };
  } catch (err) {
    console.error('Failed to load macOS FFI:', err);
    cachedMacFFI = null;
  }
  return cachedMacFFI;
}

function getWinFFI(): WinFFI | null {
  if (cachedWinFFI !== undefined) return cachedWinFFI;
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const koffi = require('koffi');
    const user32 = koffi.load('user32.dll');
    cachedWinFFI = {
      keybd_event: user32.func(
        'void keybd_event(uint8_t bVk, uint8_t bScan, uint32_t dwFlags, uintptr_t dwExtraInfo)'
      )
    };
  } catch {
    cachedWinFFI = null;
  }
  return cachedWinFFI;
}

/**
 * Tier 1 (macOS): Reads AXSelectedText directly from the focused UI element
 * inside PunkWord.app's own process using ApplicationServices FFI (<1ms).
 */
function tryMacAXSelectedText(): string {
  const mac = getMacFFI();
  if (!mac) return '';

  const kCFStringEncodingUTF8 = 0x08000100;
  let sys: unknown = null;
  let attrFocus: unknown = null;
  let attrSel: unknown = null;
  let focusedEl: unknown = null;
  let selTextRef: unknown = null;

  try {
    sys = mac.AXUIElementCreateSystemWide();
    if (!sys) return '';

    attrFocus = mac.CFStringCreateWithCString(
      null,
      'AXFocusedUIElement',
      kCFStringEncodingUTF8
    );
    const outFocus: [unknown] = [null];
    if (
      mac.AXUIElementCopyAttributeValue(sys, attrFocus, outFocus) !== 0 ||
      !outFocus[0]
    ) {
      return '';
    }
    focusedEl = outFocus[0];

    attrSel = mac.CFStringCreateWithCString(
      null,
      'AXSelectedText',
      kCFStringEncodingUTF8
    );
    const outSel: [unknown] = [null];
    if (
      mac.AXUIElementCopyAttributeValue(focusedEl, attrSel, outSel) !== 0 ||
      !outSel[0]
    ) {
      return '';
    }
    selTextRef = outSel[0];

    if (mac.CFGetTypeID(selTextRef) !== mac.CFStringGetTypeID()) {
      return '';
    }

    const len = mac.CFStringGetLength(selTextRef);
    if (len <= 0) return '';

    const buf = Buffer.alloc(len * 4 + 16);
    if (!mac.CFStringGetCString(selTextRef, buf, buf.length, kCFStringEncodingUTF8)) {
      return '';
    }
    const nul = buf.indexOf(0);
    return buf.subarray(0, nul === -1 ? buf.length : nul).toString('utf8').trim();
  } catch {
    return '';
  } finally {
    if (selTextRef) mac.CFRelease(selTextRef);
    if (focusedEl) mac.CFRelease(focusedEl);
    if (attrSel) mac.CFRelease(attrSel);
    if (attrFocus) mac.CFRelease(attrFocus);
    if (sys) mac.CFRelease(sys);
  }
}

/**
 * Tier 2 (macOS): Posts native CGEvent Cmd+C directly from PunkWord.app's
 * process (no osascript/System Events subprocess), releasing held Ctrl/Option
 * modifiers first so apps like MS Word never see Ctrl+Cmd+C.
 */
async function macNativeCmdC(tap: number): Promise<boolean> {
  const mac = getMacFFI();
  if (!mac) return false;

  const kCGEventSourceStatePrivate = -1;
  const kCGEventFlagMaskCommand = 0x100000;

  let src: unknown = null;
  try {
    src = mac.CGEventSourceCreate(kCGEventSourceStatePrivate);

    const postKey = (keyCode: number, down: boolean, flags: number) => {
      const ev = mac.CGEventCreateKeyboardEvent(src, keyCode, down);
      if (!ev) return;
      mac.CGEventSetFlags(ev, flags);
      mac.CGEventPost(tap, ev);
      mac.CFRelease(ev);
    };

    if (tap === 0) {
      // On HID tap, release potentially held shortcut modifiers first
      for (const kc of [13, 59, 62, 58, 61]) {
        postKey(kc, false, 0);
      }
      await sleep(30);
    }

    // Send pure Cmd+C (on Session tap=1, flags override physical Control key in Chrome)
    postKey(8, true, kCGEventFlagMaskCommand);
    postKey(8, false, kCGEventFlagMaskCommand);
    return true;
  } catch {
    return false;
  } finally {
    if (src) mac.CFRelease(src);
  }
}

async function simulateCopyCommand(attempt = 1): Promise<void> {
  if (process.platform === 'darwin') {
    const tap = attempt === 1 ? 1 : 0; // Attempt 1: kCGSessionEventTap, Attempt 2: kCGHIDEventTap
    const sent = await macNativeCmdC(tap);
    if (!sent) {
      await sleep(120);
      await new Promise<void>((resolve) => {
        exec(
          'osascript -e \'tell application "System Events" to key code 8 using command down\'',
          { timeout: 1500 },
          () => resolve()
        );
      });
    }
    return;
  }

  if (process.platform === 'win32') {
    const win = getWinFFI();
    if (win) {
      const KEYEVENTF_KEYUP = 0x0002;
      const VK_CONTROL = 0x11;
      const VK_MENU = 0x12; // Alt
      const VK_C = 0x43;
      const VK_W = 0x57;
      win.keybd_event(VK_W, 0, KEYEVENTF_KEYUP, 0);
      win.keybd_event(VK_MENU, 0, KEYEVENTF_KEYUP, 0);
      await sleep(20);
      win.keybd_event(VK_CONTROL, 0, 0, 0);
      win.keybd_event(VK_C, 0, 0, 0);
      win.keybd_event(VK_C, 0, KEYEVENTF_KEYUP, 0);
      win.keybd_event(VK_CONTROL, 0, KEYEVENTF_KEYUP, 0);
      return;
    }
    await new Promise<void>((resolve) => {
      exec(
        'powershell -NoProfile -NonInteractive -Command "Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.SendKeys]::SendWait(\'^c\')"',
        () => resolve()
      );
    });
    return;
  }

  if (process.platform === 'linux') {
    await new Promise<void>((resolve) => {
      exec('xdotool key --clearmodifiers ctrl+c', () => resolve());
    });
  }
}

/**
 * Non-destructively captures the currently selected text in any active OS window.
 * Uses native in-process FFI (AXSelectedText + CGEvent Cmd+C on macOS, user32
 * keybd_event on Windows) with zero osascript subprocess overhead.
 */
export async function captureSelectedText(): Promise<string> {
  if (isCapturing) return '';
  isCapturing = true;

  const previousText = clipboard.readText();
  const previousImage = clipboard.readImage();
  const hasImage = !previousImage.isEmpty();
  const sentinel = `__PUNKWORD_SENTINEL_${Date.now()}__`;
  let touchedClipboard = false;

  try {
    if (process.platform === 'darwin') {
      const axText = tryMacAXSelectedText();
      if (axText) {
        return axText.slice(0, 64);
      }
    }

    clipboard.writeText(sentinel);
    touchedClipboard = true;
    await simulateCopyCommand(1);

    // Poll clipboard every 25ms (up to 250ms) for fast Session-tap copy
    let captured = '';
    for (let i = 0; i < 10; i++) {
      await sleep(25);
      const current = clipboard.readText().trim();
      if (current && current !== sentinel) {
        captured = current;
        break;
      }
    }

    // Retry once via HID tap (after fingers have lifted) if Chrome/app didn't copy yet
    if (!captured && process.platform === 'darwin') {
      await simulateCopyCommand(2);
      for (let i = 0; i < 12; i++) {
        await sleep(25);
        const current = clipboard.readText().trim();
        if (current && current !== sentinel) {
          captured = current;
          break;
        }
      }
    }

    if (!captured) {
      return '';
    }

    return captured.slice(0, 64);
  } catch {
    return '';
  } finally {
    if (touchedClipboard) {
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
