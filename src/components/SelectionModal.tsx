import React, { useEffect, useRef, useState } from 'react';
import { drawLobbyDiorama, drawPreviewSprite } from '../canvas/renderSprites';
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
  isInjuredTitanAchievementUnlocked,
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
} from '../utils/userProfile';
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
  const [showDioramaMobile, setShowDioramaMobile] = useState(false);
  const [isMasteryModalOpen, setIsMasteryModalOpen] = useState(false);
  const [menuOptimized, setMenuOptimized] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < 768 || localStorage.getItem('titan_menu_optimized') === 'true';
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

  const unlockedCount = CHARACTER_LIST.filter((c) => unlockedChars[c.id]).length;

  const filteredHeroes = CHARACTER_LIST.filter((char) => {
    const isUnlocked = Boolean(unlockedChars[char.id]);
    if (heroFilter === 'unlocked') return isUnlocked;
    if (heroFilter === 'locked') return !isUnlocked;
    return true;
  });

  return (
    <div className="fixed inset-0 z-40 bg-slate-950/98 bg-tactical-grid flex flex-col p-2.5 sm:p-4 overflow-y-auto lg:overflow-hidden select-none">
      {/* Background Lighting */}
      <div className="pointer-events-none absolute -top-40 -left-40 w-80 h-80 bg-cyan-500/5 rounded-full" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 w-80 h-80 bg-amber-500/5 rounded-full" />

      {/* TOP HEADER: Title, Profile, Coins, Global Controls */}
      <header className="relative z-20 flex items-center justify-between gap-2 pb-2.5 border-b-2 border-slate-800 flex-wrap shrink-0">
        <div className="flex items-center gap-3">
          <h1 className="font-display text-xl sm:text-2xl font-black tracking-wider text-white">
            TITAN BATTLE
          </h1>

          {/* Coins Badge */}
          {typeof coins === 'number' && (
            <div
              className="flex items-center gap-1.5 px-3 py-1 bg-amber-950/70 border border-amber-500/60 clip-chamfer-sm text-amber-300 font-mono-num font-bold text-xs sm:text-sm"
              title="Баланс монет"
            >
              <span>{coins.toLocaleString()}</span>
              <span className="text-[11px] text-amber-400 font-sans">монет</span>
            </div>
          )}
        </div>

        {/* Right Header Navigation & Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
          {userProfile && (
            <div
              className="px-2.5 py-1 bg-slate-900 border border-slate-700 clip-chamfer-sm text-[11px] sm:text-xs font-display text-slate-300 flex items-center gap-1.5"
              title={userProfile.isTelegram ? `Telegram ID: ${userProfile.id}` : `ID: ${userProfile.id}`}
            >
              <span className="max-w-[120px] sm:max-w-[150px] truncate font-bold text-teal-300">
                {userProfile.displayName}
              </span>
            </div>
          )}

          {onOpenSettings && (
            <button
              type="button"
              onClick={onOpenSettings}
              className="arcade-btn px-2.5 py-1 bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-slate-500 text-slate-200 text-xs font-bold cursor-pointer shrink-0"
            >
              Настройки
            </button>
          )}

          <button
            type="button"
            onClick={onOpenAchievements}
            className="arcade-btn px-2.5 py-1 bg-purple-950/60 hover:bg-purple-900/80 border border-purple-500/60 text-purple-200 text-xs font-bold cursor-pointer shrink-0"
          >
            Квесты
          </button>

          {onOpenLeaderboards && (
            <button
              type="button"
              onClick={onOpenLeaderboards}
              className="arcade-btn px-2.5 py-1 bg-amber-950/60 hover:bg-amber-900/80 border border-amber-500/60 text-amber-200 text-xs font-bold cursor-pointer shrink-0"
            >
              Лидерборды
            </button>
          )}

          {onOpenInventory && (
            <button
              type="button"
              onClick={onOpenInventory}
              className="arcade-btn px-2.5 py-1 bg-red-950/60 hover:bg-red-900/80 border border-red-500/60 text-red-200 text-xs font-bold cursor-pointer shrink-0"
            >
              📦 Инвентарь
            </button>
          )}

          <button
            type="button"
            onClick={onToggleLandscape}
            className={`arcade-btn px-2.5 py-1 border text-xs font-bold cursor-pointer shrink-0 ${
              forceLandscape
                ? 'bg-cyan-500 border-cyan-400 text-slate-950 font-black'
                : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
            }`}
          >
            Горизонтально
          </button>

          <button
            type="button"
            onClick={() => {
              const next = !menuOptimized;
              setMenuOptimized(next);
              try {
                localStorage.setItem('titan_menu_optimized', String(next));
              } catch {}
            }}
            className={`arcade-btn px-2.5 py-1 border text-xs font-bold cursor-pointer shrink-0 ${
              menuOptimized
                ? 'bg-amber-500 border-amber-400 text-slate-950 font-black'
                : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
            }`}
            title="Оптимизация меню для телефонов (отключает анимацию диорамы)"
          >
            ⚡ Оптимизация {menuOptimized ? 'ВКЛ' : 'ВЫКЛ'}
          </button>

          {/* Secret tiny dot */}
          <button
            type="button"
            onClick={onOpenSecretCode}
            className="text-slate-800 hover:text-cyan-400 text-xs px-1 py-0.5 transition-colors cursor-pointer"
            title="Консоль"
          >
            •
          </button>
        </div>
      </header>

      {/* MAIN BODY: 2-COLUMN DASHBOARD ON DESKTOP, COMFORTABLE SINGLE SCROLL ON MOBILE */}
      <div className="relative z-10 flex flex-col lg:grid lg:grid-cols-12 gap-3 sm:gap-4 my-2 lg:flex-1 lg:min-h-0 lg:overflow-hidden items-stretch">
        {/* LEFT COLUMN: Diorama & Matchup */}
        <div className="lg:col-span-5 flex flex-col justify-between bg-slate-900/70 border border-slate-800 clip-chamfer p-3 relative lg:min-h-0">
          <div className="pointer-events-none absolute inset-0 bg-scanlines opacity-25" />

          {/* Diorama Header Bar */}
          <div className="relative z-10 flex items-center justify-between pb-1.5 mb-1.5 border-b border-slate-800">
            <span className="font-display text-xs font-bold text-slate-300 tracking-wider uppercase">
              ДИОРАМА
            </span>
            <button
              type="button"
              onClick={() => setShowDioramaMobile((prev) => !prev)}
              className="lg:hidden px-2.5 py-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-cyan-300 font-display text-[11px] font-bold uppercase cursor-pointer"
            >
              {showDioramaMobile ? 'Скрыть сцену' : 'Показать сцену'}
            </button>
          </div>

          {/* Animated Diorama Canvas (collapsible on mobile to keep Heroes roomy) */}
          <div
            className={`relative z-10 ${
              showDioramaMobile ? 'flex' : 'hidden'
            } lg:flex flex-1 min-h-[160px] sm:min-h-[200px] w-full rounded border border-slate-800 bg-slate-950 overflow-hidden items-center justify-center`}
          >
            {menuOptimized ? (
              <div className="flex flex-col items-center justify-center p-4 text-center text-slate-400 text-xs gap-2">
                <span className="text-amber-400 font-display font-bold">⚡ Меню оптимизировано</span>
                <span>Сцена диорамы отключена для экономии батареи и ресурсов.</span>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOptimized(false);
                    try { localStorage.setItem('titan_menu_optimized', 'false'); } catch {}
                  }}
                  className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold clip-chamfer-sm"
                >
                  Включить сцену
                </button>
              </div>
            ) : (
              <LobbyDioramaCanvas articulatedKnees={articulatedKnees} maxFps={maxFps} />
            )}
          </div>

          {/* Selected Matchup Display */}
          <div className="relative z-10 mt-2 p-2.5 bg-slate-950 border border-slate-800 clip-chamfer-sm">
            <div className="flex items-center justify-between gap-2">
              {/* Left: Selected Hero */}
              <div
                onClick={() => setActiveTab('heroes')}
                className="flex items-center gap-2 min-w-0 flex-1 cursor-pointer hover:opacity-85 transition-opacity"
              >
                <PreviewCanvas kind="char" id={currentHero.id} active={true} />
                <div className="min-w-0">
                  <div className="text-[10px] font-mono uppercase text-slate-400">
                    ВАШ ТИТАН
                  </div>
                  <div className="font-display text-xs sm:text-sm font-bold truncate" style={{ color: currentHero.accentHex }}>
                    {currentHero.name}
                  </div>
                  <div className="text-[11px] font-mono-num text-slate-300">
                    {currentHero.maxHp} HP {currentHero.maxShield > 0 && <span className="text-sky-300">· Щит: {currentHero.maxShield}</span>}
                  </div>
                </div>
              </div>

              {/* Center VS */}
              <div className="shrink-0 flex items-center justify-center px-2">
                <span className="px-2 py-0.5 bg-rose-600 text-white font-display text-xs font-bold -skew-x-12">
                  VS
                </span>
              </div>

              {/* Right: Selected Boss */}
              <div
                onClick={() => setActiveTab('bosses')}
                className="flex items-center gap-2 min-w-0 flex-1 justify-end text-right cursor-pointer hover:opacity-85 transition-opacity"
              >
                <div className="min-w-0">
                  <div className="text-[10px] font-mono uppercase text-slate-400">
                    ВЫБРАННЫЙ БОСС
                  </div>
                  <div className="font-display text-xs sm:text-sm font-bold truncate" style={{ color: currentBoss.accentHex }}>
                    {currentBoss.name}
                  </div>
                  <div className="text-[11px] font-mono-num text-slate-300">
                    {currentBoss.maxHp} HP · <span className="text-amber-300">+{currentBoss.coinReward} монет</span>
                  </div>
                </div>
                <PreviewCanvas kind="enemy" id={currentBoss.id} active={true} oldGt4Model={oldGt4Model} />
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Tabbed Content (Heroes / Bosses / Modes / Skills) */}
        <div className="lg:col-span-7 flex flex-col bg-slate-900/80 border border-slate-800 clip-chamfer p-3 sm:p-4 lg:h-full lg:min-h-0 lg:overflow-hidden relative">
          <div className="pointer-events-none absolute inset-0 bg-scanlines opacity-20" />

          {/* Navigation Tabs */}
          <div className="relative z-10 grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 mb-3 border-b border-slate-800 pb-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('heroes')}
              className={`arcade-btn clip-chamfer-sm min-h-[44px] px-3 py-2 text-xs sm:text-sm font-display font-bold tracking-wider uppercase cursor-pointer flex items-center justify-center sm:justify-start gap-1.5 transition-all ${
                activeTab === 'heroes'
                  ? 'bg-cyan-500 text-slate-950 font-black'
                  : 'bg-slate-950 border border-slate-800 text-slate-300 hover:border-slate-600'
              }`}
            >
              <span>ГЕРОИ</span>
              <span className="font-mono text-[10px] px-1 bg-slate-900/80 rounded text-slate-200">
                {unlockedCount}/{CHARACTER_LIST.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('bosses')}
              className={`arcade-btn clip-chamfer-sm min-h-[44px] px-3 py-2 text-xs sm:text-sm font-display font-bold tracking-wider uppercase cursor-pointer flex items-center justify-center sm:justify-start gap-1.5 transition-all ${
                activeTab === 'bosses'
                  ? 'bg-amber-500 text-slate-950 font-black'
                  : 'bg-slate-950 border border-slate-800 text-slate-300 hover:border-slate-600'
              }`}
            >
              <span>БОССЫ</span>
              <span className="font-mono text-[10px] px-1 bg-slate-900/80 rounded text-slate-200">
                {ENEMY_LIST.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('modes')}
              className={`arcade-btn clip-chamfer-sm min-h-[44px] px-3 py-2 text-xs sm:text-sm font-display font-bold tracking-wider uppercase cursor-pointer flex items-center justify-center sm:justify-start gap-1.5 transition-all ${
                activeTab === 'modes'
                  ? 'bg-rose-600 text-white font-black'
                  : 'bg-slate-950 border border-slate-800 text-slate-300 hover:border-slate-600'
              }`}
            >
              <span>РЕЖИМЫ</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('skills')}
              className={`arcade-btn clip-chamfer-sm min-h-[44px] px-3 py-2 text-xs sm:text-sm font-display font-bold tracking-wider uppercase cursor-pointer flex items-center justify-center sm:justify-start gap-1.5 transition-all ${
                activeTab === 'skills'
                  ? 'bg-purple-600 text-white font-black'
                  : 'bg-slate-950 border border-slate-800 text-slate-300 hover:border-slate-600'
              }`}
            >
              <span>СПОСОБНОСТИ</span>
              <span className="font-mono text-[10px] px-1 bg-slate-900/80 rounded text-slate-200">
                {currentHero.skills.length}
              </span>
            </button>
          </div>

          {/* TAB 1: HEROES */}
          {activeTab === 'heroes' && (
            <div className="relative z-10 flex flex-col lg:flex-1 lg:min-h-0 lg:overflow-hidden">
              {/* Filter */}
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="text-xs font-mono text-slate-400 uppercase">
                  СПИСОК ТИТАНОВ
                </span>
                <div className="flex items-center gap-1.5 text-xs font-mono">
                  <button
                    type="button"
                    onClick={() => setHeroFilter('all')}
                    className={`min-h-[36px] px-2.5 py-1 rounded cursor-pointer ${
                      heroFilter === 'all' ? 'bg-cyan-500 text-slate-950 font-bold' : 'bg-slate-950 text-slate-400'
                    }`}
                  >
                    Все ({CHARACTER_LIST.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeroFilter('unlocked')}
                    className={`min-h-[36px] px-2.5 py-1 rounded cursor-pointer ${
                      heroFilter === 'unlocked' ? 'bg-cyan-500 text-slate-950 font-bold' : 'bg-slate-950 text-slate-400'
                    }`}
                  >
                    Открытые ({unlockedCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeroFilter('locked')}
                    className={`min-h-[36px] px-2.5 py-1 rounded cursor-pointer ${
                      heroFilter === 'locked' ? 'bg-cyan-500 text-slate-950 font-bold' : 'bg-slate-950 text-slate-400'
                    }`}
                  >
                    Закрытые ({CHARACTER_LIST.length - unlockedCount})
                  </button>
                </div>
              </div>

              {/* Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left content-start lg:flex-1 lg:overflow-y-auto lg:pr-1">
                {filteredHeroes.map((char) => {
                  const isSelected = selectedChar === char.id;
                  const isUnlocked = Boolean(unlockedChars[char.id]);
                  const price = char.coinPrice ?? 0;
                  const canAfford = coins >= price;

                  return (
                    <div
                      key={char.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => {
                        if (isUnlocked) {
                          if (onSelectChar) {
                            onSelectChar(char.id);
                          } else {
                            onSelectCharAndPlay(char.id);
                          }
                        }
                      }}
                      onKeyDown={(e) => {
                        if ((e.key === 'Enter' || e.key === ' ') && isUnlocked) {
                          e.preventDefault();
                          if (onSelectChar) {
                            onSelectChar(char.id);
                          } else {
                            onSelectCharAndPlay(char.id);
                          }
                        }
                      }}
                      style={{
                        borderColor: isSelected ? char.accentHex : undefined,
                      }}
                      className={`arcade-card p-3.5 sm:p-3 bg-slate-950 border-2 flex flex-col justify-between gap-2.5 transition-all ${
                        isUnlocked ? 'cursor-pointer hover:border-slate-500' : 'opacity-90'
                      } ${
                        isSelected ? 'bg-slate-900 ring-2' : 'border-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <PreviewCanvas kind="char" id={char.id} active={isSelected} />
                        <div className="min-w-0 flex-1">
                          <div
                            className="font-display text-sm sm:text-base leading-snug truncate font-bold"
                            style={{ color: char.accentHex }}
                          >
                            {char.name}
                          </div>
                          <div className="mt-1 text-xs font-mono-num font-bold text-slate-300 flex items-center gap-2">
                            <span>{char.maxHp} HP</span>
                            {char.maxShield > 0 && (
                              <span className="text-sky-300">· Щит: {char.maxShield}</span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Sub-variant unlocks */}
                      {char.id === 'titan' &&
                        (Boolean(unlockedChars['injured_titan']) ||
                          isInjuredTitanAchievementUnlocked(userProfile?.id ?? 'guest')) &&
                        (() => {
                          const isInjuredTitanUnlocked = Boolean(unlockedChars['injured_titan']);
                          const injuredTitanPrice = 5500;
                          const canAffordInjuredTitan = coins >= injuredTitanPrice;
                          return (
                            <div className="pt-1 border-t border-slate-800">
                              {isInjuredTitanUnlocked ? (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onSelectCharAndPlay('injured_titan');
                                  }}
                                  className="arcade-btn w-full py-1 bg-sky-600 hover:bg-sky-500 text-white font-display text-xs uppercase cursor-pointer"
                                >
                                  ИГРАТЬ: Injured Titan Camera Man
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onUnlockChar('injured_titan');
                                  }}
                                  disabled={!canAffordInjuredTitan}
                                  className={`arcade-btn w-full py-1 font-display text-xs uppercase flex items-center justify-center gap-1 ${
                                    canAffordInjuredTitan
                                      ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer font-bold'
                                      : 'bg-slate-800 text-slate-400 cursor-not-allowed'
                                  }`}
                                >
                                  <span>КУПИТЬ: Injured Titan</span>
                                  <span className="font-mono-num">({injuredTitanPrice} монет)</span>
                                </button>
                              )}
                            </div>
                          );
                        })()}

                      {char.id === 'tvman' &&
                        (Boolean(unlockedChars['injured_tvman']) ||
                          isTvmanAchievementUnlocked(userProfile?.id ?? 'guest')) &&
                        (() => {
                          const isInjuredUnlocked = Boolean(unlockedChars['injured_tvman']);
                          const injuredPrice = 3500;
                          const canAffordInjured = coins >= injuredPrice;
                          return (
                            <div className="pt-1 border-t border-slate-800">
                              {isInjuredUnlocked ? (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onSelectCharAndPlay('injured_tvman');
                                  }}
                                  className="arcade-btn w-full py-1 bg-purple-600 hover:bg-purple-500 text-white font-display text-xs uppercase cursor-pointer"
                                >
                                  ИГРАТЬ: Injured TV Man
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onUnlockChar('injured_tvman');
                                  }}
                                  disabled={!canAffordInjured}
                                  className={`arcade-btn w-full py-1 font-display text-xs uppercase flex items-center justify-center gap-1 ${
                                    canAffordInjured
                                      ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer font-bold'
                                      : 'bg-slate-800 text-slate-400 cursor-not-allowed'
                                  }`}
                                >
                                  <span>КУПИТЬ: Injured TV Man</span>
                                  <span className="font-mono-num">({injuredPrice} монет)</span>
                                </button>
                              )}
                            </div>
                          );
                        })()}

                      {char.id === 'speakerman' &&
                        (() => {
                          const uid = userProfile?.id ?? 'guest';
                          const isOverloadedUnlocked = Boolean(unlockedChars['injured_speakerman']);
                          const isQuestDone = isInjuredSpeakermanAchievementUnlocked(uid);
                          const overloadedPrice = 17500;
                          const skipPrice = 15000;
                          const canAffordOverloaded = coins >= overloadedPrice;
                          const canSkipQuest = coins >= skipPrice;
                          const sciTitan = Math.min(2, loadScientistKilledByTitan(uid));
                          const sciTv = Math.min(5, loadScientistKilledByTvman(uid));
                          const gt4 = Math.min(5, loadGman4KilledAny(uid));
                          const spDmg = Math.min(10000, loadSpeakermanDamage(uid));
                          return (
                            <div className="pt-1 border-t border-slate-800">
                              {isOverloadedUnlocked ? (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onSelectCharAndPlay('injured_speakerman');
                                  }}
                                  className="arcade-btn w-full py-1 bg-rose-600 hover:bg-rose-500 text-white font-display text-xs uppercase cursor-pointer"
                                >
                                  ИГРАТЬ: Injured Overloaded Speaker
                                </button>
                              ) : isQuestDone ? (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onUnlockChar('injured_speakerman');
                                  }}
                                  disabled={!canAffordOverloaded}
                                  className={`arcade-btn w-full py-1 font-display text-xs uppercase flex items-center justify-center gap-1 ${
                                    canAffordOverloaded
                                      ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer font-bold'
                                      : 'bg-slate-800 text-slate-400 cursor-not-allowed'
                                  }`}
                                >
                                  <span>КУПИТЬ: Overloaded</span>
                                  <span className="font-mono-num">({overloadedPrice} монет)</span>
                                </button>
                              ) : (
                                <div
                                  onClick={(e) => e.stopPropagation()}
                                  className="bg-slate-900 border border-slate-800 p-1.5 text-[10px] space-y-1"
                                >
                                  <div className="flex items-center justify-between text-slate-300 font-bold">
                                    <span>Квест: Overloaded Speaker</span>
                                    <span className="font-mono-num text-amber-300">{overloadedPrice} монет</span>
                                  </div>
                                  <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 text-[9.5px] font-mono-num text-slate-400">
                                    <span>Sci (UTCM): {sciTitan}/2</span>
                                    <span>Sci (UTTVM): {sciTv}/5</span>
                                    <span>G-T 4.0: {gt4}/5</span>
                                    <span>Урон: {spDmg}/10k</span>
                                  </div>
                                  {onSkipInjuredSpeakermanQuest && (
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        onSkipInjuredSpeakermanQuest();
                                      }}
                                      disabled={!canSkipQuest}
                                      className={`arcade-btn w-full py-1 font-display text-[10px] uppercase flex items-center justify-center gap-1 ${
                                        canSkipQuest
                                          ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer font-bold'
                                          : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                                      }`}
                                    >
                                      <span>Скипнуть квест</span>
                                      <span className="font-mono-num">({skipPrice} монет)</span>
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
                          <div className="bg-slate-900 border border-slate-800 px-2 py-1 text-[10px]">
                            <div className="flex items-center justify-between text-amber-300 font-bold mb-0.5">
                              <span>Время в игре: 1 час</span>
                              <span className="font-mono-num">
                                {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')} / 60:00
                              </span>
                            </div>
                            <div className="h-1.5 w-full bg-slate-800 overflow-hidden">
                              <div className="h-full bg-amber-400" style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        );
                      })()}

                      {char.id === 'mafia' && !isUnlocked && (() => {
                        const uid = userProfile?.id ?? 'guest';
                        const hasExec = Boolean(unlockedChars['executioner']);
                        const sciAny = Math.min(2, loadScientistKilledAny(uid));
                        const skullAny = Math.min(5, loadSkullKilledAny(uid));
                        return (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="bg-slate-900 border border-slate-800 px-2 py-1 text-[10px] space-y-1"
                          >
                            <div className="text-lime-300 font-bold">
                              Квест «The Mafia»
                            </div>
                            <div className="text-[9.5px] font-mono-num text-slate-400 space-y-0.5">
                              <div>Executioner: {hasExec ? '1/1' : '0/1'}</div>
                              <div>Scientist: {sciAny}/2</div>
                              <div>Skull: {skullAny}/5</div>
                            </div>
                          </div>
                        );
                      })()}

                      {char.id === 'upgrade_scientist' && !isUnlocked && (() => {
                        const uid = userProfile?.id ?? 'guest';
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
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="bg-slate-900 border border-slate-800 px-2 py-1 text-[10px] space-y-1"
                          >
                            <div className="text-amber-300 font-bold">
                              Квест «New Allince» + «The Mafia»
                            </div>
                            <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 text-[9.5px] font-mono-num text-slate-400">
                              <span>G-T4 (TV): {g4Tv}/3</span>
                              <span>G-T4 (Cam): {g4Titan}/3</span>
                              <span>G-T4 (Spk): {g4Speaker}/3</span>
                              <span>Jugg: {jugg}/2</span>
                              <span>WatchMan: {watch}/1</span>
                              <span>Deteiner: {det}/5</span>
                              <span>Astro UFO: {ufo}/1</span>
                              <span>The Mafia: {mafiaDone ? 'Готово' : 'Закрыто'}</span>
                            </div>
                            {!newAllianceDone && onSkipNewAllianceQuest && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onSkipNewAllianceQuest();
                                }}
                                disabled={!canSkipNa}
                                className={`arcade-btn w-full py-1 font-display text-[10px] uppercase flex items-center justify-center gap-1 ${
                                  canSkipNa
                                    ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer font-bold'
                                    : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                                }`}
                              >
                                <span>Скипнуть New Allince</span>
                                <span className="font-mono-num">({NEW_ALLIANCE_SKIP_COST} монет)</span>
                              </button>
                            )}
                          </div>
                        );
                      })()}

                      {char.id === 'gt5' && !isUnlocked && (() => {
                        const uid = userProfile?.id ?? 'guest';
                        const mafiaDone = isMafiaAchievementUnlocked(uid, Boolean(unlockedChars['executioner']));
                        const newAllianceDone = isNewAllianceQuestUnlocked(uid);
                        const gBossDone = isGBossQuestUnlocked(uid);
                        const canSkipGb = coins >= G_BOSS_SKIP_COST;
                        const gbG4 = Math.min(35, loadGbGman4Any(uid));
                        const gbSci = Math.min(15, loadGbSciByUsc(uid));
                        const gbSkull = Math.min(20, loadGbSkullByMafia(uid));
                        return (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="bg-slate-900 border border-slate-800 px-2 py-1 text-[10px] space-y-1"
                          >
                            <div className="text-amber-300 font-bold">
                              Квесты: G-Boss + Mafia + New Allince
                            </div>
                            <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 text-[9.5px] font-mono-num text-slate-400">
                              <span>G-T 4.0: {gbG4}/35</span>
                              <span>Sci: {gbSci}/15</span>
                              <span>Skull: {gbSkull}/20</span>
                              <span>Mafia: {mafiaDone ? 'Готово' : 'Закрыто'}</span>
                              <span>Alliance: {newAllianceDone ? 'Готово' : 'Закрыто'}</span>
                              <span>G-Boss: {gBossDone ? 'Готово' : 'Закрыто'}</span>
                            </div>
                            {!gBossDone && onSkipGBossQuest && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onSkipGBossQuest();
                                }}
                                disabled={!canSkipGb}
                                className={`arcade-btn w-full py-1 font-display text-[10px] uppercase flex items-center justify-center gap-1 ${
                                  canSkipGb
                                    ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer font-bold'
                                    : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                                }`}
                              >
                                <span>Скипнуть G-Boss</span>
                                <span className="font-mono-num">({G_BOSS_SKIP_COST} монет)</span>
                              </button>
                            )}
                          </div>
                        );
                      })()}

                      {char.id === 'watchman_tvman' && !isUnlocked && (() => {
                        const uid = userProfile?.id ?? 'guest';
                        const ydJugg = Math.min(10, loadYdJuggByTvman(uid));
                        const ydDet = Math.min(10, loadYdDetainerAny(uid));
                        const ydLvl = Math.min(50, getMasteryLevelInfo(charMastery?.tvman || 0).level);
                        const hasInjTv = Boolean(unlockedChars['injured_tvman']);
                        const ydDmg = Math.min(20000, loadYdDamageAny(uid));
                        const ydSci = Math.min(75, loadYdSciByTvman(uid));
                        const yourDoomDone = isYourDoomQuestUnlocked(uid, unlockedChars, charMastery);
                        const canSkipYd = coins >= YOUR_DOOM_SKIP_COST;
                        return (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="bg-slate-900 border border-slate-800 px-2 py-1 text-[10px] space-y-1"
                          >
                            <div className="text-purple-300 font-bold">
                              Квест «Your Doom»
                            </div>
                            <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 text-[9.5px] font-mono-num text-slate-400">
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
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onSkipYourDoomQuest();
                                }}
                                disabled={!canSkipYd}
                                className={`arcade-btn w-full py-1 font-display text-[10px] uppercase flex items-center justify-center gap-1 ${
                                  canSkipYd
                                    ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer font-bold'
                                    : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                                }`}
                              >
                                <span>Скипнуть Your Doom</span>
                                <span className="font-mono-num">({YOUR_DOOM_SKIP_COST} монет)</span>
                              </button>
                            )}
                          </div>
                        );
                      })()}

                      {char.id === 'jeffrey' && !isUnlocked && (() => {
                        const uid = userProfile?.id ?? 'guest';
                        const ighDoom = Math.min(10, loadIghDoomCh2(uid));
                        const ighDuch = Math.min(50, loadIghDuchess(uid));
                        const ighJugg = Math.min(30, loadIghJuggernaut(uid));
                        const hasTv = Boolean(unlockedChars['tvman']);
                        const hasInjTv = Boolean(unlockedChars['injured_tvman']);
                        const hasWod = Boolean(unlockedChars['watchman_tvman']);
                        const ighDone = isIGodHereQuestUnlocked(uid, unlockedChars, charMastery);
                        const canSkipIgh = coins >= I_GOD_HERE_SKIP_COST;
                        return (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="bg-slate-900 border border-slate-800 px-2 py-1 text-[10px] space-y-1"
                          >
                            <div className="text-fuchsia-300 font-bold">
                              Квест «I GOD HERE»
                            </div>
                            <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 text-[9.5px] font-mono-num text-slate-400">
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
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onSkipIGodHereQuest();
                                }}
                                disabled={!canSkipIgh}
                                className={`arcade-btn w-full py-1 font-display text-[10px] uppercase flex items-center justify-center gap-1 ${
                                  canSkipIgh
                                    ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer font-bold'
                                    : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                                }`}
                              >
                                <span>Скипнуть I GOD HERE</span>
                                <span className="font-mono-num">({I_GOD_HERE_SKIP_COST} монет)</span>
                              </button>
                            )}
                          </div>
                        );
                      })()}

                      {char.id === 'astro_speakerman' && !isUnlocked && (() => {
                        const uid = userProfile?.id ?? 'guest';
                        const hasInjSpk = Boolean(unlockedChars['injured_speakerman']);
                        const atDmg = Math.min(7500, loadAtSpeakermanDamage(uid));
                        const atJugg = Math.min(5, loadAtJuggByTvman(uid));
                        const atWod = Math.min(3, loadAtWatchmanAny(uid));
                        const atDone = isAstroTechQuestUnlocked(uid, unlockedChars);
                        const canSkipAt = coins >= ASTRO_TECH_SKIP_COST;
                        return (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="bg-slate-900 border border-slate-800 px-2 py-1 text-[10px] space-y-1"
                          >
                            <div className="text-red-300 font-bold">
                              Квест «Astro Technology»
                            </div>
                            <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 text-[9.5px] font-mono-num text-slate-400">
                              <span>Injured Spk: {hasInjSpk ? '1/1' : '0/1'}</span>
                              <span>Урон Spk: {atDmg}/7500</span>
                              <span>Jugg (UTTVM): {atJugg}/5</span>
                              <span>WOD (босс): {atWod}/3</span>
                            </div>
                            {!atDone && onSkipAstroTechQuest && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onSkipAstroTechQuest();
                                }}
                                disabled={!canSkipAt}
                                className={`arcade-btn w-full py-1 font-display text-[10px] uppercase flex items-center justify-center gap-1 ${
                                  canSkipAt
                                    ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer font-bold'
                                    : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                                }`}
                              >
                                <span>Скипнуть Astro Tech</span>
                                <span className="font-mono-num">({ASTRO_TECH_SKIP_COST} монет)</span>
                              </button>
                            )}
                          </div>
                        );
                      })()}

                      {char.id === 'jeffrey' && !isUnlocked && (() => {
                        const uid = userProfile?.id ?? 'guest';
                        const ighDoom = Math.min(10, loadIghDoomCh2(uid));
                        const ighDuch = Math.min(50, loadIghDuchess(uid));
                        const ighJugg = Math.min(30, loadIghJuggernaut(uid));
                        const hasTv = Boolean(unlockedChars['tvman']);
                        const hasInjTv = Boolean(unlockedChars['injured_tvman']);
                        const hasWod = Boolean(unlockedChars['watchman_tvman']);
                        const ighDone = isIGodHereQuestUnlocked(uid, unlockedChars, charMastery);
                        const canSkipIgh = coins >= I_GOD_HERE_SKIP_COST;
                        return (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="bg-slate-900 border border-slate-800 px-2 py-1 text-[10px] space-y-1"
                          >
                            <div className="text-fuchsia-300 font-bold">
                              Квест «I GOD HERE»
                            </div>
                            <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 text-[9.5px] font-mono-num text-slate-400">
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
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onSkipIGodHereQuest();
                                }}
                                disabled={!canSkipIgh}
                                className={`arcade-btn w-full py-1 font-display text-[10px] uppercase flex items-center justify-center gap-1 ${
                                  canSkipIgh
                                    ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer font-bold'
                                    : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                                }`}
                              >
                                <span>Скипнуть I GOD HERE</span>
                                <span className="font-mono-num">({I_GOD_HERE_SKIP_COST} монет)</span>
                              </button>
                            )}
                          </div>
                        );
                      })()}

                      {char.id === 'astro_speakerman' && !isUnlocked && (() => {
                        const uid = userProfile?.id ?? 'guest';
                        const hasInjSpk = Boolean(unlockedChars['injured_speakerman']);
                        const atDmg = Math.min(7500, loadAtSpeakermanDamage(uid));
                        const atJugg = Math.min(5, loadAtJuggByTvman(uid));
                        const atWod = Math.min(3, loadAtWatchmanAny(uid));
                        const atDone = isAstroTechQuestUnlocked(uid, unlockedChars);
                        const canSkipAt = coins >= ASTRO_TECH_SKIP_COST;
                        return (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="bg-slate-900 border border-slate-800 px-2 py-1 text-[10px] space-y-1"
                          >
                            <div className="text-red-300 font-bold">
                              Квест «Astro Technology»
                            </div>
                            <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 text-[9.5px] font-mono-num text-slate-400">
                              <span>Injured Spk: {hasInjSpk ? '1/1' : '0/1'}</span>
                              <span>Урон Spk: {atDmg}/7500</span>
                              <span>Jugg (UTTVM): {atJugg}/5</span>
                              <span>WOD (босс): {atWod}/3</span>
                            </div>
                            {!atDone && onSkipAstroTechQuest && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onSkipAstroTechQuest();
                                }}
                                disabled={!canSkipAt}
                                className={`arcade-btn w-full py-1 font-display text-[10px] uppercase flex items-center justify-center gap-1 ${
                                  canSkipAt
                                    ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer font-bold'
                                    : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                                }`}
                              >
                                <span>Скипнуть Astro Tech</span>
                                <span className="font-mono-num">({ASTRO_TECH_SKIP_COST} монет)</span>
                              </button>
                            )}
                          </div>
                        );
                      })()}

                      {char.id === 'gt_x18' && !isUnlocked && (() => {
                        const uid = userProfile?.id ?? 'guest';
                        const frags = x18Fragments ?? loadX18Fragments(uid);
                        const hasFrags = frags >= 404;
                        return (
                          <div className="bg-slate-900/90 border border-emerald-500/50 clip-chamfer-sm p-2 text-[10px] space-y-1">
                            <div className="font-display font-bold text-emerald-300 uppercase">
                              ТРЕБОВАНИЯ ДЛЯ ПОКУПКИ
                            </div>
                            <div className="flex justify-between font-mono-num">
                              <span className="text-slate-300">Осколки X18 (с Zombie UTSM)</span>
                              <span className={hasFrags ? 'text-emerald-400 font-bold' : 'text-amber-300 font-bold'}>
                                {Math.min(404, frags)}/404 💎
                              </span>
                            </div>
                            <div className="flex justify-between font-mono-num">
                              <span className="text-slate-300">Монеты</span>
                              <span className={canAfford ? 'text-emerald-400 font-bold' : 'text-amber-300 font-bold'}>
                                {Math.min(8000, coins)}/8000 🪙
                              </span>
                            </div>
                          </div>
                        );
                      })()}

                      {/* Main Action Button */}
                      {isUnlocked ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (onSelectChar) {
                                onSelectChar(char.id);
                              } else {
                                onSelectCharAndPlay(char.id);
                              }
                            }}
                            style={isSelected ? { backgroundColor: char.accentHex } : undefined}
                            className={`arcade-btn flex-1 min-h-[44px] py-2 font-display text-xs tracking-wider uppercase cursor-pointer font-bold ${
                              isSelected
                                ? 'text-slate-950'
                                : 'bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200'
                            }`}
                          >
                            {isSelected ? '✓ ВЫБРАН' : 'ВЫБРАТЬ'}
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectCharAndPlay(char.id);
                            }}
                            style={{ borderColor: char.accentHex }}
                            className="arcade-btn min-h-[44px] px-3.5 py-2 bg-teal-500 hover:bg-teal-400 border text-slate-950 font-display text-xs font-black tracking-wider uppercase cursor-pointer shrink-0"
                          >
                            ▶ В БОЙ
                          </button>
                        </div>
                      ) : char.id === 'mafia' ? (
                        (() => {
                          const uid = userProfile?.id ?? 'guest';
                          const mafiaDone = isMafiaAchievementUnlocked(uid, Boolean(unlockedChars['executioner']));
                          return (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (mafiaDone) onUnlockChar('mafia');
                              }}
                              disabled={!mafiaDone}
                              className={`arcade-btn w-full py-1.5 font-display text-xs tracking-wider uppercase flex items-center justify-center gap-1.5 ${
                                mafiaDone
                                  ? 'bg-lime-400 hover:bg-lime-300 text-slate-950 cursor-pointer font-bold'
                                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              {mafiaDone ? 'ПОЛУЧИТЬ' : 'ЗА КВЕСТ'}
                            </button>
                          );
                        })()
                      ) : char.id === 'upgrade_scientist' ? (
                        (() => {
                          const uid = userProfile?.id ?? 'guest';
                          const bothDone =
                            isNewAllianceQuestUnlocked(uid) &&
                            isMafiaAchievementUnlocked(uid, Boolean(unlockedChars['executioner']));
                          return (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (bothDone) onUnlockChar('upgrade_scientist');
                              }}
                              disabled={!bothDone}
                              className={`arcade-btn w-full py-1.5 font-display text-xs tracking-wider uppercase flex items-center justify-center gap-1.5 ${
                                bothDone
                                  ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer font-bold'
                                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              {bothDone ? 'ПОЛУЧИТЬ' : 'ЗА КВЕСТЫ'}
                            </button>
                          );
                        })()
                      ) : char.id === 'gt5' ? (
                        (() => {
                          const uid = userProfile?.id ?? 'guest';
                          const eligible = isGt5EligibleForPurchase(uid, Boolean(unlockedChars['executioner']));
                          return (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (eligible) onUnlockChar('gt5');
                              }}
                              disabled={!eligible || !canAfford}
                              className={`arcade-btn w-full py-1.5 font-display text-xs tracking-wider uppercase flex items-center justify-center gap-1.5 ${
                                eligible && canAfford
                                  ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer font-bold'
                                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              <span>{eligible ? 'КУПИТЬ' : 'ЗА КВЕСТЫ'}</span>
                              <span className="font-mono-num font-bold">({price} монет)</span>
                            </button>
                          );
                        })()
                      ) : char.id === 'watchman_tvman' ? (
                        (() => {
                          const uid = userProfile?.id ?? 'guest';
                          const yourDoomDone = isYourDoomQuestUnlocked(uid, unlockedChars, charMastery);
                          return (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (yourDoomDone) onUnlockChar('watchman_tvman');
                              }}
                              disabled={!yourDoomDone || !canAfford}
                              className={`arcade-btn w-full py-1.5 font-display text-xs tracking-wider uppercase flex items-center justify-center gap-1.5 ${
                                yourDoomDone && canAfford
                                  ? 'bg-purple-500 hover:bg-purple-400 text-slate-950 cursor-pointer font-bold'
                                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              <span>{yourDoomDone ? 'КУПИТЬ' : 'ЗА КВЕСТ'}</span>
                              <span className="font-mono-num font-bold">({price} монет)</span>
                            </button>
                          );
                        })()
                      ) : char.id === 'jeffrey' ? (
                        (() => {
                          const uid = userProfile?.id ?? 'guest';
                          const ighDone = isIGodHereQuestUnlocked(uid, unlockedChars, charMastery);
                          return (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (ighDone) onUnlockChar('jeffrey');
                              }}
                              disabled={!ighDone || !canAfford}
                              className={`arcade-btn w-full py-1.5 font-display text-xs tracking-wider uppercase flex items-center justify-center gap-1.5 ${
                                ighDone && canAfford
                                  ? 'bg-fuchsia-500 hover:bg-fuchsia-400 text-slate-950 cursor-pointer font-bold'
                                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              <span>{ighDone ? 'КУПИТЬ' : 'ЗА КВЕСТ'}</span>
                              <span className="font-mono-num font-bold">({price} монет)</span>
                            </button>
                          );
                        })()
                      ) : char.id === 'astro_speakerman' ? (
                        (() => {
                          const uid = userProfile?.id ?? 'guest';
                          const atDone = isAstroTechQuestUnlocked(uid, unlockedChars);
                          return (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (atDone) onUnlockChar('astro_speakerman');
                              }}
                              disabled={!atDone || !canAfford}
                              className={`arcade-btn w-full py-1.5 font-display text-xs tracking-wider uppercase flex items-center justify-center gap-1.5 ${
                                atDone && canAfford
                                  ? 'bg-red-500 hover:bg-red-400 text-slate-950 cursor-pointer font-bold'
                                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              <span>{atDone ? 'КУПИТЬ' : 'ЗА КВЕСТ'}</span>
                              <span className="font-mono-num font-bold">({price} монет)</span>
                            </button>
                          );
                        })()
                      ) : char.id === 'gt_x18' ? (
                        (() => {
                          const uid = userProfile?.id ?? 'guest';
                          const frags = x18Fragments ?? loadX18Fragments(uid);
                          const hasEnoughFrags = frags >= 404;
                          const canBuyGtX18 = canAfford && hasEnoughFrags;
                          return (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (canBuyGtX18) onUnlockChar('gt_x18');
                              }}
                              disabled={!canBuyGtX18}
                              className={`arcade-btn w-full py-1.5 font-display text-xs tracking-wider uppercase flex items-center justify-center gap-1.5 ${
                                canBuyGtX18
                                  ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 cursor-pointer font-bold'
                                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              <span>КУПИТЬ</span>
                              <span className="font-mono-num font-bold">(8000 🪙 · 404 X18)</span>
                            </button>
                          );
                        })()
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onUnlockChar(char.id);
                          }}
                          disabled={!canAfford}
                          className={`arcade-btn w-full py-1.5 font-display text-xs tracking-wider uppercase flex items-center justify-center gap-1.5 ${
                            canAfford
                              ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer font-bold'
                              : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                          }`}
                        >
                          <span>КУПИТЬ</span>
                          <span className="font-mono-num font-bold">({price} монет)</span>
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
            <div className="relative z-10 flex flex-col lg:flex-1 lg:min-h-0 lg:overflow-hidden">
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-xs font-mono text-slate-400 uppercase">
                  СПИСОК БОССОВ
                </span>
                <span className="text-xs font-mono text-slate-400">
                  Всего: {ENEMY_LIST.length}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left content-start lg:flex-1 lg:overflow-y-auto lg:pr-1">
                {ENEMY_LIST.map((enemy) => {
                  const isSelected = selectedEnemy === enemy.id;

                  return (
                    <div
                      key={enemy.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => onSelectEnemy(enemy.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectEnemy(enemy.id);
                        }
                      }}
                      style={{
                        borderColor: isSelected ? enemy.accentHex : undefined,
                      }}
                      className={`arcade-card cursor-pointer p-3.5 sm:p-3 bg-slate-950 border-2 flex flex-col justify-between gap-2.5 transition-all ${
                        isSelected ? 'bg-slate-900 ring-2' : 'border-slate-800 hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <PreviewCanvas kind="enemy" id={enemy.id} active={isSelected} oldGt4Model={oldGt4Model} />
                        <div className="min-w-0 flex-1">
                          <div
                            className="font-display text-sm leading-tight truncate font-bold"
                            style={{ color: enemy.accentHex }}
                          >
                            {enemy.name}
                          </div>
                          <div className="mt-1 text-xs font-mono-num font-bold text-slate-300 flex items-center justify-between">
                            <span className="text-rose-400">{enemy.maxHp} HP</span>
                            <span className="text-amber-300">+{enemy.coinReward} монет</span>
                          </div>
                        </div>
                      </div>

                      <p className="text-[10px] text-slate-400 line-clamp-2 leading-relaxed border-t border-slate-800 pt-1">
                        {enemy.description}
                      </p>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectEnemy(enemy.id);
                        }}
                        className={`arcade-btn w-full min-h-[44px] py-2 font-display text-xs tracking-wider uppercase cursor-pointer ${
                          isSelected
                            ? 'bg-amber-400 text-slate-950 font-bold'
                            : 'bg-slate-900 border border-slate-800 text-slate-300 hover:text-white'
                        }`}
                      >
                        {isSelected ? '✓ ВЫБРАН' : 'ВЫБРАТЬ'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: GAME MODES */}
          {activeTab === 'modes' && (
            <div className="relative z-10 flex flex-col lg:flex-1 lg:min-h-0 lg:overflow-y-auto lg:pr-1">
              <div className="mb-2">
                <span className="text-xs font-mono text-slate-400 uppercase font-bold tracking-wider">
                  РЕЖИМЫ ИГРЫ
                </span>
              </div>

               <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* 1. Online Co-op */}
                <div className="p-3.5 bg-slate-950 border border-slate-800 clip-chamfer flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-display text-sm font-bold text-cyan-300 uppercase tracking-wide">
                        ОНЛАЙН КООП
                      </h3>
                      <span className="text-[10px] text-slate-400 font-mono">
                        1–5 ИГРОКОВ
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                      Совместная битва против боссов или волны Бесконечного режима с друзьями.
                    </p>
                  </div>
                  {onOpenCoop && (
                    <button
                      type="button"
                      onClick={onOpenCoop}
                      className="arcade-btn clip-chamfer-sm mt-3 w-full min-h-[48px] py-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-display text-xs font-bold uppercase tracking-wider cursor-pointer flex items-center justify-center"
                    >
                      ВОЙТИ В КООП
                    </button>
                  )}
                </div>

                {/* 2. Online PvP */}
                <div className="p-3.5 bg-slate-950 border border-slate-800 clip-chamfer flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-display text-sm font-bold text-rose-300 uppercase tracking-wide">
                        ОНЛАЙН ПВП
                      </h3>
                      <span className="text-[10px] text-slate-400 font-mono">
                        1 VS 1
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                      Дуэль двух игроков на арене. Закрытые комнаты с паролем или открытые матчи с друзьями.
                    </p>
                  </div>
                  {onOpenPvp && (
                    <button
                      type="button"
                      onClick={onOpenPvp}
                      className="arcade-btn clip-chamfer-sm mt-3 w-full min-h-[48px] py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-display text-xs font-bold uppercase tracking-wider cursor-pointer flex items-center justify-center"
                    >
                      ПВП АРЕНА
                    </button>
                  )}
                </div>

                {/* 3. Sandbox Mode */}
                <div className="p-3.5 bg-slate-950 border border-slate-800 clip-chamfer flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-display text-sm font-bold text-emerald-300 uppercase tracking-wide">
                        SANDBOX
                      </h3>
                      <span className="text-[10px] text-slate-400 font-mono">
                        ПОЛИГОН
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                      Свободный тест титанов. Спавн боссов и манекенов, остановка времени и проверка урона.
                    </p>
                  </div>
                  {onOpenSandbox && (
                    <button
                      type="button"
                      onClick={onOpenSandbox}
                      className="arcade-btn clip-chamfer-sm mt-3 w-full min-h-[48px] py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-display text-xs font-bold uppercase tracking-wider cursor-pointer flex items-center justify-center"
                    >
                      SANDBOX
                    </button>
                  )}
                </div>

                {/* 4. Infinite Mode right next to Sandbox */}
                <div className="p-3.5 bg-slate-950 border border-amber-500/60 clip-chamfer flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-display text-sm font-bold text-amber-300 uppercase tracking-wide">
                        БЕСКОНЕЧНЫЙ РЕЖИМ
                      </h3>
                      <span className="text-[10px] text-amber-400 font-mono">
                        31 ВОЛНА
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                      Рандомный спавн зданий и деревьев. 31 волна врагов с боссами, монетами и бесконечным циклом.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onStartInfiniteMode(selectedChar)}
                    className="arcade-btn clip-chamfer-sm mt-3 w-full min-h-[48px] py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-display text-xs font-black uppercase tracking-wider cursor-pointer flex items-center justify-center"
                  >
                    ♾️ БЕСКОНЕЧНЫЙ РЕЖИМ
                  </button>
                </div>

                {/* 5. Cheat Console / Commands */}
                <div className="p-3.5 bg-slate-950 border border-slate-800 clip-chamfer flex flex-col justify-between sm:col-span-2">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-display text-sm font-bold text-indigo-300 uppercase tracking-wide">
                        КОМАНДЫ
                      </h3>
                      <span className="text-[10px] text-slate-400 font-mono">
                        СПИСОК
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                      Консольные команды для Sandbox: спавн боссов, смена скорости, бессмертие и параметры.
                    </p>
                  </div>
                  {onOpenSandboxCommands && (
                    <button
                      type="button"
                      onClick={onOpenSandboxCommands}
                      className="arcade-btn clip-chamfer-sm mt-3 w-full min-h-[48px] py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-display text-xs font-bold uppercase tracking-wider cursor-pointer flex items-center justify-center"
                    >
                      КОМАНДЫ
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: HERO ABILITY DOSSIER & KEYBIND SETTINGS */}
          {activeTab === 'skills' && (() => {
            const displayedSkills =
              stanceTab === 'battle' && currentHero.id === 'titan'
                ? TITAN_BATTLE_SKILLS
                : stanceTab === 'battle' && currentHero.id === 'gt5'
                  ? GT5_BATTLE_SKILLS
                  : stanceTab === 'battle' && currentHero.id === 'gt_x18'
                    ? GT_X18_MECH_SKILLS
                    : currentHero.skills;
            const isGtX18MechPreview = currentHero.id === 'gt_x18' && stanceTab === 'battle';

            return (
              <div className="relative z-10 flex flex-col lg:flex-1 lg:min-h-0 lg:overflow-y-auto lg:pr-1">
                {/* Header / Hero info & Controls */}
                <div className="flex items-center justify-between gap-2 mb-2 pb-2 border-b border-slate-800 flex-wrap">
                  <div className="flex items-center gap-2">
                    <PreviewCanvas
                      kind="char"
                      id={currentHero.id}
                      active={true}
                      gtX18MechMode={isGtX18MechPreview}
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">
                          СПОСОБНОСТИ И БИНДЫ КЛАВИШ
                        </span>
                        {rebindingSlot !== null && (
                          <span className="animate-pulse px-1.5 py-0.2 bg-amber-500/20 text-amber-300 border border-amber-500/60 font-mono text-[9px] uppercase font-bold">
                            ОЖИДАНИЕ ВВОДА...
                          </span>
                        )}
                      </div>
                      <h3 className="font-display text-sm sm:text-base font-bold" style={{ color: currentHero.accentHex }}>
                        {currentHero.name}
                        {isGtX18MechPreview ? ' (Меха режим)' : ''}
                      </h3>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    {/* Stance toggle for Titan, GT5, and G-T X18 */}
                    {(currentHero.id === 'titan' || currentHero.id === 'gt5' || currentHero.id === 'gt_x18') && (
                      <div className="flex items-center bg-slate-900 border border-slate-700 clip-chamfer-sm p-0.5 text-[11px] font-display font-bold">
                        <button
                          type="button"
                          onClick={() => setStanceTab('normal')}
                          className={`px-2 py-0.5 clip-chamfer-sm cursor-pointer transition-colors ${
                            stanceTab === 'normal' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {currentHero.id === 'gt_x18' ? '1 форма' : 'Обычный'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setStanceTab('battle')}
                          className={`px-2 py-0.5 clip-chamfer-sm cursor-pointer transition-colors ${
                            stanceTab === 'battle'
                              ? currentHero.id === 'gt_x18'
                                ? 'bg-emerald-600 text-white'
                                : 'bg-amber-600 text-white'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {currentHero.id === 'gt_x18' ? 'Меха режим' : 'Боевой'}
                        </button>
                      </div>
                    )}

                    {/* Reset binds button */}
                    <button
                      type="button"
                      onClick={() => {
                        resetKeybinds();
                        setRebindingSlot(null);
                      }}
                      className="arcade-btn clip-chamfer-sm px-2.5 py-1 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white font-mono text-[10px] uppercase font-semibold cursor-pointer"
                      title="Сбросить все бинды на стандартные"
                    >
                      Сброс биндов
                    </button>

                    <div className="text-right text-[11px] font-mono-num text-slate-300 hidden sm:block">
                      <div>ХП: <span className="font-bold text-white">{isGtX18MechPreview ? 925 : currentHero.maxHp}</span></div>
                      <div>Скорость: <span className="font-bold text-cyan-300">{currentHero.speed}</span></div>
                    </div>
                  </div>
                </div>

                {/* Rebind listening instruction box if active */}
                {rebindingSlot !== null && (
                  <div className="mb-2 p-2.5 bg-amber-950/80 border-2 border-amber-400 clip-chamfer-sm flex items-center justify-between gap-3 animate-pulse shadow-[0_0_15px_rgba(251,191,36,0.25)]">
                    <div className="flex items-center gap-2">
                      <span className="text-amber-400 font-mono text-xs font-black uppercase">
                        СЛОТ {rebindingSlot + 1}:
                      </span>
                      <span className="text-white text-xs font-display font-bold">
                        Нажмите любую клавишу на клавиатуре или кнопку мыши (ЛКМ / ПКМ / СКМ)
                      </span>
                    </div>
                    <button
                      type="button"
                      data-cancel-rebind
                      onClick={(e) => {
                        e.stopPropagation();
                        setRebindingSlot(null);
                      }}
                      className="px-2 py-0.5 bg-slate-900 hover:bg-slate-800 border border-amber-400 text-amber-200 font-mono text-[10px] uppercase cursor-pointer"
                    >
                      Отмена (Esc)
                    </button>
                  </div>
                )}

                {/* Skills List with English names & Damage display */}
                <div className="space-y-1.5 flex-1">
                  {displayedSkills.map((sk) => {
                    const englishName = getSkillEnglishName(sk.id, sk.name);
                    const damageVal = getSkillDamage(sk.id) || sk.damage;
                    const currentBind = getKeyHintForSlot(sk.slot, keybinds);
                    const isRebindingThis = rebindingSlot === sk.slot;

                    return (
                      <div
                        key={sk.id}
                        className={`p-2 bg-slate-950/90 border clip-chamfer-sm flex items-center justify-between gap-2.5 transition-all ${
                          isRebindingThis
                            ? 'border-amber-400 ring-2 ring-amber-400/30 bg-amber-950/30'
                            : 'border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        {/* Left: Slot & Attack details */}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            {/* English Name (Primary) */}
                            <span className="font-display text-xs sm:text-sm font-black text-white tracking-wide uppercase">
                              {englishName}
                            </span>

                            {/* Slot Tag */}
                            <span
                              className="px-1.5 py-0.2 rounded text-[9.5px] font-mono font-bold shrink-0"
                              style={{
                                backgroundColor: `${sk.color || '#38bdf8'}22`,
                                color: sk.color || '#38bdf8',
                                border: `1px solid ${sk.color || '#38bdf8'}55`,
                              }}
                            >
                              SLOT {sk.slot + 1}
                            </span>

                            {/* Damage Display Badge */}
                            {damageVal && (
                              <span className="px-1.5 py-0.2 bg-rose-950/80 border border-rose-500/70 text-rose-300 font-mono text-[10px] font-bold tracking-tight rounded">
                                Урон: {damageVal}
                              </span>
                            )}

                            {/* Cooldown Badge */}
                            <span className="text-[10px] font-mono text-slate-400">
                              КД: {sk.cooldown === 0 ? 'Мгновенно' : sk.cooldown === Infinity ? '1 раз' : `${sk.cooldown}с`}
                            </span>
                          </div>

                          {/* Secondary info / Original Russian description */}
                          <div className="text-[10px] text-slate-400 truncate mt-0.5">
                            {sk.name !== englishName ? sk.name : sk.shortLabel}
                          </div>
                        </div>

                        {/* Right: Keybind display & Rebind button */}
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => setRebindingSlot(isRebindingThis ? null : sk.slot)}
                            className={`arcade-btn clip-chamfer-sm px-2.5 py-1 text-xs font-mono font-bold uppercase transition-all cursor-pointer flex items-center gap-1.5 ${
                              isRebindingThis
                                ? 'bg-amber-500 text-slate-950 ring-2 ring-amber-300 animate-pulse'
                                : 'bg-slate-900 hover:bg-slate-800 border border-slate-700 text-cyan-300 hover:border-cyan-400'
                            }`}
                            title="Нажмите чтобы переназначить кнопку для этого слота"
                          >
                            <span className="text-[9px] text-slate-400 font-normal">Бинд:</span>
                            <span className="font-mono-num font-extrabold text-white">
                              {isRebindingThis ? '...' : currentBind}
                            </span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* All Keybinds Quick Reference Matrix */}
                <div className="mt-3 p-2 bg-slate-950/80 border border-slate-800/90 clip-chamfer-sm">
                  <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 uppercase mb-1.5">
                    <span>Быстрая настройка биндов (Слоты 1–10)</span>
                    <span className="text-slate-500">Кликните по слоту для переназначения</span>
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-10 gap-1">
                    {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((s) => {
                      const isRebind = rebindingSlot === s;
                      const bindText = getKeyHintForSlot(s, keybinds);
                      return (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setRebindingSlot(isRebind ? null : s)}
                          className={`p-1 text-center clip-chamfer-sm border font-mono text-[10px] cursor-pointer transition-all ${
                            isRebind
                              ? 'bg-amber-500/25 border-amber-400 text-amber-200 animate-pulse'
                              : 'bg-slate-900/90 border-slate-800 hover:border-slate-600 text-slate-300'
                          }`}
                        >
                          <div className="text-[9px] text-slate-500">СЛОТ {s + 1}</div>
                          <div className="font-bold text-white truncate">{isRebind ? '...' : bindText}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* STICKY BOTTOM COMMAND STRIP */}
          <div className="sticky bottom-0 z-30 mt-3 pt-2.5 pb-1 bg-slate-900/98 border-t border-slate-700 flex flex-col gap-2 shrink-0">
            {(() => {
              const charXp = getCharacterMasteryXp(selectedChar, charMastery);
              const masteryInfo = getMasteryLevelInfo(charXp);
              const rewards = HERO_MASTERY_REWARDS[selectedChar];
              return (
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setIsMasteryModalOpen(true)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      setIsMasteryModalOpen(true);
                    }
                  }}
                  className="px-3 py-2 bg-slate-950 border border-slate-800 hover:border-amber-400/90 hover:bg-slate-900/80 active:scale-[0.99] transition-all cursor-pointer group clip-chamfer-sm select-none"
                  title="Нажмите, чтобы открыть все мастери и награды на весь экран"
                >
                  <div className="flex items-center justify-between text-xs font-display font-bold mb-1">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="text-amber-400">МАСТЕРИ · УР. {masteryInfo.level}</span>
                      <span className="text-[10px] text-amber-300 bg-amber-950/70 border border-amber-500/40 px-1.5 py-0.2 clip-chamfer-sm font-mono group-hover:bg-amber-500 group-hover:text-slate-950 font-bold transition-colors">
                        🔍 НА ВЕСЬ ЭКРАН
                      </span>
                    </div>
                    <span className="font-mono-num text-slate-300 shrink-0">
                      {masteryInfo.xpInLevel} / {masteryInfo.xpPerLevel} XP (Всего: {masteryInfo.xp})
                    </span>
                  </div>
                  <div className="h-2 w-full bg-slate-900 border border-slate-800 overflow-hidden mb-2">
                    <div
                      className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-all duration-300"
                      style={{ width: `${Math.round(masteryInfo.progress * 100)}%` }}
                    />
                  </div>
                  {rewards ? (
                    <div className={`grid ${rewards.length > 3 ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-3'} gap-1.5 text-[10px] font-mono-num`}>
                      {rewards.map((rew) => {
                        const unlocked = masteryInfo.level >= rew.threshold;
                        return (
                          <div
                            key={rew.threshold}
                            className={`p-1.5 border clip-chamfer-sm flex flex-col items-center text-center transition-colors ${
                              unlocked
                                ? 'bg-amber-950/40 border-amber-500/70 text-amber-200 group-hover:border-amber-400'
                                : 'bg-slate-900/60 border-slate-800 text-slate-500'
                            }`}
                          >
                            <span className="font-bold">УР. {rew.threshold}</span>
                            <span className="truncate max-w-full" title={rew.label}>
                              {unlocked ? '✓ ' : '🔒 '}{rew.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-[10px] text-slate-400 font-mono text-center py-0.5">
                      Награды появятся позже (нажмите для деталей)
                    </div>
                  )}
                  <div className="text-[10px] text-amber-300/80 group-hover:text-amber-300 font-mono text-center pt-1.5 flex items-center justify-center gap-1 border-t border-slate-900/80 mt-1.5">
                    <span>Каждые 150 XP переход на следующий уровень · Награды: {rewards ? rewards.map((r) => r.threshold).join(', ') : '25, 50, 100'} УР. (нажмите)</span>
                    <span className="text-amber-400 font-bold">↗</span>
                  </div>
                </div>
              );
            })()}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-bold min-w-0">
              <span className="font-display truncate max-w-[130px] sm:max-w-[180px]" style={{ color: currentHero.accentHex }}>
                {currentHero.name}
              </span>
              <span className="px-1.5 py-0.2 bg-rose-600 text-white font-display text-[10px] -skew-x-12 shrink-0">
                VS
              </span>
              <span className="font-display truncate max-w-[130px] sm:max-w-[180px]" style={{ color: currentBoss.accentHex }}>
                {currentBoss.name}
              </span>
            </div>

            <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap w-full sm:w-auto shrink-0">
              {onOpenSandbox && (
                <button
                  type="button"
                  onClick={onOpenSandbox}
                  className="arcade-btn clip-chamfer-sm min-h-[44px] px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-display text-xs font-bold tracking-wider uppercase cursor-pointer border border-emerald-300"
                >
                  SANDBOX
                </button>
              )}
              <button
                type="button"
                onClick={() => onStartInfiniteMode(selectedChar)}
                className="arcade-btn clip-chamfer-sm min-h-[44px] px-3 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-display text-xs font-black tracking-wider uppercase cursor-pointer border border-amber-200"
              >
                ♾️ БЕСКОНЕЧНЫЙ
              </button>
              <button
                type="button"
                onClick={onStartBattle}
                className="arcade-btn clip-chamfer-sm min-h-[44px] flex-1 sm:flex-none px-5 py-2 bg-teal-400 hover:bg-teal-300 text-slate-950 font-display text-sm font-black tracking-wider uppercase cursor-pointer border border-teal-200"
              >
                ⚔️ В БОЙ
              </button>
            </div>
          </div>
        </div>
        </div>
      </div>

      {/* FULL-SCREEN MASTERY MODAL */}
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
