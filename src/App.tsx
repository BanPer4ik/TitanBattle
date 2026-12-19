import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { type BgmMode, SoundFX } from './audio/soundFx';
import {
  auth,
  clearRemoteFloorCache,
  isVerifiedAdminUser,
  loadAdminServerBackupFromFirestore,
  saveAdminServerBackupToFirestore,
  saveFirestoreProfile,
  signInWithGoogle,
  signOutGoogle,
  syncRestoredSnapshotsToFirestore,
} from './firebase';
import { ArenaEngine } from './canvas/arenaEngine';
import { BottomHud } from './components/BottomHud';
import { SelectionModal } from './components/SelectionModal';
import { ResultModal } from './components/ResultModal';
import { SettingsModal } from './components/SettingsModal';
import { PvpModal } from './components/PvpModal';
import { CoopModal } from './components/CoopModal';
import { TopHud } from './components/TopHud';
import { FpsCounter } from './components/FpsCounter';
import { SecretCodeModal } from './components/SecretCodeModal';
import { AchievementsModal } from './components/AchievementsModal';
import { InventoryModal } from './components/InventoryModal';
import { LeaderboardModal } from './components/LeaderboardModal';
import { SandboxCommandsModal } from './components/SandboxCommandsModal';
import { SandboxConsole } from './components/SandboxConsole';
import { runLegacyFirebaseMigration } from './utils/legacyMigration';
import { INFINITE_ENEMY_LABELS, parseSandboxCommand } from './utils/sandboxCommands';
import { CHARACTERS, ENEMIES } from './data/roster';
import { rollZombieUtvmanFragments } from './data/zombieUtvmanConfig';
import {
  buildSirenDynamicSlotSkill,
  getSirenGenesisCopyCooldown,
  getSirenGenesisSlotCount,
  rollGenesisCoreDrop,
  SIREN_TITAN_CORE_COST,
  SIREN_TITAN_FRAGMENT_COST,
} from './data/sirenTitanConfig';
import {
  DIEGO_FINISHER_INITIAL_CD,
  resolvePromoCharacterCode,
} from './data/promoCharsConfig';
import {
  BattleResult,
  CharacterId,
  CoopGameMode,
  CoopRoomSummary,
  EnemyId,
  GamePhase,
  HudSnapshot,
  PvpRoomSummary,
} from './types/game';
import { pvpClient } from './network/pvpClient';
import { coopClient } from './network/coopClient';
import { getSlotForKeyCode } from './utils/keybinds';
import {
  CLOCKMAN_UNLOCK_PLAYTIME_SECONDS,
  getCustomNickname,
  getUserProfile,
  loadLocalCoins,
  loadPlaytimeSeconds,
  savePlaytimeSeconds,
  setCustomNickname,
  loadUnlockedChars,
  syncFullProfile,
  saveProfileEverywhere,
  apiUrl,
  saveAllCloudsNow,
  getProfileFingerprint,
  isMeaningfulProfile,
  buildLocalProfileSnapshot,
  parseProgressCode,
  redeemGiftCode,
  addTvmanDamage,
  markJuggernautKilledByTvman,
  isTvmanAchievementUnlocked,
  unlockTvmanAchievement,
  addTitanDamage,
  markDetainerKilledByTitan,
  isInjuredTitanAchievementUnlocked,
  unlockInjuredTitanAchievement,
  addSpeakermanDamage,
  addScientistKilledByTitan,
  addScientistKilledByTvman,
  addGman4KilledAny,
  isInjuredSpeakermanAchievementUnlocked,
  unlockInjuredSpeakermanAchievement,
  addScientistKilledAny,
  addSkullKilledAny,
  isMafiaAchievementUnlocked,
  unlockMafiaAchievement,
  NEW_ALLIANCE_SKIP_COST,
  addNaGman4ByTvman,
  addNaGman4ByTitan,
  addNaGman4BySpeakerman,
  addNaJuggernautAny,
  addNaWatchmanAny,
  addNaDetainerAny,
  addNaAstroufoAny,
  isNewAllianceQuestUnlocked,
  unlockNewAllianceQuest,
  G_BOSS_SKIP_COST,
  addGbGman4Any,
  addGbSciByUsc,
  addGbSkullByMafia,
  isGBossQuestUnlocked,
  unlockGBossQuest,
  isGt5EligibleForPurchase,
  addYdJuggByTvman,
  addYdDetainerAny,
  addYdDamageAny,
  addYdSciByTvman,
  isYourDoomQuestUnlocked,
  unlockYourDoomQuest,
  YOUR_DOOM_SKIP_COST,
  I_GOD_HERE_SKIP_COST,
  addIghDoomCh2,
  addIghDuchess,
  addIghJuggernaut,
  isIGodHereQuestUnlocked,
  unlockIGodHereQuest,
  isJeffreyEligibleForPurchase,
  ASTRO_TECH_SKIP_COST,
  addAtSpeakermanDamage,
  addAtJuggByTvman,
  addAtWatchmanAny,
  isAstroTechQuestUnlocked,
  unlockAstroTechQuest,
  isAstroSpeakermanEligibleForPurchase,
  incrementLocalWins,
  SaveAllCloudsResult,
  UserProfile,
  loadCharMastery,
  addCharMasteryXp,
  addX18Fragments,
  loadX18Fragments,
  saveX18Fragments,
  loadGenesisCores,
  saveGenesisCores,
  addGenesisCores,
  addOsZombieUtv,
  addOsZombieUtsm,
  isOverSoundQuestUnlocked,
  unlockOverSoundQuest,
  isSirenTitanEligibleForPurchase,
  loadMcWatchmanByAstro,
  addMcWatchmanByAstro,
  isMainCharacterQuestUnlocked,
  unlockMainCharacterQuest,
  isSpeakerCarrierEligibleForPurchase,
  MAIN_CHARACTER_SKIP_COST,
} from './utils/userProfile';
import { isSpeakerCarrierWarpUnlocked } from './game/speakerCarrierLogic';
import { CharMasteryMap, buildCompactCharMastery } from './data/mastery';

const MANUAL_SAVE_COOLDOWN_SECONDS = 30;
const MANUAL_SAVE_STORAGE_KEY = 'titan_arena_last_manual_save_ms';
const FIRESTORE_AUTO_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes (only if dirty)
const FIRESTORE_MIN_AUTO_GAP_MS = 60 * 1000; // at most 1 auto-write per 60s
const FIRESTORE_DEBOUNCE_MS = 15 * 1000; // coalesce bursts into 1 write

function readRemainingManualCooldown(): number {
  try {
    const raw = localStorage.getItem(MANUAL_SAVE_STORAGE_KEY);
    if (!raw) return 0;
    const lastMs = parseInt(raw, 10);
    if (!Number.isFinite(lastMs)) return 0;
    const elapsedSec = (Date.now() - lastMs) / 1000;
    const rem = Math.ceil(MANUAL_SAVE_COOLDOWN_SECONDS - elapsedSec);
    return rem > 0 ? Math.min(MANUAL_SAVE_COOLDOWN_SECONDS, rem) : 0;
  } catch {
    return 0;
  }
}

function buildInitialHud(charId: CharacterId, enemyId: EnemyId, masteryXp: number = 0): HudSnapshot {
  const hero = CHARACTERS[charId];
  const boss = ENEMIES[enemyId];
  let activeSkills = hero.skills;
  if (charId === 'siren_titan') {
    const slotCount = getSirenGenesisSlotCount(masteryXp);
    const copyCd = getSirenGenesisCopyCooldown(masteryXp);
    const baseSkills = hero.skills.slice(0, 5).map((s) =>
      s.id === 'siren_genesis_core' ? { ...s, cooldown: copyCd } : s
    );
    const slots = Array.from({ length: slotCount }, (_, idx) =>
      buildSirenDynamicSlotSkill(5 + idx, idx, null)
    );
    activeSkills = [...baseSkills, ...slots];
  }
  return {
    playerName: hero.name,
    playerHp: hero.maxHp,
    playerMaxHp: hero.maxHp,
    playerShield: hero.maxShield,
    playerMaxShield: hero.maxShield,
    playerColor: hero.accentHex,
    bossName: boss.name,
    bossHp: boss.maxHp,
    bossMaxHp: boss.maxHp,
    bossColor: boss.accentHex,
    cooldowns: activeSkills.map((s) =>
      charId === 'diego' && s.slot === 5
        ? DIEGO_FINISHER_INITIAL_CD
        : charId === 'speaker_carrier' &&
            s.slot === 5 &&
            !isSpeakerCarrierWarpUnlocked(masteryXp)
          ? Infinity
          : 0
    ),
    maxCooldowns: activeSkills.map((s) => s.cooldown),
    activeSkills,
    titanBattleMode: false,
    tvmanScreenMode: charId === 'tvman' ? 'red' : undefined,
    tvmanSwordLost: false,
    speakerCarrierWarpUnlocked:
      charId === 'speaker_carrier' ? isSpeakerCarrierWarpUnlocked(masteryXp) : undefined,
    damageDealt: 0,
    elapsedSeconds: 0,
  };
}

