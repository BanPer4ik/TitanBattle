import React, { useRef, useState } from 'react';
import { CHARACTERS } from '../data/roster';
import { CharacterId, HudSnapshot } from '../types/game';
import { SkillIcon } from './SkillIcon';
import { getKeyHintForSlot } from '../utils/keybinds';
import { getSkillEnglishName } from '../utils/skillDetails';

interface BottomHudProps {
  charId: CharacterId;
  hud: HudSnapshot;
  forceLandscape: boolean;
  onJoystickMove: (x: number, y: number) => void;
  onTriggerSkill: (slot: number) => void;
  onChooseGenesisSlot?: (slotIndex: number) => void;
  onCancelGenesisSteal?: () => void;
}

const BottomHudComponent: React.FC<BottomHudProps> = ({
  charId,
  hud,
  forceLandscape,
  onJoystickMove,
  onTriggerSkill,
  onChooseGenesisSlot,
  onCancelGenesisSteal,
}) => {
  const zoneRef = useRef<HTMLDivElement | null>(null);
  const pointerIdRef = useRef<number | null>(null);
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });

  if (hud.cutsceneActive || hud.gt5CutsceneActive || hud.coopDowned) return null;

  const hero = CHARACTERS[charId];
  const skills = hud.activeSkills ?? hero.skills;
  const isTenSkills = skills.length >= 10;
  const isEightSkills = skills.length >= 8;
  const isSevenSkills = skills.length >= 7;
  const isSixSkills = skills.length >= 6;
  const isBattleMode = Boolean(hud.titanBattleMode);
  const tvmanMode = charId === 'tvman' ? hud.tvmanScreenMode ?? 'red' : null;
  const tvmanModeMeta =
    tvmanMode === 'red'
      ? { label: '🟥 Экран: Красный', cls: 'bg-red-500/20 border-red-400/70 text-red-200' }
      : tvmanMode === 'orange'
        ? { label: '🟧 Экран: Оранжевый', cls: 'bg-orange-500/20 border-orange-400/70 text-orange-200' }
        : tvmanMode === 'white'
          ? { label: '⬜ Экран: Белый', cls: 'bg-slate-200/20 border-slate-300/70 text-slate-100' }
          : null;

  const updateJoystick = (clientX: number, clientY: number) => {
    const zone = zoneRef.current;
    if (!zone) return;
    const rect = zone.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    let dx = clientX - cx;
    let dy = clientY - cy;

    if (forceLandscape) {
      const rotX = dy;
      const rotY = -dx;
      dx = rotX;
      dy = rotY;
    }

    const maxR = Math.max(18, rect.width * 0.36);
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }

    setKnobOffset({ x: dx, y: dy });
    onJoystickMove(dx / maxR, dy / maxR);
  };

  const resetJoystick = () => {
    pointerIdRef.current = null;
    setKnobOffset({ x: 0, y: 0 });
    onJoystickMove(0, 0);
  };

  const iconSizeClass = isTenSkills
    ? 'w-4 h-4 sm:w-[18px] sm:h-[18px]'
    : isEightSkills
      ? 'w-4 h-4 sm:w-5 sm:h-5'
      : isSevenSkills
        ? 'w-4 h-4 sm:w-5 sm:h-5'
        : isSixSkills
          ? 'w-5 h-5 sm:w-6 sm:h-6'
          : 'w-6 h-6 sm:w-7 sm:h-7';

  return (
    <div className="bottom-hud-root pointer-events-none fixed bottom-0 left-0 right-0 z-10 p-1.5 sm:p-2.5 flex justify-between items-end">
      {/* Compact Touch Joystick */}
      <div className="pointer-events-auto flex flex-col items-start">
        <div
          ref={zoneRef}
          onPointerDown={(e) => {
            e.stopPropagation();
            pointerIdRef.current = e.pointerId;
            e.currentTarget.setPointerCapture(e.pointerId);
            updateJoystick(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (pointerIdRef.current !== e.pointerId) return;
            e.stopPropagation();
            updateJoystick(e.clientX, e.clientY);
          }}
          onPointerUp={(e) => {
            if (pointerIdRef.current !== e.pointerId) return;
            e.stopPropagation();
            resetJoystick();
          }}
          onPointerCancel={resetJoystick}
          style={{ touchAction: 'none' }}
          className="relative w-[74px] h-[74px] sm:w-[84px] sm:h-[84px] bg-slate-950/75 border-2 border-slate-500/80 clip-chamfer-sm flex items-center justify-center opacity-85 hover:opacity-100"
        >
          <div
            className="w-7 h-7 sm:w-8 sm:h-8 bg-teal-400 border-2 border-white shadow-[0_0_8px_rgba(30,242,200,0.65)] pointer-events-none"
            style={{
              transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)`,
            }}
          />
        </div>
      </div>

      {/* Sharp Chamfered Ability Buttons */}
      <div className="pointer-events-auto flex flex-col items-end gap-1 max-w-[78%]">
        {isBattleMode && (
          <div className="px-2 py-0.5 bg-amber-500/20 border border-amber-400/70 text-[10px] font-display font-bold text-amber-300 tracking-wide uppercase">
            🔨 Боевой режим (-35% урона)
          </div>
        )}
        {charId === 'executioner' && hud.execEnergyBlockActive && (
          <div className="px-2 py-0.5 bg-red-500/25 border border-red-400/85 text-[10px] font-display font-bold text-red-100 tracking-wide uppercase">
            🛡️ Энерго-блок: -50% скор., отражение орбов, хил от лазеров (C/6 выкл)
          </div>
        )}
        {tvmanModeMeta && (
          <div className="flex flex-wrap justify-end gap-1">
            {hud.tvmanAbsorbActive && (
              <div className="px-2 py-0.5 bg-emerald-500/25 border border-emerald-400/80 text-[10px] font-display font-bold text-emerald-200 tracking-wide uppercase">
                🛡️ Поглощение активно
              </div>
            )}
            {hud.tvmanSwordLost && (
              <div className="px-2 py-0.5 bg-purple-950/80 border border-purple-400/70 text-[10px] font-display font-bold text-purple-200 tracking-wide uppercase">
                ✊ Без меча
              </div>
            )}
            <div className={`px-2 py-0.5 border text-[10px] font-display font-bold tracking-wide uppercase ${tvmanModeMeta.cls}`}>
              {tvmanModeMeta.label}
            </div>
          </div>
        )}
        {charId === 'speakerman' && (hud.speakermanCoreLaserActive || hud.speakermanJetpackActive) && (
          <div className="flex flex-wrap justify-end gap-1">
            {hud.speakermanCoreLaserActive && (
              <div className="px-2 py-0.5 bg-red-500/25 border border-red-400/80 text-[10px] font-display font-bold text-red-200 tracking-wide uppercase">
                🔴 Ядро активно (нажмите для выкл)
              </div>
            )}
            {hud.speakermanJetpackActive && (
              <div className="px-2 py-0.5 bg-orange-500/20 border border-orange-400/75 text-[10px] font-display font-bold text-orange-200 tracking-wide uppercase">
                🚀 Джетпак: только Бластеры и Ядро
              </div>
            )}
          </div>
        )}
        {charId === 'injured_speakerman' &&
          (hud.injuredSpeakermanCoreLaserActive ||
            (hud.injuredSpeakermanSoundBlastRemaining ?? 0) > 0 ||
            (hud.injuredSpeakermanSpinRemaining ?? 0) > 0 ||
            (hud.injuredSpeakermanRushRemaining ?? 0) > 0 ||
            hud.injuredSpeakermanEyeKnifeStuck) && (
            <div className="flex flex-wrap justify-end gap-1">
              {hud.injuredSpeakermanCoreLaserActive && (
                <div className="px-2 py-0.5 bg-red-500/25 border border-red-400/85 text-[10px] font-display font-bold text-red-100 tracking-wide uppercase">
                  🔴 Лазер ядра (-40% скор., E/3 выкл)
                </div>
              )}
              {(hud.injuredSpeakermanSoundBlastRemaining ?? 0) > 0 && (
                <div className="px-2 py-0.5 bg-rose-600/30 border border-rose-400/85 text-[10px] font-display font-bold text-rose-100 tracking-wide uppercase">
                  🔊 Звуковой взрыв: {(hud.injuredSpeakermanSoundBlastRemaining ?? 0).toFixed(1)}с
                </div>
              )}
              {(hud.injuredSpeakermanSpinRemaining ?? 0) > 0 && (
                <div className="px-2 py-0.5 bg-red-700/35 border border-red-300/90 text-[10px] font-display font-bold text-red-100 tracking-wide uppercase">
                  🌀 Спин 360°: {(hud.injuredSpeakermanSpinRemaining ?? 0).toFixed(1)}с
                </div>
              )}
              {(hud.injuredSpeakermanRushRemaining ?? 0) > 0 && (
                <div className="px-2 py-0.5 bg-orange-500/25 border border-orange-400/85 text-[10px] font-display font-bold text-orange-100 tracking-wide uppercase">
                  🚀 Раш: {(hud.injuredSpeakermanRushRemaining ?? 0).toFixed(1)}с (без наводки)
                </div>
              )}
              {hud.injuredSpeakermanEyeKnifeStuck && (
                <div className="px-2 py-0.5 bg-rose-950/90 border border-rose-500/80 text-[10px] font-display font-bold text-rose-200 tracking-wide uppercase">
                  🔪 Нож в глазу: 16/с · 25% промах
                </div>
              )}
            </div>
          )}
        {charId === 'injured_tvman' && (hud.injuredAbsorbActive || hud.injuredHasOrb) && (
          <div className="flex flex-wrap justify-end gap-1">
            {hud.injuredHasOrb ? (
              <div className="px-2 py-0.5 bg-fuchsia-500/25 border border-fuchsia-400/80 text-[10px] font-display font-bold text-fuchsia-200 tracking-wide uppercase">
                🟣 Орб в клешне (нажмите E/3 чтобы бросить)
              </div>
            ) : (
              <div className="px-2 py-0.5 bg-purple-500/25 border border-purple-400/80 text-[10px] font-display font-bold text-purple-200 tracking-wide uppercase">
                🌀 Поглощение активно (нажмите для выкл)
              </div>
            )}
          </div>
        )}
        {charId === 'injured_titan' &&
          (hud.injuredTitanDualLaserActive ||
            hud.injuredAbsorbActive ||
            hud.injuredHasOrb ||
            (hud.injuredTitanYouAreMineRemaining ?? 0) > 0) && (
            <div className="flex flex-wrap justify-end gap-1">
              {(hud.injuredTitanYouAreMineRemaining ?? 0) > 0 && (
                <div className="px-2 py-0.5 bg-red-600/30 border border-red-400/85 text-[10px] font-display font-bold text-red-100 tracking-wide uppercase">
                  YOU&apos;RE MINE: {(hud.injuredTitanYouAreMineRemaining ?? 0).toFixed(1)}с
                </div>
              )}
              {hud.injuredTitanDualLaserActive && (
                <div className="px-2 py-0.5 bg-sky-500/25 border border-sky-400/80 text-[10px] font-display font-bold text-sky-200 tracking-wide uppercase">
                  ⚡ Лазеры активны (нажмите ПКМ/Q для выкл)
                </div>
              )}
              {hud.injuredHasOrb ? (
                <div className="px-2 py-0.5 bg-cyan-500/25 border border-cyan-300/85 text-[10px] font-display font-bold text-cyan-100 tracking-wide uppercase">
                  💠 Орб в клешне (нажмите F/5 чтобы бросить)
                </div>
              ) : hud.injuredAbsorbActive ? (
                <div className="px-2 py-0.5 bg-cyan-500/20 border border-cyan-400/80 text-[10px] font-display font-bold text-cyan-200 tracking-wide uppercase">
                  🌀 Поглощение активно (нажмите для выкл)
                </div>
              ) : null}
            </div>
          )}
        {charId === 'clockman' && ((hud.clockmanTimeStopRemaining ?? 0) > 0 || (hud.clockmanShurikenCount ?? 0) > 0) && (
          <div className="flex flex-wrap justify-end gap-1">
            {(hud.clockmanTimeStopRemaining ?? 0) > 0 && (
              <div className="px-2 py-0.5 bg-slate-800/90 border border-slate-300/80 text-[10px] font-display font-bold text-slate-100 tracking-wide uppercase">
                ⏳ Тайм стоп: {(hud.clockmanTimeStopRemaining ?? 0).toFixed(1)}с (-50% урон)
              </div>
            )}
            {(hud.clockmanShurikenCount ?? 0) > 0 && (
              <div className="px-2 py-0.5 bg-amber-500/20 border border-amber-400/80 text-[10px] font-display font-bold text-amber-200 tracking-wide uppercase">
                ✴️ Сюрикены: {hud.clockmanShurikenCount}/6
              </div>
            )}
          </div>
        )}
        {charId === 'mafia' &&
          (hud.mafiaAcidSprayActive ||
            hud.mafiaLasersActive ||
            (hud.mafiaSpinRemaining ?? 0) > 0 ||
            (hud.enemyAcidStacks ?? 0) > 0) && (
            <div className="flex flex-wrap justify-end gap-1">
              {hud.mafiaAcidSprayActive && (
                <div className="px-2 py-0.5 bg-lime-500/25 border border-lime-400/85 text-[10px] font-display font-bold text-lime-200 tracking-wide uppercase">
                  ☣️ Спрей ВКЛ (70/с)
                </div>
              )}
              {hud.mafiaLasersActive && (
                <div className="px-2 py-0.5 bg-yellow-500/25 border border-yellow-400/85 text-[10px] font-display font-bold text-yellow-200 tracking-wide uppercase">
                  ⚡ Лазеры ВКЛ (7/0.1с)
                </div>
              )}
              {(hud.mafiaSpinRemaining ?? 0) > 0 && (
                <div className="px-2 py-0.5 bg-lime-600/30 border border-lime-300/90 text-[10px] font-display font-bold text-lime-100 tracking-wide uppercase">
                  🌀 Спин: {(hud.mafiaSpinRemaining ?? 0).toFixed(1)}с
                </div>
              )}
              {(hud.enemyAcidStacks ?? 0) > 0 && (
                <div className="px-2 py-0.5 bg-emerald-950/90 border border-lime-400/80 text-[10px] font-mono-num font-bold text-lime-300 tracking-wide uppercase">
                  🧪 Кислота ×{hud.enemyAcidStacks} (-{hud.enemyAcidStacks}/с)
                </div>
              )}
            </div>
          )}
        {charId === 'upgrade_scientist' &&
          (hud.upgradeScientistReflectActive ||
            hud.upgradeScientistLaserActive ||
            (hud.upgradeScientistSoundBlastRemaining ?? 0) > 0 ||
            (hud.upgradeScientistMafiaCount ?? 0) > 0) && (
            <div className="flex flex-wrap justify-end gap-1">
              {hud.upgradeScientistReflectActive && (
                <div className="px-2 py-0.5 bg-sky-500/25 border border-sky-400/85 text-[10px] font-display font-bold text-sky-100 tracking-wide uppercase">
                  🛡️ Отбитие ВКЛ (захват: {hud.upgradeScientistReflectCount ?? 0} · ПКМ/Q вернуть)
                </div>
              )}
              {hud.upgradeScientistLaserActive && (
                <div className="px-2 py-0.5 bg-yellow-500/25 border border-yellow-400/85 text-[10px] font-display font-bold text-yellow-100 tracking-wide uppercase">
                  ⚡ 3 Лазера ВКЛ (18/0.1с · E/3 выкл)
                </div>
              )}
              {(hud.upgradeScientistSoundBlastRemaining ?? 0) > 0 && (
                <div className="px-2 py-0.5 bg-rose-600/30 border border-rose-400/85 text-[10px] font-display font-bold text-rose-100 tracking-wide uppercase">
                  🔊 Звуковой взрыв: {(hud.upgradeScientistSoundBlastRemaining ?? 0).toFixed(1)}с
                </div>
              )}
              {(hud.upgradeScientistMafiaCount ?? 0) > 0 && (
                <div className="px-2 py-0.5 bg-lime-500/25 border border-lime-400/85 text-[10px] font-display font-bold text-lime-200 tracking-wide uppercase">
                  🕶️ Мафия на карте: {hud.upgradeScientistMafiaCount}/3
                </div>
              )}
            </div>
          )}
        {charId === 'gt5' &&
          (hud.gt5BattleMode ||
            hud.gt5LaserActive ||
            (hud.gt5InvisibleRemaining ?? 0) > 0 ||
            hud.gt5ArmsDetached) && (
            <div className="flex flex-wrap justify-end gap-1">
              {hud.gt5BattleMode && (
                <div className="px-2 py-0.5 bg-orange-500/25 border border-orange-400/85 text-[10px] font-display font-bold text-orange-200 tracking-wide uppercase">
                  ⚔️ Боевой режим
                </div>
              )}
              {(hud.gt5InvisibleRemaining ?? 0) > 0 && (
                <div className="px-2 py-0.5 bg-slate-200/20 border border-slate-300/85 text-[10px] font-display font-bold text-slate-100 tracking-wide uppercase">
                  👻 Невидимость: {(hud.gt5InvisibleRemaining ?? 0).toFixed(1)}с
                </div>
              )}
              {hud.gt5LaserActive && (
                <div className="px-2 py-0.5 bg-yellow-500/25 border border-yellow-400/85 text-[10px] font-display font-bold text-yellow-100 tracking-wide uppercase">
                  ⚡ Лазеры ВКЛ (R/4 выкл)
                </div>
              )}
              {hud.gt5ArmsDetached && (
                <div className="px-2 py-0.5 bg-amber-500/25 border border-amber-400/85 text-[10px] font-display font-bold text-amber-200 tracking-wide uppercase">
                  🦾 Руки: Л {Math.max(0, Math.ceil(hud.gt5ArmHpLeft ?? 0))}/70 · П {Math.max(0, Math.ceil(hud.gt5ArmHpRight ?? 0))}/70 ({(hud.gt5DetachedRemaining ?? 0).toFixed(1)}с)
                </div>
              )}
            </div>
          )}
        {charId === 'drillman' && ((hud.drillBurrowRemaining ?? 0) > 0 || (hud.drillFissureCount ?? 0) > 0) && (
          <div className="flex flex-wrap justify-end gap-1">
            {(hud.drillBurrowRemaining ?? 0) > 0 && (
              <div className="px-2 py-0.5 bg-amber-950/90 border border-orange-400/85 text-[10px] font-display font-bold text-orange-200 tracking-wide uppercase">
                ⛏️ Под землёй: {(hud.drillBurrowRemaining ?? 0).toFixed(1)}с (невидим · 20/с сверху)
              </div>
            )}
            {(hud.drillFissureCount ?? 0) > 0 && (
              <div className="px-2 py-0.5 bg-orange-500/25 border border-orange-400/85 text-[10px] font-display font-bold text-orange-100 tracking-wide uppercase">
                🌋 Разлом активен ({hud.drillFissureCount} · 10/с)
              </div>
            )}
          </div>
        )}
        {charId === 'watchman_tvman' &&
          (hud.tvmanAbsorbActive ||
            (hud.wmTvRedScreenRemaining ?? 0) > 0 ||
            (hud.wmTvCoreBeamRemaining ?? 0) > 0 ||
            (hud.wmTvSlamRemaining ?? 0) > 0 ||
            hud.wmTvClawsOut) && (
            <div className="flex flex-wrap justify-end gap-1">
              {hud.tvmanAbsorbActive && (
                <div className="px-2 py-0.5 bg-emerald-500/25 border border-emerald-400/80 text-[10px] font-display font-bold text-emerald-200 tracking-wide uppercase">
                  🛡️ Поглощение активно
                </div>
              )}
              {(hud.wmTvRedScreenRemaining ?? 0) > 0 && (
                <div className="px-2 py-0.5 bg-red-950/90 border border-red-400/90 text-[10px] font-display font-bold text-red-200 tracking-wide uppercase">
                  🟥 Красный экран: {(hud.wmTvRedScreenRemaining ?? 0).toFixed(1)}с (75/с · атака доступна)
                </div>
              )}
              {(hud.wmTvCoreBeamRemaining ?? 0) > 0 && (
                <div className="px-2 py-0.5 bg-purple-600/30 border border-purple-400/85 text-[10px] font-display font-bold text-purple-100 tracking-wide uppercase">
                  ⚡ Луч ядра: {(hud.wmTvCoreBeamRemaining ?? 0).toFixed(1)}с (262.5/с)
                </div>
              )}
              {(hud.wmTvSlamRemaining ?? 0) > 0 && (
                <div className="px-2 py-0.5 bg-fuchsia-600/30 border border-fuchsia-400/85 text-[10px] font-display font-bold text-fuchsia-100 tracking-wide uppercase">
                  ⚔️ Размах меча: {(hud.wmTvSlamRemaining ?? 0).toFixed(1)}с
                </div>
              )}
              {hud.wmTvClawsOut && (
                <div className="px-2 py-0.5 bg-purple-950/90 border border-purple-300/80 text-[10px] font-display font-bold text-purple-200 tracking-wide uppercase">
                  🦾 Клешни в полёте
                </div>
              )}
            </div>
          )}
        {charId === 'jeffrey' &&
          ((hud.jeffreyVoidRemaining ?? 0) > 0 ||
            Boolean(hud.jeffreyClawLasersActive) ||
            (hud.jeffreyCloneCount ?? 0) > 0) && (
            <div className="flex flex-wrap justify-end gap-1">
              {(hud.jeffreyVoidRemaining ?? 0) > 0 && (
                <div className="px-2 py-0.5 bg-purple-950/95 border border-fuchsia-400/90 text-[10px] font-display font-bold text-fuchsia-200 tracking-wide uppercase">
                  Чёрное измерение: {(hud.jeffreyVoidRemaining ?? 0).toFixed(1)}с (×1.5 урон · Бессмертие)
                </div>
              )}
              {hud.jeffreyClawLasersActive && (
                <div className="px-2 py-0.5 bg-fuchsia-600/30 border border-fuchsia-400/85 text-[10px] font-display font-bold text-fuchsia-100 tracking-wide uppercase">
                  Лазеры клешней (400/с)
                </div>
              )}
              {(hud.jeffreyCloneCount ?? 0) > 0 && (
                <div className="px-2 py-0.5 bg-slate-900/95 border border-purple-400/80 text-[10px] font-display font-bold text-purple-200 tracking-wide uppercase">
                  👥 Клоны: {hud.jeffreyCloneCount}/3
                </div>
              )}
            </div>
          )}
        {charId === 'astro_speakerman' &&
          (hud.astroSpeakerAirShotActive ||
            hud.astroSpeakerSpeakersDetached ||
            hud.astroSpeakerCoreBeamActive ||
            (hud.astroSpeakerSpearMissingRemaining ?? 0) > 0 ||
            hud.astroSpeakerReflectActive ||
            (hud.astroSpeakerExecCount ?? 0) > 0) && (
            <div className="flex flex-wrap justify-end gap-1">
              {hud.astroSpeakerAirShotActive && (
                <div className="px-2 py-0.5 bg-red-600/35 border border-red-400/90 text-[10px] font-display font-bold text-red-100 tracking-wide uppercase">
                  Выстрел в воздухе (враг обездвижен)
                </div>
              )}
              {hud.astroSpeakerSpeakersDetached && (
                <div className="px-2 py-0.5 bg-rose-950/90 border border-rose-400/85 text-[10px] font-display font-bold text-rose-200 tracking-wide uppercase">
                  Колонки: Л {Math.max(0, Math.ceil(hud.astroSpeakerSpeakerHpLeft ?? 0))}/100 · П {Math.max(0, Math.ceil(hud.astroSpeakerSpeakerHpRight ?? 0))}/100 (F/5 вернуть)
                </div>
              )}
              {hud.astroSpeakerCoreBeamActive && (
                <div className="px-2 py-0.5 bg-red-500/30 border border-red-400/85 text-[10px] font-display font-bold text-red-100 tracking-wide uppercase">
                  Ядро ВКЛ (100/с · C/6 выкл)
                </div>
              )}
              {(hud.astroSpeakerSpearMissingRemaining ?? 0) > 0 && (
                <div className="px-2 py-0.5 bg-zinc-900/95 border border-red-500/80 text-[10px] font-display font-bold text-red-300 tracking-wide uppercase">
                  Без копья: {(hud.astroSpeakerSpearMissingRemaining ?? 0).toFixed(1)}с
                </div>
              )}
              {hud.astroSpeakerReflectActive && (
                <div className="px-2 py-0.5 bg-rose-500/25 border border-rose-300/85 text-[10px] font-display font-bold text-rose-100 tracking-wide uppercase">
                  Отражение ВКЛ (захват: {hud.astroSpeakerReflectCount ?? 0} · 0/V вернуть)
                </div>
              )}
              {(hud.astroSpeakerExecCount ?? 0) > 0 && (
                <div className="px-2 py-0.5 bg-emerald-950/90 border border-emerald-400/80 text-[10px] font-display font-bold text-emerald-200 tracking-wide uppercase">
                  Палач: {hud.astroSpeakerExecCount} (+10 ХП/с)
                </div>
              )}
            </div>
          )}
        {charId === 'speaker_carrier' &&
          (hud.speakerCarrierLaserActive || (hud.speakerCarrierHealRemaining ?? 0) > 0) && (
            <div className="flex flex-wrap justify-end gap-1">
              {hud.speakerCarrierLaserActive && (
                <div className="px-2 py-0.5 bg-red-600/35 border border-red-400/90 text-[10px] font-display font-bold text-red-100 tracking-wide uppercase">
                  🔴 Лазеры ВКЛ (250/с · E/3 выкл)
                </div>
              )}
              {(hud.speakerCarrierHealRemaining ?? 0) > 0 && (
                <div className="px-2 py-0.5 bg-emerald-950/90 border border-emerald-400/85 text-[10px] font-display font-bold text-emerald-200 tracking-wide uppercase">
                  ⚔️ Бессмертный Палач: {(hud.speakerCarrierHealRemaining ?? 0).toFixed(1)}с (15% ХП / 5с)
                </div>
              )}
            </div>
          )}
        {charId === 'armored_speakerman' &&
          (hud.armoredCoreLaserActive ||
            hud.armoredJetpackActive ||
            (hud.armoredSpinRemaining ?? 0) > 0 ||
            (hud.armoredSoundRemaining ?? 0) > 0 ||
            hud.armoredSpeakersActive ||
            hud.armoredCharging) && (
            <div className="flex flex-wrap justify-end gap-1">
              {hud.armoredCoreLaserActive && (
                <div className="px-2 py-0.5 bg-red-600/35 border border-red-400/90 text-[10px] font-display font-bold text-red-100 tracking-wide uppercase">
                  🔴 Ядро ВКЛ (40/с · R/4 выкл)
                </div>
              )}
              {hud.armoredJetpackActive && (
                <div className="px-2 py-0.5 bg-rose-600/35 border border-rose-400/90 text-[10px] font-display font-bold text-rose-100 tracking-wide uppercase">
                  🚀 Полет: {hud.armoredJetpackInfinite ? '∞' : `${(hud.armoredJetpackRemaining ?? 0).toFixed(1)}с`} (+40% · X/7 выкл)
                </div>
              )}
              {(hud.armoredSpinRemaining ?? 0) > 0 && (
                <div className="px-2 py-0.5 bg-red-900/90 border border-red-400/90 text-[10px] font-display font-bold text-red-100 tracking-wide uppercase">
                  🪓 Спин: {(hud.armoredSpinRemaining ?? 0).toFixed(1)}с (75/с)
                </div>
              )}
              {(hud.armoredSoundRemaining ?? 0) > 0 && (
                <div className="px-2 py-0.5 bg-rose-900/90 border border-rose-400/90 text-[10px] font-display font-bold text-rose-100 tracking-wide uppercase">
                  🔊 Звук: {(hud.armoredSoundRemaining ?? 0).toFixed(1)}с (300/с)
                </div>
              )}
              {hud.armoredSpeakersActive && (
                <div className="px-2 py-0.5 bg-rose-950/90 border border-rose-400/85 text-[10px] font-display font-bold text-rose-200 tracking-wide uppercase">
                  📡 Колонки: {hud.armoredSpeakersCount ?? 0}/4 · {(hud.armoredSpeakersRemaining ?? 0).toFixed(1)}с (F/5 вернуть)
                </div>
              )}
              {hud.armoredCharging && (
                <div className="px-2 py-0.5 bg-red-700/80 border border-amber-300/90 text-[10px] font-display font-bold text-amber-100 tracking-wide uppercase">
                  ⚡ Заряд: {hud.armoredChargeDamage ?? 0}{hud.armoredChargeUncapped ? ' (∞)' : '/500'} · Z/8 выстрел
                </div>
              )}
            </div>
          )}
        {charId === 'gt_x18' &&
          (hud.gtX18MechMode ||
            hud.gtX18LasersActive ||
            hud.gtX18EyeLasersActive ||
            hud.gtX18SprintActive ||
            hud.gtX18ImGManActive) && (
            <div className="flex flex-wrap justify-end gap-1">
              {hud.gtX18MechMode && (
                <div className="px-2 py-0.5 bg-emerald-950/90 border border-emerald-400/85 text-[10px] font-display font-bold text-emerald-200 tracking-wide uppercase">
                  Меха режим
                </div>
              )}
              {hud.gtX18LasersActive && (
                <div className="px-2 py-0.5 bg-green-600/30 border border-green-400/90 text-[10px] font-display font-bold text-green-100 tracking-wide uppercase">
                  Лазеры ВКЛ (80/с · -25% скор.)
                </div>
              )}
              {hud.gtX18EyeLasersActive && (
                <div className="px-2 py-0.5 bg-green-600/30 border border-green-400/90 text-[10px] font-display font-bold text-green-100 tracking-wide uppercase">
                  Глазные лазеры ВКЛ (40/с · -20% скор.)
                </div>
              )}
              {hud.gtX18SprintActive && (
                <div className="px-2 py-0.5 bg-emerald-600/35 border border-emerald-300/90 text-[10px] font-display font-bold text-emerald-100 tracking-wide uppercase">
                  Бег ВКЛ (+50% скор.)
                </div>
              )}
              {hud.gtX18ImGManActive && (
                <div className="px-2 py-0.5 bg-zinc-900/95 border border-slate-200/90 text-[10px] font-display font-bold text-white tracking-wide uppercase animate-pulse">
                  IM G MAN (300/с)
                </div>
              )}
            </div>
          )}
        {charId === 'siren_titan' &&
          (hud.sirenAbsorbActive ||
            hud.sirenBlasterActive ||
            hud.sirenCoreLaserActive ||
            hud.sirenPowerDrainActive ||
            hud.sirenArmsDetached ||
            hud.sirenBlasterBoosted ||
            hud.tvmanAbsorbActive ||
            (hud.sirenVoidRemaining ?? 0) > 0) && (
            <div className="flex flex-wrap justify-end gap-1">
              {hud.sirenAbsorbActive && (
                <div className="px-2 py-0.5 bg-emerald-600/30 border border-emerald-400/90 text-[10px] font-display font-bold text-emerald-100 tracking-wide uppercase">
                  🧬 Генезис ядро: перехват атаки
                </div>
              )}
              {hud.sirenBlasterActive && (
                <div className="px-2 py-0.5 bg-green-600/30 border border-green-400/90 text-[10px] font-display font-bold text-green-100 tracking-wide uppercase">
                  🟢 Бластер ВКЛ (-40% скор. · F/5 выкл)
                </div>
              )}
              {hud.sirenCoreLaserActive && (
                <div className="px-2 py-0.5 bg-emerald-600/30 border border-lime-400/90 text-[10px] font-display font-bold text-lime-100 tracking-wide uppercase">
                  ⚡ Лазер 4.0 ВКЛ (100/с · -30% скор.)
                </div>
              )}
              {hud.sirenPowerDrainActive && (
                <div className="px-2 py-0.5 bg-purple-600/35 border border-purple-400/90 text-[10px] font-display font-bold text-purple-100 tracking-wide uppercase">
                  🦾 Поглощение мощи
                </div>
              )}
              {hud.tvmanAbsorbActive && (
                <div className="px-2 py-0.5 bg-purple-500/25 border border-purple-400/80 text-[10px] font-display font-bold text-purple-200 tracking-wide uppercase">
                  🛡️ Поглощение TV Man
                </div>
              )}
              {(hud.sirenVoidRemaining ?? 0) > 0 && (
                <div className="px-2 py-0.5 bg-purple-950/95 border border-fuchsia-400/90 text-[10px] font-display font-bold text-fuchsia-200 tracking-wide uppercase">
                  🕳️ Тёмное измерение: {(hud.sirenVoidRemaining ?? 0).toFixed(1)}с (Бессмертие)
                </div>
              )}
              {hud.sirenArmsDetached && (
                <div className="px-2 py-0.5 bg-amber-500/25 border border-amber-400/85 text-[10px] font-display font-bold text-amber-200 tracking-wide uppercase">
                  🦾 Руки: Л {Math.max(0, Math.ceil(hud.sirenArmHpLeft ?? 0))}/60 · П {Math.max(0, Math.ceil(hud.sirenArmHpRight ?? 0))}/60 ({(hud.sirenGt5DetachedRemaining ?? 0).toFixed(1)}с)
                </div>
              )}
              {hud.sirenBlasterBoosted && (
                <div className="px-2 py-0.5 bg-violet-950/90 border border-violet-400/80 text-[10px] font-display font-bold text-violet-200 tracking-wide uppercase">
                  ⚡ Пассив: 2× Бластер · +400 ХП
                </div>
              )}
            </div>
          )}
        {hud.sirenPendingSteal && charId === 'siren_titan' && (
          <div className="w-full max-w-xl mx-auto mb-2 p-2.5 sm:p-3 bg-slate-950/95 border-2 border-emerald-400 shadow-[0_0_24px_rgba(16,185,129,0.55)] clip-chamfer-sm pointer-events-auto">
            <div className="flex items-center justify-between gap-2 mb-2 pb-1.5 border-b border-emerald-500/40">
              <div className="flex items-center gap-2">
                <span className="text-xl animate-bounce">🧬</span>
                <div>
                  <div className="text-[10px] text-emerald-400 uppercase tracking-widest font-bold">
                    Генезис ядро: Поглощена атака
                  </div>
                  <div className="text-xs sm:text-sm font-display font-black text-white">
                    «{hud.sirenPendingSteal.skillName}»
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={onCancelGenesisSteal}
                className="px-2.5 py-1 text-[11px] bg-red-950/80 hover:bg-red-900 border border-red-500/80 text-red-200 uppercase font-bold transition-colors cursor-pointer"
              >
                ✕ Отмена
              </button>
            </div>
            <div className="text-[11px] text-slate-300 mb-2">
              В какой слот загрузить эту атаку? Нажмите кнопку нужного слота:
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {hud.sirenPendingSteal.slotOptions.map((opt) => (
                <button
                  key={opt.slotIndex}
                  type="button"
                  onClick={() => onChooseGenesisSlot?.(opt.slotIndex)}
                  className="flex flex-col items-start p-1.5 sm:p-2 bg-emerald-950/60 hover:bg-emerald-900/90 border border-emerald-400/80 hover:border-emerald-300 transition-all text-left cursor-pointer group"
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-[11px] font-display font-black text-emerald-300 group-hover:text-emerald-100">
                      СЛОТ {opt.slotIndex + 1}
                    </span>
                    <span className="text-[9px] px-1 bg-emerald-500/30 text-emerald-200 border border-emerald-400/40">
                      Клавиша {opt.hudSlotNum <= 10 ? (opt.hudSlotNum === 10 ? '0' : opt.hudSlotNum) : opt.hudSlotNum}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-300 truncate w-full mt-0.5">
                    {opt.currentSkillId ? (
                      <span className="text-amber-300 font-medium">Перезаписать: {opt.currentSkillName}</span>
                    ) : (
                      <span className="text-emerald-400 font-bold">✦ Пусто (Свободно)</span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="flex flex-wrap justify-end gap-1 sm:gap-1.5">
          {skills.map((skill, idx) => {
            const cd = hud.cooldowns[idx] ?? 0;
            const maxCd = hud.maxCooldowns[idx] || 1;
            const isInfinite = !Number.isFinite(cd);
            const isSpeakerCoreToggleOn = charId === 'speakerman' && idx === 2 && Boolean(hud.speakermanCoreLaserActive);
            const isSpeakerJetpackToggleOn = charId === 'speakerman' && idx === 6 && Boolean(hud.speakermanJetpackInfinite);
            const isInjuredSpeakerCoreToggleOn =
              charId === 'injured_speakerman' && idx === 2 && Boolean(hud.injuredSpeakermanCoreLaserActive);
            const isInjuredSpeakerSoundActive =
              charId === 'injured_speakerman' && idx === 3 && (hud.injuredSpeakermanSoundBlastRemaining ?? 0) > 0;
            const isInjuredSpeakerSpinActive =
              charId === 'injured_speakerman' && idx === 5 && (hud.injuredSpeakermanSpinRemaining ?? 0) > 0;
            const isInjuredSpeakerRushActive =
              charId === 'injured_speakerman' && idx === 6 && (hud.injuredSpeakermanRushRemaining ?? 0) > 0;
            const isInjuredSpeakerChannelActive =
              isInjuredSpeakerSoundActive || isInjuredSpeakerSpinActive || isInjuredSpeakerRushActive;
            const isInjuredTitanLaserToggleOn =
              charId === 'injured_titan' && idx === 1 && Boolean(hud.injuredTitanDualLaserActive);
            const isInjuredAbsorbToggleOn =
              ((charId === 'injured_tvman' && idx === 2) || (charId === 'injured_titan' && idx === 4)) &&
              Boolean(hud.injuredAbsorbActive);
            const isInjuredHasOrb =
              ((charId === 'injured_tvman' && idx === 2) || (charId === 'injured_titan' && idx === 4)) &&
              Boolean(hud.injuredHasOrb);
            const isYouAreMineActive =
              charId === 'injured_titan' && idx === 2 && (hud.injuredTitanYouAreMineRemaining ?? 0) > 0;
            const isTvmanAbsorbActive =
              ((charId === 'tvman' && idx === 7) || (charId === 'watchman_tvman' && idx === 8)) &&
              Boolean(hud.tvmanAbsorbActive);
            const isBruteAssistUsed = charId === 'brute' && idx === 4 && Boolean(hud.bruteAssistUsed);
            const isClockTimeStopActive = charId === 'clockman' && idx === 1 && (hud.clockmanTimeStopRemaining ?? 0) > 0;
            const isExecEnergyBlockToggleOn =
              charId === 'executioner' && idx === 5 && Boolean(hud.execEnergyBlockActive);
            const isMafiaSprayToggleOn =
              charId === 'mafia' && idx === 1 && Boolean(hud.mafiaAcidSprayActive);
            const isMafiaLasersToggleOn =
              charId === 'mafia' && idx === 4 && Boolean(hud.mafiaLasersActive);
            const isMafiaSpinActive =
              charId === 'mafia' && idx === 5 && (hud.mafiaSpinRemaining ?? 0) > 0;
            const isUscReflectToggleOn =
              charId === 'upgrade_scientist' && idx === 1 && Boolean(hud.upgradeScientistReflectActive);
            const isUscLaserToggleOn =
              charId === 'upgrade_scientist' && idx === 2 && Boolean(hud.upgradeScientistLaserActive);
            const isUscSoundActive =
              charId === 'upgrade_scientist' && idx === 3 && (hud.upgradeScientistSoundBlastRemaining ?? 0) > 0;
            const isGt5LaserToggleOn =
              charId === 'gt5' && idx === 3 && Boolean(hud.gt5LaserActive);
            const isGt5InvisToggleOn =
              charId === 'gt5' && Boolean(hud.gt5BattleMode) && idx === 2 && (hud.gt5InvisibleRemaining ?? 0) > 0;
            const isGt5ArmsDetachedActive =
              charId === 'gt5' && !Boolean(hud.gt5BattleMode) && idx === 5 && Boolean(hud.gt5ArmsDetached);
            const isDrillBurrowActive =
              charId === 'drillman' && idx === 2 && (hud.drillBurrowRemaining ?? 0) > 0;
            const isDrillBurrowRestricted =
              charId === 'drillman' && (hud.drillBurrowRemaining ?? 0) > 0 && (idx === 0 || idx === 1);
            const isWmTvSlamActive =
              charId === 'watchman_tvman' && idx === 1 && (hud.wmTvSlamRemaining ?? 0) > 0;
            const isWmTvCoreBeamActive =
              charId === 'watchman_tvman' && idx === 5 && (hud.wmTvCoreBeamRemaining ?? 0) > 0;
            const isWmTvRedScreenActive =
              charId === 'watchman_tvman' && idx === 6 && (hud.wmTvRedScreenRemaining ?? 0) > 0;
            const isWmTvClawsActive =
              charId === 'watchman_tvman' && idx === 7 && Boolean(hud.wmTvClawsOut);
            const isJeffreyClawActive =
              charId === 'jeffrey' && idx === 1 && Boolean(hud.jeffreyClawLasersActive);
            const isJeffreyVoidActive =
              charId === 'jeffrey' && idx === 2 && (hud.jeffreyVoidRemaining ?? 0) > 0;
            const isSpeakerCarrierLaserToggleOn =
              charId === 'speaker_carrier' &&
              idx === 2 &&
              Boolean(hud.speakerCarrierLaserActive);
            const isSpeakerCarrierHealActive =
              charId === 'speaker_carrier' &&
              idx === 4 &&
              (hud.speakerCarrierHealRemaining ?? 0) > 0;
            const isSpeakerCarrierWarpLocked =
              charId === 'speaker_carrier' &&
              skill.id === 'speaker_carrier_warp' &&
              !Boolean(hud.speakerCarrierWarpUnlocked);
            const isArmoredCoreToggleOn =
              charId === 'armored_speakerman' && idx === 3 && Boolean(hud.armoredCoreLaserActive);
            const isArmoredSpeakersToggleOn =
              charId === 'armored_speakerman' && idx === 4 && Boolean(hud.armoredSpeakersActive);
            const isArmoredJetpackToggleOn =
              charId === 'armored_speakerman' && idx === 6 && Boolean(hud.armoredJetpackActive);
            const isArmoredChargeToggleOn =
              charId === 'armored_speakerman' && idx === 7 && Boolean(hud.armoredCharging);
            const isAstroSpearMissing =
              charId === 'astro_speakerman' &&
              skill.id === 'astro_spear' &&
              (hud.astroSpeakerSpearMissingRemaining ?? 0) > 0;
            const isAstroSpeakersBlocked =
              charId === 'astro_speakerman' &&
              skill.id === 'astro_speakers' &&
              Boolean(hud.astroSpeakerSpeakersDetached);
            const isAstroSpeakersDetachedToggle =
              charId === 'astro_speakerman' &&
              skill.id === 'astro_detach_speakers' &&
              Boolean(hud.astroSpeakerSpeakersDetached);
            const isAstroCoreToggleOn =
              charId === 'astro_speakerman' &&
              skill.id === 'astro_core' &&
              Boolean(hud.astroSpeakerCoreBeamActive);
            const isAstroReflectToggleOn =
              charId === 'astro_speakerman' &&
              skill.id === 'astro_reflect' &&
              Boolean(hud.astroSpeakerReflectActive);
            const isAstroAirShotActive =
              charId === 'astro_speakerman' &&
              skill.id === 'astro_air_shot' &&
              Boolean(hud.astroSpeakerAirShotActive);
            const isGt5Disabled =
              charId === 'gt5' &&
              ((Boolean(hud.gt5ArmsDetached) &&
                (skill.id === 'gt5_punch' ||
                  skill.id === 'gt5_sword' ||
                  skill.id === 'gt5_ground_slam')) ||
                (!Boolean(hud.gt5ArmsDetached) && skill.id === 'gt5_miss_me'));
            const isGtX18LasersToggleOn =
              charId === 'gt_x18' &&
              skill.id === 'gtx18_lasers' &&
              Boolean(hud.gtX18LasersActive);
            const isGtX18EyeLasersToggleOn =
              charId === 'gt_x18' &&
              skill.id === 'gtx18_mech_eye_lasers' &&
              Boolean(hud.gtX18EyeLasersActive);
            const isGtX18SprintToggleOn =
              charId === 'gt_x18' &&
              skill.id === 'gtx18_mech_sprint' &&
              Boolean(hud.gtX18SprintActive);
            const isGtX18ImGManActive =
              charId === 'gt_x18' &&
              skill.id === 'gtx18_im_g_man' &&
              Boolean(hud.gtX18ImGManActive);
            const isGtX18ImGManLocked =
              charId === 'gt_x18' &&
              skill.id === 'gtx18_im_g_man' &&
              !isInfinite &&
              !hud.gtX18ImGManActive &&
              !hud.canUseGtX18ImGMan;
            const isSirenAbsorbToggleOn =
              charId === 'siren_titan' &&
              skill.id === 'siren_genesis_core' &&
              Boolean(hud.sirenAbsorbActive);
            const isSirenBlasterToggleOn =
              charId === 'siren_titan' &&
              skill.id === 'siren_blaster' &&
              Boolean(hud.sirenBlasterActive);
            const isSirenCoreLaserToggleOn =
              charId === 'siren_titan' &&
              skill.id === 'siren_stolen_gt4_laser' &&
              Boolean(hud.sirenCoreLaserActive);
            const isSirenTvAbsorbToggleOn =
              charId === 'siren_titan' &&
              skill.id === 'siren_stolen_tv_absorb' &&
              Boolean(hud.tvmanAbsorbActive);
            const isSirenArmsDetachedActive =
              charId === 'siren_titan' &&
              skill.id === 'siren_stolen_gt5_arms' &&
              Boolean(hud.sirenArmsDetached);
            const isSirenVoidActive =
              charId === 'siren_titan' &&
              skill.id === 'siren_stolen_jeffrey_void' &&
              (hud.sirenVoidRemaining ?? 0) > 0;
            const isSirenPassiveSlot =
              charId === 'siren_titan' && skill.id === 'siren_stolen_passive';
            const isSirenEmptySlot =
              charId === 'siren_titan' && skill.id === 'siren_genesis_slot';
            const isSirenArmsBlocked =
              charId === 'siren_titan' &&
              Boolean(hud.sirenArmsDetached) &&
              (skill.id === 'siren_sword' ||
                skill.id === 'siren_power_drain' ||
                skill.id === 'siren_blaster');
            const isSirenPendingTarget =
              charId === 'siren_titan' && Boolean(hud.sirenPendingSteal) && idx >= 5;
            const isToggleActive =
              isSirenPendingTarget ||
              isSpeakerCoreToggleOn ||
              isSpeakerJetpackToggleOn ||
              isInjuredSpeakerCoreToggleOn ||
              isInjuredTitanLaserToggleOn ||
              isInjuredAbsorbToggleOn ||
              isExecEnergyBlockToggleOn ||
              isMafiaSprayToggleOn ||
              isMafiaLasersToggleOn ||
              isUscReflectToggleOn ||
              isUscLaserToggleOn ||
              isGt5LaserToggleOn ||
              isGt5InvisToggleOn ||
              isGt5ArmsDetachedActive ||
              isDrillBurrowActive ||
              isAstroSpeakersDetachedToggle ||
              isAstroCoreToggleOn ||
              isAstroReflectToggleOn ||
              isGtX18LasersToggleOn ||
              isGtX18EyeLasersToggleOn ||
              isGtX18SprintToggleOn ||
              isSirenAbsorbToggleOn ||
              isSirenBlasterToggleOn ||
              isSirenCoreLaserToggleOn ||
              isSirenTvAbsorbToggleOn ||
              isSirenArmsDetachedActive ||
              isSpeakerCarrierLaserToggleOn ||
              isArmoredCoreToggleOn ||
              isArmoredSpeakersToggleOn ||
              isArmoredJetpackToggleOn ||
              isArmoredChargeToggleOn;
            const isJetpackRestricted =
              (charId === 'speakerman' &&
                Boolean(hud.speakermanJetpackActive) &&
                idx !== 2 &&
                idx !== 4 &&
                !(idx === 6 && Boolean(hud.speakermanJetpackInfinite))) ||
              (charId === 'armored_speakerman' &&
                ((Boolean(hud.armoredJetpackActive) &&
                  !Boolean(hud.armoredAllAttacksInFlight) &&
                  idx !== 1 &&
                  idx !== 3 &&
                  idx !== 6) ||
                  (Boolean(hud.armoredCharging) && idx !== 7))) ||
              (charId === 'executioner' && Boolean(hud.execEnergyBlockActive) && idx !== 5) ||
              (charId === 'injured_titan' && (hud.injuredTitanYouAreMineRemaining ?? 0) > 0) ||
              (charId === 'injured_speakerman' &&
                ((hud.injuredSpeakermanSoundBlastRemaining ?? 0) > 0 ||
                  (hud.injuredSpeakermanSpinRemaining ?? 0) > 0) &&
                !isInjuredSpeakerCoreToggleOn) ||
              isDrillBurrowRestricted ||
              isAstroSpearMissing ||
              isAstroSpeakersBlocked ||
              isSirenArmsBlocked;
            const onCooldown = isBruteAssistUsed || isInfinite || (cd > 0.05 && !isToggleActive);
            const isDisabled =
              !isSirenPendingTarget &&
              (onCooldown ||
                isJetpackRestricted ||
                isGt5Disabled ||
                isGtX18ImGManLocked ||
                isSirenEmptySlot ||
                isSirenPassiveSlot ||
                isSpeakerCarrierWarpLocked);
            const pct = isBruteAssistUsed || isInfinite
              ? 100
              : onCooldown
                ? Math.min(100, (cd / (Number.isFinite(maxCd) ? maxCd : 1)) * 100)
                : 0;

            const accentColor = isSirenPendingTarget ? '#34d399' : skill.color || '#38bdf8';

            return (
              <button
                key={`${skill.id}-${skill.slot}-${idx}`}
                type="button"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  if (isSirenPendingTarget) {
                    if (onChooseGenesisSlot) {
                      onChooseGenesisSlot(idx - 5);
                      return;
                    }
                  }
                  onTriggerSkill(skill.slot);
                }}
                disabled={isDisabled}
                title={`${getSkillEnglishName(skill.id, skill.name)} (${getKeyHintForSlot(skill.slot)})`}
                style={{
                  background: isDisabled
                    ? 'rgba(2, 6, 23, 0.94)'
                    : isSirenPendingTarget
                      ? 'radial-gradient(circle at 50% 30%, rgba(52, 211, 153, 0.45) 0%, rgba(2, 6, 23, 0.96) 80%)'
                      : `radial-gradient(circle at 50% 30%, ${accentColor}28 0%, rgba(2, 6, 23, 0.96) 80%)`,
                  borderColor:
                    isSirenPendingTarget
                      ? '#34d399'
                      : isSpeakerCoreToggleOn ||
                    isInjuredSpeakerCoreToggleOn ||
                    isInjuredSpeakerChannelActive ||
                    isUscSoundActive ||
                    isYouAreMineActive ||
                    isExecEnergyBlockToggleOn ||
                    isWmTvRedScreenActive ||
                    isAstroCoreToggleOn ||
                    isAstroAirShotActive ||
                    isSpeakerCarrierLaserToggleOn
                      ? '#f87171'
                    : isInjuredTitanLaserToggleOn || isUscReflectToggleOn || isAstroReflectToggleOn
                      ? '#38bdf8'
                      : isInjuredHasOrb
                        ? charId === 'injured_titan'
                          ? '#22d3ee'
                          : '#e879f9'
                        : isInjuredAbsorbToggleOn ||
                            isWmTvSlamActive ||
                            isWmTvCoreBeamActive ||
                            isWmTvClawsActive ||
                            isJeffreyClawActive ||
                            isJeffreyVoidActive
                          ? charId === 'injured_titan'
                            ? '#38bdf8'
                            : '#c084fc'
                          : isTvmanAbsorbActive || isSpeakerCarrierHealActive
                            ? '#4ade80'
                            : isMafiaSprayToggleOn || isMafiaSpinActive
                              ? '#a3e635'
                              : isMafiaLasersToggleOn || isUscLaserToggleOn || isGt5LaserToggleOn
                                ? '#facc15'
                                : isClockTimeStopActive || isGt5InvisToggleOn
                                  ? '#cbd5e1'
                                  : isGt5ArmsDetachedActive ||
                                      isSpeakerJetpackToggleOn ||
                                      isAstroSpeakersDetachedToggle
                                    ? '#fb923c'
                                    : isDisabled
                                      ? '#334155'
                                      : accentColor,
                }}
                className={`skill-btn clip-chamfer-sm relative overflow-hidden transition-transform active:scale-95 ${
                  isTenSkills
                    ? 'w-[38px] h-[44px] sm:w-[48px] sm:h-[54px]'
                    : isEightSkills
                      ? 'w-[42px] h-[46px] sm:w-[52px] sm:h-[56px]'
                      : isSevenSkills
                        ? 'w-[45px] h-[48px] sm:w-[58px] sm:h-[60px]'
                        : isSixSkills
                          ? 'w-[50px] h-[50px] sm:w-[62px] sm:h-[62px]'
                          : 'w-[58px] h-[58px] sm:w-[66px] sm:h-[66px]'
                } border-2 flex flex-col items-center justify-center cursor-pointer select-none shadow-[2px_2px_0px_#020617] ${
                  isSirenPendingTarget
                    ? 'ring-2 ring-emerald-400 border-emerald-400 animate-pulse hover:brightness-125'
                    : isSpeakerCoreToggleOn ||
                  isInjuredSpeakerCoreToggleOn ||
                  isInjuredSpeakerChannelActive ||
                  isUscSoundActive ||
                  isYouAreMineActive ||
                  isExecEnergyBlockToggleOn ||
                  isWmTvRedScreenActive ||
                  isAstroCoreToggleOn ||
                  isAstroAirShotActive ||
                  isSpeakerCarrierLaserToggleOn
                    ? 'ring-2 ring-red-400/60 animate-pulse'
                    : isInjuredTitanLaserToggleOn || isUscReflectToggleOn || isAstroReflectToggleOn
                      ? 'ring-2 ring-sky-400/70 animate-pulse'
                      : isInjuredHasOrb
                        ? charId === 'injured_titan'
                          ? 'ring-2 ring-cyan-300/70 animate-pulse'
                          : 'ring-2 ring-fuchsia-400/60 animate-pulse'
                        : isInjuredAbsorbToggleOn ||
                            isWmTvSlamActive ||
                            isWmTvCoreBeamActive ||
                            isWmTvClawsActive ||
                            isJeffreyClawActive ||
                            isJeffreyVoidActive
                          ? charId === 'injured_titan'
                            ? 'ring-2 ring-sky-400/60 animate-pulse'
                            : 'ring-2 ring-purple-400/60 animate-pulse'
                          : isTvmanAbsorbActive || isSpeakerCarrierHealActive
                            ? 'ring-2 ring-emerald-400/60 animate-pulse'
                            : isMafiaSprayToggleOn || isMafiaSpinActive
                              ? 'ring-2 ring-lime-400/75 animate-pulse'
                              : isMafiaLasersToggleOn || isUscLaserToggleOn || isGt5LaserToggleOn
                                ? 'ring-2 ring-yellow-400/75 animate-pulse'
                                : isClockTimeStopActive || isGt5InvisToggleOn
                                  ? 'ring-2 ring-slate-300/60 animate-pulse'
                                  : isGt5ArmsDetachedActive ||
                                      isSpeakerJetpackToggleOn ||
                                      isAstroSpeakersDetachedToggle
                                    ? 'ring-2 ring-orange-400/70 animate-pulse'
                                    : isDisabled
                                      ? 'opacity-65 cursor-not-allowed'
                                      : 'hover:brightness-125'
                }`}
              >
                {/* Tactical Corner Keycap Badge */}
                <span className="absolute top-0.5 right-1 z-20 font-mono text-[7px] sm:text-[8px] font-black text-slate-400/90 leading-none select-none pointer-events-none">
                  {isBruteAssistUsed ? '1/1' : isInfinite ? '∞' : getKeyHintForSlot(skill.slot)}
                </span>

                {/* Cooldown Dark Overlay with Top Laser Edge */}
                {onCooldown && (
                  <div
                    className="absolute bottom-0 left-0 right-0 bg-slate-950/85 pointer-events-none z-10 transition-[height] duration-75"
                    style={{ height: `${pct}%` }}
                  >
                    <div
                      className="absolute top-0 left-0 right-0 h-[1.5px] opacity-90 shadow-[0_0_4px]"
                      style={{ backgroundColor: accentColor }}
                    />
                  </div>
                )}

                {/* Cyber Vector Skill Icon */}
                <div className="relative z-10 transition-transform duration-100 mb-0.5">
                  <SkillIcon
                    id={skill.id}
                    color={accentColor}
                    fallbackEmoji={skill.icon}
                    className={iconSizeClass}
                    active={
                      isToggleActive ||
                      isInjuredSpeakerChannelActive ||
                      isUscSoundActive ||
                      isClockTimeStopActive ||
                      isTvmanAbsorbActive ||
                      isMafiaSpinActive ||
                      isGt5ArmsDetachedActive ||
                      isWmTvSlamActive ||
                      isWmTvCoreBeamActive ||
                      isWmTvRedScreenActive ||
                      isWmTvClawsActive ||
                      isJeffreyClawActive ||
                      isJeffreyVoidActive ||
                      isAstroAirShotActive ||
                      isGtX18ImGManActive ||
                      isSirenVoidActive ||
                      isSirenPassiveSlot
                    }
                  />
                </div>

                {/* Skill Name / Cooldown Status Label */}
                <span
                  className={`relative z-20 text-[8.5px] sm:text-[9.5px] font-black leading-none truncate max-w-[94%] ${
                    onCooldown ? 'text-amber-300 font-mono' : 'text-slate-100 font-display tracking-tight'
                  }`}
                  style={{
                    textShadow: '0 1px 2px #020617',
                  }}
                >
                  {isBruteAssistUsed
                    ? 'Исп.'
                    : isGtX18ImGManActive
                      ? 'АКТИВ'
                      : isInfinite
                        ? skill.id === 'gtx18_im_g_man'
                          ? 'Исп.'
                          : skill.id === 'speaker_carrier_warp'
                            ? 'М1000'
                            : 'Сломана'
                        : isSpeakerCarrierWarpLocked
                          ? 'М1000'
                        : isInjuredHasOrb
                          ? 'БРОСИТЬ'
                          : isUscReflectToggleOn ||
                              (isAstroReflectToggleOn && (hud.astroSpeakerReflectCount ?? 0) > 0)
                            ? 'ВЕРНУТЬ'
                            : isMafiaSprayToggleOn || isMafiaLasersToggleOn
                              ? 'ВКЛ'
                              : isGt5ArmsDetachedActive ||
                                  isSirenArmsDetachedActive ||
                                  isAstroSpeakersDetachedToggle
                                ? 'ВЕРНУТЬ'
                                : isDrillBurrowActive
                                  ? `${(hud.drillBurrowRemaining ?? 0).toFixed(1)}с`
                                  : isSirenPendingTarget
                                    ? 'ВЫБРАТЬ'
                                    : isSirenPassiveSlot
                                      ? 'ПАССИВ'
                                      : isSirenVoidActive
                                      ? `${(hud.sirenVoidRemaining ?? 0).toFixed(1)}с`
                                      : isToggleActive
                                        ? 'ВЫКЛ'
                                        : isMafiaSpinActive
                                          ? `${(hud.mafiaSpinRemaining ?? 0).toFixed(1)}с`
                                          : isTvmanAbsorbActive ||
                                              isInjuredSpeakerChannelActive ||
                                              isUscSoundActive ||
                                              isJeffreyClawActive ||
                                              isAstroAirShotActive
                                            ? 'АКТИВ'
                                            : onCooldown
                                              ? `${cd.toFixed(1)}с`
                                              : isGtX18ImGManLocked
                                                ? '<400/5k'
                                                : isDrillBurrowRestricted
                                                  ? 'Под землёй'
                                                  : isAstroSpearMissing
                                                    ? 'Нет копья'
                                                    : isAstroSpeakersBlocked
                                                      ? 'Отсоед.'
                                                      : isSirenArmsBlocked
                                                        ? 'Без рук'
                                                        : isGt5Disabled
                                                          ? skill.id === 'gt5_miss_me'
                                                            ? 'Нужны руки'
                                                            : 'Без рук'
                                                          : isJetpackRestricted
                                                            ? 'Блок'
                                                            : skill.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const BottomHud = React.memo(BottomHudComponent);
