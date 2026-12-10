import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type Auth,
  type User as LegacyUser,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  getDocs,
  doc,
  getDoc,
  type Firestore,
} from 'firebase/firestore';
import { apiUrl } from './userProfile';

export const ADMIN_PASSCODE = 'banper4ik_admin_2026';

export const LEGACY_FIREBASE_CONFIG = {
  projectId: 'gen-lang-client-0838968057',
  appId: '1:449408524035:web:c05783213f65924440d336',
  apiKey: 'AIzaSyAvsMB_IOaQ830u_ZDkicwTlSNdM6O_Mn8',
  authDomain: 'gen-lang-client-0838968057.firebaseapp.com',
  firestoreDatabaseId: 'ai-studio-remixtitanarena-e43da79b-337c-4741-9ef3-18e360fcf84f',
  storageBucket: 'gen-lang-client-0838968057.firebasestorage.app',
  messagingSenderId: '449408524035',
  measurementId: '',
  oAuthClientId: '449408524035-0b3fd3uo24vnbhofimjk52n3bghg0u3u.apps.googleusercontent.com',
  recaptchaSiteKey: '',
};

let legacyAppInstance: FirebaseApp | null = null;
let legacyAuthInstance: Auth | null = null;
let legacyDbInstance: Firestore | null = null;

function getLegacyApp(): FirebaseApp {
  if (legacyAppInstance) return legacyAppInstance;
  const existing = getApps().find((a) => a.name === 'legacy-titan-arena');
  if (existing) {
    legacyAppInstance = existing;
    return existing;
  }
  legacyAppInstance = initializeApp(LEGACY_FIREBASE_CONFIG, 'legacy-titan-arena');
  return legacyAppInstance;
}

export function getLegacyAuth(): Auth {
  if (legacyAuthInstance) return legacyAuthInstance;
  legacyAuthInstance = getAuth(getLegacyApp());
  return legacyAuthInstance;
}

export function getLegacyFirestore(): Firestore {
  if (legacyDbInstance) return legacyDbInstance;
  legacyDbInstance = getFirestore(getLegacyApp(), LEGACY_FIREBASE_CONFIG.firestoreDatabaseId);
  return legacyDbInstance;
}

export interface LegacyMigrationResult {
  ok: boolean;
  importedCount?: number;
  totalPlayers?: number;
  errorMessage?: string;
  names?: string[];
}

export function normalizeLegacyProfile(raw: Record<string, unknown>, docId: string): Record<string, unknown> {
  const uid =
    (typeof raw.ownerId === 'string' && raw.ownerId.trim()) ||
    (typeof raw.userId === 'string' && raw.userId.trim()) ||
    docId;

  const unlockedChars: Record<string, boolean> = { videotaper: true, brute: true };
  if (Array.isArray(raw.unlockedChars)) {
    for (const charId of raw.unlockedChars) {
      if (typeof charId === 'string' && charId.length < 40) {
        unlockedChars[charId] = true;
      }
    }
  } else if (raw.unlockedChars && typeof raw.unlockedChars === 'object') {
    for (const [k, v] of Object.entries(raw.unlockedChars as Record<string, unknown>)) {
      if (v === true && typeof k === 'string' && k.length < 40) {
        unlockedChars[k] = true;
      }
    }
  }

  const linkedGameIds: string[] = Array.isArray(raw.linkedGameIds)
    ? raw.linkedGameIds
        .filter((id): id is string => typeof id === 'string' && Boolean(id.trim()))
        .slice(0, 10)
    : [];

  return {
    ...raw,
    userId: uid,
    ownerId: uid,
    coins: Number.isFinite(raw.coins) ? Math.max(0, Math.floor(Number(raw.coins))) : 0,
    unlockedChars,
    linkedGameIds,
    customNickname: typeof raw.customNickname === 'string' ? raw.customNickname.slice(0, 32) : undefined,
    tvmanDamage: Number.isFinite(raw.tvmanDamage) ? Math.max(0, Math.floor(Number(raw.tvmanDamage))) : 0,
    titanDamage: Number.isFinite(raw.titanDamage) ? Math.max(0, Math.floor(Number(raw.titanDamage))) : 0,
    speakermanDamage: Number.isFinite(raw.speakermanDamage) ? Math.max(0, Math.floor(Number(raw.speakermanDamage))) : 0,
    scientistKilledByTitan: Number.isFinite(raw.scientistKilledByTitan)
      ? Math.max(0, Math.floor(Number(raw.scientistKilledByTitan)))
      : 0,
    scientistKilledByTvman: Number.isFinite(raw.scientistKilledByTvman)
      ? Math.max(0, Math.floor(Number(raw.scientistKilledByTvman)))
      : 0,
    gman4KilledAny: Number.isFinite(raw.gman4KilledAny) ? Math.max(0, Math.floor(Number(raw.gman4KilledAny))) : 0,
    scientistKilledAny: Number.isFinite(raw.scientistKilledAny)
      ? Math.max(0, Math.floor(Number(raw.scientistKilledAny)))
      : 0,
    skullKilledAny: Number.isFinite(raw.skullKilledAny) ? Math.max(0, Math.floor(Number(raw.skullKilledAny))) : 0,
    playtimeSeconds: Number.isFinite(raw.playtimeSeconds) ? Math.max(0, Math.floor(Number(raw.playtimeSeconds))) : 0,
    updatedAt: Number.isFinite(raw.updatedAt) ? Number(raw.updatedAt) : Date.now(),
  };
}

