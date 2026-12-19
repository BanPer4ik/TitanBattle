import {
  ALL_CHARACTER_IDS,
  buildCompactCharMastery,
  CharMasteryMap,
  getMasteryLevelInfo,
  sanitizeCharMastery,
} from '../data/mastery';
import { findMatchingRestoredRecords } from '../data/restoredPlayers';
import {
  loadFirestoreProfile,
  saveFirestoreProfile,
  type FirestoreLoadResult,
} from '../firebase';
import { CharacterId } from '../types/game';

export interface UserProfile {
  id: string;
  isTelegram: boolean;
  displayName: string;
  username?: string;
  cloudAvailable?: boolean;
}

export interface CloudPlayerProfile {
  coins: number;
  unlockedChars: Record<string, boolean>;
  customNickname?: string;
  tvmanDamage: number;
  juggernautKilledByTvman: boolean;
  tvmanAchievementUnlocked: boolean;
  titanDamage: number;
  juggernautKilledByTitan: boolean;
  titanAchievementUnlocked: boolean;
  speakermanDamage?: number;
  scientistKilledByTitan?: number;
  scientistKilledByTvman?: number;
  gman4KilledAny?: number;
  speakermanAchievementUnlocked?: boolean;
  scientistKilledAny?: number;
  skullKilledAny?: number;
  mafiaAchievementUnlocked?: boolean;
  naGman4ByTvman?: number;
  naGman4ByTitan?: number;
  naGman4BySpeakerman?: number;
  naJuggernautAny?: number;
  naWatchmanAny?: number;
  naDetainerAny?: number;
  naAstroufoAny?: number;
  newAllianceQuestUnlocked?: boolean;
  gbGman4Any?: number;
  gbSciByUsc?: number;
  gbSkullByMafia?: number;
  gBossQuestUnlocked?: boolean;
  ydJuggByTvman?: number;
  ydDetainerAny?: number;
  ydDamageAny?: number;
  ydSciByTvman?: number;
  yourDoomQuestUnlocked?: boolean;
  ighDoomCh2?: number;
  ighDuchess?: number;
  ighJuggernaut?: number;
  iGodHereQuestUnlocked?: boolean;
  atSpeakermanDamage?: number;
  atJuggByTvman?: number;
  atWatchmanAny?: number;
  astroTechQuestUnlocked?: boolean;
  mcWatchmanByAstro?: number;
  mainCharacterQuestUnlocked?: boolean;
  playtimeSeconds?: number;
  charMastery?: Record<string, number>;
  claimedGrantIds?: string[];
  wins?: number;
  x18Fragments?: number;
  genesisCores?: number;
  osZombieUtv?: number;
  osZombieUtsm?: number;
  overSoundQuestUnlocked?: boolean;
  updatedAt: number;
}

export const CLOCKMAN_UNLOCK_PLAYTIME_SECONDS = 3600;
export const NEW_ALLIANCE_SKIP_COST = 35000;
export const G_BOSS_SKIP_COST = 50000;
export const YOUR_DOOM_SKIP_COST = 50000;
export const I_GOD_HERE_SKIP_COST = 99999;
export const ASTRO_TECH_SKIP_COST = 37500;

const VALID_CHARACTER_IDS = new Set([
  'videotaper',
  'brute',
  'titan',
  'pcman',
  'executioner',
  'tvman',
  'speakerman',
  'injured_tvman',
  'clockman',
  'injured_titan',
  'injured_speakerman',
  'mafia',
  'upgrade_scientist',
  'gt5',
  'drillman',
  'watchman_tvman',
  'jeffrey',
  'astro_speakerman',
  'gt_x18',
  'siren_titan',
  'diego',
  'speaker_carrier',
  'magnet_titan',
  'armored_speakerman',
]);

const DEFAULT_CLOUD_BACKEND = 'https://ais-dev-gtaltw4xkg2qdwh5rvhnkl-514645942015.europe-west1.run.app';

const API_BASE = (
  (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_API_BASE) ||
  (typeof window !== 'undefined' && window.location.hostname.toLowerCase().endsWith('.github.io') ? DEFAULT_CLOUD_BACKEND : '')
)
  .toString()
  .trim()
  .replace(/\/+$/, '');

export function apiUrl(pathname: string): string {
  return API_BASE ? `${API_BASE}${pathname}` : pathname;
}

function sanitizeGrantIds(raw: unknown, maxLen: number = 100): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item === 'string' && /^[a-zA-Z0-9_-]{3,48}$/.test(item) && !seen.has(item)) {
      seen.add(item);
      out.push(item);
    }
  }
  return out.slice(-maxLen);
}

interface TelegramCloudStorage {
  setItem: (
    key: string,
    value: string,
    callback?: (error: string | null, success?: boolean) => void
  ) => void;
  getItem: (
    key: string,
    callback: (error: string | null, value?: string) => void
  ) => void;
  getItems: (
    keys: string[],
    callback: (error: string | null, values?: Record<string, string>) => void
  ) => void;
  removeItem: (
    key: string,
    callback?: (error: string | null, success?: boolean) => void
  ) => void;
  getKeys: (
    callback: (error: string | null, keys?: string[]) => void
  ) => void;
}

declare global {
  interface Window {
    Telegram?: {
      WebApp?: {
        initData?: string;
        version?: string;
        isVersionAtLeast?: (version: string) => boolean;
        CloudStorage?: TelegramCloudStorage;
        initDataUnsafe?: {
          user?: {
            id: number;
            first_name?: string;
            last_name?: string;
            username?: string;
            language_code?: string;
          };
          query_id?: string;
          start_param?: string;
          auth_date?: number;
          hash?: string;
        };
        expand?: () => void;
        ready?: () => void;
      };
    };
  }
}

export const CUSTOM_NICKNAME_KEY = 'titan_arena_custom_nickname';
const TG_CLOUD_PROFILE_KEY = 'titan_arena_profile_v1';

export function isTelegramCloudAvailable(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const wa = window.Telegram?.WebApp;
    if (!wa || !wa.CloudStorage) return false;
    if (typeof wa.isVersionAtLeast === 'function' && !wa.isVersionAtLeast('6.9')) {
      return false;
    }
    return typeof wa.CloudStorage.getItem === 'function' && typeof wa.CloudStorage.setItem === 'function';
  } catch {
    return false;
  }
}

type TgCloudReadResult =
  | { status: 'ok'; value: string }
  | { status: 'empty' }
  | { status: 'error' };

function getTelegramCloudItemDetailed(key: string): Promise<TgCloudReadResult> {
  return new Promise((resolve) => {
    if (!isTelegramCloudAvailable()) {
      resolve({ status: 'error' });
      return;
    }
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        resolve({ status: 'error' });
      }
    }, 4500);

    try {
      window.Telegram!.WebApp!.CloudStorage!.getItem(key, (err, value) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        if (err) {
          resolve({ status: 'error' });
        } else if (!value) {
          resolve({ status: 'empty' });
        } else {
          resolve({ status: 'ok', value });
        }
      });
    } catch {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        resolve({ status: 'error' });
      }
    }
  });
}

function setTelegramCloudItem(key: string, value: string): Promise<boolean> {
  return new Promise((resolve) => {
    if (!isTelegramCloudAvailable()) {
      resolve(false);
      return;
    }
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        resolve(false);
      }
    }, 3500);

    try {
      window.Telegram!.WebApp!.CloudStorage!.setItem(key, value, (err, success) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(!err && Boolean(success));
      });
    } catch {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        resolve(false);
      }
    }
  });
}

export function getCustomNickname(): string {
  if (typeof window === 'undefined') return '';
  try {
    return (localStorage.getItem(CUSTOM_NICKNAME_KEY) || '').trim();
  } catch {
    return '';
  }
}

export function setCustomNickname(nickname: string): void {
  if (typeof window === 'undefined') return;
  try {
    const trimmed = nickname.trim().slice(0, 20);
    if (trimmed) {
      localStorage.setItem(CUSTOM_NICKNAME_KEY, trimmed);
    } else {
      localStorage.removeItem(CUSTOM_NICKNAME_KEY);
    }
  } catch {}
}

/**
 * Resolves the current user's profile.
 * If opened inside Telegram WebApp, gets the active Telegram user's ID and name.
 * If opened in standard browser, uses a dedicated unique browser guest ID.
 */
export function getUserProfile(): UserProfile {
  if (typeof window === 'undefined') {
    return { id: 'server', isTelegram: false, displayName: 'Боец', cloudAvailable: false };
  }

  const customNick = getCustomNickname();

  // Auto-expand Telegram WebApp viewport if available
  try {
    window.Telegram?.WebApp?.ready?.();
    window.Telegram?.WebApp?.expand?.();
  } catch {}

  const tgUser = window.Telegram?.WebApp?.initDataUnsafe?.user;
  if (tgUser && tgUser.id) {
    const id = String(tgUser.id);
    const defaultDisplayName = tgUser.username
      ? `@${tgUser.username}`
      : tgUser.first_name
        ? tgUser.first_name
        : `TG#${id.slice(-4)}`;
    return {
      id,
      isTelegram: true,
      displayName: customNick || defaultDisplayName,
      username: tgUser.username,
      cloudAvailable: isTelegramCloudAvailable(),
    };
  }

  // Fallback for standalone browser: isolated unique guest ID stored in localStorage
  let guestId = '';
  try {
    guestId = localStorage.getItem('titan_arena_guest_id') || '';
    if (!guestId) {
      guestId = 'guest_' + Math.random().toString(36).substring(2, 9) + Date.now().toString(36).slice(-4);
      localStorage.setItem('titan_arena_guest_id', guestId);
    }
  } catch {
    guestId = 'guest_local';
  }

  return {
    id: guestId,
    isTelegram: false,
    displayName: customNick || `Гость #${guestId.slice(-4)}`,
    cloudAvailable: false,
  };
}

export function getCoinsStorageKey(userId: string): string {
  return `titan_coins_${userId}`;
}

export function getProfileUpdatedAtKey(userId: string): string {
  return `titan_profile_updated_${userId}`;
}

export function loadLocalUpdatedAt(userId: string): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = localStorage.getItem(getProfileUpdatedAtKey(userId));
    if (raw) {
      const parsed = parseInt(raw, 10);
      if (!isNaN(parsed) && parsed > 0) return parsed;
    }
  } catch {}
  return 0;
}

export function saveLocalUpdatedAt(userId: string, ts: number): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(getProfileUpdatedAtKey(userId), String(ts));
  } catch {}
}

export function hasLocalProfileSaved(userId: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return localStorage.getItem(getCoinsStorageKey(userId)) !== null;
  } catch {
    return false;
  }
}

export function loadLocalCoins(userId: string): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = localStorage.getItem(getCoinsStorageKey(userId));
    if (raw !== null) {
      const parsed = parseInt(raw, 10);
      if (!isNaN(parsed) && parsed >= 0) return parsed;
    }
  } catch {}
  return 0;
}

export function saveLocalCoins(userId: string, amount: number) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(getCoinsStorageKey(userId), String(Math.max(0, amount)));
  } catch {}
}

export function getUnlockedCharsStorageKey(userId: string): string {
  return `titan_unlocked_chars_${userId}`;
}

export function loadUnlockedChars(userId: string): Record<string, boolean> {
  if (typeof window === 'undefined') return { videotaper: true, brute: true };
  try {
    const raw = localStorage.getItem(getUnlockedCharsStorageKey(userId));
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return { videotaper: true, brute: true, ...parsed };
      }
    }
  } catch {}
  return { videotaper: true, brute: true };
}

export function saveUnlockedChars(userId: string, unlocked: Record<string, boolean>) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(getUnlockedCharsStorageKey(userId), JSON.stringify({ videotaper: true, brute: true, ...unlocked }));
  } catch {}
}

export function getTvmanDamageStorageKey(userId: string): string {
  return `titan_tvman_damage_${userId}`;
}

export function getJuggernautKilledStorageKey(userId: string): string {
  return `titan_juggernaut_killed_tvman_${userId}`;
}

export function getAchievementStorageKey(userId: string): string {
  return `titan_achievement_tv_master_${userId}`;
}

export function getTitanDamageStorageKey(userId: string): string {
  return `titan_titan_damage_${userId}`;
}

export function getDetainerKilledStorageKey(userId: string): string {
  return `titan_detainer_killed_titan_${userId}`;
}

export function getInjuredTitanAchievementStorageKey(userId: string): string {
  return `titan_achievement_injured_titan_${userId}`;
}

export function loadTvmanDamage(userId: string): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = localStorage.getItem(getTvmanDamageStorageKey(userId));
    if (raw) {
      const parsed = parseInt(raw, 10);
      if (!isNaN(parsed)) return parsed;
    }
  } catch {}
  return 0;
}

export function saveTvmanDamage(userId: string, amount: number): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(getTvmanDamageStorageKey(userId), String(Math.max(0, Math.round(amount))));
  } catch {}
}

export function addTvmanDamage(userId: string, amount: number): number {
  if (typeof window === 'undefined') return 0;
  try {
    const current = loadTvmanDamage(userId);
    const next = current + Math.max(0, amount);
    localStorage.setItem(getTvmanDamageStorageKey(userId), String(next));
    return next;
  } catch {
    return 0;
  }
}

export function getX18FragmentsStorageKey(userId: string): string {
  return `titan_x18_fragments_${userId}`;
}

export function loadX18Fragments(userId: string): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = localStorage.getItem(getX18FragmentsStorageKey(userId));
    if (raw) {
      const parsed = parseInt(raw, 10);
      if (!isNaN(parsed)) return Math.max(0, parsed);
    }
  } catch {}
  return 0;
}

export function saveX18Fragments(userId: string, amount: number): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(getX18FragmentsStorageKey(userId), String(Math.max(0, Math.round(amount))));
  } catch {}
}

export function addX18Fragments(userId: string, amount: number): number {
  if (typeof window === 'undefined') return 0;
  try {
    const current = loadX18Fragments(userId);
    const next = current + Math.max(0, Math.round(amount));
    localStorage.setItem(getX18FragmentsStorageKey(userId), String(next));
    return next;
  } catch {
    return 0;
  }
}

export function isJuggernautKilledByTvman(userId: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return localStorage.getItem(getJuggernautKilledStorageKey(userId)) === 'true';
  } catch {
    return false;
  }
}

export function markJuggernautKilledByTvman(userId: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(getJuggernautKilledStorageKey(userId), 'true');
  } catch {}
}

export function isTvmanAchievementUnlocked(userId: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (localStorage.getItem(getAchievementStorageKey(userId)) === 'true') return true;
    return loadTvmanDamage(userId) >= 6500 && isJuggernautKilledByTvman(userId);
  } catch {
    return false;
  }
}

export function unlockTvmanAchievement(userId: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(getAchievementStorageKey(userId), 'true');
  } catch {}
}

export function loadTitanDamage(userId: string): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = localStorage.getItem(getTitanDamageStorageKey(userId));
    if (raw) {
      const parsed = parseInt(raw, 10);
      if (!isNaN(parsed)) return parsed;
    }
  } catch {}
  return 0;
}

export function addTitanDamage(userId: string, amount: number): number {
  if (typeof window === 'undefined') return 0;
  try {
    const current = loadTitanDamage(userId);
    const next = current + Math.max(0, amount);
    localStorage.setItem(getTitanDamageStorageKey(userId), String(next));
    return next;
  } catch {
    return 0;
  }
}

export function isDetainerKilledByTitan(userId: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return localStorage.getItem(getDetainerKilledStorageKey(userId)) === 'true';
  } catch {
    return false;
  }
}

export function markDetainerKilledByTitan(userId: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(getDetainerKilledStorageKey(userId), 'true');
  } catch {}
}

export function isInjuredTitanAchievementUnlocked(userId: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (localStorage.getItem(getInjuredTitanAchievementStorageKey(userId)) === 'true') return true;
    return loadTitanDamage(userId) >= 6500 && isDetainerKilledByTitan(userId);
  } catch {
    return false;
  }
}

export function unlockInjuredTitanAchievement(userId: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(getInjuredTitanAchievementStorageKey(userId), 'true');
  } catch {}
}

export function getSpeakermanDamageStorageKey(userId: string): string {
  return `titan_speakerman_damage_${userId}`;
}

export function getScientistKilledTitanStorageKey(userId: string): string {
  return `titan_scientist_killed_titan_${userId}`;
}

export function getScientistKilledTvmanStorageKey(userId: string): string {
  return `titan_scientist_killed_tvman_${userId}`;
}

export function getGman4KilledAnyStorageKey(userId: string): string {
  return `titan_gman4_killed_any_${userId}`;
}

export function getInjuredSpeakermanAchievementStorageKey(userId: string): string {
  return `titan_achievement_injured_speakerman_${userId}`;
}

export function getScientistKilledAnyStorageKey(userId: string): string {
  return `titan_scientist_killed_any_${userId}`;
}

export function getSkullKilledAnyStorageKey(userId: string): string {
  return `titan_skull_killed_any_${userId}`;
}

export function getMafiaAchievementStorageKey(userId: string): string {
  return `titan_achievement_mafia_${userId}`;
}

export function loadSpeakermanDamage(userId: string): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = localStorage.getItem(getSpeakermanDamageStorageKey(userId));
    if (raw) {
      const parsed = parseInt(raw, 10);
      if (!isNaN(parsed)) return parsed;
    }
  } catch {}
  return 0;
}

export function addSpeakermanDamage(userId: string, amount: number): number {
  if (typeof window === 'undefined') return 0;
  try {
    const current = loadSpeakermanDamage(userId);
    const next = current + Math.max(0, amount);
    localStorage.setItem(getSpeakermanDamageStorageKey(userId), String(next));
    return next;
  } catch {
    return 0;
  }
}

export function loadScientistKilledByTitan(userId: string): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = localStorage.getItem(getScientistKilledTitanStorageKey(userId));
    if (raw) {
      const parsed = parseInt(raw, 10);
      if (!isNaN(parsed)) return parsed;
    }
  } catch {}
  return 0;
}

export function addScientistKilledByTitan(userId: string, count: number = 1): number {
  if (typeof window === 'undefined') return 0;
  try {
    const cur = loadScientistKilledByTitan(userId);
    const next = cur + count;
    localStorage.setItem(getScientistKilledTitanStorageKey(userId), String(next));
    return next;
  } catch {
    return 0;
  }
}

export function loadScientistKilledByTvman(userId: string): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = localStorage.getItem(getScientistKilledTvmanStorageKey(userId));
    if (raw) {
      const parsed = parseInt(raw, 10);
      if (!isNaN(parsed)) return parsed;
    }
  } catch {}
  return 0;
}

export function addScientistKilledByTvman(userId: string, count: number = 1): number {
  if (typeof window === 'undefined') return 0;
  try {
    const cur = loadScientistKilledByTvman(userId);
    const next = cur + count;
    localStorage.setItem(getScientistKilledTvmanStorageKey(userId), String(next));
    return next;
  } catch {
    return 0;
  }
}

export function loadGman4KilledAny(userId: string): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = localStorage.getItem(getGman4KilledAnyStorageKey(userId));
    if (raw) {
      const parsed = parseInt(raw, 10);
      if (!isNaN(parsed)) return parsed;
    }
  } catch {}
  return 0;
}

export function addGman4KilledAny(userId: string, count: number = 1): number {
  if (typeof window === 'undefined') return 0;
  try {
    const cur = loadGman4KilledAny(userId);
    const next = cur + count;
    localStorage.setItem(getGman4KilledAnyStorageKey(userId), String(next));
    return next;
  } catch {
    return 0;
  }
}

