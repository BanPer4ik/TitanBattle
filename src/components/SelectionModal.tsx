import React, { useEffect, useRef, useState } from 'react';
import { drawLobbyDiorama } from '../canvas/renderSprites';
import { subscribeSpritesLoaded } from '../canvas/spriteLoader';
import {
  CHARACTER_LIST,
  CHARACTERS,
  ENEMIES,
  ENEMY_LIST,
  TITAN_BATTLE_SKILLS,
  GT5_BATTLE_SKILLS,
  GT_X18_MECH_SKILLS,
} from '../data/roster';
import { BattleResult, CharacterId, EnemyId, GamePhase } from '../types/game';
import {
  CharMasteryMap,
  getCharacterMasteryXp,
  getMasteryLevelInfo,
  HERO_MASTERY_REWARDS,
} from '../data/mastery';
import {
  getKeyHintForSlot,
  loadKeybinds,
  resetKeybinds,
  setSlotPrimaryBinding,
  subscribeKeybinds,
} from '../utils/keybinds';
import { getSkillEnglishName, getSkillDamage } from '../utils/skillDetails';
import {
  CLOCKMAN_UNLOCK_PLAYTIME_SECONDS,
  UserProfile,
  isTvmanAchievementUnlocked,
  loadTvmanDamage,
  isJuggernautKilledByTvman,
  isInjuredTitanAchievementUnlocked,
  loadTitanDamage,
  isDetainerKilledByTitan,
  isInjuredSpeakermanAchievementUnlocked,
  loadScientistKilledByTitan,
  loadScientistKilledByTvman,
  loadGman4KilledAny,
  loadSpeakermanDamage,
  loadScientistKilledAny,
  loadSkullKilledAny,
  isMafiaAchievementUnlocked,
  loadNaGman4ByTvman,
  loadNaGman4ByTitan,
  loadNaGman4BySpeakerman,
  loadNaJuggernautAny,
  loadNaWatchmanAny,
  loadNaDetainerAny,
  loadNaAstroufoAny,
  isNewAllianceQuestUnlocked,
  NEW_ALLIANCE_SKIP_COST,
  loadGbGman4Any,
  loadGbSciByUsc,
  loadGbSkullByMafia,
  isGBossQuestUnlocked,
  isGt5EligibleForPurchase,
  G_BOSS_SKIP_COST,
  loadYdJuggByTvman,
  loadYdDetainerAny,
  loadYdDamageAny,
  loadYdSciByTvman,
  isYourDoomQuestUnlocked,
  YOUR_DOOM_SKIP_COST,
  loadIghDoomCh2,
  loadIghDuchess,
  loadIghJuggernaut,
  isIGodHereQuestUnlocked,
  I_GOD_HERE_SKIP_COST,
  loadAtSpeakermanDamage,
  loadAtJuggByTvman,
  loadAtWatchmanAny,
  isAstroTechQuestUnlocked,
  ASTRO_TECH_SKIP_COST,
  loadX18Fragments,
  loadGenesisCores,
  loadOsZombieUtv,
  loadOsZombieUtsm,
  isOverSoundQuestUnlocked,
  isSirenTitanEligibleForPurchase,
  loadMcWatchmanByAstro,
  isMainCharacterQuestUnlocked,
  MAIN_CHARACTER_SKIP_COST,
} from '../utils/userProfile';
import {
  SIREN_TITAN_FRAGMENT_COST,
  SIREN_TITAN_CORE_COST,
  OVERSOUND_UTVM_TARGET,
  OVERSOUND_UTSM_TARGET,
  getSirenGenesisSlotCount,
  buildSirenDynamicSlotSkill,
} from '../data/sirenTitanConfig';
import { isHeroVisibleInRoster } from '../data/promoCharsConfig';
import { MasteryModal } from './MasteryModal';
import { PreviewCanvas } from './PreviewCanvas';
export { PreviewCanvas };

interface LobbyDioramaCanvasProps {
  articulatedKnees?: boolean;
  maxFps?: number;
}