async function postProfilesToServer(profiles: Record<string, unknown>[]): Promise<LegacyMigrationResult> {
  const resp = await fetch(apiUrl('/api/admin/legacy-import'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-admin-key': ADMIN_PASSCODE,
    },
    body: JSON.stringify({ profiles }),
    signal: AbortSignal.timeout(15000),
  });

  const resData = await resp.json().catch(() => null);
  if (!resp.ok || !resData?.ok) {
    return {
      ok: false,
      errorMessage: resData?.error || 'Сервер не смог применить импортированные профили.',
    };
  }

  return {
    ok: true,
    importedCount: Number(resData.importedCount) || profiles.length,
    totalPlayers: Number(resData.totalPlayers) || 0,
  };
}

/**
 * Connects directly to old Firebase project gen-lang-client-0838968057 via Google popup
 * using the legacy Auth instance, reads /users documents, and imports them to the server.
 */
export async function runLegacyFirebaseMigration(): Promise<LegacyMigrationResult> {
  const legacyAuth = getLegacyAuth();

  // If currently signed in with a non-admin account in old DB, sign out so user can pick banperikbanper@gmail.com
  if (legacyAuth.currentUser && legacyAuth.currentUser.email !== 'banperikbanper@gmail.com') {
    await signOut(legacyAuth).catch(() => {});
  }

  let legacyUser: LegacyUser | null = legacyAuth.currentUser;
  if (!legacyUser) {
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const cred = await signInWithPopup(legacyAuth, provider);
      legacyUser = cred.user;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('unauthorized-domain')) {
        return {
          ok: false,
          errorMessage:
            'В старом Firebase Console в Authorized domains ещё не добавлен этот домен. Добавьте его или вставьте JSON вручную ниже.',
        };
      }
      if (msg.includes('popup-closed-by-user') || msg.includes('cancelled-popup-request')) {
        return { ok: false, errorMessage: 'Вход в старый Google отменён.' };
      }
      return { ok: false, errorMessage: `Не удалось войти: ${msg}` };
    }
  }

  try {
    const legacyDb = getLegacyFirestore();
    let snap;
    try {
      snap = await getDocs(collection(legacyDb, 'users'));
    } catch (readErr: unknown) {
      const readMsg = readErr instanceof Error ? readErr.message : String(readErr);
      if (readMsg.toLowerCase().includes('permission') || readMsg.toLowerCase().includes('insufficient')) {
        // Sign out legacy auth immediately so the next click will let them pick the admin account
        await signOut(legacyAuth).catch(() => {});

        // Try reading their personal document if available
        if (legacyUser?.uid) {
          try {
            const singleSnap = await getDoc(doc(legacyDb, 'users', legacyUser.uid));
            if (singleSnap.exists()) {
              const singleData = singleSnap.data();
              const norm = normalizeLegacyProfile(singleData, singleSnap.id);
              const postRes = await postProfilesToServer([norm]);
              if (postRes.ok) {
                return {
                  ok: true,
                  importedCount: 1,
                  totalPlayers: postRes.totalPlayers,
                  errorMessage: `✓ Перенесён ваш профиль (${legacyUser.email || legacyUser.uid}). Для переноса ВСЕХ 25-35 игроков выберите главный аккаунт (banperikbanper@gmail.com) при следующем нажатии.`,
                };
              }
            }
          } catch {
            // ignore single doc read failure
          }
        }

        return {
          ok: false,
          errorMessage: `У аккаунта ${legacyUser?.email || ''} нет прав администратора в старой базе. Для переноса всех 25-35 игроков выберите главный аккаунт (banperikbanper@gmail.com).`,
        };
      }
      throw readErr;
    }

    if (snap.empty) {
      return { ok: false, errorMessage: 'В коллекции /users старой базы не найдено документов.' };
    }

    const profiles: Record<string, unknown>[] = [];
    const names: string[] = [];

    snap.forEach((docSnap) => {
      const data = docSnap.data();
      const norm = normalizeLegacyProfile(data, docSnap.id);
      profiles.push(norm);
      const nick = (norm.customNickname as string) || (norm.userId as string);
      names.push(nick);
    });

    const result = await postProfilesToServer(profiles);
    if (result.ok) {
      result.names = names.slice(0, 15);
    }
    return result;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    await signOut(legacyAuth).catch(() => {});
    return { ok: false, errorMessage: `Ошибка чтения из старой базы: ${msg}` };
  }
}