export function isInjuredSpeakermanAchievementUnlocked(userId: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (localStorage.getItem(getInjuredSpeakermanAchievementStorageKey(userId)) === 'true') return true;
    return (
      loadScientistKilledByTitan(userId) >= 2 &&
      loadScientistKilledByTvman(userId) >= 5 &&
      loadGman4KilledAny(userId) >= 5 &&
      loadSpeakermanDamage(userId) >= 10000
    );
  } catch {
    return false;
  }
}

export function unlockInjuredSpeakermanAchievement(userId: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(getInjuredSpeakermanAchievementStorageKey(userId), 'true');
  } catch {}
}

export function loadScientistKilledAny(userId: string): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = localStorage.getItem(getScientistKilledAnyStorageKey(userId));
    if (raw) {
      const parsed = parseInt(raw, 10);
      if (!isNaN(parsed) && parsed >= 0) return parsed;
    }
  } catch {}
  return 0;
}

export function addScientistKilledAny(userId: string, count: number = 1): number {
  if (typeof window === 'undefined') return 0;
  try {
    const cur = loadScientistKilledAny(userId);
    const next = cur + Math.max(0, Math.floor(count));
    localStorage.setItem(getScientistKilledAnyStorageKey(userId), String(next));
    return next;
  } catch {
    return 0;
  }
}

export function loadSkullKilledAny(userId: string): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = localStorage.getItem(getSkullKilledAnyStorageKey(userId));
    if (raw) {
      const parsed = parseInt(raw, 10);
      if (!isNaN(parsed) && parsed >= 0) return parsed;
    }
  } catch {}
  return 0;
}

export function addSkullKilledAny(userId: string, count: number = 1): number {
  if (typeof window === 'undefined') return 0;
  try {
    const cur = loadSkullKilledAny(userId);
    const next = cur + Math.max(0, Math.floor(count));
    localStorage.setItem(getSkullKilledAnyStorageKey(userId), String(next));
    return next;
  } catch {
    return 0;
  }
}

export function getWinsStorageKey(userId: string): string {
  return `titan_wins_${userId}`;
}

export function loadLocalWins(userId: string): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = localStorage.getItem(getWinsStorageKey(userId));
    if (raw !== null) {
      const parsed = parseInt(raw, 10);
      if (!isNaN(parsed) && parsed >= 0) return parsed;
    }
  } catch {}
  // Default historical wins computed from boss kill achievements
  const gman = loadGman4KilledAny(userId);
  const sci = loadScientistKilledAny(userId);
  const skull = loadSkullKilledAny(userId);
  const detainer = isDetainerKilledByTitan(userId) ? 1 : 0;
  const jugg = isJuggernautKilledByTvman(userId) ? 1 : 0;
  return gman + sci + skull + detainer + jugg;
}

export function saveLocalWins(userId: string, count: number): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(getWinsStorageKey(userId), String(Math.max(0, Math.floor(count))));
  } catch {}
}

export function incrementLocalWins(userId: string, count: number = 1): number {
  const cur = loadLocalWins(userId);
  const next = cur + Math.max(1, Math.floor(count));
  saveLocalWins(userId, next);
  return next;
}

export function isMafiaAchievementUnlocked(userId: string, hasExecutionerOverride?: boolean): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (localStorage.getItem(getMafiaAchievementStorageKey(userId)) === 'true') return true;
    const hasExec =
      hasExecutionerOverride !== undefined
        ? hasExecutionerOverride
        : Boolean(loadUnlockedChars(userId).executioner);
    return hasExec && loadScientistKilledAny(userId) >= 2 && loadSkullKilledAny(userId) >= 5;
  } catch {
    return false;
  }
}

export function unlockMafiaAchievement(userId: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(getMafiaAchievementStorageKey(userId), 'true');
  } catch {}
}

export function getNaGman4ByTvmanKey(userId: string): string {
  return `titan_na_gman4_tvman_${userId}`;
}
export function getNaGman4ByTitanKey(userId: string): string {
  return `titan_na_gman4_titan_${userId}`;
}
export function getNaGman4BySpeakermanKey(userId: string): string {
  return `titan_na_gman4_speakerman_${userId}`;
}
export function getNaJuggernautAnyKey(userId: string): string {
  return `titan_na_juggernaut_any_${userId}`;
}
export function getNaWatchmanAnyKey(userId: string): string {
  return `titan_na_watchman_any_${userId}`;
}
export function getNaDetainerAnyKey(userId: string): string {
  return `titan_na_detainer_any_${userId}`;
}
export function getNaAstroufoAnyKey(userId: string): string {
  return `titan_na_astroufo_any_${userId}`;
}
export function getNewAllianceQuestStorageKey(userId: string): string {
  return `titan_quest_new_alliance_${userId}`;
}

function loadIntKey(key: string): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = parseInt(raw, 10);
      if (!isNaN(parsed) && parsed >= 0) return parsed;
    }
  } catch {}
  return 0;
}

function addIntKey(key: string, count: number = 1): number {
  if (typeof window === 'undefined') return 0;
  try {
    const cur = loadIntKey(key);
    const next = cur + Math.max(0, Math.floor(count));
    localStorage.setItem(key, String(next));
    return next;
  } catch {
    return 0;
  }
}

export function loadNaGman4ByTvman(userId: string): number {
  return loadIntKey(getNaGman4ByTvmanKey(userId));
}
export function addNaGman4ByTvman(userId: string, count: number = 1): number {
  return addIntKey(getNaGman4ByTvmanKey(userId), count);
}
export function loadNaGman4ByTitan(userId: string): number {
  return loadIntKey(getNaGman4ByTitanKey(userId));
}
export function addNaGman4ByTitan(userId: string, count: number = 1): number {
  return addIntKey(getNaGman4ByTitanKey(userId), count);
}
export function loadNaGman4BySpeakerman(userId: string): number {
  return loadIntKey(getNaGman4BySpeakermanKey(userId));
}
export function addNaGman4BySpeakerman(userId: string, count: number = 1): number {
  return addIntKey(getNaGman4BySpeakermanKey(userId), count);
}
export function loadNaJuggernautAny(userId: string): number {
  return loadIntKey(getNaJuggernautAnyKey(userId));
}
export function addNaJuggernautAny(userId: string, count: number = 1): number {
  return addIntKey(getNaJuggernautAnyKey(userId), count);
}
export function loadNaWatchmanAny(userId: string): number {
  return loadIntKey(getNaWatchmanAnyKey(userId));
}
export function addNaWatchmanAny(userId: string, count: number = 1): number {
  return addIntKey(getNaWatchmanAnyKey(userId), count);
}
export function loadNaDetainerAny(userId: string): number {
  return loadIntKey(getNaDetainerAnyKey(userId));
}
export function addNaDetainerAny(userId: string, count: number = 1): number {
  return addIntKey(getNaDetainerAnyKey(userId), count);
}
export function loadNaAstroufoAny(userId: string): number {
  return loadIntKey(getNaAstroufoAnyKey(userId));
}
export function addNaAstroufoAny(userId: string, count: number = 1): number {
  return addIntKey(getNaAstroufoAnyKey(userId), count);
}

export function isNewAllianceQuestUnlocked(userId: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (localStorage.getItem(getNewAllianceQuestStorageKey(userId)) === 'true') return true;
    return (
      loadNaGman4ByTvman(userId) >= 3 &&
      loadNaGman4ByTitan(userId) >= 3 &&
      loadNaGman4BySpeakerman(userId) >= 3 &&
      loadNaJuggernautAny(userId) >= 2 &&
      loadNaWatchmanAny(userId) >= 1 &&
      loadNaDetainerAny(userId) >= 5 &&
      loadNaAstroufoAny(userId) >= 1
    );
  } catch {
    return false;
  }
}

export function unlockNewAllianceQuest(userId: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(getNewAllianceQuestStorageKey(userId), 'true');
  } catch {}
}

export function isUpgradeScientistUnlocked(userId: string, hasExecutionerOverride?: boolean): boolean {
  if (typeof window === 'undefined') return false;
  if (loadUnlockedChars(userId).upgrade_scientist) return true;
  return (
    isNewAllianceQuestUnlocked(userId) &&
    isMafiaAchievementUnlocked(userId, hasExecutionerOverride)
  );
}

export function getGbGman4AnyKey(userId: string): string {
  return `titan_gb_gman4_any_${userId}`;
}
export function getGbSciByUscKey(userId: string): string {
  return `titan_gb_sci_usc_${userId}`;
}
export function getGbSkullByMafiaKey(userId: string): string {
  return `titan_gb_skull_mafia_${userId}`;
}
export function getGBossQuestStorageKey(userId: string): string {
  return `titan_quest_gboss_${userId}`;
}

export function loadGbGman4Any(userId: string): number {
  return loadIntKey(getGbGman4AnyKey(userId));
}
export function addGbGman4Any(userId: string, count: number = 1): number {
  return addIntKey(getGbGman4AnyKey(userId), count);
}
export function loadGbSciByUsc(userId: string): number {
  return loadIntKey(getGbSciByUscKey(userId));
}
export function addGbSciByUsc(userId: string, count: number = 1): number {
  return addIntKey(getGbSciByUscKey(userId), count);
}
export function loadGbSkullByMafia(userId: string): number {
  return loadIntKey(getGbSkullByMafiaKey(userId));
}
export function addGbSkullByMafia(userId: string, count: number = 1): number {
  return addIntKey(getGbSkullByMafiaKey(userId), count);
}

export function isGBossQuestUnlocked(userId: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (localStorage.getItem(getGBossQuestStorageKey(userId)) === 'true') return true;
    return (
      loadGbGman4Any(userId) >= 35 &&
      loadGbSciByUsc(userId) >= 15 &&
      loadGbSkullByMafia(userId) >= 20
    );
  } catch {
    return false;
  }
}

export function unlockGBossQuest(userId: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(getGBossQuestStorageKey(userId), 'true');
  } catch {}
}

export function isGt5EligibleForPurchase(userId: string, hasExecutionerOverride?: boolean): boolean {
  if (typeof window === 'undefined') return false;
  return (
    isMafiaAchievementUnlocked(userId, hasExecutionerOverride) &&
    isNewAllianceQuestUnlocked(userId) &&
    isGBossQuestUnlocked(userId)
  );
}

export function getYdJuggByTvmanKey(userId: string): string {
  return `titan_yd_jugg_tvman_${userId}`;
}
export function getYdDetainerAnyKey(userId: string): string {
  return `titan_yd_detainer_any_${userId}`;
}
export function getYdDamageAnyKey(userId: string): string {
  return `titan_yd_damage_any_${userId}`;
}
export function getYdSciByTvmanKey(userId: string): string {
  return `titan_yd_sci_tvman_${userId}`;
}
export function getYourDoomQuestStorageKey(userId: string): string {
  return `titan_quest_your_doom_${userId}`;
}

export function loadYdJuggByTvman(userId: string): number {
  return loadIntKey(getYdJuggByTvmanKey(userId));
}
export function addYdJuggByTvman(userId: string, count: number = 1): number {
  return addIntKey(getYdJuggByTvmanKey(userId), count);
}
export function loadYdDetainerAny(userId: string): number {
  return loadIntKey(getYdDetainerAnyKey(userId));
}
export function addYdDetainerAny(userId: string, count: number = 1): number {
  return addIntKey(getYdDetainerAnyKey(userId), count);
}
export function loadYdDamageAny(userId: string): number {
  return loadIntKey(getYdDamageAnyKey(userId));
}
export function addYdDamageAny(userId: string, amount: number): number {
  return addIntKey(getYdDamageAnyKey(userId), Math.round(amount));
}
export function loadYdSciByTvman(userId: string): number {
  return loadIntKey(getYdSciByTvmanKey(userId));
}
export function addYdSciByTvman(userId: string, count: number = 1): number {
  return addIntKey(getYdSciByTvmanKey(userId), count);
}

export function isYourDoomQuestUnlocked(
  userId: string,
  unlockedCharsOverride?: Record<string, boolean>,
  charMasteryOverride?: CharMasteryMap
): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (localStorage.getItem(getYourDoomQuestStorageKey(userId)) === 'true') return true;
    const unlocked = unlockedCharsOverride ?? loadUnlockedChars(userId);
    const mastery = charMasteryOverride ?? loadCharMastery(userId);
    const tvmanMasteryLvl = getMasteryLevelInfo(mastery?.tvman || 0).level;
    return (
      loadYdJuggByTvman(userId) >= 10 &&
      loadYdDetainerAny(userId) >= 10 &&
      tvmanMasteryLvl >= 50 &&
      Boolean(unlocked.injured_tvman) &&
      loadYdDamageAny(userId) >= 20000 &&
      loadYdSciByTvman(userId) >= 75
    );
  } catch {
    return false;
  }
}

export function unlockYourDoomQuest(userId: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(getYourDoomQuestStorageKey(userId), 'true');
  } catch {}
}

export function getIghDoomCh2Key(userId: string): string {
  return `titan_igh_doom_ch2_${userId}`;
}
export function loadIghDoomCh2(userId: string): number {
  return loadIntKey(getIghDoomCh2Key(userId));
}
export function addIghDoomCh2(userId: string, count: number = 1): number {
  return addIntKey(getIghDoomCh2Key(userId), count);
}

export function getIghDuchessKey(userId: string): string {
  return `titan_igh_duchess_${userId}`;
}
export function loadIghDuchess(userId: string): number {
  return loadIntKey(getIghDuchessKey(userId));
}
export function addIghDuchess(userId: string, count: number = 1): number {
  return addIntKey(getIghDuchessKey(userId), count);
}

export function getIghJuggernautKey(userId: string): string {
  return `titan_igh_juggernaut_${userId}`;
}
export function loadIghJuggernaut(userId: string): number {
  return loadIntKey(getIghJuggernautKey(userId));
}
export function addIghJuggernaut(userId: string, count: number = 1): number {
  return addIntKey(getIghJuggernautKey(userId), count);
}

export function getIGodHereQuestStorageKey(userId: string): string {
  return `titan_igodhere_quest_${userId}`;
}

export function isIGodHereQuestUnlocked(
  userId: string,
  unlockedCharsOverride?: Record<string, boolean>,
  charMasteryOverride?: CharMasteryMap
): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (localStorage.getItem(getIGodHereQuestStorageKey(userId)) === 'true') return true;
    const unlocked = unlockedCharsOverride ?? loadUnlockedChars(userId);
    return (
      loadIghDoomCh2(userId) >= 10 &&
      loadIghDuchess(userId) >= 50 &&
      loadIghJuggernaut(userId) >= 30 &&
      Boolean(unlocked.tvman) &&
      Boolean(unlocked.injured_tvman) &&
      Boolean(unlocked.watchman_tvman)
    );
  } catch {
    return false;
  }
}

export function unlockIGodHereQuest(userId: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(getIGodHereQuestStorageKey(userId), 'true');
  } catch {}
}

export function isJeffreyEligibleForPurchase(
  userId: string,
  unlockedCharsOverride?: Record<string, boolean>,
  charMasteryOverride?: CharMasteryMap
): boolean {
  return isIGodHereQuestUnlocked(userId, unlockedCharsOverride, charMasteryOverride);
}

export function getAtSpeakermanDamageKey(userId: string): string {
  return `titan_at_speakerman_dmg_${userId}`;
}
export function loadAtSpeakermanDamage(userId: string): number {
  return loadIntKey(getAtSpeakermanDamageKey(userId));
}
export function addAtSpeakermanDamage(userId: string, amount: number): number {
  return addIntKey(getAtSpeakermanDamageKey(userId), Math.round(amount));
}

export function getAtJuggByTvmanKey(userId: string): string {
  return `titan_at_jugg_tvman_${userId}`;
}
export function loadAtJuggByTvman(userId: string): number {
  return loadIntKey(getAtJuggByTvmanKey(userId));
}
export function addAtJuggByTvman(userId: string, count: number = 1): number {
  return addIntKey(getAtJuggByTvmanKey(userId), count);
}

export function getAtWatchmanAnyKey(userId: string): string {
  return `titan_at_watchman_any_${userId}`;
}
export function loadAtWatchmanAny(userId: string): number {
  return loadIntKey(getAtWatchmanAnyKey(userId));
}
export function addAtWatchmanAny(userId: string, count: number = 1): number {
  return addIntKey(getAtWatchmanAnyKey(userId), count);
}

export function getAstroTechQuestStorageKey(userId: string): string {
  return `titan_astrotech_quest_${userId}`;
}

export function isAstroTechQuestUnlocked(
  userId: string,
  unlockedCharsOverride?: Record<string, boolean>
): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (localStorage.getItem(getAstroTechQuestStorageKey(userId)) === 'true') return true;
    const unlocked = unlockedCharsOverride ?? loadUnlockedChars(userId);
    return (
      Boolean(unlocked.injured_speakerman) &&
      loadAtSpeakermanDamage(userId) >= 7500 &&
      loadAtJuggByTvman(userId) >= 5 &&
      loadAtWatchmanAny(userId) >= 3
    );
  } catch {
    return false;
  }
}

export function unlockAstroTechQuest(userId: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(getAstroTechQuestStorageKey(userId), 'true');
  } catch {}
}

export function isAstroSpeakermanEligibleForPurchase(
  userId: string,
  unlockedCharsOverride?: Record<string, boolean>
): boolean {
  return isAstroTechQuestUnlocked(userId, unlockedCharsOverride);
}

export const MAIN_CHARACTER_SKIP_COST = 50000;

export function getMcWatchmanByAstroKey(userId: string): string {
  return `titan_mc_watchman_astro_${userId}`;
}
export function loadMcWatchmanByAstro(userId: string): number {
  return loadIntKey(getMcWatchmanByAstroKey(userId));
}
export function addMcWatchmanByAstro(userId: string, count: number = 1): number {
  return addIntKey(getMcWatchmanByAstroKey(userId), count);
}

export function getMainCharacterQuestStorageKey(userId: string): string {
  return `titan_maincharacter_quest_${userId}`;
}

export function isMainCharacterQuestUnlocked(
  userId: string,
  charMasteryOverride?: CharMasteryMap
): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (localStorage.getItem(getMainCharacterQuestStorageKey(userId)) === 'true') return true;
    const mastery = charMasteryOverride ?? loadCharMastery(userId);
    const injuredSpeakermanXp = mastery?.injured_speakerman || 0;
    const injuredSpeakermanLvl = getMasteryLevelInfo(injuredSpeakermanXp).level;
    const execXp = mastery?.executioner || 0;
    const execLvl = getMasteryLevelInfo(execXp).level;

    return (
      injuredSpeakermanLvl >= 500 &&
      execLvl >= 100 &&
      loadMcWatchmanByAstro(userId) >= 30
    );
  } catch {
    return false;
  }
}

export function unlockMainCharacterQuest(userId: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(getMainCharacterQuestStorageKey(userId), 'true');
  } catch {}
}

export function isSpeakerCarrierEligibleForPurchase(
  userId: string,
  charMasteryOverride?: CharMasteryMap
): boolean {
  return isMainCharacterQuestUnlocked(userId, charMasteryOverride);
}

export function getGenesisCoresStorageKey(userId: string): string {
  return `titan_genesis_cores_${userId}`;
}
export function loadGenesisCores(userId: string): number {
  return loadIntKey(getGenesisCoresStorageKey(userId));
}
export function saveGenesisCores(userId: string, amount: number): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(getGenesisCoresStorageKey(userId), String(Math.max(0, Math.round(amount))));
  } catch {}
}
export function addGenesisCores(userId: string, amount: number = 1): number {
  return addIntKey(getGenesisCoresStorageKey(userId), Math.round(amount));
}

export function getOsZombieUtvKey(userId: string): string {
  return `titan_os_zombie_utv_${userId}`;
}
export function loadOsZombieUtv(userId: string): number {
  return loadIntKey(getOsZombieUtvKey(userId));
}
export function addOsZombieUtv(userId: string, count: number = 1): number {
  return addIntKey(getOsZombieUtvKey(userId), count);
}