const LobbyDioramaCanvas: React.FC<LobbyDioramaCanvasProps> = ({
  articulatedKnees = true,
  maxFps = 0,
}) => {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const updateSize = () => {
      const rect = wrap.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const dpr = 1;
      const nextW = Math.round(rect.width * dpr);
      const nextH = Math.round(rect.height * dpr);
      if (canvas.width !== nextW || canvas.height !== nextH) {
        canvas.width = nextW;
        canvas.height = nextH;
      }
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(wrap);

    let raf = 0;
    const start = performance.now();
    let lastDraw = 0;

    const targetFps = maxFps > 0 ? Math.min(maxFps, 30) : 30;
    const minInterval = 1000 / targetFps;

    const tick = (now: number) => {
      if (canvasRef.current && now - lastDraw >= minInterval - 2) {
        lastDraw = now;
        const t = (now - start) / 1000;
        drawLobbyDiorama(canvasRef.current, t, articulatedKnees);
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    const unsub = subscribeSpritesLoaded(() => {
      if (canvasRef.current) {
        const t = (performance.now() - start) / 1000;
        drawLobbyDiorama(canvasRef.current, t, articulatedKnees);
      }
    });

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      unsub();
    };
  }, [articulatedKnees, maxFps]);

  return (
    <div ref={wrapRef} className="w-full h-full relative">
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
};

interface SelectionModalProps {
  phase: GamePhase;
  selectedChar: CharacterId;
  selectedEnemy: EnemyId;
  forceLandscape: boolean;
  lastResult: BattleResult | null;
  coins?: number;
  userProfile?: UserProfile;
  oldGt4Model?: boolean;
  articulatedKnees?: boolean;
  maxFps?: number;
  playtimeSeconds?: number;
  x18Fragments?: number;
  genesisCores?: number;
  unlockedChars: Record<string, boolean>;
  charMastery?: CharMasteryMap;
  onSelectChar?: (charId: CharacterId) => void;
  onSelectCharAndPlay: (charId: CharacterId) => void;
  onStartInfiniteMode: (charId: CharacterId) => void;
  onSelectEnemy: (enemyId: EnemyId) => void;
  onStartBattle: () => void;
  onToggleLandscape: () => void;
  onUnlockChar: (charId: CharacterId) => void;
  onSkipInjuredSpeakermanQuest?: () => void;
  onSkipNewAllianceQuest?: () => void;
  onSkipGBossQuest?: () => void;
  onSkipYourDoomQuest?: () => void;
  onSkipIGodHereQuest?: () => void;
  onSkipAstroTechQuest?: () => void;
  onSkipMainCharacterQuest?: () => void;
  onOpenSecretCode: () => void;
  onOpenAchievements: () => void;
  onOpenLeaderboards?: () => void;
  onOpenSettings?: () => void;
  onOpenCoop?: () => void;
  onOpenPvp?: () => void;
  onOpenSandbox?: () => void;
  onOpenSandboxCommands?: () => void;
  onOpenInventory?: () => void;
}

export const SelectionModal: React.FC<SelectionModalProps> = ({
  phase,
  selectedChar,
  selectedEnemy,
  forceLandscape,
  coins = 0,
  userProfile,
  oldGt4Model = false,
  articulatedKnees = false,
  maxFps = 0,
  playtimeSeconds = 0,
  x18Fragments,
  genesisCores,
  unlockedChars,
  charMastery,
  onSelectChar,
  onSelectCharAndPlay,
  onStartInfiniteMode,
  onSelectEnemy,
  onStartBattle,
  onToggleLandscape,
  onUnlockChar,
  onSkipInjuredSpeakermanQuest,
  onSkipNewAllianceQuest,
  onSkipGBossQuest,
  onSkipYourDoomQuest,
  onSkipIGodHereQuest,
  onSkipAstroTechQuest,
  onSkipMainCharacterQuest,
  onOpenSecretCode,
  onOpenAchievements,
  onOpenLeaderboards,
  onOpenSettings,
  onOpenCoop,
  onOpenPvp,
  onOpenSandbox,
  onOpenSandboxCommands,
  onOpenInventory,
}) => {
  const [activeTab, setActiveTab] = useState<'heroes' | 'bosses' | 'modes' | 'skills'>('heroes');
  const [heroFilter, setHeroFilter] = useState<'all' | 'unlocked' | 'locked'>('all');
  const [keybinds, setKeybinds] = useState<Record<number, string[]>>(() => loadKeybinds());
  const [rebindingSlot, setRebindingSlot] = useState<number | null>(null);
  const [stanceTab, setStanceTab] = useState<'normal' | 'battle'>('normal');
  const [isMasteryModalOpen, setIsMasteryModalOpen] = useState(false);
  const [menuOptimized, setMenuOptimized] = useState(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem('titan_menu_optimized') === 'true';
  });

  useEffect(() => {
    return subscribeKeybinds((updated) => {
      setKeybinds({ ...updated });
    });
  }, []);

  useEffect(() => {
    if (rebindingSlot === null) return;

    const onKeyDown = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.code === 'Escape') {
        setRebindingSlot(null);
        return;
      }
      setSlotPrimaryBinding(rebindingSlot, e.code);
      setRebindingSlot(null);
    };

    const onMouseDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-cancel-rebind]')) {
        setRebindingSlot(null);
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      const mouseCode = e.button === 0 ? 'Mouse0' : e.button === 2 ? 'Mouse2' : 'Mouse1';
      setSlotPrimaryBinding(rebindingSlot, mouseCode);
      setRebindingSlot(null);
    };

    const onContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    window.addEventListener('keydown', onKeyDown, { capture: true });
    window.addEventListener('mousedown', onMouseDown, { capture: true });
    window.addEventListener('contextmenu', onContextMenu, { capture: true });

    return () => {
      window.removeEventListener('keydown', onKeyDown, { capture: true });
      window.removeEventListener('mousedown', onMouseDown, { capture: true });
      window.removeEventListener('contextmenu', onContextMenu, { capture: true });
    };
  }, [rebindingSlot]);

  if (phase === 'PLAYING' || phase === 'VICTORY' || phase === 'DEFEAT') return null;

  const currentHero = CHARACTERS[selectedChar] || CHARACTERS.titan;
  const currentBoss = ENEMIES[selectedEnemy] || ENEMIES.gman4;
  const visibleHeroes = CHARACTER_LIST.filter((c) => isHeroVisibleInRoster(c, unlockedChars));
  const unlockedCount = visibleHeroes.filter((c) => unlockedChars[c.id]).length;
  const uid = userProfile?.id ?? 'guest';

  const filteredHeroes = visibleHeroes.filter((char) => {
    const isUnlocked = Boolean(unlockedChars[char.id]);
    if (heroFilter === 'unlocked') return isUnlocked;
    if (heroFilter === 'locked') return !isUnlocked;
    return true;
  });

  const charXp = getCharacterMasteryXp(selectedChar, charMastery);
  const masteryInfo = getMasteryLevelInfo(charXp);
  const rewards = HERO_MASTERY_REWARDS[selectedChar];

  const toggleMenuOptimized = () => {
    const next = !menuOptimized;
    setMenuOptimized(next);
    try {
      localStorage.setItem('titan_menu_optimized', String(next));
    } catch {}
  };

  return (
    <div className="fixed inset-0 z-40 bg-[#060b16] bg-tactical-grid flex flex-col overflow-hidden select-none text-slate-100">
      {/* TOP BAR (56px mobile height <= 7% viewport, single clean row on all screen widths) */}
      <header className="relative z-30 h-14 px-3 sm:px-6 bg-[#0a1120] border-b border-slate-800/90 flex items-center justify-between gap-3 shrink-0">
        {/* Zone 1: Wordmark + Secret Dot */}
        <div className="flex items-center gap-2 min-w-0 shrink-0">
          <h1 className="font-display text-lg sm:text-xl font-bold tracking-wider text-white whitespace-nowrap">
            TITAN BATTLE
          </h1>
          <button
            type="button"
            onClick={onOpenSecretCode}
            aria-label="Секретная консоль"
            className="text-slate-600 hover:text-cyan-400 min-w-[28px] min-h-[28px] flex items-center justify-center rounded transition-colors cursor-pointer"
          >
            •
          </button>
        </div>

        {/* Zone 2: Desktop Utility Buttons (clearly styled as interactive buttons) */}
        <nav aria-label="Разделы игры" className="hidden lg:flex items-center gap-2 text-xs font-semibold">
          <button
            type="button"
            onClick={onOpenAchievements}
            className="min-h-[36px] px-3 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700/90 text-sky-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Квесты
          </button>
          {onOpenInventory && (
            <button
              type="button"
              onClick={onOpenInventory}
              className="min-h-[36px] px-3 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700/90 text-teal-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Инвентарь
            </button>
          )}
          {onOpenLeaderboards && (
            <button
              type="button"
              onClick={onOpenLeaderboards}
              className="min-h-[36px] px-3 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700/90 text-violet-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Лидерборды
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsMasteryModalOpen(true)}
            className="min-h-[36px] px-3 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700/90 text-amber-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Мастери
          </button>
          {onOpenSettings && (
            <button
              type="button"
              onClick={onOpenSettings}
              className="min-h-[36px] px-3 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700/90 text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Настройки
            </button>
          )}
        </nav>

        {/* Zone 3: Balance + Quick Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-mono-num">
            {userProfile && (
              <span className="hidden xl:inline text-slate-400 max-w-[120px] truncate">
                {userProfile.displayName}
              </span>
            )}
            {userProfile && <span className="hidden xl:inline text-slate-700" aria-hidden="true">·</span>}
            <span className="font-bold text-amber-300 whitespace-nowrap" title="Баланс монет">
              {coins.toLocaleString()} монет
            </span>
          </div>

          <button
            type="button"
            onClick={toggleMenuOptimized}
            className={`hidden lg:inline-flex min-h-[36px] px-2.5 rounded-lg border text-xs font-semibold items-center whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              menuOptimized
                ? 'bg-amber-400/20 border-amber-400/60 text-amber-200'
                : 'bg-slate-900 border-slate-700 text-slate-300 hover:text-white'
            }`}
          >
            {menuOptimized ? 'Оптимиз: вкл' : 'Оптимиз: выкл'}
          </button>

          <button
            type="button"
            onClick={onToggleLandscape}
            className={`hidden lg:inline-flex min-h-[36px] px-3 rounded-lg border text-xs font-semibold items-center whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              forceLandscape
                ? 'bg-cyan-400 border-cyan-300 text-slate-950 font-bold'
                : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-slate-500'
            }`}
          >
            {forceLandscape ? 'Горизонт: вкл' : 'Горизонтально'}
          </button>

          {onOpenSettings && (
            <button
              type="button"
              onClick={onOpenSettings}
              className="lg:hidden min-h-[44px] px-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-100 text-xs font-semibold flex items-center whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              Настройки
            </button>
          )}
        </div>
      </header>

      {/* MAIN CONTENT SHELL */}
      <main className="relative z-10 flex-1 min-h-0 overflow-y-auto touch-pan-y lg:overflow-hidden px-3 py-2.5 sm:px-6 sm:py-3">
        <div className="max-w-[1400px] mx-auto lg:h-full flex flex-col gap-3">
          {/* TOP ANIMATED STANDOFF BANNER: G-T X18 vs Zombie UTSM & Phase 2 Zombie UTVM */}
          <div className="relative shrink-0 h-[126px] sm:h-[152px] lg:h-[164px] w-full rounded-2xl border border-slate-800/90 bg-[#060a14] overflow-hidden">
            {menuOptimized ? (
              <div className="h-full flex flex-col sm:flex-row items-center justify-center p-4 text-center text-slate-300 text-xs gap-2.5">
                <span className="text-amber-300 font-semibold">
                  Экономный режим активен
                </span>
                <button
                  type="button"
                  onClick={toggleMenuOptimized}
                  className="min-h-[38px] px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold text-xs cursor-pointer transition-colors"
                >
                  Включить анимацию
                </button>
              </div>
            ) : (
              <LobbyDioramaCanvas articulatedKnees={articulatedKnees} maxFps={maxFps} />
            )}
          </div>

          <div className="flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-12 gap-3.5 items-stretch">
          {/* LEFT COLUMN: Matchup Showcase + Modes + Mastery */}
          <section className="lg:col-span-5 flex flex-col justify-between gap-3 bg-[#0c1425] border border-slate-800/90 rounded-2xl p-3 sm:p-4 lg:min-h-0">
            {/* Compact Matchup Card */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-2 pb-3 border-b border-slate-800/80">
              <button
                type="button"
                onClick={() => setActiveTab('heroes')}
                className="flex items-center gap-2.5 min-w-0 flex-1 text-left rounded-xl p-1 -m-1 hover:bg-slate-900/80 transition-colors cursor-pointer"
              >
                <PreviewCanvas kind="char" id={currentHero.id} active={true} />
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] text-slate-400">Ваш титан</div>
                  <div
                    className="font-display text-sm sm:text-base font-bold truncate"
                    style={{ color: currentHero.accentHex }}
                  >
                    {currentHero.name}
                  </div>
                  <div className="text-xs font-mono-num text-slate-300 whitespace-nowrap">
                    {currentHero.maxHp} HP
                    {currentHero.maxShield > 0 && ` · Щит ${currentHero.maxShield}`}
                  </div>
                </div>
              </button>

              <div className="hidden sm:flex shrink-0 px-2 py-0.5 text-xs font-display font-bold text-rose-400">
                VS
              </div>

              <button
                type="button"
                onClick={() => setActiveTab('bosses')}
                className="flex items-center gap-2.5 min-w-0 flex-1 sm:justify-end sm:text-right text-left rounded-xl p-1 -m-1 hover:bg-slate-900/80 transition-colors cursor-pointer"
              >
                <div className="sm:hidden shrink-0">
                  <PreviewCanvas kind="enemy" id={currentBoss.id} active={true} oldGt4Model={oldGt4Model} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] text-slate-400">Босс арены</div>
                  <div
                    className="font-display text-sm sm:text-base font-bold truncate"
                    style={{ color: currentBoss.accentHex }}
                  >
                    {currentBoss.name}
                  </div>
                  <div className="text-xs font-mono-num text-slate-300 whitespace-nowrap">
                    {currentBoss.maxHp} HP · +{currentBoss.coinReward} м.
                  </div>
                </div>
                <div className="hidden sm:block shrink-0">
                  <PreviewCanvas kind="enemy" id={currentBoss.id} active={true} oldGt4Model={oldGt4Model} />
                </div>
              </button>
            </div>

            {/* Immediate Game Modes Strip (always visible on Desktop without switching tabs) */}
            <div className="hidden lg:grid grid-cols-5 gap-2">
              {onOpenCoop && (
                <button
                  type="button"
                  onClick={onOpenCoop}
                  className="min-h-[42px] px-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/50 text-cyan-200 font-display text-xs font-bold uppercase tracking-wide whitespace-nowrap cursor-pointer transition-colors"
                >
                  Кооп
                </button>
              )}
              {onOpenPvp && (
                <button
                  type="button"
                  onClick={onOpenPvp}
                  className="min-h-[42px] px-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/50 text-rose-200 font-display text-xs font-bold uppercase tracking-wide whitespace-nowrap cursor-pointer transition-colors"
                >
                  ПвП
                </button>
              )}
              {onOpenSandbox && (
                <button
                  type="button"
                  onClick={onOpenSandbox}
                  className="min-h-[42px] px-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/50 text-emerald-200 font-display text-xs font-bold uppercase tracking-wide whitespace-nowrap cursor-pointer transition-colors"
                >
                  Sandbox
                </button>
              )}
              {onOpenSandboxCommands && (
                <button
                  type="button"
                  onClick={onOpenSandboxCommands}
                  className="min-h-[42px] px-2 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-400/50 text-indigo-200 font-display text-xs font-bold uppercase tracking-wide whitespace-nowrap cursor-pointer transition-colors"
                >
                  Команды
                </button>
              )}
              <button
                type="button"
                onClick={() => onStartInfiniteMode(selectedChar)}
                className="min-h-[42px] px-2 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/50 text-amber-200 font-display text-xs font-bold uppercase tracking-wide whitespace-nowrap cursor-pointer transition-colors"
              >
                Бесконечн.
              </button>
            </div>

            {/* Mobile Immediate All-Buttons Grid (all modes & menu actions directly visible in one tap) */}
            <div className="grid lg:hidden grid-cols-3 gap-2">
              {onOpenCoop && (
                <button
                  type="button"
                  onClick={onOpenCoop}
                  className="min-h-[44px] px-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/50 text-cyan-200 font-display text-xs font-bold whitespace-nowrap cursor-pointer transition-colors"
                >
                  Кооп
                </button>
              )}
              {onOpenPvp && (
                <button
                  type="button"
                  onClick={onOpenPvp}
                  className="min-h-[44px] px-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/50 text-rose-200 font-display text-xs font-bold whitespace-nowrap cursor-pointer transition-colors"
                >
                  ПвП
                </button>
              )}
              {onOpenSandbox && (
                <button
                  type="button"
                  onClick={onOpenSandbox}
                  className="min-h-[44px] px-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/50 text-emerald-200 font-display text-xs font-bold whitespace-nowrap cursor-pointer transition-colors"
                >
                  Sandbox
                </button>
              )}
              <button
                type="button"
                onClick={() => onStartInfiniteMode(selectedChar)}
                className="min-h-[44px] px-2 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/50 text-amber-200 font-display text-xs font-bold whitespace-nowrap cursor-pointer transition-colors"
              >
                Бесконечный
              </button>
              {onOpenSandboxCommands && (
                <button
                  type="button"
                  onClick={onOpenSandboxCommands}
                  className="min-h-[44px] px-2 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-400/50 text-indigo-200 font-display text-xs font-bold whitespace-nowrap cursor-pointer transition-colors"
                >
                  Команды
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsMasteryModalOpen(true)}
                className="min-h-[44px] px-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-300 font-display text-xs font-bold whitespace-nowrap cursor-pointer transition-colors"
              >
                Мастери · {masteryInfo.level}
              </button>
              <button
                type="button"
                onClick={onOpenAchievements}
                className="min-h-[44px] px-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-sky-200 text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors"
              >
                Квесты
              </button>
              {onOpenInventory && (
                <button
                  type="button"
                  onClick={onOpenInventory}
                  className="min-h-[44px] px-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-teal-200 text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors"
                >
                  Инвентарь
                </button>
              )}
              {onOpenLeaderboards && (
                <button
                  type="button"
                  onClick={onOpenLeaderboards}
                  className="min-h-[44px] px-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-violet-200 text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors"
                >
                  Лидерборды
                </button>
              )}
              {onOpenSettings && (
                <button
                  type="button"
                  onClick={onOpenSettings}
                  className="min-h-[44px] px-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors"
                >
                  Настройки
                </button>
              )}
              <button
                type="button"
                onClick={onToggleLandscape}
                className={`min-h-[44px] px-2 rounded-xl border text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                  forceLandscape
                    ? 'bg-cyan-400 border-cyan-300 text-slate-950 font-bold'
                    : 'bg-slate-900 border-slate-700 text-slate-200'
                }`}
              >
                {forceLandscape ? 'Горизонт: вкл' : 'Горизонтально'}
              </button>
              <button
                type="button"
                onClick={toggleMenuOptimized}
                className={`min-h-[44px] px-2 rounded-xl border text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                  menuOptimized
                    ? 'bg-amber-400/20 border-amber-400/60 text-amber-200'
                    : 'bg-slate-900 border-slate-700 text-slate-200'
                }`}
              >
                {menuOptimized ? 'Оптимиз: вкл' : 'Оптимиз: выкл'}
              </button>
            </div>

            {/* Desktop Mastery Progress Summary */}
            <button
              type="button"
              onClick={() => setIsMasteryModalOpen(true)}
              className="hidden lg:flex flex-col gap-2 w-full text-left pt-3 border-t border-slate-800/80 hover:opacity-95 transition-opacity cursor-pointer"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-display font-bold text-amber-300">
                  Мастери · Уровень {masteryInfo.level}
                </span>
                <span className="font-mono-num text-slate-300">
                  {masteryInfo.xpInLevel} / {masteryInfo.xpPerLevel} XP · Открыть награды ↗
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-900 overflow-hidden">
                <div
                  className="h-full bg-amber-400 transition-all duration-300"
                  style={{ width: `${Math.round(masteryInfo.progress * 100)}%` }}
                />
              </div>
              {rewards && (
                <div className="space-y-1 text-[11px] font-mono-num text-slate-400">
                  {rewards.slice(0, 3).map((rew) => {
                    const unlocked = masteryInfo.level >= rew.threshold;
                    return (
                      <div
                        key={rew.threshold}
                        className={`flex items-baseline gap-2 ${unlocked ? 'text-amber-200 font-semibold' : 'text-slate-400'}`}
                      >
                        <span className="shrink-0 text-amber-300/90">Ур.{rew.threshold}</span>
                        <span className="truncate">{rew.label}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </button>
          </section>

          {/* RIGHT COLUMN: Segmented Tabs + Scrollable Grids */}
          <section className="lg:col-span-7 flex flex-col bg-[#0c1425] border border-slate-800/90 rounded-2xl p-3 sm:p-4 lg:h-full lg:min-h-0">
            {/* Segmented Tab Navigation */}
            <div
              role="tablist"
              aria-label="Выбор раздела"
              className="grid grid-cols-4 gap-1 p-1 bg-[#070b15] border border-slate-800 rounded-xl mb-3 shrink-0"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'heroes'}
                onClick={() => setActiveTab('heroes')}
                className={`min-h-[44px] px-2 sm:px-3 rounded-lg text-xs sm:text-sm font-display font-bold whitespace-nowrap cursor-pointer transition-colors flex items-center justify-center gap-1.5 ${
                  activeTab === 'heroes'
                    ? 'bg-cyan-400 text-slate-950'
                    : 'text-slate-300 hover:text-white hover:bg-slate-900'
                }`}
              >
                <span>Герои</span>
                <span className="hidden sm:inline font-mono-num text-[11px] opacity-80">
                  {unlockedCount}/{visibleHeroes.length}
                </span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'bosses'}
                onClick={() => setActiveTab('bosses')}
                className={`min-h-[44px] px-2 sm:px-3 rounded-lg text-xs sm:text-sm font-display font-bold whitespace-nowrap cursor-pointer transition-colors flex items-center justify-center gap-1.5 ${
                  activeTab === 'bosses'
                    ? 'bg-amber-400 text-slate-950'
                    : 'text-slate-300 hover:text-white hover:bg-slate-900'
                }`}
              >
                <span>Боссы</span>
                <span className="hidden sm:inline font-mono-num text-[11px] opacity-80">
                  {ENEMY_LIST.length}
                </span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'modes'}
                onClick={() => setActiveTab('modes')}
                className={`min-h-[44px] px-2 sm:px-3 rounded-lg text-xs sm:text-sm font-display font-bold whitespace-nowrap cursor-pointer transition-colors flex items-center justify-center ${
                  activeTab === 'modes'
                    ? 'bg-rose-500 text-white'
                    : 'text-slate-300 hover:text-white hover:bg-slate-900'
                }`}
              >
                Режимы
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'skills'}
                onClick={() => setActiveTab('skills')}
                className={`min-h-[44px] px-2 sm:px-3 rounded-lg text-xs sm:text-sm font-display font-bold whitespace-nowrap cursor-pointer transition-colors flex items-center justify-center gap-1.5 ${
                  activeTab === 'skills'
                    ? 'bg-purple-500 text-white'
                    : 'text-slate-300 hover:text-white hover:bg-slate-900'
                }`}
              >
                <span>Скиллы</span>
                <span className="hidden sm:inline font-mono-num text-[11px] opacity-80">
                  {currentHero.id === 'siren_titan'
                    ? 5 + getSirenGenesisSlotCount(charXp)
                    : currentHero.skills.length}
                </span>
              </button>
            </div>

            {/* TAB 1: HEROES */}
            {activeTab === 'heroes' && (
              <div className="flex flex-col lg:flex-1 lg:min-h-0">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3 shrink-0">
                  <span className="text-xs text-slate-400 font-medium">
                    Открыто {unlockedCount} из {visibleHeroes.length}
                  </span>
                  <div className="flex items-center gap-1 p-1 bg-[#070b15] border border-slate-800 rounded-xl text-xs">
                    <button
                      type="button"
                      onClick={() => setHeroFilter('all')}
                      className={`min-h-[44px] sm:min-h-[36px] px-3 rounded-lg font-medium whitespace-nowrap cursor-pointer transition-colors ${
                        heroFilter === 'all' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      Все
                    </button>
                    <button
                      type="button"
                      onClick={() => setHeroFilter('unlocked')}
                      className={`min-h-[44px] sm:min-h-[36px] px-3 rounded-lg font-medium whitespace-nowrap cursor-pointer transition-colors ${
                        heroFilter === 'unlocked' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      Открытые
                    </button>
                    <button
                      type="button"
                      onClick={() => setHeroFilter('locked')}
                      className={`min-h-[44px] sm:min-h-[36px] px-3 rounded-lg font-medium whitespace-nowrap cursor-pointer transition-colors ${
                        heroFilter === 'locked' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      Закрытые
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 content-start lg:flex-1 lg:overflow-y-auto lg:pr-1">
                  {filteredHeroes.map((char) => {
                    const isSelected = selectedChar === char.id;
                    const isUnlocked = Boolean(unlockedChars[char.id]);
                    const price = char.coinPrice ?? 0;
                    const canAfford = coins >= price;

                    return (
                      <div
                        key={char.id}
                        style={{ borderColor: isSelected ? char.accentHex : undefined }}
                        className={`p-3.5 bg-[#080e1a] border rounded-2xl flex flex-col gap-3 transition-colors ${
                          isSelected ? 'bg-[#0f192d] ring-1 ring-white/15' : 'border-slate-800/90 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <PreviewCanvas kind="char" id={char.id} active={isSelected} />
                          <div className="min-w-0 flex-1">
                            <div
                              className="font-display text-sm sm:text-base font-bold truncate"
                              style={{ color: char.accentHex }}
                            >
                              {char.name}
                            </div>
                            <div className="mt-1 text-xs font-mono-num text-slate-300">
                              <span>{char.maxHp} HP</span>
                              {char.maxShield > 0 && (
                                <span className="text-sky-300"> · Щит {char.maxShield}</span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Standalone Injured Titan quest progress */}
                        {char.id === 'injured_titan' && !isUnlocked && (() => {
                          const detainerDone = isDetainerKilledByTitan(uid);
                          const dmg = Math.min(6500, loadTitanDamage(uid));
                          const achDone = isInjuredTitanAchievementUnlocked(uid);
                          return (
                            <div className="pt-2.5 border-t border-slate-800/80 text-[11px] space-y-1">
                              <div className={achDone ? 'text-sky-300 font-semibold' : 'text-sky-300/90 font-semibold'}>
                                {achDone ? 'Достижение выполнено' : 'Квест «Injured Titan»'}
                              </div>
                              <div className="flex flex-wrap gap-x-3 font-mono-num text-slate-400">
                                <span>Detainer (UTCM): {detainerDone ? '1/1' : '0/1'}</span>
                                <span>Урон UTCM: {dmg}/6500</span>
                              </div>
                            </div>
                          );
                        })()}

                        {char.id === 'injured_tvman' && !isUnlocked && (() => {
                          const juggDone = isJuggernautKilledByTvman(uid);
                          const dmg = Math.min(6500, loadTvmanDamage(uid));
                          const achDone = isTvmanAchievementUnlocked(uid);
                          return (
                            <div className="pt-2.5 border-t border-slate-800/80 text-[11px] space-y-1">
                              <div className={achDone ? 'text-purple-300 font-semibold' : 'text-purple-300/90 font-semibold'}>
                                {achDone ? 'Достижение выполнено' : 'Квест «Injured TV Man»'}
                              </div>
                              <div className="flex flex-wrap gap-x-3 font-mono-num text-slate-400">
                                <span>Jugg (UTTVM): {juggDone ? '1/1' : '0/1'}</span>
                                <span>Урон UTTVM: {dmg}/6500</span>
                              </div>
                            </div>
                          );
                        })()}

                        {char.id === 'injured_speakerman' && !isUnlocked && (() => {
                          const isQuestDone = isInjuredSpeakermanAchievementUnlocked(uid);
                          const skipPrice = 15000;
                          const canSkipQuest = coins >= skipPrice;
                          const sciTitan = Math.min(2, loadScientistKilledByTitan(uid));
                          const sciTv = Math.min(5, loadScientistKilledByTvman(uid));
                          const gt4 = Math.min(5, loadGman4KilledAny(uid));
                          const spDmg = Math.min(10000, loadSpeakermanDamage(uid));
                          return (
                            <div className="pt-2.5 border-t border-slate-800/80 space-y-2">
                              {isQuestDone ? (
                                <div className="text-[11px] text-rose-300 font-semibold">
                                  Достижение «Overloaded Speaker» выполнено
                                </div>
                              ) : (
                                <div className="text-[11px] space-y-1.5">
                                  <div className="text-rose-300 font-semibold">
                                    Квест «Overloaded Speaker»
                                  </div>
                                  <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 font-mono-num text-slate-400">
                                    <span>Sci (UTCM): {sciTitan}/2</span>
                                    <span>Sci (UTTVM): {sciTv}/5</span>
                                    <span>G-T 4.0: {gt4}/5</span>
                                    <span>Урон: {spDmg}/10k</span>
                                  </div>
                                  {onSkipInjuredSpeakermanQuest && (
                                    <button
                                      type="button"
                                      onClick={onSkipInjuredSpeakermanQuest}
                                      disabled={!canSkipQuest}
                                      className={`w-full min-h-[40px] px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 ${
                                        canSkipQuest
                                          ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer font-bold'
                                          : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                                      }`}
                                    >
                                      <span>Пропустить квест</span>
                                      <span className="font-mono-num">({skipPrice})</span>
                                    </button>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })()}

                        {char.id === 'clockman' && !isUnlocked && (() => {
                          const mins = Math.floor(Math.min(CLOCKMAN_UNLOCK_PLAYTIME_SECONDS, playtimeSeconds) / 60);
                          const secs = Math.floor(Math.min(CLOCKMAN_UNLOCK_PLAYTIME_SECONDS, playtimeSeconds) % 60);
                          const pct = Math.min(100, (playtimeSeconds / CLOCKMAN_UNLOCK_PLAYTIME_SECONDS) * 100);
                          return (
                            <div className="pt-2.5 border-t border-slate-800/80 text-xs space-y-1.5">
                              <div className="flex items-center justify-between text-amber-300 font-medium">
                                <span>Время в игре: 1 час</span>
                                <span className="font-mono-num">
                                  {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')} / 60:00
                                </span>
                              </div>
                              <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                                <div className="h-full bg-amber-400" style={{ width: `${pct}%` }} />
                              </div>
                            </div>
                          );
                        })()}

                        {char.id === 'mafia' && !isUnlocked && (() => {
                          const hasExec = Boolean(unlockedChars['executioner']);
                          const sciAny = Math.min(2, loadScientistKilledAny(uid));
                          const skullAny = Math.min(5, loadSkullKilledAny(uid));
                          return (
                            <div className="pt-2.5 border-t border-slate-800/80 text-[11px] space-y-1">
                              <div className="text-lime-300 font-semibold">Квест «The Mafia»</div>
                              <div className="flex flex-wrap gap-x-3 font-mono-num text-slate-400">
                                <span>Executioner: {hasExec ? '1/1' : '0/1'}</span>
                                <span>Scientist: {sciAny}/2</span>
                                <span>Skull: {skullAny}/5</span>
                              </div>
                            </div>
                          );
                        })()}

                        {char.id === 'upgrade_scientist' && !isUnlocked && (() => {
                          const mafiaDone = isMafiaAchievementUnlocked(uid, Boolean(unlockedChars['executioner']));
                          const newAllianceDone = isNewAllianceQuestUnlocked(uid);
                          const canSkipNa = coins >= NEW_ALLIANCE_SKIP_COST;
                          const g4Tv = Math.min(3, loadNaGman4ByTvman(uid));
                          const g4Titan = Math.min(3, loadNaGman4ByTitan(uid));
                          const g4Speaker = Math.min(3, loadNaGman4BySpeakerman(uid));
                          const jugg = Math.min(2, loadNaJuggernautAny(uid));
                          const watch = Math.min(1, loadNaWatchmanAny(uid));
                          const det = Math.min(5, loadNaDetainerAny(uid));
                          const ufo = Math.min(1, loadNaAstroufoAny(uid));
                          return (
                            <div className="pt-2.5 border-t border-slate-800/80 text-[11px] space-y-1.5">
                              <div className="text-amber-300 font-semibold">Квест «New Allince» + «The Mafia»</div>
                              <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 font-mono-num text-slate-400">
                                <span>G-T4 (TV): {g4Tv}/3</span>
                                <span>G-T4 (Cam): {g4Titan}/3</span>
                                <span>G-T4 (Spk): {g4Speaker}/3</span>
                                <span>Jugg: {jugg}/2</span>
                                <span>WatchMan: {watch}/1</span>
                                <span>Deteiner: {det}/5</span>
                                <span>Astro UFO: {ufo}/1</span>
                                <span>Mafia: {mafiaDone ? 'Готово' : 'Нет'}</span>
                              </div>
                              {!newAllianceDone && onSkipNewAllianceQuest && (
                                <button
                                  type="button"
                                  onClick={onSkipNewAllianceQuest}
                                  disabled={!canSkipNa}
                                  className={`w-full min-h-[40px] px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 ${
                                    canSkipNa
                                      ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer font-bold'
                                      : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                                  }`}
                                >
                                  <span>Пропустить New Allince</span>
                                  <span className="font-mono-num">({NEW_ALLIANCE_SKIP_COST})</span>
                                </button>
                              )}
                            </div>
                          );
                        })()}

                        {char.id === 'gt5' && !isUnlocked && (() => {
                          const mafiaDone = isMafiaAchievementUnlocked(uid, Boolean(unlockedChars['executioner']));
                          const newAllianceDone = isNewAllianceQuestUnlocked(uid);
                          const gBossDone = isGBossQuestUnlocked(uid);
                          const canSkipGb = coins >= G_BOSS_SKIP_COST;
                          const gbG4 = Math.min(35, loadGbGman4Any(uid));
                          const gbSci = Math.min(15, loadGbSciByUsc(uid));
                          const gbSkull = Math.min(20, loadGbSkullByMafia(uid));
                          return (
                            <div className="pt-2.5 border-t border-slate-800/80 text-[11px] space-y-1.5">
                              <div className="text-amber-300 font-semibold">Квесты G-Boss + Mafia + Alliance</div>
                              <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 font-mono-num text-slate-400">
                                <span>G-T 4.0: {gbG4}/35</span>
                                <span>Sci: {gbSci}/15</span>
                                <span>Skull: {gbSkull}/20</span>
                                <span>Mafia: {mafiaDone ? 'Готово' : 'Нет'}</span>
                                <span>Alliance: {newAllianceDone ? 'Готово' : 'Нет'}</span>
                                <span>G-Boss: {gBossDone ? 'Готово' : 'Нет'}</span>
                              </div>
                              {!gBossDone && onSkipGBossQuest && (
                                <button
                                  type="button"
                                  onClick={onSkipGBossQuest}
                                  disabled={!canSkipGb}
                                  className={`w-full min-h-[40px] px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 ${
                                    canSkipGb
                                      ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer font-bold'
                                      : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                                  }`}
                                >
                                  <span>Пропустить G-Boss</span>
                                  <span className="font-mono-num">({G_BOSS_SKIP_COST})</span>
                                </button>
                              )}
                            </div>
                          );
                        })()}

                        {char.id === 'watchman_tvman' && !isUnlocked && (() => {
                          const ydJugg = Math.min(10, loadYdJuggByTvman(uid));
                          const ydDet = Math.min(10, loadYdDetainerAny(uid));
                          const ydLvl = Math.min(50, getMasteryLevelInfo(charMastery?.tvman || 0).level);
                          const hasInjTv = Boolean(unlockedChars['injured_tvman']);
                          const ydDmg = Math.min(20000, loadYdDamageAny(uid));
                          const ydSci = Math.min(75, loadYdSciByTvman(uid));
                          const yourDoomDone = isYourDoomQuestUnlocked(uid, unlockedChars, charMastery);
                          const canSkipYd = coins >= YOUR_DOOM_SKIP_COST;
                          return (
                            <div className="pt-2.5 border-t border-slate-800/80 text-[11px] space-y-1.5">
                              <div className="text-purple-300 font-semibold">Квест «Your Doom»</div>
                              <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 font-mono-num text-slate-400">
                                <span>Jugg (UTTVM): {ydJugg}/10</span>
                                <span>Deteiner: {ydDet}/10</span>
                                <span>UTTVM Ур: {ydLvl}/50</span>
                                <span>Injured TV: {hasInjTv ? '1/1' : '0/1'}</span>
                                <span>Урон: {ydDmg}/20k</span>
                                <span>Sci (UTTVM): {ydSci}/75</span>
                              </div>
                              {!yourDoomDone && onSkipYourDoomQuest && (
                                <button
                                  type="button"
                                  onClick={onSkipYourDoomQuest}
                                  disabled={!canSkipYd}
                                  className={`w-full min-h-[40px] px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 ${
                                    canSkipYd
                                      ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer font-bold'
                                      : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                                  }`}
                                >
                                  <span>Пропустить Your Doom</span>
                                  <span className="font-mono-num">({YOUR_DOOM_SKIP_COST})</span>
                                </button>
                              )}
                            </div>
                          );
                        })()}

                        {char.id === 'jeffrey' && !isUnlocked && (() => {
                          const ighDoom = Math.min(10, loadIghDoomCh2(uid));
                          const ighDuch = Math.min(50, loadIghDuchess(uid));
                          const ighJugg = Math.min(30, loadIghJuggernaut(uid));
                          const hasTv = Boolean(unlockedChars['tvman']);
                          const hasInjTv = Boolean(unlockedChars['injured_tvman']);
                          const hasWod = Boolean(unlockedChars['watchman_tvman']);
                          const ighDone = isIGodHereQuestUnlocked(uid, unlockedChars, charMastery);
                          const canSkipIgh = coins >= I_GOD_HERE_SKIP_COST;
                          return (
                            <div className="pt-2.5 border-t border-slate-800/80 text-[11px] space-y-1.5">
                              <div className="text-fuchsia-300 font-semibold">Квест «I GOD HERE»</div>
                              <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 font-mono-num text-slate-400">
                                <span>WOD (2-я фаза): {ighDoom}/10</span>
                                <span>Duchess: {ighDuch}/50</span>
                                <span>Juggernaut: {ighJugg}/30</span>
                                <span>UTTVM: {hasTv ? '1/1' : '0/1'}</span>
                                <span>Injured TV: {hasInjTv ? '1/1' : '0/1'}</span>
                                <span>Watch Man TV: {hasWod ? '1/1' : '0/1'}</span>
                              </div>
                              {!ighDone && onSkipIGodHereQuest && (
                                <button
                                  type="button"
                                  onClick={onSkipIGodHereQuest}
                                  disabled={!canSkipIgh}
                                  className={`w-full min-h-[40px] px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 ${
                                    canSkipIgh
                                      ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer font-bold'
                                      : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                                  }`}
                                >
                                  <span>Пропустить I GOD HERE</span>
                                  <span className="font-mono-num">({I_GOD_HERE_SKIP_COST})</span>
                                </button>
                              )}
                            </div>
                          );
                        })()}

                        {char.id === 'astro_speakerman' && !isUnlocked && (() => {
                          const hasInjSpk = Boolean(unlockedChars['injured_speakerman']);
                          const atDmg = Math.min(7500, loadAtSpeakermanDamage(uid));
                          const atJugg = Math.min(5, loadAtJuggByTvman(uid));
                          const atWod = Math.min(3, loadAtWatchmanAny(uid));
                          const atDone = isAstroTechQuestUnlocked(uid, unlockedChars);
                          const canSkipAt = coins >= ASTRO_TECH_SKIP_COST;
                          return (
                            <div className="pt-2.5 border-t border-slate-800/80 text-[11px] space-y-1.5">
                              <div className="text-red-300 font-semibold">Квест «Astro Technology»</div>
                              <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 font-mono-num text-slate-400">
                                <span>Injured Spk: {hasInjSpk ? '1/1' : '0/1'}</span>
                                <span>Урон Spk: {atDmg}/7500</span>
                                <span>Jugg (UTTVM): {atJugg}/5</span>
                                <span>WOD (босс): {atWod}/3</span>
                              </div>
                              {!atDone && onSkipAstroTechQuest && (
                                <button
                                  type="button"
                                  onClick={onSkipAstroTechQuest}
                                  disabled={!canSkipAt}
                                  className={`w-full min-h-[40px] px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 ${
                                    canSkipAt
                                      ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer font-bold'
                                      : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                                  }`}
                                >
                                  <span>Пропустить Astro Tech</span>
                                  <span className="font-mono-num">({ASTRO_TECH_SKIP_COST})</span>
                                </button>
                              )}
                            </div>
                          );
                        })()}

                        {char.id === 'speaker_carrier' && !isUnlocked && (() => {
                          const injSpkLvl = Math.min(500, getMasteryLevelInfo(charMastery?.injured_speakerman || 0).level);
                          const mcWod = Math.min(30, loadMcWatchmanByAstro(uid));
                          const execLvl = Math.min(100, getMasteryLevelInfo(charMastery?.executioner || 0).level);
                          const mcDone = isMainCharacterQuestUnlocked(uid, charMastery);
                          const canSkipMc = coins >= MAIN_CHARACTER_SKIP_COST;
                          return (
                            <div className="pt-2.5 border-t border-slate-800/80 text-[11px] space-y-1.5">
                              <div className="text-red-300 font-semibold">Квест «The main character»</div>
                              <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 font-mono-num text-slate-400">
                                <span>Inj.Spk Ур: {injSpkLvl}/500</span>
                                <span>WOD (Astro): {mcWod}/30</span>
                                <span className="col-span-2">Exec Ур: {execLvl}/100</span>
                              </div>
                              {!mcDone && onSkipMainCharacterQuest && (
                                <button
                                  type="button"
                                  onClick={onSkipMainCharacterQuest}
                                  disabled={!canSkipMc}
                                  className={`w-full min-h-[40px] px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 ${
                                    canSkipMc
                                      ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer font-bold'
                                      : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                                  }`}
                                >
                                  <span>Пропустить The main character</span>
                                  <span className="font-mono-num">({MAIN_CHARACTER_SKIP_COST})</span>
                                </button>
                              )}
                            </div>
                          );
                        })()}

                        {char.id === 'gt_x18' && !isUnlocked && (() => {
                          const frags = x18Fragments ?? loadX18Fragments(uid);
                          const hasFrags = frags >= 404;
                          return (
                            <div className="pt-2.5 border-t border-slate-800/80 text-[11px] space-y-1">
                              <div className="font-semibold text-emerald-300">Требования для покупки</div>
                              <div className="flex justify-between font-mono-num">
                                <span className="text-slate-400">Осколки X18</span>
                                <span className={hasFrags ? 'text-emerald-400 font-bold' : 'text-amber-300 font-bold'}>
                                  {Math.min(404, frags)}/404
                                </span>
                              </div>
                              <div className="flex justify-between font-mono-num">
                                <span className="text-slate-400">Монеты</span>
                                <span className={canAfford ? 'text-emerald-400 font-bold' : 'text-amber-300 font-bold'}>
                                  {Math.min(8000, coins)}/8000
                                </span>
                              </div>
                            </div>
                          );
                        })()}

                        {char.id === 'siren_titan' && !isUnlocked && (() => {
                          const hasGtx18 = Boolean(unlockedChars['gt_x18']);
                          const osUtv = Math.min(OVERSOUND_UTVM_TARGET, loadOsZombieUtv(uid));
                          const osUtsm = Math.min(OVERSOUND_UTSM_TARGET, loadOsZombieUtsm(uid));
                          const osDone = isOverSoundQuestUnlocked(uid, unlockedChars);
                          const frags = x18Fragments ?? loadX18Fragments(uid);
                          const cores = genesisCores ?? loadGenesisCores(uid);
                          return (
                            <div className="pt-2.5 border-t border-slate-800/80 text-[11px] space-y-1">
                              <div className={osDone ? 'text-emerald-300 font-semibold' : 'text-emerald-300/90 font-semibold'}>
                                {osDone ? 'Квест «OverSound» выполнен ✅' : 'Квест «OverSound»'}
                              </div>
                              <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 font-mono-num text-slate-400">
                                <span>G-T X18: {hasGtx18 ? '1/1' : '0/1'}</span>
                                <span>Z-UTVM: {osUtv}/{OVERSOUND_UTVM_TARGET}</span>
                                <span>Z-UTSM: {osUtsm}/{OVERSOUND_UTSM_TARGET}</span>
                                <span className={frags >= SIREN_TITAN_FRAGMENT_COST ? 'text-emerald-400 font-bold' : 'text-amber-300'}>
                                  X18: {Math.min(SIREN_TITAN_FRAGMENT_COST, frags)}/{SIREN_TITAN_FRAGMENT_COST}
                                </span>
                                <span className={cores >= SIREN_TITAN_CORE_COST ? 'text-emerald-400 font-bold col-span-2' : 'text-amber-300 col-span-2'}>
                                  Genesis Core: {Math.min(SIREN_TITAN_CORE_COST, cores)}/{SIREN_TITAN_CORE_COST}
                                </span>
                              </div>
                            </div>
                          );
                        })()}

                        {/* Primary Hero Action Row */}
                        {isUnlocked ? (
                          <div className="mt-auto flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                if (onSelectChar) {
                                  onSelectChar(char.id);
                                } else {
                                  onSelectCharAndPlay(char.id);
                                }
                              }}
                              style={isSelected ? { backgroundColor: char.accentHex } : undefined}
                              className={`flex-1 min-h-[44px] px-3 rounded-xl font-display text-xs uppercase tracking-wide whitespace-nowrap cursor-pointer font-bold transition-colors ${
                                isSelected
                                  ? 'text-slate-950'
                                  : 'bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200'
                              }`}
                            >
                              {isSelected ? '✓ Выбран' : 'Выбрать'}
                            </button>
                            <button
                              type="button"
                              onClick={() => onSelectCharAndPlay(char.id)}
                              className="min-h-[44px] px-4 rounded-xl bg-teal-400 hover:bg-teal-300 text-slate-950 font-display text-xs font-bold uppercase tracking-wide whitespace-nowrap cursor-pointer shrink-0 transition-colors"
                            >
                              В бой
                            </button>
                          </div>
                        ) : char.id === 'injured_titan' ? (() => {
                          const achDone = isInjuredTitanAchievementUnlocked(uid);
                          return (
                            <button
                              type="button"
                              onClick={() => {
                                if (achDone) onUnlockChar('injured_titan');
                              }}
                              disabled={!achDone || !canAfford}
                              className={`mt-auto w-full min-h-[44px] px-3 rounded-xl font-display text-xs uppercase tracking-wide flex items-center justify-center gap-1.5 ${
                                achDone && canAfford
                                  ? 'bg-sky-400 hover:bg-sky-300 text-slate-950 cursor-pointer font-bold'
                                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              <span>{achDone ? 'Купить' : 'За квест'}</span>
                              <span className="font-mono-num">({price})</span>
                            </button>
                          );
                        })() : char.id === 'injured_tvman' ? (() => {
                          const achDone = isTvmanAchievementUnlocked(uid);
                          return (
                            <button
                              type="button"
                              onClick={() => {
                                if (achDone) onUnlockChar('injured_tvman');
                              }}
                              disabled={!achDone || !canAfford}
                              className={`mt-auto w-full min-h-[44px] px-3 rounded-xl font-display text-xs uppercase tracking-wide flex items-center justify-center gap-1.5 ${
                                achDone && canAfford
                                  ? 'bg-purple-400 hover:bg-purple-300 text-slate-950 cursor-pointer font-bold'
                                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              <span>{achDone ? 'Купить' : 'За квест'}</span>
                              <span className="font-mono-num">({price})</span>
                            </button>
                          );
                        })() : char.id === 'injured_speakerman' ? (() => {
                          const achDone = isInjuredSpeakermanAchievementUnlocked(uid);
                          return (
                            <button
                              type="button"
                              onClick={() => {
                                if (achDone) onUnlockChar('injured_speakerman');
                              }}
                              disabled={!achDone || !canAfford}
                              className={`mt-auto w-full min-h-[44px] px-3 rounded-xl font-display text-xs uppercase tracking-wide flex items-center justify-center gap-1.5 ${
                                achDone && canAfford
                                  ? 'bg-rose-400 hover:bg-rose-300 text-slate-950 cursor-pointer font-bold'
                                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              <span>{achDone ? 'Купить' : 'За квест'}</span>
                              <span className="font-mono-num">({price})</span>
                            </button>
                          );
                        })() : char.id === 'mafia' ? (() => {
                          const mafiaDone = isMafiaAchievementUnlocked(uid, Boolean(unlockedChars['executioner']));
                          return (
                            <button
                              type="button"
                              onClick={() => {
                                if (mafiaDone) onUnlockChar('mafia');
                              }}
                              disabled={!mafiaDone}
                              className={`w-full min-h-[44px] px-3 rounded-xl font-display text-xs uppercase tracking-wide ${
                                mafiaDone
                                  ? 'bg-lime-400 hover:bg-lime-300 text-slate-950 cursor-pointer font-bold'
                                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              {mafiaDone ? 'Получить' : 'За квест'}
                            </button>
                          );
                        })() : char.id === 'upgrade_scientist' ? (() => {
                          const bothDone =
                            isNewAllianceQuestUnlocked(uid) &&
                            isMafiaAchievementUnlocked(uid, Boolean(unlockedChars['executioner']));
                          return (
                            <button
                              type="button"
                              onClick={() => {
                                if (bothDone) onUnlockChar('upgrade_scientist');
                              }}
                              disabled={!bothDone}
                              className={`w-full min-h-[44px] px-3 rounded-xl font-display text-xs uppercase tracking-wide ${
                                bothDone
                                  ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer font-bold'
                                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              {bothDone ? 'Получить' : 'За квесты'}
                            </button>
                          );
                        })() : char.id === 'gt5' ? (() => {
                          const eligible = isGt5EligibleForPurchase(uid, Boolean(unlockedChars['executioner']));
                          return (
                            <button
                              type="button"
                              onClick={() => {
                                if (eligible) onUnlockChar('gt5');
                              }}
                              disabled={!eligible || !canAfford}
                              className={`w-full min-h-[44px] px-3 rounded-xl font-display text-xs uppercase tracking-wide flex items-center justify-center gap-1.5 ${
                                eligible && canAfford
                                  ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer font-bold'
                                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              <span>{eligible ? 'Купить' : 'За квесты'}</span>
                              <span className="font-mono-num">({price})</span>
                            </button>
                          );
                        })() : char.id === 'watchman_tvman' ? (() => {
                          const yourDoomDone = isYourDoomQuestUnlocked(uid, unlockedChars, charMastery);
                          return (
                            <button
                              type="button"
                              onClick={() => {
                                if (yourDoomDone) onUnlockChar('watchman_tvman');
                              }}
                              disabled={!yourDoomDone || !canAfford}
                              className={`w-full min-h-[44px] px-3 rounded-xl font-display text-xs uppercase tracking-wide flex items-center justify-center gap-1.5 ${
                                yourDoomDone && canAfford
                                  ? 'bg-purple-400 hover:bg-purple-300 text-slate-950 cursor-pointer font-bold'
                                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              <span>{yourDoomDone ? 'Купить' : 'За квест'}</span>
                              <span className="font-mono-num">({price})</span>
                            </button>
                          );
                        })() : char.id === 'jeffrey' ? (() => {
                          const ighDone = isIGodHereQuestUnlocked(uid, unlockedChars, charMastery);
                          return (
                            <button
                              type="button"
                              onClick={() => {
                                if (ighDone) onUnlockChar('jeffrey');
                              }}
                              disabled={!ighDone || !canAfford}
                              className={`w-full min-h-[44px] px-3 rounded-xl font-display text-xs uppercase tracking-wide flex items-center justify-center gap-1.5 ${
                                ighDone && canAfford
                                  ? 'bg-fuchsia-400 hover:bg-fuchsia-300 text-slate-950 cursor-pointer font-bold'
                                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              <span>{ighDone ? 'Купить' : 'За квест'}</span>
                              <span className="font-mono-num">({price})</span>
                            </button>
                          );
                        })() : char.id === 'astro_speakerman' ? (() => {
                          const atDone = isAstroTechQuestUnlocked(uid, unlockedChars);
                          return (
                            <button
                              type="button"
                              onClick={() => {
                                if (atDone) onUnlockChar('astro_speakerman');
                              }}
                              disabled={!atDone || !canAfford}
                              className={`w-full min-h-[44px] px-3 rounded-xl font-display text-xs uppercase tracking-wide flex items-center justify-center gap-1.5 ${
                                atDone && canAfford
                                  ? 'bg-red-400 hover:bg-red-300 text-slate-950 cursor-pointer font-bold'
                                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              <span>{atDone ? 'Купить' : 'За квест'}</span>
                              <span className="font-mono-num">({price})</span>
                            </button>
                          );
                        })() : char.id === 'gt_x18' ? (() => {
                          const frags = x18Fragments ?? loadX18Fragments(uid);
                          const canBuyGtX18 = canAfford && frags >= 404;
                          return (
                            <button
                              type="button"
                              onClick={() => {
                                if (canBuyGtX18) onUnlockChar('gt_x18');
                              }}
                              disabled={!canBuyGtX18}
                              className={`w-full min-h-[44px] px-3 rounded-xl font-display text-xs uppercase tracking-wide flex items-center justify-center gap-1.5 ${
                                canBuyGtX18
                                  ? 'bg-emerald-400 hover:bg-emerald-300 text-slate-950 cursor-pointer font-bold'
                                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              <span>Купить</span>
                              <span className="font-mono-num">(8000 м. · 404 X18)</span>
                            </button>
                          );
                        })() : char.id === 'siren_titan' ? (() => {
                          const eligible = isSirenTitanEligibleForPurchase(uid, unlockedChars);
                          const frags = x18Fragments ?? loadX18Fragments(uid);
                          const cores = genesisCores ?? loadGenesisCores(uid);
                          const canBuySiren =
                            eligible &&
                            frags >= SIREN_TITAN_FRAGMENT_COST &&
                            cores >= SIREN_TITAN_CORE_COST;
                          return (
                            <button
                              type="button"
                              onClick={() => {
                                if (canBuySiren) onUnlockChar('siren_titan');
                              }}
                              disabled={!canBuySiren}
                              className={`w-full min-h-[44px] px-3 rounded-xl font-display text-xs uppercase tracking-wide flex items-center justify-center gap-1.5 ${
                                canBuySiren
                                  ? 'bg-emerald-400 hover:bg-emerald-300 text-slate-950 cursor-pointer font-bold'
                                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              <span>{eligible ? 'Купить' : 'Квест OverSound'}</span>
                              <span className="font-mono-num">(800 X18 · 1 Core)</span>
                            </button>
                          );
                        })() : char.id === 'speaker_carrier' ? (() => {
                          const mcDone = isMainCharacterQuestUnlocked(uid, charMastery);
                          return (
                            <button
                              type="button"
                              onClick={() => {
                                if (mcDone) onUnlockChar('speaker_carrier');
                              }}
                              disabled={!mcDone || !canAfford}
                              className={`w-full min-h-[44px] px-3 rounded-xl font-display text-xs uppercase tracking-wide flex items-center justify-center gap-1.5 ${
                                mcDone && canAfford
                                  ? 'bg-red-400 hover:bg-red-300 text-slate-950 cursor-pointer font-bold'
                                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              <span>{mcDone ? 'Купить' : 'За квест'}</span>
                              <span className="font-mono-num">({price})</span>
                            </button>
                          );
                        })() : (
                          <button
                            type="button"
                            onClick={() => onUnlockChar(char.id)}
                            disabled={!canAfford}
                            className={`w-full min-h-[44px] px-3 rounded-xl font-display text-xs uppercase tracking-wide flex items-center justify-center gap-1.5 ${
                              canAfford
                                ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer font-bold'
                                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            <span>Купить</span>
                            <span className="font-mono-num">({price} м.)</span>
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 2: BOSSES */}
            {activeTab === 'bosses' && (
              <div className="flex flex-col lg:flex-1 lg:min-h-0">
                <div className="flex items-center justify-between gap-2 mb-3 shrink-0">
                  <span className="text-xs text-slate-400 font-medium">
                    Выберите противника для боя
                  </span>
                  <span className="text-xs font-mono-num text-slate-400">
                    Всего {ENEMY_LIST.length}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 content-start lg:flex-1 lg:overflow-y-auto lg:pr-1">
                  {ENEMY_LIST.map((enemy) => {
                    const isSelected = selectedEnemy === enemy.id;
                    const reqCharId = enemy.requiresCharId;
                    const isLocked = Boolean(reqCharId && !unlockedChars[reqCharId]);
                    const reqCharName = reqCharId ? CHARACTERS[reqCharId]?.name ?? reqCharId : '';
                    return (
                      <div
                        key={enemy.id}
                        style={{ borderColor: isSelected && !isLocked ? enemy.accentHex : undefined }}
                        className={`p-3.5 bg-[#080e1a] border rounded-2xl flex flex-col justify-between gap-3 transition-colors ${
                          isLocked
                            ? 'border-amber-500/35 opacity-90'
                            : isSelected
                              ? 'bg-[#0f192d] ring-1 ring-white/15'
                              : 'border-slate-800/90 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <PreviewCanvas kind="enemy" id={enemy.id} active={isSelected && !isLocked} oldGt4Model={oldGt4Model} />
                          <div className="min-w-0 flex-1">
                            <div
                              className="font-display text-sm sm:text-base font-bold truncate"
                              style={{ color: enemy.accentHex }}
                            >
                              {enemy.name}
                            </div>
                            <div className="mt-1 text-xs font-mono-num text-slate-300">
                              <span className="text-rose-400 font-semibold">{enemy.maxHp} HP</span>
                              <span> · </span>
                              <span className="text-amber-300 font-semibold">+{enemy.coinReward} м.</span>
                            </div>
                            {isLocked && (
                              <div className="mt-1 text-[11px] font-semibold text-amber-300">
                                Требуется: {reqCharName}
                              </div>
                            )}
                          </div>
                        </div>

                        <p className="text-xs text-slate-400 leading-relaxed border-t border-slate-800/80 pt-2">
                          {enemy.description}
                        </p>

                        <button
                          type="button"
                          disabled={isLocked}
                          onClick={() => {
                            if (!isLocked) onSelectEnemy(enemy.id);
                          }}
                          style={isSelected && !isLocked ? { backgroundColor: enemy.accentHex } : undefined}
                          className={`w-full min-h-[44px] px-3 rounded-xl font-display text-xs uppercase tracking-wide whitespace-nowrap font-bold transition-colors ${
                            isLocked
                              ? 'bg-slate-900/90 border border-amber-500/40 text-amber-300/90 cursor-not-allowed'
                              : isSelected
                                ? 'text-slate-950 cursor-pointer'
                                : 'bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 cursor-pointer'
                          }`}
                        >
                          {isLocked ? `🔒 Нужен ${reqCharName}` : isSelected ? '✓ Выбран' : 'Выбрать босса'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 3: GAME MODES */}
            {activeTab === 'modes' && (
              <div className="flex flex-col lg:flex-1 lg:min-h-0 lg:overflow-y-auto lg:pr-1">
                <div className="mb-3 shrink-0">
                  <span className="text-xs text-slate-400 font-medium">
                    Сетевые матчи, полигон и волны выживания
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-4 bg-[#080e1a] border border-slate-800/90 rounded-2xl flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-display text-base font-bold text-cyan-300">
                          Онлайн Кооп
                        </h3>
                        <span className="text-xs font-mono-num text-slate-400">1–5 игроков</span>
                      </div>
                      <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                        Совместная битва против боссов или волны бесконечного режима с друзьями.
                      </p>
                    </div>
                    {onOpenCoop && (
                      <button
                        type="button"
                        onClick={onOpenCoop}
                        className="w-full min-h-[48px] px-4 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-display text-xs font-bold uppercase tracking-wide whitespace-nowrap cursor-pointer transition-colors"
                      >
                        Открыть кооп
                      </button>
                    )}
                  </div>

                  <div className="p-4 bg-[#080e1a] border border-slate-800/90 rounded-2xl flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-display text-base font-bold text-rose-300">
                          Онлайн ПвП
                        </h3>
                        <span className="text-xs font-mono-num text-slate-400">1 vs 1</span>
                      </div>
                      <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                        Дуэль двух титанов на арене: открытые комнаты и матчи с паролем.
                      </p>
                    </div>
                    {onOpenPvp && (
                      <button
                        type="button"
                        onClick={onOpenPvp}
                        className="w-full min-h-[48px] px-4 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-display text-xs font-bold uppercase tracking-wide whitespace-nowrap cursor-pointer transition-colors"
                      >
                        ПвП Арена
                      </button>
                    )}
                  </div>

                  <div className="p-4 bg-[#080e1a] border border-slate-800/90 rounded-2xl flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-display text-base font-bold text-emerald-300">
                          Sandbox Полигон
                        </h3>
                        <span className="text-xs font-mono-num text-slate-400">Тренировка</span>
                      </div>
                      <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                        Свободный тест титанов, спавн боссов, пауза времени и замер урона.
                      </p>
                    </div>
                    {onOpenSandbox && (
                      <button
                        type="button"
                        onClick={onOpenSandbox}
                        className="w-full min-h-[48px] px-4 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-display text-xs font-bold uppercase tracking-wide whitespace-nowrap cursor-pointer transition-colors"
                      >
                        Открыть Sandbox
                      </button>
                    )}
                  </div>

                  <div className="p-4 bg-[#080e1a] border border-amber-500/40 rounded-2xl flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-display text-base font-bold text-amber-300">
                          Бесконечный режим
                        </h3>
                        <span className="text-xs font-mono-num text-amber-300/80">31 волна</span>
                      </div>
                      <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                        Динамическая арена со зданиями, 31 волна врагов и нарастающие боссы.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onStartInfiniteMode(selectedChar)}
                      className="w-full min-h-[48px] px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display text-xs font-bold uppercase tracking-wide whitespace-nowrap cursor-pointer transition-colors"
                    >
                      Бесконечный бой
                    </button>
                  </div>

                  <div className="p-4 bg-[#080e1a] border border-slate-800/90 rounded-2xl flex flex-col justify-between gap-3 sm:col-span-2">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h3 className="font-display text-base font-bold text-indigo-300">
                          Команды Sandbox
                        </h3>
                        <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                          Справочник консольных команд для спавна боссов, скорости и бессмертия.
                        </p>
                      </div>
                      {onOpenSandboxCommands && (
                        <button
                          type="button"
                          onClick={onOpenSandboxCommands}
                          className="min-h-[48px] px-5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-display text-xs font-bold uppercase tracking-wide whitespace-nowrap cursor-pointer shrink-0 transition-colors"
                        >
                          Список команд
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: SKILLS & KEYBINDS */}
            {activeTab === 'skills' && (() => {
              const sirenSlotCount =
                currentHero.id === 'siren_titan' ? getSirenGenesisSlotCount(charXp) : 0;
              const displayedSkills =
                stanceTab === 'battle' && currentHero.id === 'titan'
                  ? TITAN_BATTLE_SKILLS
                  : stanceTab === 'battle' && currentHero.id === 'gt5'
                    ? GT5_BATTLE_SKILLS
                    : stanceTab === 'battle' && currentHero.id === 'gt_x18'
                      ? GT_X18_MECH_SKILLS
                      : currentHero.id === 'siren_titan'
                        ? [
                            ...currentHero.skills.slice(0, 5),
                            ...Array.from({ length: sirenSlotCount }, (_, idx) =>
                              buildSirenDynamicSlotSkill(5 + idx, idx, null)
                            ),
                          ]
                        : currentHero.skills;
              const isGtX18MechPreview = currentHero.id === 'gt_x18' && stanceTab === 'battle';

              return (
                <div className="flex flex-col lg:flex-1 lg:min-h-0 lg:overflow-y-auto lg:pr-1 space-y-3">
                  <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-800/80 flex-wrap">
                    <div className="flex items-center gap-2.5">
                      <PreviewCanvas
                        kind="char"
                        id={currentHero.id}
                        active={true}
                        gtX18MechMode={isGtX18MechPreview}
                      />
                      <div>
                        <h3 className="font-display text-sm sm:text-base font-bold" style={{ color: currentHero.accentHex }}>
                          {currentHero.name}
                          {isGtX18MechPreview ? ' (Меха)' : ''}
                        </h3>
                        <div className="text-xs font-mono-num text-slate-400">
                          {isGtX18MechPreview ? 925 : currentHero.maxHp} HP · Скорость {currentHero.speed}
                        </div>
                      </div>
                    </div>

                        <div className="flex items-center gap-2 flex-wrap">
                      {(currentHero.id === 'titan' || currentHero.id === 'gt5' || currentHero.id === 'gt_x18') && (
                        <div className="flex items-center p-1 bg-[#070b15] border border-slate-800 rounded-xl text-xs font-medium">
                          <button
                            type="button"
                            onClick={() => setStanceTab('normal')}
                            className={`min-h-[44px] sm:min-h-[36px] px-2.5 rounded-lg cursor-pointer whitespace-nowrap ${
                              stanceTab === 'normal' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            {currentHero.id === 'gt_x18' ? '1 форма' : 'Обычный'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setStanceTab('battle')}
                            className={`min-h-[44px] sm:min-h-[36px] px-2.5 rounded-lg cursor-pointer whitespace-nowrap ${
                              stanceTab === 'battle' ? 'bg-amber-400 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            {currentHero.id === 'gt_x18' ? 'Меха' : 'Боевой'}
                          </button>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          resetKeybinds();
                          setRebindingSlot(null);
                        }}
                        className="min-h-[40px] px-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold whitespace-nowrap cursor-pointer"
                      >
                        Сброс биндов
                      </button>
                    </div>
                  </div>

                  {rebindingSlot !== null && (
                    <div className="p-3 bg-amber-950/70 border border-amber-400 rounded-xl flex items-center justify-between gap-3">
                      <span className="text-xs text-amber-100 font-medium">
                        Слот {rebindingSlot + 1}: нажмите клавишу или кнопку мыши
                      </span>
                      <button
                        type="button"
                        data-cancel-rebind
                        onClick={() => setRebindingSlot(null)}
                        className="min-h-[36px] px-3 rounded-lg bg-slate-900 border border-amber-400 text-amber-200 text-xs font-semibold cursor-pointer"
                      >
                        Отмена
                      </button>
                    </div>
                  )}

                  <div className="space-y-2">
                    {displayedSkills.map((sk) => {
                      const englishName = getSkillEnglishName(sk.id, sk.name);
                      const damageVal = getSkillDamage(sk.id) || sk.damage;
                      const currentBind = getKeyHintForSlot(sk.slot, keybinds);
                      const isRebindingThis = rebindingSlot === sk.slot;

                      return (
                        <div
                          key={`${sk.id}-${sk.slot}`}
                          className={`p-3 bg-[#080e1a] border rounded-xl flex items-center justify-between gap-3 ${
                            isRebindingThis ? 'border-amber-400 bg-amber-950/20' : 'border-slate-800/90'
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="font-display text-sm font-bold text-white truncate">
                              {englishName}
                            </div>
                            <div className="mt-0.5 text-xs font-mono-num text-slate-400 flex flex-wrap items-center gap-x-2">
                              <span>Слот {sk.slot + 1}</span>
                              {damageVal && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="text-rose-300">Урон {damageVal}</span>
                                </>
                              )}
                              <span aria-hidden="true">·</span>
                              <span>
                                КД {sk.cooldown === 0 ? 'нет' : sk.cooldown === Infinity ? '1 раз' : `${sk.cooldown}с`}
                              </span>
                            </div>
                            {sk.name !== englishName && (
                              <div className="text-[11px] text-slate-400 truncate mt-0.5">
                                {sk.name}
                              </div>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => setRebindingSlot(isRebindingThis ? null : sk.slot)}
                            className={`min-h-[44px] min-w-[76px] px-3 rounded-xl font-mono-num text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                              isRebindingThis
                                ? 'bg-amber-400 text-slate-950'
                                : 'bg-slate-900 hover:bg-slate-800 border border-slate-700 text-cyan-300'
                            }`}
                          >
                            {isRebindingThis ? '...' : currentBind}
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  {/* Quick Keybind Matrix */}
                  <div className="pt-2 border-t border-slate-800/80">
                    <div className="text-xs text-slate-400 mb-2">
                      Быстрая настройка биндов (слоты 1–10)
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((s) => {
                        const isRebind = rebindingSlot === s;
                        const bindText = getKeyHintForSlot(s, keybinds);
                        return (
                          <button
                            key={s}
                            type="button"
                            onClick={() => setRebindingSlot(isRebind ? null : s)}
                            className={`min-h-[44px] px-2 py-1.5 rounded-xl border text-center font-mono-num text-xs cursor-pointer transition-colors ${
                              isRebind
                                ? 'bg-amber-400/20 border-amber-400 text-amber-200'
                                : 'bg-[#080e1a] border-slate-800 hover:border-slate-600 text-slate-200'
                            }`}
                          >
                            <div className="text-[10px] text-slate-500">Слот {s + 1}</div>
                            <div className="font-bold truncate">{isRebind ? '...' : bindText}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })()}
          </section>
          </div>
        </div>
      </main>

      {/* STICKY BOTTOM BATTLE DOCK (<= 68px on mobile: total sticky height <= 14.7% of 844px) */}
      <footer className="relative z-30 shrink-0 bg-[#0a1120] border-t border-slate-800/90 px-3 py-2.5 sm:px-6 sm:py-3">
        <div className="max-w-[1400px] mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-medium min-w-0">
            <span className="font-display font-bold truncate" style={{ color: currentHero.accentHex }}>
              {currentHero.name}
            </span>
            <span className="text-rose-400 font-display text-xs shrink-0">VS</span>
            <span className="font-display font-bold truncate" style={{ color: currentBoss.accentHex }}>
              {currentBoss.name}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onOpenSandbox && (
              <button
                type="button"
                onClick={onOpenSandbox}
                className="hidden sm:inline-flex min-h-[44px] px-4 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-emerald-300 font-display text-xs font-bold uppercase tracking-wide items-center whitespace-nowrap cursor-pointer transition-colors"
              >
                Sandbox
              </button>
            )}
            <button
              type="button"
              onClick={() => onStartInfiniteMode(selectedChar)}
              aria-label="Бесконечный режим"
              className="min-h-[44px] px-3 sm:px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display text-xs font-bold uppercase tracking-wide whitespace-nowrap cursor-pointer transition-colors"
            >
              <span className="sm:hidden">∞</span>
              <span className="hidden sm:inline">Бесконечный</span>
            </button>
            <button
              type="button"
              data-start="true"
              disabled={Boolean(currentBoss.requiresCharId && !unlockedChars[currentBoss.requiresCharId])}
              onClick={() => {
                if (currentBoss.requiresCharId && !unlockedChars[currentBoss.requiresCharId]) return;
                onStartBattle();
              }}
              className={`min-h-[44px] px-5 sm:px-7 rounded-xl font-display text-sm font-black uppercase tracking-wide whitespace-nowrap transition-colors shadow-lg ${
                currentBoss.requiresCharId && !unlockedChars[currentBoss.requiresCharId]
                  ? 'bg-slate-800 text-amber-300/80 border border-amber-500/40 cursor-not-allowed shadow-none'
                  : 'bg-teal-400 hover:bg-teal-300 text-slate-950 cursor-pointer shadow-teal-500/15'
              }`}
            >
              {currentBoss.requiresCharId && !unlockedChars[currentBoss.requiresCharId]
                ? `Нужен ${CHARACTERS[currentBoss.requiresCharId]?.name ?? currentBoss.requiresCharId}`
                : 'В бой'}
            </button>
          </div>
        </div>
      </footer>

      <MasteryModal
        isOpen={isMasteryModalOpen}
        selectedChar={selectedChar}
        charMastery={charMastery}
        unlockedChars={unlockedChars}
        onSelectChar={(charId) => {
          onSelectChar?.(charId);
        }}
        onClose={() => setIsMasteryModalOpen(false)}
      />
    </div>
  );
};
