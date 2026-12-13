export type SkillSlot = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export const DEFAULT_KEYBINDS: Record<number, string[]> = {
  0: ['Digit1', 'Mouse0'],
  1: ['Digit2', 'KeyQ', 'Mouse2'],
  2: ['Digit3', 'KeyE'],
  3: ['Digit4', 'KeyR'],
  4: ['Digit5', 'KeyF', 'Space'],
  5: ['Digit6', 'KeyC'],
  6: ['Digit7', 'KeyX'],
  7: ['Digit8', 'KeyZ'],
  8: ['Digit9', 'KeyG'],
  9: ['Digit0', 'KeyV'],
};

const STORAGE_KEY = 'titan_battle_keybinds_v1';

let cachedKeybinds: Record<number, string[]> | null = null;
const listeners = new Set<(binds: Record<number, string[]>) => void>();

export function loadKeybinds(): Record<number, string[]> {
  if (cachedKeybinds) return cachedKeybinds;
  if (typeof window === 'undefined') return { ...DEFAULT_KEYBINDS };

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (typeof parsed === 'object' && parsed !== null) {
        const validated: Record<number, string[]> = {};
        for (let i = 0; i <= 9; i++) {
          if (Array.isArray(parsed[i]) && parsed[i].length > 0) {
            validated[i] = parsed[i].filter((c: unknown) => typeof c === 'string');
          } else {
            validated[i] = [...(DEFAULT_KEYBINDS[i] || [])];
          }
        }
        cachedKeybinds = validated;
        return validated;
      }
    }
  } catch {
    // fallback
  }

  cachedKeybinds = JSON.parse(JSON.stringify(DEFAULT_KEYBINDS));
  return cachedKeybinds!;
}

export function saveKeybinds(binds: Record<number, string[]>): void {
  cachedKeybinds = binds;
  try {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(binds));
    }
  } catch {
    // ignore
  }
  for (const listener of listeners) {
    listener(binds);
  }
}

export function resetKeybinds(): Record<number, string[]> {
  const defaults = JSON.parse(JSON.stringify(DEFAULT_KEYBINDS));
  saveKeybinds(defaults);
  return defaults;
}

export function setSlotPrimaryBinding(slot: number, code: string): Record<number, string[]> {
  const current = loadKeybinds();
  const next: Record<number, string[]> = {};
  for (let i = 0; i <= 9; i++) {
    // Remove new binding from any other slots to prevent collisions
    const filtered = (current[i] || []).filter((c) => c !== code);
    next[i] = filtered;
  }
  next[slot] = [code, ...(next[slot] || []).filter((c) => c !== code)];
  saveKeybinds(next);
  return next;
}

export function subscribeKeybinds(cb: (binds: Record<number, string[]>) => void): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function formatKeyDisplay(code: string): string {
  if (!code) return '';
  if (code === 'Mouse0') return 'LMB';
  if (code === 'Mouse1') return 'MMB';
  if (code === 'Mouse2') return 'RMB';
  if (code.startsWith('Digit')) return code.slice(5);
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Numpad')) return 'Num ' + code.slice(6);
  if (code === 'Space') return 'Space';
  if (code === 'ShiftLeft' || code === 'ShiftRight') return 'Shift';
  if (code === 'ControlLeft' || code === 'ControlRight') return 'Ctrl';
  if (code === 'AltLeft' || code === 'AltRight') return 'Alt';
  if (code === 'Tab') return 'Tab';
  if (code === 'CapsLock') return 'Caps';
  return code;
}

export function getKeyHintForSlot(slot: number, binds?: Record<number, string[]>): string {
  const activeBinds = binds || loadKeybinds();
  const slotCodes = activeBinds[slot] || DEFAULT_KEYBINDS[slot] || [];
  if (slotCodes.length === 0) return `Slot ${slot + 1}`;
  return slotCodes.map(formatKeyDisplay).join('/');
}

export function getSlotForKeyCode(code: string, binds?: Record<number, string[]>): number | null {
  const activeBinds = binds || loadKeybinds();
  for (let s = 0; s <= 9; s++) {
    const codes = activeBinds[s];
    if (codes && codes.includes(code)) {
      return s;
    }
  }
  return null;
}