export function getOsZombieUtsmKey(userId: string): string {
  return `titan_os_zombie_utsm_${userId}`;
}
export function loadOsZombieUtsm(userId: string): number {
  return loadIntKey(getOsZombieUtsmKey(userId));
}
export function addOsZombieUtsm(userId: string, count: number = 1): number {
  return addIntKey(getOsZombieUtsmKey(userId), count);
}

export function getOverSoundQuestStorageKey(userId: string): string {
  return `titan_oversound_quest_${userId}`;
}
export function isOverSoundQuestUnlocked(
  userId: string,
  unlockedCharsOverride?: Record<string, boolean>
): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (localStorage.getItem(getOverSoundQuestStorageKey(userId)) === 'true') return true;
    const unlocked = unlockedCharsOverride ?? loadUnlockedChars(userId);
    return (
      Boolean(unlocked.gt_x18) &&
      loadOsZombieUtv(userId) >= 10 &&
      loadOsZombieUtsm(userId) >= 25
    );
  } catch {
    return false;
  }
}
export function unlockOverSoundQuest(userId: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(getOverSoundQuestStorageKey(userId), 'true');
  } catch {}
}
export function isSirenTitanEligibleForPurchase(
  userId: string,
  unlockedCharsOverride?: Record<string, boolean>
): boolean {
  return isOverSoundQuestUnlocked(userId, unlockedCharsOverride);
}

export function getPlaytimeStorageKey(userId: string): string {
  return `titan_playtime_seconds_${userId}`;
}

export function loadPlaytimeSeconds(userId: string): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = localStorage.getItem(getPlaytimeStorageKey(userId));
    if (raw) {
      const parsed = parseInt(raw, 10);
      if (!isNaN(parsed) && parsed >= 0) return parsed;
    }
  } catch {}
  return 0;
}

export function savePlaytimeSeconds(userId: string, seconds: number): void {
  if (typeof window === 'undefined') return;
  try {
    const safe = Math.max(0, Math.min(1_000_000_000, Math.floor(seconds)));
    localStorage.setItem(getPlaytimeStorageKey(userId), String(safe));
  } catch {}
}

export function getClaimedGrantsStorageKey(userId: string): string {
  return `titan_claimed_grants_${userId}`;
}

export function getCharMasteryStorageKey(userId: string): string {
  return `titan_char_mastery_${userId}`;
}

export function loadCharMastery(userId: string): CharMasteryMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(getCharMasteryStorageKey(userId));
    if (raw) {
      return sanitizeCharMastery(JSON.parse(raw));
    }
  } catch {}
  return {};
}

export function saveCharMastery(userId: string, mastery: CharMasteryMap): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(getCharMasteryStorageKey(userId), JSON.stringify(buildCompactCharMastery(mastery)));
  } catch {}
}

export function addCharMasteryXp(userId: string, charId: CharacterId, amount: number): CharMasteryMap {
  const safeAmount = Number.isFinite(amount) && amount > 0 ? Math.floor(amount) : 0;
  const current = loadCharMastery(userId);
  if (safeAmount <= 0) return current;
  const next: CharMasteryMap = {
    ...current,
    [charId]: Math.min(100_000_000, (current[charId] || 0) + safeAmount),
  };
  saveCharMastery(userId, next);
  return next;
}

export function loadClaimedGrantIds(userId: string): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(getClaimedGrantsStorageKey(userId));
    if (raw) {
      return sanitizeGrantIds(JSON.parse(raw), 100);
    }
  } catch {}
  return [];
}

export function saveClaimedGrantIds(userId: string, ids: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(getClaimedGrantsStorageKey(userId), JSON.stringify(sanitizeGrantIds(ids, 100)));
  } catch {}
}

export function buildLocalProfileSnapshot(userId: string): CloudPlayerProfile {
  const playtimeSeconds = loadPlaytimeSeconds(userId);
  const unlockedChars = loadUnlockedChars(userId);
  if (playtimeSeconds >= CLOCKMAN_UNLOCK_PLAYTIME_SECONDS) {
    unlockedChars.clockman = true;
  }
  const mafiaAch = isMafiaAchievementUnlocked(userId, Boolean(unlockedChars.executioner));
  if (mafiaAch) {
    unlockedChars.mafia = true;
  }
  const naGman4ByTvman = loadNaGman4ByTvman(userId);
  const naGman4ByTitan = loadNaGman4ByTitan(userId);
  const naGman4BySpeakerman = loadNaGman4BySpeakerman(userId);
  const naJuggernautAny = loadNaJuggernautAny(userId);
  const naWatchmanAny = loadNaWatchmanAny(userId);
  const naDetainerAny = loadNaDetainerAny(userId);
  const naAstroufoAny = loadNaAstroufoAny(userId);
  const newAllianceQuestUnlocked = isNewAllianceQuestUnlocked(userId);
  if (mafiaAch && newAllianceQuestUnlocked) {
    unlockedChars.upgrade_scientist = true;
  }
  const gbGman4Any = loadGbGman4Any(userId);
  const gbSciByUsc = loadGbSciByUsc(userId);
  const gbSkullByMafia = loadGbSkullByMafia(userId);
  const gBossQuestUnlocked = isGBossQuestUnlocked(userId);
  const charMastery = loadCharMastery(userId);
  const ydJuggByTvman = loadYdJuggByTvman(userId);
  const ydDetainerAny = loadYdDetainerAny(userId);
  const ydDamageAny = loadYdDamageAny(userId);
  const ydSciByTvman = loadYdSciByTvman(userId);
  const yourDoomQuestUnlocked = isYourDoomQuestUnlocked(userId, unlockedChars, charMastery);
  const ighDoomCh2 = loadIghDoomCh2(userId);
  const ighDuchess = loadIghDuchess(userId);
  const ighJuggernaut = loadIghJuggernaut(userId);
  const iGodHereQuestUnlocked = isIGodHereQuestUnlocked(userId, unlockedChars, charMastery);
  const atSpeakermanDamage = loadAtSpeakermanDamage(userId);
  const atJuggByTvman = loadAtJuggByTvman(userId);
  const atWatchmanAny = loadAtWatchmanAny(userId);
  const astroTechQuestUnlocked = isAstroTechQuestUnlocked(userId, unlockedChars);
  const mcWatchmanByAstro = loadMcWatchmanByAstro(userId);
  const mainCharacterQuestUnlocked = isMainCharacterQuestUnlocked(userId, charMastery);
  return {
    coins: loadLocalCoins(userId),
    unlockedChars,
    customNickname: getCustomNickname() || undefined,
    tvmanDamage: loadTvmanDamage(userId),
    juggernautKilledByTvman: isJuggernautKilledByTvman(userId),
    tvmanAchievementUnlocked: isTvmanAchievementUnlocked(userId),
    titanDamage: loadTitanDamage(userId),
    juggernautKilledByTitan: isDetainerKilledByTitan(userId),
    titanAchievementUnlocked: isInjuredTitanAchievementUnlocked(userId),
    speakermanDamage: loadSpeakermanDamage(userId),
    scientistKilledByTitan: loadScientistKilledByTitan(userId),
    scientistKilledByTvman: loadScientistKilledByTvman(userId),
    gman4KilledAny: loadGman4KilledAny(userId),
    speakermanAchievementUnlocked: isInjuredSpeakermanAchievementUnlocked(userId),
    scientistKilledAny: loadScientistKilledAny(userId),
    skullKilledAny: loadSkullKilledAny(userId),
    mafiaAchievementUnlocked: mafiaAch,
    naGman4ByTvman,
    naGman4ByTitan,
    naGman4BySpeakerman,
    naJuggernautAny,
    naWatchmanAny,
    naDetainerAny,
    naAstroufoAny,
    newAllianceQuestUnlocked,
    gbGman4Any,
    gbSciByUsc,
    gbSkullByMafia,
    gBossQuestUnlocked,
    ydJuggByTvman,
    ydDetainerAny,
    ydDamageAny,
    ydSciByTvman,
    yourDoomQuestUnlocked,
    ighDoomCh2,
    ighDuchess,
    ighJuggernaut,
    iGodHereQuestUnlocked,
    atSpeakermanDamage,
    atJuggByTvman,
    atWatchmanAny,
    astroTechQuestUnlocked,
    mcWatchmanByAstro,
    mainCharacterQuestUnlocked,
    playtimeSeconds,
    charMastery,
    claimedGrantIds: loadClaimedGrantIds(userId),
    wins: loadLocalWins(userId),
    x18Fragments: loadX18Fragments(userId),
    genesisCores: loadGenesisCores(userId),
    osZombieUtv: loadOsZombieUtv(userId),
    osZombieUtsm: loadOsZombieUtsm(userId),
    overSoundQuestUnlocked: isOverSoundQuestUnlocked(userId, unlockedChars),
    updatedAt: loadLocalUpdatedAt(userId) || Date.now(),
  };
}

export function applyProfileLocally(userId: string, profile: CloudPlayerProfile): void {
  saveLocalCoins(userId, profile.coins);
  if (typeof profile.x18Fragments === 'number') {
    saveX18Fragments(userId, profile.x18Fragments);
  }
  if (typeof profile.genesisCores === 'number') {
    saveGenesisCores(userId, profile.genesisCores);
  }
  const playtime = Math.max(0, Math.floor(profile.playtimeSeconds || 0));
  const unlocked = { ...profile.unlockedChars };
  if (playtime >= CLOCKMAN_UNLOCK_PLAYTIME_SECONDS) {
    unlocked.clockman = true;
  }
  const mafiaDone = Boolean(
    profile.mafiaAchievementUnlocked ||
      (unlocked.executioner && (profile.scientistKilledAny || 0) >= 2 && (profile.skullKilledAny || 0) >= 5)
  );
  if (mafiaDone) {
    unlocked.mafia = true;
  }
  const newAllianceDone = Boolean(
    profile.newAllianceQuestUnlocked ||
      ((profile.naGman4ByTvman || 0) >= 3 &&
        (profile.naGman4ByTitan || 0) >= 3 &&
        (profile.naGman4BySpeakerman || 0) >= 3 &&
        (profile.naJuggernautAny || 0) >= 2 &&
        (profile.naWatchmanAny || 0) >= 1 &&
        (profile.naDetainerAny || 0) >= 5 &&
        (profile.naAstroufoAny || 0) >= 1)
  );
  if (mafiaDone && newAllianceDone) {
    unlocked.upgrade_scientist = true;
  }
  saveUnlockedChars(userId, unlocked);
  savePlaytimeSeconds(userId, playtime);
  if (Array.isArray(profile.claimedGrantIds)) {
    const mergedIds = sanitizeGrantIds([...loadClaimedGrantIds(userId), ...profile.claimedGrantIds], 100);
    saveClaimedGrantIds(userId, mergedIds);
  }
  if (profile.customNickname) {
    setCustomNickname(profile.customNickname);
  }
  saveTvmanDamage(userId, profile.tvmanDamage);
  if (profile.juggernautKilledByTvman) {
    markJuggernautKilledByTvman(userId);
  }
  if (profile.tvmanAchievementUnlocked) {
    unlockTvmanAchievement(userId);
  }
  if (typeof profile.titanDamage === 'number') {
    try {
      localStorage.setItem(getTitanDamageStorageKey(userId), String(Math.max(0, Math.round(profile.titanDamage))));
    } catch {}
  }
  if (profile.juggernautKilledByTitan) {
    markDetainerKilledByTitan(userId);
  }
  if (profile.titanAchievementUnlocked) {
    unlockInjuredTitanAchievement(userId);
  }
  if (typeof profile.speakermanDamage === 'number') {
    try {
      const next = Math.max(loadSpeakermanDamage(userId), Math.round(profile.speakermanDamage));
      localStorage.setItem(getSpeakermanDamageStorageKey(userId), String(next));
    } catch {}
  }
  if (typeof profile.scientistKilledByTitan === 'number') {
    try {
      const next = Math.max(loadScientistKilledByTitan(userId), Math.floor(profile.scientistKilledByTitan));
      localStorage.setItem(getScientistKilledTitanStorageKey(userId), String(next));
    } catch {}
  }
  if (typeof profile.scientistKilledByTvman === 'number') {
    try {
      const next = Math.max(loadScientistKilledByTvman(userId), Math.floor(profile.scientistKilledByTvman));
      localStorage.setItem(getScientistKilledTvmanStorageKey(userId), String(next));
    } catch {}
  }
  if (typeof profile.gman4KilledAny === 'number') {
    try {
      const next = Math.max(loadGman4KilledAny(userId), Math.floor(profile.gman4KilledAny));
      localStorage.setItem(getGman4KilledAnyStorageKey(userId), String(next));
    } catch {}
  }
  if (profile.speakermanAchievementUnlocked) {
    unlockInjuredSpeakermanAchievement(userId);
  }
  if (typeof profile.scientistKilledAny === 'number') {
    try {
      const next = Math.max(loadScientistKilledAny(userId), Math.floor(profile.scientistKilledAny));
      localStorage.setItem(getScientistKilledAnyStorageKey(userId), String(next));
    } catch {}
  }
  if (typeof profile.skullKilledAny === 'number') {
    try {
      const next = Math.max(loadSkullKilledAny(userId), Math.floor(profile.skullKilledAny));
      localStorage.setItem(getSkullKilledAnyStorageKey(userId), String(next));
    } catch {}
  }
  if (
    profile.mafiaAchievementUnlocked ||
    (unlocked.executioner && loadScientistKilledAny(userId) >= 2 && loadSkullKilledAny(userId) >= 5)
  ) {
    unlockMafiaAchievement(userId);
  }
  if (typeof profile.naGman4ByTvman === 'number') {
    try {
      const next = Math.max(loadNaGman4ByTvman(userId), Math.floor(profile.naGman4ByTvman));
      localStorage.setItem(getNaGman4ByTvmanKey(userId), String(next));
    } catch {}
  }
  if (typeof profile.naGman4ByTitan === 'number') {
    try {
      const next = Math.max(loadNaGman4ByTitan(userId), Math.floor(profile.naGman4ByTitan));
      localStorage.setItem(getNaGman4ByTitanKey(userId), String(next));
    } catch {}
  }
  if (typeof profile.naGman4BySpeakerman === 'number') {
    try {
      const next = Math.max(loadNaGman4BySpeakerman(userId), Math.floor(profile.naGman4BySpeakerman));
      localStorage.setItem(getNaGman4BySpeakermanKey(userId), String(next));
    } catch {}
  }
  if (typeof profile.naJuggernautAny === 'number') {
    try {
      const next = Math.max(loadNaJuggernautAny(userId), Math.floor(profile.naJuggernautAny));
      localStorage.setItem(getNaJuggernautAnyKey(userId), String(next));
    } catch {}
  }
  if (typeof profile.naWatchmanAny === 'number') {
    try {
      const next = Math.max(loadNaWatchmanAny(userId), Math.floor(profile.naWatchmanAny));
      localStorage.setItem(getNaWatchmanAnyKey(userId), String(next));
    } catch {}
  }
  if (typeof profile.naDetainerAny === 'number') {
    try {
      const next = Math.max(loadNaDetainerAny(userId), Math.floor(profile.naDetainerAny));
      localStorage.setItem(getNaDetainerAnyKey(userId), String(next));
    } catch {}
  }
  if (typeof profile.naAstroufoAny === 'number') {
    try {
      const next = Math.max(loadNaAstroufoAny(userId), Math.floor(profile.naAstroufoAny));
      localStorage.setItem(getNaAstroufoAnyKey(userId), String(next));
    } catch {}
  }
  if (newAllianceDone) {
    unlockNewAllianceQuest(userId);
  }
  if (typeof profile.gbGman4Any === 'number') {
    try {
      const next = Math.max(loadGbGman4Any(userId), Math.floor(profile.gbGman4Any));
      localStorage.setItem(getGbGman4AnyKey(userId), String(next));
    } catch {}
  }
  if (typeof profile.gbSciByUsc === 'number') {
    try {
      const next = Math.max(loadGbSciByUsc(userId), Math.floor(profile.gbSciByUsc));
      localStorage.setItem(getGbSciByUscKey(userId), String(next));
    } catch {}
  }
  if (typeof profile.gbSkullByMafia === 'number') {
    try {
      const next = Math.max(loadGbSkullByMafia(userId), Math.floor(profile.gbSkullByMafia));
      localStorage.setItem(getGbSkullByMafiaKey(userId), String(next));
    } catch {}
  }
  if (
    profile.gBossQuestUnlocked ||
    ((profile.gbGman4Any || 0) >= 35 && (profile.gbSciByUsc || 0) >= 15 && (profile.gbSkullByMafia || 0) >= 20)
  ) {
    unlockGBossQuest(userId);
  }
  if (typeof profile.wins === 'number' && !isNaN(profile.wins) && profile.wins >= 0) {
    saveLocalWins(userId, Math.max(loadLocalWins(userId), Math.floor(profile.wins)));
  }
  const existingMastery = loadCharMastery(userId);
  const incomingMastery = profile.charMastery && typeof profile.charMastery === 'object' ? sanitizeCharMastery(profile.charMastery) : {};
  const mergedMastery: CharMasteryMap = { ...existingMastery };
  for (const cid of ALL_CHARACTER_IDS) {
    const val = Math.max(existingMastery[cid] || 0, incomingMastery[cid] || 0);
    if (val > 0) mergedMastery[cid] = val;
  }
  saveCharMastery(userId, mergedMastery);

  if (typeof profile.ydJuggByTvman === 'number') {
    try {
      const next = Math.max(loadYdJuggByTvman(userId), Math.floor(profile.ydJuggByTvman));
      localStorage.setItem(getYdJuggByTvmanKey(userId), String(next));
    } catch {}
  }
  if (typeof profile.ydDetainerAny === 'number') {
    try {
      const next = Math.max(loadYdDetainerAny(userId), Math.floor(profile.ydDetainerAny));
      localStorage.setItem(getYdDetainerAnyKey(userId), String(next));
    } catch {}
  }
  if (typeof profile.ydDamageAny === 'number') {
    try {
      const next = Math.max(loadYdDamageAny(userId), Math.floor(profile.ydDamageAny));
      localStorage.setItem(getYdDamageAnyKey(userId), String(next));
    } catch {}
  }
  if (typeof profile.ydSciByTvman === 'number') {
    try {
      const next = Math.max(loadYdSciByTvman(userId), Math.floor(profile.ydSciByTvman));
      localStorage.setItem(getYdSciByTvmanKey(userId), String(next));
    } catch {}
  }
  const tvmanMasteryLvl = getMasteryLevelInfo(mergedMastery.tvman || 0).level;
  const yourDoomDone = Boolean(
    profile.yourDoomQuestUnlocked ||
      (loadYdJuggByTvman(userId) >= 10 &&
        loadYdDetainerAny(userId) >= 10 &&
        tvmanMasteryLvl >= 50 &&
        Boolean(unlocked.injured_tvman) &&
        loadYdDamageAny(userId) >= 20000 &&
        loadYdSciByTvman(userId) >= 75)
  );
  if (yourDoomDone) {
    unlockYourDoomQuest(userId);
  }

  if (typeof profile.ighDoomCh2 === 'number') {
    try {
      const next = Math.max(loadIghDoomCh2(userId), Math.floor(profile.ighDoomCh2));
      localStorage.setItem(getIghDoomCh2Key(userId), String(next));
    } catch {}
  }
  if (typeof profile.ighDuchess === 'number') {
    try {
      const next = Math.max(loadIghDuchess(userId), Math.floor(profile.ighDuchess));
      localStorage.setItem(getIghDuchessKey(userId), String(next));
    } catch {}
  }
  if (typeof profile.ighJuggernaut === 'number') {
    try {
      const next = Math.max(loadIghJuggernaut(userId), Math.floor(profile.ighJuggernaut));
      localStorage.setItem(getIghJuggernautKey(userId), String(next));
    } catch {}
  }
  const iGodHereDone = Boolean(
    profile.iGodHereQuestUnlocked ||
      (loadIghDoomCh2(userId) >= 10 &&
        loadIghDuchess(userId) >= 50 &&
        loadIghJuggernaut(userId) >= 30 &&
        Boolean(unlocked.tvman) &&
        Boolean(unlocked.injured_tvman) &&
        Boolean(unlocked.watchman_tvman))
  );
  if (iGodHereDone) {
    unlockIGodHereQuest(userId);
  }

  if (typeof profile.atSpeakermanDamage === 'number') {
    try {
      const next = Math.max(loadAtSpeakermanDamage(userId), Math.floor(profile.atSpeakermanDamage));
      localStorage.setItem(getAtSpeakermanDamageKey(userId), String(next));
    } catch {}
  }
  if (typeof profile.atJuggByTvman === 'number') {
    try {
      const next = Math.max(loadAtJuggByTvman(userId), Math.floor(profile.atJuggByTvman));
      localStorage.setItem(getAtJuggByTvmanKey(userId), String(next));
    } catch {}
  }
  if (typeof profile.atWatchmanAny === 'number') {
    try {
      const next = Math.max(loadAtWatchmanAny(userId), Math.floor(profile.atWatchmanAny));
      localStorage.setItem(getAtWatchmanAnyKey(userId), String(next));
    } catch {}
  }
  const astroTechDone = Boolean(
    profile.astroTechQuestUnlocked ||
      (Boolean(unlocked.injured_speakerman) &&
        loadAtSpeakermanDamage(userId) >= 7500 &&
        loadAtJuggByTvman(userId) >= 5 &&
        loadAtWatchmanAny(userId) >= 3)
  );
  if (astroTechDone) {
    unlockAstroTechQuest(userId);
  }
  if (typeof profile.osZombieUtv === 'number') {
    try {
      const next = Math.max(loadOsZombieUtv(userId), Math.floor(profile.osZombieUtv));
      localStorage.setItem(getOsZombieUtvKey(userId), String(next));
    } catch {}
  }
  if (typeof profile.osZombieUtsm === 'number') {
    try {
      const next = Math.max(loadOsZombieUtsm(userId), Math.floor(profile.osZombieUtsm));
      localStorage.setItem(getOsZombieUtsmKey(userId), String(next));
    } catch {}
  }
  const overSoundDone = Boolean(
    profile.overSoundQuestUnlocked ||
      (Boolean(unlocked.gt_x18) &&
        loadOsZombieUtv(userId) >= 10 &&
        loadOsZombieUtsm(userId) >= 25)
  );
  if (overSoundDone) {
    unlockOverSoundQuest(userId);
  }
  if (typeof profile.mcWatchmanByAstro === 'number') {
    try {
      const next = Math.max(loadMcWatchmanByAstro(userId), Math.floor(profile.mcWatchmanByAstro));
      localStorage.setItem(getMcWatchmanByAstroKey(userId), String(next));
    } catch {}
  }
  const injSpkLvl = getMasteryLevelInfo(mergedMastery.injured_speakerman || 0).level;
  const execLvl = getMasteryLevelInfo(mergedMastery.executioner || 0).level;
  const mainCharDone = Boolean(
    profile.mainCharacterQuestUnlocked ||
      (injSpkLvl >= 500 && execLvl >= 100 && loadMcWatchmanByAstro(userId) >= 30)
  );
  if (mainCharDone) {
    unlockMainCharacterQuest(userId);
  }

  if (profile.updatedAt) {
    saveLocalUpdatedAt(userId, profile.updatedAt);
  }
}