export default function App() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<ArenaEngine | null>(null);
  const sfxRef = useRef<SoundFX>(new SoundFX());

  const [bootLoadingMsLeft, setBootLoadingMsLeft] = useState<number>(9000);
  const [phase, setPhase] = useState<GamePhase>('MENU');
  const [selectedChar, setSelectedChar] = useState<CharacterId>('videotaper');
  const [selectedEnemy, setSelectedEnemy] = useState<EnemyId>('gman4');
  const [forceLandscape, setForceLandscape] = useState(false);

  useEffect(() => {
    const startedAt = performance.now();
    const totalMs = 9000;
    const interval = setInterval(() => {
      const elapsed = performance.now() - startedAt;
      const left = Math.max(0, totalMs - elapsed);
      setBootLoadingMsLeft(left);
      if (left <= 0) {
        clearInterval(interval);
      }
    }, 50);
    return () => clearInterval(interval);
  }, []);
  const [muted, setMuted] = useState(false);
  const [articulatedKnees, setArticulatedKnees] = useState(() => {
    try {
      const stored = localStorage.getItem('titan_arena_articulated_knees');
      return stored !== null ? stored === 'true' : true;
    } catch {
      return true;
    }
  });
  const [oldGt4Model, setOldGt4Model] = useState(() => {
    try {
      return localStorage.getItem('titan_arena_old_gt4') === 'true';
    } catch {
      return false;
    }
  });
  const [showFps, setShowFps] = useState(() => {
    try {
      return localStorage.getItem('titan_arena_show_fps') === 'true';
    } catch {
      return false;
    }
  });
  const [hideFloatingText, setHideFloatingText] = useState(() => {
    try {
      return localStorage.getItem('titan_arena_hide_floating_text') === 'true';
    } catch {
      return false;
    }
  });
  const [maxFps, setMaxFps] = useState<number>(() => {
    try {
      const raw = Number(localStorage.getItem('titan_arena_max_fps') ?? '0');
      return [0, 30, 60, 120, 220].includes(raw) ? raw : 0;
    } catch {
      return 0;
    }
  });
  const [autoAim, setAutoAim] = useState(() => {
    try {
      return localStorage.getItem('titan_arena_auto_aim') === 'true';
    } catch {
      return false;
    }
  });
  const [clockmanSkipFar, setClockmanSkipFar] = useState(() => {
    try {
      return localStorage.getItem('titan_arena_clockman_skip_far') === 'true';
    } catch {
      return false;
    }
  });
  const [userProfile, setUserProfile] = useState<UserProfile>(() => getUserProfile());
  const [customNickname, setCustomNicknameState] = useState<string>(() => getCustomNickname());
  const [coins, setCoins] = useState<number>(() => loadLocalCoins(getUserProfile().id));
  const [x18Fragments, setX18Fragments] = useState<number>(() => loadX18Fragments(getUserProfile().id));
  const [genesisCores, setGenesisCores] = useState<number>(() => loadGenesisCores(getUserProfile().id));
  const [playtimeSeconds, setPlaytimeSeconds] = useState<number>(() => loadPlaytimeSeconds(getUserProfile().id));
  const [charMastery, setCharMastery] = useState<CharMasteryMap>(() => loadCharMastery(getUserProfile().id));
  const [unlockedChars, setUnlockedChars] = useState<Record<string, boolean>>(() => {
    const initial = loadUnlockedChars(getUserProfile().id);
    if (loadPlaytimeSeconds(getUserProfile().id) >= CLOCKMAN_UNLOCK_PLAYTIME_SECONDS) {
      initial.clockman = true;
    }
    return initial;
  });
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [pvpOpen, setPvpOpen] = useState(false);
  const [pvpRoundNotice, setPvpRoundNotice] = useState<{ kind: 'win' | 'loss' | 'info'; text: string } | null>(null);
  const pvpReturnTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [coopOpen, setCoopOpen] = useState(false);
  const [coopRoom, setCoopRoom] = useState<CoopRoomSummary | null>(null);
  const [coopMyId, setCoopMyId] = useState('');
  const [coopError, setCoopError] = useState('');
  const [coopNotice, setCoopNotice] = useState<string | null>(null);
  const [coopLoading, setCoopLoading] = useState(false);
  const lastCoopMatchKeyRef = useRef<string>('');
  const phaseRef = useRef<GamePhase>('MENU');
  const [secretCodeModalOpen, setSecretCodeModalOpen] = useState(false);
  const [achievementsOpen, setAchievementsOpen] = useState(false);
  const [inventoryOpen, setInventoryOpen] = useState(false);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const [isSandbox, setIsSandbox] = useState(false);
  const [sandboxChar, setSandboxChar] = useState<CharacterId>('videotaper');
  const [sandboxConsoleOpen, setSandboxConsoleOpen] = useState(false);
  const [sandboxCommandsOpen, setSandboxCommandsOpen] = useState(false);
  const [sandboxDraftCommand, setSandboxDraftCommand] = useState('');
  const [lastResult, setLastResult] = useState<BattleResult | null>(null);
  const [grantBanner, setGrantBanner] = useState<string | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(() => auth.currentUser);
  const [firebaseAuthReady, setFirebaseAuthReady] = useState(false);
  const [firebaseQuotaExceeded, setFirebaseQuotaExceeded] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [lastCloudSaveAt, setLastCloudSaveAt] = useState<number | null>(null);
  const [manualSaveCooldown, setManualSaveCooldown] = useState<number>(() => readRemainingManualCooldown());
  const [manualSaving, setManualSaving] = useState(false);
  const lastSyncRef = useRef<number>(0);
  const hasInitialSyncCompletedRef = useRef(false);
  const lastFirestoreFingerprintRef = useRef<string>('');
  const lastFirestoreWriteAtRef = useRef<number>(0);
  const firestoreDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const firebaseUserRef = useRef<User | null>(auth.currentUser);
  const unlockedCharsRef = useRef(unlockedChars);
  const [hud, setHud] = useState<HudSnapshot>(() => buildInitialHud('videotaper', 'gman4'));

  const activeChar: CharacterId = isSandbox ? sandboxChar : selectedChar;
  const effectiveActiveChar: CharacterId = phase === 'PLAYING' && hud.activeCharId ? hud.activeCharId : activeChar;

  useEffect(() => {
    unlockedCharsRef.current = unlockedChars;
  }, [unlockedChars]);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    firebaseUserRef.current = firebaseUser;
  }, [firebaseUser]);

  // Subscribe to Firebase Authentication state once
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setFirebaseUser(nextUser);
      firebaseUserRef.current = nextUser;
      setFirebaseAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Tick down the 30-second cooldown for the manual "Сохранить всё" button only while active
  useEffect(() => {
    if (manualSaveCooldown <= 0) return;
    const timer = setTimeout(() => {
      setManualSaveCooldown(readRemainingManualCooldown());
    }, 1000);
    return () => clearTimeout(timer);
  }, [manualSaveCooldown]);

  // Quota-safe Firestore flush: skips if unauthenticated, not initialized, unchanged (fingerprint match), or empty
  const flushFirestoreIfDirty = useCallback(
    async (minGapMs: number = FIRESTORE_MIN_AUTO_GAP_MS): Promise<boolean> => {
      const fbUser = firebaseUserRef.current;
      if (!fbUser || !fbUser.emailVerified || !hasInitialSyncCompletedRef.current) {
        return false;
      }
      const now = Date.now();
      if (minGapMs > 0 && now - lastFirestoreWriteAtRef.current < minGapMs) {
        return false;
      }
      const snapshot = buildLocalProfileSnapshot(userProfile.id);
      if (!isMeaningfulProfile(snapshot)) {
        return false;
      }
      const fp = getProfileFingerprint(snapshot, 60);
      if (fp === lastFirestoreFingerprintRef.current) {
        setHasUnsavedChanges(false);
        return false;
      }
      lastFirestoreWriteAtRef.current = now;
      const res = await saveFirestoreProfile(fbUser.uid, userProfile.id, {
        coins: snapshot.coins,
        unlockedChars: snapshot.unlockedChars,
        customNickname: snapshot.customNickname,
        tvmanDamage: snapshot.tvmanDamage,
        juggernautKilledByTvman: snapshot.juggernautKilledByTvman,
        tvmanAchievementUnlocked: snapshot.tvmanAchievementUnlocked,
        titanDamage: snapshot.titanDamage,
        juggernautKilledByTitan: snapshot.juggernautKilledByTitan,
        titanAchievementUnlocked: snapshot.titanAchievementUnlocked,
        speakermanDamage: snapshot.speakermanDamage || 0,
        scientistKilledByTitan: snapshot.scientistKilledByTitan || 0,
        scientistKilledByTvman: snapshot.scientistKilledByTvman || 0,
        gman4KilledAny: snapshot.gman4KilledAny || 0,
        speakermanAchievementUnlocked: Boolean(snapshot.speakermanAchievementUnlocked),
        scientistKilledAny: snapshot.scientistKilledAny || 0,
        skullKilledAny: snapshot.skullKilledAny || 0,
        mafiaAchievementUnlocked: Boolean(snapshot.mafiaAchievementUnlocked),
        naGman4ByTvman: snapshot.naGman4ByTvman || 0,
        naGman4ByTitan: snapshot.naGman4ByTitan || 0,
        naGman4BySpeakerman: snapshot.naGman4BySpeakerman || 0,
        naJuggernautAny: snapshot.naJuggernautAny || 0,
        naWatchmanAny: snapshot.naWatchmanAny || 0,
        naDetainerAny: snapshot.naDetainerAny || 0,
        naAstroufoAny: snapshot.naAstroufoAny || 0,
        newAllianceQuestUnlocked: Boolean(snapshot.newAllianceQuestUnlocked),
        gbGman4Any: snapshot.gbGman4Any || 0,
        gbSciByUsc: snapshot.gbSciByUsc || 0,
        gbSkullByMafia: snapshot.gbSkullByMafia || 0,
        gBossQuestUnlocked: Boolean(snapshot.gBossQuestUnlocked),
        ydJuggByTvman: snapshot.ydJuggByTvman || 0,
        ydDetainerAny: snapshot.ydDetainerAny || 0,
        ydDamageAny: snapshot.ydDamageAny || 0,
        ydSciByTvman: snapshot.ydSciByTvman || 0,
        yourDoomQuestUnlocked: Boolean(snapshot.yourDoomQuestUnlocked),
        ighDoomCh2: snapshot.ighDoomCh2 || 0,
        ighDuchess: snapshot.ighDuchess || 0,
        ighJuggernaut: snapshot.ighJuggernaut || 0,
        iGodHereQuestUnlocked: Boolean(snapshot.iGodHereQuestUnlocked),
        atSpeakermanDamage: snapshot.atSpeakermanDamage || 0,
        atJuggByTvman: snapshot.atJuggByTvman || 0,
        atWatchmanAny: snapshot.atWatchmanAny || 0,
        astroTechQuestUnlocked: Boolean(snapshot.astroTechQuestUnlocked),
        playtimeSeconds: snapshot.playtimeSeconds || 0,
        charMastery: buildCompactCharMastery(snapshot.charMastery),
        claimedGrantIds: snapshot.claimedGrantIds || [],
      });
      if (res.ok) {
        lastFirestoreFingerprintRef.current = fp;
        setHasUnsavedChanges(false);
        setLastCloudSaveAt(Date.now());
        setFirebaseQuotaExceeded(false);
        return true;
      }
      if (res.quotaExceeded) {
        setFirebaseQuotaExceeded(true);
      }
      return false;
    },
    [userProfile.id]
  );

  // Coalesce milestone changes into a single delayed Firestore write instead of writing on every action
  const scheduleFirestoreAutoSave = useCallback(() => {
    setHasUnsavedChanges(true);
    const fbUser = firebaseUserRef.current;
    if (!fbUser || !fbUser.emailVerified || !hasInitialSyncCompletedRef.current) return;
    if (firestoreDebounceRef.current) {
      clearTimeout(firestoreDebounceRef.current);
    }
    const elapsed = Date.now() - lastFirestoreWriteAtRef.current;
    const waitMs = Math.max(FIRESTORE_DEBOUNCE_MS, FIRESTORE_MIN_AUTO_GAP_MS - elapsed);
    firestoreDebounceRef.current = setTimeout(() => {
      firestoreDebounceRef.current = null;
      void flushFirestoreIfDirty(FIRESTORE_MIN_AUTO_GAP_MS);
    }, waitMs);
  }, [flushFirestoreIfDirty]);

  useEffect(() => {
    return () => {
      if (firestoreDebounceRef.current) {
        clearTimeout(firestoreDebounceRef.current);
      }
    };
  }, []);

  // Periodic background flush every 5 minutes — performs 0 writes if nothing changed
  useEffect(() => {
    const interval = setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      void flushFirestoreIfDirty(FIRESTORE_MIN_AUTO_GAP_MS);
    }, FIRESTORE_AUTO_INTERVAL_MS);

    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        void flushFirestoreIfDirty(90_000);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [flushFirestoreIfDirty]);

  const awardVictoryCoinRef = useRef<(enemyId?: EnemyId, secretVictory?: boolean) => void>(() => {});
  const earnInfiniteCoinRef = useRef<(amount: number) => void>(() => {});
  const earnMasteryRef = useRef<(charId: CharacterId, amount: number) => void>(() => {});

  const earnMastery = useCallback((charId: CharacterId, amount: number) => {
    const safeAmount = Number.isFinite(amount) && amount > 0 ? Math.floor(amount) : 0;
    if (safeAmount <= 0) return;
    const next = addCharMasteryXp(userProfile.id, charId, safeAmount);
    setCharMastery({ ...next });
    const snapshot = buildLocalProfileSnapshot(userProfile.id);
    let yourDoomUnlockedNow = Boolean(snapshot.yourDoomQuestUnlocked);
    if (
      charId === 'tvman' &&
      !yourDoomUnlockedNow &&
      isYourDoomQuestUnlocked(userProfile.id, unlockedCharsRef.current, next)
    ) {
      unlockYourDoomQuest(userProfile.id);
      yourDoomUnlockedNow = true;
      setGrantBanner('🏆 Квест «Your Doom» выполнен! Watch Man Of TV Man теперь можно купить за 25000 🪙');
      setTimeout(() => setGrantBanner(null), 6500);
    }
    let mainCharacterUnlockedNow = Boolean(snapshot.mainCharacterQuestUnlocked);
    if (
      (charId === 'injured_speakerman' || charId === 'executioner') &&
      !mainCharacterUnlockedNow &&
      isMainCharacterQuestUnlocked(userProfile.id, next)
    ) {
      unlockMainCharacterQuest(userProfile.id);
      mainCharacterUnlockedNow = true;
      setGrantBanner('🏆 Квест «The main character» выполнен! Speaker Carrier доступен к покупке за 20000 🪙');
      setTimeout(() => setGrantBanner(null), 6500);
    }
    saveProfileEverywhere(userProfile.id, {
      ...snapshot,
      yourDoomQuestUnlocked: yourDoomUnlockedNow,
      mainCharacterQuestUnlocked: mainCharacterUnlockedNow,
      charMastery: next,
      updatedAt: Date.now(),
    });
    setHasUnsavedChanges(true);
    scheduleFirestoreAutoSave();
  }, [userProfile.id, scheduleFirestoreAutoSave]);

  const awardVictoryCoin = useCallback((enemyId?: EnemyId, secretVictory?: boolean) => {
    const reward = secretVictory
      ? 4000
      : enemyId && ENEMIES[enemyId]
        ? ENEMIES[enemyId].coinReward
        : 150;
    setCoins((prev) => {
      const next = prev + reward;
      const snapshot = buildLocalProfileSnapshot(userProfile.id);
      saveProfileEverywhere(userProfile.id, {
        ...snapshot,
        coins: next,
        unlockedChars,
        updatedAt: Date.now(),
      });
      setHasUnsavedChanges(true);
      return next;
    });
  }, [userProfile.id, unlockedChars]);

  const earnInfiniteCoin = useCallback((amount: number) => {
    const safeAmount = Math.max(0, Math.floor(amount));
    if (safeAmount <= 0) return;
    setCoins((prev) => {
      const next = prev + safeAmount;
      const snapshot = buildLocalProfileSnapshot(userProfile.id);
      saveProfileEverywhere(userProfile.id, {
        ...snapshot,
        coins: next,
        unlockedChars,
        updatedAt: Date.now(),
      });
      setHasUnsavedChanges(true);
      return next;
    });
  }, [userProfile.id, unlockedChars]);

  useEffect(() => {
    awardVictoryCoinRef.current = awardVictoryCoin;
  }, [awardVictoryCoin]);

  useEffect(() => {
    earnInfiniteCoinRef.current = earnInfiniteCoin;
  }, [earnInfiniteCoin]);

  useEffect(() => {
    earnMasteryRef.current = earnMastery;
  }, [earnMastery]);

  const handleUnlockChar = useCallback((charId: CharacterId) => {
    const charDef = CHARACTERS[charId];
    if (!charDef || unlockedChars[charId]) return;
    if (charId === 'injured_titan' && !isInjuredTitanAchievementUnlocked(userProfile.id)) return;
    if (charId === 'injured_tvman' && !isTvmanAchievementUnlocked(userProfile.id)) return;
    if (charId === 'injured_speakerman' && !isInjuredSpeakermanAchievementUnlocked(userProfile.id)) return;
    if (charId === 'mafia' && !isMafiaAchievementUnlocked(userProfile.id, Boolean(unlockedChars['executioner']))) return;
    if (
      charId === 'upgrade_scientist' &&
      !(
        isNewAllianceQuestUnlocked(userProfile.id) &&
        isMafiaAchievementUnlocked(userProfile.id, Boolean(unlockedChars['executioner']))
      )
    ) {
      return;
    }
    if (
      charId === 'gt5' &&
      !isGt5EligibleForPurchase(userProfile.id, Boolean(unlockedChars['executioner']))
    ) {
      return;
    }
    if (
      charId === 'watchman_tvman' &&
      !isYourDoomQuestUnlocked(userProfile.id, unlockedChars, charMastery)
    ) {
      return;
    }
    if (
      charId === 'jeffrey' &&
      !isJeffreyEligibleForPurchase(userProfile.id, unlockedChars, charMastery)
    ) {
      return;
    }
    if (
      charId === 'astro_speakerman' &&
      !isAstroSpeakermanEligibleForPurchase(userProfile.id, unlockedChars)
    ) {
      return;
    }
    if (
      charId === 'siren_titan' &&
      !isSirenTitanEligibleForPurchase(userProfile.id, unlockedChars)
    ) {
      return;
    }
    if (
      charId === 'speaker_carrier' &&
      !isSpeakerCarrierEligibleForPurchase(userProfile.id, charMastery)
    ) {
      return;
    }
    const requiredFrags =
      charId === 'gt_x18' ? 404 : charId === 'siren_titan' ? SIREN_TITAN_FRAGMENT_COST : 0;
    const currentFrags = requiredFrags > 0 ? loadX18Fragments(userProfile.id) : 0;
    if (requiredFrags > 0 && currentFrags < requiredFrags) {
      return;
    }
    const requiredCores = charId === 'siren_titan' ? SIREN_TITAN_CORE_COST : 0;
    const currentCores = requiredCores > 0 ? loadGenesisCores(userProfile.id) : 0;
    if (requiredCores > 0 && currentCores < requiredCores) {
      return;
    }
    const price = charDef.coinPrice ?? 0;
    if (coins >= price) {
      if (requiredFrags > 0) {
        const nextFrags = Math.max(0, currentFrags - requiredFrags);
        saveX18Fragments(userProfile.id, nextFrags);
        setX18Fragments(nextFrags);
      }
      if (requiredCores > 0) {
        const nextCores = Math.max(0, currentCores - requiredCores);
        saveGenesisCores(userProfile.id, nextCores);
        setGenesisCores(nextCores);
      }
      if (charId === 'clockman') {
        sfxRef.current.init();
        sfxRef.current.clockmanSfx();
      }
      const willUnlockMafia =
        !unlockedChars.mafia &&
        (charId === 'mafia' ||
          (charId === 'executioner' && isMafiaAchievementUnlocked(userProfile.id, true)));
      if (willUnlockMafia) {
        unlockMafiaAchievement(userProfile.id);
      }
      const newAllianceDone = isNewAllianceQuestUnlocked(userProfile.id);
      const willUnlockUpgradeScientist =
        !unlockedChars.upgrade_scientist &&
        newAllianceDone &&
        (willUnlockMafia || isMafiaAchievementUnlocked(userProfile.id, Boolean(unlockedChars.executioner) || charId === 'executioner'));
      const prospectiveUnlocked = {
        ...unlockedChars,
        [charId]: true,
        ...(willUnlockMafia ? { mafia: true } : {}),
        ...(willUnlockUpgradeScientist ? { upgrade_scientist: true } : {}),
      };
      const wasYourDoomDone = isYourDoomQuestUnlocked(userProfile.id, unlockedChars, charMastery);
      const justCompletedYourDoom =
        !wasYourDoomDone &&
        isYourDoomQuestUnlocked(userProfile.id, prospectiveUnlocked, charMastery);
      if (justCompletedYourDoom) {
        unlockYourDoomQuest(userProfile.id);
      }
      const wasIGodHereDone = isIGodHereQuestUnlocked(userProfile.id, unlockedChars, charMastery);
      const justCompletedIGodHere =
        !wasIGodHereDone &&
        isIGodHereQuestUnlocked(userProfile.id, prospectiveUnlocked, charMastery);
      if (justCompletedIGodHere) {
        unlockIGodHereQuest(userProfile.id);
      }
      const wasAstroTechDone = isAstroTechQuestUnlocked(userProfile.id, unlockedChars);
      const justCompletedAstroTech =
        !wasAstroTechDone &&
        isAstroTechQuestUnlocked(userProfile.id, prospectiveUnlocked);
      if (justCompletedAstroTech) {
        unlockAstroTechQuest(userProfile.id);
      }
      const wasOverSoundDone = isOverSoundQuestUnlocked(userProfile.id, unlockedChars);
      const justCompletedOverSound =
        !wasOverSoundDone &&
        isOverSoundQuestUnlocked(userProfile.id, prospectiveUnlocked);
      if (justCompletedOverSound) {
        unlockOverSoundQuest(userProfile.id);
      }
      setCoins((prev) => {
        const next = Math.max(0, prev - price);
        setUnlockedChars((prevUnlocked) => {
          const nextUnlocked = { ...prevUnlocked, [charId]: true };
          let mafiaAchieved = Boolean(prevUnlocked.mafia);
          if (
            charId === 'mafia' ||
            (charId === 'executioner' && isMafiaAchievementUnlocked(userProfile.id, true))
          ) {
            nextUnlocked.mafia = true;
            mafiaAchieved = true;
          }
          if (newAllianceDone && mafiaAchieved) {
            nextUnlocked.upgrade_scientist = true;
          }
          const latestMastery = loadCharMastery(userProfile.id);
          const yourDoomAchieved =
            wasYourDoomDone ||
            isYourDoomQuestUnlocked(userProfile.id, nextUnlocked, latestMastery);
          if (yourDoomAchieved) {
            unlockYourDoomQuest(userProfile.id);
          }
          const iGodHereAchieved =
            wasIGodHereDone ||
            isIGodHereQuestUnlocked(userProfile.id, nextUnlocked, latestMastery);
          if (iGodHereAchieved) {
            unlockIGodHereQuest(userProfile.id);
          }
          const astroTechAchieved =
            wasAstroTechDone ||
            isAstroTechQuestUnlocked(userProfile.id, nextUnlocked);
          if (astroTechAchieved) {
            unlockAstroTechQuest(userProfile.id);
          }
          const overSoundAchieved =
            wasOverSoundDone ||
            isOverSoundQuestUnlocked(userProfile.id, nextUnlocked);
          if (overSoundAchieved) {
            unlockOverSoundQuest(userProfile.id);
          }
          const snapshot = buildLocalProfileSnapshot(userProfile.id);
          saveProfileEverywhere(userProfile.id, {
            ...snapshot,
            coins: next,
            x18Fragments: requiredFrags > 0 ? Math.max(0, currentFrags - requiredFrags) : snapshot.x18Fragments,
            genesisCores: requiredCores > 0 ? Math.max(0, currentCores - requiredCores) : snapshot.genesisCores,
            unlockedChars: nextUnlocked,
            mafiaAchievementUnlocked: Boolean(snapshot.mafiaAchievementUnlocked) || mafiaAchieved,
            yourDoomQuestUnlocked: Boolean(snapshot.yourDoomQuestUnlocked) || yourDoomAchieved,
            iGodHereQuestUnlocked: Boolean(snapshot.iGodHereQuestUnlocked) || iGodHereAchieved,
            astroTechQuestUnlocked: Boolean(snapshot.astroTechQuestUnlocked) || astroTechAchieved,
            overSoundQuestUnlocked: Boolean(snapshot.overSoundQuestUnlocked) || overSoundAchieved,
            updatedAt: Date.now(),
          });
          scheduleFirestoreAutoSave();
          return nextUnlocked;
        });
        return next;
      });
      if (justCompletedOverSound) {
        setGrantBanner('🏆 Квест «OverSound» выполнен! Siren Titan доступен к покупке за 800 X18 и 1 Genesis Core!');
        setTimeout(() => setGrantBanner(null), 6500);
      } else if (justCompletedAstroTech) {
        setGrantBanner('🏆 Квест «Astro Technology» выполнен! Astro Titan Speaker Man доступен за 25000 🪙');
        setTimeout(() => setGrantBanner(null), 6500);
      } else if (justCompletedIGodHere) {
        setGrantBanner('🏆 Квест «I GOD HERE» выполнен! Jeffrey теперь можно купить за 50000 🪙');
        setTimeout(() => setGrantBanner(null), 6500);
      } else if (justCompletedYourDoom) {
        setGrantBanner('🏆 Квест «Your Doom» выполнен! Watch Man Of TV Man теперь можно купить за 25000 🪙');
        setTimeout(() => setGrantBanner(null), 6500);
      } else if (willUnlockUpgradeScientist) {
        setGrantBanner('🏆 Квесты «New Allince» и «The Mafia» выполнены! Upgrade Skibidi Scientis разблокирован!');
        setTimeout(() => setGrantBanner(null), 6500);
      } else if (willUnlockMafia) {
        setGrantBanner('🏆 Квест «The Mafia» выполнен! Semi-Titan Mafia разблокирован!');
        setTimeout(() => setGrantBanner(null), 6500);
      }
    }
  }, [coins, userProfile.id, unlockedChars, charMastery, scheduleFirestoreAutoSave]);

  const handleSkipInjuredSpeakermanQuest = useCallback(() => {
    const skipCost = 15000;
    if (isInjuredSpeakermanAchievementUnlocked(userProfile.id)) return;
    if (coins < skipCost) return;
    unlockInjuredSpeakermanAchievement(userProfile.id);
    setCoins((prev) => {
      const next = Math.max(0, prev - skipCost);
      const snapshot = buildLocalProfileSnapshot(userProfile.id);
      saveProfileEverywhere(userProfile.id, {
        ...snapshot,
        coins: next,
        unlockedChars,
        speakermanAchievementUnlocked: true,
        updatedAt: Date.now(),
      });
      scheduleFirestoreAutoSave();
      return next;
    });
    setGrantBanner('✅ Квест «Перегруженный Спикер» пропущен! Можно купить за 17500 🪙');
    setTimeout(() => setGrantBanner(null), 5500);
  }, [coins, userProfile.id, unlockedChars, scheduleFirestoreAutoSave]);

  const handleSkipNewAllianceQuest = useCallback(() => {
    const skipCost = NEW_ALLIANCE_SKIP_COST;
    if (isNewAllianceQuestUnlocked(userProfile.id)) return;
    if (coins < skipCost) return;
    unlockNewAllianceQuest(userProfile.id);
    const mafiaDone = isMafiaAchievementUnlocked(userProfile.id, Boolean(unlockedChars.executioner));
    const nextUnlockedChars = mafiaDone
      ? { ...unlockedChars, upgrade_scientist: true }
      : unlockedChars;
    if (mafiaDone) {
      setUnlockedChars((prev) => (prev.upgrade_scientist ? prev : { ...prev, upgrade_scientist: true }));
    }
    setCoins((prev) => {
      const next = Math.max(0, prev - skipCost);
      const snapshot = buildLocalProfileSnapshot(userProfile.id);
      saveProfileEverywhere(userProfile.id, {
        ...snapshot,
        coins: next,
        unlockedChars: nextUnlockedChars,
        newAllianceQuestUnlocked: true,
        updatedAt: Date.now(),
      });
      scheduleFirestoreAutoSave();
      return next;
    });
    setGrantBanner(
      mafiaDone
        ? '🏆 Квест «New Allince» пропущен! Upgrade Skibidi Scientis разблокирован!'
        : '✅ Квест «New Allince» пропущен! Для получения завершите ещё квест «The Mafia».'
    );
    setTimeout(() => setGrantBanner(null), 6000);
  }, [coins, userProfile.id, unlockedChars, scheduleFirestoreAutoSave]);

  const handleSkipGBossQuest = useCallback(() => {
    const skipCost = G_BOSS_SKIP_COST;
    if (isGBossQuestUnlocked(userProfile.id)) return;
    if (coins < skipCost) return;
    unlockGBossQuest(userProfile.id);
    const eligibleForGt5 = isGt5EligibleForPurchase(userProfile.id, Boolean(unlockedChars.executioner));
    setCoins((prev) => {
      const next = Math.max(0, prev - skipCost);
      const snapshot = buildLocalProfileSnapshot(userProfile.id);
      saveProfileEverywhere(userProfile.id, {
        ...snapshot,
        coins: next,
        unlockedChars,
        gBossQuestUnlocked: true,
        updatedAt: Date.now(),
      });
      scheduleFirestoreAutoSave();
      return next;
    });
    setGrantBanner(
      eligibleForGt5
        ? '✅ Квест «G-Boss» пропущен! G-T 5.0 теперь можно купить за 35000 🪙'
        : '✅ Квест «G-Boss» пропущен! Для покупки G-T 5.0 завершите ещё «The Mafia» и «New Allince».'
    );
    setTimeout(() => setGrantBanner(null), 6000);
  }, [coins, userProfile.id, unlockedChars, scheduleFirestoreAutoSave]);

  const handleSkipYourDoomQuest = useCallback(() => {
    const skipCost = YOUR_DOOM_SKIP_COST;
    if (isYourDoomQuestUnlocked(userProfile.id, unlockedChars, charMastery)) return;
    if (coins < skipCost) return;
    unlockYourDoomQuest(userProfile.id);
    setCoins((prev) => {
      const next = Math.max(0, prev - skipCost);
      const snapshot = buildLocalProfileSnapshot(userProfile.id);
      saveProfileEverywhere(userProfile.id, {
        ...snapshot,
        coins: next,
        unlockedChars,
        yourDoomQuestUnlocked: true,
        updatedAt: Date.now(),
      });
      scheduleFirestoreAutoSave();
      return next;
    });
    setGrantBanner('✅ Квест «Your Doom» пропущен! Watch Man Of TV Man теперь можно купить за 25000 🪙');
    setTimeout(() => setGrantBanner(null), 6000);
  }, [coins, userProfile.id, unlockedChars, charMastery, scheduleFirestoreAutoSave]);

  const handleSkipIGodHereQuest = useCallback(() => {
    const skipCost = I_GOD_HERE_SKIP_COST;
    if (isIGodHereQuestUnlocked(userProfile.id, unlockedChars, charMastery)) return;
    if (coins < skipCost) return;
    unlockIGodHereQuest(userProfile.id);
    setCoins((prev) => {
      const next = Math.max(0, prev - skipCost);
      const snapshot = buildLocalProfileSnapshot(userProfile.id);
      saveProfileEverywhere(userProfile.id, {
        ...snapshot,
        coins: next,
        unlockedChars,
        iGodHereQuestUnlocked: true,
        updatedAt: Date.now(),
      });
      scheduleFirestoreAutoSave();
      return next;
    });
    setGrantBanner('✅ Квест «I GOD HERE» пропущен! Jeffrey теперь можно купить за 50000 🪙');
    setTimeout(() => setGrantBanner(null), 6000);
  }, [coins, userProfile.id, unlockedChars, charMastery, scheduleFirestoreAutoSave]);

  const handleSkipAstroTechQuest = useCallback(() => {
    const skipCost = ASTRO_TECH_SKIP_COST;
    if (isAstroTechQuestUnlocked(userProfile.id, unlockedChars)) return;
    if (coins < skipCost) return;
    unlockAstroTechQuest(userProfile.id);
    setCoins((prev) => {
      const next = Math.max(0, prev - skipCost);
      const snapshot = buildLocalProfileSnapshot(userProfile.id);
      saveProfileEverywhere(userProfile.id, {
        ...snapshot,
        coins: next,
        unlockedChars,
        astroTechQuestUnlocked: true,
        updatedAt: Date.now(),
      });
      scheduleFirestoreAutoSave();
      return next;
    });
    setGrantBanner('✅ Квест «Astro Technology» пропущен! Astro Titan Speaker Man теперь можно купить за 25000 🪙');
    setTimeout(() => setGrantBanner(null), 6000);
  }, [coins, userProfile.id, unlockedChars, scheduleFirestoreAutoSave]);

  const handleSkipMainCharacterQuest = useCallback(() => {
    const skipCost = MAIN_CHARACTER_SKIP_COST;
    if (isMainCharacterQuestUnlocked(userProfile.id, charMastery)) return;
    if (coins < skipCost) return;
    unlockMainCharacterQuest(userProfile.id);
    setCoins((prev) => {
      const next = Math.max(0, prev - skipCost);
      const snapshot = buildLocalProfileSnapshot(userProfile.id);
      saveProfileEverywhere(userProfile.id, {
        ...snapshot,
        coins: next,
        unlockedChars,
        mainCharacterQuestUnlocked: true,
        updatedAt: Date.now(),
      });
      scheduleFirestoreAutoSave();
      return next;
    });
    setGrantBanner('✅ Квест «The main character» пропущен! Speaker Carrier теперь можно купить за 20000 🪙');
    setTimeout(() => setGrantBanner(null), 6000);
  }, [coins, userProfile.id, unlockedChars, charMastery, scheduleFirestoreAutoSave]);

  const handleAddBonusCoins = useCallback((amount: number) => {
    setCoins((prev) => {
      const next = prev + amount;
      const snapshot = buildLocalProfileSnapshot(userProfile.id);
      saveProfileEverywhere(userProfile.id, {
        ...snapshot,
        coins: next,
        unlockedChars,
        updatedAt: Date.now(),
      });
      scheduleFirestoreAutoSave();
      return next;
    });
  }, [userProfile.id, unlockedChars, scheduleFirestoreAutoSave]);

  // Synchronize profile (localStorage + Telegram Cloud + server + Firestore if signed in) and apply one-time recovery/grants
  const runProfileSync = useCallback((force: boolean = false) => {
    const now = Date.now();
    if (!force && now - lastSyncRef.current < 4000) return;
    lastSyncRef.current = now;
    const fbUid = firebaseUserRef.current?.emailVerified ? firebaseUserRef.current.uid : null;
    syncFullProfile(userProfile.id, userProfile.username, fbUid).then((synced) => {
      hasInitialSyncCompletedRef.current = true;
      setCoins(synced.coins);
      setX18Fragments(loadX18Fragments(userProfile.id));
      setGenesisCores(loadGenesisCores(userProfile.id));
      setPlaytimeSeconds(synced.playtimeSeconds || 0);
      setCharMastery(synced.charMastery || {});
      setUnlockedChars(synced.unlockedChars);
      if (synced.firestoreSynced) {
        lastFirestoreFingerprintRef.current = getProfileFingerprint(synced, 60);
        lastFirestoreWriteAtRef.current = Date.now();
        setHasUnsavedChanges(false);
        setLastCloudSaveAt(Date.now());
      }
      if (synced.quotaExceeded) {
        setFirebaseQuotaExceeded(true);
      }
      if (synced.customNickname) {
        setCustomNicknameState(synced.customNickname);
        setUserProfile(getUserProfile());
      }
      if (synced.claimedGrant) {
        const parts: string[] = [];
        if (synced.claimedGrant.coins > 0) {
          parts.push(`+${synced.claimedGrant.coins} 🪙`);
        }
        if (synced.claimedGrant.units.length > 0) {
          if (synced.claimedGrant.units.includes('clockman')) {
            sfxRef.current.init();
            sfxRef.current.clockmanSfx();
          }
          const names = synced.claimedGrant.units.map(
            (id) => CHARACTERS[id as CharacterId]?.name || id
          );
          parts.push(names.join(', '));
        }
        if (parts.length > 0) {
          const isRestore = (synced.claimedGrant.ids ?? []).some((id) => id.startsWith('restore_'));
          setGrantBanner(
            isRestore
              ? `♻️ Прогресс восстановлен: ${parts.join(' · ')}`
              : `🎁 Выдано от @perezC4el: ${parts.join(' · ')}`
          );
          setTimeout(() => setGrantBanner(null), 7000);
        }
      }
    });
  }, [userProfile.id, userProfile.username]);

  // Run one-time sync when auth state resolves or user signs into Google
  useEffect(() => {
    if (!firebaseAuthReady) return;
    runProfileSync(true);
  }, [firebaseAuthReady, firebaseUser?.uid, runProfileSync]);

  // Track active in-game playtime locally every second; NEVER write to clouds before initial sync completes
  useEffect(() => {
    const interval = setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      setPlaytimeSeconds((prev) => {
        const next = prev + 1;
        savePlaytimeSeconds(userProfile.id, next);
        if (next >= CLOCKMAN_UNLOCK_PLAYTIME_SECONDS && !unlockedCharsRef.current.clockman) {
          sfxRef.current.init();
          sfxRef.current.clockmanSfx();
          setUnlockedChars((prevUnlocked) => {
            if (prevUnlocked.clockman) return prevUnlocked;
            const updated = { ...prevUnlocked, clockman: true };
            const snapshot = buildLocalProfileSnapshot(userProfile.id);
            saveProfileEverywhere(userProfile.id, {
              ...snapshot,
              unlockedChars: updated,
              playtimeSeconds: next,
              updatedAt: Date.now(),
            });
            scheduleFirestoreAutoSave();
            return updated;
          });
          setGrantBanner('⏳ 1 час в игре! Titan Clock Man разблокирован!');
          setTimeout(() => setGrantBanner(null), 6500);
        } else if (next % 120 === 0 && hasInitialSyncCompletedRef.current) {
          // Only sync playtime to TG/server every 2 minutes (and NEVER spam Firestore here)
          const snapshot = buildLocalProfileSnapshot(userProfile.id);
          if (isMeaningfulProfile(snapshot)) {
            saveProfileEverywhere(userProfile.id, {
              ...snapshot,
              playtimeSeconds: next,
              updatedAt: Date.now(),
            });
            setHasUnsavedChanges(true);
          }
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [userProfile.id, scheduleFirestoreAutoSave]);

  useEffect(() => {
    if (phase !== 'MENU') return;
    runProfileSync(false);
    const onFocus = () => runProfileSync(false);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        runProfileSync(false);
      }
    };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibility);
    const poll = setInterval(() => {
      if (document.visibilityState === 'visible') {
        runProfileSync(false);
      }
    }, 10000);
    return () => {
      clearInterval(poll);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [phase, runProfileSync]);

  useEffect(() => {
    engineRef.current?.setArticulatedKnees(articulatedKnees);
  }, [articulatedKnees]);

  useEffect(() => {
    engineRef.current?.setOldGt4Model(oldGt4Model);
  }, [oldGt4Model]);

  useEffect(() => {
    engineRef.current?.setHideFloatingText(hideFloatingText);
  }, [hideFloatingText]);

  useEffect(() => {
    engineRef.current?.setAutoAim(autoAim);
  }, [autoAim]);

  useEffect(() => {
    engineRef.current?.setClockmanSkipFar(clockmanSkipFar);
  }, [clockmanSkipFar]);

  useEffect(() => {
    engineRef.current?.setMaxFps(maxFps);
  }, [maxFps]);

  const targetBgmMode: BgmMode =
    bootLoadingMsLeft > 0
      ? 'none'
      : phase === 'MENU'
        ? 'menu'
        : phase === 'PLAYING'
          ? selectedEnemy === 'astrojuggernaut' && !hud.isInfinite
            ? 'baby_juggernaut_battle'
            : effectiveActiveChar === 'speaker_carrier'
              ? 'speaker_carrier_battle'
              : hud.isInfinite
                ? (hud.infiniteWave ?? 1) >= 16
                  ? 'infinite_2'
                  : 'infinite_1'
                : effectiveActiveChar === 'clockman'
                  ? 'clockman_battle'
                  : 'battle'
          : 'none';

  useEffect(() => {
    sfxRef.current.setBgmMode(targetBgmMode, targetBgmMode !== 'menu' && targetBgmMode !== 'none');
  }, [targetBgmMode]);

  useEffect(() => {
    const unlock = () => {
      sfxRef.current.resumeBgmOnGesture();
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  // Initialize ArenaEngine once
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new ArenaEngine(
      canvas,
      sfxRef.current,
      (snapshot) => setHud(snapshot),
      (result) => {
        if (engineRef.current?.isSandboxMode) return;
        if (result.pvpOpponentName) {
          if (pvpReturnTimerRef.current !== null) {
            clearTimeout(pvpReturnTimerRef.current);
          }
          const activeRoom = pvpClient.getRoom();
          const hasBothPlayers = Boolean(activeRoom?.guest);
          const notice: { kind: 'win' | 'loss' | 'info'; text: string } = !activeRoom
            ? { kind: 'info', text: 'Хост покинул комнату' }
            : !hasBothPlayers
              ? { kind: 'info', text: 'Соперник покинул бой' }
              : result.outcome === 'VICTORY'
                ? { kind: 'win', text: '🏆 Вы победили в раунде! Выберите персонажей для следующего боя.' }
                : { kind: 'loss', text: '💀 Вы проиграли раунд! Выберите персонажей для следующего боя.' };

          pvpReturnTimerRef.current = setTimeout(() => {
            pvpReturnTimerRef.current = null;
            engineRef.current?.stop();
            setLastResult(null);
            setPvpRoundNotice(notice);
            setPhase('MENU');
            setPvpOpen(true);
          }, 650);
          return;
        }
        let nextResult = result;
        if (
          !result.pvpOpponentName &&
          result.outcome === 'VICTORY' &&
          (result.enemyId === 'zombie_utsm' || result.enemyId === 'zombie_utvman')
        ) {
          const fragWon =
            result.enemyId === 'zombie_utvman'
              ? rollZombieUtvmanFragments()
              : Math.floor(Math.random() * 11) + 10;
          const nextTotalFrags = addX18Fragments(userProfile.id, fragWon);
          setX18Fragments(nextTotalFrags);

          const wonCore = rollGenesisCoreDrop(result.enemyId);
          if (wonCore) {
            const nextTotalCores = addGenesisCores(userProfile.id, 1);
            setGenesisCores(nextTotalCores);
          }

          const wasOverSoundDone = isOverSoundQuestUnlocked(
            userProfile.id,
            loadUnlockedChars(userProfile.id)
          );
          if (result.enemyId === 'zombie_utvman') {
            addOsZombieUtv(userProfile.id, 1);
          } else {
            addOsZombieUtsm(userProfile.id, 1);
          }
          const nowOverSoundDone = isOverSoundQuestUnlocked(
            userProfile.id,
            loadUnlockedChars(userProfile.id)
          );
          if (nowOverSoundDone) {
            unlockOverSoundQuest(userProfile.id);
          }

          if (nowOverSoundDone && !wasOverSoundDone) {
            setGrantBanner(
              wonCore
                ? `🏆 Квест «OverSound» выполнен! +${fragWon} X18 и +1 🧬 Genesis Core!`
                : `🏆 Квест «OverSound» выполнен! +${fragWon} X18 Fragment!`
            );
          } else if (wonCore) {
            setGrantBanner(`🧬 Редкий дроп: +1 Genesis Core и +${fragWon} осколков X18!`);
          } else {
            setGrantBanner(`💎 Получено ${fragWon} осколков X18 в инвентарь!`);
          }
          setTimeout(() => setGrantBanner(null), 6500);

          const updatedSnapshot = buildLocalProfileSnapshot(userProfile.id);
          saveProfileEverywhere(userProfile.id, {
            ...updatedSnapshot,
            updatedAt: Date.now(),
          });
          setHasUnsavedChanges(true);
          nextResult = {
            ...result,
            x18FragmentsWon: fragWon,
            genesisCoreWon: wonCore,
          };
        }
        setLastResult(nextResult);
        setPhase(result.outcome);
        if (result.charId === 'tvman' && !result.pvpOpponentName) {
          if (result.damageDealt > 0) {
            addTvmanDamage(userProfile.id, result.damageDealt);
          }
          if (result.enemyId === 'astrojuggernaut' && result.outcome === 'VICTORY') {
            markJuggernautKilledByTvman(userProfile.id);
          }
          if (isTvmanAchievementUnlocked(userProfile.id)) {
            unlockTvmanAchievement(userProfile.id);
          }
          const updatedSnapshot = buildLocalProfileSnapshot(userProfile.id);
          saveProfileEverywhere(userProfile.id, {
            ...updatedSnapshot,
            updatedAt: Date.now(),
          });
        }
        if (result.charId === 'titan' && !result.pvpOpponentName) {
          if (result.damageDealt > 0) {
            addTitanDamage(userProfile.id, result.damageDealt);
          }
          if (result.enemyId === 'detainer' && result.outcome === 'VICTORY') {
            markDetainerKilledByTitan(userProfile.id);
          }
          if (isInjuredTitanAchievementUnlocked(userProfile.id)) {
            unlockInjuredTitanAchievement(userProfile.id);
          }
          const updatedSnapshot = buildLocalProfileSnapshot(userProfile.id);
          saveProfileEverywhere(userProfile.id, {
            ...updatedSnapshot,
            updatedAt: Date.now(),
          });
        }
        if (!result.pvpOpponentName) {
          let speakerQuestChanged = false;
          const wasSpeakerUnlocked = isInjuredSpeakermanAchievementUnlocked(userProfile.id);
          if (result.charId === 'titan' && result.enemyId === 'scientist' && result.outcome === 'VICTORY') {
            addScientistKilledByTitan(userProfile.id, 1);
            speakerQuestChanged = true;
          }
          if (result.charId === 'tvman' && result.enemyId === 'scientist' && result.outcome === 'VICTORY') {
            addScientistKilledByTvman(userProfile.id, 1);
            speakerQuestChanged = true;
          }
          if (result.enemyId === 'gman4' && result.outcome === 'VICTORY') {
            addGman4KilledAny(userProfile.id, 1);
            speakerQuestChanged = true;
          }
          if (result.charId === 'speakerman' && result.damageDealt > 0) {
            addSpeakermanDamage(userProfile.id, result.damageDealt);
            speakerQuestChanged = true;
          }
          if (speakerQuestChanged) {
            if (isInjuredSpeakermanAchievementUnlocked(userProfile.id)) {
              unlockInjuredSpeakermanAchievement(userProfile.id);
              if (!wasSpeakerUnlocked) {
                setGrantBanner('🏆 Достижение «Перегруженный Спикер» выполнено! Доступен за 17500 🪙');
                setTimeout(() => setGrantBanner(null), 6500);
              }
            }
            const updatedSnapshot = buildLocalProfileSnapshot(userProfile.id);
            saveProfileEverywhere(userProfile.id, {
              ...updatedSnapshot,
              updatedAt: Date.now(),
            });
            setHasUnsavedChanges(true);
          }

          // "The Mafia" & "New Allince" quests
          if (result.outcome === 'VICTORY') {
            const currentUnlocked = loadUnlockedChars(userProfile.id);
            const hasExec = Boolean(currentUnlocked.executioner);
            const wasMafiaUnlocked = isMafiaAchievementUnlocked(userProfile.id, hasExec) && Boolean(currentUnlocked.mafia);
            const wasNewAllianceUnlocked = isNewAllianceQuestUnlocked(userProfile.id);
            const wasUpgradeScientistUnlocked = Boolean(currentUnlocked.upgrade_scientist);

            let mafiaChanged = false;
            if (result.enemyId === 'scientist') {
              addScientistKilledAny(userProfile.id, 1);
              mafiaChanged = true;
            } else if (result.enemyId === 'skull') {
              addSkullKilledAny(userProfile.id, 1);
              mafiaChanged = true;
            }

            let newAllianceChanged = false;
            if (result.enemyId === 'gman4') {
              if (result.charId === 'tvman') {
                addNaGman4ByTvman(userProfile.id, 1);
                newAllianceChanged = true;
              } else if (result.charId === 'titan') {
                addNaGman4ByTitan(userProfile.id, 1);
                newAllianceChanged = true;
              } else if (result.charId === 'speakerman') {
                addNaGman4BySpeakerman(userProfile.id, 1);
                newAllianceChanged = true;
              }
            } else if (result.enemyId === 'astrojuggernaut') {
              addNaJuggernautAny(userProfile.id, 1);
              newAllianceChanged = true;
            } else if (result.enemyId === 'watchman') {
              addNaWatchmanAny(userProfile.id, 1);
              newAllianceChanged = true;
            } else if (result.enemyId === 'detainer') {
              addNaDetainerAny(userProfile.id, 1);
              newAllianceChanged = true;
            } else if (result.enemyId === 'astroufo') {
              addNaAstroufoAny(userProfile.id, 1);
              newAllianceChanged = true;
            }

            if (mafiaChanged || newAllianceChanged) {
              const nowMafiaUnlocked = isMafiaAchievementUnlocked(userProfile.id, hasExec);
              const nowNewAllianceUnlocked = isNewAllianceQuestUnlocked(userProfile.id);
              const nowUpgradeScientistUnlocked = nowMafiaUnlocked && nowNewAllianceUnlocked;

              if (nowMafiaUnlocked) {
                unlockMafiaAchievement(userProfile.id);
              }
              if (nowNewAllianceUnlocked) {
                unlockNewAllianceQuest(userProfile.id);
              }
              if (nowMafiaUnlocked || nowUpgradeScientistUnlocked) {
                setUnlockedChars((prev) => ({
                  ...prev,
                  ...(nowMafiaUnlocked ? { mafia: true } : {}),
                  ...(nowUpgradeScientistUnlocked ? { upgrade_scientist: true } : {}),
                }));
              }

              if (nowUpgradeScientistUnlocked && !wasUpgradeScientistUnlocked) {
                setGrantBanner('🏆 Квесты «New Allince» и «The Mafia» выполнены! Upgrade Skibidi Scientis разблокирован!');
                setTimeout(() => setGrantBanner(null), 6500);
              } else if (nowMafiaUnlocked && !wasMafiaUnlocked) {
                setGrantBanner('🏆 Квест «The Mafia» выполнен! Semi-Titan Mafia разблокирован!');
                setTimeout(() => setGrantBanner(null), 6500);
              } else if (nowNewAllianceUnlocked && !wasNewAllianceUnlocked) {
                setGrantBanner('✅ Квест «New Allince» выполнен! Осталось выполнить «The Mafia».');
                setTimeout(() => setGrantBanner(null), 6500);
              }

              const updatedSnapshot = buildLocalProfileSnapshot(userProfile.id);
              saveProfileEverywhere(userProfile.id, {
                ...updatedSnapshot,
                unlockedChars: {
                  ...updatedSnapshot.unlockedChars,
                  ...(nowMafiaUnlocked ? { mafia: true } : {}),
                  ...(nowUpgradeScientistUnlocked ? { upgrade_scientist: true } : {}),
                },
                mafiaAchievementUnlocked: Boolean(updatedSnapshot.mafiaAchievementUnlocked) || nowMafiaUnlocked,
                newAllianceQuestUnlocked: Boolean(updatedSnapshot.newAllianceQuestUnlocked) || nowNewAllianceUnlocked,
                updatedAt: Date.now(),
              });
              setHasUnsavedChanges(true);
            }

            // "G-Boss" quest progress
            const wasGBossUnlocked = isGBossQuestUnlocked(userProfile.id);
            let gBossChanged = false;
            if (result.enemyId === 'gman4') {
              addGbGman4Any(userProfile.id, 1);
              gBossChanged = true;
            } else if (result.enemyId === 'scientist' && result.charId === 'upgrade_scientist') {
              addGbSciByUsc(userProfile.id, 1);
              gBossChanged = true;
            } else if (result.enemyId === 'skull' && result.charId === 'mafia') {
              addGbSkullByMafia(userProfile.id, 1);
              gBossChanged = true;
            }
            if (gBossChanged) {
              const nowGBossUnlocked = isGBossQuestUnlocked(userProfile.id);
              if (nowGBossUnlocked) {
                unlockGBossQuest(userProfile.id);
                if (!wasGBossUnlocked) {
                  const allThreeDone = isGt5EligibleForPurchase(userProfile.id, hasExec);
                  setGrantBanner(
                    allThreeDone
                      ? '🏆 Квест «G-Boss» выполнен! G-T 5.0 доступен к покупке за 35000 🪙'
                      : '✅ Квест «G-Boss» выполнен! Для покупки G-T 5.0 нужны также «The Mafia» и «New Allince».'
                  );
                  setTimeout(() => setGrantBanner(null), 6500);
                }
              }
              const updatedGBossSnap = buildLocalProfileSnapshot(userProfile.id);
              saveProfileEverywhere(userProfile.id, {
                ...updatedGBossSnap,
                gBossQuestUnlocked: Boolean(updatedGBossSnap.gBossQuestUnlocked) || nowGBossUnlocked,
                updatedAt: Date.now(),
              });
              setHasUnsavedChanges(true);
            }
          }

          // "Your Doom" quest progress
          const wasYourDoomUnlocked = isYourDoomQuestUnlocked(
            userProfile.id,
            loadUnlockedChars(userProfile.id),
            loadCharMastery(userProfile.id)
          );
          let ydChanged = false;
          if (result.damageDealt > 0) {
            addYdDamageAny(userProfile.id, result.damageDealt);
            ydChanged = true;
          }
          if (result.outcome === 'VICTORY') {
            if (result.charId === 'tvman' && result.enemyId === 'astrojuggernaut') {
              addYdJuggByTvman(userProfile.id, 1);
              ydChanged = true;
            }
            if (result.enemyId === 'detainer') {
              addYdDetainerAny(userProfile.id, 1);
              ydChanged = true;
            }
            if (result.charId === 'tvman' && result.enemyId === 'scientist') {
              addYdSciByTvman(userProfile.id, 1);
              ydChanged = true;
            }
          }
          if (ydChanged) {
            const currentUnlocked = loadUnlockedChars(userProfile.id);
            const currentMastery = loadCharMastery(userProfile.id);
            const nowYourDoomUnlocked = isYourDoomQuestUnlocked(
              userProfile.id,
              currentUnlocked,
              currentMastery
            );
            if (nowYourDoomUnlocked) {
              unlockYourDoomQuest(userProfile.id);
              if (!wasYourDoomUnlocked) {
                setGrantBanner('🏆 Квест «Your Doom» выполнен! Watch Man Of TV Man теперь можно купить за 25000 🪙');
                setTimeout(() => setGrantBanner(null), 6500);
              }
            }
            const updatedYdSnap = buildLocalProfileSnapshot(userProfile.id);
            saveProfileEverywhere(userProfile.id, {
              ...updatedYdSnap,
              yourDoomQuestUnlocked: Boolean(updatedYdSnap.yourDoomQuestUnlocked) || nowYourDoomUnlocked,
              updatedAt: Date.now(),
            });
            setHasUnsavedChanges(true);
            scheduleFirestoreAutoSave();
          }

          // "I GOD HERE" quest progress
          const wasIGodHereUnlocked = isIGodHereQuestUnlocked(
            userProfile.id,
            loadUnlockedChars(userProfile.id),
            loadCharMastery(userProfile.id)
          );
          let ighChanged = false;
          if (result.outcome === 'VICTORY') {
            if (result.doomSecretVictory) {
              addIghDoomCh2(userProfile.id, 1);
              ighChanged = true;
            }
            if (result.enemyId === 'astroduchess') {
              addIghDuchess(userProfile.id, 1);
              ighChanged = true;
            }
            if (result.enemyId === 'astrojuggernaut') {
              addIghJuggernaut(userProfile.id, 1);
              ighChanged = true;
            }
          }
          if (ighChanged) {
            const currentUnlocked = loadUnlockedChars(userProfile.id);
            const currentMastery = loadCharMastery(userProfile.id);
            const nowIGodHereUnlocked = isIGodHereQuestUnlocked(
              userProfile.id,
              currentUnlocked,
              currentMastery
            );
            if (nowIGodHereUnlocked) {
              unlockIGodHereQuest(userProfile.id);
              if (!wasIGodHereUnlocked) {
                setGrantBanner('🏆 Квест «I GOD HERE» выполнен! Jeffrey теперь можно купить за 50000 🪙');
                setTimeout(() => setGrantBanner(null), 6500);
              }
            }
            const updatedIghSnap = buildLocalProfileSnapshot(userProfile.id);
            saveProfileEverywhere(userProfile.id, {
              ...updatedIghSnap,
              iGodHereQuestUnlocked: Boolean(updatedIghSnap.iGodHereQuestUnlocked) || nowIGodHereUnlocked,
              updatedAt: Date.now(),
            });
            setHasUnsavedChanges(true);
            scheduleFirestoreAutoSave();
          }

          // "Astro Technology" quest progress
          const wasAstroTechUnlocked = isAstroTechQuestUnlocked(
            userProfile.id,
            loadUnlockedChars(userProfile.id)
          );
          let atChanged = false;
          if (result.charId === 'speakerman' && result.damageDealt > 0) {
            addAtSpeakermanDamage(userProfile.id, result.damageDealt);
            atChanged = true;
          }
          if (result.outcome === 'VICTORY') {
            if (result.charId === 'tvman' && result.enemyId === 'astrojuggernaut') {
              addAtJuggByTvman(userProfile.id, 1);
              atChanged = true;
            }
            if (result.enemyId === 'watchman') {
              addAtWatchmanAny(userProfile.id, 1);
              atChanged = true;
            }
          }
          if (atChanged) {
            const currentUnlocked = loadUnlockedChars(userProfile.id);
            const nowAstroTechUnlocked = isAstroTechQuestUnlocked(
              userProfile.id,
              currentUnlocked
            );
            if (nowAstroTechUnlocked) {
              unlockAstroTechQuest(userProfile.id);
              if (!wasAstroTechUnlocked) {
                setGrantBanner('🏆 Квест «Astro Technology» выполнен! Astro Titan Speaker Man теперь можно купить за 25000 🪙');
                setTimeout(() => setGrantBanner(null), 6500);
              }
            }
            const updatedAtSnap = buildLocalProfileSnapshot(userProfile.id);
            saveProfileEverywhere(userProfile.id, {
              ...updatedAtSnap,
              astroTechQuestUnlocked: Boolean(updatedAtSnap.astroTechQuestUnlocked) || nowAstroTechUnlocked,
              updatedAt: Date.now(),
            });
            setHasUnsavedChanges(true);
            scheduleFirestoreAutoSave();
          }

          // "The main character" quest progress
          if (
            result.outcome === 'VICTORY' &&
            result.charId === 'astro_speakerman' &&
            result.enemyId === 'watchman'
          ) {
            const latestMastery = loadCharMastery(userProfile.id);
            const wasMcUnlocked = isMainCharacterQuestUnlocked(userProfile.id, latestMastery);
            const nextMcWod = addMcWatchmanByAstro(userProfile.id, 1);
            const nowMcUnlocked = isMainCharacterQuestUnlocked(userProfile.id, latestMastery);
            if (nowMcUnlocked) {
              unlockMainCharacterQuest(userProfile.id);
              if (!wasMcUnlocked) {
                setGrantBanner('🏆 Квест «The main character» выполнен! Speaker Carrier можно купить за 20000 🪙');
                setTimeout(() => setGrantBanner(null), 6500);
              }
            }
            const updatedMcSnap = buildLocalProfileSnapshot(userProfile.id);
            saveProfileEverywhere(userProfile.id, {
              ...updatedMcSnap,
              mcWatchmanByAstro: Math.max(updatedMcSnap.mcWatchmanByAstro || 0, nextMcWod),
              mainCharacterQuestUnlocked: Boolean(updatedMcSnap.mainCharacterQuestUnlocked) || nowMcUnlocked,
              updatedAt: Date.now(),
            });
            setHasUnsavedChanges(true);
            scheduleFirestoreAutoSave();
          }

        }
        if (result.outcome === 'VICTORY') {
          incrementLocalWins(userProfile.id);
          if (!result.pvpOpponentName && !result.isInfinite) {
            awardVictoryCoinRef.current(result.enemyId, result.doomSecretVictory);
          }
        }
      }
    );
    engine.setOnEarnCoins((amount) => earnInfiniteCoinRef.current(amount));
    engine.setArticulatedKnees(articulatedKnees);
    engine.setOldGt4Model(oldGt4Model);
    engine.setHideFloatingText(hideFloatingText);
    engine.setAutoAim(autoAim);
    engine.setClockmanSkipFar(clockmanSkipFar);
    engine.setMaxFps(maxFps);
    engine.setCharMastery(charMastery);
    engine.setOnEarnMastery((charId, amount) => {
      earnMasteryRef.current(charId, amount);
    });
    engineRef.current = engine;

    const resizeCanvas = () => {
      const stage = stageRef.current;
      if (!stage) return;
      engine.resize(stage.clientWidth, stage.clientHeight);
    };

    resizeCanvas();
    const observer = new ResizeObserver(resizeCanvas);
    if (stageRef.current) {
      observer.observe(stageRef.current);
    }
    window.addEventListener('resize', resizeCanvas);

    return () => {
      if (pvpReturnTimerRef.current !== null) {
        clearTimeout(pvpReturnTimerRef.current);
        pvpReturnTimerRef.current = null;
      }
      window.removeEventListener('resize', resizeCanvas);
      observer.disconnect();
      engine.stop();
      engineRef.current = null;
    };
  }, []);

  // Sync forceLandscape mode to engine and resize canvas
  useEffect(() => {
    engineRef.current?.setForceLandscape(forceLandscape);
    const stage = stageRef.current;
    if (stage && engineRef.current) {
      const raf = requestAnimationFrame(() => {
        engineRef.current?.resize(stage.clientWidth, stage.clientHeight);
      });
      return () => cancelAnimationFrame(raf);
    }
  }, [forceLandscape]);

  // Sync charMastery to engine
  useEffect(() => {
    engineRef.current?.setCharMastery(charMastery);
  }, [charMastery]);

  const startBattle = useCallback(
    (charId: CharacterId, enemyId: EnemyId) => {
      const reqCharId = ENEMIES[enemyId]?.requiresCharId;
      if (reqCharId && !unlockedCharsRef.current[reqCharId]) {
        return;
      }
      if (coopClient.getRoom()) {
        coopClient.leaveRoom();
        setCoopRoom(null);
        setCoopMyId('');
        lastCoopMatchKeyRef.current = '';
      }
      sfxRef.current.init();
      setIsSandbox(false);
      setSandboxConsoleOpen(false);
      setSelectedChar(charId);
      setSelectedEnemy(enemyId);
      setLastResult(null);
      const latestMastery = loadCharMastery(userProfile.id);
      setHud(buildInitialHud(charId, enemyId, latestMastery[charId] ?? 0));
      setPhase('PLAYING');
      engineRef.current?.setCharMastery(latestMastery);
      engineRef.current?.startBattle(charId, enemyId);
    },
    [userProfile.id]
  );

  const startInfiniteMode = useCallback((charId: CharacterId) => {
    if (coopClient.getRoom()) {
      coopClient.leaveRoom();
      setCoopRoom(null);
      setCoopMyId('');
      lastCoopMatchKeyRef.current = '';
    }
    sfxRef.current.init();
    setIsSandbox(false);
    setSandboxConsoleOpen(false);
    setSelectedChar(charId);
    setLastResult(null);
    const latestMastery = loadCharMastery(userProfile.id);
    setHud({
      ...buildInitialHud(charId, 'gman4', latestMastery[charId] ?? 0),
      bossName: 'ВОЛНА 1',
      isInfinite: true,
      infiniteWave: 1,
      infiniteEnemyCount: 3,
    });
    setPhase('PLAYING');
    engineRef.current?.setCharMastery(latestMastery);
    engineRef.current?.startInfiniteMode(charId);
  }, [userProfile.id]);

  const startSandbox = useCallback(() => {
    if (coopClient.getRoom()) {
      coopClient.leaveRoom();
      setCoopRoom(null);
      setCoopMyId('');
      lastCoopMatchKeyRef.current = '';
    }
    sfxRef.current.init();
    setIsSandbox(true);
    setSandboxChar(selectedChar);
    setSandboxConsoleOpen(false);
    setSandboxCommandsOpen(false);
    setSandboxDraftCommand('');
    setLastResult(null);
    const latestMastery = loadCharMastery(userProfile.id);
    setHud({
      ...buildInitialHud(selectedChar, selectedEnemy, latestMastery[selectedChar] ?? 0),
      bossName: 'SANDBOX · ПУСТО',
      bossHp: 0,
      bossMaxHp: 1,
      isSandbox: true,
      sandboxTimeStopped: false,
      sandboxHasEnemy: false,
    });
    setPhase('PLAYING');
    engineRef.current?.setCharMastery(latestMastery);
    engineRef.current?.startSandbox(selectedChar);
  }, [selectedChar, selectedEnemy, userProfile.id]);

  const handleRunSandboxCommand = useCallback(
    (raw: string): { ok: boolean; message: string } => {
      const engine = engineRef.current;
      if (!engine || !engine.isSandboxMode) {
        return { ok: false, message: 'Команды работают только в режиме Sandbox.' };
      }
      const parsed = parseSandboxCommand(raw);
      switch (parsed.kind) {
        case 'game': {
          engine.sandboxSetCharacter(parsed.charId);
          setSandboxChar(parsed.charId);
          return { ok: true, message: `Персонаж: ${CHARACTERS[parsed.charId].name}` };
        }
        case 'spawn_enemy': {
          engine.sandboxSpawnBoss(parsed.enemyId);
          return { ok: true, message: `Заспавнен: ${ENEMIES[parsed.enemyId].name}` };
        }
        case 'spawn_infinite_enemy': {
          engine.sandboxSpawnInfiniteEnemy(parsed.enemyType);
          return {
            ok: true,
            message: `Заспавнен (∞): ${INFINITE_ENEMY_LABELS[parsed.enemyType]}`,
          };
        }
        case 'spawn_dummy': {
          engine.sandboxSpawnDummy();
          return { ok: true, message: 'Заспавнен: Dummy (1000 HP)' };
        }
        case 'spawn_hero_dummy': {
          engine.sandboxSpawnHeroDummy(parsed.charId);
          const hero = CHARACTERS[parsed.charId];
          return { ok: true, message: `Заспавнен Dummy: ${hero.name} (${hero.maxHp} HP)` };
        }
        case 'time': {
          engine.sandboxSetTimeStop(parsed.stopped);
          return {
            ok: true,
            message: parsed.stopped ? '⏳ Время остановлено' : '▶ Время восстановлено',
          };
        }
        case 'clear': {
          engine.sandboxClearEnemy();
          return { ok: true, message: 'Арена очищена' };
        }
        case 'heal': {
          engine.sandboxHealPlayer();
          return { ok: true, message: 'HP, щит и КД восстановлены' };
        }
        case 'help': {
          setSandboxCommandsOpen(true);
          return { ok: true, message: 'Открыт список команд' };
        }
        case 'error':
          return { ok: false, message: parsed.message };
      }
    },
    []
  );

  const startPvpBattle = useCallback((matchRoom: PvpRoomSummary, isHost: boolean) => {
    const me = isHost ? matchRoom.host : matchRoom.guest;
    const opp = isHost ? matchRoom.guest : matchRoom.host;
    if (!me || !opp) return;

    if (pvpReturnTimerRef.current !== null) {
      clearTimeout(pvpReturnTimerRef.current);
      pvpReturnTimerRef.current = null;
    }
    sfxRef.current.init();
    setPvpRoundNotice(null);
    setPvpOpen(false);
    setIsSandbox(false);
    setSandboxConsoleOpen(false);
    setSelectedChar(me.character);
    setLastResult(null);
    setPhase('PLAYING');

    pvpClient.setHandlers({
      onOpponentSync: (state) => {
        engineRef.current?.applyRemoteSync(state);
      },
      onOpponentEvent: (event) => {
        engineRef.current?.applyRemoteEvent(event);
      },
      onOpponentLeft: () => {
        engineRef.current?.applyRemoteEvent({ kind: 'forfeit' });
      },
    });

    engineRef.current?.startPvpBattle({
      myCharId: me.character,
      opponentCharId: opp.character,
      opponentName: opp.name,
      isHost,
      onSyncState: (state) => pvpClient.sendGameSync(state),
      onEvent: (event) => pvpClient.sendGameEvent(event),
    });
  }, []);

  const startCoopBattle = useCallback(
    (room: CoopRoomSummary) => {
      const myId = coopClient.getMyId();
      const me = room.players.find((p) => p.id === myId) ?? room.players[0];
      if (!me) return;
      const matchKey = `${room.code}:${room.matchSeq}`;
      if (lastCoopMatchKeyRef.current === matchKey && engineRef.current?.isCoopMode && phaseRef.current === 'PLAYING') {
        return;
      }
      lastCoopMatchKeyRef.current = matchKey;

      sfxRef.current.init();
      setCoopLoading(false);
      setCoopError('');
      setCoopNotice(null);
      setCoopOpen(false);
      setPvpOpen(false);
      setIsSandbox(false);
      setSandboxConsoleOpen(false);
      setSelectedChar(me.character);
      setSelectedEnemy(room.bossId);
      setLastResult(null);
      const isCoopInf = room.mode === 'infinite';
      setHud(
        isCoopInf
          ? {
              ...buildInitialHud(me.character, 'gman4'),
              bossName: 'ВОЛНА 1',
              isInfinite: true,
              infiniteWave: 1,
              infiniteEnemyCount: 3,
            }
          : buildInitialHud(me.character, room.bossId)
      );
      setPhase('PLAYING');

      const coopCallbacks = {
        myId: me.id,
        myName: me.name,
        myCharId: me.character,
        isHost: Boolean(me.isHost),
        players: room.players,
        onPlayerSync: (state: any) => coopClient.sendPlayerSync(state),
        onBossSync: (state: any) => coopClient.sendBossSync(state),
        onEvent: (event: any) => coopClient.sendEvent(event),
      };

      if (isCoopInf) {
        engineRef.current?.startCoopInfiniteMode(coopCallbacks);
      } else {
        engineRef.current?.startCoopBattle({
          ...coopCallbacks,
          bossId: room.bossId,
        });
      }
    },
    []
  );

  useEffect(() => {
    coopClient.setHandlers({
      onRoomCreated: (room, myId) => {
        setCoopRoom(room);
        setCoopMyId(myId);
        setCoopLoading(false);
        setCoopError('');
        setCoopNotice(null);
        setSelectedEnemy(room.bossId);
        lastCoopMatchKeyRef.current = '';
      },
      onRoomJoined: (room, myId) => {
        setCoopRoom(room);
        setCoopMyId(myId);
        setCoopLoading(false);
        setCoopError('');
        setCoopNotice(null);
        setSelectedEnemy(room.bossId);
        lastCoopMatchKeyRef.current = '';
      },
      onRoomUpdated: (room) => {
        setCoopRoom(room);
        setCoopMyId(coopClient.getMyId());
        setSelectedEnemy(room.bossId);
      },
      onMatchStarted: (room) => {
        setCoopRoom(room);
        setCoopMyId(coopClient.getMyId());
        startCoopBattle(room);
      },
      onLobbyReturned: (room) => {
        setCoopRoom(room);
        setCoopMyId(coopClient.getMyId());
        setSelectedEnemy(room.bossId);
        engineRef.current?.stop();
        setLastResult(null);
        setPhase('MENU');
        setCoopOpen(true);
        setCoopNotice('Хост вернул команду в лобби. Можно сменить персонажа или босса.');
      },
      onPlayerLeft: ({ playerId, playerName, newHostId, room }) => {
        setCoopRoom(room);
        const myId = coopClient.getMyId();
        setCoopMyId(myId);
        engineRef.current?.removeCoopPlayer(playerId, playerName);
        if (newHostId && newHostId === myId) {
          engineRef.current?.promoteToCoopHost();
          setCoopNotice(`${playerName} вышел. Вы стали новым хостом 👑`);
        } else if (phaseRef.current !== 'PLAYING') {
          setCoopNotice(`${playerName} покинул лобби`);
        }
      },
      onRoomClosed: (message) => {
        const wasPlayingCoop = Boolean(engineRef.current?.isCoopMode && phaseRef.current === 'PLAYING');
        setCoopRoom(null);
        setCoopMyId('');
        setCoopLoading(false);
        lastCoopMatchKeyRef.current = '';
        if (wasPlayingCoop) {
          engineRef.current?.stop();
          setLastResult(null);
          setPhase('MENU');
          setCoopOpen(true);
        }
        setCoopError(message || 'Лобби закрыто');
      },
      onKicked: (message) => {
        const wasPlayingCoop = Boolean(engineRef.current?.isCoopMode && phaseRef.current === 'PLAYING');
        setCoopRoom(null);
        setCoopMyId('');
        setCoopLoading(false);
        lastCoopMatchKeyRef.current = '';
        if (wasPlayingCoop) {
          engineRef.current?.stop();
          setLastResult(null);
          setPhase('MENU');
        }
        setCoopOpen(true);
        setCoopError(message || 'Хост исключил вас из лобби');
      },
      onPlayerSync: (fromId, state) => {
        engineRef.current?.applyCoopPlayerSync(fromId, state);
      },
      onBossSync: (state) => {
        engineRef.current?.applyCoopBossSync(state);
      },
      onGameEvent: (fromId, event) => {
        engineRef.current?.applyCoopEvent(fromId, event);
      },
      onError: (message) => {
        setCoopLoading(false);
        setCoopError(message || 'Ошибка подключения');
      },
    });
  }, [startCoopBattle]);

  const handleLeaveCoopRoom = useCallback(() => {
    coopClient.leaveRoom();
    setCoopRoom(null);
    setCoopMyId('');
    setCoopLoading(false);
    setCoopError('');
    setCoopNotice(null);
    lastCoopMatchKeyRef.current = '';
  }, []);

  const handleCreateCoopRoom = useCallback(
    (opts: { character: CharacterId; bossId: EnemyId; mode: CoopGameMode; password?: string }) => {
      setCoopError('');
      setCoopNotice(null);
      setCoopLoading(true);
      void coopClient.createRoom({
        name: userProfile.displayName,
        character: opts.character,
        bossId: opts.bossId,
        mode: opts.mode,
        password: opts.password,
        userId: userProfile.id,
      });
    },
    [userProfile.displayName, userProfile.id]
  );

  const handleJoinCoopRoom = useCallback(
    (opts: { code: string; character: CharacterId; password?: string }) => {
      setCoopError('');
      setCoopNotice(null);
      setCoopLoading(true);
      void coopClient.joinRoom({
        code: opts.code,
        name: userProfile.displayName,
        character: opts.character,
        password: opts.password,
        userId: userProfile.id,
      });
    },
    [userProfile.displayName, userProfile.id]
  );

  const handleOpenMenu = useCallback(() => {
    if (pvpReturnTimerRef.current !== null) {
      clearTimeout(pvpReturnTimerRef.current);
      pvpReturnTimerRef.current = null;
    }
    if (engineRef.current?.isPvpMode) {
      pvpClient.sendGameEvent({ kind: 'forfeit' });
      pvpClient.leaveRoom();
    }
    if (engineRef.current?.isCoopMode) {
      handleLeaveCoopRoom();
    }
    engineRef.current?.stop();
    setPvpRoundNotice(null);
    setIsSandbox(false);
    setSandboxConsoleOpen(false);
    setPhase('MENU');
  }, [handleLeaveCoopRoom]);

  // Keyboard & mouse combat controls
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (sandboxCommandsOpen) {
        if (e.code === 'Escape') {
          setSandboxCommandsOpen(false);
        }
        return;
      }

      if (phase !== 'PLAYING') return;

      const target = e.target as HTMLElement | null;
      const isTyping =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        Boolean(target?.isContentEditable);

      if (isTyping || sandboxConsoleOpen) {
        if (e.code === 'Escape' && sandboxConsoleOpen) {
          e.preventDefault();
          setSandboxConsoleOpen(false);
        }
        return;
      }

      const engine = engineRef.current;
      if (!engine) return;

      if (isSandbox && (e.key === '/' || (e.code === 'Slash' && !e.shiftKey))) {
        e.preventDefault();
        engine.clearInputs();
        setSandboxDraftCommand('/');
        setSandboxConsoleOpen(true);
        return;
      }

      engine.setKey(e.code, true);

      if (e.code === 'Escape') {
        handleOpenMenu();
      } else {
        const boundSlot = getSlotForKeyCode(e.code);
        if (boundSlot !== null) {
          engine.triggerSkill(boundSlot);
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      engineRef.current?.setKey(e.code, false);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [phase, isSandbox, sandboxConsoleOpen, sandboxCommandsOpen, handleOpenMenu]);

  const handleSaveNickname = useCallback((nickname: string) => {
    setCustomNickname(nickname);
    const nextNick = getCustomNickname();
    setCustomNicknameState(nextNick);
    setUserProfile(getUserProfile());
    const snapshot = buildLocalProfileSnapshot(userProfile.id);
    saveProfileEverywhere(userProfile.id, {
      ...snapshot,
      coins,
      unlockedChars,
      customNickname: nextNick || undefined,
      updatedAt: Date.now(),
    });
  }, [userProfile.id, coins, unlockedChars]);

  const handleRedeemGiftCode = useCallback(
    async (rawCode: string): Promise<{ ok: boolean; message: string }> => {
      const result = await redeemGiftCode(userProfile.id, rawCode, userProfile.username);
      if (!result.ok) {
        if (result.reason === 'wrong_user') {
          return { ok: false, message: 'Этот код предназначен другому игроку!' };
        }
        if (result.reason === 'already_claimed') {
          return { ok: false, message: 'Эта награда уже получена!' };
        }
        return { ok: false, message: 'Неверный код награды!' };
      }

      setCoins(result.profile.coins);
      setUnlockedChars(result.profile.unlockedChars);

      const parts: string[] = [];
      if (result.coins > 0) parts.push(`+${result.coins} 🪙`);
      if (result.units.length > 0) {
        if (result.units.includes('clockman')) {
          sfxRef.current.init();
          sfxRef.current.clockmanSfx();
        }
        parts.push(result.units.map((id) => CHARACTERS[id as CharacterId]?.name || id).join(', '));
      }
      const summary = parts.join(' · ') || 'Награда получена!';
      setGrantBanner(`🎁 Выдано от @perezC4el: ${summary}`);
      setTimeout(() => setGrantBanner(null), 6000);
      return { ok: true, message: `🎁 ${summary}` };
    },
    [userProfile.id, userProfile.username]
  );

  const handleImportProgressCode = useCallback(async (rawCode: string): Promise<boolean> => {
    const trimmed = rawCode.trim();
    if (trimmed.startsWith('GIFT1-') || trimmed.includes('grant=GIFT1-')) {
      const giftRes = await handleRedeemGiftCode(trimmed);
      return giftRes.ok;
    }

    const parsed = parseProgressCode(rawCode);
    if (!parsed) return false;

    const mergedUnlocked: Record<string, boolean> = {
      videotaper: true,
      brute: true,
      ...unlockedChars,
      ...parsed.unlockedChars,
    };
    const nextCoins = Math.max(coins, parsed.coins);
    const currentSnapshot = buildLocalProfileSnapshot(userProfile.id);
    const mergedProfile = {
      coins: nextCoins,
      unlockedChars: mergedUnlocked,
      customNickname: parsed.customNickname || currentSnapshot.customNickname,
      tvmanDamage: Math.max(currentSnapshot.tvmanDamage, parsed.tvmanDamage),
      juggernautKilledByTvman: currentSnapshot.juggernautKilledByTvman || parsed.juggernautKilledByTvman,
      tvmanAchievementUnlocked: currentSnapshot.tvmanAchievementUnlocked || parsed.tvmanAchievementUnlocked,
      titanDamage: Math.max(currentSnapshot.titanDamage, parsed.titanDamage || 0),
      juggernautKilledByTitan: currentSnapshot.juggernautKilledByTitan || Boolean(parsed.juggernautKilledByTitan),
      titanAchievementUnlocked: currentSnapshot.titanAchievementUnlocked || Boolean(parsed.titanAchievementUnlocked),
      speakermanDamage: Math.max(currentSnapshot.speakermanDamage || 0, parsed.speakermanDamage || 0),
      scientistKilledByTitan: Math.max(currentSnapshot.scientistKilledByTitan || 0, parsed.scientistKilledByTitan || 0),
      scientistKilledByTvman: Math.max(currentSnapshot.scientistKilledByTvman || 0, parsed.scientistKilledByTvman || 0),
      gman4KilledAny: Math.max(currentSnapshot.gman4KilledAny || 0, parsed.gman4KilledAny || 0),
      speakermanAchievementUnlocked:
        Boolean(currentSnapshot.speakermanAchievementUnlocked) || Boolean(parsed.speakermanAchievementUnlocked),
      scientistKilledAny: Math.max(currentSnapshot.scientistKilledAny || 0, parsed.scientistKilledAny || 0),
      skullKilledAny: Math.max(currentSnapshot.skullKilledAny || 0, parsed.skullKilledAny || 0),
      mafiaAchievementUnlocked:
        Boolean(currentSnapshot.mafiaAchievementUnlocked) ||
        Boolean(parsed.mafiaAchievementUnlocked) ||
        (Boolean(mergedUnlocked.executioner) &&
          Math.max(currentSnapshot.scientistKilledAny || 0, parsed.scientistKilledAny || 0) >= 2 &&
          Math.max(currentSnapshot.skullKilledAny || 0, parsed.skullKilledAny || 0) >= 5),
      naGman4ByTvman: Math.max(currentSnapshot.naGman4ByTvman || 0, parsed.naGman4ByTvman || 0),
      naGman4ByTitan: Math.max(currentSnapshot.naGman4ByTitan || 0, parsed.naGman4ByTitan || 0),
      naGman4BySpeakerman: Math.max(currentSnapshot.naGman4BySpeakerman || 0, parsed.naGman4BySpeakerman || 0),
      naJuggernautAny: Math.max(currentSnapshot.naJuggernautAny || 0, parsed.naJuggernautAny || 0),
      naWatchmanAny: Math.max(currentSnapshot.naWatchmanAny || 0, parsed.naWatchmanAny || 0),
      naDetainerAny: Math.max(currentSnapshot.naDetainerAny || 0, parsed.naDetainerAny || 0),
      naAstroufoAny: Math.max(currentSnapshot.naAstroufoAny || 0, parsed.naAstroufoAny || 0),
      newAllianceQuestUnlocked:
        Boolean(currentSnapshot.newAllianceQuestUnlocked) || Boolean(parsed.newAllianceQuestUnlocked),
      gbGman4Any: Math.max(currentSnapshot.gbGman4Any || 0, parsed.gbGman4Any || 0),
      gbSciByUsc: Math.max(currentSnapshot.gbSciByUsc || 0, parsed.gbSciByUsc || 0),
      gbSkullByMafia: Math.max(currentSnapshot.gbSkullByMafia || 0, parsed.gbSkullByMafia || 0),
      gBossQuestUnlocked:
        Boolean(currentSnapshot.gBossQuestUnlocked) || Boolean(parsed.gBossQuestUnlocked),
      ydJuggByTvman: Math.max(currentSnapshot.ydJuggByTvman || 0, parsed.ydJuggByTvman || 0),
      ydDetainerAny: Math.max(currentSnapshot.ydDetainerAny || 0, parsed.ydDetainerAny || 0),
      ydDamageAny: Math.max(currentSnapshot.ydDamageAny || 0, parsed.ydDamageAny || 0),
      ydSciByTvman: Math.max(currentSnapshot.ydSciByTvman || 0, parsed.ydSciByTvman || 0),
      yourDoomQuestUnlocked:
        Boolean(currentSnapshot.yourDoomQuestUnlocked) || Boolean(parsed.yourDoomQuestUnlocked),
      ighDoomCh2: Math.max(currentSnapshot.ighDoomCh2 || 0, parsed.ighDoomCh2 || 0),
      ighDuchess: Math.max(currentSnapshot.ighDuchess || 0, parsed.ighDuchess || 0),
      ighJuggernaut: Math.max(currentSnapshot.ighJuggernaut || 0, parsed.ighJuggernaut || 0),
      iGodHereQuestUnlocked:
        Boolean(currentSnapshot.iGodHereQuestUnlocked) || Boolean(parsed.iGodHereQuestUnlocked),
      atSpeakermanDamage: Math.max(currentSnapshot.atSpeakermanDamage || 0, parsed.atSpeakermanDamage || 0),
      atJuggByTvman: Math.max(currentSnapshot.atJuggByTvman || 0, parsed.atJuggByTvman || 0),
      atWatchmanAny: Math.max(currentSnapshot.atWatchmanAny || 0, parsed.atWatchmanAny || 0),
      astroTechQuestUnlocked:
        Boolean(currentSnapshot.astroTechQuestUnlocked) || Boolean(parsed.astroTechQuestUnlocked),
      mcWatchmanByAstro: Math.max(
        currentSnapshot.mcWatchmanByAstro || 0,
        loadMcWatchmanByAstro(userProfile.id),
        parsed.mcWatchmanByAstro || 0
      ),
      mainCharacterQuestUnlocked:
        Boolean(currentSnapshot.mainCharacterQuestUnlocked) ||
        Boolean(parsed.mainCharacterQuestUnlocked),
      charMastery: (() => {
        const mergedM: Record<string, number> = { ...(currentSnapshot.charMastery || {}) };
        for (const [k, v] of Object.entries(parsed.charMastery || {})) {
          if (typeof v === 'number' && v > 0) {
            mergedM[k] = Math.max(mergedM[k] || 0, Math.floor(v));
          }
        }
        return mergedM;
      })(),
      playtimeSeconds: Math.max(currentSnapshot.playtimeSeconds || 0, parsed.playtimeSeconds || 0),
      claimedGrantIds: currentSnapshot.claimedGrantIds,
      updatedAt: Date.now(),
    };
    if (
      mergedProfile.naGman4ByTvman >= 3 &&
      mergedProfile.naGman4ByTitan >= 3 &&
      mergedProfile.naGman4BySpeakerman >= 3 &&
      mergedProfile.naJuggernautAny >= 2 &&
      mergedProfile.naWatchmanAny >= 1 &&
      mergedProfile.naDetainerAny >= 5 &&
      mergedProfile.naAstroufoAny >= 1
    ) {
      mergedProfile.newAllianceQuestUnlocked = true;
    }
    if (
      mergedProfile.gbGman4Any >= 35 &&
      mergedProfile.gbSciByUsc >= 15 &&
      mergedProfile.gbSkullByMafia >= 20
    ) {
      mergedProfile.gBossQuestUnlocked = true;
    }
    if (
      mergedProfile.ydJuggByTvman >= 10 &&
      mergedProfile.ydDetainerAny >= 10 &&
      Math.floor((mergedProfile.charMastery?.tvman || 0) / 150) >= 50 &&
      Boolean(mergedProfile.unlockedChars.injured_tvman) &&
      mergedProfile.ydDamageAny >= 20000 &&
      mergedProfile.ydSciByTvman >= 75
    ) {
      mergedProfile.yourDoomQuestUnlocked = true;
    }
    if (
      mergedProfile.ighDoomCh2 >= 10 &&
      mergedProfile.ighDuchess >= 50 &&
      mergedProfile.ighJuggernaut >= 30 &&
      Boolean(mergedProfile.unlockedChars.tvman) &&
      Boolean(mergedProfile.unlockedChars.injured_tvman) &&
      Boolean(mergedProfile.unlockedChars.watchman_tvman)
    ) {
      mergedProfile.iGodHereQuestUnlocked = true;
    }
    if (
      Boolean(mergedProfile.unlockedChars.injured_speakerman) &&
      mergedProfile.atSpeakermanDamage >= 7500 &&
      mergedProfile.atJuggByTvman >= 5 &&
      mergedProfile.atWatchmanAny >= 3
    ) {
      mergedProfile.astroTechQuestUnlocked = true;
    }
    if (mergedProfile.mafiaAchievementUnlocked) {
      mergedProfile.unlockedChars.mafia = true;
      unlockMafiaAchievement(userProfile.id);
    }
    if (mergedProfile.newAllianceQuestUnlocked) {
      unlockNewAllianceQuest(userProfile.id);
      if (mergedProfile.mafiaAchievementUnlocked) {
        mergedProfile.unlockedChars.upgrade_scientist = true;
      }
    }
    if (mergedProfile.gBossQuestUnlocked) {
      unlockGBossQuest(userProfile.id);
    }
    if (mergedProfile.yourDoomQuestUnlocked) {
      unlockYourDoomQuest(userProfile.id);
    }
    if (mergedProfile.iGodHereQuestUnlocked) {
      unlockIGodHereQuest(userProfile.id);
    }
    if (
      Math.floor((mergedProfile.charMastery?.injured_speakerman || 0) / 150) >= 500 &&
      Math.floor((mergedProfile.charMastery?.executioner || 0) / 150) >= 100 &&
      mergedProfile.mcWatchmanByAstro >= 30
    ) {
      mergedProfile.mainCharacterQuestUnlocked = true;
    }
    if (mergedProfile.astroTechQuestUnlocked) {
      unlockAstroTechQuest(userProfile.id);
    }
    if (mergedProfile.mainCharacterQuestUnlocked) {
      unlockMainCharacterQuest(userProfile.id);
    }

    await saveProfileEverywhere(userProfile.id, mergedProfile, true);
    setCoins(mergedProfile.coins);
    setX18Fragments(loadX18Fragments(userProfile.id));
    setGenesisCores(loadGenesisCores(userProfile.id));
    setCharMastery(mergedProfile.charMastery || {});
    setUnlockedChars(mergedProfile.unlockedChars);
    if (mergedProfile.customNickname) {
      setCustomNicknameState(mergedProfile.customNickname);
      setUserProfile(getUserProfile());
    }
    return true;
  }, [userProfile.id, coins, unlockedChars, handleRedeemGiftCode]);

  const handleUnlockAllWithCode = useCallback(
    async (rawCode: string): Promise<boolean> => {
      if (rawCode.trim() !== '772171319') return false;
      const allUnlocked: Record<string, boolean> = { ...unlockedChars };
      for (const id of Object.keys(CHARACTERS)) {
        allUnlocked[id] = true;
      }
      const nextCoins = Math.min(1_000_000_000, coins + 100_000);
      const currentSnapshot = buildLocalProfileSnapshot(userProfile.id);
      const nextProfile = {
        ...currentSnapshot,
        coins: nextCoins,
        unlockedChars: allUnlocked,
        updatedAt: Date.now(),
      };
      await saveProfileEverywhere(userProfile.id, nextProfile, true);
      setCoins(nextCoins);
      setUnlockedChars(allUnlocked);
      scheduleFirestoreAutoSave();
      setGrantBanner('🎁 Получено: +100 000 🪙 и все персонажи!');
      setTimeout(() => setGrantBanner(null), 5000);
      return true;
    },
    [userProfile.id, coins, unlockedChars, scheduleFirestoreAutoSave]
  );

  const handleRedeemPromoCharCode = useCallback(
    async (
      rawCode: string
    ): Promise<{ ok: boolean; charName?: string; alreadyUnlocked?: boolean }> => {
      const charId = resolvePromoCharacterCode(rawCode);
      if (!charId) return { ok: false };
      const charDef = CHARACTERS[charId];
      if (!charDef) return { ok: false };
      if (unlockedChars[charId]) {
        return { ok: true, charName: charDef.name, alreadyUnlocked: true };
      }
      const nextUnlocked: Record<string, boolean> = {
        ...unlockedChars,
        [charId]: true,
      };
      const currentSnapshot = buildLocalProfileSnapshot(userProfile.id);
      const nextProfile = {
        ...currentSnapshot,
        unlockedChars: nextUnlocked,
        updatedAt: Date.now(),
      };
      await saveProfileEverywhere(userProfile.id, nextProfile, true);
      setUnlockedChars(nextUnlocked);
      scheduleFirestoreAutoSave();
      setGrantBanner(`🎟️ Разблокирован персонаж: ${charDef.name}!`);
      setTimeout(() => setGrantBanner(null), 5000);
      return { ok: true, charName: charDef.name, alreadyUnlocked: false };
    },
    [userProfile.id, unlockedChars, scheduleFirestoreAutoSave]
  );

  // Manual "Сохранить всё" button in Settings — strictly rate-limited to once every 30 seconds
  const handleManualSaveAll = useCallback(async (): Promise<SaveAllCloudsResult | null> => {
    const rem = readRemainingManualCooldown();
    if (rem > 0) {
      setManualSaveCooldown(rem);
      return null;
    }
    if (manualSaving) return null;
    setManualSaving(true);
    try {
      const now = Date.now();
      try {
        localStorage.setItem(MANUAL_SAVE_STORAGE_KEY, String(now));
      } catch {}
      setManualSaveCooldown(MANUAL_SAVE_COOLDOWN_SECONDS);

      const snapshot = buildLocalProfileSnapshot(userProfile.id);
      const mergedSnapshot = {
        ...snapshot,
        coins,
        unlockedChars: { videotaper: true, brute: true, ...unlockedChars },
        playtimeSeconds: Math.max(snapshot.playtimeSeconds || 0, playtimeSeconds),
        updatedAt: now,
      };
      const fbUid = firebaseUserRef.current?.emailVerified ? firebaseUserRef.current.uid : null;
      const result = await saveAllCloudsNow(userProfile.id, mergedSnapshot, fbUid);
      if (result.firestoreSaved) {
        lastFirestoreFingerprintRef.current = getProfileFingerprint(mergedSnapshot, 60);
        lastFirestoreWriteAtRef.current = now;
        setHasUnsavedChanges(false);
        setFirebaseQuotaExceeded(false);
      } else if (!fbUid && (result.telegramSaved || result.serverSaved)) {
        setHasUnsavedChanges(false);
      }
      if (result.quotaExceeded) {
        setFirebaseQuotaExceeded(true);
      }
      setLastCloudSaveAt(now);
      return result;
    } finally {
      setManualSaving(false);
    }
  }, [manualSaving, userProfile.id, coins, unlockedChars, playtimeSeconds]);

  const handleGoogleSignIn = useCallback(async (): Promise<{ ok: boolean; error?: string }> => {
    try {
      await signInWithGoogle();
      return { ok: true };
    } catch (err: unknown) {
      const e = err as { code?: string; message?: string };
      const code = e?.code || '';
      const msg = e?.message || '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return { ok: false, error: 'Вход отменён.' };
      }
      if (code === 'auth/popup-blocked') {
        return {
          ok: false,
          error: 'Всплывающее окно заблокировано браузером (разрешите всплывающие окна в настройках).',
        };
      }
      if (code === 'auth/unauthorized-domain') {
        return {
          ok: false,
          error: `Домен ${window.location.hostname} не добавлен в Authorized domains Firebase Console!`,
        };
      }
      return {
        ok: false,
        error: `Не удалось войти [${code || 'error'}]: ${msg || 'ошибка входа'}.`,
      };
    }
  }, []);

  const handleGoogleSignOut = useCallback(async () => {
    const prevUid = firebaseUserRef.current?.uid;
    await signOutGoogle();
    clearRemoteFloorCache(prevUid);
    lastFirestoreFingerprintRef.current = '';
  }, []);

  const adminAutoSyncedUidRef = useRef<string>('');
  const lastAdminBackupAtRef = useRef<number>(0);

  const handleAdminSyncRestored = useCallback(async () => {
    const res = await syncRestoredSnapshotsToFirestore();
    if (res.quotaExceeded) {
      setFirebaseQuotaExceeded(true);
    }
    return res;
  }, []);

  const handleAdminBackupServer = useCallback(async (isAuto: boolean = false): Promise<{
    ok: boolean;
    skipped?: boolean;
    playerCount?: number;
    pendingGrantCount?: number;
    errorMessage?: string;
  }> => {
    let user = firebaseUserRef.current || auth.currentUser;
    if (!user && !isAuto) {
      try {
        user = await signInWithGoogle();
      } catch {
        return { ok: false, errorMessage: 'Сначала выполните вход через Google в игре.' };
      }
    }
    if (!isVerifiedAdminUser(user) || !user) {
      if (isAuto) return { ok: false, skipped: true };
      return {
        ok: false,
        errorMessage: `Аккаунт ${user?.email || 'текущий'} не администратор. Войдите с banperikbanper@gmail.com или stanislavmirosnikov81@gmail.com.`,
      };
    }
    const now = Date.now();
    if (!isAuto && now - lastAdminBackupAtRef.current < 30_000) {
      const waitSec = Math.ceil((30_000 - (now - lastAdminBackupAtRef.current)) / 1000);
      return { ok: false, errorMessage: `Подождите ${waitSec}с перед следующим бэкапом.` };
    }
    try {
      const idToken = await user.getIdToken();
      const resp = await fetch(apiUrl('/api/admin/server-backup'), {
        method: 'GET',
        headers: { Authorization: `Bearer ${idToken}` },
        signal: AbortSignal.timeout(8000),
      });
      const data = await resp.json().catch(() => null);
      if (!resp.ok || !data?.payloadJson || !data?.payloadHash) {
        return { ok: false, errorMessage: data?.error || 'Не удалось получить снимок сервера.' };
      }
      const saved = await saveAdminServerBackupToFirestore({
        payloadJson: data.payloadJson,
        payloadHash: data.payloadHash,
        playerCount: Number(data.playerCount) || 0,
        pendingGrantCount: Number(data.pendingGrantCount) || 0,
      });
      if (saved.quotaExceeded) {
        setFirebaseQuotaExceeded(true);
      }
      if (!saved.ok) {
        return { ok: false, errorMessage: saved.errorMessage || 'Ошибка записи в Firestore.' };
      }
      if (!saved.skipped) {
        lastAdminBackupAtRef.current = Date.now();
      }
      return {
        ok: true,
        skipped: saved.skipped,
        playerCount: Number(data.playerCount) || 0,
        pendingGrantCount: Number(data.pendingGrantCount) || 0,
      };
    } catch {
      return { ok: false, errorMessage: 'Сервер недоступен для чтения снимка.' };
    }
  }, []);

  const handleAdminRestoreServer = useCallback(async (): Promise<{
    ok: boolean;
    empty?: boolean;
    addedPlayers?: number;
    updatedPlayers?: number;
    addedGrants?: number;
    totalPlayers?: number;
    totalPendingGrants?: number;
    errorMessage?: string;
  }> => {
    let user = firebaseUserRef.current || auth.currentUser;
    if (!user) {
      try {
        user = await signInWithGoogle();
      } catch {
        return { ok: false, errorMessage: 'Сначала выполните вход через Google в игре.' };
      }
    }
    if (!isVerifiedAdminUser(user) || !user) {
      return {
        ok: false,
        errorMessage: `Аккаунт ${user?.email || 'текущий'} не администратор. Войдите с banperikbanper@gmail.com или stanislavmirosnikov81@gmail.com.`,
      };
    }
    const loaded = await loadAdminServerBackupFromFirestore();
    if (loaded.quotaExceeded) {
      setFirebaseQuotaExceeded(true);
    }
    if (loaded.status === 'empty') {
      return { ok: true, empty: true };
    }
    if (loaded.status !== 'ok' || !loaded.backup) {
      return { ok: false, errorMessage: loaded.errorMessage || 'Не удалось загрузить бэкап.' };
    }
    try {
      const idToken = await user.getIdToken();
      const resp = await fetch(apiUrl('/api/admin/server-restore'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({ payloadJson: loaded.backup.payloadJson }),
        signal: AbortSignal.timeout(10000),
      });
      const data = await resp.json().catch(() => null);
      if (!resp.ok || !data?.ok) {
        return { ok: false, errorMessage: data?.error || 'Не удалось применить бэкап на сервере.' };
      }
      return {
        ok: true,
        addedPlayers: Number(data.addedPlayers) || 0,
        updatedPlayers: Number(data.updatedPlayers) || 0,
        addedGrants: Number(data.addedGrants) || 0,
        totalPlayers: Number(data.totalPlayers) || 0,
        totalPendingGrants: Number(data.totalPendingGrants) || 0,
      };
    } catch {
      return { ok: false, errorMessage: 'Сервер недоступен для восстановления.' };
    }
  }, []);

  // Admin-only quota-safe lifecycle: 1-read auto-restore on sign-in + 10-min hash-checked 1-write backup
  useEffect(() => {
    if (!firebaseAuthReady || !isVerifiedAdminUser(firebaseUser) || !firebaseUser) {
      return;
    }
    let cancelled = false;
    if (adminAutoSyncedUidRef.current !== firebaseUser.uid) {
      adminAutoSyncedUidRef.current = firebaseUser.uid;
      void (async () => {
        const res = await handleAdminRestoreServer();
        if (cancelled) return;
        if (res.ok && res.empty) {
          await handleAdminBackupServer(true);
          return;
        }
        if (res.ok && ((res.addedPlayers || 0) > 0 || (res.updatedPlayers || 0) > 0 || (res.addedGrants || 0) > 0)) {
          const parts: string[] = [];
          if ((res.addedPlayers || 0) > 0) parts.push(`+${res.addedPlayers} игр.`);
          if ((res.updatedPlayers || 0) > 0) parts.push(`обн. ${res.updatedPlayers} игр.`);
          if ((res.addedGrants || 0) > 0) parts.push(`+${res.addedGrants} /give`);
          setGrantBanner(`♻️ База бота восстановлена из облака (${parts.join(', ')})`);
          setTimeout(() => setGrantBanner(null), 6000);
        }
      })();
    }

    const interval = setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      void handleAdminBackupServer(true);
    }, 10 * 60 * 1000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [firebaseAuthReady, firebaseUser, handleAdminRestoreServer, handleAdminBackupServer]);

  const handleOpenSettings = useCallback(() => {
    setSettingsOpen(true);
  }, []);

  const handleToggleMute = useCallback(() => {
    const isMuted = sfxRef.current.toggleMute();
    setMuted(isMuted);
  }, []);

  const handleToggleArticulatedKnees = useCallback(() => {
    setArticulatedKnees((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('titan_arena_articulated_knees', String(next));
      } catch {}
      return next;
    });
  }, []);

  const handleToggleOldGt4Model = useCallback(() => {
    setOldGt4Model((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('titan_arena_old_gt4', String(next));
      } catch {}
      return next;
    });
  }, []);

  const handleToggleShowFps = useCallback(() => {
    setShowFps((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('titan_arena_show_fps', String(next));
      } catch {}
      return next;
    });
  }, []);

  const handleToggleHideFloatingText = useCallback(() => {
    setHideFloatingText((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('titan_arena_hide_floating_text', String(next));
      } catch {}
      return next;
    });
  }, []);

  const handleChangeMaxFps = useCallback((fps: number) => {
    const normalized = [0, 30, 60, 120, 220].includes(fps) ? fps : 0;
    setMaxFps(normalized);
    try {
      localStorage.setItem('titan_arena_max_fps', String(normalized));
    } catch {}
  }, []);

  const getEngineFps = useCallback(() => engineRef.current?.getRenderedFps() ?? null, []);

  const handleToggleAutoAim = useCallback(() => {
    setAutoAim((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('titan_arena_auto_aim', String(next));
      } catch {}
      return next;
    });
  }, []);

  const handleToggleClockmanSkipFar = useCallback(() => {
    setClockmanSkipFar((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('titan_arena_clockman_skip_far', String(next));
      } catch {}
      return next;
    });
  }, []);

  const handleToggleLandscape = useCallback(() => {
    setForceLandscape((prev) => !prev);
  }, []);

  return (
    <div className="relative w-full h-full flex flex-col justify-between bg-slate-950 overflow-hidden">
      <div
        id="gameStage"
        ref={stageRef}
        className={`relative w-full h-full overflow-hidden ${forceLandscape ? 'force-landscape' : ''}`}
      >
        <canvas
          ref={canvasRef}
          onMouseMove={(e) => {
            if (phase === 'PLAYING' && !autoAim) {
              engineRef.current?.setMouseScreenPosition(e.clientX, e.clientY);
            }
          }}
          onMouseDown={(e) => {
            if (phase !== 'PLAYING' || sandboxConsoleOpen || sandboxCommandsOpen) return;
            if (!autoAim) {
              engineRef.current?.setMouseScreenPosition(e.clientX, e.clientY);
            }
            const mouseKey = e.button === 0 ? 'Mouse0' : e.button === 2 ? 'Mouse2' : e.button === 1 ? 'Mouse1' : '';
            if (mouseKey) {
              const mappedSlot = getSlotForKeyCode(mouseKey);
              if (mappedSlot !== null) {
                engineRef.current?.triggerSkill(mappedSlot);
              } else if (e.button === 0) {
                engineRef.current?.triggerSkill(0);
              } else if (e.button === 2) {
                engineRef.current?.triggerSkill(1);
              }
            }
          }}
          onContextMenu={(e) => e.preventDefault()}
          className={`block w-full h-full ${autoAim ? 'cursor-default' : 'cursor-crosshair'} ${
            phase === 'PLAYING' &&
            ((hud.clockmanTimeStopRemaining ?? 0) > 0 ||
              Boolean(hud.sandboxTimeStopped) ||
              Boolean(hud.gtX18ImGManActive))
              ? 'grayscale contrast-105'
              : ''
          }`}
        />

        <TopHud
          hud={hud}
          coins={coins}
          muted={muted}
          forceLandscape={forceLandscape}
          onOpenMenu={handleOpenMenu}
          onOpenSettings={handleOpenSettings}
          onToggleLandscape={handleToggleLandscape}
          onToggleMute={handleToggleMute}
        />

        {phase === 'PLAYING' && isSandbox && (
          <SandboxConsole
            isOpen={sandboxConsoleOpen}
            forceLandscape={forceLandscape}
            timeStopped={Boolean(hud.sandboxTimeStopped)}
            draftCommand={sandboxDraftCommand}
            onDraftChange={setSandboxDraftCommand}
            onToggleOpen={() => {
              setSandboxConsoleOpen((prev) => {
                const next = !prev;
                if (next) engineRef.current?.clearInputs();
                return next;
              });
            }}
            onClose={() => setSandboxConsoleOpen(false)}
            onOpenHelp={() => {
              engineRef.current?.clearInputs();
              setSandboxCommandsOpen(true);
            }}
            onRunCommand={handleRunSandboxCommand}
          />
        )}

        {phase === 'PLAYING' && hud.doomChoicePending && (
          <div className="absolute inset-0 z-40 bg-slate-950/85 flex items-center justify-center p-4">
            <div className="relative w-full max-w-md bg-slate-900/95 border-2 border-orange-500 clip-chamfer p-5 sm:p-6 text-center shadow-[0_0_40px_rgba(249,115,22,0.35)]">
              <div className="pointer-events-none absolute inset-0 bg-scanlines opacity-40" />
              <div className="relative z-10">
                <div className="text-[11px] font-display font-bold uppercase tracking-[0.2em] text-cyan-300 mb-1">
                  ЭКРАНЫ УНИЧТОЖЕНЫ
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-black uppercase tracking-wider text-orange-400 mb-2">
                  ВЫБОР СУДЬБЫ
                </h2>
                <p className="text-xs font-display text-slate-300 mb-5 leading-relaxed">
                  Засчитать победу сейчас или продолжить сражение?
                </p>
                {(!coopRoom || coopRoom.players.some((p) => p.id === coopMyId && p.isHost)) ? (
                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      type="button"
                      onClick={() => engineRef.current?.resolveDoomChoice('victory')}
                      className="arcade-btn flex-1 py-3 px-4 bg-emerald-400 hover:bg-emerald-300 border-2 border-emerald-200 text-slate-950 font-display text-xs sm:text-sm tracking-wider uppercase cursor-pointer font-black"
                    >
                      🏆 ПОБЕДА
                    </button>
                    <button
                      type="button"
                      onClick={() => engineRef.current?.resolveDoomChoice('continue')}
                      className="arcade-btn flex-1 py-3 px-4 bg-rose-600 hover:bg-rose-500 border-2 border-purple-400 text-white font-display text-xs sm:text-sm tracking-wider uppercase cursor-pointer font-black shadow-[0_0_18px_rgba(168,85,247,0.45)]"
                    >
                      🔥 ПРОДОЛЖИТЬ
                    </button>
                  </div>
                ) : (
                  <div className="py-2.5 px-3 bg-slate-950/90 border border-cyan-500/60 text-cyan-200 font-display text-xs uppercase tracking-wider">
                    ⏳ ХОСТ ДЕЛАЕТ ВЫБОР...
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {phase === 'PLAYING' && (hud.jeffreyGlitchScreenTimer ?? 0) > 0 && (
          <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
            <div className="absolute inset-0 bg-purple-950/35 animate-pulse mix-blend-screen" />
            <div className="absolute inset-0 bg-scanlines opacity-75" />
            <div className="absolute inset-x-0 top-[22%] h-6 bg-fuchsia-400/20 blur-[1px] animate-ping" />
            <div className="absolute inset-x-0 bottom-[28%] h-5 bg-purple-400/25 blur-[1px] animate-pulse" />
          </div>
        )}

        {phase === 'PLAYING' && (hud.astroSpeakerRedScreenTimer ?? 0) > 0 && (
          <div className="pointer-events-none absolute inset-0 z-30 bg-red-600/30 animate-pulse shadow-[inset_0_0_95px_rgba(220,38,38,0.8)]" />
        )}

        {phase === 'PLAYING' && (hud.diegoFinisherRedScreenTimer ?? 0) > 0 && (
          <div className="pointer-events-none absolute inset-0 z-30 bg-red-700/55 shadow-[inset_0_0_140px_rgba(220,38,38,0.95)]" />
        )}

        {phase === 'PLAYING' &&
          ((hud.speakerCarrierRedScreenTimer ?? 0) > 0 || Boolean(hud.speakerCarrierLaserActive)) && (
            <div className="pointer-events-none absolute inset-0 z-30 bg-red-600/45 shadow-[inset_0_0_130px_rgba(220,38,38,0.92)]" />
          )}

        {phase === 'PLAYING' && (hud.jeffreySubtitlesTimer ?? 0) > 0 && hud.jeffreySubtitles && (
          <div className="pointer-events-none absolute inset-x-0 bottom-28 sm:bottom-32 z-30 flex justify-center px-4">
            <div className="max-w-2xl bg-slate-950/90 border-2 border-purple-500/80 clip-chamfer px-4 py-2 text-center shadow-[0_0_24px_rgba(168,85,247,0.45)]">
              <div className="font-display text-xs sm:text-sm font-black tracking-wider text-purple-200 uppercase">
                {hud.jeffreySubtitles}
              </div>
            </div>
          </div>
        )}

        {phase === 'PLAYING' && (hud.astroSpeakerExecSubtitlesTimer ?? 0) > 0 && hud.astroSpeakerExecSubtitles && (
          <div className="pointer-events-none absolute inset-x-0 bottom-28 sm:bottom-32 z-30 flex justify-center px-4">
            <div className="max-w-2xl bg-slate-950/90 border-2 border-rose-500/80 clip-chamfer px-4 py-2 text-center shadow-[0_0_24px_rgba(225,29,72,0.45)]">
              <div className="font-display text-xs sm:text-sm font-black tracking-wider text-rose-200 uppercase">
                {hud.astroSpeakerExecSubtitles}
              </div>
            </div>
          </div>
        )}

        {phase === 'PLAYING' && (hud.gtX18BlackFlickerTimer ?? 0) > 0 && (
          <div
            className={`pointer-events-none absolute inset-0 z-30 transition-opacity duration-75 ${
              Math.floor((hud.gtX18BlackFlickerTimer ?? 0) * 14) % 2 === 0
                ? 'bg-black/80'
                : 'bg-black/15'
            }`}
          />
        )}

        {phase === 'PLAYING' && (hud.zombieUtvmanFlickerTimer ?? 0) > 0 && (
          <div
            className={`pointer-events-none absolute inset-0 z-30 transition-opacity duration-75 ${
              Math.floor((hud.zombieUtvmanFlickerTimer ?? 0) * 18) % 2 === 0
                ? 'bg-pink-950/75 shadow-[inset_0_0_95px_rgba(236,72,153,0.7)]'
                : 'bg-slate-950/20'
            }`}
          />
        )}

        {phase === 'PLAYING' && (hud.gtX18SubtitlesTimer ?? 0) > 0 && hud.gtX18Subtitles && (
          <div className="pointer-events-none absolute inset-x-0 bottom-28 sm:bottom-32 z-30 flex justify-center px-4">
            <div className="max-w-2xl bg-slate-950/95 border-2 border-slate-300/90 clip-chamfer px-5 py-2 text-center shadow-[0_0_24px_rgba(255,255,255,0.35)]">
              <div className="font-display text-sm sm:text-base font-black tracking-widest text-white">
                {hud.gtX18Subtitles}
              </div>
            </div>
          </div>
        )}

        {phase === 'PLAYING' && (hud.astroCarrierIntroOrangeAlpha ?? 0) > 0.01 && (
          <div
            className="pointer-events-none absolute inset-0 z-40 bg-gradient-to-br from-orange-400 via-orange-500 to-amber-300"
            style={{ opacity: hud.astroCarrierIntroOrangeAlpha }}
          />
        )}

        {phase === 'PLAYING' && (hud.babyJuggSubtitlesTimer ?? 0) > 0 && hud.babyJuggSubtitles && (
          <div className="pointer-events-none absolute inset-x-0 bottom-8 sm:bottom-10 z-40 flex justify-center px-4">
            <div className="max-w-3xl bg-slate-950/95 border-2 border-orange-500/90 clip-chamfer px-6 py-2.5 text-center shadow-[0_0_28px_rgba(249,115,22,0.5)]">
              <div className="font-display text-base sm:text-xl font-black tracking-wider text-orange-100 drop-shadow-[0_2px_8px_rgba(239,68,68,0.85)]">
                {hud.babyJuggSubtitles}
              </div>
            </div>
          </div>
        )}

        <BottomHud
          charId={effectiveActiveChar}
          hud={hud}
          forceLandscape={forceLandscape}
          onJoystickMove={(x, y) => engineRef.current?.setJoystick(x, y)}
          onTriggerSkill={(slot) => engineRef.current?.triggerSkill(slot, true)}
          onChooseGenesisSlot={(idx) => engineRef.current?.chooseSirenGenesisSlot(idx)}
          onCancelGenesisSteal={() => engineRef.current?.cancelSirenGenesisSteal()}
        />
      </div>

      {showFps && (
        <FpsCounter
          phase={phase}
          forceLandscape={forceLandscape}
          maxFps={maxFps}
          getEngineFps={getEngineFps}
        />
      )}

      <SelectionModal
        phase={phase}
        selectedChar={selectedChar}
        selectedEnemy={selectedEnemy}
        forceLandscape={forceLandscape}
        lastResult={lastResult}
        coins={coins}
        userProfile={userProfile}
        oldGt4Model={oldGt4Model}
        articulatedKnees={articulatedKnees}
        maxFps={maxFps}
        playtimeSeconds={playtimeSeconds}
        x18Fragments={x18Fragments}
        genesisCores={genesisCores}
        unlockedChars={unlockedChars}
        charMastery={charMastery}
        onSelectChar={(charId) => {
          if (unlockedChars[charId]) {
            setSelectedChar(charId);
            setHud(buildInitialHud(charId, selectedEnemy, charMastery[charId] ?? 0));
          }
        }}
        onSelectCharAndPlay={(charId) => startBattle(charId, selectedEnemy)}
        onStartInfiniteMode={startInfiniteMode}
        onSelectEnemy={(enemyId) => {
          setSelectedEnemy(enemyId);
          setHud(buildInitialHud(selectedChar, enemyId, charMastery[selectedChar] ?? 0));
        }}
        onStartBattle={() => startBattle(selectedChar, selectedEnemy)}
        onToggleLandscape={handleToggleLandscape}
        onUnlockChar={handleUnlockChar}
        onSkipInjuredSpeakermanQuest={handleSkipInjuredSpeakermanQuest}
        onSkipNewAllianceQuest={handleSkipNewAllianceQuest}
        onSkipGBossQuest={handleSkipGBossQuest}
        onSkipYourDoomQuest={handleSkipYourDoomQuest}
        onSkipIGodHereQuest={handleSkipIGodHereQuest}
        onSkipAstroTechQuest={handleSkipAstroTechQuest}
        onSkipMainCharacterQuest={handleSkipMainCharacterQuest}
        onOpenSecretCode={() => setSecretCodeModalOpen(true)}
        onOpenAchievements={() => setAchievementsOpen(true)}
        onOpenInventory={() => setInventoryOpen(true)}
        onOpenLeaderboards={() => setLeaderboardOpen(true)}
        onOpenSettings={handleOpenSettings}
        onOpenCoop={() => {
          setCoopError('');
          setCoopOpen(true);
        }}
        onOpenPvp={() => {
          if (coopClient.getRoom()) {
            handleLeaveCoopRoom();
          }
          setPvpOpen(true);
        }}
        onOpenSandbox={startSandbox}
        onOpenSandboxCommands={() => setSandboxCommandsOpen(true)}
      />

      {phase === 'MENU' && coopRoom && !coopOpen && (
        <button
          type="button"
          onClick={() => setCoopOpen(true)}
          className="fixed bottom-3 right-3 z-40 arcade-btn clip-chamfer-sm px-3 py-2 bg-cyan-950/95 hover:bg-cyan-900 border-2 border-cyan-400 text-cyan-200 font-display text-xs font-bold shadow-[4px_4px_0px_#020617] cursor-pointer flex items-center gap-2"
        >
          <span className="w-2 h-2 bg-emerald-400 animate-pulse" />
          <span>ЛОББИ {coopRoom.code} ({coopRoom.players.length}/{coopRoom.maxPlayers})</span>
        </button>
      )}

      <SandboxCommandsModal
        isOpen={sandboxCommandsOpen}
        onClose={() => setSandboxCommandsOpen(false)}
        onSelectCommand={
          phase === 'PLAYING' && isSandbox
            ? (cmd) => {
                engineRef.current?.clearInputs();
                setSandboxDraftCommand(cmd);
                setSandboxConsoleOpen(true);
              }
            : undefined
        }
      />

      <SecretCodeModal
        isOpen={secretCodeModalOpen}
        onClose={() => setSecretCodeModalOpen(false)}
        onAddCoins={handleAddBonusCoins}
        onRedeemGiftCode={handleRedeemGiftCode}
      />

      <AchievementsModal
        isOpen={achievementsOpen}
        userId={userProfile.id}
        coins={coins}
        unlockedChars={unlockedChars}
        charMastery={charMastery}
        onSkipInjuredSpeakermanQuest={handleSkipInjuredSpeakermanQuest}
        onSkipNewAllianceQuest={handleSkipNewAllianceQuest}
        onSkipGBossQuest={handleSkipGBossQuest}
        onSkipYourDoomQuest={handleSkipYourDoomQuest}
        onSkipIGodHereQuest={handleSkipIGodHereQuest}
        onSkipAstroTechQuest={handleSkipAstroTechQuest}
        onSkipMainCharacterQuest={handleSkipMainCharacterQuest}
        onClose={() => setAchievementsOpen(false)}
      />

      <LeaderboardModal
        isOpen={leaderboardOpen}
        userProfile={userProfile}
        coins={coins}
        onClose={() => setLeaderboardOpen(false)}
      />

      <InventoryModal
        isOpen={inventoryOpen}
        userId={userProfile.id}
        onClose={() => setInventoryOpen(false)}
      />

      <ResultModal
        phase={phase}
        selectedChar={selectedChar}
        selectedEnemy={selectedEnemy}
        lastResult={lastResult}
        coins={coins}
        coopRoom={coopRoom}
        coopMyId={coopMyId}
        onCoopRematch={() => {
          coopClient.sendPostChoice('rematch');
        }}
        onCoopReturnLobby={() => {
          const isHost = Boolean(
            coopRoom && coopRoom.players.some((p) => p.id === coopMyId && p.isHost)
          );
          if (isHost) {
            coopClient.returnToLobby();
          } else {
            coopClient.sendPostChoice('change');
            setCoopOpen(true);
          }
        }}
        onRestart={() => {
          if (lastResult?.pvpOpponentName) {
            engineRef.current?.stop();
            setPhase('MENU');
            setPvpOpen(true);
          } else if (lastResult?.isCoop && coopRoom) {
            coopClient.sendPostChoice('rematch');
          } else if (lastResult?.isInfinite) {
            startInfiniteMode(selectedChar);
          } else {
            startBattle(selectedChar, selectedEnemy);
          }
        }}
        onGoToMenu={() => {
          if (lastResult?.pvpOpponentName) {
            pvpClient.leaveRoom();
          }
          if (lastResult?.isCoop || coopClient.getRoom()) {
            handleLeaveCoopRoom();
          }
          engineRef.current?.stop();
          setPhase('MENU');
        }}
      />

      <CoopModal
        isOpen={coopOpen}
        room={coopRoom}
        myId={coopMyId}
        errorMsg={coopError}
        noticeMsg={coopNotice}
        loading={coopLoading}
        userProfile={userProfile}
        selectedChar={selectedChar}
        selectedEnemy={selectedEnemy}
        oldGt4Model={oldGt4Model}
        unlockedChars={unlockedChars}
        onClearError={() => setCoopError('')}
        onClearNotice={() => setCoopNotice(null)}
        onClose={() => {
          setCoopOpen(false);
          setCoopError('');
        }}
        onCreateRoom={handleCreateCoopRoom}
        onJoinRoom={handleJoinCoopRoom}
        onSelectChar={(charId) => {
          if (unlockedChars[charId]) {
            setSelectedChar(charId);
            if (coopClient.getRoom()) {
              coopClient.changeCharacter(charId);
            }
          }
        }}
        onSelectBoss={(bossId) => {
          setSelectedEnemy(bossId);
          setHud(buildInitialHud(selectedChar, bossId));
          if (coopClient.getRoom() && coopClient.isRoomHost()) {
            coopClient.changeBoss(bossId);
          }
        }}
        onSelectMode={(mode) => {
          if (coopClient.getRoom() && coopClient.isRoomHost()) {
            coopClient.changeMode(mode);
          }
        }}
        onKickPlayer={(targetId) => coopClient.kickPlayer(targetId)}
        onStartMatch={() => coopClient.startMatch()}
        onLeaveRoom={() => {
          handleLeaveCoopRoom();
          if (phase === 'VICTORY' || phase === 'DEFEAT') {
            engineRef.current?.stop();
            setLastResult(null);
            setPhase('MENU');
          }
        }}
      />

      <PvpModal
        isOpen={pvpOpen}
        userProfile={userProfile}
        selectedChar={selectedChar}
        unlockedChars={unlockedChars}
        roundNotice={pvpRoundNotice}
        onClearRoundNotice={() => setPvpRoundNotice(null)}
        onClose={() => setPvpOpen(false)}
        onStartPvpMatch={startPvpBattle}
        onSelectChar={(charId) => {
          if (unlockedChars[charId]) {
            setSelectedChar(charId);
          }
        }}
      />

      <SettingsModal
        isOpen={settingsOpen}
        muted={muted}
        articulatedKnees={articulatedKnees}
        oldGt4Model={oldGt4Model}
        showFps={showFps}
        hideFloatingText={hideFloatingText}
        maxFps={maxFps}
        autoAim={autoAim}
        clockmanSkipFar={clockmanSkipFar}
        currentNickname={customNickname || userProfile.displayName}
        userId={userProfile.id}
        isTelegram={userProfile.isTelegram}
        cloudAvailable={userProfile.cloudAvailable}
        firebaseUserEmail={firebaseUser?.email ?? null}
        firebaseEmailVerified={Boolean(firebaseUser?.emailVerified)}
        isFirebaseAdmin={isVerifiedAdminUser(firebaseUser)}
        firebaseQuotaExceeded={firebaseQuotaExceeded}
        hasUnsavedChanges={hasUnsavedChanges}
        lastCloudSaveAt={lastCloudSaveAt}
        manualSaveCooldown={manualSaveCooldown}
        manualSaving={manualSaving}
        onClose={() => setSettingsOpen(false)}
        onToggleMute={handleToggleMute}
        onToggleArticulatedKnees={handleToggleArticulatedKnees}
        onToggleOldGt4Model={handleToggleOldGt4Model}
        onToggleShowFps={handleToggleShowFps}
        onToggleHideFloatingText={handleToggleHideFloatingText}
        onChangeMaxFps={handleChangeMaxFps}
        onToggleAutoAim={handleToggleAutoAim}
        onToggleClockmanSkipFar={handleToggleClockmanSkipFar}
        onSaveNickname={handleSaveNickname}
        onImportProgressCode={handleImportProgressCode}
        onUnlockAllWithCode={handleUnlockAllWithCode}
        onRedeemPromoCharCode={handleRedeemPromoCharCode}
        onManualSaveAll={handleManualSaveAll}
        onGoogleSignIn={handleGoogleSignIn}
        onGoogleSignOut={handleGoogleSignOut}
        onAdminSyncRestored={handleAdminSyncRestored}
        onAdminBackupServer={() => handleAdminBackupServer(false)}
        onAdminRestoreServer={handleAdminRestoreServer}
        onAdminMigrateLegacy={runLegacyFirebaseMigration}
      />

      {grantBanner && (
        <div className="fixed top-3 left-1/2 -translate-x-1/2 z-50 px-4 py-2 bg-emerald-950/95 border-2 border-emerald-400 text-emerald-200 font-display text-xs sm:text-sm shadow-[4px_4px_0px_#020617] clip-chamfer-sm max-w-[92vw] text-center">
          {grantBanner}
        </div>
      )}

      {bootLoadingMsLeft > 0 && (
        <div
          data-testid="boot-loading-screen"
          className="fixed inset-0 z-[120] bg-slate-950 flex flex-col items-center justify-center p-6 select-none"
        >
          <div className="w-full max-w-sm bg-slate-900 border border-slate-800 p-6 text-center shadow-2xl">
            <h1 className="font-display text-xl font-bold tracking-widest text-white uppercase">
              TITAN BATTLE
            </h1>
            <p className="mt-2 text-xs font-mono text-slate-400">
              Загрузка игры... {(bootLoadingMsLeft / 1000).toFixed(1)}с
            </p>
            <div className="mt-4 w-full h-2 bg-slate-950 border border-slate-800 overflow-hidden">
              <div
                className="h-full bg-red-600 transition-[width] duration-75"
                style={{ width: `${Math.min(100, Math.max(0, ((9000 - bootLoadingMsLeft) / 9000) * 100))}%` }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px] font-mono text-slate-500">
              <span>Инициализация</span>
              <span>{Math.min(100, Math.round(((9000 - bootLoadingMsLeft) / 9000) * 100))}%</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