/**
 * Allows pasting raw JSON (from Firestore console or export) directly to restore players.
 */
export async function importRawLegacyJson(rawText: string): Promise<LegacyMigrationResult> {
  const trimmed = (rawText || '').trim();
  if (!trimmed) {
    return { ok: false, errorMessage: 'Поле JSON пустое.' };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return { ok: false, errorMessage: 'Некорректный синтаксис JSON.' };
  }

  const profiles: Record<string, unknown>[] = [];

  if (Array.isArray(parsed)) {
    for (let i = 0; i < parsed.length; i++) {
      const item = parsed[i];
      if (item && typeof item === 'object') {
        profiles.push(normalizeLegacyProfile(item as Record<string, unknown>, `doc_${i}`));
      }
    }
  } else if (parsed && typeof parsed === 'object') {
    const obj = parsed as Record<string, unknown>;
    // Check if it's a server snapshot with .profiles
    if (obj.profiles && typeof obj.profiles === 'object' && !Array.isArray(obj.profiles)) {
      for (const [k, v] of Object.entries(obj.profiles as Record<string, unknown>)) {
        if (v && typeof v === 'object') {
          profiles.push(normalizeLegacyProfile(v as Record<string, unknown>, k));
        }
      }
    } else {
      // Direct dictionary of users or single profile
      if (typeof obj.coins === 'number' || Array.isArray(obj.unlockedChars)) {
        profiles.push(normalizeLegacyProfile(obj, (obj.ownerId as string) || (obj.userId as string) || 'pasted_user'));
      } else {
        for (const [k, v] of Object.entries(obj)) {
          if (v && typeof v === 'object') {
            profiles.push(normalizeLegacyProfile(v as Record<string, unknown>, k));
          }
        }
      }
    }
  }

  if (profiles.length === 0) {
    return { ok: false, errorMessage: 'В переданном JSON не найдено подходящих профилей игроков.' };
  }

  return postProfilesToServer(profiles);
}