function sanitizeIncomingProfile(raw: any): CloudPlayerProfile | null {
  if (!raw || typeof raw !== 'object') return null;
  const playtimeSeconds =
    typeof raw.playtimeSeconds === 'number' && isFinite(raw.playtimeSeconds) && raw.playtimeSeconds >= 0
      ? Math.min(1_000_000_000, Math.floor(raw.playtimeSeconds))
      : 0;
  const unlockedChars: Record<string, boolean> = { videotaper: true, brute: true };
  if (raw.unlockedChars && typeof raw.unlockedChars === 'object') {
    for (const [k, v] of Object.entries(raw.unlockedChars)) {
      if (v && VALID_CHARACTER_IDS.has(k)) unlockedChars[k] = true;
    }
  }
  if (playtimeSeconds >= CLOCKMAN_UNLOCK_PLAYTIME_SECONDS) {
    unlockedChars.clockman = true;
  }
  return {
    coins: typeof raw.coins === 'number' && isFinite(raw.coins) && raw.coins >= 0 ? Math.min(1_000_000_000, Math.floor(raw.coins)) : 0,
    unlockedChars,
    customNickname: typeof raw.customNickname === 'string' && raw.customNickname.trim()
      ? raw.customNickname.trim().slice(0, 20)
      : undefined,
    tvmanDamage: typeof raw.tvmanDamage === 'number' && isFinite(raw.tvmanDamage) && raw.tvmanDamage >= 0
      ? Math.min(1_000_000_000, Math.floor(raw.tvmanDamage))
      : 0,
    juggernautKilledByTvman: Boolean(raw.juggernautKilledByTvman),
    tvmanAchievementUnlocked: Boolean(raw.tvmanAchievementUnlocked),
    titanDamage: typeof raw.titanDamage === 'number' && isFinite(raw.titanDamage) && raw.titanDamage >= 0
      ? Math.min(1_000_000_000, Math.floor(raw.titanDamage))
      : 0,
    juggernautKilledByTitan: Boolean(raw.juggernautKilledByTitan),
    titanAchievementUnlocked: Boolean(raw.titanAchievementUnlocked),
    speakermanDamage: typeof raw.speakermanDamage === 'number' && isFinite(raw.speakermanDamage) && raw.speakermanDamage >= 0
      ? Math.min(1_000_000_000, Math.floor(raw.speakermanDamage))
      : 0,
    scientistKilledByTitan: typeof raw.scientistKilledByTitan === 'number' && isFinite(raw.scientistKilledByTitan) && raw.scientistKilledByTitan >= 0
      ? Math.min(1_000_000, Math.floor(raw.scientistKilledByTitan))
      : 0,
    scientistKilledByTvman: typeof raw.scientistKilledByTvman === 'number' && isFinite(raw.scientistKilledByTvman) && raw.scientistKilledByTvman >= 0
      ? Math.min(1_000_000, Math.floor(raw.scientistKilledByTvman))
      : 0,
    gman4KilledAny: typeof raw.gman4KilledAny === 'number' && isFinite(raw.gman4KilledAny) && raw.gman4KilledAny >= 0
      ? Math.min(1_000_000, Math.floor(raw.gman4KilledAny))
      : 0,
    speakermanAchievementUnlocked: Boolean(raw.speakermanAchievementUnlocked),
    scientistKilledAny: typeof raw.scientistKilledAny === 'number' && isFinite(raw.scientistKilledAny) && raw.scientistKilledAny >= 0
      ? Math.min(1_000_000, Math.floor(raw.scientistKilledAny))
      : 0,
    skullKilledAny: typeof raw.skullKilledAny === 'number' && isFinite(raw.skullKilledAny) && raw.skullKilledAny >= 0
      ? Math.min(1_000_000, Math.floor(raw.skullKilledAny))
      : 0,
    mafiaAchievementUnlocked: Boolean(raw.mafiaAchievementUnlocked),
    naGman4ByTvman: typeof raw.naGman4ByTvman === 'number' && isFinite(raw.naGman4ByTvman) && raw.naGman4ByTvman >= 0
      ? Math.min(1_000_000, Math.floor(raw.naGman4ByTvman))
      : 0,
    naGman4ByTitan: typeof raw.naGman4ByTitan === 'number' && isFinite(raw.naGman4ByTitan) && raw.naGman4ByTitan >= 0
      ? Math.min(1_000_000, Math.floor(raw.naGman4ByTitan))
      : 0,
    naGman4BySpeakerman: typeof raw.naGman4BySpeakerman === 'number' && isFinite(raw.naGman4BySpeakerman) && raw.naGman4BySpeakerman >= 0
      ? Math.min(1_000_000, Math.floor(raw.naGman4BySpeakerman))
      : 0,
    naJuggernautAny: typeof raw.naJuggernautAny === 'number' && isFinite(raw.naJuggernautAny) && raw.naJuggernautAny >= 0
      ? Math.min(1_000_000, Math.floor(raw.naJuggernautAny))
      : 0,
    naWatchmanAny: typeof raw.naWatchmanAny === 'number' && isFinite(raw.naWatchmanAny) && raw.naWatchmanAny >= 0
      ? Math.min(1_000_000, Math.floor(raw.naWatchmanAny))
      : 0,
    naDetainerAny: typeof raw.naDetainerAny === 'number' && isFinite(raw.naDetainerAny) && raw.naDetainerAny >= 0
      ? Math.min(1_000_000, Math.floor(raw.naDetainerAny))
      : 0,
    naAstroufoAny: typeof raw.naAstroufoAny === 'number' && isFinite(raw.naAstroufoAny) && raw.naAstroufoAny >= 0
      ? Math.min(1_000_000, Math.floor(raw.naAstroufoAny))
      : 0,
    newAllianceQuestUnlocked: Boolean(raw.newAllianceQuestUnlocked),
    gbGman4Any: typeof raw.gbGman4Any === 'number' && isFinite(raw.gbGman4Any) && raw.gbGman4Any >= 0
      ? Math.min(1_000_000, Math.floor(raw.gbGman4Any))
      : 0,
    gbSciByUsc: typeof raw.gbSciByUsc === 'number' && isFinite(raw.gbSciByUsc) && raw.gbSciByUsc >= 0
      ? Math.min(1_000_000, Math.floor(raw.gbSciByUsc))
      : 0,
    gbSkullByMafia: typeof raw.gbSkullByMafia === 'number' && isFinite(raw.gbSkullByMafia) && raw.gbSkullByMafia >= 0
      ? Math.min(1_000_000, Math.floor(raw.gbSkullByMafia))
      : 0,
    gBossQuestUnlocked: Boolean(raw.gBossQuestUnlocked),
    ydJuggByTvman: typeof raw.ydJuggByTvman === 'number' && isFinite(raw.ydJuggByTvman) && raw.ydJuggByTvman >= 0
      ? Math.min(1_000_000, Math.floor(raw.ydJuggByTvman))
      : 0,
    ydDetainerAny: typeof raw.ydDetainerAny === 'number' && isFinite(raw.ydDetainerAny) && raw.ydDetainerAny >= 0
      ? Math.min(1_000_000, Math.floor(raw.ydDetainerAny))
      : 0,
    ydDamageAny: typeof raw.ydDamageAny === 'number' && isFinite(raw.ydDamageAny) && raw.ydDamageAny >= 0
      ? Math.min(1_000_000_000, Math.floor(raw.ydDamageAny))
      : 0,
    ydSciByTvman: typeof raw.ydSciByTvman === 'number' && isFinite(raw.ydSciByTvman) && raw.ydSciByTvman >= 0
      ? Math.min(1_000_000, Math.floor(raw.ydSciByTvman))
      : 0,
    yourDoomQuestUnlocked: Boolean(raw.yourDoomQuestUnlocked),
    ighDoomCh2: typeof raw.ighDoomCh2 === 'number' && isFinite(raw.ighDoomCh2) && raw.ighDoomCh2 >= 0
      ? Math.min(1_000_000, Math.floor(raw.ighDoomCh2))
      : 0,
    ighDuchess: typeof raw.ighDuchess === 'number' && isFinite(raw.ighDuchess) && raw.ighDuchess >= 0
      ? Math.min(1_000_000, Math.floor(raw.ighDuchess))
      : 0,
    ighJuggernaut: typeof raw.ighJuggernaut === 'number' && isFinite(raw.ighJuggernaut) && raw.ighJuggernaut >= 0
      ? Math.min(1_000_000, Math.floor(raw.ighJuggernaut))
      : 0,
    iGodHereQuestUnlocked: Boolean(raw.iGodHereQuestUnlocked),
    atSpeakermanDamage: typeof raw.atSpeakermanDamage === 'number' && isFinite(raw.atSpeakermanDamage) && raw.atSpeakermanDamage >= 0
      ? Math.min(1_000_000_000, Math.floor(raw.atSpeakermanDamage))
      : 0,
    atJuggByTvman: typeof raw.atJuggByTvman === 'number' && isFinite(raw.atJuggByTvman) && raw.atJuggByTvman >= 0
      ? Math.min(1_000_000, Math.floor(raw.atJuggByTvman))
      : 0,
    atWatchmanAny: typeof raw.atWatchmanAny === 'number' && isFinite(raw.atWatchmanAny) && raw.atWatchmanAny >= 0
      ? Math.min(1_000_000, Math.floor(raw.atWatchmanAny))
      : 0,
    astroTechQuestUnlocked: Boolean(raw.astroTechQuestUnlocked),
    mcWatchmanByAstro:
      typeof raw.mcWatchmanByAstro === 'number' && isFinite(raw.mcWatchmanByAstro) && raw.mcWatchmanByAstro >= 0
        ? Math.min(1_000_000, Math.floor(raw.mcWatchmanByAstro))
        : 0,
    mainCharacterQuestUnlocked: Boolean(raw.mainCharacterQuestUnlocked),
    playtimeSeconds,
    charMastery: sanitizeCharMastery(raw.charMastery),
    claimedGrantIds: sanitizeGrantIds(raw.claimedGrantIds, 100),
    wins: typeof raw.wins === 'number' && isFinite(raw.wins) && raw.wins >= 0 ? Math.min(1_000_000, Math.floor(raw.wins)) : 0,
    x18Fragments: typeof raw.x18Fragments === 'number' && isFinite(raw.x18Fragments) && raw.x18Fragments >= 0 ? Math.min(1_000_000_000, Math.floor(raw.x18Fragments)) : 0,
    genesisCores: typeof raw.genesisCores === 'number' && isFinite(raw.genesisCores) && raw.genesisCores >= 0 ? Math.min(1_000_000, Math.floor(raw.genesisCores)) : 0,
    osZombieUtv: typeof raw.osZombieUtv === 'number' && isFinite(raw.osZombieUtv) && raw.osZombieUtv >= 0 ? Math.min(1_000_000, Math.floor(raw.osZombieUtv)) : 0,
    osZombieUtsm: typeof raw.osZombieUtsm === 'number' && isFinite(raw.osZombieUtsm) && raw.osZombieUtsm >= 0 ? Math.min(1_000_000, Math.floor(raw.osZombieUtsm)) : 0,
    overSoundQuestUnlocked: Boolean(raw.overSoundQuestUnlocked),
    updatedAt: typeof raw.updatedAt === 'number' && isFinite(raw.updatedAt) ? raw.updatedAt : 0,
  };
}

export function isMeaningfulProfile(profile: CloudPlayerProfile): boolean {
  const extraUnits = Object.entries(profile.unlockedChars || {}).filter(
    ([k, v]) => v && k !== 'videotaper' && k !== 'brute'
  ).length;
  const hasMastery = Object.values(profile.charMastery || {}).some((v) => Number(v) > 0);
  return (
    profile.coins > 0 ||
    (profile.wins || 0) > 0 ||
    (profile.x18Fragments || 0) > 0 ||
    (profile.genesisCores || 0) > 0 ||
    (profile.osZombieUtv || 0) > 0 ||
    (profile.osZombieUtsm || 0) > 0 ||
    Boolean(profile.overSoundQuestUnlocked) ||
    extraUnits > 0 ||
    hasMastery ||
    profile.tvmanDamage > 0 ||
    profile.titanDamage > 0 ||
    (profile.speakermanDamage || 0) > 0 ||
    (profile.scientistKilledByTitan || 0) > 0 ||
    (profile.scientistKilledByTvman || 0) > 0 ||
    (profile.gman4KilledAny || 0) > 0 ||
    (profile.scientistKilledAny || 0) > 0 ||
    (profile.skullKilledAny || 0) > 0 ||
    (profile.naGman4ByTvman || 0) > 0 ||
    (profile.naGman4ByTitan || 0) > 0 ||
    (profile.naGman4BySpeakerman || 0) > 0 ||
    (profile.naJuggernautAny || 0) > 0 ||
    (profile.naWatchmanAny || 0) > 0 ||
    (profile.naDetainerAny || 0) > 0 ||
    (profile.naAstroufoAny || 0) > 0 ||
    (profile.gbGman4Any || 0) > 0 ||
    (profile.gbSciByUsc || 0) > 0 ||
    (profile.gbSkullByMafia || 0) > 0 ||
    (profile.ydJuggByTvman || 0) > 0 ||
    (profile.ydDetainerAny || 0) > 0 ||
    (profile.ydDamageAny || 0) > 0 ||
    (profile.ydSciByTvman || 0) > 0 ||
    (profile.ighDoomCh2 || 0) > 0 ||
    (profile.ighDuchess || 0) > 0 ||
    (profile.ighJuggernaut || 0) > 0 ||
    (profile.atSpeakermanDamage || 0) > 0 ||
    (profile.atJuggByTvman || 0) > 0 ||
    (profile.atWatchmanAny || 0) > 0 ||
    profile.juggernautKilledByTvman ||
    profile.tvmanAchievementUnlocked ||
    profile.juggernautKilledByTitan ||
    profile.titanAchievementUnlocked ||
    Boolean(profile.speakermanAchievementUnlocked) ||
    Boolean(profile.mafiaAchievementUnlocked) ||
    Boolean(profile.newAllianceQuestUnlocked) ||
    Boolean(profile.gBossQuestUnlocked) ||
    Boolean(profile.yourDoomQuestUnlocked) ||
    Boolean(profile.iGodHereQuestUnlocked) ||
    Boolean(profile.astroTechQuestUnlocked) ||
    (profile.mcWatchmanByAstro || 0) > 0 ||
    Boolean(profile.mainCharacterQuestUnlocked) ||
    (profile.playtimeSeconds || 0) >= 60 ||
    (profile.claimedGrantIds?.length || 0) > 0 ||
    Boolean(profile.customNickname && profile.customNickname.trim())
  );
}

/**
 * Deterministic fingerprint used to skip no-op Firestore/cloud writes.
 * Optionally rounds playtimeSeconds to minute buckets so 1s ticks don't spam quota.
 */
