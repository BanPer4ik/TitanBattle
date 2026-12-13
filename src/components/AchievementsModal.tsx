import React from 'react';
import {
  loadTvmanDamage,
  isJuggernautKilledByTvman,
  isTvmanAchievementUnlocked,
  loadTitanDamage,
  isDetainerKilledByTitan,
  isInjuredTitanAchievementUnlocked,
  loadSpeakermanDamage,
  loadScientistKilledByTitan,
  loadScientistKilledByTvman,
  loadGman4KilledAny,
  isInjuredSpeakermanAchievementUnlocked,
  loadScientistKilledAny,
  loadSkullKilledAny,
  isMafiaAchievementUnlocked,
  loadUnlockedChars,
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
  G_BOSS_SKIP_COST,
  loadCharMastery,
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
} from '../utils/userProfile';
import { CharMasteryMap, getMasteryLevelInfo } from '../data/mastery';

interface AchievementsModalProps {
  isOpen: boolean;
  userId: string;
  coins?: number;
  unlockedChars?: Record<string, boolean>;
  charMastery?: CharMasteryMap;
  onSkipInjuredSpeakermanQuest?: () => void;
  onSkipNewAllianceQuest?: () => void;
  onSkipGBossQuest?: () => void;
  onSkipYourDoomQuest?: () => void;
  onSkipIGodHereQuest?: () => void;
  onSkipAstroTechQuest?: () => void;
  onClose: () => void;
}

