import React, { useEffect, useState } from 'react';
import { CharacterId } from '../types/game';
import { CHARACTERS, CHARACTER_LIST } from '../data/roster';
import {
  CharMasteryMap,
  getCharacterMasteryXp,
  getMasteryLevelInfo,
  HERO_MASTERY_REWARDS,
  MASTERY_KILL_SOURCES,
} from '../data/mastery';
import { isHeroVisibleInRoster } from '../data/promoCharsConfig';
import { PreviewCanvas } from './PreviewCanvas';

interface MasteryModalProps {
  isOpen: boolean;
  selectedChar: CharacterId;
  charMastery?: CharMasteryMap;
  unlockedChars?: Record<string, boolean>;
  onSelectChar?: (charId: CharacterId) => void;
  onClose: () => void;
}

export const MasteryModal: React.FC<MasteryModalProps> = ({
  isOpen,
  selectedChar,
  charMastery,
  unlockedChars,
  onSelectChar,
  onClose,
}) => {
  const [activeCharId, setActiveCharId] = useState<CharacterId>(selectedChar);
  const [activeTab, setActiveTab] = useState<'perks' | 'sources'>('perks');

  // Keep active character synced when opened
  useEffect(() => {
    if (isOpen) {
      setActiveCharId(selectedChar);
    }
  }, [isOpen, selectedChar]);

  // Handle ESC key to close modal
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const currentHero = CHARACTERS[activeCharId] ?? CHARACTERS.videotaper;
  const charXp = getCharacterMasteryXp(activeCharId, charMastery);
  const masteryInfo = getMasteryLevelInfo(charXp);
  const rewards = HERO_MASTERY_REWARDS[activeCharId];
  const isUnlocked = Boolean(unlockedChars?.[activeCharId] ?? true);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/95 flex items-center justify-center p-2 sm:p-4 overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mastery-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl h-full max-h-[96vh] sm:max-h-[92vh] bg-slate-900/95 border-2 border-amber-500/80 clip-chamfer flex flex-col shadow-[0_0_50px_rgba(245,158,11,0.25)] text-left overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="pointer-events-none absolute inset-0 bg-scanlines opacity-40 z-0" />

        {/* TOP HEADER */}
        <div className="relative z-10 px-3 sm:px-5 py-3 border-b border-amber-500/40 bg-slate-950/90 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="text-2xl sm:text-3xl shrink-0">🏆</span>
            <div className="min-w-0">
              <h2
                id="mastery-modal-title"
                className="font-display text-base sm:text-xl font-black text-amber-300 tracking-wide uppercase truncate"
              >
                СИСТЕМА МАСТЕРИ
              </h2>
              <p className="text-[11px] sm:text-xs text-amber-200/90 font-mono truncate">
                Каждые 150 XP ты переходишь на следующий уровень мастери · Награды дают за 25–1000 уровни
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] px-3.5 sm:px-4 py-2 bg-rose-950/80 hover:bg-rose-900 border border-rose-500/80 text-rose-200 hover:text-white font-display text-xs sm:text-sm font-bold clip-chamfer-sm transition-all flex items-center gap-1.5 cursor-pointer shadow-md active:scale-95"
            >
              <span className="text-base leading-none">✕</span>
              <span>ЗАКРЫТЬ</span>
            </button>
          </div>
        </div>

        {/* NAVIGATION TABS */}
        <div className="relative z-10 px-3 sm:px-5 pt-2 pb-1 border-b border-slate-800 bg-slate-950/60 flex items-center gap-2 shrink-0 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('perks')}
            className={`min-h-[36px] px-3.5 py-1.5 font-display text-xs font-bold clip-chamfer-sm transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === 'perks'
                ? 'bg-amber-500 text-slate-950 border border-amber-300 shadow-sm'
                : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-700'
            }`}
          >
            <span>🛡️</span>
            <span>НАГРАДЫ ПЕРСОНАЖЕЙ</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('sources')}
            className={`min-h-[36px] px-3.5 py-1.5 font-display text-xs font-bold clip-chamfer-sm transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === 'sources'
                ? 'bg-amber-500 text-slate-950 border border-amber-300 shadow-sm'
                : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-700'
            }`}
          >
            <span>⚔️</span>
            <span>ТАБЛИЦА ОПЫТА (ВРАГИ И БОССЫ)</span>
          </button>
        </div>

        {/* BODY AREA */}
        <div className="relative z-10 flex-1 overflow-y-auto p-3 sm:p-5 space-y-4">
          {activeTab === 'perks' ? (
            <>
              {/* CHARACTER SELECTOR CAROUSEL / ROW */}
              {(() => {
                const visibleChars = CHARACTER_LIST.filter((c) =>
                  isHeroVisibleInRoster(c, unlockedChars)
                );
                return (
                  <div>
                    <div className="flex items-center justify-between text-xs font-display font-bold text-slate-400 mb-2">
                      <span>ВЫБЕРИТЕ ПЕРСОНАЖА:</span>
                      <span className="text-[11px] font-mono text-amber-400/80">
                        {visibleChars.length} титанов
                      </span>
                    </div>
                    <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-amber-500/40">
                      {visibleChars.map((char) => {
                    const cid = char.id;
                    const xp = getCharacterMasteryXp(cid, charMastery);
                    const info = getMasteryLevelInfo(xp);
                    const isSelected = cid === activeCharId;
                    const hasPerks = Boolean(HERO_MASTERY_REWARDS[cid]);

                    return (
                      <button
                        key={cid}
                        type="button"
                        onClick={() => setActiveCharId(cid)}
                        className={`min-w-[130px] sm:min-w-[150px] p-2 border clip-chamfer-sm flex items-center gap-2.5 transition-all text-left shrink-0 cursor-pointer ${
                          isSelected
                            ? 'bg-amber-950/60 border-amber-400 ring-2 ring-amber-400/30'
                            : 'bg-slate-950/80 hover:bg-slate-900 border-slate-800'
                        }`}
                      >
                        <div className="relative shrink-0">
                          <PreviewCanvas kind="char" id={cid} active={isSelected} />
                          {hasPerks && (
                            <span
                              className="absolute -top-1 -right-1 text-xs"
                              title="У этого титана есть перки на 25/50/100 уровни"
                            >
                              ⭐
                            </span>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p
                            className="font-display text-xs font-bold truncate"
                            style={{ color: char.accentHex }}
                          >
                            {char.name}
                          </p>
                          <p className="text-[11px] font-mono-num font-bold text-amber-400">
                            УР. {info.level}
                          </p>
                          <p className="text-[10px] font-mono-num text-slate-400 truncate">
                            {info.xp} XP
                          </p>
                        </div>
                      </button>
                    );
                      })}
                    </div>
                  </div>
                );
              })()}

              {/* ACTIVE HERO MASTERY DETAILS */}
              <div className="bg-slate-950 border-2 border-slate-800 p-3.5 sm:p-5 clip-chamfer-sm space-y-4 shadow-inner">
                {/* HERO BANNER & LEVEL PROGRESS */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <PreviewCanvas kind="char" id={activeCharId} active={true} />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3
                          className="font-display text-base sm:text-xl font-black truncate"
                          style={{ color: currentHero.accentHex }}
                        >
                          {currentHero.name}
                        </h3>
                        {activeCharId === selectedChar && (
                          <span className="px-2 py-0.5 bg-teal-500/20 border border-teal-400 text-teal-300 text-[10px] font-display font-bold clip-chamfer-sm">
                            ВЫБРАН В МЕНЮ
                          </span>
                        )}
                        {!isUnlocked && (
                          <span className="px-2 py-0.5 bg-rose-500/20 border border-rose-400 text-rose-300 text-[10px] font-display font-bold clip-chamfer-sm">
                            ЗАБЛОКИРОВАН
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 font-mono mt-0.5">
                        Базовое ХП: {currentHero.maxHp} · Щит: {currentHero.maxShield} · Скорость: {currentHero.speed}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <div className="px-3.5 py-1.5 bg-gradient-to-r from-amber-950 to-amber-900 border border-amber-500/80 clip-chamfer-sm text-center">
                      <span className="text-[10px] font-display uppercase tracking-wider text-amber-300/80 block">
                        ТЕКУЩИЙ РАНГ
                      </span>
                      <span className="text-sm sm:text-base font-display font-black text-amber-300">
                        УРОВЕНЬ {masteryInfo.level}
                      </span>
                    </div>

                    {onSelectChar && activeCharId !== selectedChar && isUnlocked && (
                      <button
                        type="button"
                        onClick={() => {
                          onSelectChar(activeCharId);
                        }}
                        className="min-h-[40px] px-3 py-1.5 bg-teal-600 hover:bg-teal-500 border border-teal-300 text-slate-950 font-display text-xs font-bold clip-chamfer-sm transition-all cursor-pointer"
                      >
                        ВЫБРАТЬ ТИТАНА
                      </button>
                    )}
                  </div>
                </div>

                {/* PROGRESS BAR TO NEXT LEVEL */}
                <div className="space-y-1.5 bg-slate-900/80 p-3 border border-slate-800 clip-chamfer-sm">
                  <div className="flex items-center justify-between text-xs font-display font-bold">
                    <span className="text-amber-400 flex items-center gap-1.5">
                      <span>⚡ ПРОГРЕСС УРОВНЯ</span>
                      <span className="text-slate-400 font-normal">
                        (Каждые 150 XP ты переходишь на следующий уровень мастери)
                      </span>
                    </span>
                    <span className="font-mono-num text-slate-200">
                      <strong className="text-amber-300">{masteryInfo.xpInLevel}</strong> / {masteryInfo.xpPerLevel} XP{' '}
                      <span className="text-slate-500">({Math.round(masteryInfo.progress * 100)}%)</span>
                    </span>
                  </div>

                  <div className="h-3 w-full bg-slate-950 border border-slate-700/80 overflow-hidden relative">
                    <div
                      className="h-full bg-gradient-to-r from-amber-600 via-amber-400 to-yellow-300 transition-all duration-300"
                      style={{ width: `${Math.round(masteryInfo.progress * 100)}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 pt-0.5">
                    <span>
                      Всего опыта: <strong className="text-amber-300 font-mono-num">{masteryInfo.xp} XP</strong>
                    </span>
                    <span>
                      До уровня {masteryInfo.level + 1}:{' '}
                      <strong className="text-amber-400 font-mono-num">
                        {masteryInfo.xpPerLevel - masteryInfo.xpInLevel} XP
                      </strong>
                    </span>
                  </div>
                </div>

                {/* MILESTONE REWARDS - FULL UNCUT CARDS */}
                <div>
                  <div className="flex items-center justify-between mb-2.5 gap-2 flex-wrap">
                    <h4 className="font-display text-xs sm:text-sm font-bold text-amber-300 flex items-center gap-1.5">
                      <span>🎁 НАГРАДЫ ЗА УРОВНИ МАСТЕРИ ({rewards ? rewards.map((r) => r.threshold).join(', ') : '25, 50, 100'} УР.)</span>
                    </h4>
                    <span className="text-[11px] font-mono text-amber-300/80">
                      Награды дают за {rewards ? rewards.map((r) => r.threshold).join(', ') : '25, 50 и 100'} уровни
                    </span>
                  </div>

                  {rewards ? (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {rewards.map((rew) => {
                        const unlocked = masteryInfo.level >= rew.threshold;
                        const neededLevels = Math.max(0, rew.threshold - masteryInfo.level);

                        return (
                          <div
                            key={rew.threshold}
                            className={`p-3.5 border clip-chamfer-sm flex flex-col justify-between transition-all ${
                              unlocked
                                ? 'bg-amber-950/40 border-amber-500/80 text-amber-100 shadow-[0_0_15px_rgba(245,158,11,0.15)]'
                                : 'bg-slate-900/60 border-slate-800 text-slate-400'
                            }`}
                          >
                            <div>
                              {/* MILESTONE HEADER */}
                              <div className="flex items-center justify-between gap-2 mb-2 pb-1.5 border-b border-slate-800/80">
                                <span className="font-display font-black text-xs text-amber-400 flex items-center gap-1">
                                  <span>
                                    {rew.threshold === 25
                                      ? '⭐'
                                      : rew.threshold === 50
                                        ? '⭐⭐'
                                        : rew.threshold === 100
                                          ? '⭐⭐⭐'
                                          : rew.threshold === 200
                                            ? '🌟'
                                            : rew.threshold === 500
                                              ? '💫'
                                              : '👑'}
                                  </span>
                                  <span>УР. {rew.threshold}</span>
                                </span>
                                <span
                                  className={`text-[10px] font-display font-bold px-2 py-0.5 clip-chamfer-sm ${
                                    unlocked
                                      ? 'bg-emerald-500/20 border border-emerald-400 text-emerald-300'
                                      : 'bg-slate-800 border border-slate-700 text-slate-400'
                                  }`}
                                >
                                  {unlocked ? '✓ РАЗБЛОКИРОВАНО' : `🔒 УРОВЕНЬ ${rew.threshold} (ЕЩЁ ${neededLevels} УР.)`}
                                </span>
                              </div>

                              {/* REWARD TITLE */}
                              <h5 className="font-display text-sm sm:text-base font-bold text-white mb-1.5">
                                {rew.label}
                              </h5>

                              {/* FULL DETAILED DESCRIPTION */}
                              <p className="text-xs text-slate-300 leading-relaxed">
                                {rew.description ??
                                  (rew.isEmpty
                                    ? 'На этом этапе дополнительное усиление не предусмотрено.'
                                    : rew.label)}
                              </p>
                            </div>

                            {/* FOOTER STATUS TAG */}
                            <div className="mt-3 pt-2 border-t border-slate-800/60 flex items-center justify-between text-[10px] font-mono">
                              <span className="text-slate-400">
                                {unlocked ? 'Действует во всех боях' : `Откроется при ${rew.threshold} уровне`}
                              </span>
                              <span className={unlocked ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
                                {unlocked ? 'АКТИВЕН' : 'НЕДОСТУПЕН'}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="p-4 bg-slate-900/80 border border-slate-800 clip-chamfer-sm text-center space-y-2">
                      <span className="text-2xl">⏳</span>
                      <p className="text-xs sm:text-sm font-display font-bold text-slate-300">
                        НАГРАДЫ ДЛЯ ЭТОГО ТИТАНА БУДУТ ДОБАВЛЕНЫ ПОЗЖЕ
                      </p>
                      <p className="text-xs text-slate-400 font-mono max-w-md mx-auto">
                        Награды за 25, 50 и 100 уровни для этого персонажа появятся в следующих обновлениях. При этом опыт
                        и уровни уже накапливаются и сохраняются в вашем профиле!
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </>
          ) : (
            /* TAB 2: HOW TO EARN MASTERY XP (SOURCES TABLE) */
            <div className="space-y-4">
              <div className="bg-slate-950 border border-slate-800 p-3.5 sm:p-4 clip-chamfer-sm">
                <h3 className="font-display text-sm sm:text-base font-bold text-amber-300 mb-1 flex items-center gap-2">
                  <span>ℹ️ КАК РАБОТАЕТ НАЧИСЛЕНИЕ МАСТЕРИ</span>
                </h3>
                <ul className="text-xs text-slate-300 font-mono space-y-1 list-disc list-inside">
                  <li>
                    Каждые <strong className="text-amber-300">150 XP</strong> ты переходишь на следующий уровень мастери.
                  </li>
                  <li>
                    Награды дают за <strong className="text-amber-300">25, 50, 100 уровни</strong> (для особых титанов — до <strong className="text-amber-300">1000 уровня</strong>).
                  </li>
                  <li>
                    Опыт начисляется <strong className="text-amber-300">тому персонажу, за которого вы играете</strong>.
                  </li>
                  <li>
                    Опыт даётся за победу над боссами и за убийство каждого врага в Бесконечном режиме.
                  </li>
                  <li className="text-rose-400">
                    В Песочнице (Sandbox) и PvP опыт мастерства НЕ начисляется.
                  </li>
                </ul>
              </div>

              {/* SOURCES GRID */}
              <div>
                <h4 className="font-display text-xs sm:text-sm font-bold text-slate-300 mb-2.5">
                  ТАБЛИЦА НАГРАД ЗА УНИЧТОЖЕНИЕ ВРАГОВ:
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 font-mono">
                  {MASTERY_KILL_SOURCES.map((source) => {
                    const isBoss = source.category === 'boss';

                    return (
                      <div
                        key={source.id}
                        className="p-3 bg-slate-950 border border-slate-800 clip-chamfer-sm flex items-center justify-between gap-2 hover:border-amber-500/60 transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="font-display text-xs sm:text-sm font-bold text-slate-100 truncate">
                            {source.name}
                          </p>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span
                              className={`text-[9px] px-1.5 py-0.2 font-display font-bold clip-chamfer-sm ${
                                isBoss
                                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                                  : 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                              }`}
                            >
                              {isBoss ? 'БОСС' : 'БЕСКОНЕЧНЫЙ'}
                            </span>
                            {source.description && (
                              <span className="text-[10px] text-slate-400 truncate">
                                {source.description}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <span className="font-display font-black text-sm sm:text-base text-amber-400">
                            +{source.xp}
                          </span>
                          <span className="text-[10px] text-amber-300/70 block">XP</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* BOTTOM ACTION STRIP */}
        <div className="relative z-10 px-3 sm:px-5 py-2.5 border-t border-slate-800 bg-slate-950/95 flex items-center justify-between gap-3 shrink-0">
          <p className="text-[11px] sm:text-xs text-slate-400 font-mono truncate hidden sm:block">
            Нажмите на титана, чтобы увидеть его текущий прогресс и разблокированные перки
          </p>
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto min-h-[42px] px-6 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-display text-xs sm:text-sm font-bold clip-chamfer-sm transition-all flex items-center justify-center gap-2 cursor-pointer ml-auto"
          >
            <span>✕</span>
            <span>ЗАКРЫТЬ ПРОСМОТР</span>
          </button>
        </div>
      </div>
    </div>
  );
};