export function getProfileFingerprint(
  profile: CloudPlayerProfile,
  bucketPlaytimeSeconds: number = 1
): string {
  const unlocked = Object.entries(profile.unlockedChars || {})
    .filter(([, v]) => Boolean(v))
    .map(([k]) => k)
    .sort()
    .join(',');
  const masteryClean = sanitizeCharMastery(profile.charMastery);
  const masteryStr = ALL_CHARACTER_IDS.filter((id) => (masteryClean[id] || 0) > 0)
    .map((id) => `${id}:${masteryClean[id]}`)
    .join(',');
  const grants = sanitizeGrantIds(profile.claimedGrantIds || [], 100).sort().join(',');
  const pt = Math.floor(Math.max(0, profile.playtimeSeconds || 0) / Math.max(1, bucketPlaytimeSeconds));
  return [
    Math.floor(Math.max(0, profile.coins || 0)),
    unlocked,
    (profile.customNickname || '').trim(),
    Math.floor(Math.max(0, profile.tvmanDamage || 0)),
    profile.juggernautKilledByTvman ? 1 : 0,
    profile.tvmanAchievementUnlocked ? 1 : 0,
    Math.floor(Math.max(0, profile.titanDamage || 0)),
    profile.juggernautKilledByTitan ? 1 : 0,
    profile.titanAchievementUnlocked ? 1 : 0,
    Math.floor(Math.max(0, profile.speakermanDamage || 0)),
    Math.floor(Math.max(0, profile.scientistKilledByTitan || 0)),
    Math.floor(Math.max(0, profile.scientistKilledByTvman || 0)),
    Math.floor(Math.max(0, profile.gman4KilledAny || 0)),
    profile.speakermanAchievementUnlocked ? 1 : 0,
    Math.floor(Math.max(0, profile.scientistKilledAny || 0)),
    Math.floor(Math.max(0, profile.skullKilledAny || 0)),
    profile.mafiaAchievementUnlocked ? 1 : 0,
    Math.floor(Math.max(0, profile.naGman4ByTvman || 0)),
    Math.floor(Math.max(0, profile.naGman4ByTitan || 0)),
    Math.floor(Math.max(0, profile.naGman4BySpeakerman || 0)),
    Math.floor(Math.max(0, profile.naJuggernautAny || 0)),
    Math.floor(Math.max(0, profile.naWatchmanAny || 0)),
    Math.floor(Math.max(0, profile.naDetainerAny || 0)),
    Math.floor(Math.max(0, profile.naAstroufoAny || 0)),
    profile.newAllianceQuestUnlocked ? 1 : 0,
    Math.floor(Math.max(0, profile.gbGman4Any || 0)),
    Math.floor(Math.max(0, profile.gbSciByUsc || 0)),
    Math.floor(Math.max(0, profile.gbSkullByMafia || 0)),
    profile.gBossQuestUnlocked ? 1 : 0,
    Math.floor(Math.max(0, profile.ydJuggByTvman || 0)),
    Math.floor(Math.max(0, profile.ydDetainerAny || 0)),
    Math.floor(Math.max(0, profile.ydDamageAny || 0)),
    Math.floor(Math.max(0, profile.ydSciByTvman || 0)),
    profile.yourDoomQuestUnlocked ? 1 : 0,
    Math.floor(Math.max(0, profile.ighDoomCh2 || 0)),
    Math.floor(Math.max(0, profile.ighDuchess || 0)),
    Math.floor(Math.max(0, profile.ighJuggernaut || 0)),
    profile.iGodHereQuestUnlocked ? 1 : 0,
    Math.floor(Math.max(0, profile.atSpeakermanDamage || 0)),
    Math.floor(Math.max(0, profile.atJuggByTvman || 0)),
    Math.floor(Math.max(0, profile.atWatchmanAny || 0)),
    profile.astroTechQuestUnlocked ? 1 : 0,
    Math.floor(Math.max(0, profile.mcWatchmanByAstro || 0)),
    profile.mainCharacterQuestUnlocked ? 1 : 0,
    pt,
    masteryStr,
    grants,
  ].join('|');
}

async function loadProfileFromTelegramCloudDetailed(): Promise<{
  status: 'ok' | 'empty' | 'error';
  profile: CloudPlayerProfile | null;
}> {
  const res = await getTelegramCloudItemDetailed(TG_CLOUD_PROFILE_KEY);
  if (res.status === 'error') return { status: 'error', profile: null };
  if (res.status === 'empty') return { status: 'empty', profile: null };
  try {
    const parsed = JSON.parse(res.value);
    const sanitized = sanitizeIncomingProfile(parsed);
    if (!sanitized) return { status: 'error', profile: null };
    return { status: 'ok', profile: sanitized };
  } catch {
    return { status: 'error', profile: null };
  }
}

export async function loadProfileFromTelegramCloud(): Promise<CloudPlayerProfile | null> {
  const res = await loadProfileFromTelegramCloudDetailed();
  return res.profile;
}

export async function saveProfileToTelegramCloud(profile: CloudPlayerProfile): Promise<boolean> {
  if (!isTelegramCloudAvailable()) return false;
  try {
    const compactGrants = sanitizeGrantIds(profile.claimedGrantIds, 40);
    const compactMastery = buildCompactCharMastery(profile.charMastery);
    const compact: CloudPlayerProfile = {
      coins: Math.max(0, Math.floor(profile.coins)),
      unlockedChars: { videotaper: true, brute: true, ...profile.unlockedChars },
      ...(profile.customNickname ? { customNickname: profile.customNickname.slice(0, 20) } : {}),
      tvmanDamage: Math.max(0, Math.floor(profile.tvmanDamage)),
      juggernautKilledByTvman: Boolean(profile.juggernautKilledByTvman),
      tvmanAchievementUnlocked: Boolean(profile.tvmanAchievementUnlocked),
      titanDamage: Math.max(0, Math.floor(profile.titanDamage)),
      juggernautKilledByTitan: Boolean(profile.juggernautKilledByTitan),
      titanAchievementUnlocked: Boolean(profile.titanAchievementUnlocked),
      speakermanDamage: Math.max(0, Math.floor(profile.speakermanDamage || 0)),
      scientistKilledByTitan: Math.max(0, Math.floor(profile.scientistKilledByTitan || 0)),
      scientistKilledByTvman: Math.max(0, Math.floor(profile.scientistKilledByTvman || 0)),
      gman4KilledAny: Math.max(0, Math.floor(profile.gman4KilledAny || 0)),
      speakermanAchievementUnlocked: Boolean(profile.speakermanAchievementUnlocked),
      scientistKilledAny: Math.max(0, Math.floor(profile.scientistKilledAny || 0)),
      skullKilledAny: Math.max(0, Math.floor(profile.skullKilledAny || 0)),
      mafiaAchievementUnlocked: Boolean(profile.mafiaAchievementUnlocked),
      naGman4ByTvman: Math.max(0, Math.floor(profile.naGman4ByTvman || 0)),
      naGman4ByTitan: Math.max(0, Math.floor(profile.naGman4ByTitan || 0)),
      naGman4BySpeakerman: Math.max(0, Math.floor(profile.naGman4BySpeakerman || 0)),
      naJuggernautAny: Math.max(0, Math.floor(profile.naJuggernautAny || 0)),
      naWatchmanAny: Math.max(0, Math.floor(profile.naWatchmanAny || 0)),
      naDetainerAny: Math.max(0, Math.floor(profile.naDetainerAny || 0)),
      naAstroufoAny: Math.max(0, Math.floor(profile.naAstroufoAny || 0)),
      newAllianceQuestUnlocked: Boolean(profile.newAllianceQuestUnlocked),
      gbGman4Any: Math.max(0, Math.floor(profile.gbGman4Any || 0)),
      gbSciByUsc: Math.max(0, Math.floor(profile.gbSciByUsc || 0)),
      gbSkullByMafia: Math.max(0, Math.floor(profile.gbSkullByMafia || 0)),
      gBossQuestUnlocked: Boolean(profile.gBossQuestUnlocked),
      ydJuggByTvman: Math.max(0, Math.floor(profile.ydJuggByTvman || 0)),
      ydDetainerAny: Math.max(0, Math.floor(profile.ydDetainerAny || 0)),
      ydDamageAny: Math.max(0, Math.floor(profile.ydDamageAny || 0)),
      ydSciByTvman: Math.max(0, Math.floor(profile.ydSciByTvman || 0)),
      yourDoomQuestUnlocked: Boolean(profile.yourDoomQuestUnlocked),
      ighDoomCh2: Math.max(0, Math.floor(profile.ighDoomCh2 || 0)),
      ighDuchess: Math.max(0, Math.floor(profile.ighDuchess || 0)),
      ighJuggernaut: Math.max(0, Math.floor(profile.ighJuggernaut || 0)),
      iGodHereQuestUnlocked: Boolean(profile.iGodHereQuestUnlocked),
      atSpeakermanDamage: Math.max(0, Math.floor(profile.atSpeakermanDamage || 0)),
      atJuggByTvman: Math.max(0, Math.floor(profile.atJuggByTvman || 0)),
      atWatchmanAny: Math.max(0, Math.floor(profile.atWatchmanAny || 0)),
      astroTechQuestUnlocked: Boolean(profile.astroTechQuestUnlocked),
      mcWatchmanByAstro: Math.max(0, Math.floor(profile.mcWatchmanByAstro || 0)),
      mainCharacterQuestUnlocked: Boolean(profile.mainCharacterQuestUnlocked),
      x18Fragments: Math.max(0, Math.floor(profile.x18Fragments || 0)),
      genesisCores: Math.max(0, Math.floor(profile.genesisCores || 0)),
      osZombieUtv: Math.max(0, Math.floor(profile.osZombieUtv || 0)),
      osZombieUtsm: Math.max(0, Math.floor(profile.osZombieUtsm || 0)),
      overSoundQuestUnlocked: Boolean(profile.overSoundQuestUnlocked),
      playtimeSeconds: Math.max(0, Math.floor(profile.playtimeSeconds || 0)),
      ...(Object.keys(compactMastery).length > 0 ? { charMastery: compactMastery } : {}),
      ...(compactGrants.length > 0 ? { claimedGrantIds: compactGrants } : {}),
      updatedAt: profile.updatedAt || Date.now(),
    };
    return await setTelegramCloudItem(TG_CLOUD_PROFILE_KEY, JSON.stringify(compact));
  } catch {
    return false;
  }
}

export function getTelegramUsername(): string | undefined {
  if (typeof window === 'undefined') return undefined;
  const raw = window.Telegram?.WebApp?.initDataUnsafe?.user?.username;
  return typeof raw === 'string' && raw.trim() ? raw.trim() : undefined;
}

export interface SaveAllCloudsResult {
  localSaved: boolean;
  telegramSaved: boolean;
  serverSaved: boolean;
  firestoreSaved: boolean;
  firestoreSignedIn: boolean;
  quotaExceeded: boolean;
  errorMessage?: string;
}

/**
 * Explicit manual save triggered by the Settings "Сохранить всё" button.
 * Flushes local progress to localStorage, Telegram CloudStorage, backend server, and Firebase Firestore (if signed in).
 */
export async function saveAllCloudsNow(
  userId: string,
  profile: CloudPlayerProfile,
  firebaseUid?: string | null
): Promise<SaveAllCloudsResult> {
  const mergedGrantIds = sanitizeGrantIds(
    [...loadClaimedGrantIds(userId), ...(profile.claimedGrantIds || [])],
    100
  );
  const stamped: CloudPlayerProfile = {
    ...profile,
    unlockedChars: { videotaper: true, brute: true, ...profile.unlockedChars },
    claimedGrantIds: mergedGrantIds,
    updatedAt: Date.now(),
  };

  applyProfileLocally(userId, stamped);

  const username = getTelegramUsername();

  const [telegramSaved, serverSaved, fsRes] = await Promise.all([
    isTelegramCloudAvailable() ? saveProfileToTelegramCloud(stamped).catch(() => false) : Promise.resolve(false),
    (async () => {
      try {
        const res = await fetch(apiUrl(`/api/profile/${encodeURIComponent(userId)}`), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...stamped, ...(username ? { username } : {}), forceSync: true }),
          signal: AbortSignal.timeout(5000),
        });
        return res.ok;
      } catch {
        return false;
      }
    })(),
    firebaseUid
      ? saveFirestoreProfile(firebaseUid, userId, {
          coins: stamped.coins,
          unlockedChars: stamped.unlockedChars,
          customNickname: stamped.customNickname,
          tvmanDamage: stamped.tvmanDamage,
          juggernautKilledByTvman: stamped.juggernautKilledByTvman,
          tvmanAchievementUnlocked: stamped.tvmanAchievementUnlocked,
          titanDamage: stamped.titanDamage,
          juggernautKilledByTitan: stamped.juggernautKilledByTitan,
          titanAchievementUnlocked: stamped.titanAchievementUnlocked,
          speakermanDamage: stamped.speakermanDamage || 0,
          scientistKilledByTitan: stamped.scientistKilledByTitan || 0,
          scientistKilledByTvman: stamped.scientistKilledByTvman || 0,
          gman4KilledAny: stamped.gman4KilledAny || 0,
          speakermanAchievementUnlocked: Boolean(stamped.speakermanAchievementUnlocked),
          scientistKilledAny: stamped.scientistKilledAny || 0,
          skullKilledAny: stamped.skullKilledAny || 0,
          mafiaAchievementUnlocked: Boolean(stamped.mafiaAchievementUnlocked),
          naGman4ByTvman: stamped.naGman4ByTvman || 0,
          naGman4ByTitan: stamped.naGman4ByTitan || 0,
          naGman4BySpeakerman: stamped.naGman4BySpeakerman || 0,
          naJuggernautAny: stamped.naJuggernautAny || 0,
          naWatchmanAny: stamped.naWatchmanAny || 0,
          naDetainerAny: stamped.naDetainerAny || 0,
          naAstroufoAny: stamped.naAstroufoAny || 0,
          newAllianceQuestUnlocked: Boolean(stamped.newAllianceQuestUnlocked),
          gbGman4Any: stamped.gbGman4Any || 0,
          gbSciByUsc: stamped.gbSciByUsc || 0,
          gbSkullByMafia: stamped.gbSkullByMafia || 0,
          gBossQuestUnlocked: Boolean(stamped.gBossQuestUnlocked),
          ydJuggByTvman: stamped.ydJuggByTvman || 0,
          ydDetainerAny: stamped.ydDetainerAny || 0,
          ydDamageAny: stamped.ydDamageAny || 0,
          ydSciByTvman: stamped.ydSciByTvman || 0,
          yourDoomQuestUnlocked: Boolean(stamped.yourDoomQuestUnlocked),
          ighDoomCh2: stamped.ighDoomCh2 || 0,
          ighDuchess: stamped.ighDuchess || 0,
          ighJuggernaut: stamped.ighJuggernaut || 0,
          iGodHereQuestUnlocked: Boolean(stamped.iGodHereQuestUnlocked),
          atSpeakermanDamage: stamped.atSpeakermanDamage || 0,
          atJuggByTvman: stamped.atJuggByTvman || 0,
          atWatchmanAny: stamped.atWatchmanAny || 0,
          astroTechQuestUnlocked: Boolean(stamped.astroTechQuestUnlocked),
          playtimeSeconds: stamped.playtimeSeconds || 0,
          charMastery: buildCompactCharMastery(stamped.charMastery),
          claimedGrantIds: stamped.claimedGrantIds || [],
        })
      : Promise.resolve({ ok: false, quotaExceeded: false, errorMessage: undefined }),
  ]);

  return {
    localSaved: true,
    telegramSaved,
    serverSaved,
    firestoreSaved: fsRes.ok,
    firestoreSignedIn: Boolean(firebaseUid),
    quotaExceeded: Boolean(fsRes.quotaExceeded),
    errorMessage: fsRes.errorMessage,
  };
}

export async function saveProfileEverywhere(
  userId: string,
  profile: CloudPlayerProfile,
  forceSync: boolean = true,
  options?: { localOnly?: boolean }
): Promise<void> {
  const mergedGrantIds = sanitizeGrantIds(
    [...loadClaimedGrantIds(userId), ...(profile.claimedGrantIds || [])],
    100
  );
  const stamped: CloudPlayerProfile = {
    ...profile,
    unlockedChars: { videotaper: true, brute: true, ...profile.unlockedChars },
    claimedGrantIds: mergedGrantIds,
    updatedAt: profile.updatedAt || Date.now(),
  };

  applyProfileLocally(userId, stamped);

  if (options?.localOnly) {
    return;
  }

  // Never blindly overwrite remote clouds with an empty/zero fresh profile
  if (!isMeaningfulProfile(stamped)) {
    return;
  }

  // Persist to Telegram CloudStorage (survives remixes, URL changes, and server resets)
  saveProfileToTelegramCloud(stamped).catch(() => {});

  const username = getTelegramUsername();

  // Persist to backend server
  try {
    await fetch(apiUrl(`/api/profile/${encodeURIComponent(userId)}`), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...stamped, ...(username ? { username } : {}), forceSync }),
      signal: AbortSignal.timeout(4000),
    });
  } catch {
    // Offline or static host fallback
  }
}