export const AchievementsModal: React.FC<AchievementsModalProps> = ({
  isOpen,
  userId,
  coins = 0,
  unlockedChars,
  charMastery,
  onSkipInjuredSpeakermanQuest,
  onSkipNewAllianceQuest,
  onSkipGBossQuest,
  onSkipYourDoomQuest,
  onSkipIGodHereQuest,
  onSkipAstroTechQuest,
  onClose,
}) => {
  if (!isOpen) return null;

  const totalDamage = loadTvmanDamage(userId);
  const juggKilled = isJuggernautKilledByTvman(userId);
  const unlocked = isTvmanAchievementUnlocked(userId);
  const progress = Math.min(6500, totalDamage);
  const progressPercent = Math.min(100, (progress / 6500) * 100);

  const titanDamage = loadTitanDamage(userId);
  const detainerKilled = isDetainerKilledByTitan(userId);
  const titanUnlocked = isInjuredTitanAchievementUnlocked(userId);
  const titanProgress = Math.min(6500, titanDamage);
  const titanProgressPercent = Math.min(100, (titanProgress / 6500) * 100);

  const sciByTitan = Math.min(2, loadScientistKilledByTitan(userId));
  const sciByTvman = Math.min(5, loadScientistKilledByTvman(userId));
  const gman4Any = Math.min(5, loadGman4KilledAny(userId));
  const speakerDamage = Math.min(10000, loadSpeakermanDamage(userId));
  const speakerDmgPercent = Math.min(100, (speakerDamage / 10000) * 100);
  const speakerUnlocked = isInjuredSpeakermanAchievementUnlocked(userId);
  const canSkipSpeakerQuest = coins >= 15000;

  const hasExecutioner = Boolean((unlockedChars ?? loadUnlockedChars(userId)).executioner);
  const scientistAny = Math.min(2, loadScientistKilledAny(userId));
  const skullAny = Math.min(5, loadSkullKilledAny(userId));
  const mafiaUnlocked = isMafiaAchievementUnlocked(userId, hasExecutioner);

  const naGman4Tv = Math.min(3, loadNaGman4ByTvman(userId));
  const naGman4Titan = Math.min(3, loadNaGman4ByTitan(userId));
  const naGman4Speaker = Math.min(3, loadNaGman4BySpeakerman(userId));
  const naJugg = Math.min(2, loadNaJuggernautAny(userId));
  const naWatchman = Math.min(1, loadNaWatchmanAny(userId));
  const naDetainer = Math.min(5, loadNaDetainerAny(userId));
  const naAstroufo = Math.min(1, loadNaAstroufoAny(userId));
  const newAllianceUnlocked = isNewAllianceQuestUnlocked(userId);
  const canSkipNewAlliance = coins >= NEW_ALLIANCE_SKIP_COST;

  const gbGman4 = Math.min(35, loadGbGman4Any(userId));
  const gbSci = Math.min(15, loadGbSciByUsc(userId));
  const gbSkull = Math.min(20, loadGbSkullByMafia(userId));
  const gBossUnlocked = isGBossQuestUnlocked(userId);
  const canSkipGBoss = coins >= G_BOSS_SKIP_COST;

  const effectiveUnlocked = unlockedChars ?? loadUnlockedChars(userId);
  const effectiveMastery = charMastery ?? loadCharMastery(userId);
  const ydJugg = Math.min(10, loadYdJuggByTvman(userId));
  const ydDet = Math.min(10, loadYdDetainerAny(userId));
  const ydTvMasteryLvl = Math.min(50, getMasteryLevelInfo(effectiveMastery.tvman || 0).level);
  const hasInjuredTvman = Boolean(effectiveUnlocked.injured_tvman);
  const ydDamage = Math.min(20000, loadYdDamageAny(userId));
  const ydSci = Math.min(75, loadYdSciByTvman(userId));
  const yourDoomUnlocked = isYourDoomQuestUnlocked(userId, effectiveUnlocked, effectiveMastery);
  const canSkipYourDoom = coins >= YOUR_DOOM_SKIP_COST;

  const ighDoom = Math.min(10, loadIghDoomCh2(userId));
  const ighDuchess = Math.min(50, loadIghDuchess(userId));
  const ighJugg = Math.min(30, loadIghJuggernaut(userId));
  const ighHasTv = Boolean(effectiveUnlocked.tvman);
  const ighHasInjTv = Boolean(effectiveUnlocked.injured_tvman);
  const ighHasWod = Boolean(effectiveUnlocked.watchman_tvman);
  const iGodHereUnlocked = isIGodHereQuestUnlocked(userId, effectiveUnlocked, effectiveMastery);
  const canSkipIGodHere = coins >= I_GOD_HERE_SKIP_COST;

  const atHasInjSpk = Boolean(effectiveUnlocked.injured_speakerman);
  const atSpeakermanDmg = Math.min(7500, loadAtSpeakermanDamage(userId));
  const atJuggByTv = Math.min(5, loadAtJuggByTvman(userId));
  const atWatchmanAny = Math.min(3, loadAtWatchmanAny(userId));
  const astroTechUnlocked = isAstroTechQuestUnlocked(userId, effectiveUnlocked);
  const canSkipAstroTech = coins >= ASTRO_TECH_SKIP_COST;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/95 flex items-center justify-center p-4">
      <div className="relative max-w-md w-full max-h-[88vh] overflow-y-auto bg-slate-900 border-2 border-purple-400 clip-chamfer p-5 text-center shadow-[6px_6px_0px_#020617]">
        <div className="pointer-events-none absolute inset-0 bg-scanlines opacity-50" />
        <div className="relative z-10">
          <h2 className="font-display text-lg font-black text-purple-300 uppercase mb-4">
            📜 КВЕСТЫ
          </h2>

          {/* Camera Titan Achievement */}
          <div className="bg-slate-950 border-2 border-sky-700/80 p-3.5 mb-3 text-left clip-chamfer-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="font-display text-sm font-bold text-sky-200">
                Мастер Камер
              </span>
              <span
                className={`text-xs font-display px-2 py-0.5 clip-chamfer-sm font-black ${
                  titanUnlocked
                    ? 'bg-emerald-500/20 border border-emerald-400 text-emerald-300'
                    : 'bg-amber-500/20 border border-amber-400 text-amber-300'
                }`}
              >
                {titanUnlocked ? '✅ ПОЛУЧЕНО' : '🔒 НЕ ПОЛУЧЕНО'}
              </span>
            </div>

            <div className="space-y-3">
              <div>
                <p className="text-xs text-slate-300 mb-1.5">
                  1. Нанести 6500 урона за Upgrade Titan Camera Man
                </p>
                <div className="w-full bg-slate-800 h-3 border border-slate-600 rounded-none overflow-hidden relative">
                  <div
                    className="h-full bg-sky-500 transition-all duration-300"
                    style={{ width: `${titanProgressPercent}%` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] font-mono-num text-slate-400 mt-1">
                  <span>{titanProgress} / 6500 урона</span>
                  <span>{Math.round(titanProgressPercent)}%</span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2">
                <span className="text-xs text-slate-300">
                  2. Убить Astro Deteiner за Upgrade Titan Camera Man
                </span>
                <span
                  className={`shrink-0 text-[11px] font-mono-num font-bold px-2 py-0.5 border ${
                    detainerKilled
                      ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300'
                      : 'bg-slate-800 border-slate-600 text-slate-400'
                  }`}
                >
                  {detainerKilled ? '1 / 1 ✅' : '0 / 1'}
                </span>
              </div>
            </div>

            <div className="mt-3 pt-2 border-t border-slate-800 text-[11px] text-sky-300 font-medium">
              Награда: открывает Injured Titan Camera Man (5500 🪙)
            </div>
          </div>

          {/* TV Man Achievement */}
          <div className="bg-slate-950 border-2 border-slate-700 p-3.5 mb-4 text-left clip-chamfer-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="font-display text-sm font-bold text-white">
                ТВ Мастер
              </span>
              <span
                className={`text-xs font-display px-2 py-0.5 clip-chamfer-sm font-black ${
                  unlocked
                    ? 'bg-emerald-500/20 border border-emerald-400 text-emerald-300'
                    : 'bg-amber-500/20 border border-amber-400 text-amber-300'
                }`}
              >
                {unlocked ? '✅ ПОЛУЧЕНО' : '🔒 НЕ ПОЛУЧЕНО'}
              </span>
            </div>

            <div className="space-y-3">
              <div>
                <p className="text-xs text-slate-300 mb-1.5">
                  1. Нанести 6500 урона за Upgrade Titan TV Man
                </p>
                <div className="w-full bg-slate-800 h-3 border border-slate-600 rounded-none overflow-hidden relative">
                  <div
                    className="h-full bg-purple-500 transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] font-mono-num text-slate-400 mt-1">
                  <span>{progress} / 6500 урона</span>
                  <span>{Math.round(progressPercent)}%</span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2">
                <span className="text-xs text-slate-300">
                  2. Убить Astro Juggernaut за Upgrade Titan TV Man
                </span>
                <span
                  className={`shrink-0 text-[11px] font-mono-num font-bold px-2 py-0.5 border ${
                    juggKilled
                      ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300'
                      : 'bg-slate-800 border-slate-600 text-slate-400'
                  }`}
                >
                  {juggKilled ? '1 / 1 ✅' : '0 / 1'}
                </span>
              </div>
            </div>

            <div className="mt-3 pt-2 border-t border-slate-800 text-[11px] text-purple-300 font-medium">
              Награда: открывает Injured Upgrade Titan TV Man (3500 🪙)
            </div>
          </div>

          {/* Injured Overloaded Speaker Man Achievement */}
          <div className="bg-slate-950 border-2 border-rose-700/80 p-3.5 mb-4 text-left clip-chamfer-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="font-display text-sm font-bold text-rose-200">
                Перегруженный Спикер
              </span>
              <span
                className={`text-xs font-display px-2 py-0.5 clip-chamfer-sm font-black ${
                  speakerUnlocked
                    ? 'bg-emerald-500/20 border border-emerald-400 text-emerald-300'
                    : 'bg-amber-500/20 border border-amber-400 text-amber-300'
                }`}
              >
                {speakerUnlocked ? '✅ ПОЛУЧЕНО' : '🔒 НЕ ПОЛУЧЕНО'}
              </span>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-slate-300">
                  1. Убить Scientist за Upgrade Titan Camera Man
                </span>
                <span
                  className={`shrink-0 text-[11px] font-mono-num font-bold px-2 py-0.5 border ${
                    sciByTitan >= 2
                      ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300'
                      : 'bg-slate-800 border-slate-600 text-slate-400'
                  }`}
                >
                  {sciByTitan >= 2 ? '2 / 2 ✅' : `${sciByTitan} / 2`}
                </span>
              </div>

              <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2">
                <span className="text-xs text-slate-300">
                  2. Убить Scientist Toilet за Upgrade Titan TV Man
                </span>
                <span
                  className={`shrink-0 text-[11px] font-mono-num font-bold px-2 py-0.5 border ${
                    sciByTvman >= 5
                      ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300'
                      : 'bg-slate-800 border-slate-600 text-slate-400'
                  }`}
                >
                  {sciByTvman >= 5 ? '5 / 5 ✅' : `${sciByTvman} / 5`}
                </span>
              </div>

              <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2">
                <span className="text-xs text-slate-300">
                  3. Убить G-T 4.0 на любом персонаже
                </span>
                <span
                  className={`shrink-0 text-[11px] font-mono-num font-bold px-2 py-0.5 border ${
                    gman4Any >= 5
                      ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300'
                      : 'bg-slate-800 border-slate-600 text-slate-400'
                  }`}
                >
                  {gman4Any >= 5 ? '5 / 5 ✅' : `${gman4Any} / 5`}
                </span>
              </div>

              <div className="pt-2 border-t border-slate-800">
                <p className="text-xs text-slate-300 mb-1.5">
                  4. Нанести 10000 урона за Upgrade Titan Speaker Man
                </p>
                <div className="w-full bg-slate-800 h-3 border border-slate-600 rounded-none overflow-hidden relative">
                  <div
                    className="h-full bg-rose-500 transition-all duration-300"
                    style={{ width: `${speakerDmgPercent}%` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] font-mono-num text-slate-400 mt-1">
                  <span>{speakerDamage} / 10000 урона</span>
                  <span>{Math.round(speakerDmgPercent)}%</span>
                </div>
              </div>
            </div>

            {!speakerUnlocked && onSkipInjuredSpeakermanQuest && (
              <div className="mt-3 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={onSkipInjuredSpeakermanQuest}
                  disabled={!canSkipSpeakerQuest}
                  className={`arcade-btn w-full py-1.5 font-display text-xs font-black uppercase clip-chamfer-sm flex items-center justify-center gap-1.5 ${
                    canSkipSpeakerQuest
                      ? 'bg-amber-400 hover:bg-amber-300 border border-amber-200 text-slate-950 cursor-pointer'
                      : 'bg-slate-800 border border-slate-600 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <span>⏩ СКИПНУТЬ КВЕСТ</span>
                  <span className="font-mono-num">(15000 🪙)</span>
                </button>
              </div>
            )}

            <div className="mt-3 pt-2 border-t border-slate-800 text-[11px] text-rose-300 font-medium">
              Награда: открывает Injured Overloaded Upgrade Titan Speaker Man (17500 🪙)
            </div>
          </div>

          {/* The Mafia Achievement */}
          <div className="bg-slate-950 border-2 border-lime-600/80 p-3.5 mb-4 text-left clip-chamfer-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="font-display text-sm font-bold text-lime-300">
                The Mafia
              </span>
              <span
                className={`text-xs font-display px-2 py-0.5 clip-chamfer-sm font-black ${
                  mafiaUnlocked
                    ? 'bg-emerald-500/20 border border-emerald-400 text-emerald-300'
                    : 'bg-amber-500/20 border border-amber-400 text-amber-300'
                }`}
              >
                {mafiaUnlocked ? '✅ ПОЛУЧЕНО' : '🔒 НЕ ПОЛУЧЕНО'}
              </span>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-slate-300">
                  1. Иметь Semi-Titan Executioner
                </span>
                <span
                  className={`shrink-0 text-[11px] font-mono-num font-bold px-2 py-0.5 border ${
                    hasExecutioner
                      ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300'
                      : 'bg-slate-800 border-slate-600 text-slate-400'
                  }`}
                >
                  {hasExecutioner ? '1 / 1 ✅' : '0 / 1'}
                </span>
              </div>

              <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2">
                <span className="text-xs text-slate-300">
                  2. Убить Scientist Toilet на любом персонаже
                </span>
                <span
                  className={`shrink-0 text-[11px] font-mono-num font-bold px-2 py-0.5 border ${
                    scientistAny >= 2
                      ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300'
                      : 'bg-slate-800 border-slate-600 text-slate-400'
                  }`}
                >
                  {scientistAny >= 2 ? '2 / 2 ✅' : `${scientistAny} / 2`}
                </span>
              </div>

              <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2">
                <span className="text-xs text-slate-300">
                  3. Убить Skull Toilet на любом персонаже
                </span>
                <span
                  className={`shrink-0 text-[11px] font-mono-num font-bold px-2 py-0.5 border ${
                    skullAny >= 5
                      ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300'
                      : 'bg-slate-800 border-slate-600 text-slate-400'
                  }`}
                >
                  {skullAny >= 5 ? '5 / 5 ✅' : `${skullAny} / 5`}
                </span>
              </div>
            </div>

            <div className="mt-3 pt-2 border-t border-slate-800 text-[11px] text-lime-300 font-medium">
              Награда: открывает Semi-Titan Mafia (бесплатно!)
            </div>
          </div>

          {/* New Allince Quest */}
          <div className="bg-slate-950 border-2 border-amber-500/80 p-3.5 mb-4 text-left clip-chamfer-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="font-display text-sm font-bold text-amber-300">
                New Allince
              </span>
              <span
                className={`text-xs font-display px-2 py-0.5 clip-chamfer-sm font-black ${
                  newAllianceUnlocked
                    ? 'bg-emerald-500/20 border border-emerald-400 text-emerald-300'
                    : 'bg-amber-500/20 border border-amber-400 text-amber-300'
                }`}
              >
                {newAllianceUnlocked ? '✅ ПОЛУЧЕНО' : '🔒 НЕ ПОЛУЧЕНО'}
              </span>
            </div>

            <div className="space-y-2">
              {[
                { label: '1. Убить G-T 4.0 на Upgrade Titan TV Man', val: naGman4Tv, target: 3 },
                { label: '2. Убить G-T 4.0 на Upgrade Titan Camera Man', val: naGman4Titan, target: 3 },
                { label: '3. Убить G-T 4.0 на Upgrade Titan Speaker Man', val: naGman4Speaker, target: 3 },
                { label: '4. Убить Astro Juggernaut', val: naJugg, target: 2 },
                { label: '5. Убить Watch Man Of Doom', val: naWatchman, target: 1 },
                { label: '6. Убить Astro Deteiner', val: naDetainer, target: 5 },
                { label: '7. Убить Astro UFO', val: naAstroufo, target: 1 },
              ].map((row, idx) => (
                <div
                  key={row.label}
                  className={`${idx > 0 ? 'pt-2 border-t border-slate-800 ' : ''}flex items-center justify-between gap-2`}
                >
                  <span className="text-xs text-slate-300">{row.label}</span>
                  <span
                    className={`shrink-0 text-[11px] font-mono-num font-bold px-2 py-0.5 border ${
                      row.val >= row.target
                        ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300'
                        : 'bg-slate-800 border-slate-600 text-slate-400'
                    }`}
                  >
                    {row.val >= row.target ? `${row.target} / ${row.target} ✅` : `${row.val} / ${row.target}`}
                  </span>
                </div>
              ))}

              <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2">
                <span className="text-xs text-amber-200 font-semibold">
                  + Квест «The Mafia»
                </span>
                <span
                  className={`shrink-0 text-[11px] font-mono-num font-bold px-2 py-0.5 border ${
                    mafiaUnlocked
                      ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300'
                      : 'bg-slate-800 border-slate-600 text-slate-400'
                  }`}
                >
                  {mafiaUnlocked ? 'Выполнен ✅' : 'Требуется'}
                </span>
              </div>
            </div>

            {!newAllianceUnlocked && onSkipNewAllianceQuest && (
              <div className="mt-3 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={onSkipNewAllianceQuest}
                  disabled={!canSkipNewAlliance}
                  className={`arcade-btn w-full py-1.5 font-display text-xs font-black uppercase clip-chamfer-sm flex items-center justify-center gap-1.5 ${
                    canSkipNewAlliance
                      ? 'bg-amber-400 hover:bg-amber-300 border border-amber-200 text-slate-950 cursor-pointer'
                      : 'bg-slate-800 border border-slate-600 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <span>⏩ СКИПНУТЬ КВЕСТ</span>
                  <span className="font-mono-num">({NEW_ALLIANCE_SKIP_COST} 🪙)</span>
                </button>
              </div>
            )}

            <div className="mt-3 pt-2 border-t border-slate-800 text-[11px] text-amber-300 font-medium">
              Награда: открывает Upgrade Skibidi Scientis (вместе с «The Mafia»)
            </div>
          </div>

          {/* G-Boss Quest */}
          <div className="bg-slate-950 border-2 border-yellow-500/80 p-3.5 mb-4 text-left clip-chamfer-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="font-display text-sm font-bold text-yellow-300">
                G-Boss
              </span>
              <span
                className={`text-xs font-display px-2 py-0.5 clip-chamfer-sm font-black ${
                  gBossUnlocked
                    ? 'bg-emerald-500/20 border border-emerald-400 text-emerald-300'
                    : 'bg-amber-500/20 border border-amber-400 text-amber-300'
                }`}
              >
                {gBossUnlocked ? '✅ ПОЛУЧЕНО' : '🔒 НЕ ПОЛУЧЕНО'}
              </span>
            </div>

            <div className="space-y-3">
              {[
                { label: '1. Убить G-T 4.0 на любом персонаже', val: gbGman4, target: 35, barCls: 'bg-yellow-500' },
                {
                  label: '2. Убить Skibidi Scientist за Upgrade Skibidi Scientis',
                  val: gbSci,
                  target: 15,
                  barCls: 'bg-amber-500',
                },
                {
                  label: '3. Убить Skibidi Scull за Semi-Titan Mafia',
                  val: gbSkull,
                  target: 20,
                  barCls: 'bg-orange-500',
                },
              ].map((row, idx) => {
                const pct = Math.min(100, (row.val / row.target) * 100);
                return (
                  <div key={row.label} className={idx > 0 ? 'pt-2 border-t border-slate-800' : ''}>
                    <p className="text-xs text-slate-300 mb-1.5">{row.label}</p>
                    <div className="w-full bg-slate-800 h-3 border border-slate-600 rounded-none overflow-hidden relative">
                      <div className={`h-full ${row.barCls} transition-all duration-300`} style={{ width: `${pct}%` }} />
                    </div>
                    <div className="flex justify-between text-[11px] font-mono-num text-slate-400 mt-1">
                      <span>
                        {row.val} / {row.target}
                      </span>
                      <span>{Math.round(pct)}%</span>
                    </div>
                  </div>
                );
              })}

              <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2">
                <span className="text-xs text-yellow-200 font-semibold">+ Квест «The Mafia»</span>
                <span
                  className={`shrink-0 text-[11px] font-mono-num font-bold px-2 py-0.5 border ${
                    mafiaUnlocked
                      ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300'
                      : 'bg-slate-800 border-slate-600 text-slate-400'
                  }`}
                >
                  {mafiaUnlocked ? 'Выполнен ✅' : 'Требуется'}
                </span>
              </div>

              <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2">
                <span className="text-xs text-yellow-200 font-semibold">+ Квест «New Allince»</span>
                <span
                  className={`shrink-0 text-[11px] font-mono-num font-bold px-2 py-0.5 border ${
                    newAllianceUnlocked
                      ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300'
                      : 'bg-slate-800 border-slate-600 text-slate-400'
                  }`}
                >
                  {newAllianceUnlocked ? 'Выполнен ✅' : 'Требуется'}
                </span>
              </div>
            </div>

            {!gBossUnlocked && onSkipGBossQuest && (
              <div className="mt-3 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={onSkipGBossQuest}
                  disabled={!canSkipGBoss}
                  className={`arcade-btn w-full py-1.5 font-display text-xs font-black uppercase clip-chamfer-sm flex items-center justify-center gap-1.5 ${
                    canSkipGBoss
                      ? 'bg-amber-400 hover:bg-amber-300 border border-amber-200 text-slate-950 cursor-pointer'
                      : 'bg-slate-800 border border-slate-600 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <span>⏩ СКИПНУТЬ КВЕСТ</span>
                  <span className="font-mono-num">({G_BOSS_SKIP_COST} 🪙)</span>
                </button>
              </div>
            )}

            <div className="mt-3 pt-2 border-t border-slate-800 text-[11px] text-yellow-300 font-medium">
              Награда: открывает покупку G-T 5.0 за 35000 🪙 (вместе с «The Mafia» и «New Allince»)
            </div>
          </div>

          {/* Your Doom Quest */}
          <div className="bg-slate-950 border-2 border-purple-600/80 p-3.5 mb-4 text-left clip-chamfer-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="font-display text-sm font-bold text-purple-300">
                Your Doom
              </span>
              <span
                className={`text-xs font-display px-2 py-0.5 clip-chamfer-sm font-black ${
                  yourDoomUnlocked
                    ? 'bg-emerald-500/20 border border-emerald-400 text-emerald-300'
                    : 'bg-amber-500/20 border border-amber-400 text-amber-300'
                }`}
              >
                {yourDoomUnlocked ? '✅ ПОЛУЧЕНО' : '🔒 НЕ ПОЛУЧЕНО'}
              </span>
            </div>

            <div className="space-y-2.5">
              {[
                { label: '1. Убить Astro Juggernaut за Upgrade Titan TV Man', val: ydJugg, target: 10 },
                { label: '2. Убить Astro Deteiner', val: ydDet, target: 10 },
                { label: '3. Иметь 50 уровень мастери на Upgrade Titan TV Man', val: ydTvMasteryLvl, target: 50 },
                { label: '4. Иметь Injured Upgrade Titan TV Man', val: hasInjuredTvman ? 1 : 0, target: 1 },
                { label: '5. Нанести 20000 урона', val: ydDamage, target: 20000 },
                { label: '6. Убить Skibidi Scientist за Upgrade Titan TV Man', val: ydSci, target: 75 },
              ].map((row, idx) => (
                <div
                  key={row.label}
                  className={`${idx > 0 ? 'pt-2 border-t border-slate-800 ' : ''}flex items-center justify-between gap-2`}
                >
                  <span className="text-xs text-slate-300">{row.label}</span>
                  <span
                    className={`shrink-0 text-[11px] font-mono-num font-bold px-2 py-0.5 border ${
                      row.val >= row.target
                        ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300'
                        : 'bg-slate-800 border-slate-600 text-slate-400'
                    }`}
                  >
                    {row.val >= row.target ? `${row.target} / ${row.target} ✅` : `${row.val} / ${row.target}`}
                  </span>
                </div>
              ))}
            </div>

            {!yourDoomUnlocked && onSkipYourDoomQuest && (
              <div className="mt-3 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={onSkipYourDoomQuest}
                  disabled={!canSkipYourDoom}
                  className={`arcade-btn w-full py-1.5 font-display text-xs font-black uppercase clip-chamfer-sm flex items-center justify-center gap-1.5 ${
                    canSkipYourDoom
                      ? 'bg-amber-400 hover:bg-amber-300 border border-amber-200 text-slate-950 cursor-pointer'
                      : 'bg-slate-800 border border-slate-600 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <span>⏩ СКИПНУТЬ КВЕСТ</span>
                  <span className="font-mono-num">({YOUR_DOOM_SKIP_COST} 🪙)</span>
                </button>
              </div>
            )}

            <div className="mt-3 pt-2 border-t border-slate-800 text-[11px] text-purple-300 font-medium">
              Награда: открывает покупку Watch Man Of TV Man за 25000 🪙
            </div>
          </div>

          {/* I GOD HERE Quest */}
          <div className="bg-slate-950 border-2 border-fuchsia-600/80 p-3.5 mb-4 text-left clip-chamfer-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="font-display text-sm font-bold text-fuchsia-300">
                I GOD HERE
              </span>
              <span
                className={`text-xs font-display px-2 py-0.5 clip-chamfer-sm font-black ${
                  iGodHereUnlocked
                    ? 'bg-emerald-500/20 border border-emerald-400 text-emerald-300'
                    : 'bg-amber-500/20 border border-amber-400 text-amber-300'
                }`}
              >
                {iGodHereUnlocked ? '✅ ПОЛУЧЕНО' : '🔒 НЕ ПОЛУЧЕНО'}
              </span>
            </div>

            <div className="space-y-2.5">
              {[
                { label: '1. Победить 2-ю фазу Watch Man Of Doom', val: ighDoom, target: 10 },
                { label: '2. Убить Astro Duchess', val: ighDuchess, target: 50 },
                { label: '3. Убить Astro Juggernaut', val: ighJugg, target: 30 },
                { label: '4. Иметь Upgrade Titan TV Man', val: ighHasTv ? 1 : 0, target: 1 },
                { label: '5. Иметь Injured Upgrade Titan TV Man', val: ighHasInjTv ? 1 : 0, target: 1 },
                { label: '6. Иметь Watch Man Of TV Man', val: ighHasWod ? 1 : 0, target: 1 },
              ].map((row, idx) => (
                <div
                  key={row.label}
                  className={`${idx > 0 ? 'pt-2 border-t border-slate-800 ' : ''}flex items-center justify-between gap-2`}
                >
                  <span className="text-xs text-slate-300">{row.label}</span>
                  <span
                    className={`shrink-0 text-[11px] font-mono-num font-bold px-2 py-0.5 border ${
                      row.val >= row.target
                        ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300'
                        : 'bg-slate-800 border-slate-600 text-slate-400'
                    }`}
                  >
                    {row.val >= row.target ? `${row.target} / ${row.target} ✅` : `${row.val} / ${row.target}`}
                  </span>
                </div>
              ))}
            </div>

            {!iGodHereUnlocked && onSkipIGodHereQuest && (
              <div className="mt-3 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={onSkipIGodHereQuest}
                  disabled={!canSkipIGodHere}
                  className={`arcade-btn w-full py-1.5 font-display text-xs font-black uppercase clip-chamfer-sm flex items-center justify-center gap-1.5 ${
                    canSkipIGodHere
                      ? 'bg-amber-400 hover:bg-amber-300 border border-amber-200 text-slate-950 cursor-pointer'
                      : 'bg-slate-800 border border-slate-600 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <span>⏩ СКИПНУТЬ КВЕСТ</span>
                  <span className="font-mono-num">({I_GOD_HERE_SKIP_COST} 🪙)</span>
                </button>
              </div>
            )}

            <div className="mt-3 pt-2 border-t border-slate-800 text-[11px] text-fuchsia-300 font-medium">
              Награда: открывает покупку Jeffrey за 50000 🪙
            </div>
          </div>

          {/* Astro Technology Quest */}
          <div className="bg-slate-950 border-2 border-red-600/80 p-3.5 mb-4 text-left clip-chamfer-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="font-display text-sm font-bold text-red-300">
                Astro Technology
              </span>
              <span
                className={`text-xs font-display px-2 py-0.5 clip-chamfer-sm font-black ${
                  astroTechUnlocked
                    ? 'bg-emerald-500/20 border border-emerald-400 text-emerald-300'
                    : 'bg-amber-500/20 border border-amber-400 text-amber-300'
                }`}
              >
                {astroTechUnlocked ? '✅ ПОЛУЧЕНО' : '🔒 НЕ ПОЛУЧЕНО'}
              </span>
            </div>

            <div className="space-y-2.5">
              {[
                { label: '1. Иметь Injured Overloaded Speaker Man titan', val: atHasInjSpk ? 1 : 0, target: 1 },
                { label: '2. Нанести 7500 урона за Upgrade Titan Speaker Man', val: atSpeakermanDmg, target: 7500 },
                { label: '3. Убить Astro Juggernaut за Upgrade Titan TV Man', val: atJuggByTv, target: 5 },
                { label: '4. Убить Watch Man Of Doom', val: atWatchmanAny, target: 3 },
              ].map((row, idx) => (
                <div
                  key={row.label}
                  className={`${idx > 0 ? 'pt-2 border-t border-slate-800 ' : ''}flex items-center justify-between gap-2`}
                >
                  <span className="text-xs text-slate-300">{row.label}</span>
                  <span
                    className={`shrink-0 text-[11px] font-mono-num font-bold px-2 py-0.5 border ${
                      row.val >= row.target
                        ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300'
                        : 'bg-slate-800 border-slate-600 text-slate-400'
                    }`}
                  >
                    {row.val >= row.target ? `${row.target} / ${row.target} ✅` : `${row.val} / ${row.target}`}
                  </span>
                </div>
              ))}
            </div>

            {!astroTechUnlocked && onSkipAstroTechQuest && (
              <div className="mt-3 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={onSkipAstroTechQuest}
                  disabled={!canSkipAstroTech}
                  className={`arcade-btn w-full py-1.5 font-display text-xs font-black uppercase clip-chamfer-sm flex items-center justify-center gap-1.5 ${
                    canSkipAstroTech
                      ? 'bg-amber-400 hover:bg-amber-300 border border-amber-200 text-slate-950 cursor-pointer'
                      : 'bg-slate-800 border border-slate-600 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <span>⏩ СКИПНУТЬ КВЕСТ</span>
                  <span className="font-mono-num">({ASTRO_TECH_SKIP_COST} 🪙)</span>
                </button>
              </div>
            )}

            <div className="mt-3 pt-2 border-t border-slate-800 text-[11px] text-red-300 font-medium">
              Награда: открывает покупку Astro Titan Speaker Man за 25000 🪙
            </div>
          </div>

          {/* I GOD HERE Quest */}
          <div className="bg-slate-950 border-2 border-fuchsia-600/80 p-3.5 mb-4 text-left clip-chamfer-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="font-display text-sm font-bold text-fuchsia-300">
                I GOD HERE
              </span>
              <span
                className={`text-xs font-display px-2 py-0.5 clip-chamfer-sm font-black ${
                  iGodHereUnlocked
                    ? 'bg-emerald-500/20 border border-emerald-400 text-emerald-300'
                    : 'bg-amber-500/20 border border-amber-400 text-amber-300'
                }`}
              >
                {iGodHereUnlocked ? '✅ ПОЛУЧЕНО' : '🔒 НЕ ПОЛУЧЕНО'}
              </span>
            </div>

            <div className="space-y-2.5">
              {[
                { label: '1. Победить 2-ю фазу Watch Man Of Doom', val: ighDoom, target: 10 },
                { label: '2. Убить Astro Duchess', val: ighDuchess, target: 50 },
                { label: '3. Убить Astro Juggernaut', val: ighJugg, target: 30 },
                { label: '4. Иметь Upgrade Titan TV Man', val: ighHasTv ? 1 : 0, target: 1 },
                { label: '5. Иметь Injured Upgrade Titan TV Man', val: ighHasInjTv ? 1 : 0, target: 1 },
                { label: '6. Иметь Watch Man Of TV Man', val: ighHasWod ? 1 : 0, target: 1 },
              ].map((row, idx) => (
                <div
                  key={row.label}
                  className={`${idx > 0 ? 'pt-2 border-t border-slate-800 ' : ''}flex items-center justify-between gap-2`}
                >
                  <span className="text-xs text-slate-300">{row.label}</span>
                  <span
                    className={`shrink-0 text-[11px] font-mono-num font-bold px-2 py-0.5 border ${
                      row.val >= row.target
                        ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300'
                        : 'bg-slate-800 border-slate-600 text-slate-400'
                    }`}
                  >
                    {row.val >= row.target ? `${row.target} / ${row.target} ✅` : `${row.val} / ${row.target}`}
                  </span>
                </div>
              ))}
            </div>

            {!iGodHereUnlocked && onSkipIGodHereQuest && (
              <div className="mt-3 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={onSkipIGodHereQuest}
                  disabled={!canSkipIGodHere}
                  className={`arcade-btn w-full py-1.5 font-display text-xs font-black uppercase clip-chamfer-sm flex items-center justify-center gap-1.5 ${
                    canSkipIGodHere
                      ? 'bg-amber-400 hover:bg-amber-300 border border-amber-200 text-slate-950 cursor-pointer'
                      : 'bg-slate-800 border border-slate-600 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <span>⏩ СКИПНУТЬ КВЕСТ</span>
                  <span className="font-mono-num">({I_GOD_HERE_SKIP_COST} 🪙)</span>
                </button>
              </div>
            )}

            <div className="mt-3 pt-2 border-t border-slate-800 text-[11px] text-fuchsia-300 font-medium">
              Награда: открывает покупку Jeffrey за 50000 🪙
            </div>
          </div>

          {/* Astro Technology Quest */}
          <div className="bg-slate-950 border-2 border-red-600/80 p-3.5 mb-4 text-left clip-chamfer-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="font-display text-sm font-bold text-red-300">
                Astro Technology
              </span>
              <span
                className={`text-xs font-display px-2 py-0.5 clip-chamfer-sm font-black ${
                  astroTechUnlocked
                    ? 'bg-emerald-500/20 border border-emerald-400 text-emerald-300'
                    : 'bg-amber-500/20 border border-amber-400 text-amber-300'
                }`}
              >
                {astroTechUnlocked ? '✅ ПОЛУЧЕНО' : '🔒 НЕ ПОЛУЧЕНО'}
              </span>
            </div>

            <div className="space-y-2.5">
              {[
                { label: '1. Иметь Injured Overloaded Speaker Man titan', val: atHasInjSpk ? 1 : 0, target: 1 },
                { label: '2. Нанести 7500 урона за Upgrade Titan Speaker Man', val: atSpeakermanDmg, target: 7500 },
                { label: '3. Убить Astro Juggernaut за Upgrade Titan TV Man', val: atJuggByTv, target: 5 },
                { label: '4. Убить Watch Man Of Doom', val: atWatchmanAny, target: 3 },
              ].map((row, idx) => (
                <div
                  key={row.label}
                  className={`${idx > 0 ? 'pt-2 border-t border-slate-800 ' : ''}flex items-center justify-between gap-2`}
                >
                  <span className="text-xs text-slate-300">{row.label}</span>
                  <span
                    className={`shrink-0 text-[11px] font-mono-num font-bold px-2 py-0.5 border ${
                      row.val >= row.target
                        ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300'
                        : 'bg-slate-800 border-slate-600 text-slate-400'
                    }`}
                  >
                    {row.val >= row.target ? `${row.target} / ${row.target} ✅` : `${row.val} / ${row.target}`}
                  </span>
                </div>
              ))}
            </div>

            {!astroTechUnlocked && onSkipAstroTechQuest && (
              <div className="mt-3 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={onSkipAstroTechQuest}
                  disabled={!canSkipAstroTech}
                  className={`arcade-btn w-full py-1.5 font-display text-xs font-black uppercase clip-chamfer-sm flex items-center justify-center gap-1.5 ${
                    canSkipAstroTech
                      ? 'bg-amber-400 hover:bg-amber-300 border border-amber-200 text-slate-950 cursor-pointer'
                      : 'bg-slate-800 border border-slate-600 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <span>⏩ СКИПНУТЬ КВЕСТ</span>
                  <span className="font-mono-num">({ASTRO_TECH_SKIP_COST} 🪙)</span>
                </button>
              </div>
            )}

            <div className="mt-3 pt-2 border-t border-slate-800 text-[11px] text-red-300 font-medium">
              Награда: открывает покупку Astro Titan Speaker Man за 25000 🪙
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="arcade-btn w-full py-2 bg-purple-600 hover:bg-purple-500 border-2 border-purple-300 text-white font-display text-xs font-black uppercase cursor-pointer clip-chamfer-sm"
          >
            ЗАКРЫТЬ
          </button>
        </div>
      </div>
    </div>
  );
};