function mergeProfiles(
  local: CloudPlayerProfile,
  hasLocal: boolean,
  tgCloud: CloudPlayerProfile | null,
  server: CloudPlayerProfile | null,
  firestore: CloudPlayerProfile | null = null
): CloudPlayerProfile {
  const sources: CloudPlayerProfile[] = [];
  if (hasLocal) sources.push(local);
  if (tgCloud) sources.push(tgCloud);
  if (server) sources.push(server);
  if (firestore) sources.push(firestore);

  if (sources.length === 0) {
    return local;
  }

  // Merge unlocked characters (union so no unlock is ever lost)
  const unlockedChars: Record<string, boolean> = { videotaper: true, brute: true };
  for (const s of sources) {
    for (const [k, v] of Object.entries(s.unlockedChars)) {
      if (v) unlockedChars[k] = true;
    }
  }

  // Merge cumulative achievements & stats
  const tvmanDamage = Math.max(...sources.map((s) => s.tvmanDamage || 0), 0);
  const titanDamage = Math.max(...sources.map((s) => s.titanDamage || 0), 0);
  const playtimeSeconds = Math.max(...sources.map((s) => s.playtimeSeconds || 0), 0);
  if (playtimeSeconds >= CLOCKMAN_UNLOCK_PLAYTIME_SECONDS) {
    unlockedChars.clockman = true;
  }
  const juggernautKilledByTvman = sources.some((s) => s.juggernautKilledByTvman);
  const tvmanAchievementUnlocked =
    sources.some((s) => s.tvmanAchievementUnlocked) ||
    (tvmanDamage >= 6500 && juggernautKilledByTvman);

  const juggernautKilledByTitan = sources.some((s) => s.juggernautKilledByTitan);
  const titanAchievementUnlocked =
    sources.some((s) => s.titanAchievementUnlocked) ||
    (titanDamage >= 6500 && juggernautKilledByTitan);

  const speakermanDamage = Math.max(...sources.map((s) => s.speakermanDamage || 0), 0);
  const scientistKilledByTitan = Math.max(...sources.map((s) => s.scientistKilledByTitan || 0), 0);
  const scientistKilledByTvman = Math.max(...sources.map((s) => s.scientistKilledByTvman || 0), 0);
  const gman4KilledAny = Math.max(...sources.map((s) => s.gman4KilledAny || 0), 0);
  const speakermanAchievementUnlocked =
    sources.some((s) => s.speakermanAchievementUnlocked) ||
    (scientistKilledByTitan >= 2 &&
      scientistKilledByTvman >= 5 &&
      gman4KilledAny >= 5 &&
      speakermanDamage >= 10000);

  const scientistKilledAny = Math.max(...sources.map((s) => s.scientistKilledAny || 0), 0);
  const skullKilledAny = Math.max(...sources.map((s) => s.skullKilledAny || 0), 0);
  const mafiaAchievementUnlocked =
    sources.some((s) => s.mafiaAchievementUnlocked) ||
    (Boolean(unlockedChars.executioner) && scientistKilledAny >= 2 && skullKilledAny >= 5);
  if (mafiaAchievementUnlocked) {
    unlockedChars.mafia = true;
  }

  const naGman4ByTvman = Math.max(...sources.map((s) => s.naGman4ByTvman || 0), 0);
  const naGman4ByTitan = Math.max(...sources.map((s) => s.naGman4ByTitan || 0), 0);
  const naGman4BySpeakerman = Math.max(...sources.map((s) => s.naGman4BySpeakerman || 0), 0);
  const naJuggernautAny = Math.max(...sources.map((s) => s.naJuggernautAny || 0), 0);
  const naWatchmanAny = Math.max(...sources.map((s) => s.naWatchmanAny || 0), 0);
  const naDetainerAny = Math.max(...sources.map((s) => s.naDetainerAny || 0), 0);
  const naAstroufoAny = Math.max(...sources.map((s) => s.naAstroufoAny || 0), 0);
  const newAllianceQuestUnlocked =
    sources.some((s) => s.newAllianceQuestUnlocked) ||
    (naGman4ByTvman >= 3 &&
      naGman4ByTitan >= 3 &&
      naGman4BySpeakerman >= 3 &&
      naJuggernautAny >= 2 &&
      naWatchmanAny >= 1 &&
      naDetainerAny >= 5 &&
      naAstroufoAny >= 1);
  if (mafiaAchievementUnlocked && newAllianceQuestUnlocked) {
    unlockedChars.upgrade_scientist = true;
  }

  const gbGman4Any = Math.max(...sources.map((s) => s.gbGman4Any || 0), 0);
  const gbSciByUsc = Math.max(...sources.map((s) => s.gbSciByUsc || 0), 0);
  const gbSkullByMafia = Math.max(...sources.map((s) => s.gbSkullByMafia || 0), 0);
  const gBossQuestUnlocked =
    sources.some((s) => s.gBossQuestUnlocked) ||
    (gbGman4Any >= 35 && gbSciByUsc >= 15 && gbSkullByMafia >= 20);

  // Choose coins from the freshest source if timestamps exist, otherwise max
  let coins = 0;
  const stamped = sources.filter((s) => s.updatedAt > 0);
  if (stamped.length > 0) {
    stamped.sort((a, b) => b.updatedAt - a.updatedAt);
    coins = stamped[0].coins;
    // Safety: if freshest source has 0 coins and another source had coins without new local unlocks,
    // recover the highest balance to avoid empty-session resets wiping coins
    if (coins === 0 && (!hasLocal || !isMeaningfulProfile(local))) {
      coins = Math.max(...sources.map((s) => s.coins || 0), 0);
    } else if (!hasLocal && firestore && firestore.coins > coins) {
      coins = firestore.coins;
    } else if (!hasLocal && tgCloud && tgCloud.coins > coins) {
      coins = tgCloud.coins;
    }
  } else {
    coins = Math.max(...sources.map((s) => s.coins || 0), 0);
  }

  const customNickname =
    (hasLocal && local.customNickname) ||
    firestore?.customNickname ||
    tgCloud?.customNickname ||
    server?.customNickname ||
    undefined;

  const claimedGrantIds = sanitizeGrantIds(
    sources.flatMap((s) => (Array.isArray(s.claimedGrantIds) ? s.claimedGrantIds : [])),
    100
  );

  const charMastery: CharMasteryMap = {};
  for (const cid of ALL_CHARACTER_IDS) {
    let bestVal = 0;
    for (const s of sources) {
      const val = Number(s.charMastery?.[cid] ?? 0);
      if (Number.isFinite(val) && val > bestVal) {
        bestVal = Math.min(100_000_000, Math.floor(val));
      }
    }
    if (bestVal > 0) {
      charMastery[cid] = bestVal;
    }
  }

  const ydJuggByTvman = Math.max(...sources.map((s) => s.ydJuggByTvman || 0), 0);
  const ydDetainerAny = Math.max(...sources.map((s) => s.ydDetainerAny || 0), 0);
  const ydDamageAny = Math.max(...sources.map((s) => s.ydDamageAny || 0), 0);
  const ydSciByTvman = Math.max(...sources.map((s) => s.ydSciByTvman || 0), 0);
  const tvmanMasteryLvl = getMasteryLevelInfo(charMastery.tvman || 0).level;
  const yourDoomQuestUnlocked =
    sources.some((s) => s.yourDoomQuestUnlocked) ||
    (ydJuggByTvman >= 10 &&
      ydDetainerAny >= 10 &&
      tvmanMasteryLvl >= 50 &&
      Boolean(unlockedChars.injured_tvman) &&
      ydDamageAny >= 20000 &&
      ydSciByTvman >= 75);

  const ighDoomCh2 = Math.max(...sources.map((s) => s.ighDoomCh2 || 0), 0);
  const ighDuchess = Math.max(...sources.map((s) => s.ighDuchess || 0), 0);
  const ighJuggernaut = Math.max(...sources.map((s) => s.ighJuggernaut || 0), 0);
  const iGodHereQuestUnlocked =
    sources.some((s) => s.iGodHereQuestUnlocked) ||
    (ighDoomCh2 >= 10 &&
      ighDuchess >= 50 &&
      ighJuggernaut >= 30 &&
      Boolean(unlockedChars.tvman) &&
      Boolean(unlockedChars.injured_tvman) &&
      Boolean(unlockedChars.watchman_tvman));

  const atSpeakermanDamage = Math.max(...sources.map((s) => s.atSpeakermanDamage || 0), 0);
  const atJuggByTvman = Math.max(...sources.map((s) => s.atJuggByTvman || 0), 0);
  const atWatchmanAny = Math.max(...sources.map((s) => s.atWatchmanAny || 0), 0);
  const astroTechQuestUnlocked =
    sources.some((s) => s.astroTechQuestUnlocked) ||
    (Boolean(unlockedChars.injured_speakerman) &&
      atSpeakermanDamage >= 7500 &&
      atJuggByTvman >= 5 &&
      atWatchmanAny >= 3);

  const osZombieUtv = Math.max(...sources.map((s) => s.osZombieUtv || 0), 0);
  const osZombieUtsm = Math.max(...sources.map((s) => s.osZombieUtsm || 0), 0);
  const overSoundQuestUnlocked =
    sources.some((s) => s.overSoundQuestUnlocked) ||
    (Boolean(unlockedChars.gt_x18) && osZombieUtv >= 10 && osZombieUtsm >= 25);

  const mcWatchmanByAstro = Math.max(...sources.map((s) => s.mcWatchmanByAstro || 0), 0);
  const injSpkMergedLvl = getMasteryLevelInfo(charMastery.injured_speakerman || 0).level;
  const execMergedLvl = getMasteryLevelInfo(charMastery.executioner || 0).level;
  const mainCharacterQuestUnlocked =
    sources.some((s) => s.mainCharacterQuestUnlocked) ||
    (injSpkMergedLvl >= 500 && execMergedLvl >= 100 && mcWatchmanByAstro >= 30);

  let x18Fragments = 0;
  let genesisCores = 0;
  if (stamped.length > 0) {
    const nonFsStamped = stamped.filter((s) => s !== firestore);
    const fragSource = nonFsStamped[0] ?? stamped[0];
    x18Fragments = fragSource.x18Fragments ?? 0;
    genesisCores = fragSource.genesisCores ?? 0;
    if (x18Fragments === 0) x18Fragments = Math.max(...sources.map((s) => s.x18Fragments || 0), 0);
    if (genesisCores === 0) genesisCores = Math.max(...sources.map((s) => s.genesisCores || 0), 0);
  } else {
    x18Fragments = Math.max(...sources.map((s) => s.x18Fragments || 0), 0);
    genesisCores = Math.max(...sources.map((s) => s.genesisCores || 0), 0);
  }

  const updatedAt = Math.max(...sources.map((s) => s.updatedAt || 0), Date.now());

  return {
    coins,
    unlockedChars,
    customNickname,
    tvmanDamage,
    juggernautKilledByTvman,
    tvmanAchievementUnlocked,
    titanDamage,
    juggernautKilledByTitan,
    titanAchievementUnlocked,
    speakermanDamage,
    scientistKilledByTitan,
    scientistKilledByTvman,
    gman4KilledAny,
    speakermanAchievementUnlocked,
    scientistKilledAny,
    skullKilledAny,
    mafiaAchievementUnlocked,
    naGman4ByTvman,
    naGman4ByTitan,
    naGman4BySpeakerman,
    naJuggernautAny,
    naWatchmanAny,
    naDetainerAny,
    naAstroufoAny,
    newAllianceQuestUnlocked,
    gbGman4Any,
    gbSciByUsc,
    gbSkullByMafia,
    gBossQuestUnlocked,
    ydJuggByTvman,
    ydDetainerAny,
    ydDamageAny,
    ydSciByTvman,
    yourDoomQuestUnlocked,
    ighDoomCh2,
    ighDuchess,
    ighJuggernaut,
    iGodHereQuestUnlocked,
    atSpeakermanDamage,
    atJuggByTvman,
    atWatchmanAny,
    astroTechQuestUnlocked,
    x18Fragments,
    genesisCores,
    osZombieUtv,
    osZombieUtsm,
    overSoundQuestUnlocked,
    mcWatchmanByAstro,
    mainCharacterQuestUnlocked,
    playtimeSeconds,
    charMastery,
    claimedGrantIds,
    updatedAt,
  };
}

/**
 * Full multi-layer synchronization on startup:
 * 1. LocalStorage
 * 2. Telegram WebApp CloudStorage (persists across remixes & domains per bot+user)
 * 3. Backend /api/profile/:userId
 */
export interface ClaimedGrantInfo {
  coins: number;
  units: string[];
  ids?: string[];
}

export interface ParsedGiftItem {
  id: string;
  coins: number;
  units: string[];
}

export interface ParsedGiftToken {
  username?: string;
  items: ParsedGiftItem[];
}

function decodeBase64UrlToUtf8(b64url: string): string {
  const normalized = b64url.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (normalized.length % 4)) % 4;
  const binary = atob(normalized + '='.repeat(padLen));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

/**
 * Parses a one-time GIFT1-... reward token (or full URL containing ?grant=GIFT1-...)
 */
export function parseGiftCode(rawInput: string): ParsedGiftToken | null {
  try {
    let token = String(rawInput || '').trim();
    if (!token) return null;

    if (token.startsWith('http://') || token.startsWith('https://')) {
      const parsedUrl = new URL(token);
      token = (parsedUrl.searchParams.get('grant') || '').trim();
    } else if (token.includes('grant=GIFT1-')) {
      const m = token.match(/grant=(GIFT1-[A-Za-z0-9_-]+)/);
      token = m ? m[1] : '';
    }

    if (!token.startsWith('GIFT1-')) return null;
    const body = token.slice('GIFT1-'.length);
    if (!/^[A-Za-z0-9_+/=-]{4,4096}$/.test(body)) return null;

    const json = decodeBase64UrlToUtf8(body);
    const data = JSON.parse(json);
    if (!data || typeof data !== 'object') return null;

    const rawUser = typeof data.u === 'string' ? data.u.replace(/^@+/, '').trim().toLowerCase() : '';
    const username = /^[a-z0-9_]{3,32}$/.test(rawUser) ? rawUser : undefined;

    const parseItem = (raw: any): ParsedGiftItem | null => {
      if (!raw || typeof raw !== 'object') return null;
      const id = typeof raw.id === 'string' && /^[a-zA-Z0-9_-]{3,48}$/.test(raw.id) ? raw.id : '';
      if (!id) return null;
      const coins =
        typeof raw.c === 'number' && isFinite(raw.c) && raw.c >= 0
          ? Math.min(100_000_000, Math.floor(raw.c))
          : 0;
      const units: string[] = Array.isArray(raw.h)
        ? Array.from(new Set<string>(raw.h.filter((u: unknown): u is string => typeof u === 'string' && VALID_CHARACTER_IDS.has(u))))
        : [];
      if (coins <= 0 && units.length === 0) return null;
      return { id, coins, units };
    };

    const items: ParsedGiftItem[] = [];
    if (data.v === 1) {
      const one = parseItem(data);
      if (one) items.push(one);
    } else if (data.v === 2 && Array.isArray(data.g)) {
      for (const entry of data.g.slice(0, 25)) {
        const parsed = parseItem(entry);
        if (parsed) items.push(parsed);
      }
    } else {
      return null;
    }

    if (items.length === 0) return null;
    return { username, items };
  } catch {
    return null;
  }
}

function readPendingUrlGrant(): ParsedGiftToken | null {
  if (typeof window === 'undefined') return null;
  try {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = params.get('grant');
    if (fromQuery) {
      const parsed = parseGiftCode(fromQuery);
      if (parsed) return parsed;
    }
    const startParam = window.Telegram?.WebApp?.initDataUnsafe?.start_param;
    if (typeof startParam === 'string' && startParam.startsWith('GIFT1-')) {
      const parsed = parseGiftCode(startParam);
      if (parsed) return parsed;
    }
  } catch {}
  return null;
}

function clearUrlGrantParam(): void {
  if (typeof window === 'undefined') return;
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.has('grant')) {
      url.searchParams.delete('grant');
      window.history.replaceState({}, document.title, url.pathname + url.search + url.hash);
    }
  } catch {}
}

export async function redeemGiftCode(
  userId: string,
  rawCode: string,
  explicitUsername?: string
): Promise<
  | { ok: true; coins: number; units: string[]; profile: CloudPlayerProfile }
  | { ok: false; reason: 'invalid' | 'wrong_user' | 'already_claimed' }
> {
  const parsed = parseGiftCode(rawCode);
  if (!parsed) return { ok: false, reason: 'invalid' };

  const tgUsername = (explicitUsername || getTelegramUsername() || '').replace(/^@+/, '').trim().toLowerCase();
  if (parsed.username && tgUsername && tgUsername !== parsed.username) {
    return { ok: false, reason: 'wrong_user' };
  }

  const snapshot = buildLocalProfileSnapshot(userId);
  const claimedSet = new Set<string>(snapshot.claimedGrantIds || []);
  const freshItems = parsed.items.filter((it) => !claimedSet.has(it.id));
  if (freshItems.length === 0) {
    return { ok: false, reason: 'already_claimed' };
  }

  let addedCoins = 0;
  const addedUnitSet = new Set<string>();
  const unlockedChars: Record<string, boolean> = { videotaper: true, brute: true, ...snapshot.unlockedChars };
  const newIds: string[] = [];

  for (const item of freshItems) {
    addedCoins = Math.min(100_000_000, addedCoins + item.coins);
    for (const u of item.units) {
      if (VALID_CHARACTER_IDS.has(u)) {
        unlockedChars[u] = true;
        addedUnitSet.add(u);
      }
    }
    newIds.push(item.id);
  }

  const updated: CloudPlayerProfile = {
    ...snapshot,
    coins: Math.min(1_000_000_000, Math.max(0, snapshot.coins + addedCoins)),
    unlockedChars,
    claimedGrantIds: sanitizeGrantIds([...claimedSet, ...newIds], 100),
    updatedAt: Date.now(),
  };

  await saveProfileEverywhere(userId, updated, true);
  return { ok: true, coins: addedCoins, units: Array.from(addedUnitSet), profile: updated };
}

export async function syncFullProfile(
  userId: string,
  explicitUsername?: string,
  firebaseUid?: string | null
): Promise<CloudPlayerProfile & { claimedGrant?: ClaimedGrantInfo; firestoreSynced?: boolean; quotaExceeded?: boolean }> {
  const hasLocal = hasLocalProfileSaved(userId);
  const local = buildLocalProfileSnapshot(userId);
  if (!hasLocal) {
    local.updatedAt = 0;
  }

  const tgUsername = explicitUsername || getTelegramUsername();
  const profileUrl = apiUrl(
    tgUsername
      ? `/api/profile/${encodeURIComponent(userId)}?username=${encodeURIComponent(tgUsername)}`
      : `/api/profile/${encodeURIComponent(userId)}`
  );

  let serverClaimedGrant: ClaimedGrantInfo | undefined;

  const [tgCloudRes, serverProfile, firestoreRes] = await Promise.all([
    loadProfileFromTelegramCloudDetailed(),
    (async (): Promise<CloudPlayerProfile | null> => {
      try {
        const res = await fetch(profileUrl, {
          signal: AbortSignal.timeout(5000),
        });
        if (!res.ok) return null;
        const data = await res.json();
        if (data?.claimedGrant && typeof data.claimedGrant === 'object') {
          const grantCoins = typeof data.claimedGrant.coins === 'number' ? Math.max(0, Math.floor(data.claimedGrant.coins)) : 0;
          const grantUnits = Array.isArray(data.claimedGrant.units)
            ? data.claimedGrant.units.filter((u: unknown): u is string => typeof u === 'string' && VALID_CHARACTER_IDS.has(u))
            : [];
          const grantIds = sanitizeGrantIds(data.claimedGrant.ids, 50);
          if (grantCoins > 0 || grantUnits.length > 0) {
            serverClaimedGrant = { coins: grantCoins, units: grantUnits, ids: grantIds };
          }
        }
        return sanitizeIncomingProfile(data);
      } catch {
        return null;
      }
    })(),
    firebaseUid
      ? loadFirestoreProfile(firebaseUid)
      : Promise.resolve<FirestoreLoadResult>({ status: 'empty', profile: null }),
  ]);

  const tgCloud = tgCloudRes.profile;
  const firestoreProfile: CloudPlayerProfile | null = firestoreRes.profile
    ? {
        coins: firestoreRes.profile.coins,
        unlockedChars: firestoreRes.profile.unlockedChars,
        customNickname: firestoreRes.profile.customNickname,
        tvmanDamage: firestoreRes.profile.tvmanDamage,
        juggernautKilledByTvman: firestoreRes.profile.juggernautKilledByTvman,
        tvmanAchievementUnlocked: firestoreRes.profile.tvmanAchievementUnlocked,
        titanDamage: firestoreRes.profile.titanDamage,
        juggernautKilledByTitan: firestoreRes.profile.juggernautKilledByTitan,
        titanAchievementUnlocked: firestoreRes.profile.titanAchievementUnlocked,
        speakermanDamage: firestoreRes.profile.speakermanDamage,
        scientistKilledByTitan: firestoreRes.profile.scientistKilledByTitan,
        scientistKilledByTvman: firestoreRes.profile.scientistKilledByTvman,
        gman4KilledAny: firestoreRes.profile.gman4KilledAny,
        speakermanAchievementUnlocked: firestoreRes.profile.speakermanAchievementUnlocked,
        scientistKilledAny: firestoreRes.profile.scientistKilledAny,
        skullKilledAny: firestoreRes.profile.skullKilledAny,
        mafiaAchievementUnlocked: firestoreRes.profile.mafiaAchievementUnlocked,
        naGman4ByTvman: firestoreRes.profile.naGman4ByTvman,
        naGman4ByTitan: firestoreRes.profile.naGman4ByTitan,
        naGman4BySpeakerman: firestoreRes.profile.naGman4BySpeakerman,
        naJuggernautAny: firestoreRes.profile.naJuggernautAny,
        naWatchmanAny: firestoreRes.profile.naWatchmanAny,
        naDetainerAny: firestoreRes.profile.naDetainerAny,
        naAstroufoAny: firestoreRes.profile.naAstroufoAny,
        newAllianceQuestUnlocked: firestoreRes.profile.newAllianceQuestUnlocked,
        gbGman4Any: firestoreRes.profile.gbGman4Any,
        gbSciByUsc: firestoreRes.profile.gbSciByUsc,
        gbSkullByMafia: firestoreRes.profile.gbSkullByMafia,
        gBossQuestUnlocked: firestoreRes.profile.gBossQuestUnlocked,
        ydJuggByTvman: firestoreRes.profile.ydJuggByTvman,
        ydDetainerAny: firestoreRes.profile.ydDetainerAny,
        ydDamageAny: firestoreRes.profile.ydDamageAny,
        ydSciByTvman: firestoreRes.profile.ydSciByTvman,
        yourDoomQuestUnlocked: firestoreRes.profile.yourDoomQuestUnlocked,
        ighDoomCh2: firestoreRes.profile.ighDoomCh2,
        ighDuchess: firestoreRes.profile.ighDuchess,
        ighJuggernaut: firestoreRes.profile.ighJuggernaut,
        iGodHereQuestUnlocked: firestoreRes.profile.iGodHereQuestUnlocked,
        atSpeakermanDamage: firestoreRes.profile.atSpeakermanDamage,
        atJuggByTvman: firestoreRes.profile.atJuggByTvman,
        atWatchmanAny: firestoreRes.profile.atWatchmanAny,
        astroTechQuestUnlocked: firestoreRes.profile.astroTechQuestUnlocked,
        playtimeSeconds: firestoreRes.profile.playtimeSeconds,
        charMastery: firestoreRes.profile.charMastery,
        claimedGrantIds: firestoreRes.profile.claimedGrantIds,
        updatedAt: firestoreRes.profile.updatedAt,
      }
    : null;

  // Subtract newly claimed grant coins & remove its newly added IDs from serverProfile before base merge
  // so we can deduplicate against local/Telegram CloudStorage/Firestore claimedGrantIds cleanly
  const newServerIdSet = new Set(serverClaimedGrant?.ids || []);
  const serverBaseProfile =
    serverProfile && serverClaimedGrant
      ? {
          ...serverProfile,
          coins: Math.max(0, serverProfile.coins - serverClaimedGrant.coins),
          claimedGrantIds: (serverProfile.claimedGrantIds || []).filter((id) => !newServerIdSet.has(id)),
        }
      : serverProfile;

  const merged = mergeProfiles(local, hasLocal, tgCloud, serverBaseProfile, firestoreProfile);
  const claimedSet = new Set<string>(merged.claimedGrantIds || []);

  let totalGrantCoins = 0;
  const totalGrantUnits = new Set<string>();
  const newlyClaimedIds: string[] = [];

  if (serverClaimedGrant) {
    const serverIds = serverClaimedGrant.ids || [];
    const alreadyAllClaimed = serverIds.length > 0 && serverIds.every((id) => claimedSet.has(id));
    if (!alreadyAllClaimed) {
      totalGrantCoins += serverClaimedGrant.coins;
      for (const unitId of serverClaimedGrant.units) {
        merged.unlockedChars[unitId] = true;
        totalGrantUnits.add(unitId);
      }
      for (const id of serverIds) {
        claimedSet.add(id);
        newlyClaimedIds.push(id);
      }
    }
  }

  // Also redeem any ?grant=GIFT1-... passed by the Telegram bot link (works offline / on GitHub Pages!)
  const urlGrant = readPendingUrlGrant();
  if (urlGrant) {
    const normTgUser = (tgUsername || '').replace(/^@+/, '').trim().toLowerCase();
    const userMatches = !urlGrant.username || !normTgUser || urlGrant.username === normTgUser;
    if (userMatches) {
      for (const item of urlGrant.items) {
        if (claimedSet.has(item.id)) continue;
        totalGrantCoins = Math.min(100_000_000, totalGrantCoins + item.coins);
        for (const u of item.units) {
          if (VALID_CHARACTER_IDS.has(u)) {
            merged.unlockedChars[u] = true;
            totalGrantUnits.add(u);
          }
        }
        claimedSet.add(item.id);
        newlyClaimedIds.push(item.id);
      }
    }
    clearUrlGrantParam();
  }

  // Apply one-time pre-reset recovery records (deduplicated by immutable grantId, safe across restarts)
  const recoveryRecords = findMatchingRestoredRecords(userId, tgUsername);
  for (const rec of recoveryRecords) {
    if (claimedSet.has(rec.grantId)) continue;
    if (rec.mode === 'min_snapshot') {
      const missingCoins = Math.max(0, rec.coins - merged.coins);
      let addedAnyUnit = false;
      for (const u of rec.units) {
        if (VALID_CHARACTER_IDS.has(u) && !merged.unlockedChars[u]) {
          merged.unlockedChars[u] = true;
          totalGrantUnits.add(u);
          addedAnyUnit = true;
        }
      }
      if (missingCoins > 0) {
        totalGrantCoins = Math.min(100_000_000, totalGrantCoins + missingCoins);
      }
      claimedSet.add(rec.grantId);
      newlyClaimedIds.push(rec.grantId);
      if (missingCoins === 0 && !addedAnyUnit) {
        // Player already has this exact progress; mark claimed silently without re-notifying
        continue;
      }
    } else {
      totalGrantCoins = Math.min(100_000_000, totalGrantCoins + rec.coins);
      for (const u of rec.units) {
        if (VALID_CHARACTER_IDS.has(u)) {
          merged.unlockedChars[u] = true;
          totalGrantUnits.add(u);
        }
      }
      claimedSet.add(rec.grantId);
      newlyClaimedIds.push(rec.grantId);
    }
  }

  let claimedGrant: ClaimedGrantInfo | undefined;
  if (totalGrantCoins > 0 || totalGrantUnits.size > 0) {
    merged.coins = Math.min(1_000_000_000, Math.max(0, merged.coins + totalGrantCoins));
    merged.claimedGrantIds = sanitizeGrantIds(Array.from(claimedSet), 100);
    merged.updatedAt = Date.now();
    claimedGrant = {
      coins: totalGrantCoins,
      units: Array.from(totalGrantUnits),
      ids: newlyClaimedIds,
    };
  } else if (newlyClaimedIds.length > 0) {
    merged.claimedGrantIds = sanitizeGrantIds(Array.from(claimedSet), 100);
  }

  applyProfileLocally(userId, merged);

  const meaningful = isMeaningfulProfile(merged);

  // CRITICAL FIX: NEVER overwrite Telegram CloudStorage when its read failed/timed out (status === 'error'),
  // and NEVER overwrite an empty cloud with an empty 0-coin profile!
  const needTgPush =
    meaningful &&
    isTelegramCloudAvailable() &&
    tgCloudRes.status !== 'error' &&
    (Boolean(claimedGrant) ||
      tgCloudRes.status === 'empty' ||
      (tgCloud !== null &&
        (tgCloud.coins !== merged.coins ||
          Object.keys(merged.unlockedChars).length > Object.keys(tgCloud.unlockedChars).length ||
          (merged.claimedGrantIds?.length || 0) > (tgCloud.claimedGrantIds?.length || 0) ||
          tgCloud.tvmanDamage < merged.tvmanDamage ||
          (tgCloud.titanDamage || 0) < merged.titanDamage ||
          (tgCloud.speakermanDamage || 0) < (merged.speakermanDamage || 0) ||
          (tgCloud.scientistKilledByTitan || 0) < (merged.scientistKilledByTitan || 0) ||
          (tgCloud.scientistKilledByTvman || 0) < (merged.scientistKilledByTvman || 0) ||
          (tgCloud.gman4KilledAny || 0) < (merged.gman4KilledAny || 0) ||
          Boolean(tgCloud.juggernautKilledByTitan) !== merged.juggernautKilledByTitan ||
          (tgCloud.playtimeSeconds || 0) < (merged.playtimeSeconds || 0) ||
          tgCloud.tvmanAchievementUnlocked !== merged.tvmanAchievementUnlocked ||
          Boolean(tgCloud.titanAchievementUnlocked) !== merged.titanAchievementUnlocked ||
          Boolean(tgCloud.speakermanAchievementUnlocked) !== Boolean(merged.speakermanAchievementUnlocked) ||
          (tgCloud.scientistKilledAny || 0) < (merged.scientistKilledAny || 0) ||
          (tgCloud.skullKilledAny || 0) < (merged.skullKilledAny || 0) ||
          Boolean(tgCloud.mafiaAchievementUnlocked) !== Boolean(merged.mafiaAchievementUnlocked) ||
          (tgCloud.naGman4ByTvman || 0) < (merged.naGman4ByTvman || 0) ||
          (tgCloud.naGman4ByTitan || 0) < (merged.naGman4ByTitan || 0) ||
          (tgCloud.naGman4BySpeakerman || 0) < (merged.naGman4BySpeakerman || 0) ||
          (tgCloud.naJuggernautAny || 0) < (merged.naJuggernautAny || 0) ||
          (tgCloud.naWatchmanAny || 0) < (merged.naWatchmanAny || 0) ||
          (tgCloud.naDetainerAny || 0) < (merged.naDetainerAny || 0) ||
          (tgCloud.naAstroufoAny || 0) < (merged.naAstroufoAny || 0) ||
          Boolean(tgCloud.newAllianceQuestUnlocked) !== Boolean(merged.newAllianceQuestUnlocked) ||
          (tgCloud.gbGman4Any || 0) < (merged.gbGman4Any || 0) ||
          (tgCloud.gbSciByUsc || 0) < (merged.gbSciByUsc || 0) ||
          (tgCloud.gbSkullByMafia || 0) < (merged.gbSkullByMafia || 0) ||
          Boolean(tgCloud.gBossQuestUnlocked) !== Boolean(merged.gBossQuestUnlocked) ||
          (tgCloud.ydJuggByTvman || 0) < (merged.ydJuggByTvman || 0) ||
          (tgCloud.ydDetainerAny || 0) < (merged.ydDetainerAny || 0) ||
          (tgCloud.ydDamageAny || 0) < (merged.ydDamageAny || 0) ||
          (tgCloud.ydSciByTvman || 0) < (merged.ydSciByTvman || 0) ||
          Boolean(tgCloud.yourDoomQuestUnlocked) !== Boolean(merged.yourDoomQuestUnlocked) ||
          (tgCloud.ighDoomCh2 || 0) < (merged.ighDoomCh2 || 0) ||
          (tgCloud.ighDuchess || 0) < (merged.ighDuchess || 0) ||
          (tgCloud.ighJuggernaut || 0) < (merged.ighJuggernaut || 0) ||
          Boolean(tgCloud.iGodHereQuestUnlocked) !== Boolean(merged.iGodHereQuestUnlocked) ||
          (tgCloud.atSpeakermanDamage || 0) < (merged.atSpeakermanDamage || 0) ||
          (tgCloud.atJuggByTvman || 0) < (merged.atJuggByTvman || 0) ||
          (tgCloud.atWatchmanAny || 0) < (merged.atWatchmanAny || 0) ||
          Boolean(tgCloud.astroTechQuestUnlocked) !== Boolean(merged.astroTechQuestUnlocked) ||
          (tgCloud.mcWatchmanByAstro || 0) < (merged.mcWatchmanByAstro || 0) ||
          Boolean(tgCloud.mainCharacterQuestUnlocked) !== Boolean(merged.mainCharacterQuestUnlocked) ||
          ALL_CHARACTER_IDS.some((cid) => (tgCloud.charMastery?.[cid] || 0) < (merged.charMastery?.[cid] || 0)))));

  if (needTgPush) {
    saveProfileToTelegramCloud(merged).catch(() => {});
  }

  const needServerPush =
    meaningful &&
    (Boolean(claimedGrant) ||
      !serverProfile ||
      serverProfile.coins !== merged.coins ||
      Object.keys(merged.unlockedChars).length > Object.keys(serverProfile.unlockedChars).length ||
      (merged.claimedGrantIds?.length || 0) > (serverProfile.claimedGrantIds?.length || 0) ||
      serverProfile.tvmanDamage < merged.tvmanDamage ||
      (serverProfile.titanDamage || 0) < merged.titanDamage ||
      (serverProfile.speakermanDamage || 0) < (merged.speakermanDamage || 0) ||
      (serverProfile.scientistKilledByTitan || 0) < (merged.scientistKilledByTitan || 0) ||
      (serverProfile.scientistKilledByTvman || 0) < (merged.scientistKilledByTvman || 0) ||
      (serverProfile.gman4KilledAny || 0) < (merged.gman4KilledAny || 0) ||
      Boolean(serverProfile.juggernautKilledByTitan) !== merged.juggernautKilledByTitan ||
      (serverProfile.playtimeSeconds || 0) < (merged.playtimeSeconds || 0) ||
      serverProfile.tvmanAchievementUnlocked !== merged.tvmanAchievementUnlocked ||
      Boolean(serverProfile.titanAchievementUnlocked) !== merged.titanAchievementUnlocked ||
      Boolean(serverProfile.speakermanAchievementUnlocked) !== Boolean(merged.speakermanAchievementUnlocked) ||
      (serverProfile.scientistKilledAny || 0) < (merged.scientistKilledAny || 0) ||
      (serverProfile.skullKilledAny || 0) < (merged.skullKilledAny || 0) ||
      Boolean(serverProfile.mafiaAchievementUnlocked) !== Boolean(merged.mafiaAchievementUnlocked) ||
      (serverProfile.naGman4ByTvman || 0) < (merged.naGman4ByTvman || 0) ||
      (serverProfile.naGman4ByTitan || 0) < (merged.naGman4ByTitan || 0) ||
      (serverProfile.naGman4BySpeakerman || 0) < (merged.naGman4BySpeakerman || 0) ||
      (serverProfile.naJuggernautAny || 0) < (merged.naJuggernautAny || 0) ||
      (serverProfile.naWatchmanAny || 0) < (merged.naWatchmanAny || 0) ||
      (serverProfile.naDetainerAny || 0) < (merged.naDetainerAny || 0) ||
      (serverProfile.naAstroufoAny || 0) < (merged.naAstroufoAny || 0) ||
      Boolean(serverProfile.newAllianceQuestUnlocked) !== Boolean(merged.newAllianceQuestUnlocked) ||
      (serverProfile.gbGman4Any || 0) < (merged.gbGman4Any || 0) ||
      (serverProfile.gbSciByUsc || 0) < (merged.gbSciByUsc || 0) ||
      (serverProfile.gbSkullByMafia || 0) < (merged.gbSkullByMafia || 0) ||
      Boolean(serverProfile.gBossQuestUnlocked) !== Boolean(merged.gBossQuestUnlocked) ||
      (serverProfile.ydJuggByTvman || 0) < (merged.ydJuggByTvman || 0) ||
      (serverProfile.ydDetainerAny || 0) < (merged.ydDetainerAny || 0) ||
      (serverProfile.ydDamageAny || 0) < (merged.ydDamageAny || 0) ||
      (serverProfile.ydSciByTvman || 0) < (merged.ydSciByTvman || 0) ||
      Boolean(serverProfile.yourDoomQuestUnlocked) !== Boolean(merged.yourDoomQuestUnlocked) ||
      (serverProfile.ighDoomCh2 || 0) < (merged.ighDoomCh2 || 0) ||
      (serverProfile.ighDuchess || 0) < (merged.ighDuchess || 0) ||
      (serverProfile.ighJuggernaut || 0) < (merged.ighJuggernaut || 0) ||
      Boolean(serverProfile.iGodHereQuestUnlocked) !== Boolean(merged.iGodHereQuestUnlocked) ||
      (serverProfile.atSpeakermanDamage || 0) < (merged.atSpeakermanDamage || 0) ||
      (serverProfile.atJuggByTvman || 0) < (merged.atJuggByTvman || 0) ||
      (serverProfile.atWatchmanAny || 0) < (merged.atWatchmanAny || 0) ||
      Boolean(serverProfile.astroTechQuestUnlocked) !== Boolean(merged.astroTechQuestUnlocked) ||
      (serverProfile.mcWatchmanByAstro || 0) < (merged.mcWatchmanByAstro || 0) ||
      Boolean(serverProfile.mainCharacterQuestUnlocked) !== Boolean(merged.mainCharacterQuestUnlocked) ||
      ALL_CHARACTER_IDS.some((cid) => (serverProfile.charMastery?.[cid] || 0) < (merged.charMastery?.[cid] || 0)));

  if (needServerPush) {
    fetch(apiUrl(`/api/profile/${encodeURIComponent(userId)}`), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...merged, ...(tgUsername ? { username: tgUsername } : {}), forceSync: true }),
      signal: AbortSignal.timeout(4000),
    }).catch(() => {});
  }

  // Quota-friendly Firestore sync on startup/sign-in: only write if signed in, meaningful, read succeeded,
  // and local/TG/server actually has newer/richer data than what Firestore already stores.
  let quotaExceeded = Boolean(firestoreRes.quotaExceeded);
  if (
    firebaseUid &&
    meaningful &&
    firestoreRes.status !== 'error' &&
    (Boolean(claimedGrant) ||
      firestoreRes.status === 'empty' ||
      (firestoreProfile !== null &&
        getProfileFingerprint(merged, 60) !== getProfileFingerprint(firestoreProfile, 60)))
  ) {
    const fsWrite = await saveFirestoreProfile(firebaseUid, userId, {
      coins: merged.coins,
      unlockedChars: merged.unlockedChars,
      customNickname: merged.customNickname,
      tvmanDamage: merged.tvmanDamage,
      juggernautKilledByTvman: merged.juggernautKilledByTvman,
      tvmanAchievementUnlocked: merged.tvmanAchievementUnlocked,
      titanDamage: merged.titanDamage,
      juggernautKilledByTitan: merged.juggernautKilledByTitan,
      titanAchievementUnlocked: merged.titanAchievementUnlocked,
      speakermanDamage: merged.speakermanDamage || 0,
      scientistKilledByTitan: merged.scientistKilledByTitan || 0,
      scientistKilledByTvman: merged.scientistKilledByTvman || 0,
      gman4KilledAny: merged.gman4KilledAny || 0,
      speakermanAchievementUnlocked: Boolean(merged.speakermanAchievementUnlocked),
      scientistKilledAny: merged.scientistKilledAny || 0,
      skullKilledAny: merged.skullKilledAny || 0,
      mafiaAchievementUnlocked: Boolean(merged.mafiaAchievementUnlocked),
      naGman4ByTvman: merged.naGman4ByTvman || 0,
      naGman4ByTitan: merged.naGman4ByTitan || 0,
      naGman4BySpeakerman: merged.naGman4BySpeakerman || 0,
      naJuggernautAny: merged.naJuggernautAny || 0,
      naWatchmanAny: merged.naWatchmanAny || 0,
      naDetainerAny: merged.naDetainerAny || 0,
      naAstroufoAny: merged.naAstroufoAny || 0,
      newAllianceQuestUnlocked: Boolean(merged.newAllianceQuestUnlocked),
      gbGman4Any: merged.gbGman4Any || 0,
      gbSciByUsc: merged.gbSciByUsc || 0,
      gbSkullByMafia: merged.gbSkullByMafia || 0,
      gBossQuestUnlocked: Boolean(merged.gBossQuestUnlocked),
      ydJuggByTvman: merged.ydJuggByTvman || 0,
      ydDetainerAny: merged.ydDetainerAny || 0,
      ydDamageAny: merged.ydDamageAny || 0,
      ydSciByTvman: merged.ydSciByTvman || 0,
      yourDoomQuestUnlocked: Boolean(merged.yourDoomQuestUnlocked),
      ighDoomCh2: merged.ighDoomCh2 || 0,
      ighDuchess: merged.ighDuchess || 0,
      ighJuggernaut: merged.ighJuggernaut || 0,
      iGodHereQuestUnlocked: Boolean(merged.iGodHereQuestUnlocked),
      atSpeakermanDamage: merged.atSpeakermanDamage || 0,
      atJuggByTvman: merged.atJuggByTvman || 0,
      atWatchmanAny: merged.atWatchmanAny || 0,
      astroTechQuestUnlocked: Boolean(merged.astroTechQuestUnlocked),
      playtimeSeconds: merged.playtimeSeconds || 0,
      charMastery: buildCompactCharMastery(merged.charMastery),
      claimedGrantIds: merged.claimedGrantIds || [],
    });
    if (fsWrite.quotaExceeded) quotaExceeded = true;
  }

  return {
    ...merged,
    ...(claimedGrant ? { claimedGrant } : {}),
    firestoreSynced: Boolean(firebaseUid && firestoreRes.status !== 'error' && !quotaExceeded),
    quotaExceeded,
  };
}

/**
 * Generates a portable transfer code for manual backup / cross-URL migration
 */
export function exportProgressCode(userId: string): string {
  const snapshot = buildLocalProfileSnapshot(userId);
  const payload = {
    v: 1,
    c: snapshot.coins,
    u: Object.keys(snapshot.unlockedChars).filter((k) => snapshot.unlockedChars[k]),
    n: snapshot.customNickname || '',
    d: snapshot.tvmanDamage,
    j: snapshot.juggernautKilledByTvman ? 1 : 0,
    a: snapshot.tvmanAchievementUnlocked ? 1 : 0,
    td: snapshot.titanDamage,
    jd: snapshot.juggernautKilledByTitan ? 1 : 0,
    ta: snapshot.titanAchievementUnlocked ? 1 : 0,
    sd: snapshot.speakermanDamage || 0,
    st: snapshot.scientistKilledByTitan || 0,
    sv: snapshot.scientistKilledByTvman || 0,
    g4: snapshot.gman4KilledAny || 0,
    sa: snapshot.speakermanAchievementUnlocked ? 1 : 0,
    sca: snapshot.scientistKilledAny || 0,
    ska: snapshot.skullKilledAny || 0,
    ma: snapshot.mafiaAchievementUnlocked ? 1 : 0,
    n1: snapshot.naGman4ByTvman || 0,
    n2: snapshot.naGman4ByTitan || 0,
    n3: snapshot.naGman4BySpeakerman || 0,
    n4: snapshot.naJuggernautAny || 0,
    n5: snapshot.naWatchmanAny || 0,
    n6: snapshot.naDetainerAny || 0,
    n7: snapshot.naAstroufoAny || 0,
    na: snapshot.newAllianceQuestUnlocked ? 1 : 0,
    gb1: snapshot.gbGman4Any || 0,
    gb2: snapshot.gbSciByUsc || 0,
    gb3: snapshot.gbSkullByMafia || 0,
    gb: snapshot.gBossQuestUnlocked ? 1 : 0,
    yd1: snapshot.ydJuggByTvman || 0,
    yd2: snapshot.ydDetainerAny || 0,
    yd3: snapshot.ydDamageAny || 0,
    yd4: snapshot.ydSciByTvman || 0,
    yd: snapshot.yourDoomQuestUnlocked ? 1 : 0,
    igh1: snapshot.ighDoomCh2 || 0,
    igh2: snapshot.ighDuchess || 0,
    igh3: snapshot.ighJuggernaut || 0,
    igh: snapshot.iGodHereQuestUnlocked ? 1 : 0,
    at1: snapshot.atSpeakermanDamage || 0,
    at2: snapshot.atJuggByTvman || 0,
    at3: snapshot.atWatchmanAny || 0,
    at: snapshot.astroTechQuestUnlocked ? 1 : 0,
    xf: snapshot.x18Fragments || 0,
    gc: snapshot.genesisCores || 0,
    os1: snapshot.osZombieUtv || 0,
    os2: snapshot.osZombieUtsm || 0,
    os: snapshot.overSoundQuestUnlocked ? 1 : 0,
    mc1: snapshot.mcWatchmanByAstro || 0,
    mc: snapshot.mainCharacterQuestUnlocked ? 1 : 0,
    p: snapshot.playtimeSeconds || 0,
    cm: buildCompactCharMastery(snapshot.charMastery),
  };
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return 'TITAN1-' + btoa(binary);
}

/**
 * Restores a portable transfer code into local + cloud + server
 */
export function parseProgressCode(rawCode: string): CloudPlayerProfile | null {
  try {
    const trimmed = rawCode.trim();
    if (!trimmed.startsWith('TITAN1-')) return null;
    const b64 = trimmed.slice('TITAN1-'.length);
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const data = JSON.parse(json);
    if (!data || data.v !== 1) return null;

    const playtimeSeconds = typeof data.p === 'number' && data.p >= 0 ? Math.floor(data.p) : 0;
    const unlockedChars: Record<string, boolean> = { videotaper: true, brute: true };
    if (Array.isArray(data.u)) {
      for (const id of data.u) {
        if (typeof id === 'string' && id) {
          unlockedChars[id] = true;
        }
      }
    }
    if (playtimeSeconds >= CLOCKMAN_UNLOCK_PLAYTIME_SECONDS) {
      unlockedChars.clockman = true;
    }

    const mafiaAchievementUnlocked = Boolean(data.ma);
    const naGman4ByTvman = typeof data.n1 === 'number' && data.n1 >= 0 ? Math.floor(data.n1) : 0;
    const naGman4ByTitan = typeof data.n2 === 'number' && data.n2 >= 0 ? Math.floor(data.n2) : 0;
    const naGman4BySpeakerman = typeof data.n3 === 'number' && data.n3 >= 0 ? Math.floor(data.n3) : 0;
    const naJuggernautAny = typeof data.n4 === 'number' && data.n4 >= 0 ? Math.floor(data.n4) : 0;
    const naWatchmanAny = typeof data.n5 === 'number' && data.n5 >= 0 ? Math.floor(data.n5) : 0;
    const naDetainerAny = typeof data.n6 === 'number' && data.n6 >= 0 ? Math.floor(data.n6) : 0;
    const naAstroufoAny = typeof data.n7 === 'number' && data.n7 >= 0 ? Math.floor(data.n7) : 0;
    const newAllianceQuestUnlocked =
      Boolean(data.na) ||
      (naGman4ByTvman >= 3 &&
        naGman4ByTitan >= 3 &&
        naGman4BySpeakerman >= 3 &&
        naJuggernautAny >= 2 &&
        naWatchmanAny >= 1 &&
        naDetainerAny >= 5 &&
        naAstroufoAny >= 1);
    if (mafiaAchievementUnlocked && newAllianceQuestUnlocked) {
      unlockedChars.upgrade_scientist = true;
    }

    const gbGman4Any = typeof data.gb1 === 'number' && data.gb1 >= 0 ? Math.floor(data.gb1) : 0;
    const gbSciByUsc = typeof data.gb2 === 'number' && data.gb2 >= 0 ? Math.floor(data.gb2) : 0;
    const gbSkullByMafia = typeof data.gb3 === 'number' && data.gb3 >= 0 ? Math.floor(data.gb3) : 0;
    const gBossQuestUnlocked =
      Boolean(data.gb) || (gbGman4Any >= 35 && gbSciByUsc >= 15 && gbSkullByMafia >= 20);

    const parsedMastery = sanitizeCharMastery(data.cm);
    const ydJuggByTvman = typeof data.yd1 === 'number' && data.yd1 >= 0 ? Math.floor(data.yd1) : 0;
    const ydDetainerAny = typeof data.yd2 === 'number' && data.yd2 >= 0 ? Math.floor(data.yd2) : 0;
    const ydDamageAny = typeof data.yd3 === 'number' && data.yd3 >= 0 ? Math.floor(data.yd3) : 0;
    const ydSciByTvman = typeof data.yd4 === 'number' && data.yd4 >= 0 ? Math.floor(data.yd4) : 0;
    const yourDoomQuestUnlocked =
      Boolean(data.yd) ||
      (ydJuggByTvman >= 10 &&
        ydDetainerAny >= 10 &&
        getMasteryLevelInfo(parsedMastery.tvman || 0).level >= 50 &&
        Boolean(unlockedChars.injured_tvman) &&
        ydDamageAny >= 20000 &&
        ydSciByTvman >= 75);

    const ighDoomCh2 = typeof data.igh1 === 'number' && data.igh1 >= 0 ? Math.floor(data.igh1) : 0;
    const ighDuchess = typeof data.igh2 === 'number' && data.igh2 >= 0 ? Math.floor(data.igh2) : 0;
    const ighJuggernaut = typeof data.igh3 === 'number' && data.igh3 >= 0 ? Math.floor(data.igh3) : 0;
    const iGodHereQuestUnlocked =
      Boolean(data.igh) ||
      (ighDoomCh2 >= 10 &&
        ighDuchess >= 50 &&
        ighJuggernaut >= 30 &&
        Boolean(unlockedChars.tvman) &&
        Boolean(unlockedChars.injured_tvman) &&
        Boolean(unlockedChars.watchman_tvman));

    const atSpeakermanDamage = typeof data.at1 === 'number' && data.at1 >= 0 ? Math.floor(data.at1) : 0;
    const atJuggByTvman = typeof data.at2 === 'number' && data.at2 >= 0 ? Math.floor(data.at2) : 0;
    const atWatchmanAny = typeof data.at3 === 'number' && data.at3 >= 0 ? Math.floor(data.at3) : 0;
    const astroTechQuestUnlocked =
      Boolean(data.at) ||
      (Boolean(unlockedChars.injured_speakerman) &&
        atSpeakermanDamage >= 7500 &&
        atJuggByTvman >= 5 &&
        atWatchmanAny >= 3);

    return {
      coins: typeof data.c === 'number' && data.c >= 0 ? Math.floor(data.c) : 0,
      unlockedChars,
      customNickname: typeof data.n === 'string' && data.n.trim() ? data.n.trim().slice(0, 20) : undefined,
      tvmanDamage: typeof data.d === 'number' && data.d >= 0 ? Math.floor(data.d) : 0,
      juggernautKilledByTvman: Boolean(data.j),
      tvmanAchievementUnlocked: Boolean(data.a),
      titanDamage: typeof data.td === 'number' && data.td >= 0 ? Math.floor(data.td) : 0,
      juggernautKilledByTitan: Boolean(data.jd),
      titanAchievementUnlocked: Boolean(data.ta),
      speakermanDamage: typeof data.sd === 'number' && data.sd >= 0 ? Math.floor(data.sd) : 0,
      scientistKilledByTitan: typeof data.st === 'number' && data.st >= 0 ? Math.floor(data.st) : 0,
      scientistKilledByTvman: typeof data.sv === 'number' && data.sv >= 0 ? Math.floor(data.sv) : 0,
      gman4KilledAny: typeof data.g4 === 'number' && data.g4 >= 0 ? Math.floor(data.g4) : 0,
      speakermanAchievementUnlocked: Boolean(data.sa),
      scientistKilledAny: typeof data.sca === 'number' && data.sca >= 0 ? Math.floor(data.sca) : 0,
      skullKilledAny: typeof data.ska === 'number' && data.ska >= 0 ? Math.floor(data.ska) : 0,
      mafiaAchievementUnlocked,
      naGman4ByTvman,
      naGman4ByTitan,
      naGman4BySpeakerman,
      naJuggernautAny,
      naWatchmanAny,
      naDetainerAny,
      naAstroufoAny,
      newAllianceQuestUnlocked,
      gbGman4Any,
      gbSciByUsc,
      gbSkullByMafia,
      gBossQuestUnlocked,
      ydJuggByTvman,
      ydDetainerAny,
      ydDamageAny,
      ydSciByTvman,
      yourDoomQuestUnlocked,
      ighDoomCh2,
      ighDuchess,
      ighJuggernaut,
      iGodHereQuestUnlocked,
      atSpeakermanDamage,
      atJuggByTvman,
      atWatchmanAny,
      astroTechQuestUnlocked,
      x18Fragments: typeof data.xf === 'number' && data.xf >= 0 ? Math.floor(data.xf) : 0,
      genesisCores: typeof data.gc === 'number' && data.gc >= 0 ? Math.floor(data.gc) : 0,
      osZombieUtv: typeof data.os1 === 'number' && data.os1 >= 0 ? Math.floor(data.os1) : 0,
      osZombieUtsm: typeof data.os2 === 'number' && data.os2 >= 0 ? Math.floor(data.os2) : 0,
      overSoundQuestUnlocked:
        Boolean(data.os) ||
        (Boolean(unlockedChars.gt_x18) &&
          (typeof data.os1 === 'number' ? data.os1 : 0) >= 10 &&
          (typeof data.os2 === 'number' ? data.os2 : 0) >= 25),
      mcWatchmanByAstro: typeof data.mc1 === 'number' && data.mc1 >= 0 ? Math.floor(data.mc1) : 0,
      mainCharacterQuestUnlocked:
        Boolean(data.mc) ||
        (getMasteryLevelInfo(parsedMastery.injured_speakerman || 0).level >= 500 &&
          getMasteryLevelInfo(parsedMastery.executioner || 0).level >= 100 &&
          (typeof data.mc1 === 'number' ? data.mc1 : 0) >= 30),
      playtimeSeconds,
      charMastery: parsedMastery,
      updatedAt: Date.now(),
    };
  } catch {
    return null;
  }
}

// Legacy compatibility helpers
export async function syncCoinsWithServer(userId: string, localCoins: number): Promise<number> {
  const merged = await syncFullProfile(userId);
  return Math.max(localCoins, merged.coins);
}

export async function addCoinOnServer(userId: string, amount: number = 1): Promise<void> {
  try {
    await fetch(apiUrl(`/api/coins/${encodeURIComponent(userId)}/add`), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount }),
      signal: AbortSignal.timeout(4000),
    });
  } catch {}
}

export async function syncProfileWithServer(
  userId: string,
  _localCoins: number,
  _localUnlocked: Record<string, boolean>
): Promise<{ coins: number; unlockedChars: Record<string, boolean> }> {
  const merged = await syncFullProfile(userId);
  return { coins: merged.coins, unlockedChars: merged.unlockedChars };
}

export async function saveProfileToServer(userId: string, coins: number, unlockedChars: Record<string, boolean>) {
  const snapshot = buildLocalProfileSnapshot(userId);
  await saveProfileEverywhere(userId, {
    ...snapshot,
    coins,
    unlockedChars,
    updatedAt: Date.now(),
  });
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  name: string;
  coins: number;
  wins: number;
  unlockedCount?: number;
  isCurrentUser?: boolean;
}

export interface LeaderboardData {
  topCoins: LeaderboardEntry[];
  topWins: LeaderboardEntry[];
  updatedAt: number;
  nextUpdateAt: number;
  userRankCoins?: number;
  userRankWins?: number;
}

const LEADERBOARD_CACHE_KEY = 'titan_arena_leaderboard_cache';
export const LEADERBOARD_CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

export function getCachedLeaderboard(): LeaderboardData | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(LEADERBOARD_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed.cachedAt === 'number' &&
      Date.now() - parsed.cachedAt < LEADERBOARD_CACHE_TTL_MS &&
      Array.isArray(parsed.data?.topCoins) &&
      Array.isArray(parsed.data?.topWins)
    ) {
      return parsed.data as LeaderboardData;
    }
  } catch {}
  return null;
}

export function setCachedLeaderboard(data: LeaderboardData): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(
      LEADERBOARD_CACHE_KEY,
      JSON.stringify({ cachedAt: Date.now(), data })
    );
  } catch {}
}

function buildFallbackLeaderboard(
  currentUser: UserProfile,
  currentCoins: number,
  currentWins: number
): LeaderboardData {
  // Real player profiles only (no bots/dummy seeded accounts)
  const knownPlayers: Array<{ userId: string; name: string; coins: number; wins: number; unlockedCount: number }> = [
    { userId: 'guest_cfkbig234i2', name: 'BanPer4ik', coins: 288270, wins: 31, unlockedCount: 11 },
    { userId: 'guest_ueyquaramjn', name: 'Игрок #ramjn', coins: 100150, wins: 4, unlockedCount: 12 },
    { userId: 'guest_vlpr59zipjz', name: 'Игрок #zipjz', coins: 85000, wins: 3, unlockedCount: 10 },
  ];

  const myNick = getCustomNickname() || currentUser.displayName || (currentUser.isTelegram ? `@${currentUser.username}` : `Игрок #${currentUser.id.slice(0, 6)}`);
  const myUnlockedCount = Object.values(loadUnlockedChars(currentUser.id)).filter(Boolean).length;

  const playerMap = new Map<string, { userId: string; name: string; coins: number; wins: number; unlockedCount: number }>();
  for (const p of knownPlayers) {
    playerMap.set(p.userId, p);
  }
  playerMap.set(currentUser.id, {
    userId: currentUser.id,
    name: myNick,
    coins: currentCoins,
    wins: currentWins,
    unlockedCount: Math.max(2, myUnlockedCount),
  });

  const all = Array.from(playerMap.values());
  const sortedCoins = [...all].sort((a, b) => b.coins - a.coins || b.wins - a.wins);
  const sortedWins = [...all].sort((a, b) => b.wins - a.wins || b.coins - a.coins);

  const topCoins: LeaderboardEntry[] = sortedCoins.slice(0, 10).map((p, idx) => ({
    ...p,
    rank: idx + 1,
    isCurrentUser: p.userId === currentUser.id,
  }));

  const topWins: LeaderboardEntry[] = sortedWins.slice(0, 10).map((p, idx) => ({
    ...p,
    rank: idx + 1,
    isCurrentUser: p.userId === currentUser.id,
  }));

  const now = Date.now();
  return {
    topCoins,
    topWins,
    updatedAt: now,
    nextUpdateAt: now + LEADERBOARD_CACHE_TTL_MS,
    userRankCoins: sortedCoins.findIndex((p) => p.userId === currentUser.id) + 1,
    userRankWins: sortedWins.findIndex((p) => p.userId === currentUser.id) + 1,
  };
}

export function enrichLeaderboard(
  data: LeaderboardData,
  currentUser: UserProfile,
  currentCoins: number,
  currentWins: number
): LeaderboardData {
  const myId = currentUser.id;
  const myNick = getCustomNickname() || currentUser.displayName || (currentUser.isTelegram ? `@${currentUser.username}` : `Игрок #${currentUser.id.slice(0, 6)}`);

  let coinsRank: number | undefined;
  let winsRank: number | undefined;

  const topCoins = data.topCoins.map((entry, idx) => {
    const isMe = entry.userId === myId || (myNick && entry.name.toLowerCase() === myNick.toLowerCase());
    if (isMe) {
      coinsRank = idx + 1;
      return {
        ...entry,
        isCurrentUser: true,
        name: myNick,
        coins: Math.max(entry.coins, currentCoins),
        wins: Math.max(entry.wins, currentWins),
      };
    }
    return { ...entry, isCurrentUser: false };
  });

  const topWins = data.topWins.map((entry, idx) => {
    const isMe = entry.userId === myId || (myNick && entry.name.toLowerCase() === myNick.toLowerCase());
    if (isMe) {
      winsRank = idx + 1;
      return {
        ...entry,
        isCurrentUser: true,
        name: myNick,
        coins: Math.max(entry.coins, currentCoins),
        wins: Math.max(entry.wins, currentWins),
      };
    }
    return { ...entry, isCurrentUser: false };
  });

  return {
    ...data,
    topCoins,
    topWins,
    userRankCoins: coinsRank,
    userRankWins: winsRank,
  };
}

export async function fetchLeaderboardData(
  currentUser: UserProfile,
  currentCoins: number,
  forceRefresh: boolean = false
): Promise<LeaderboardData> {
  const currentWins = loadLocalWins(currentUser.id);

  if (!forceRefresh) {
    const cached = getCachedLeaderboard();
    if (cached) {
      return enrichLeaderboard(cached, currentUser, currentCoins, currentWins);
    }
  }

  try {
    const res = await fetch(apiUrl('/api/leaderboard'), { signal: AbortSignal.timeout(6000) });
    if (res.ok) {
      const data: LeaderboardData = await res.json();
      if (Array.isArray(data?.topCoins) && Array.isArray(data?.topWins)) {
        setCachedLeaderboard(data);
        return enrichLeaderboard(data, currentUser, currentCoins, currentWins);
      }
    }
  } catch (err) {
    console.warn('[Leaderboard] Remote fetch failed, using fallback:', err);
  }

  const fallback = buildFallbackLeaderboard(currentUser, currentCoins, currentWins);
  setCachedLeaderboard(fallback);
  return fallback;
}

