import { CharacterId, EnemyId } from '../types/game';
import { CHARACTERS, ENEMIES } from '../data/roster';
import { getLoadedSprite, LoadedSprite, SpriteKey } from './spriteLoader';
import { ASTRO_CARRIER_EMITTERS } from '../game/astroCarrierLogic';
import {
  ASTRO_DESTRUCTOR_EMITTERS,
  ASTRO_IMPACTOR_EMITTERS,
  ASTRO_OBLITERATOR_BLASTERS,
  AstroTrioMemberKind,
} from '../game/astroTrioLogic';
import { MAGNET_TITAN_EMITTERS } from '../game/magnetTitanLogic';
import { ARMORED_AXE_GRIP } from '../game/armoredSpeakermanLogic';

export type AttackAnimKind =
  | 'none'
  | 'siren_sword'
  | 'siren_sword_slash'
  | 'siren_apocalypse'
  | 'siren_genesis_core'
  | 'siren_power_drain'
  | 'siren_blaster'
  | 'siren_core_laser'
  | 'siren_acid'
  | 'siren_titan_fire'
  | 'siren_tv_absorb'
  | 'siren_sound_blast'
  | 'jeffrey_stomp'
  | 'jeffrey_claw_lasers'
  | 'jeffrey_interference'
  | 'titan_punch'
  | 'titan_arm_cannon'
  | 'titan_flame'
  | 'titan_shield'
  | 'titan_rush'
  | 'titan_hammer_hit'
  | 'titan_hammer_spin'
  | 'titan_hammer_throw'
  | 'titan_shoulder_orbs'
  | 'tv_sword'
  | 'tv_sword_slam'
  | 'tv_sword_spin'
  | 'tv_screen_red'
  | 'tv_screen_orange'
  | 'tv_screen_white'
  | 'tv_core_laser'
  | 'tv_hand_teleport'
  | 'tv_hand_punch'
  | 'tv_hand_slam'
  | 'tv_hand_spin'
  | 'tv_hand_teleport_fist'
  | 'tv_core_orb'
  | 'tv_absorb'
  | 'tv_core_charge'
  | 'punch'
  | 'hand_lasers'
  | 'teal_orbs'
  | 'core_dash'
  | 'knockback_punch'
  | 'blue_orbs'
  | 'blue_flame'
  | 'brute_charge'
  | 'brute_videotaper_assist'
  | 'scythe'
  | 'scythe_throwing'
  | 'scythe_laser'
  | 'scythe_slash'
  | 'sound_blast'
  | 'astro_speed'
  | 'energy_block'
  | 'exec_punch'
  | 'utsm_punch'
  | 'utsm_knife'
  | 'utsm_core_laser'
  | 'utsm_sound_blast'
  | 'utsm_blasters'
  | 'utsm_spin'
  | 'utsm_jetpack'
  | 'injured_titan_claw_punch'
  | 'injured_titan_dual_laser'
  | 'injured_titan_you_are_mine'
  | 'injured_titan_core_flame'
  | 'injured_titan_absorb'
  | 'injured_titan_energy_shot'
  | 'hit'
  | 'core_laser'
  | 'keyboard'
  | 'sound_screen'
  | 'rtx_5090'
  | 'injured_speakerman_punch'
  | 'injured_speakerman_knife_stab'
  | 'injured_speakerman_core_laser'
  | 'injured_speakerman_sound_blast'
  | 'injured_speakerman_blasters'
  | 'injured_speakerman_spin'
  | 'injured_speakerman_rush'
  | 'injured_speakerman_knife_shot'
  | 'injured_cannon_strike'
  | 'injured_cannon_shot'
  | 'injured_absorption'
  | 'injured_core_laser'
  | 'injured_shield'
  | 'clock_heavy_hit'
  | 'clock_time_stop'
  | 'clock_yellow_blaster'
  | 'clock_red_blaster'
  | 'clock_green_blaster'
  | 'clock_shurikens'
  | 'clock_time_skip'
  | 'clock_self_heal'
  | 'mafia_punch'
  | 'mafia_acid_spray'
  | 'mafia_acid_shot'
  | 'mafia_acid_spam'
  | 'mafia_lasers'
  | 'mafia_spin'
  | 'usc_claw'
  | 'usc_reflect'
  | 'usc_laser'
  | 'usc_sound_blast'
  | 'usc_mafia_help'
  | 'usc_teleport_hands'
  | 'gt5_punch'
  | 'gt5_head_blasters'
  | 'gt5_core_shot'
  | 'gt5_lasers'
  | 'gt5_shield'
  | 'gt5_detach_arms'
  | 'gt5_mode_battle'
  | 'gt5_miss_me'
  | 'gt5_sword'
  | 'gt5_ground_slam'
  | 'gt5_slam'
  | 'gt5_invisibility'
  | 'gt5_battle_lasers'
  | 'gt5_shield_bash'
  | 'gt5_mode_normal'
  | 'drill_punch'
  | 'drill_core_beam'
  | 'drill_burrow'
  | 'drill_fissure'
  | 'wm_tv_sword'
  | 'wm_tv_sweep'
  | 'wm_tv_blaster'
  | 'wm_tv_core_shot'
  | 'wm_tv_shield'
  | 'wm_tv_core_beam'
  | 'wm_tv_red_screen'
  | 'wm_tv_claws'
  | 'wm_tv_absorb'
  | 'mode_switch'
  | 'hammer_swing'
  | 'hammer_throw'
  | 'shoulder_orbs'
  | 'lasers'
  | 'shield'
  | 'orbs'
  | 'smash'
  | 'sound'
  | 'rtx'
  | 'scythe_throw'
  | 'tv_sword_slash'
  | 'tv_screen_mode'
  | 'speaker_knife'
  | 'speaker_sound_blast'
  | 'speaker_blasters'
  | 'speaker_spin'
  | 'speaker_jetpack'
  | 'arm_cannon'
  | 'astro_spear'
  | 'astro_blaster'
  | 'astro_air_shot'
  | 'astro_speakers'
  | 'astro_detach_speakers'
  | 'astro_core'
  | 'astro_spear_throw'
  | 'astro_drop_kick'
  | 'astro_executioner'
  | 'astro_reflect'
  | 'gtx18_punch'
  | 'gtx18_pistols'
  | 'gtx18_lasers'
  | 'gtx18_ram'
  | 'gtx18_shield'
  | 'gtx18_transform'
  | 'gtx18_mech_punch'
  | 'gtx18_mech_eye_lasers'
  | 'gtx18_mech_slam'
  | 'gtx18_mech_shield'
  | 'gtx18_mech_sprint'
  | 'gtx18_im_g_man'
  | 'gtx18_destroy'
  | 'diego_punch'
  | 'diego_dash'
  | 'diego_spin'
  | 'diego_leap'
  | 'diego_dropkick'
  | 'diego_finisher'
  | 'armored_axe'
  | 'armored_blasters'
  | 'armored_sound'
  | 'armored_core'
  | 'armored_speakers'
  | 'armored_axe_spin'
  | 'armored_jetpack'
  | 'armored_charge_shot';

export type InfiniteEnemyRenderType =
  | 'gman4'
  | 'scientist'
  | 'skull'
  | 'detainer'
  | 'astroufo'
  | 'infected_speakerman'
  | 'zombie_utsm'
  | 'astrojuggernaut'
  | 'astroduchess'
  | 'watchman'
  | 'skibidi_human'
  | 'giant_skibidi'
  | 'large_rocket'
  | 'triple_skibidi'
  | 'g_t_1'
  | 'g_t_3';

export interface SpriteRenderOptions {
  angle?: number;
  time?: number;
  walkPhase?: number;
  isMoving?: boolean;
  hitFlash?: number;
  shieldRatio?: number;
  alphaOverride?: number;
  scaleMultiplier?: number;
  titanBattleMode?: boolean;
  gt5BattleMode?: boolean;
  gt5Invisible?: boolean;
  gt5ShieldRushActive?: boolean;
  wmTvClawsOut?: boolean;
  wmTvSlamProgress?: number;
  jeffreyStompProgress?: number;
  jeffreyLasersActive?: boolean;
  jeffreyInterferenceProgress?: number;
  jeffreyVoidActive?: boolean;
  astroAirShotActive?: boolean;
  astroMasteryCoilSpin?: boolean;
  astroCoreBeamActive?: boolean;
  astroSpeakersDetached?: boolean;
  astroSpearMissing?: boolean;
  astroDropKickPhase?: number;
  astroSoundBlastProgress?: number;
  astroReflectActive?: boolean;
  astroBlasterAnim?: number;
  gtX18MechMode?: boolean;
  gtX18LasersActive?: boolean;
  gtX18EyeLasersActive?: boolean;
  gtX18RamActive?: boolean;
  gtX18SprintActive?: boolean;
  gtX18SlamPhase?: number;
  gtX18ImGManActive?: boolean;
  gtX18Collapsed?: boolean;
  gtX18DestroyPhase?: number;
  gtX18DestroyStage?: 'grab' | 'flip' | 'punch_lasers' | 'kick' | 'none';
  zombieUtvmanPhase2?: boolean;
  zombieUtvmanCoreLaserActive?: boolean;
  zombieUtvmanScreamProgress?: number;
  zombieUtvmanTeleportProgress?: number;
  zombieUtvmanTeleportNodes?: Array<{
    startX: number;
    startY: number;
    scatterX: number;
    scatterY: number;
    endX: number;
    endY: number;
    radius: number;
  }>;
  zombieUtvmanSlamAnim?: number;
  zombieUtvmanJumpProgress?: number;
  zombieUtvmanBurrowed?: boolean;
  zombieUtvmanBurrowTimer?: number;
  zombieUtvmanCutsceneProgress?: number;
  grayscale?: boolean;
  sirenAbsorbActive?: boolean;
  sirenBlasterActive?: boolean;
  sirenPowerDrainActive?: boolean;
  sirenCoreLaserActive?: boolean;
  sirenVoidActive?: boolean;
  sirenDrillBurrowed?: boolean;
  sirenTvAbsorbActive?: boolean;
  sirenHideArms?: boolean;
  sirenApocalypseActive?: boolean;
  diegoSpinActive?: boolean;
  diegoLeapPhase?: number;
  diegoDropKickPhase?: number;
  diegoFinisherStage?: 'grab' | 'throw' | 'head_thrust' | 'none';
  speakerCarrierLaserActive?: boolean;
  babyJuggPhase?: boolean;
  babyJuggFallProgress?: number;
  babyJuggLaserActive?: boolean;
  babyJuggWarpStance?: boolean;
  astroCarrierEyeLaserActive?: boolean;
  astroCarrierSweepLaserActive?: boolean;
  astroCarrierSummonAnim?: number;
  astroRushGlow?: number;
  astroLaserActive?: boolean;
  astroBlasterFlash?: number;
  astroLevitating?: boolean;
  astroLeapTilt?: number;
  magnetLaserActive?: boolean;
  magnetCoreLaserActive?: boolean;
  magnetForceFlash?: number;
  armoredCoreLaserActive?: boolean;
  armoredJetpackActive?: boolean;
  armoredSpinActive?: boolean;
  armoredChargeRatio?: number;
  armoredSoundBlastProgress?: number;
  blackClone?: boolean;
  [key: string]: any;
}

interface PartCanvas {
  canvas: HTMLCanvasElement;
  flashCanvas: HTMLCanvasElement;
  pivotX: number;
  pivotY: number;
  localPivotX: number;
  localPivotY: number;
}

type RigArch = 'humanoid' | 'hover_head';

interface SpriteRig {
  arch: RigArch;
  baseW: number;
  baseH: number;
  originX: number;
  originY: number;
  neckY: number;
  waistY: number;
  kneeY: number;
  torsoLeftX: number;
  torsoRightX: number;
  backShoulderX: number;
  frontShoulderX: number;
  shoulderY: number;
  backHipX: number;
  frontHipX: number;
  handOffsetY: number;
  frontGripX: number;
  frontGripY: number;
  backGripX: number;
  backGripY: number;
  head: PartCanvas;
  torso: PartCanvas;
  backArm?: PartCanvas;
  frontArm?: PartCanvas;
  backLeg?: PartCanvas;
  frontLeg?: PartCanvas;
  backThigh?: PartCanvas;
  backShin?: PartCanvas;
  frontThigh?: PartCanvas;
  frontShin?: PartCanvas;
}

interface WatchmanClawsRig {
  leftClaw: PartCanvas;
  rightClaw: PartCanvas;
  baseW: number;
  baseH: number;
}

interface AstroSpeakersRig {
  leftPod: PartCanvas;
  rightPod: PartCanvas;
  baseW: number;
  baseH: number;
}

interface JeffreyRig {
  baseW: number;
  baseH: number;
  originX: number;
  originY: number;
  head: PartCanvas;
  torso: PartCanvas;
  backUpperArm: PartCanvas;
  backForeArm: PartCanvas;
  frontUpperArm: PartCanvas;
  frontForeArm: PartCanvas;
  backThigh: PartCanvas;
  backShin: PartCanvas;
  frontThigh: PartCanvas;
  frontShin: PartCanvas;
  topBackClaw: PartCanvas;
  topFrontClaw: PartCanvas;
  botBackClaw: PartCanvas;
  botFrontClaw: PartCanvas;
}

interface PoseTransform {
  dir: number;
  aimPitch: number;
  drawY: number;
  bodyTilt: number;
  torsoOffsetX: number;
  torsoOffsetY: number;
  torsoScaleX: number;
  headBobY: number;
  headTilt: number;
  headScale: number;
  backArmAngle: number;
  frontArmAngle: number;
  backArmOffsetY: number;
  frontArmOffsetY: number;
  backHipAngle: number;
  backKneeAngle: number;
  backLegOffsetY: number;
  backLegScaleY: number;
  frontHipAngle: number;
  frontKneeAngle: number;
  frontLegOffsetY: number;
  frontLegScaleY: number;
  spinAngle: number | null;
  armsFiring: boolean;
  coreFiring: boolean;
  eyesFiring: boolean;
  chargeRatio: number;
}

interface GtX18Rig {
  isMech: boolean;
  baseW: number;
  baseH: number;
  originX: number;
  originY: number;
  backShoulderX: number;
  frontShoulderX: number;
  shoulderY: number;
  backElbowDx: number;
  frontElbowDx: number;
  upperArmLen: number;
  foreArmLen: number;
  head: PartCanvas;
  torso: PartCanvas;
  backUpperArm: PartCanvas;
  backForeArm: PartCanvas;
  frontUpperArm: PartCanvas;
  frontForeArm: PartCanvas;
  backThigh: PartCanvas;
  backShin: PartCanvas;
  frontThigh: PartCanvas;
  frontShin: PartCanvas;
}

interface ZombieUtvmanPhase2Rig {
  baseW: number;
  baseH: number;
  originX: number;
  originY: number;
  backShoulderX: number;
  frontShoulderX: number;
  shoulderY: number;
  backElbowDx: number;
  frontElbowDx: number;
  upperArmLen: number;
  foreArmLen: number;
  head: PartCanvas;
  torso: PartCanvas;
  backUpperArm: PartCanvas;
  backForeArm: PartCanvas;
  frontUpperArm: PartCanvas;
  frontForeArm: PartCanvas;
  backThigh: PartCanvas;
  backShin: PartCanvas;
  frontThigh: PartCanvas;
  frontShin: PartCanvas;
}

// ONLY the legless side-facing toilet sprite uses hover_head.
// Every other hero, boss, dummy, and infinite wave unit is a full R6 humanoid.
const HOVER_HEAD_SPRITES = new Set<string>(['gman4_old']);

const spriteRigCache = new WeakMap<HTMLCanvasElement, SpriteRig>();
const jeffreyRigCache = new WeakMap<HTMLCanvasElement, JeffreyRig>();
const gtX18RigCache = new WeakMap<HTMLCanvasElement, GtX18Rig>();
const zombieUtvmanPhase2RigCache = new WeakMap<HTMLCanvasElement, ZombieUtvmanPhase2Rig>();
const watchmanClawsCache = new WeakMap<HTMLCanvasElement, WatchmanClawsRig>();
const astroSpeakersCache = new WeakMap<HTMLCanvasElement, AstroSpeakersRig>();

function getSpriteSize(sprite: LoadedSprite, radius: number) {
  const h = radius * 2.52;
  return { w: h * (sprite.width / Math.max(1, sprite.height)), h };
}

function drawGroundShadow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  color = 'rgba(2, 6, 23, 0.52)'
) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y + radius * 0.94, radius * 0.92, radius * 0.32, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawShieldRing(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  ratio: number,
  color: string,
  time: number
) {
  if (ratio <= 0.005) return;
  ctx.save();
  const r = radius * 1.38;
  const pulse = 0.74 + Math.sin(time * 6.5) * 0.14;
  ctx.strokeStyle = color;
  ctx.globalAlpha = Math.min(0.9, 0.35 + ratio * 0.55) * pulse;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.globalAlpha = 0.08 + ratio * 0.1;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function makeFlashCanvas(source: HTMLCanvasElement): HTMLCanvasElement {
  const flash = document.createElement('canvas');
  flash.width = source.width;
  flash.height = source.height;
  const fctx = flash.getContext('2d');
  if (fctx) {
    fctx.drawImage(source, 0, 0);
    fctx.globalCompositeOperation = 'source-atop';
    fctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
    fctx.fillRect(0, 0, flash.width, flash.height);
    fctx.globalCompositeOperation = 'source-over';
  }
  return flash;
}

function sliceRegion(
  data: Uint8ClampedArray,
  srcW: number,
  srcH: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  pivotX: number,
  pivotY: number,
  filter?: (x: number, y: number, r: number, g: number, b: number, a: number) => [number, number, number, number] | null,
  postDraw?: (ctx: CanvasRenderingContext2D, minX: number, minY: number) => void
): PartCanvas {
  const minX = Math.max(0, Math.floor(x0));
  const minY = Math.max(0, Math.floor(y0));
  const maxX = Math.min(srcW - 1, Math.ceil(x1));
  const maxY = Math.min(srcH - 1, Math.ceil(y1));
  const pw = Math.max(1, maxX - minX + 1);
  const ph = Math.max(1, maxY - minY + 1);

  const canvas = document.createElement('canvas');
  canvas.width = pw;
  canvas.height = ph;
  const pctx = canvas.getContext('2d');
  if (pctx) {
    const imgData = pctx.createImageData(pw, ph);
    const out = imgData.data;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const sIdx = (y * srcW + x) * 4;
        const a = data[sIdx + 3];
        if (a <= 8) continue;
        let r = data[sIdx];
        let g = data[sIdx + 1];
        let b = data[sIdx + 2];
        let alpha = a;
        if (filter) {
          const res = filter(x, y, r, g, b, a);
          if (!res) continue;
          [r, g, b, alpha] = res;
        }
        const dIdx = ((y - minY) * pw + (x - minX)) * 4;
        out[dIdx] = r;
        out[dIdx + 1] = g;
        out[dIdx + 2] = b;
        out[dIdx + 3] = alpha;
      }
    }
    pctx.putImageData(imgData, 0, 0);
    if (postDraw) {
      postDraw(pctx, minX, minY);
    }
  }

  return {
    canvas,
    flashCanvas: makeFlashCanvas(canvas),
    pivotX,
    pivotY,
    localPivotX: pivotX - minX,
    localPivotY: pivotY - minY,
  };
}

function sliceByMask(
  data: Uint8ClampedArray,
  srcW: number,
  srcH: number,
  pivotX: number,
  pivotY: number,
  includePixel: (x: number, y: number) => boolean
): PartCanvas {
  let minX = srcW;
  let minY = srcH;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < srcH; y++) {
    for (let x = 0; x < srcW; x++) {
      const a = data[(y * srcW + x) * 4 + 3];
      if (a > 8 && includePixel(x, y)) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    const empty = document.createElement('canvas');
    empty.width = 1;
    empty.height = 1;
    return {
      canvas: empty,
      flashCanvas: empty,
      pivotX,
      pivotY,
      localPivotX: 0,
      localPivotY: 0,
    };
  }

  const pw = maxX - minX + 1;
  const ph = maxY - minY + 1;
  const canvas = document.createElement('canvas');
  canvas.width = pw;
  canvas.height = ph;
  const pctx = canvas.getContext('2d');
  if (pctx) {
    const imgData = pctx.createImageData(pw, ph);
    const out = imgData.data;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const sIdx = (y * srcW + x) * 4;
        const a = data[sIdx + 3];
        if (a <= 8 || !includePixel(x, y)) continue;
        const dIdx = ((y - minY) * pw + (x - minX)) * 4;
        out[dIdx] = data[sIdx];
        out[dIdx + 1] = data[sIdx + 1];
        out[dIdx + 2] = data[sIdx + 2];
        out[dIdx + 3] = a;
      }
    }
    pctx.putImageData(imgData, 0, 0);
  }

  return {
    canvas,
    flashCanvas: makeFlashCanvas(canvas),
    pivotX,
    pivotY,
    localPivotX: pivotX - minX,
    localPivotY: pivotY - minY,
  };
}

function detectHeadBounds(
  data: Uint8ClampedArray,
  w: number,
  neckY: number,
  torsoLeftX: number,
  torsoRightX: number,
  centerX: number
): { headLeftX: number; headRightX: number } {
  const torsoSpan = Math.max(12, torsoRightX - torsoLeftX);
  const maxLeft = Math.max(0, Math.round(centerX - torsoSpan * 0.94));
  const maxRight = Math.min(w - 1, Math.round(centerX + torsoSpan * 0.94));
  const yStart = 0;
  const yEnd = Math.max(yStart + 1, Math.floor(neckY * 0.92));

  let headLeftX = torsoLeftX;
  let headRightX = torsoRightX;

  for (let y = yStart; y <= yEnd; y++) {
    let lx = Math.round(centerX);
    let gap = 0;
    for (let x = Math.round(centerX); x >= maxLeft; x--) {
      if (data[(y * w + x) * 4 + 3] > 28) {
        lx = x;
        gap = 0;
      } else {
        gap++;
        if (gap >= 4) break;
      }
    }
    let rx = Math.round(centerX);
    gap = 0;
    for (let x = Math.round(centerX); x <= maxRight; x++) {
      if (data[(y * w + x) * 4 + 3] > 28) {
        rx = x;
        gap = 0;
      } else {
        gap++;
        if (gap >= 4) break;
      }
    }
    if (lx < headLeftX) headLeftX = lx;
    if (rx > headRightX) headRightX = rx;
  }

  return {
    headLeftX: Math.max(maxLeft, Math.min(torsoLeftX, headLeftX)),
    headRightX: Math.min(maxRight, Math.max(torsoRightX, headRightX)),
  };
}

function getWatchmanClawsRig(sprite: LoadedSprite): WatchmanClawsRig | null {
  const cached = watchmanClawsCache.get(sprite.canvas);
  if (cached) return cached;

  const w = sprite.width;
  const h = sprite.height;
  const ctx = sprite.canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx || w < 8 || h < 8) return null;

  const data = ctx.getImageData(0, 0, w, h).data;
  const midX = Math.round(w * 0.5);
  const leftClaw = sliceByMask(data, w, h, w * 0.34, h * 0.90, (x) => x <= midX);
  const rightClaw = sliceByMask(data, w, h, w * 0.66, h * 0.90, (x) => x > midX);
  const rig: WatchmanClawsRig = {
    leftClaw,
    rightClaw,
    baseW: w,
    baseH: h,
  };
  watchmanClawsCache.set(sprite.canvas, rig);
  return rig;
}

function getAstroSpeakersRig(sprite: LoadedSprite): AstroSpeakersRig | null {
  const cached = astroSpeakersCache.get(sprite.canvas);
  if (cached) return cached;

  const w = sprite.width;
  const h = sprite.height;
  const ctx = sprite.canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx || w < 8 || h < 8) return null;

  const data = ctx.getImageData(0, 0, w, h).data;
  const midX = Math.round(w * 0.5);
  const leftPod = sliceByMask(data, w, h, w * 0.24, h * 0.78, (x) => x <= midX);
  const rightPod = sliceByMask(data, w, h, w * 0.76, h * 0.78, (x) => x > midX);
  const rig: AstroSpeakersRig = {
    leftPod,
    rightPod,
    baseW: w,
    baseH: h,
  };
  astroSpeakersCache.set(sprite.canvas, rig);
  return rig;
}

function getSpriteRig(sprite: LoadedSprite, key: string): SpriteRig | null {
  const cached = spriteRigCache.get(sprite.canvas);
  if (cached) return cached;

  const w = sprite.width;
  const h = sprite.height;
  const ctx = sprite.canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx || w < 8 || h < 8) return null;

  const data = ctx.getImageData(0, 0, w, h).data;
  const bounds = sprite.bounds;
  const neckY = Math.max(4, Math.min(Math.round(h * 0.56), bounds.neckY));
  const waistY = Math.max(neckY + 6, Math.min(Math.round(h * 0.82), bounds.waistY));
  const centerX = Math.max(2, Math.min(w - 3, bounds.centerX));
  const torsoLeftX = Math.max(1, Math.min(centerX - 3, bounds.torsoLeftX));
  const torsoRightX = Math.min(w - 2, Math.max(centerX + 3, bounds.torsoRightX));
  const torsoSpan = Math.max(8, torsoRightX - torsoLeftX);

  const arch: RigArch = HOVER_HEAD_SPRITES.has(key) ? 'hover_head' : 'humanoid';
  const originX = centerX;
  const originY = h * 0.56;

  if (arch === 'hover_head') {
    const headPivotY = neckY;
    const { headLeftX, headRightX } = detectHeadBounds(data, w, neckY, torsoLeftX, torsoRightX, centerX);
    const head = sliceByMask(data, w, h, centerX, headPivotY, (x, y) => {
      return y <= neckY + 3 && x >= headLeftX - 2 && x <= headRightX + 2;
    });
    const torso = sliceByMask(data, w, h, originX, originY, (x, y) => {
      return y >= neckY - 2 || x < headLeftX || x > headRightX;
    });
    const rig: SpriteRig = {
      arch,
      baseW: w,
      baseH: h,
      originX,
      originY,
      neckY,
      waistY,
      kneeY: h,
      torsoLeftX,
      torsoRightX,
      backShoulderX: torsoLeftX,
      frontShoulderX: torsoRightX,
      shoulderY: neckY + 4,
      backHipX: centerX - torsoSpan * 0.25,
      frontHipX: centerX + torsoSpan * 0.25,
      handOffsetY: (waistY - neckY) * 0.5,
      frontGripX: 6,
      frontGripY: (waistY - neckY) * 0.5,
      backGripX: -6,
      backGripY: (waistY - neckY) * 0.5,
      head,
      torso,
    };
    spriteRigCache.set(sprite.canvas, rig);
    return rig;
  }

  const { headLeftX, headRightX } = detectHeadBounds(data, w, neckY, torsoLeftX, torsoRightX, centerX);
  const shoulderY = Math.round(neckY + (waistY - neckY) * 0.22);
  const backShoulderX = Math.max(2, Math.round(torsoLeftX - Math.max(2, torsoSpan * 0.08)));
  const frontShoulderX = Math.min(w - 3, Math.round(torsoRightX + Math.max(2, torsoSpan * 0.08)));
  const backHipX = Math.round((torsoLeftX + centerX) * 0.5);
  const frontHipX = Math.round((torsoRightX + centerX) * 0.5);
  const kneeY = Math.round(waistY + (h - waistY) * 0.48);

  const isHeadPixel = (x: number, y: number) =>
    y <= neckY + 2 && x >= headLeftX - 2 && x <= headRightX + 2;
  const isSiren = key === 'siren_titan';
  const sirenCannonCutoffY = isSiren ? neckY + 1 : -1;

  // Build connected-component arm masks strictly outside [torsoLeftX .. torsoRightX] so arms
  // never tear off upper thighs, flared boots, or leg thrusters (e.g. G-Man 4.0) while still
  // preserving long downward-hanging weapons, claws, and tendrils (e.g. Watchman, Scientist, Juggernaut).
  const backArmMask = new Uint8Array(w * h);
  const frontArmMask = new Uint8Array(w * h);
  const floodQueue = new Int32Array(w * h);

  const buildArmMask = (isLeft: boolean, mask: Uint8Array) => {
    let qHead = 0;
    let qTail = 0;
    const xStart = isLeft ? 0 : torsoRightX + 1;
    const xEnd = isLeft ? torsoLeftX - 1 : w - 1;
    if (xEnd < xStart) return;

    const ySeedStart = isSiren ? sirenCannonCutoffY : 0;
    for (let y = ySeedStart; y <= waistY; y++) {
      for (let x = xStart; x <= xEnd; x++) {
        if (isHeadPixel(x, y) && y <= neckY - 1) continue;
        const idx = y * w + x;
        if (data[idx * 4 + 3] > 8 && !mask[idx]) {
          mask[idx] = 1;
          floodQueue[qTail++] = idx;
        }
      }
    }

    while (qHead < qTail) {
      const idx = floodQueue[qHead++];
      const cx = idx % w;
      const cy = (idx - cx) / w;
      const tryVisit = (nx: number, ny: number) => {
        if (ny < 0 || ny >= h || nx < xStart || nx > xEnd) return;
        if (isSiren && ny < sirenCannonCutoffY) return;
        if (isHeadPixel(nx, ny) && ny <= neckY - 1) return;
        const nidx = ny * w + nx;
        if (!mask[nidx] && data[nidx * 4 + 3] > 8) {
          mask[nidx] = 1;
          floodQueue[qTail++] = nidx;
        }
      };
      tryVisit(cx + 1, cy);
      tryVisit(cx - 1, cy);
      tryVisit(cx, cy + 1);
      tryVisit(cx, cy - 1);
    }

    // Any disconnected outer component below waistY that never touches the leg edge stays with the arm;
    // any outer component attached to the leg edge below waistY stays with the leg.
    const seen = new Uint8Array(w * h);
    for (let y = waistY + 1; y < h; y++) {
      for (let x = xStart; x <= xEnd; x++) {
        const start = y * w + x;
        if (mask[start] || seen[start] || data[start * 4 + 3] <= 8) continue;
        let ch = 0;
        let ct = 0;
        let touchesLeg = false;
        seen[start] = 1;
        floodQueue[ct++] = start;
        while (ch < ct) {
          const ci = floodQueue[ch++];
          const cx = ci % w;
          const cy = (ci - cx) / w;
          if (isLeft ? cx >= torsoLeftX - 1 : cx <= torsoRightX + 1) {
            touchesLeg = true;
          }
          const tryComp = (nx: number, ny: number) => {
            if (ny <= waistY || ny >= h || nx < xStart || nx > xEnd) return;
            const ni = ny * w + nx;
            if (!mask[ni] && !seen[ni] && data[ni * 4 + 3] > 8) {
              seen[ni] = 1;
              floodQueue[ct++] = ni;
            }
          };
          tryComp(cx + 1, cy);
          tryComp(cx - 1, cy);
          tryComp(cx, cy + 1);
          tryComp(cx, cy - 1);
        }
        if (!touchesLeg) {
          for (let k = 0; k < ct; k++) {
            mask[floodQueue[k]] = 1;
          }
        }
      }
    }
  };

  buildArmMask(true, backArmMask);
  buildArmMask(false, frontArmMask);

  const isBackArmPixel = (x: number, y: number) => backArmMask[y * w + x] === 1;
  const isFrontArmPixel = (x: number, y: number) => frontArmMask[y * w + x] === 1;

  const head = sliceByMask(data, w, h, centerX, neckY, isHeadPixel);
  const backArm = sliceByMask(data, w, h, backShoulderX, shoulderY, isBackArmPixel);
  const frontArm = sliceByMask(data, w, h, frontShoulderX, shoulderY, isFrontArmPixel);

  const torso = sliceByMask(data, w, h, centerX, Math.round((neckY + waistY) * 0.5), (x, y) => {
    if (isHeadPixel(x, y) && y <= neckY - 1) return false;
    if (isSiren && y < sirenCannonCutoffY && !isBackArmPixel(x, y) && !isFrontArmPixel(x, y)) {
      return true;
    }
    return y >= neckY - 1 && y <= waistY + 1 && x >= torsoLeftX && x <= torsoRightX;
  });

  const isBackLegPixel = (x: number, y: number) =>
    y >= waistY - 1 &&
    x <= centerX &&
    !isHeadPixel(x, y) &&
    !isBackArmPixel(x, y) &&
    !isFrontArmPixel(x, y);

  const isFrontLegPixel = (x: number, y: number) =>
    y >= waistY - 1 &&
    x >= centerX &&
    !isHeadPixel(x, y) &&
    !isBackArmPixel(x, y) &&
    !isFrontArmPixel(x, y);

  const jointR = Math.max(4, Math.round(torsoSpan * 0.19));
  const inDisk = (x: number, y: number, cx: number, cy: number, r: number) =>
    (x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r;

  const backLeg = sliceByMask(data, w, h, backHipX, waistY, isBackLegPixel);
  const frontLeg = sliceByMask(data, w, h, frontHipX, waistY, isFrontLegPixel);

  const backThigh = sliceByMask(
    data,
    w,
    h,
    backHipX,
    waistY,
    (x, y) => isBackLegPixel(x, y) && (y <= kneeY + 3 || inDisk(x, y, backHipX, kneeY, jointR))
  );
  const backShin = sliceByMask(
    data,
    w,
    h,
    backHipX,
    kneeY,
    (x, y) => isBackLegPixel(x, y) && (y >= kneeY - 3 || inDisk(x, y, backHipX, kneeY, jointR))
  );
  const frontThigh = sliceByMask(
    data,
    w,
    h,
    frontHipX,
    waistY,
    (x, y) => isFrontLegPixel(x, y) && (y <= kneeY + 3 || inDisk(x, y, frontHipX, kneeY, jointR))
  );
  const frontShin = sliceByMask(
    data,
    w,
    h,
    frontHipX,
    kneeY,
    (x, y) => isFrontLegPixel(x, y) && (y >= kneeY - 3 || inDisk(x, y, frontHipX, kneeY, jointR))
  );

  // Measure actual solid fist/hand centroids from arm masks so held weapons sit directly inside the closed fist
  const measureArmGrip = (
    isFront: boolean,
    pivotX: number,
    pivotY: number,
    mask: Uint8Array,
    forearmMode: boolean
  ): { gx: number; gy: number; bottomY: number } => {
    const colStart = isFront ? torsoRightX + 1 : Math.max(0, torsoLeftX - Math.round(torsoSpan * 0.62));
    const colEnd = isFront ? Math.min(w - 1, torsoRightX + Math.round(torsoSpan * 0.62)) : torsoLeftX - 1;
    const maxScanY = forearmMode
      ? Math.min(h - 1, Math.round(waistY + torsoSpan * 0.24))
      : h - 1;

    let maxSolidY = pivotY + 10;
    for (let y = pivotY; y <= maxScanY; y++) {
      const xs = forearmMode ? colStart : isFront ? torsoRightX + 1 : 0;
      const xe = forearmMode ? colEnd : isFront ? w - 1 : torsoLeftX - 1;
      for (let x = xs; x <= xe; x++) {
        const idx = y * w + x;
        if (mask[idx] === 1 && data[idx * 4 + 3] > 140) {
          if (y > maxSolidY) maxSolidY = y;
        }
      }
    }
    if (maxSolidY <= pivotY + 10) {
      for (let y = pivotY; y <= maxScanY; y++) {
        for (let x = isFront ? torsoRightX + 1 : 0; x <= (isFront ? w - 1 : torsoLeftX - 1); x++) {
          const idx = y * w + x;
          if (mask[idx] === 1 && data[idx * 4 + 3] > 28) {
            if (y > maxSolidY) maxSolidY = y;
          }
        }
      }
    }

    const fistTopY = Math.max(pivotY + 6, Math.round(pivotY + (maxSolidY - pivotY) * 0.72));
    const fistBotY = Math.min(maxScanY, maxSolidY);
    let sumX = 0;
    let sumY = 0;
    let cnt = 0;
    const xs = forearmMode ? colStart : isFront ? torsoRightX + 1 : 0;
    const xe = forearmMode ? colEnd : isFront ? w - 1 : torsoLeftX - 1;
    for (let y = fistTopY; y <= fistBotY; y++) {
      for (let x = xs; x <= xe; x++) {
        const idx = y * w + x;
        if (mask[idx] === 1 && data[idx * 4 + 3] > 130) {
          sumX += x;
          sumY += y;
          cnt++;
        }
      }
    }
    if (cnt === 0) {
      for (let y = fistTopY; y <= fistBotY; y++) {
        for (let x = isFront ? torsoRightX + 1 : 0; x <= (isFront ? w - 1 : torsoLeftX - 1); x++) {
          const idx = y * w + x;
          if (mask[idx] === 1 && data[idx * 4 + 3] > 24) {
            sumX += x;
            sumY += y;
            cnt++;
          }
        }
      }
    }

    const fallbackX = isFront ? pivotX + Math.max(4, (w - pivotX) * 0.28) : pivotX - Math.max(4, pivotX * 0.28);
    const fallbackY = pivotY + Math.max(10, (maxSolidY - pivotY) * 0.85);
    const gx = (cnt > 0 ? sumX / cnt : fallbackX) - pivotX;
    const gy = (cnt > 0 ? sumY / cnt : fallbackY) - pivotY;
    return { gx, gy, bottomY: maxSolidY };
  };

  const frontFist = measureArmGrip(true, frontShoulderX, shoulderY, frontArmMask, true);
  const backMuzzle = measureArmGrip(false, backShoulderX, shoulderY, backArmMask, false);
  const frontFull = measureArmGrip(true, frontShoulderX, shoulderY, frontArmMask, false);
  const maxArmY = Math.max(frontFull.bottomY, backMuzzle.bottomY);

  const rig: SpriteRig = {
    arch,
    baseW: w,
    baseH: h,
    originX,
    originY,
    neckY,
    waistY,
    kneeY,
    torsoLeftX,
    torsoRightX,
    backShoulderX,
    frontShoulderX,
    shoulderY,
    backHipX,
    frontHipX,
    handOffsetY: Math.max(10, (maxArmY - shoulderY) * 0.85),
    frontGripX: frontFist.gx,
    frontGripY: frontFist.gy,
    backGripX: backMuzzle.gx,
    backGripY: backMuzzle.gy,
    head,
    torso,
    backArm,
    frontArm,
    backLeg,
    frontLeg,
    backThigh,
    backShin,
    frontThigh,
    frontShin,
  };
  spriteRigCache.set(sprite.canvas, rig);
  return rig;
}

function drawPart(
  ctx: CanvasRenderingContext2D,
  part: PartCanvas,
  originX: number,
  originY: number,
  angle: number,
  hitFlash: boolean,
  offsetX = 0,
  offsetY = 0,
  scaleX = 1,
  scaleY = 1
) {
  if (part.canvas.width <= 1 && part.canvas.height <= 1) return;
  ctx.save();
  ctx.translate(part.pivotX - originX + offsetX, part.pivotY - originY + offsetY);
  if (angle !== 0) ctx.rotate(angle);
  if (scaleX !== 1 || scaleY !== 1) ctx.scale(scaleX, scaleY);
  const img = hitFlash ? part.flashCanvas : part.canvas;
  ctx.drawImage(img, -part.localPivotX, -part.localPivotY);
  ctx.restore();
}

function drawHumanoidLegs(
  ctx: CanvasRenderingContext2D,
  rig: SpriteRig,
  pose: PoseTransform,
  hitFlash: boolean,
  articulatedKnees: boolean
) {
  if (rig.arch !== 'humanoid') return;
  const ox = rig.originX;
  const oy = rig.originY;
  const legScaleBase = rig.baseH / 120;

  // Back leg
  if (articulatedKnees && rig.backThigh && rig.backShin && rig.backThigh.canvas.width > 1 && rig.backShin.canvas.width > 1) {
    ctx.save();
    ctx.translate(rig.backThigh.pivotX - ox, rig.backThigh.pivotY - oy + pose.backLegOffsetY * legScaleBase);
    ctx.rotate(pose.backHipAngle);
    ctx.scale(1, pose.backLegScaleY);
    ctx.drawImage(
      hitFlash ? rig.backThigh.flashCanvas : rig.backThigh.canvas,
      -rig.backThigh.localPivotX,
      -rig.backThigh.localPivotY
    );
    ctx.translate(0, rig.kneeY - rig.waistY);
    ctx.rotate(pose.backKneeAngle);
    ctx.drawImage(
      hitFlash ? rig.backShin.flashCanvas : rig.backShin.canvas,
      -rig.backShin.localPivotX,
      -rig.backShin.localPivotY
    );
    ctx.restore();
  } else if (rig.backLeg) {
    drawPart(
      ctx,
      rig.backLeg,
      ox,
      oy,
      pose.backHipAngle,
      hitFlash,
      0,
      pose.backLegOffsetY * legScaleBase,
      1,
      pose.backLegScaleY
    );
  }

  // Front leg
  if (articulatedKnees && rig.frontThigh && rig.frontShin && rig.frontThigh.canvas.width > 1 && rig.frontShin.canvas.width > 1) {
    ctx.save();
    ctx.translate(rig.frontThigh.pivotX - ox, rig.frontThigh.pivotY - oy + pose.frontLegOffsetY * legScaleBase);
    ctx.rotate(pose.frontHipAngle);
    ctx.scale(1, pose.frontLegScaleY);
    ctx.drawImage(
      hitFlash ? rig.frontThigh.flashCanvas : rig.frontThigh.canvas,
      -rig.frontThigh.localPivotX,
      -rig.frontThigh.localPivotY
    );
    ctx.translate(0, rig.kneeY - rig.waistY);
    ctx.rotate(pose.frontKneeAngle);
    ctx.drawImage(
      hitFlash ? rig.frontShin.flashCanvas : rig.frontShin.canvas,
      -rig.frontShin.localPivotX,
      -rig.frontShin.localPivotY
    );
    ctx.restore();
  } else if (rig.frontLeg) {
    drawPart(
      ctx,
      rig.frontLeg,
      ox,
      oy,
      pose.frontHipAngle,
      hitFlash,
      0,
      pose.frontLegOffsetY * legScaleBase,
      1,
      pose.frontLegScaleY
    );
  }
}

function solvePose(
  y: number,
  radius: number,
  opts: SpriteRenderOptions,
  isEnemy: boolean
): PoseTransform {
  const angle = opts.angle ?? 0;
  const t = opts.time ?? 0;
  const dir = Math.cos(angle) < 0 ? -1 : 1;
  // Local vertical pitch after dir-flip: -0.82 (up) .. +0.82 (down)
  const rawPitch = Math.atan2(Math.sin(angle), Math.max(0.18, Math.abs(Math.cos(angle))));
  const aimPitch = Math.max(-0.82, Math.min(0.82, rawPitch));
  const aimArmAngle = -Math.PI * 0.5 + aimPitch;

  const walkPhase = opts.walkPhase ?? t * 10;
  const isMoving = !!opts.isMoving;
  const swing = opts.attackSwing ?? 0;
  const cast = opts.castAnim ?? 0;
  const kind = String(opts.attackKind ?? 'none');
  const isDashing =
    !!opts.isDashing ||
    !!opts.titanRushActive ||
    !!opts.speakerJetpackActive ||
    !!opts.armoredJetpackActive ||
    !!opts.gt5ShieldRushActive ||
    !!opts.execAstroSpeedActive;

  const spinning =
    !!opts.tvmanSpinActive ||
    !!opts.speakerSpinActive ||
    !!opts.armoredSpinActive ||
    !!opts.mafiaSpinActive ||
    !!opts.titanHammerSpin ||
    !!opts.juggSpinActive ||
    !!opts.diegoSpinActive ||
    (opts.diegoLeapPhase ?? 0) > 0;

  const idleBreath = Math.sin(t * 2.8);
  const idleLag = Math.sin(t * 2.8 - 0.65);

  const pcmanStomp = opts.stompProgress ?? 0;
  const gt5Slam = opts.gt5SlamPhase ?? 0;
  const fallProg = Math.max(
    opts.astroFallProgress ?? 0,
    opts.duchessFallProgress ?? 0,
    opts.babyJuggFallProgress ?? 0
  );
  const slamProg = Math.max(
    opts.wmTvSlamProgress ?? 0,
    opts.doomSlamProgress ?? 0,
    opts.tvmanSlamProgress ?? 0
  );
  const soundProg = Math.max(
    opts.speakerSoundBlastProgress ?? 0,
    opts.astroSoundBlastProgress ?? 0,
    opts.armoredSoundBlastProgress ?? 0,
    opts.execSoundBlastAnim ?? 0,
    opts.scientistSpeakerAnim ?? 0
  );
  const chargeWindup = Math.max(opts.chargeTelegraph ?? 0, opts.juggRamWindup ?? 0);
  const laserCharge = Math.max(
    opts.laserWindup ?? 0,
    opts.execScytheLaserCharge ?? 0,
    opts.duchessRingWindup ?? 0
  );
  const stunned = !!opts.juggStunned || !!opts.doomStunned;

  // Vertical stride lift / jump (NO squash/stretch!)
  let liftY = isMoving ? Math.abs(Math.sin(walkPhase)) * (radius * 0.13) : 0;
  if (pcmanStomp >= 0.44 && pcmanStomp < 0.92) {
    const u = (pcmanStomp - 0.44) / 0.48;
    liftY += Math.sin(u * Math.PI) * radius * 0.42;
  } else if (gt5Slam > 0) {
    liftY += Math.sin(gt5Slam * Math.PI) * radius * 0.48;
  } else if (opts.astroAirShotActive) {
    liftY += radius * 0.56 + Math.sin(t * 14) * radius * 0.06;
  } else if ((opts.astroDropKickPhase ?? 0) > 0 || (opts.diegoDropKickPhase ?? 0) > 0) {
    const dp = Math.max(opts.astroDropKickPhase ?? 0, opts.diegoDropKickPhase ?? 0);
    liftY += radius * (dp < 0.35 ? (dp / 0.35) * 0.45 : 0.54);
  } else if ((opts.diegoLeapPhase ?? 0) > 0) {
    const lp = opts.diegoLeapPhase ?? 0;
    liftY += Math.sin(lp * Math.PI) * radius * 0.78;
  }
  const drawY = y - liftY + (fallProg > 0 ? fallProg * radius * 0.36 : 0);

  // Rigid-part torso translation & counter-twist (zero squash-stretch distortion)
  const stride = isMoving ? Math.sin(walkPhase) : 0;
  const backLift = isMoving ? Math.max(0, Math.cos(walkPhase)) : 0;
  const frontLift = isMoving ? Math.max(0, -Math.cos(walkPhase)) : 0;

  let bodyTilt = isMoving
    ? 0.095 + Math.cos(walkPhase * 2) * 0.032
    : idleBreath * 0.025;
  let torsoOffsetX = isMoving ? stride * 1.35 : 0;
  let torsoOffsetY = isMoving ? -Math.abs(stride) * 0.7 : -idleBreath * 0.95;
  let torsoScaleX = isMoving ? 1 - Math.abs(stride) * 0.05 : 1;

  let headBobY = isMoving ? -backLift * 0.9 - frontLift * 0.9 : -idleLag * 1.15;
  let headTilt = isMoving
    ? -0.04 + Math.sin(walkPhase) * 0.05
    : idleLag * 0.045;
  let headScale = 1;

  // Articulated 2.5D stride: alternating step lift, knee flexion, and leg separation
  let backHipAngle = isMoving ? stride * 0.44 : 0.055;
  let backKneeAngle = isMoving ? backLift * 0.82 : 0.05;
  let backLegOffsetY = isMoving ? -backLift * 3.8 : 0;
  let backLegScaleY = isMoving ? 1 - backLift * 0.14 : 1;

  let frontHipAngle = isMoving ? -stride * 0.44 : -0.055;
  let frontKneeAngle = isMoving ? frontLift * 0.82 : 0.05;
  let frontLegOffsetY = isMoving ? -frontLift * 3.8 : 0;
  let frontLegScaleY = isMoving ? 1 - frontLift * 0.14 : 1;

  // Fighting stance arms when idle; brisk counter-swing when moving
  let backArmAngle = isMoving
    ? -stride * 0.56 + 0.06
    : 0.1 + Math.sin(t * 2.4) * 0.08;
  let frontArmAngle = isMoving
    ? stride * 0.56 - 0.08
    : -0.14 - Math.sin(t * 2.4 + 0.5) * 0.08;
  let backArmOffsetY = isMoving ? 0 : idleBreath * 0.9;
  let frontArmOffsetY = isMoving ? 0 : idleLag * 0.9;

  // Stunned / Kneeling droop
  if (stunned) {
    bodyTilt = 0.14 + Math.sin(t * 6.5) * 0.08;
    headTilt = 0.36 + Math.sin(t * 8.5) * 0.09;
    backArmAngle = 0.28 + Math.sin(t * 5) * 0.1;
    frontArmAngle = 0.26 - Math.sin(t * 5) * 0.1;
    backHipAngle = -0.12;
    frontHipAngle = 0.12;
    backKneeAngle = 0.28;
    frontKneeAngle = 0.28;
  }

  // Ram / Rush Charge Windup (coil back)
  if (chargeWindup > 0.02) {
    bodyTilt = -0.24 * chargeWindup;
    headTilt = 0.18 * chargeWindup;
    torsoOffsetX -= 2.2 * chargeWindup;
    backArmAngle = 0.68 * chargeWindup;
    frontArmAngle = -0.42 * chargeWindup;
    backHipAngle = -0.34 * chargeWindup;
    frontHipAngle = 0.36 * chargeWindup;
    backKneeAngle = 0.48 * chargeWindup;
    frontKneeAngle = 0.6 * chargeWindup;
  }

  // Dashing / Rocket / Jetpack Lunge
  if (isDashing && !spinning) {
    bodyTilt = 0.28;
    headTilt = -0.18 + aimPitch * 0.22;
    torsoOffsetX = 2.0;
    backHipAngle = -0.48;
    frontHipAngle = -0.24;
    backKneeAngle = 0.62;
    frontKneeAngle = 0.46;
    backArmAngle = 0.68;
    frontArmAngle = opts.gt5ShieldRushActive ? aimArmAngle : 0.56;
  }

  // Spinning Cyclone Attacks
  let spinAngle: number | null = null;
  if (spinning) {
    spinAngle = t * (opts.juggSpinActive ? 18 : 19);
    backArmAngle = 1.32;
    frontArmAngle = -1.32;
    torsoScaleX = 0.96;
  }

  // Classify active beam / weapon firing modes
  const coreBeamPose =
    !!opts.isFlaming ||
    !!opts.coreLaserActive ||
    !!opts.tvmanCoreLaserActive ||
    !!opts.speakerCoreLaserActive ||
    !!opts.armoredCoreLaserActive ||
    !!opts.astroCoreBeamActive ||
    !!opts.drillCoreBeamActive ||
    !!opts.wmTvCoreBeamActive ||
    !!opts.zombieLaserActive ||
    !!opts.sirenCoreLaserActive ||
    (!!opts.infectedLaserActive && !opts.infectedGt3Phase) ||
    (opts.doomCoreShotAnim ?? 0) > 0.08 ||
    kind === 'core_laser' ||
    kind === 'tv_core_laser' ||
    kind === 'tv_core_orb' ||
    kind === 'injured_core_laser' ||
    kind === 'injured_titan_core_flame' ||
    kind === 'utsm_core_laser' ||
    kind === 'armored_core' ||
    kind === 'astro_core' ||
    kind === 'injured_speakerman_core_laser' ||
    kind === 'drill_core_beam' ||
    kind === 'wm_tv_core_beam' ||
    kind === 'wm_tv_core_shot' ||
    kind === 'gt5_core_shot' ||
    kind === 'siren_core_laser' ||
    kind === 'siren_acid' ||
    kind === 'siren_titan_fire' ||
    kind === 'blue_flame';

  const eyeLaserPose =
    !!opts.detainerRedEyeLaserActive ||
    !!opts.juggLaserActive ||
    !!opts.astroLaserActive ||
    !!opts.duchessEyeLasersActive ||
    kind === 'gt5_head_blasters';

  // Weapons mounted on shoulders/dorsal spine/head rather than lower humanoid hands
  const dorsalTurretPose =
    !!opts.upgradeScientistLaserActive ||
    !!opts.mafiaLasersActive ||
    !!opts.scientistLaserActive ||
    !!opts.duchessLasersActive ||
    kind === 'usc_laser' ||
    kind === 'mafia_lasers' ||
    kind === 'shoulder_orbs' ||
    kind === 'gt5_battle_lasers' ||
    (!!opts.gt5LaserActive && (!!opts.gt5BattleMode || !!opts.gt5HideLeftArm));

  // Weapons mounted exclusively on backArm (left/back cannon, Detainer claw on injured_titan, Juggernaut red cannon, Astro Speaker blaster, Siren Blaster)
  const backArmCast =
    !!opts.injuredDualLaserActive ||
    !!opts.astroAirShotActive ||
    !!opts.sirenBlasterActive ||
    (opts.astroBlasterAnim ?? 0) > 0.05 ||
    (opts.juggMegaShotAnim ?? 0) > 0.05 ||
    kind === 'injured_titan_dual_laser' ||
    kind === 'injured_cannon_shot' ||
    kind === 'astro_blaster' ||
    kind === 'astro_air_shot' ||
    kind === 'siren_blaster';

  const dualArmCast =
    !dorsalTurretPose &&
    !backArmCast &&
    (!!opts.mafiaAcidSprayActive ||
      !!opts.gt5LaserActive ||
      !!opts.gt5ArmLaserActive ||
      !!opts.detainerLaserActive ||
      !!opts.gmanLaserActive ||
      (!!opts.infectedLaserActive && !!opts.infectedGt3Phase) ||
      kind === 'hand_lasers' ||
      kind === 'teal_orbs' ||
      kind === 'blue_orbs' ||
      kind === 'utsm_blasters' ||
      kind === 'armored_blasters' ||
      kind === 'armored_charge_shot' ||
      (opts.armoredChargeRatio ?? 0) > 0 ||
      kind === 'injured_speakerman_blasters' ||
      kind === 'gt5_lasers' ||
      kind === 'mafia_acid_spray' ||
      kind === 'mafia_acid_shot' ||
      kind === 'mafia_acid_spam' ||
      kind === 'lasers');

  const singleArmCast =
    !dorsalTurretPose &&
    !backArmCast &&
    ((opts.astroBlasterAnim ?? 0) > 0.05 ||
      (opts.doomBlasterAnim ?? 0) > 0.05 ||
      (opts.wmTvBlasterAnim ?? 0) > 0.05 ||
      !!opts.execScytheLaserActive ||
      kind === 'arm_cannon' ||
      kind === 'titan_arm_cannon' ||
      kind === 'wm_tv_blaster' ||
      kind === 'clock_yellow_blaster' ||
      kind === 'clock_red_blaster' ||
      kind === 'clock_green_blaster' ||
      kind === 'clock_shurikens' ||
      kind === 'injured_titan_energy_shot' ||
      kind === 'scythe_laser');

  const isWeaponThrow =
    kind === 'scythe_throw' ||
    kind === 'hammer_throw' ||
    kind === 'astro_spear_throw';

  let armsFiring = false;
  let coreFiring = false;
  let eyesFiring = false;
  const chargeRatio = Math.max(chargeWindup, laserCharge);

  // Laser Windup Preparation (arms/head aim toward target + tense stance)
  if (laserCharge > 0.02) {
    const w = Math.min(1, laserCharge);
    bodyTilt = -0.14 * w;
    headTilt = aimPitch * 0.45 * w;
    backHipAngle = -0.24 * w;
    frontHipAngle = 0.26 * w;
    backKneeAngle = 0.25 * w;
    frontKneeAngle = 0.25 * w;
    if ((opts.execScytheLaserCharge ?? 0) > 0.02) {
      // Executioner raises scythe overhead to charge the cross
      frontArmAngle = -Math.PI + 0.22 + Math.sin(t * 28) * 0.04;
      backArmAngle = -2.05 * w;
      bodyTilt = -0.15 * w;
    } else if (opts.duchessRingWindup) {
      backArmAngle = -2.05 * w;
      frontArmAngle = -2.05 * w;
    } else if (!eyeLaserPose && !dorsalTurretPose) {
      frontArmAngle = frontArmAngle * (1 - w) + aimArmAngle * w;
      backArmAngle = backArmAngle * (1 - w) + (aimArmAngle + 0.14) * w;
    }
  }

  // Active Core Beam / Flame Thrower (thrust chest forward, pull both arms back & wide)
  if (coreBeamPose) {
    coreFiring = true;
    const pulse = Math.sin(t * 28);
    bodyTilt = -0.16 + pulse * 0.025;
    torsoOffsetX = 2.4;
    torsoScaleX = 1.05;
    headTilt = -0.14 + aimPitch * 0.25;
    backArmAngle = 0.78 + pulse * 0.06;
    frontArmAngle = 0.74 - pulse * 0.06;
    backHipAngle = -0.25;
    frontHipAngle = 0.26;
    backKneeAngle = 0.24;
    frontKneeAngle = 0.22;
  } else if (eyeLaserPose) {
    // Active Eye Lasers / Head Blasters: head locks onto aim angle with high-energy recoil
    eyesFiring = true;
    const jitter = Math.sin(t * 36) * 0.04;
    bodyTilt = -0.07;
    headTilt = aimPitch * 0.62 + jitter;
    headScale = 1.06;
    backArmAngle = 0.32 + jitter;
    frontArmAngle = 0.34 - jitter;
  } else if (dorsalTurretPose) {
    // Dorsal / shoulder cannons firing: brace chest forward & stabilize arms
    armsFiring = true;
    const recoil = Math.sin(t * 32) * 0.035;
    bodyTilt = -0.08 + recoil;
    headTilt = aimPitch * 0.42;
    torsoOffsetX = 1.5;
    backArmAngle = 0.42 + recoil;
    frontArmAngle = -0.34 - recoil;
  } else if (backArmCast) {
    // Back-arm mounted cannons (Injured Titan claw, Injured TVMan cannon, Juggernaut red cannon)
    armsFiring = true;
    const recoil = Math.sin(t * 34) * 0.065;
    backArmAngle = aimArmAngle + recoil;
    backArmOffsetY = -1.4;
    frontArmAngle = 0.38;
    torsoOffsetX = 1.6;
    torsoScaleX = 0.94;
    bodyTilt = -0.06;
    headTilt = aimPitch * 0.42;
  } else if (isWeaponThrow) {
    // Throwing scythe / hammer forward follow-through
    const p = Math.max(0, Math.min(1, 1 - cast));
    const s = Math.sin(Math.min(1, p * 1.4) * Math.PI);
    frontArmAngle = aimArmAngle + (p < 0.25 ? -1.4 : 0.65 * s);
    backArmAngle = 0.55;
    bodyTilt = p < 0.25 ? -0.18 : 0.24 * s;
    torsoOffsetX = 2.4 * s;
  } else if (dualArmCast || singleArmCast || !!opts.playerLaserActive || cast > 0.05) {
    // Aiming & firing arm cannons / blasters / claw lasers along aimPitch
    const aimPower = dualArmCast || singleArmCast || !!opts.playerLaserActive ? 1 : Math.min(1, cast * 1.45);
    const recoil = Math.sin(t * 34) * 0.065 * aimPower;
    armsFiring = aimPower > 0.55;
    frontArmAngle = frontArmAngle * (1 - aimPower) + (aimArmAngle + recoil) * aimPower;
    frontArmOffsetY = -1.5 * aimPower;
    if (dualArmCast || !!opts.playerLaserActive) {
      backArmAngle = backArmAngle * (1 - aimPower) + (aimArmAngle - 0.12 - recoil) * aimPower;
      backArmOffsetY = -1.0 * aimPower;
      torsoOffsetX = 1.2 * aimPower;
    } else {
      backArmAngle = backArmAngle * (1 - aimPower) + 0.42 * aimPower;
      torsoScaleX = 1 - 0.07 * aimPower;
      torsoOffsetX = 1.8 * aimPower;
    }
    bodyTilt = -0.05 * aimPower;
    headTilt = aimPitch * 0.42 * aimPower;
  }

  // Scientist green acid dorsal left claw cast
  if ((opts.scientistAcidAnim ?? 0) > 0.05) {
    const snap = Math.sin((1 - opts.scientistAcidAnim) * Math.PI);
    bodyTilt = -0.1 * snap;
    headTilt = aimPitch * 0.35;
    armsFiring = true;
  }

  // Skull acid telegraph & active vomit spray
  if ((opts.acidTelegraph ?? 0) > 0.05) {
    const w = opts.acidTelegraph ?? 0;
    bodyTilt = -0.22 * w;
    headTilt = -0.36 * w + Math.sin(t * 34) * 0.06;
    headScale = 1 + 0.08 * w;
    backArmAngle = 0.45 * w;
    frontArmAngle = 0.45 * w;
  }
  if (opts.skullVomitActive) {
    bodyTilt = 0.24;
    headTilt = 0.28 + Math.sin(t * 44) * 0.12;
    headScale = 1.1;
    backArmAngle = 0.52;
    frontArmAngle = 0.52;
  }

  // PCMan Keyboard typing -> knee raise -> stomp sequence
  if (pcmanStomp > 0) {
    if (pcmanStomp < 0.44) {
      frontArmAngle = -1.35 + Math.sin(t * 48) * 0.16;
      backArmAngle = -0.32 + Math.sin(t * 22) * 0.08;
      bodyTilt = 0.07;
      headTilt = 0.16;
      backKneeAngle = 0.18;
      frontKneeAngle = 0.18;
    } else if (pcmanStomp < 0.85) {
      const u = Math.min(1, (pcmanStomp - 0.44) / 0.35);
      frontHipAngle = -0.88 * u;
      frontKneeAngle = 1.18 * u;
      backArmAngle = -0.92 * u;
      frontArmAngle = -1.08 * u;
      bodyTilt = -0.14 * u;
      headTilt = -0.1 * u;
    } else {
      const u = Math.min(1, (pcmanStomp - 0.85) / 0.15);
      frontHipAngle = -0.88 * (1 - u) + 0.16 * u;
      frontKneeAngle = 1.18 * (1 - u) + 0.2 * u;
      bodyTilt = 0.26 * u;
      backArmAngle = 0.52 * u;
      frontArmAngle = 0.48 * u;
    }
  }

  // Titan Mode Switch dramatic power stance
  if ((opts.titanModeSwitchProgress ?? 0) > 0.02) {
    const sw = Math.sin(Math.min(1, opts.titanModeSwitchProgress ?? 0) * Math.PI);
    backArmAngle = -1.55 * sw;
    frontArmAngle = -1.65 * sw;
    bodyTilt = -0.18 * sw;
    headTilt = -0.22 * sw;
  }

  // TV Screen / Hypnosis Mode
  if (opts.tvmanScreenActive || opts.wmTvRedScreenActive || opts.soundScreenActive || opts.rtxActive) {
    backArmAngle = -1.85;
    frontArmAngle = -1.75;
    headTilt = aimPitch * 0.25 + Math.sin(t * 16) * 0.05;
    headScale = 1.12;
    bodyTilt = -0.08;
  }

  // Sound Blast / Sonic Scream (2-stage gather -> wide chest roar)
  if (soundProg > 0) {
    if (soundProg < 0.22) {
      const p = soundProg / 0.22;
      backArmAngle = 0.45 * p;
      frontArmAngle = -0.45 * p;
      bodyTilt = 0.14 * p;
      headTilt = 0.12 * p;
    } else {
      const p = (soundProg - 0.22) / 0.78;
      const vib = Math.sin(p * Math.PI * 8);
      backArmAngle = -2.05 + vib * 0.22;
      frontArmAngle = -2.05 - vib * 0.22;
      bodyTilt = -0.16 + vib * 0.07;
      headTilt = -0.22 + vib * 0.12;
      headScale = 1.09;
    }
  }

  // Absorb / Reflect / Energy Shield Stance
  if (
    opts.injuredAbsorbActive ||
    (opts.tvmanClawAbsorb ?? 0) > 0.05 ||
    opts.execEnergyBlockActive ||
    opts.upgradeScientistReflectActive ||
    opts.astroReflectActive ||
    opts.sirenAbsorbActive ||
    opts.sirenTvAbsorbActive ||
    kind === 'titan_shield' ||
    kind === 'gt5_shield' ||
    kind === 'wm_tv_shield' ||
    kind === 'injured_shield' ||
    kind === 'astro_reflect' ||
    kind === 'siren_genesis_core' ||
    kind === 'siren_tv_absorb'
  ) {
    frontArmAngle = aimArmAngle + 0.18;
    backArmAngle = -0.75;
    bodyTilt = -0.05;
    torsoScaleX = 0.94;
  }

  // Siren Titan Power Drain front-claw neck-lift stance
  if (opts.sirenPowerDrainActive || kind === 'siren_power_drain') {
    frontArmAngle = aimArmAngle - 0.15;
    backArmAngle = 0.35;
    bodyTilt = 0.08;
    headTilt = aimPitch * 0.25;
  }

  // Astro Titan Speaker Man & Diego Flying Drop-Kick pose
  if ((opts.astroDropKickPhase ?? 0) > 0 || (opts.diegoDropKickPhase ?? 0) > 0) {
    const dp = Math.max(opts.astroDropKickPhase ?? 0, opts.diegoDropKickPhase ?? 0);
    if (dp < 0.35) {
      const u = dp / 0.35;
      bodyTilt = -0.32 * u;
      frontHipAngle = -0.78 * u;
      frontKneeAngle = 1.15 * u;
      backHipAngle = 0.28 * u;
      backArmAngle = 0.58 * u;
      frontArmAngle = -0.68 * u;
    } else {
      bodyTilt = -0.68;
      headTilt = 0.35 + aimPitch * 0.2;
      frontHipAngle = -0.95;
      frontKneeAngle = 0.04;
      backHipAngle = -0.25;
      backKneeAngle = 0.92;
      backArmAngle = 0.72;
      frontArmAngle = 0.62;
    }
  }

  // Diego Crimson Finisher sequence poses
  if (opts.diegoFinisherStage === 'grab') {
    frontArmAngle = aimArmAngle - 0.14;
    backArmAngle = aimArmAngle + 0.14;
    bodyTilt = 0.22;
    headTilt = aimPitch * 0.25;
  } else if (opts.diegoFinisherStage === 'throw') {
    frontArmAngle = -1.65;
    backArmAngle = -1.35;
    bodyTilt = -0.24;
    torsoOffsetX = -2.2;
  } else if (opts.diegoFinisherStage === 'head_thrust') {
    frontArmAngle = aimArmAngle;
    backArmAngle = 0.72;
    bodyTilt = 0.34;
    torsoOffsetX = 3.2;
    headTilt = aimPitch * 0.2;
  }

  // Teleport Grab / Injured Titan "You're Mine" Sequence
  if (opts.upgradeScientistGrabActive) {
    frontArmAngle = aimArmAngle;
    backArmAngle = aimArmAngle - 0.2;
    bodyTilt = 0.16;
  }
  if ((opts.youAreMineProgress ?? 0) > 0) {
    const yp = opts.youAreMineProgress ?? 0;
    if (yp < 0.25) {
      // Grabbing & hoisting target with Detainer claw (backArm)
      const u = yp / 0.25;
      backArmAngle = -1.75 * u;
      frontArmAngle = -0.38 * u;
      bodyTilt = -0.12 * u;
    } else if (yp < 0.5) {
      // Slamming target down
      const u = (yp - 0.25) / 0.25;
      backArmAngle = -1.75 + u * 2.65;
      frontArmAngle = -0.38 + u * 0.9;
      bodyTilt = -0.12 + u * 0.38;
    } else {
      // Phase 2 dual shoulder laser roast while holding pinned with claw!
      armsFiring = true;
      bodyTilt = -0.12;
      headTilt = aimPitch * 0.4;
      backArmAngle = 0.42 + Math.sin(t * 28) * 0.04;
      frontArmAngle = 0.62 - Math.sin(t * 28) * 0.04;
    }
  }

  // DrillMan rapid alternating drill punches
  if (opts.drillPunching || kind === 'drill_punch') {
    const jab = Math.sin(t * 42);
    frontArmAngle = aimArmAngle + jab * 0.42;
    backArmAngle = aimArmAngle - jab * 0.42;
    torsoScaleX = 1 - Math.abs(jab) * 0.08;
    torsoOffsetX = 2.0;
    bodyTilt = 0.18;
  }

  // Heavy Overhead Slams vs Wide Weapon Slashes vs Snappy Punches
  const isHeavySlam =
    slamProg > 0 ||
    gt5Slam > 0 ||
    kind === 'titan_hammer_hit' ||
    kind === 'gt5_slam' ||
    kind === 'gt5_ground_slam' ||
    kind === 'tv_sword_slam' ||
    kind === 'tv_hand_slam' ||
    kind === 'smash';

  const isWeaponSlash =
    kind === 'scythe_slash' ||
    kind === 'scythe' ||
    kind === 'tv_sword' ||
    kind === 'tv_sword_slash' ||
    kind === 'gt5_sword' ||
    kind === 'utsm_knife' ||
    kind === 'speaker_knife' ||
    kind === 'injured_speakerman_knife_stab' ||
    kind === 'armored_axe' ||
    kind === 'astro_spear' ||
    kind === 'wm_tv_sword' ||
    kind === 'wm_tv_sweep' ||
    (opts.doomSwordSlashAnim ?? 0) > 0.05;

  if (slamProg > 0) {
    if (slamProg < 0.62) {
      const p = slamProg / 0.62;
      frontArmAngle = -0.35 - p * 2.1;
      backArmAngle = -0.25 - p * 1.1;
      bodyTilt = -0.2 * p;
      headTilt = -0.18 * p;
    } else {
      const p = (slamProg - 0.62) / 0.38;
      frontArmAngle = -2.45 + Math.sin(p * Math.PI * 0.5) * 3.55;
      backArmAngle = -1.35 + p * 1.85;
      bodyTilt = -0.2 + p * 0.52;
      headTilt = p * 0.22;
      backKneeAngle = 0.35 * p;
      frontKneeAngle = 0.35 * p;
    }
  } else if (gt5Slam > 0) {
    if (gt5Slam < 0.45) {
      const p = gt5Slam / 0.45;
      frontArmAngle = -0.4 - p * 1.95;
      backArmAngle = -0.4 - p * 1.95;
      bodyTilt = -0.2 * p;
    } else {
      const p = Math.min(1, (gt5Slam - 0.45) / 0.55);
      frontArmAngle = -2.35 + p * 3.15;
      backArmAngle = -2.35 + p * 3.15;
      bodyTilt = -0.2 + p * 0.48;
      backKneeAngle = 0.35 * p;
      frontKneeAngle = 0.35 * p;
    }
  } else if (swing > 0) {
    const p = Math.max(0, Math.min(1, 1 - swing));
    if (isHeavySlam) {
      if (p < 0.32) {
        const w = p / 0.32;
        frontArmAngle = -0.3 - w * 2.15;
        backArmAngle = -0.2 - w * 1.0;
        bodyTilt = -0.2 * w;
        headTilt = -0.15 * w;
      } else {
        const s = Math.sin(((p - 0.32) / 0.68) * Math.PI * 0.65);
        frontArmAngle = -2.45 + s * 3.55;
        backArmAngle = -1.2 + s * 1.9;
        bodyTilt = -0.2 + s * 0.5;
        headTilt = s * 0.2;
      }
    } else if (kind === 'siren_sword' || kind === 'siren_sword_slash') {
      // Siren Titan's green sword is mounted on backArm (right-hand blaster/blade arm)
      if (p < 0.26) {
        const w = p / 0.26;
        backArmAngle = -0.2 - w * 1.9;
        frontArmAngle = 0.28 + w * 0.45;
        bodyTilt = -0.15 * w;
        torsoScaleX = 1 - 0.07 * w;
      } else {
        const s = Math.sin(((p - 0.26) / 0.74) * Math.PI);
        backArmAngle = -2.1 + s * 3.15;
        frontArmAngle = 0.73 - s * 1.15;
        bodyTilt = 0.24 * s;
        torsoScaleX = 1 - 0.08 * s;
        torsoOffsetX = 2.4 * s;
        headTilt = 0.1 * s;
      }
    } else if (isWeaponSlash) {
      // Wide shoulder windup -> blistering cross slash
      if (p < 0.26) {
        const w = p / 0.26;
        frontArmAngle = -0.2 - w * 1.95;
        backArmAngle = 0.25 + w * 0.55;
        bodyTilt = -0.16 * w;
        torsoScaleX = 1 - 0.08 * w;
      } else {
        const s = Math.sin(((p - 0.26) / 0.74) * Math.PI);
        frontArmAngle = -2.15 + s * 3.25;
        backArmAngle = 0.8 - s * 1.35;
        bodyTilt = 0.26 * s;
        torsoScaleX = 1 - 0.09 * s;
        torsoOffsetX = 2.6 * s;
        headTilt = 0.1 * s;
      }
    } else {
      // Crisp forward boxer / claw punch aimed toward target angle
      if (p < 0.22) {
        const w = p / 0.22;
        frontArmAngle = 0.45 * w;
        backArmAngle = -0.65 * w;
        bodyTilt = -0.14 * w;
        torsoScaleX = 1 - 0.06 * w;
      } else {
        const s = Math.sin(((p - 0.22) / 0.78) * Math.PI);
        frontArmAngle = 0.45 * (1 - s) + (aimArmAngle + 0.08) * s;
        backArmAngle = -0.65 * (1 - s) + 0.68 * s;
        bodyTilt = 0.22 * s;
        torsoScaleX = 1 - 0.09 * s;
        torsoOffsetX = 2.8 * s;
        headTilt = 0.08 * s;
      }
    }
  }

  // Collapse / Fall down override (Astro UFO / Duchess Phase 2 cutscene)
  if (fallProg > 0) {
    bodyTilt = fallProg * 0.9;
    headTilt = fallProg * 0.38;
    backArmAngle = 0.55 * fallProg;
    frontArmAngle = 0.78 * fallProg;
    backKneeAngle = 0.4 * fallProg;
    frontKneeAngle = 0.5 * fallProg;
  }

  if (isEnemy && !isMoving && chargeWindup <= 0.02 && swing <= 0 && !stunned) {
    headBobY *= 1.2;
  }

  return {
    dir,
    aimPitch,
    drawY,
    bodyTilt,
    torsoOffsetX,
    torsoOffsetY,
    torsoScaleX,
    headBobY,
    headTilt,
    headScale,
    backArmAngle,
    frontArmAngle,
    backArmOffsetY,
    frontArmOffsetY,
    backHipAngle,
    backKneeAngle,
    backLegOffsetY,
    backLegScaleY,
    frontHipAngle,
    frontKneeAngle,
    frontLegOffsetY,
    frontLegScaleY,
    spinAngle,
    armsFiring,
    coreFiring,
    eyesFiring,
    chargeRatio,
  };
}

// ============================================================
// Exact Rig-Aligned Local & World Anchor Resolution
// ============================================================

interface LocalPoint {
  lx: number;
  ly: number;
}

interface RigAnchorContext {
  scale: number;
  bodyUnit: number;
  backHand: LocalPoint;
  frontHand: LocalPoint;
  torsoPt: (txR: number, tyR: number) => LocalPoint;
  headPt: (hxR: number, hyR: number) => LocalPoint;
  frontArmPt: (localXFrac: number, localYFrac: number) => LocalPoint;
}

function getRigAnchorContext(
  spriteKey: SpriteKey,
  r: number,
  pose: PoseTransform
): RigAnchorContext {
  const sprite = getLoadedSprite(spriteKey);
  const rig = sprite ? getSpriteRig(sprite, spriteKey) : null;

  if (rig) {
    const scale = (r * 2.52) / Math.max(1, rig.baseH);
    const ox = rig.originX;
    const oy = rig.originY;
    const bodyUnit = rig.baseH / 120;

    const resolveArmPoint = (
      part: PartCanvas | undefined,
      armAngle: number,
      armOffsetY: number,
      xShiftFactor: number,
      lx: number,
      ly: number
    ): LocalPoint => {
      if (!part) {
        return {
          lx: Math.sign(lx || 1) * r * 0.46,
          ly: -r * 0.42,
        };
      }
      const px = part.pivotX - ox + pose.torsoOffsetX * xShiftFactor * bodyUnit;
      const py = part.pivotY - oy + (pose.torsoOffsetY + armOffsetY) * bodyUnit;
      const c = Math.cos(armAngle);
      const s = Math.sin(armAngle);
      return {
        lx: (px + lx * c - ly * s) * scale,
        ly: (py + lx * s + ly * c) * scale,
      };
    };

    const backGripX = rig.backGripX;
    const frontGripX = rig.frontGripX;
    const backHand = resolveArmPoint(rig.backArm, pose.backArmAngle, pose.backArmOffsetY, 0.35, backGripX, rig.backGripY);
    const frontHand = resolveArmPoint(rig.frontArm, pose.frontArmAngle, pose.frontArmOffsetY, 0.6, frontGripX, rig.frontGripY);

    const torsoShiftX = pose.torsoOffsetX * bodyUnit * scale;
    const torsoShiftY = pose.torsoOffsetY * bodyUnit * scale;
    const torsoPt = (txR: number, tyR: number): LocalPoint => ({
      lx: txR * r * pose.torsoScaleX + torsoShiftX,
      ly: tyR * r + torsoShiftY,
    });

    const neutralNeckX = (rig.head.pivotX - ox) * scale;
    const neutralNeckY = (rig.head.pivotY - oy) * scale;
    const dynNeckX = neutralNeckX + pose.torsoOffsetX * 0.65 * bodyUnit * scale;
    const dynNeckY = neutralNeckY + (pose.torsoOffsetY + pose.headBobY) * bodyUnit * scale;
    const hc = Math.cos(pose.headTilt);
    const hs = Math.sin(pose.headTilt);
    const headPt = (hxR: number, hyR: number): LocalPoint => {
      const dx = hxR * r - neutralNeckX;
      const dy = hyR * r - neutralNeckY;
      return {
        lx: dynNeckX + (dx * hc - dy * hs) * pose.headScale,
        ly: dynNeckY + (dx * hs + dy * hc) * pose.headScale,
      };
    };

    const frontArmPt = (offX: number, offY: number): LocalPoint =>
      resolveArmPoint(rig.frontArm, pose.frontArmAngle, pose.frontArmOffsetY, 0.6, frontGripX + offX, rig.frontGripY + offY);

    return { scale, bodyUnit, backHand, frontHand, torsoPt, headPt, frontArmPt };
  }

  // Fallback before sprites finish decoding
  const scale = (r * 2.52) / 120;
  const bodyUnit = 1;
  const shoulderY = -r * 0.48;
  const armLen = r * 0.72;
  const backHand: LocalPoint = {
    lx: -r * 0.46 - Math.sin(pose.backArmAngle) * armLen,
    ly: shoulderY + pose.backArmOffsetY * scale + Math.cos(pose.backArmAngle) * armLen,
  };
  const frontHand: LocalPoint = {
    lx: r * 0.48 - Math.sin(pose.frontArmAngle) * armLen,
    ly: shoulderY + pose.frontArmOffsetY * scale + Math.cos(pose.frontArmAngle) * armLen,
  };
  const torsoPt = (txR: number, tyR: number): LocalPoint => ({
    lx: txR * r * pose.torsoScaleX + pose.torsoOffsetX * scale,
    ly: tyR * r + pose.torsoOffsetY * scale,
  });
  const headPt = (hxR: number, hyR: number): LocalPoint => {
    const neckY = -r * 0.74;
    const dx = hxR * r;
    const dy = hyR * r - neckY;
    const hc = Math.cos(pose.headTilt);
    const hs = Math.sin(pose.headTilt);
    return {
      lx: pose.torsoOffsetX * 0.65 * scale + (dx * hc - dy * hs) * pose.headScale,
      ly: neckY + (pose.torsoOffsetY + pose.headBobY) * scale + (dx * hs + dy * hc) * pose.headScale,
    };
  };
  const frontArmPt = (offX: number, offY: number): LocalPoint => ({
    lx: frontHand.lx + offX * scale,
    ly: frontHand.ly + offY * scale,
  });

  return { scale, bodyUnit, backHand, frontHand, torsoPt, headPt, frontArmPt };
}

interface ExecutionerScytheWorldState {
  cx: number;
  cy: number;
  rot: number;
  flipX: number;
  size: number;
  isCross: boolean;
  crossX: number;
  crossY: number;
}

function getExecutionerScytheWorldState(
  x: number,
  y: number,
  r: number,
  pose: PoseTransform,
  opts: SpriteRenderOptions
): ExecutionerScytheWorldState {
  const t = opts.time ?? 0;
  const aim = opts.angle ?? 0;
  const dir = pose.dir;
  const size = r * 1.66;
  const isCross = (opts.execScytheLaserCharge ?? 0) > 0 || !!opts.execScytheLaserActive;

  if (isCross) {
    const hoverDist = r * 1.12;
    const shake = opts.execScytheLaserActive ? Math.sin(t * 36) * 0.025 : Math.sin(t * 24) * 0.04;
    const cx = x + Math.cos(aim) * hoverDist;
    const cy = pose.drawY - r * 0.22 + Math.sin(aim) * hoverDist;
    const rot = aim - Math.PI * 0.75 + shake;
    const crossDist = size * 0.34;
    return {
      cx,
      cy,
      rot,
      flipX: 1,
      size,
      isCross: true,
      crossX: cx + Math.cos(aim) * crossDist,
      crossY: cy + Math.sin(aim) * crossDist,
    };
  }

  if (opts.execEnergyBlockActive) {
    const blockDist = r * 1.04;
    const cx = x + Math.cos(aim) * blockDist;
    const cy = pose.drawY - r * 0.1 + Math.sin(aim) * blockDist;
    return {
      cx,
      cy,
      rot: t * 24,
      flipX: 1,
      size: size * 1.05,
      isCross: false,
      crossX: cx,
      crossY: cy,
    };
  }

  if (opts.attackKind === 'scythe_slash' && (opts.attackSwing ?? 0) > 0) {
    const p = 1 - Math.min(1, opts.attackSwing ?? 0);
    const swingAng =
      p < 0.22
        ? aim - dir * 1.45 * (p / 0.22)
        : aim - dir * 1.45 + dir * 2.8 * Math.sin(((p - 0.22) / 0.78) * Math.PI * 0.5);
    const orbitR = r * 1.24;
    const cx = x + Math.cos(swingAng) * orbitR;
    const cy = pose.drawY - r * 0.12 + Math.sin(swingAng) * orbitR;
    return {
      cx,
      cy,
      rot: swingAng - Math.PI * 0.75,
      flipX: 1,
      size: size * 1.08,
      isCross: false,
      crossX: cx,
      crossY: cy,
    };
  }

  // Idle / moving: independent floating scythe hovering beside Executioner
  const cx = x + dir * r * 1.04;
  const cy = pose.drawY - r * 0.18 + Math.sin(t * 3.1) * r * 0.09;
  const rot = Math.PI * 0.66 + Math.sin(t * 2.4) * 0.06;
  return {
    cx,
    cy,
    rot,
    flipX: dir < 0 ? -1 : 1,
    size,
    isCross: false,
    crossX: cx,
    crossY: cy,
  };
}

function drawExecutionerFloatingScythe(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  pose: PoseTransform,
  opts: SpriteRenderOptions,
  hitFlash: boolean
) {
  if (opts.execScytheThrown || opts.execScytheBroken) return;
  const t = opts.time ?? 0;
  const sc = getExecutionerScytheWorldState(x, y, r, pose, opts);
  const sprite = getLoadedSprite(sc.isCross ? 'exec_scythe_cross' : 'exec_scythe_blade');

  ctx.save();
  ctx.translate(sc.cx, sc.cy);
  if (sc.flipX !== 1) ctx.scale(sc.flipX, 1);
  ctx.rotate(sc.rot);

  if (sprite) {
    const img = hitFlash ? sprite.flashCanvas : sprite.canvas;
    const maxDim = Math.max(1, img.width, img.height);
    const sw = sc.size * (img.width / maxDim);
    const sh = sc.size * (img.height / maxDim);
    ctx.drawImage(img, -sw / 2, -sh / 2, sw, sh);
  } else {
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(sc.size * 0.35, -sc.size * 0.35);
    ctx.lineTo(-sc.size * 0.25, sc.size * 0.25);
    ctx.stroke();
  }
  ctx.restore();

  if (sc.isCross) {
    const pulse = 1 + Math.sin(t * 34) * 0.16;
    const strength = opts.execScytheLaserActive ? 0.92 : 0.4 + (opts.execScytheLaserCharge ?? 0) * 0.55;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = '#ef4444';
    ctx.globalAlpha = Math.min(1, strength * 0.78);
    ctx.beginPath();
    ctx.arc(sc.crossX, sc.crossY, r * 0.26 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = Math.min(1, strength);
    ctx.beginPath();
    ctx.arc(sc.crossX, sc.crossY, r * 0.11 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// ============================================================
// Emitter Glow & Charge Overlays (Tied Directly to Rig Parts)
// ============================================================

function drawPoseMuzzleAndCoreGlow(
  ctx: CanvasRenderingContext2D,
  r: number,
  t: number,
  accent: string,
  pose: PoseTransform,
  opts: SpriteRenderOptions,
  emitterColor?: string,
  spriteKey: SpriteKey = 'titan',
  entityId?: string
) {
  const glowCol = emitterColor ?? accent;
  const anchors = getRigAnchorContext(spriteKey, r, pose);
  const kind = String(opts.attackKind ?? 'none');

  const drawFlare = (pt: LocalPoint, radiusR: number, strength = 0.78) => {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = glowCol;
    ctx.globalAlpha = Math.min(1, strength * 0.72);
    ctx.beginPath();
    ctx.arc(pt.lx, pt.ly, r * radiusR * (1 + Math.sin(t * 34) * 0.16), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = Math.min(1, strength);
    ctx.beginPath();
    ctx.arc(pt.lx, pt.ly, r * radiusR * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  // Core / chest beam flare
  if (pose.coreFiring) {
    const isOldToilet = !!opts.oldGt4Model || spriteKey === 'gman4_old';
    const corePt = isOldToilet ? anchors.torsoPt(0.32, 0.18) : anchors.torsoPt(0.04, -0.40);
    drawFlare(corePt, 0.28, 0.9);
  }

  // Eye / head blaster flare
  if (pose.eyesFiring || ((opts.laserWindup ?? 0) > 0.05 && !pose.armsFiring && !pose.coreFiring)) {
    const str = pose.eyesFiring ? 0.92 : 0.38 + (opts.laserWindup ?? 0) * 0.52;
    if (kind === 'gt5_head_blasters') {
      drawFlare(anchors.headPt(-0.34, -1.04), 0.16, str);
      drawFlare(anchors.headPt(0.34, -1.04), 0.16, str);
    } else if (entityId === 'detainer' || entityId === 'astroduchess') {
      drawFlare(anchors.headPt(0.12, -0.87), 0.12, str);
      drawFlare(anchors.headPt(0.26, -0.87), 0.12, str);
    } else if (entityId === 'g_t_1' || opts.oldGt4Model) {
      drawFlare(anchors.headPt(0.18, -0.58), 0.12, str);
      drawFlare(anchors.headPt(0.34, -0.56), 0.12, str);
    } else if (entityId === 'astroufo' || entityId === 'astroufo_broken') {
      drawFlare(anchors.headPt(0.20, -0.86), 0.16, str);
    } else {
      drawFlare(anchors.headPt(0.18, -0.80), 0.16, str);
    }
  }

  // Weapon / shoulder / claw / hand muzzle flares
  if (pose.armsFiring || ((opts.laserWindup ?? 0) > 0.08 && !pose.eyesFiring && !pose.coreFiring)) {
    const str = pose.armsFiring ? 0.85 : 0.42 + (opts.laserWindup ?? 0) * 0.45;
    if (entityId === 'upgrade_scientist' || opts.upgradeScientistLaserActive || kind === 'usc_laser') {
      drawFlare(anchors.torsoPt(-0.68, -0.88), 0.16, str);
      drawFlare(anchors.torsoPt(0.68, -0.88), 0.16, str);
      drawFlare(anchors.headPt(0, -0.91), 0.17, str);
    } else if (entityId === 'mafia' && (opts.mafiaLasersActive || kind === 'mafia_lasers')) {
      drawFlare(anchors.torsoPt(-0.72, -0.92), 0.17, str);
      drawFlare(anchors.torsoPt(0.72, -0.92), 0.17, str);
    } else if (kind === 'shoulder_orbs') {
      drawFlare(anchors.torsoPt(-0.52, -0.64), 0.16, str);
      drawFlare(anchors.torsoPt(0.52, -0.64), 0.16, str);
    } else if (
      entityId === 'injured_titan' &&
      (opts.injuredDualLaserActive || kind === 'injured_titan_dual_laser' || (opts.youAreMineProgress ?? 0) >= 0.5)
    ) {
      drawFlare(anchors.torsoPt(-0.52, -0.64), 0.17, str);
      drawFlare(anchors.torsoPt(0.52, -0.64), 0.17, str);
      if (opts.injuredDualLaserActive || kind === 'injured_titan_dual_laser') {
        drawFlare(anchors.backHand, 0.21, str);
      }
    } else if (
      entityId === 'gt5' &&
      (kind === 'gt5_battle_lasers' || (opts.gt5LaserActive && (opts.gt5BattleMode || opts.gt5HideLeftArm)))
    ) {
      drawFlare(anchors.torsoPt(-0.48, -0.70), 0.17, str);
      drawFlare(anchors.torsoPt(0.48, -0.70), 0.17, str);
    } else if (entityId === 'gt5' && (opts.gt5LaserActive || kind === 'gt5_lasers')) {
      drawFlare(anchors.backHand, 0.18, str);
      drawFlare(anchors.frontHand, 0.18, str);
      drawFlare(anchors.torsoPt(-0.48, -0.70), 0.15, str);
      drawFlare(anchors.torsoPt(0.48, -0.70), 0.15, str);
    } else if (entityId === 'watchman_tvman' && kind === 'wm_tv_claws') {
      drawFlare(anchors.torsoPt(-0.68, -0.92), 0.19, str);
      drawFlare(anchors.torsoPt(0.68, -0.92), 0.19, str);
    } else if (entityId === 'scientist') {
      if ((opts.scientistAcidAnim ?? 0) > 0.05) {
        drawFlare(anchors.torsoPt(-0.86, -0.92), 0.20, str);
      } else {
        drawFlare(anchors.torsoPt(0.90, -0.82), 0.20, str);
      }
    } else if (entityId === 'astroduchess') {
      drawFlare(anchors.torsoPt(-0.82, -0.92), 0.16, str);
      drawFlare(anchors.torsoPt(0.82, -0.92), 0.16, str);
      drawFlare(anchors.torsoPt(-0.80, 0.56), 0.16, str);
      drawFlare(anchors.torsoPt(0.80, 0.56), 0.16, str);
    } else if (
      (entityId === 'injured_tvman' && kind === 'injured_cannon_shot') ||
      (entityId === 'astrojuggernaut' && (opts.juggMegaShotAnim ?? 0) > 0.05) ||
      (entityId === 'watchman' && (opts.doomBlasterAnim ?? 0) > 0.05) ||
      (entityId === 'siren_titan' && (!!opts.sirenBlasterActive || kind === 'siren_blaster'))
    ) {
      drawFlare(anchors.backHand, 0.21, str);
    } else if (entityId === 'executioner' && (opts.execScytheLaserActive || kind === 'scythe_laser')) {
      // Cross muzzle flare is rendered directly on the separate floating exec_scythe_cross weapon
    } else {
      const showDual =
        !!opts.mafiaAcidSprayActive ||
        !!opts.detainerLaserActive ||
        !!opts.gmanLaserActive ||
        (!!opts.infectedLaserActive && !!opts.infectedGt3Phase) ||
        entityId === 'g_t_3' ||
        kind === 'utsm_blasters' ||
        kind === 'injured_speakerman_blasters' ||
        kind === 'mafia_acid_shot' ||
        kind === 'mafia_acid_spam' ||
        kind === 'lasers';
      drawFlare(anchors.frontHand, 0.20, str);
      if (showDual || pose.backArmAngle < -0.5) {
        drawFlare(anchors.backHand, 0.19, str);
      }
    }
  }
}

// ============================================================
// Jeffrey 14-part Dedicated Skeletal Rig
// ============================================================

function getJeffreyRig(sprite: LoadedSprite): JeffreyRig | null {
  const cached = jeffreyRigCache.get(sprite.canvas);
  if (cached) return cached;

  const w = Math.max(128, sprite.origWidth || 128);
  const h = Math.max(128, sprite.origHeight || 128);
  const tmp = document.createElement('canvas');
  tmp.width = w;
  tmp.height = h;
  const tctx = tmp.getContext('2d', { willReadFrequently: true });
  if (!tctx) return null;
  tctx.imageSmoothingEnabled = false;
  tctx.drawImage(sprite.canvas, sprite.trimX, sprite.trimY);
  const data = tctx.getImageData(0, 0, w, h).data;

  const armorFilter = (leftX: number, rightX: number) =>
    (x: number, y: number, r: number, g: number, b: number, a: number): [number, number, number, number] | null => {
      if (a <= 20) return null;
      if (Math.max(r, g, b) < 125) {
        return x <= leftX + 1 || x >= rightX - 1 || y <= 44 || y >= 113
          ? [153, 153, 153, 255]
          : [180, 180, 180, 255];
      }
      return [r, g, b, a];
    };

  const drawJoint = (cx: number, cy: number, rx: number, ry: number) =>
    (pctx: CanvasRenderingContext2D, minX: number, minY: number) => {
      pctx.save();
      pctx.fillStyle = '#b4b4b4';
      pctx.strokeStyle = '#999999';
      pctx.lineWidth = 1.6;
      pctx.beginPath();
      pctx.ellipse(cx - minX, cy - minY, rx, ry, 0, 0, Math.PI * 2);
      pctx.fill();
      pctx.stroke();
      pctx.restore();
    };

  const makeClaw = (
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    px: number,
    py: number,
    tipX: number,
    tipY: number
  ) =>
    sliceRegion(
      data,
      w,
      h,
      x0,
      y0,
      x1,
      y1,
      px,
      py,
      (x, y, r, g, b, a) => {
        if (a <= 20) return null;
        const inBody =
          (x >= 49 && x <= 82 && y >= 11 && y <= 39) ||
          (x >= 49 && x <= 83 && y >= 41 && y <= 124) ||
          (x >= 27 && x <= 46 && y >= 43 && y <= 114) ||
          (x >= 85 && x <= 104 && y >= 43 && y <= 114);
        if (inBody) {
          return Math.max(r, g, b) < 125 ? [r, g, b, a] : null;
        }
        return [r, g, b, a];
      },
      (pctx, minX, minY) => {
        pctx.save();
        pctx.globalCompositeOperation = 'destination-over';
        pctx.strokeStyle = '#585858';
        pctx.lineWidth = 6;
        pctx.lineCap = 'round';
        pctx.beginPath();
        pctx.moveTo(tipX - minX, tipY - minY);
        pctx.lineTo(px - minX, py - minY);
        pctx.stroke();
        pctx.restore();
      }
    );

  const rig: JeffreyRig = {
    baseW: sprite.width || 111,
    baseH: sprite.height || 113,
    originX: 66,
    originY: 12 + (sprite.height || 113) * 0.56,
    head: sliceRegion(data, w, h, 49, 10, 82, 39, 66, 39),
    torso: sliceRegion(data, w, h, 49, 41, 83, 82, 66, 62),
    backUpperArm: sliceRegion(data, w, h, 26, 42, 47, 81, 36.5, 48, armorFilter(27, 46), drawJoint(36.5, 78, 8.2, 5)),
    backForeArm: sliceRegion(data, w, h, 26, 75, 47, 115, 36.5, 78, armorFilter(27, 46), drawJoint(36.5, 78, 8.2, 5)),
    frontUpperArm: sliceRegion(data, w, h, 84, 42, 105, 81, 94.5, 48, armorFilter(85, 104), drawJoint(94.5, 78, 8.2, 5)),
    frontForeArm: sliceRegion(data, w, h, 84, 75, 105, 115, 94.5, 78, armorFilter(85, 104), drawJoint(94.5, 78, 8.2, 5)),
    backThigh: sliceRegion(data, w, h, 48, 82, 67, 105, 58, 83, undefined, drawJoint(58, 103, 7.2, 4.2)),
    backShin: sliceRegion(data, w, h, 48, 100, 67, 125, 58, 103, undefined, drawJoint(58, 103, 7.2, 4.2)),
    frontThigh: sliceRegion(data, w, h, 67, 82, 84, 105, 75, 83, undefined, drawJoint(75, 103, 7.2, 4.2)),
    frontShin: sliceRegion(data, w, h, 67, 100, 84, 125, 75, 103, undefined, drawJoint(75, 103, 7.2, 4.2)),
    topBackClaw: makeClaw(5, 12, 66, 62, 66, 56, 20, 24),
    topFrontClaw: makeClaw(66, 12, 124, 62, 66, 56, 110, 26),
    botBackClaw: makeClaw(5, 68, 66, 118, 66, 70, 20, 102),
    botFrontClaw: makeClaw(66, 68, 124, 118, 66, 70, 110, 100),
  };

  jeffreyRigCache.set(sprite.canvas, rig);
  return rig;
}

function solveJeffreyPose(y: number, radius: number, opts: SpriteRenderOptions) {
  const angle = opts.angle ?? 0;
  const t = opts.time ?? 0;
  const swing = opts.swing ?? 0;
  const stomp = opts.stompProgress ?? 0;
  const lasers = !!opts.lasersActive;
  const interf = opts.interferenceProgress ?? 0;
  const isMoving = !!opts.isMoving;
  const walkPhase = opts.walkPhase ?? t * 9.5;
  const dir = Math.cos(angle) < 0 ? -1 : 1;

  let stompLiftY = 0;
  let stompRaise = 0;
  if (stomp > 0) {
    if (stomp < 0.78) {
      const p = stomp / 0.78;
      stompLiftY = -Math.sin(p * Math.PI * 0.5) * radius * 0.32;
      stompRaise = Math.sin(p * Math.PI * 0.5);
    } else {
      const p = (stomp - 0.78) / 0.22;
      stompLiftY = -radius * 0.32 * (1 - p) + p * radius * 0.08;
      stompRaise = 1 - p;
    }
  }

  const breath = Math.sin(t * 2.5);
  const breathY = radius * 0.024 * breath;
  const walkBob = isMoving ? radius * 0.065 * Math.abs(Math.sin(walkPhase)) : 0;
  const drawY = y + breathY - walkBob + stompLiftY;

  let bodyTilt = isMoving ? 0.05 : breath * 0.015;
  if (swing > 0) {
    bodyTilt += swing < 0.32 ? (swing / 0.32) * -0.1 : 0.18 * Math.sin(((swing - 0.32) / 0.68) * Math.PI);
  }
  if (interf > 0) {
    if (interf < 0.52) bodyTilt -= 0.18 * Math.sin((interf / 0.52) * Math.PI * 0.5);
    else bodyTilt += 0.28 * Math.sin(Math.min(1, (interf - 0.52) / 0.48) * Math.PI);
  }
  if (lasers) bodyTilt -= 0.04;

  const headBobY = breath * 1.1;
  const headTilt = bodyTilt * 0.5 + (interf > 0 && interf < 0.52 ? -0.14 : 0);

  const stride = isMoving ? Math.sin(walkPhase) : 0;
  const backLift = isMoving ? Math.max(0, Math.cos(walkPhase)) : 0;
  const frontLift = isMoving ? Math.max(0, -Math.cos(walkPhase)) : 0;

  const backHipAng = stride * 0.34;
  const backKneeBend = backLift * 0.48;
  let frontHipAng = -stride * 0.34;
  let frontKneeBend = frontLift * 0.48;
  if (stomp > 0) {
    frontHipAng = -0.82 * stompRaise + (stomp >= 0.78 ? 0.14 : 0);
    frontKneeBend = 1.15 * stompRaise;
  }

  let backArmUpper = 0.03 + Math.sin(t * 2.2) * 0.035;
  let backElbowBend = -0.06 - Math.sin(t * 2.2 + 0.5) * 0.035;
  let frontArmUpper = -0.03 - Math.sin(t * 2.2) * 0.035;
  let frontElbowBend = -0.06 - Math.cos(t * 2.2) * 0.035;

  if (isMoving) {
    backArmUpper = stride * 0.42;
    backElbowBend = -0.16 - Math.max(0, -stride) * 0.58;
    frontArmUpper = -stride * 0.42;
    frontElbowBend = -0.16 - Math.max(0, stride) * 0.58;
  }

  if (stomp > 0) {
    if (stomp < 0.78) {
      const p = Math.sin((stomp / 0.78) * Math.PI * 0.5);
      backArmUpper = 0.45 * p;
      backElbowBend = -1.25 * p;
      frontArmUpper = -0.36 * p;
      frontElbowBend = -1.32 * p;
    } else {
      const p = (stomp - 0.78) / 0.22;
      backArmUpper = 0.45 * (1 - p) - 0.3 * p;
      backElbowBend = -1.25 * (1 - p) - 0.2 * p;
      frontArmUpper = -0.36 * (1 - p) - 0.4 * p;
      frontElbowBend = -1.32 * (1 - p) - 0.2 * p;
    }
  }

  if (lasers) {
    const jitter = Math.sin(t * 34) * 0.04;
    backArmUpper = 0.34 + jitter;
    backElbowBend = -0.62;
    frontArmUpper = -0.44 - jitter;
    frontElbowBend = -0.88;
  }

  if (interf > 0) {
    if (interf < 0.52) {
      const p = Math.sin((interf / 0.52) * Math.PI * 0.5);
      backArmUpper = 2.25 * p;
      backElbowBend = -0.95 * p;
      frontArmUpper = -2.35 * p;
      frontElbowBend = -0.85 * p;
    } else {
      const p = Math.min(1, (interf - 0.52) / 0.24);
      const decay = p * (1 - (interf > 0.76 ? (interf - 0.76) / 0.24 : 0) * 0.65);
      backArmUpper = 2.25 * (1 - p) - 1.05 * decay;
      backElbowBend = -0.95 * (1 - p) - 0.28;
      frontArmUpper = -2.35 * (1 - p) - 1.15 * decay;
      frontElbowBend = -0.85 * (1 - p) - 0.24;
    }
  } else if (swing > 0) {
    if (swing < 0.32) {
      const p = swing / 0.32;
      frontArmUpper = 0.68 * p;
      frontElbowBend = -1.25 * p;
      backArmUpper = -0.24 * p;
      backElbowBend = -0.35 * p;
    } else {
      const p = Math.sin(((swing - 0.32) / 0.68) * Math.PI);
      frontArmUpper = -1.38 * p;
      frontElbowBend = -1.25 * (1 - p) - 0.14;
      backArmUpper = 0.38 * p;
      backElbowBend = -0.35 * p;
    }
  }

  return {
    dir,
    drawY,
    bodyTilt,
    headBobY,
    headTilt,
    stompLiftY,
    backArmUpper,
    backElbowBend,
    frontArmUpper,
    frontElbowBend,
    backHipAng,
    backKneeBend,
    frontHipAng,
    frontKneeBend,
    clawBob: Math.sin(t * 2.8) * 0.045,
    clawAimAngle: lasers ? 0.16 + Math.sin(t * 34) * 0.035 : 0,
  };
}

function drawJeffreyPart(ctx: CanvasRenderingContext2D, part: PartCanvas, flash: boolean) {
  ctx.drawImage(flash ? part.flashCanvas : part.canvas, -part.localPivotX, -part.localPivotY);
}

function renderDoomGodOrJeffrey(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  opts: SpriteRenderOptions
) {
  const alpha = opts.alpha ?? opts.alphaOverride ?? 1;
  if (alpha <= 0.01) return;

  const t = opts.time ?? 0;
  const stomp = opts.stompProgress ?? 0;
  const lasers = !!opts.lasersActive;
  const interf = opts.interferenceProgress ?? 0;
  const voidActive = !!opts.voidActive;
  const flash = (opts.hitFlash ?? 0) > 0.05;
  const pose = solveJeffreyPose(y, radius, opts);
  const sprite = getLoadedSprite('jeffrey') ?? getLoadedSprite('doom_god');
  const rig = sprite ? getJeffreyRig(sprite) : null;

  ctx.save();
  ctx.globalAlpha = alpha;
  if (opts.grayscale) {
    ctx.filter = 'grayscale(100%) contrast(1.06)';
  }
  if (opts.grayscale) {
    ctx.filter = 'grayscale(100%) contrast(1.06)';
  }
  if (opts.grayscale) {
    ctx.filter = 'grayscale(100%) contrast(1.06)';
  }
  if (opts.grayscale) {
    ctx.filter = 'grayscale(100%) contrast(1.06)';
  }
  if (opts.grayscale) {
    ctx.filter = 'grayscale(100%) contrast(1.06)';
  }

  if (stomp > 0 && stomp < 0.99) {
    const ringR = radius * (1.2 + Math.sin(t * 24) * 0.08);
    ctx.save();
    ctx.strokeStyle = stomp > 0.78 ? '#f0abfc' : '#a855f7';
    ctx.lineWidth = stomp > 0.78 ? 5 : 3;
    ctx.globalAlpha = alpha * (0.45 + stomp * 0.45);
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.arc(x, y + radius * 0.55, ringR * 1.45, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  if (voidActive || stomp > 0 || lasers || interf > 0) {
    const auraR = radius * (voidActive ? 1.85 : 1.45);
    const g = ctx.createRadialGradient(x, pose.drawY, radius * 0.25, x, pose.drawY, auraR);
    g.addColorStop(0, voidActive ? 'rgba(192, 132, 252, 0.34)' : 'rgba(147, 51, 234, 0.22)');
    g.addColorStop(0.6, 'rgba(59, 7, 100, 0.12)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, pose.drawY, auraR, 0, Math.PI * 2);
    ctx.fill();
  }

  drawGroundShadow(ctx, x, y + radius * 0.16, radius * 1.02, 'rgba(18, 4, 34, 0.68)');

  ctx.translate(x, pose.drawY);
  ctx.scale(pose.dir, 1);

  if (rig) {
    const scale = (radius * 2.52) / Math.max(1, rig.baseH);
    const ox = rig.originX;
    const oy = rig.originY;

    ctx.save();
    ctx.scale(scale, scale);
    ctx.rotate(pose.bodyTilt);
    ctx.imageSmoothingEnabled = false;

    const drawClaw = (part: PartCanvas, cx: number, cy: number, ang: number) => {
      ctx.save();
      ctx.translate(cx - ox, cy - oy);
      ctx.rotate(ang);
      drawJeffreyPart(ctx, part, flash);
      ctx.restore();
    };

    drawClaw(rig.topBackClaw, 66, 56, -pose.clawBob);
    drawClaw(rig.botBackClaw, 66, 70, pose.clawBob);
    drawClaw(rig.topFrontClaw, 66, 56, pose.clawBob + pose.clawAimAngle);
    drawClaw(rig.botFrontClaw, 66, 70, -pose.clawBob - pose.clawAimAngle * 0.7);

    // Back leg
    ctx.save();
    ctx.translate(58 - ox, 83 - oy);
    ctx.rotate(pose.backHipAng);
    drawJeffreyPart(ctx, rig.backThigh, flash);
    ctx.translate(0, 20);
    ctx.rotate(pose.backKneeBend);
    drawJeffreyPart(ctx, rig.backShin, flash);
    ctx.restore();

    // Front leg
    ctx.save();
    ctx.translate(75 - ox, 83 - oy);
    ctx.rotate(pose.frontHipAng);
    drawJeffreyPart(ctx, rig.frontThigh, flash);
    ctx.translate(0, 20);
    ctx.rotate(pose.frontKneeBend);
    drawJeffreyPart(ctx, rig.frontShin, flash);
    ctx.restore();

    // Torso
    ctx.save();
    ctx.translate(66 - ox, 62 - oy);
    drawJeffreyPart(ctx, rig.torso, flash);
    ctx.restore();

    // Head
    ctx.save();
    ctx.translate(66 - ox, 39 - oy + pose.headBobY);
    ctx.rotate(pose.headTilt * 0.45);
    drawJeffreyPart(ctx, rig.head, flash);
    ctx.restore();

    // Back arm (top layer)
    ctx.save();
    ctx.translate(36.5 - ox, 48 - oy);
    ctx.rotate(pose.backArmUpper);
    drawJeffreyPart(ctx, rig.backUpperArm, flash);
    ctx.translate(0, 30);
    ctx.rotate(pose.backElbowBend);
    drawJeffreyPart(ctx, rig.backForeArm, flash);
    ctx.restore();

    // Front arm
    ctx.save();
    ctx.translate(94.5 - ox, 48 - oy);
    ctx.rotate(pose.frontArmUpper);
    drawJeffreyPart(ctx, rig.frontUpperArm, flash);
    ctx.translate(0, 30);
    ctx.rotate(pose.frontElbowBend);
    drawJeffreyPart(ctx, rig.frontForeArm, flash);
    ctx.restore();

    if (lasers) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const nodes: [number, number, number][] = [
        [113, 24, pose.clawBob + pose.clawAimAngle],
        [114, 102, -pose.clawBob - pose.clawAimAngle * 0.7],
      ];
      for (const [nx, ny, ang] of nodes) {
        const pivotY = ny < 64 ? 56 : 70;
        const dx = nx - 66;
        const dy = ny - pivotY;
        const c = Math.cos(ang);
        const s = Math.sin(ang);
        const lx = 66 - ox + (dx * c - dy * s);
        const ly = pivotY - oy + (dx * s + dy * c);
        ctx.fillStyle = '#e879f9';
        ctx.beginPath();
        ctx.arc(lx, ly, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(lx, ly, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    ctx.restore();
  } else {
    ctx.fillStyle = flash ? '#ffffff' : '#b4b4b4';
    ctx.strokeStyle = '#999999';
    ctx.lineWidth = 3;
    ctx.fillRect(-radius * 0.38, -radius * 0.56, radius * 0.76, radius * 0.9);
    ctx.beginPath();
    ctx.arc(0, -radius * 0.88, radius * 0.3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
  if ((opts.shieldRatio ?? 0) > 0) {
    drawShieldRing(ctx, x, pose.drawY, radius, opts.shieldRatio ?? 0, '#a855f7', t);
  }
}

export const drawDoomGodSprite = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  opts: SpriteRenderOptions
) => {
  renderDoomGodOrJeffrey(ctx, x, y, radius, {
    angle: opts.angle ?? 0,
    time: opts.time ?? 0,
    swing: opts.swing ?? 0,
    alpha: opts.alpha ?? 1,
  });
};

// ============================================================
// G-T X18 (Form 1 & Mech Form) 2-Bone Elbow-Articulated Rig
// ============================================================

function getGtX18Rig(sprite: LoadedSprite, isMech: boolean): GtX18Rig | null {
  const cached = gtX18RigCache.get(sprite.canvas);
  if (cached && cached.isMech === isMech) return cached;

  const w = Math.max(128, sprite.origWidth || 128);
  const h = Math.max(128, sprite.origHeight || 128);
  const tmp = document.createElement('canvas');
  tmp.width = w;
  tmp.height = h;
  const tctx = tmp.getContext('2d', { willReadFrequently: true });
  if (!tctx) return null;
  tctx.imageSmoothingEnabled = false;
  tctx.drawImage(sprite.canvas, sprite.trimX, sprite.trimY);
  const data = tctx.getImageData(0, 0, w, h).data;

  const drawJointDisc = (cx: number, cy: number, rx: number, ry: number, fill: string, stroke: string) =>
    (pctx: CanvasRenderingContext2D, minX: number, minY: number) => {
      pctx.save();
      pctx.globalCompositeOperation = 'destination-over';
      pctx.fillStyle = fill;
      pctx.strokeStyle = stroke;
      pctx.lineWidth = 1.6;
      pctx.beginPath();
      pctx.ellipse(cx - minX, cy - minY, rx, ry, 0, 0, Math.PI * 2);
      pctx.fill();
      pctx.stroke();
      pctx.restore();
    };

  if (!isMech) {
    const rig: GtX18Rig = {
      isMech: false,
      baseW: sprite.width || 91,
      baseH: sprite.height || 113,
      originX: 66,
      originY: 12 + (sprite.height || 113) * 0.56,
      backShoulderX: 36.5,
      frontShoulderX: 95.5,
      shoulderY: 49,
      backElbowDx: -3,
      frontElbowDx: 3,
      upperArmLen: 15,
      foreArmLen: 36,
      head: sliceRegion(data, w, h, 47, 8, 85, 39, 66, 39),
      torso: sliceRegion(data, w, h, 28, 24, 104, 83, 66, 62, (x, y, r, g, b, a) => {
        if (a <= 20) return null;
        if (y <= 39 && x >= 48 && x <= 84) return null;
        if (y >= 46 && (x < 49 || x > 83)) return null;
        return [r, g, b, a];
      }),
      backUpperArm: sliceRegion(data, w, h, 20, 44, 49, 68, 36.5, 49, undefined, drawJointDisc(33.5, 64, 6.2, 5.2, '#7d7d7d', '#4d4d4d')),
      backForeArm: sliceRegion(data, w, h, 20, 60, 49, 108, 33.5, 64, undefined, drawJointDisc(33.5, 64, 6.2, 5.2, '#7d7d7d', '#4d4f4f')),
      frontUpperArm: sliceRegion(data, w, h, 83, 44, 112, 68, 95.5, 49, undefined, drawJointDisc(98.5, 64, 6.2, 5.2, '#7d7d7d', '#4d4d4d')),
      frontForeArm: sliceRegion(data, w, h, 83, 60, 112, 108, 98.5, 64, undefined, drawJointDisc(98.5, 64, 6.2, 5.2, '#7d7d7d', '#4d4f4f')),
      backThigh: sliceRegion(data, w, h, 47, 83, 66, 105, 58, 84, undefined, drawJointDisc(58, 103, 6.8, 4.0, '#9a9a9a', '#6e6e6e')),
      backShin: sliceRegion(data, w, h, 47, 100, 66, 125, 58, 103, undefined, drawJointDisc(58, 103, 6.8, 4.0, '#9a9a9a', '#6e6e6e')),
      frontThigh: sliceRegion(data, w, h, 66, 83, 85, 105, 74, 84, undefined, drawJointDisc(74, 103, 6.8, 4.0, '#9a9a9a', '#6e6e6e')),
      frontShin: sliceRegion(data, w, h, 66, 100, 85, 125, 74, 103, undefined, drawJointDisc(74, 103, 6.8, 4.0, '#9a9a9a', '#6e6e6e')),
    };
    gtX18RigCache.set(sprite.canvas, rig);
    return rig;
  }

  const rig: GtX18Rig = {
    isMech: true,
    baseW: sprite.width || 84,
    baseH: sprite.height || 113,
    originX: 66,
    originY: 12 + (sprite.height || 113) * 0.56,
    backShoulderX: 37,
    frontShoulderX: 95,
    shoulderY: 47,
    backElbowDx: 0,
    frontElbowDx: 0,
    upperArmLen: 17,
    foreArmLen: 30,
    head: sliceRegion(data, w, h, 45, 8, 87, 39, 66, 39),
    torso: sliceRegion(data, w, h, 48, 40, 84, 83, 66, 62),
    backUpperArm: sliceRegion(data, w, h, 23, 37, 48, 67, 37, 47, undefined, drawJointDisc(37, 64, 7.5, 5.2, '#7d7d7d', '#4a4a4a')),
    backForeArm: sliceRegion(data, w, h, 23, 60, 48, 97, 37, 64, undefined, drawJointDisc(37, 64, 7.5, 5.2, '#7d7d7d', '#4a4a4a')),
    frontUpperArm: sliceRegion(data, w, h, 84, 37, 109, 67, 95, 47, undefined, drawJointDisc(95, 64, 7.5, 5.2, '#7d7d7d', '#4a4a4a')),
    frontForeArm: sliceRegion(data, w, h, 84, 60, 109, 97, 95, 64, undefined, drawJointDisc(95, 64, 7.5, 5.2, '#7d7d7d', '#4a4a4a')),
    backThigh: sliceRegion(data, w, h, 40, 83, 66, 105, 58, 84, undefined, drawJointDisc(58, 103, 6.8, 4.0, '#9a9a9a', '#6e6e6e')),
    backShin: sliceRegion(data, w, h, 40, 100, 66, 125, 58, 103, undefined, drawJointDisc(58, 103, 6.8, 4.0, '#9a9a9a', '#6e6e6e')),
    frontThigh: sliceRegion(data, w, h, 66, 83, 92, 105, 74, 84, undefined, drawJointDisc(74, 103, 6.8, 4.0, '#9a9a9a', '#6e6e6e')),
    frontShin: sliceRegion(data, w, h, 66, 100, 92, 125, 74, 103, undefined, drawJointDisc(74, 103, 6.8, 4.0, '#9a9a9a', '#6e6e6e')),
  };
  gtX18RigCache.set(sprite.canvas, rig);
  return rig;
}

function solveGtX18Pose(y: number, radius: number, opts: SpriteRenderOptions) {
  const angle = opts.angle ?? 0;
  const t = opts.time ?? 0;
  const dir = Math.cos(angle) < 0 ? -1 : 1;
  const rawPitch = Math.atan2(Math.sin(angle), Math.max(0.18, Math.abs(Math.cos(angle))));
  const aimPitch = Math.max(-0.82, Math.min(0.82, rawPitch));
  const aimArmAngle = -Math.PI * 0.5 + aimPitch;

  const isMoving = !!opts.isMoving;
  const walkPhase = opts.walkPhase ?? t * 10;
  const swing = opts.attackSwing ?? 0;
  const cast = opts.castAnim ?? 0;
  const kind = String(opts.attackKind ?? 'none');
  const isMech = !!opts.gtX18MechMode;

  const breath = Math.sin(t * 2.6);
  const stride = isMoving ? Math.sin(walkPhase) : 0;
  const backLift = isMoving ? Math.max(0, Math.cos(walkPhase)) : 0;
  const frontLift = isMoving ? Math.max(0, -Math.cos(walkPhase)) : 0;

  let liftY = isMoving ? Math.abs(Math.sin(walkPhase)) * radius * (opts.gtX18SprintActive ? 0.16 : 0.11) : 0;
  let drawY = y + radius * 0.02 * breath - liftY;
  let bodyTilt = isMoving ? (opts.gtX18SprintActive ? 0.24 : 0.08) : breath * 0.018;
  let spinAngle: number | null = null;
  let headBobY = breath * 0.9;
  let headTilt = bodyTilt * 0.35;

  let backHipAng = isMoving ? stride * (opts.gtX18SprintActive ? 0.55 : 0.36) : 0.04;
  let backKneeBend = isMoving ? backLift * (opts.gtX18SprintActive ? 0.85 : 0.52) : 0.04;
  let frontHipAng = isMoving ? -stride * (opts.gtX18SprintActive ? 0.55 : 0.36) : -0.04;
  let frontKneeBend = isMoving ? frontLift * (opts.gtX18SprintActive ? 0.85 : 0.52) : 0.04;

  // Articulated 2-bone elbow stance (same long-arm elbow silhouette as G-T 5.0 / Jeffrey)
  let backArmUpper = 0.06 + Math.sin(t * 2.3) * 0.04;
  let backElbowBend = -0.18 - Math.sin(t * 2.3 + 0.5) * 0.04;
  let frontArmUpper = -0.06 - Math.sin(t * 2.3) * 0.04;
  let frontElbowBend = -0.22 - Math.cos(t * 2.3) * 0.04;

  if (isMoving) {
    const sprintMult = opts.gtX18SprintActive ? 1.32 : 1;
    backArmUpper = stride * 0.48 * sprintMult;
    backElbowBend = -0.24 - Math.max(0, -stride) * 0.65;
    frontArmUpper = -stride * 0.48 * sprintMult;
    frontElbowBend = -0.24 - Math.max(0, stride) * 0.65;
  }

  let pistolActive = kind === 'gtx18_pistols' && cast > 0.04;
  let lasersActive = !!opts.gtX18LasersActive || kind === 'gtx18_lasers';
  let eyeLasersActive = !!opts.gtX18EyeLasersActive || kind === 'gtx18_mech_eye_lasers';
  let ramActive = !!opts.gtX18RamActive || kind === 'gtx18_ram';

  if (pistolActive || lasersActive) {
    const recoil = Math.sin(t * 36) * 0.07;
    bodyTilt = -0.06;
    headTilt = aimPitch * 0.35;
    frontArmUpper = aimArmAngle + 0.25 + recoil;
    frontElbowBend = -0.35 - Math.abs(recoil);
    backArmUpper = aimArmAngle - 0.15 - recoil;
    backElbowBend = -0.32 - Math.abs(recoil);
  }

  if (eyeLasersActive) {
    bodyTilt = -0.07;
    headTilt = aimPitch * 0.62 + Math.sin(t * 34) * 0.04;
  }

  if (ramActive) {
    bodyTilt = 0.28;
    headTilt = -0.15;
    frontArmUpper = -1.05;
    frontElbowBend = -0.75;
    backArmUpper = -0.92;
    backElbowBend = -0.75;
    backHipAng = -0.42;
    frontHipAng = 0.28;
    backKneeBend = 0.55;
    frontKneeBend = 0.35;
  }

  if (swing > 0) {
    const p = Math.max(0, Math.min(1, 1 - swing));
    if (p < 0.26) {
      const w = p / 0.26;
      frontArmUpper = 0.72 * w;
      frontElbowBend = -1.32 * w;
      backArmUpper = -0.25 * w;
      backElbowBend = -0.42 * w;
      bodyTilt = -0.15 * w;
    } else {
      const s = Math.sin(((p - 0.26) / 0.74) * Math.PI);
      frontArmUpper = 0.72 * (1 - s) + (aimArmAngle + 0.12) * s;
      frontElbowBend = -1.32 * (1 - s) - 0.12 * s;
      backArmUpper = 0.45 * s;
      backElbowBend = -0.35 * s;
      bodyTilt = 0.24 * s;
    }
  }

  // Form 2: Head-Grab Floor Slam (gtX18SlamPhase 0..1)
  const slamP = opts.gtX18SlamPhase ?? 0;
  if (slamP > 0) {
    if (slamP < 0.35) {
      const u = slamP / 0.35;
      frontArmUpper = -1.65 * u;
      frontElbowBend = -0.65 * u;
      backArmUpper = -1.45 * u;
      backElbowBend = -0.65 * u;
      bodyTilt = 0.18 * u;
    } else if (slamP < 0.68) {
      const u = (slamP - 0.35) / 0.33;
      frontArmUpper = -1.65 - 0.8 * u;
      frontElbowBend = -0.65 + 0.3 * u;
      backArmUpper = -1.45 - 0.85 * u;
      backElbowBend = -0.65 + 0.3 * u;
      bodyTilt = 0.18 - 0.38 * u;
      drawY -= Math.sin(u * Math.PI) * radius * 0.22;
    } else {
      const u = Math.min(1, (slamP - 0.68) / 0.32);
      frontArmUpper = -2.45 + u * 2.95;
      frontElbowBend = -0.35 - u * 0.25;
      backArmUpper = -2.3 + u * 2.8;
      backElbowBend = -0.35 - u * 0.25;
      bodyTilt = -0.2 + u * 0.62;
      backKneeBend = 0.42 * u;
      frontKneeBend = 0.42 * u;
    }
  }

  // Form 2: IM G MAN (arms raised overhead)
  if (opts.gtX18ImGManActive) {
    const tremor = Math.sin(t * 24) * 0.04;
    bodyTilt = -0.14 + tremor * 0.4;
    headTilt = -0.22;
    backArmUpper = -2.45 + tremor;
    backElbowBend = -0.32;
    frontArmUpper = -2.55 - tremor;
    frontElbowBend = -0.32;
    backHipAng = -0.12;
    frontHipAng = 0.12;
  }

  // Form 2: Destroy combo cutscene (grab -> flip -> dual punch + lasers -> kick)
  const destroyP = opts.gtX18DestroyPhase ?? 0;
  const destroyStage = opts.gtX18DestroyStage ?? 'none';
  if (destroyP > 0 && destroyStage !== 'none') {
    if (destroyStage === 'grab') {
      const u = Math.min(1, destroyP / 0.2);
      bodyTilt = 0.22 * u;
      frontArmUpper = -1.35 * u;
      frontElbowBend = -0.78 * u;
      backArmUpper = -1.25 * u;
      backElbowBend = -0.78 * u;
    } else if (destroyStage === 'flip') {
      const u = Math.max(0, Math.min(1, (destroyP - 0.2) / 0.28));
      drawY -= Math.sin(u * Math.PI) * radius * 0.78;
      spinAngle = dir * (-u * Math.PI * 2);
      frontArmUpper = -1.85;
      frontElbowBend = -0.55;
      backArmUpper = -1.85;
      backElbowBend = -0.55;
      backHipAng = -0.45;
      frontHipAng = -0.45;
      backKneeBend = 0.75;
      frontKneeBend = 0.75;
    } else if (destroyStage === 'punch_lasers') {
      const jab = Math.sin(t * 38);
      bodyTilt = 0.16;
      headTilt = aimPitch * 0.45;
      frontArmUpper = aimArmAngle + jab * 0.45;
      frontElbowBend = -0.25 - Math.max(0, -jab) * 0.75;
      backArmUpper = aimArmAngle - jab * 0.45;
      backElbowBend = -0.25 - Math.max(0, jab) * 0.75;
      lasersActive = true;
      eyeLasersActive = true;
    } else if (destroyStage === 'kick') {
      const u = Math.max(0, Math.min(1, (destroyP - 0.82) / 0.18));
      const snap = Math.sin(Math.min(1, u * 1.4) * Math.PI * 0.5);
      bodyTilt = -0.36 * snap;
      headTilt = 0.18 * snap;
      frontHipAng = -1.25 * snap;
      frontKneeBend = 0.08;
      backHipAng = 0.24 * snap;
      backKneeBend = 0.22 * snap;
      frontArmUpper = 0.55 * snap;
      frontElbowBend = -0.55;
      backArmUpper = -0.65 * snap;
      backElbowBend = -0.45;
    }
  }

  // Post IM G MAN collapsed pose
  if (opts.gtX18Collapsed) {
    bodyTilt = Math.PI * 0.48;
    drawY = y + radius * 0.46;
    headTilt = 0.35;
    backArmUpper = 0.35;
    backElbowBend = -0.45;
    frontArmUpper = 0.55;
    frontElbowBend = -0.35;
    backHipAng = 0.18;
    backKneeBend = 0.32;
    frontHipAng = -0.1;
    frontKneeBend = 0.24;
  }

  return {
    dir,
    drawY,
    bodyTilt,
    spinAngle,
    headBobY,
    headTilt,
    backArmUpper,
    backElbowBend,
    frontArmUpper,
    frontElbowBend,
    backHipAng,
    backKneeBend,
    frontHipAng,
    frontKneeBend,
    pistolActive,
    lasersActive,
    eyeLasersActive,
    ramActive,
    isMech,
  };
}

function getGtX18LocalAnchors(radius: number, opts: SpriteRenderOptions) {
  const isMech = !!opts.gtX18MechMode;
  const pose = solveGtX18Pose(0, radius, opts);
  const baseH = 113;
  const scale = (radius * 2.52) / baseH;
  const ox = 66;
  const oy = 12 + baseH * 0.56;
  const shoulderY = isMech ? 47 : 49;
  const backSx = isMech ? 37 : 36.5;
  const frontSx = isMech ? 95 : 95.5;
  const elbowDxB = isMech ? 0 : -3;
  const elbowDxF = isMech ? 0 : 3;
  const upperLen = isMech ? 17 : 15;
  const foreLen = isMech ? 30 : 36;

  const evalHand = (sx: number, upper: number, edx: number, elbow: number) => {
    const cu = Math.cos(upper);
    const su = Math.sin(upper);
    const ex = sx + edx * cu - upperLen * su;
    const ey = shoulderY + edx * su + upperLen * cu;
    const total = upper + elbow;
    const ct = Math.cos(total);
    const st = Math.sin(total);
    return {
      lx: (ex - foreLen * st - ox) * scale,
      ly: (ey + foreLen * ct - oy) * scale,
    };
  };

  const evalTorsoPt = (px: number, py: number) => ({
    lx: (px - ox) * scale,
    ly: (py - oy) * scale,
  });

  const evalHeadPt = (px: number, py: number) => {
    const dx = px - 66;
    const dy = py - 39;
    const c = Math.cos(pose.headTilt * 0.55);
    const s = Math.sin(pose.headTilt * 0.55);
    return {
      lx: (66 - ox + dx * c - dy * s) * scale,
      ly: (39 - oy + pose.headBobY + dx * s + dy * c) * scale,
    };
  };

  return {
    pose,
    scale,
    backHand: evalHand(backSx, pose.backArmUpper, elbowDxB, pose.backElbowBend),
    frontHand: evalHand(frontSx, pose.frontArmUpper, elbowDxF, pose.frontElbowBend),
    leftShoulder: evalTorsoPt(39, 34),
    rightShoulder: evalTorsoPt(93, 34),
    core: evalTorsoPt(66, 52),
    leftEye: evalHeadPt(48, 21),
    rightEye: evalHeadPt(84, 21),
  };
}

function renderGtX18(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  opts: SpriteRenderOptions
) {
  const alpha = opts.alphaOverride ?? opts.alpha ?? 1;
  if (alpha <= 0.01) return;

  const t = opts.time ?? 0;
  const isMech = !!opts.gtX18MechMode;
  const flash = (opts.hitFlash ?? 0) > 0.05;
  const pose = solveGtX18Pose(y, radius, opts);
  const spriteKey: SpriteKey = isMech ? 'gt_x18_mech' : 'gt_x18';
  const sprite = getLoadedSprite(spriteKey) ?? getLoadedSprite('gt_x18');
  const rig = sprite ? getGtX18Rig(sprite, isMech) : null;

  ctx.save();
  ctx.globalAlpha = alpha;

  if (opts.gtX18ImGManActive) {
    const auraR = radius * 1.75;
    const g = ctx.createRadialGradient(x, pose.drawY, radius * 0.2, x, pose.drawY, auraR);
    g.addColorStop(0, 'rgba(34, 197, 94, 0.36)');
    g.addColorStop(0.6, 'rgba(22, 163, 74, 0.16)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, pose.drawY, auraR, 0, Math.PI * 2);
    ctx.fill();
  }

  if (opts.gtX18SprintActive) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 3.5;
    ctx.globalAlpha = alpha * 0.55;
    ctx.beginPath();
    ctx.arc(x, pose.drawY, radius * 1.15 + Math.sin(t * 22) * 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  drawGroundShadow(ctx, x, opts.gtX18Collapsed ? y + radius * 0.25 : y + radius * 0.06, radius * 0.96);

  ctx.save();
  ctx.translate(x, pose.drawY);
  if (pose.spinAngle !== null) {
    ctx.rotate(pose.spinAngle);
    ctx.scale(pose.dir, 1);
  } else {
    ctx.scale(pose.dir, 1);
    ctx.rotate(pose.bodyTilt);
  }

  if (rig) {
    const scale = (radius * 2.52) / Math.max(1, rig.baseH);
    const ox = rig.originX;
    const oy = rig.originY;

    ctx.save();
    ctx.scale(scale, scale);
    ctx.imageSmoothingEnabled = false;

    // Back leg
    ctx.save();
    ctx.translate(58 - ox, 84 - oy);
    ctx.rotate(pose.backHipAng);
    drawJeffreyPart(ctx, rig.backThigh, flash);
    ctx.translate(0, 19);
    ctx.rotate(pose.backKneeBend);
    drawJeffreyPart(ctx, rig.backShin, flash);
    ctx.restore();

    // Front leg
    ctx.save();
    ctx.translate(74 - ox, 84 - oy);
    ctx.rotate(pose.frontHipAng);
    drawJeffreyPart(ctx, rig.frontThigh, flash);
    ctx.translate(0, 19);
    ctx.rotate(pose.frontKneeBend);
    drawJeffreyPart(ctx, rig.frontShin, flash);
    ctx.restore();

    // Torso
    ctx.save();
    ctx.translate(66 - ox, 62 - oy);
    drawJeffreyPart(ctx, rig.torso, flash);
    ctx.restore();

    // Head
    ctx.save();
    ctx.translate(66 - ox, 39 - oy + pose.headBobY);
    ctx.rotate(pose.headTilt * 0.55);
    drawJeffreyPart(ctx, rig.head, flash);
    ctx.restore();

    // Back arm (top layer, 2-bone shoulder -> elbow -> forearm)
    ctx.save();
    ctx.translate(rig.backShoulderX - ox, rig.shoulderY - oy);
    ctx.rotate(pose.backArmUpper);
    drawJeffreyPart(ctx, rig.backUpperArm, flash);
    ctx.translate(rig.backElbowDx, rig.upperArmLen);
    ctx.rotate(pose.backElbowBend);
    drawJeffreyPart(ctx, rig.backForeArm, flash);
    ctx.restore();

    // Front arm (2-bone shoulder -> elbow -> forearm)
    ctx.save();
    ctx.translate(rig.frontShoulderX - ox, rig.shoulderY - oy);
    ctx.rotate(pose.frontArmUpper);
    drawJeffreyPart(ctx, rig.frontUpperArm, flash);
    ctx.translate(rig.frontElbowDx, rig.upperArmLen);
    ctx.rotate(pose.frontElbowBend);
    drawJeffreyPart(ctx, rig.frontForeArm, flash);
    ctx.restore();

    ctx.restore();
  } else {
    ctx.fillStyle = flash ? '#ffffff' : '#9ca3af';
    ctx.fillRect(-radius * 0.35, -radius * 0.52, radius * 0.7, radius * 0.85);
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(0, -radius * 0.16, radius * 0.16, 0, Math.PI * 2);
    ctx.fill();
  }

  // Energy glows on emitters (green for lasers/eyes/core, yellow for pistols)
  const anchors = getGtX18LocalAnchors(radius, opts);
  const drawGtFlare = (pt: LocalPoint, rr: number, col: string) => {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = col;
    ctx.globalAlpha = 0.78;
    ctx.beginPath();
    ctx.arc(pt.lx, pt.ly, radius * rr * (1 + Math.sin(t * 30) * 0.14), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(pt.lx, pt.ly, radius * rr * 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  if (pose.pistolActive) {
    drawGtFlare(anchors.backHand, 0.18, '#facc15');
    drawGtFlare(anchors.frontHand, 0.18, '#facc15');
  }
  if (pose.lasersActive) {
    if (isMech) {
      drawGtFlare(anchors.backHand, 0.2, '#22c55e');
      drawGtFlare(anchors.frontHand, 0.2, '#22c55e');
    } else {
      drawGtFlare(anchors.leftShoulder, 0.18, '#22c55e');
      drawGtFlare(anchors.rightShoulder, 0.18, '#22c55e');
      drawGtFlare(anchors.backHand, 0.17, '#22c55e');
      drawGtFlare(anchors.frontHand, 0.17, '#22c55e');
      drawGtFlare(anchors.core, 0.2, '#22c55e');
    }
  }
  if (pose.eyeLasersActive) {
    drawGtFlare(anchors.leftEye, 0.14, '#22c55e');
    drawGtFlare(anchors.rightEye, 0.14, '#22c55e');
  }
  if (opts.gtX18ImGManActive) {
    drawGtFlare(anchors.core, 0.28, '#4ade80');
    drawGtFlare(anchors.leftEye, 0.16, '#4ade80');
    drawGtFlare(anchors.rightEye, 0.16, '#4ade80');
  }

  // Green Ram front shield arc
  if (pose.ramActive) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = '#22c55e';
    ctx.fillStyle = 'rgba(34, 197, 94, 0.24)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(radius * 0.35, -radius * 0.1, radius * 1.12, -Math.PI * 0.42, Math.PI * 0.42);
    ctx.stroke();
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();

  if ((opts.shieldRatio ?? 0) > 0) {
    drawShieldRing(ctx, x, pose.drawY, radius, opts.shieldRatio ?? 0, '#22c55e', t);
  }
  ctx.restore();
}

// ============================================================
// Zombie Upgrade Titan TV Man Phase 2 (2-Bone Elbow-Articulated Long Arms)
// ============================================================

function getZombieUtvmanPhase2Rig(sprite: LoadedSprite): ZombieUtvmanPhase2Rig | null {
  const cached = zombieUtvmanPhase2RigCache.get(sprite.canvas);
  if (cached) return cached;

  const w = Math.max(128, sprite.origWidth || 128);
  const h = Math.max(128, sprite.origHeight || 128);
  const tmp = document.createElement('canvas');
  tmp.width = w;
  tmp.height = h;
  const tctx = tmp.getContext('2d', { willReadFrequently: true });
  if (!tctx) return null;
  tctx.imageSmoothingEnabled = false;
  tctx.drawImage(sprite.canvas, sprite.trimX, sprite.trimY);
  const data = tctx.getImageData(0, 0, w, h).data;

  const drawJointDisc = (cx: number, cy: number, rx: number, ry: number, fill: string, stroke: string) =>
    (pctx: CanvasRenderingContext2D, minX: number, minY: number) => {
      pctx.save();
      pctx.globalCompositeOperation = 'destination-over';
      pctx.fillStyle = fill;
      pctx.strokeStyle = stroke;
      pctx.lineWidth = 1.8;
      pctx.beginPath();
      pctx.ellipse(cx - minX, cy - minY, rx, ry, 0, 0, Math.PI * 2);
      pctx.fill();
      pctx.stroke();
      pctx.restore();
    };

  const rig: ZombieUtvmanPhase2Rig = {
    baseW: sprite.width || 126,
    baseH: sprite.height || 113,
    originX: 66,
    originY: 12 + (sprite.height || 113) * 0.56,
    backShoulderX: 42,
    frontShoulderX: 90,
    shoulderY: 47,
    backElbowDx: -8.5,
    frontElbowDx: 8.5,
    upperArmLen: 25,
    foreArmLen: 48,
    head: sliceRegion(data, w, h, 44, 9, 88, 39, 66, 39),
    torso: sliceRegion(data, w, h, 46, 40, 86, 84, 66, 62),
    backUpperArm: sliceRegion(
      data, w, h, 16, 41, 47, 78, 42, 47, undefined,
      drawJointDisc(33.5, 72, 7.6, 6.4, '#18181b', '#9a3412')
    ),
    backForeArm: sliceRegion(
      data, w, h, 0, 66, 47, 125, 33.5, 72, undefined,
      drawJointDisc(33.5, 72, 7.6, 6.4, '#18181b', '#9a3412')
    ),
    frontUpperArm: sliceRegion(
      data, w, h, 85, 41, 116, 78, 90, 47, undefined,
      drawJointDisc(98.5, 72, 7.6, 6.4, '#18181b', '#9a3412')
    ),
    frontForeArm: sliceRegion(
      data, w, h, 85, 66, 128, 125, 98.5, 72, undefined,
      drawJointDisc(98.5, 72, 7.6, 6.4, '#18181b', '#9a3412')
    ),
    backThigh: sliceRegion(
      data, w, h, 47, 83, 66, 105, 57, 84, undefined,
      drawJointDisc(57, 103, 6.8, 4.2, '#4b5563', '#1f2937')
    ),
    backShin: sliceRegion(
      data, w, h, 47, 100, 66, 125, 57, 103, undefined,
      drawJointDisc(57, 103, 6.8, 4.2, '#4b5563', '#1f2937')
    ),
    frontThigh: sliceRegion(
      data, w, h, 66, 83, 85, 105, 75, 84, undefined,
      drawJointDisc(75, 103, 6.8, 4.2, '#4b5563', '#1f2937')
    ),
    frontShin: sliceRegion(
      data, w, h, 66, 100, 85, 125, 75, 103, undefined,
      drawJointDisc(75, 103, 6.8, 4.2, '#4b5563', '#1f2937')
    ),
  };
  zombieUtvmanPhase2RigCache.set(sprite.canvas, rig);
  return rig;
}

function solveZombieUtvmanPhase2Pose(y: number, radius: number, opts: SpriteRenderOptions) {
  const angle = opts.angle ?? 0;
  const t = opts.time ?? 0;
  const dir = Math.cos(angle) < 0 ? -1 : 1;
  const isMoving = !!opts.isMoving;
  const walkPhase = opts.walkPhase ?? t * 8.5;
  const breath = Math.sin(t * 2.8);
  const stride = isMoving ? Math.sin(walkPhase) : 0;
  const backLift = isMoving ? Math.max(0, Math.cos(walkPhase)) : 0;
  const frontLift = isMoving ? Math.max(0, -Math.cos(walkPhase)) : 0;

  let drawY = y + radius * 0.025 * breath - (isMoving ? Math.abs(Math.sin(walkPhase)) * radius * 0.1 : 0);
  let bodyTilt = isMoving ? 0.12 : breath * 0.025;
  let headBobY = breath * 1.1;
  let headTilt = bodyTilt * 0.35;

  let backHipAng = isMoving ? stride * 0.38 : 0.06;
  let backKneeBend = isMoving ? backLift * 0.55 : 0.06;
  let frontHipAng = isMoving ? -stride * 0.38 : -0.06;
  let frontKneeBend = isMoving ? frontLift * 0.55 : 0.06;

  // Heavy hanging long arms with visible elbow bend
  let backArmUpper = 0.08 + Math.sin(t * 2.4) * 0.06;
  let backElbowBend = -0.32 - Math.sin(t * 2.4 + 0.4) * 0.07;
  let frontArmUpper = -0.08 - Math.sin(t * 2.4) * 0.06;
  let frontElbowBend = -0.36 - Math.cos(t * 2.4) * 0.07;

  if (isMoving) {
    backArmUpper = stride * 0.48 + 0.08;
    backElbowBend = -0.38 - Math.max(0, -stride) * 0.65;
    frontArmUpper = -stride * 0.48 - 0.08;
    frontElbowBend = -0.38 - Math.max(0, stride) * 0.65;
  }

  // Floor slam ("Удар" 75 dmg): windup arms high -> slam hard down to floor
  const slamAnim = opts.zombieUtvmanSlamAnim ?? 0;
  if (slamAnim > 0) {
    const p = Math.max(0, Math.min(1, 1 - slamAnim));
    if (p < 0.38) {
      const u = p / 0.38;
      bodyTilt = -0.22 * u;
      frontArmUpper = -1.75 * u;
      frontElbowBend = -0.78 * u;
      backArmUpper = -1.55 * u;
      backElbowBend = -0.78 * u;
      drawY -= u * radius * 0.14;
    } else {
      const u = Math.min(1, (p - 0.38) / 0.62);
      const smash = Math.sin(u * Math.PI);
      bodyTilt = -0.22 + 0.66 * smash;
      frontArmUpper = -1.75 + 2.35 * smash;
      frontElbowBend = -0.78 + 0.48 * smash;
      backArmUpper = -1.55 + 2.15 * smash;
      backElbowBend = -0.78 + 0.48 * smash;
      backKneeBend = 0.45 * smash;
      frontKneeBend = 0.45 * smash;
    }
  }

  // Leap ("Прыжок" 95 dmg): parabolic airborne arc + overhead slam claws
  const jumpP = opts.zombieUtvmanJumpProgress ?? 0;
  if (jumpP > 0) {
    const arc = Math.sin(Math.min(1, jumpP) * Math.PI);
    drawY -= arc * radius * 2.25;
    bodyTilt = jumpP < 0.5 ? -0.24 * arc : 0.32 * arc;
    frontArmUpper = -1.9 * arc;
    frontElbowBend = -0.62;
    backArmUpper = -1.8 * arc;
    backElbowBend = -0.62;
    backHipAng = -0.4 * arc;
    frontHipAng = 0.3 * arc;
    backKneeBend = 0.72 * arc;
    frontKneeBend = 0.72 * arc;
  }

  // Scream ("Крик" 25 DPS): throw head back & flare long elbowed arms outward
  if ((opts.zombieUtvmanScreamProgress ?? 0) > 0) {
    const vib = Math.sin(t * 42) * 0.08;
    bodyTilt = -0.18 + vib * 0.5;
    headTilt = -0.28 + vib;
    backArmUpper = 0.95 + vib;
    backElbowBend = -0.82;
    frontArmUpper = -0.95 - vib;
    frontElbowBend = -0.82;
  }

  return {
    dir,
    drawY,
    bodyTilt,
    headBobY,
    headTilt,
    backArmUpper,
    backElbowBend,
    frontArmUpper,
    frontElbowBend,
    backHipAng,
    backKneeBend,
    frontHipAng,
    frontKneeBend,
  };
}

function renderZombieUtvmanPhase2(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  opts: SpriteRenderOptions
) {
  const alpha = (opts.teleportAlpha ?? 1) * (opts.alphaOverride ?? 1);
  if (alpha <= 0.01) return;

  const t = opts.time ?? 0;
  const flash = (opts.hitFlash ?? 0) > 0.05;

  // Underground Шахта state: draw bubbling cracked earth + pulsing danger aura
  if (opts.zombieUtvmanBurrowed) {
    ctx.save();
    ctx.globalAlpha = alpha;
    const pulse = 0.5 + 0.5 * Math.sin(t * 14);

    // Overhead danger area indicator (118 px zone where stepping deals 25 dmg/s)
    ctx.fillStyle = `rgba(220, 38, 38, ${0.14 + pulse * 0.09})`;
    ctx.beginPath();
    ctx.arc(x, y, 118, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `rgba(234, 88, 12, ${0.55 + pulse * 0.3})`;
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 8]);
    ctx.lineDashOffset = -t * 75;
    ctx.beginPath();
    ctx.arc(x, y, 118, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Dark crater mound
    ctx.fillStyle = '#1c1917';
    ctx.strokeStyle = '#ea580c';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(x, y + 6, radius * 1.15, radius * 0.58, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner glowing orange-veined fissures in the pit
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + t * 0.9;
      ctx.strokeStyle = i % 2 === 0 ? '#f97316' : '#dc2626';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * 10, y + 6 + Math.sin(a) * 5);
      ctx.lineTo(x + Math.cos(a) * (radius * 0.85), y + 6 + Math.sin(a) * (radius * 0.4));
      ctx.stroke();
    }

    if (flash) {
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.ellipse(x, y + 6, radius * 1.05, radius * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  const pose = solveZombieUtvmanPhase2Pose(y, radius, opts);
  const sprite = getLoadedSprite('zombie_utvman_phase2') ?? getLoadedSprite('zombie_utvman');
  const rig = sprite ? getZombieUtvmanPhase2Rig(sprite) : null;
  const jumpP = opts.zombieUtvmanJumpProgress ?? 0;

  ctx.save();
  ctx.globalAlpha = alpha;

  // Ground shadow scales inversely during Leap
  const shadowScale = jumpP > 0 ? Math.max(0.42, 1 - Math.sin(jumpP * Math.PI) * 0.5) : 1;
  drawGroundShadow(ctx, x, y + radius * 0.04, radius * 1.04 * shadowScale);

  // Leap landing target ring under jump height
  if (jumpP > 0) {
    ctx.save();
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 3;
    ctx.globalAlpha = alpha * 0.65;
    ctx.beginPath();
    ctx.arc(x, y, radius * (0.95 + Math.sin(jumpP * Math.PI) * 0.35), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  ctx.translate(x, pose.drawY);
  ctx.scale(pose.dir, 1);
  ctx.rotate(pose.bodyTilt);

  if (rig) {
    const scale = (radius * 2.58) / Math.max(1, rig.baseH);
    const ox = rig.originX;
    const oy = rig.originY;

    ctx.save();
    ctx.scale(scale, scale);
    ctx.imageSmoothingEnabled = false;

    // Back leg
    ctx.save();
    ctx.translate(57 - ox, 84 - oy);
    ctx.rotate(pose.backHipAng);
    drawJeffreyPart(ctx, rig.backThigh, flash);
    ctx.translate(0, 19);
    ctx.rotate(pose.backKneeBend);
    drawJeffreyPart(ctx, rig.backShin, flash);
    ctx.restore();

    // Front leg
    ctx.save();
    ctx.translate(75 - ox, 84 - oy);
    ctx.rotate(pose.frontHipAng);
    drawJeffreyPart(ctx, rig.frontThigh, flash);
    ctx.translate(0, 19);
    ctx.rotate(pose.frontKneeBend);
    drawJeffreyPart(ctx, rig.frontShin, flash);
    ctx.restore();

    // Torso
    ctx.save();
    ctx.translate(66 - ox, 62 - oy);
    drawJeffreyPart(ctx, rig.torso, flash);
    ctx.restore();

    // Head
    ctx.save();
    ctx.translate(66 - ox, 39 - oy + pose.headBobY);
    ctx.rotate(pose.headTilt * 0.65);
    drawJeffreyPart(ctx, rig.head, flash);
    ctx.restore();

    // Back arm (top layer, 2-bone shoulder -> elbow -> long forearm)
    ctx.save();
    ctx.translate(rig.backShoulderX - ox, rig.shoulderY - oy);
    ctx.rotate(pose.backArmUpper);
    drawJeffreyPart(ctx, rig.backUpperArm, flash);
    ctx.translate(rig.backElbowDx, rig.upperArmLen);
    ctx.rotate(pose.backElbowBend);
    drawJeffreyPart(ctx, rig.backForeArm, flash);
    ctx.restore();

    // Front arm (2-bone shoulder -> elbow -> long forearm)
    ctx.save();
    ctx.translate(rig.frontShoulderX - ox, rig.shoulderY - oy);
    ctx.rotate(pose.frontArmUpper);
    drawJeffreyPart(ctx, rig.frontUpperArm, flash);
    ctx.translate(rig.frontElbowDx, rig.upperArmLen);
    ctx.rotate(pose.frontElbowBend);
    drawJeffreyPart(ctx, rig.frontForeArm, flash);
    ctx.restore();

    ctx.restore();
  } else if (sprite) {
    const { w: sw, h: sh } = getSpriteSize(sprite, radius);
    ctx.drawImage(flash ? sprite.flashCanvas : sprite.canvas, -sw / 2, -sh * 0.56, sw, sh);
  } else {
    ctx.fillStyle = flash ? '#ffffff' : '#7f1d1d';
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // Phase 2 Sonic Scream rings
  if ((opts.zombieUtvmanScreamProgress ?? 0) > 0) {
    const p = opts.zombieUtvmanScreamProgress ?? 0;
    ctx.save();
    ctx.strokeStyle = '#f97316';
    ctx.globalAlpha = Math.max(0.18, 0.85 * (1 - p * 0.45));
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(x, y, radius * (0.9 + p * 2.6), 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(x, y, radius * (0.65 + p * 1.9), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

export const drawZombieUtvmanPodkopHand = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  progress: number, // 0..1 (<0.55 telegraph, >=0.55 hand eruption)
  time: number
) => {
  ctx.save();
  if (progress < 0.55) {
    const u = Math.max(0, Math.min(1, progress / 0.55));
    ctx.fillStyle = `rgba(234, 88, 12, ${0.14 + u * 0.24})`;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = u > 0.72 ? '#fef08a' : '#f97316';
    ctx.lineWidth = 3 + u * 2.5;
    ctx.setLineDash([12, 8]);
    ctx.lineDashOffset = -time * 95;
    ctx.beginPath();
    ctx.arc(x, y, radius * (1.05 - u * 0.12), 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  } else {
    const u = Math.max(0, Math.min(1, (progress - 0.55) / 0.45));
    const pop = Math.sin(u * Math.PI);
    const fade = 1 - Math.max(0, (u - 0.65) / 0.35);
    ctx.globalAlpha = fade;

    // Ground rupture ring
    ctx.fillStyle = '#1c1917';
    ctx.strokeStyle = '#ea580c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(x, y + 6, radius * 0.68, radius * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Long dark orange-veined clawed forearm bursting up from below
    const armH = 88 * pop;
    ctx.translate(x, y);
    ctx.fillStyle = '#111827';
    ctx.strokeStyle = '#9a3412';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-18, 4);
    ctx.lineTo(-14, -armH);
    ctx.lineTo(14, -armH);
    ctx.lineTo(18, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing orange veins along the erupting arm
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-8, 0);
    ctx.lineTo(4, -armH * 0.5);
    ctx.lineTo(-5, -armH * 0.92);
    ctx.moveTo(8, 0);
    ctx.lineTo(-3, -armH * 0.45);
    ctx.lineTo(7, -armH * 0.92);
    ctx.stroke();

    // Spread zombie claws at top
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#fb923c';
    ctx.lineWidth = 2;
    for (const dx of [-16, 0, 16]) {
      ctx.beginPath();
      ctx.moveTo(dx - 4, -armH + 2);
      ctx.lineTo(dx, -armH - 22 * pop);
      ctx.lineTo(dx + 4, -armH + 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.restore();
};

export const getZombieUtvmanCoreWorldPos = (
  x: number,
  y: number,
  radius: number,
  opts: SpriteRenderOptions
): { x: number; y: number } => {
  const sprite = getLoadedSprite('zombie_utvman');
  const pose = solvePose(y, radius, opts, true);
  const anchors = getRigAnchorContext(sprite ? 'zombie_utvman' : 'zombie_utsm', radius, pose);
  return toWorldFromPose(x, pose, anchors.torsoPt(0.02, -0.38));
};

// ============================================================
// Articulated Hero Renderer
// ============================================================

export const drawHeroSprite = (
  ctx: CanvasRenderingContext2D,
  charId: CharacterId,
  x: number,
  y: number,
  radius: number,
  opts: SpriteRenderOptions
) => {
  const r = radius * (opts.scaleMultiplier ?? 1);
  const alpha = opts.gt5Invisible ? 0.24 : opts.alphaOverride ?? 1;
  if (alpha <= 0.01) return;

  if (charId === 'jeffrey') {
    renderDoomGodOrJeffrey(ctx, x, y, r, {
      angle: opts.angle,
      time: opts.time,
      walkPhase: opts.walkPhase,
      isMoving: opts.isMoving,
      hitFlash: opts.hitFlash,
      shieldRatio: opts.shieldRatio,
      swing: opts.attackSwing,
      stompProgress: opts.jeffreyStompProgress,
      lasersActive: opts.jeffreyLasersActive,
      interferenceProgress: opts.jeffreyInterferenceProgress,
      voidActive: opts.jeffreyVoidActive,
      alpha,
    });
    return;
  }

  if (charId === 'gt_x18') {
    renderGtX18(ctx, x, y, r, opts);
    return;
  }

  if (charId === 'speaker_carrier') {
    renderSpeakerCarrierStatic(ctx, x, y, r, {
      ...opts,
      alphaOverride: alpha,
    });
    return;
  }

  const t = opts.time ?? 0;

  if ((charId === 'drillman' && opts.drillBurrowed) || (charId === 'siren_titan' && opts.sirenDrillBurrowed)) {
    ctx.save();
    ctx.globalAlpha = alpha;
    if (opts.grayscale) {
      ctx.filter = 'grayscale(100%) contrast(1.06)';
    }
    ctx.translate(x, y);
    ctx.fillStyle = charId === 'siren_titan' ? '#052e16' : '#451a03';
    ctx.strokeStyle = charId === 'siren_titan' ? '#22c55e' : '#f97316';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 8, r * 0.95, r * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = charId === 'siren_titan' ? '#4ade80' : '#fb923c';
    ctx.beginPath();
    ctx.moveTo(-r * 0.3, 6);
    ctx.lineTo(0, -r * 0.48 + Math.sin(t * 28) * 4);
    ctx.lineTo(r * 0.3, 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    return;
  }

  let spriteKey: SpriteKey = charId;
  if (charId === 'titan' && opts.titanBattleMode) spriteKey = 'titan_battle';
  if (charId === 'gt5' && opts.gt5BattleMode) spriteKey = 'gt5_combat';

  const sprite = getLoadedSprite(spriteKey) ?? getLoadedSprite(charId);
  const accent = CHARACTERS[charId]?.accentHex ?? '#38bdf8';
  const hitFlash = (opts.hitFlash ?? 0) > 0.05;
  const pose = solvePose(y, r, opts, false);

  ctx.save();
  ctx.globalAlpha = alpha;
  if (opts.grayscale) {
    ctx.filter = 'grayscale(100%) contrast(1.06)';
  }

  // Status aura rings
  if (
    opts.isFlaming ||
    opts.execAstroSpeedActive ||
    opts.clockTimeStopActive ||
    opts.rtxActive ||
    opts.gt5ShieldRushActive ||
    opts.sirenVoidActive
  ) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = opts.execAstroSpeedActive
      ? '#f87171'
      : opts.clockTimeStopActive
        ? '#e2e8f0'
        : opts.rtxActive
          ? '#60a5fa'
          : opts.sirenVoidActive
            ? '#a855f7'
            : accent;
    ctx.globalAlpha = alpha * 0.52;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x, pose.drawY, r * 1.18 + Math.sin(t * 14) * 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  drawGroundShadow(ctx, x, y, r);

  // Jetpack / rush exhaust flames behind character
  if (opts.titanRushActive || opts.speakerJetpackActive || opts.armoredJetpackActive || opts.isDashing) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const flameLen = r * (0.65 + Math.sin(t * 45) * 0.2);
    const fx = x - pose.dir * r * 0.45;
    const fy = pose.drawY + r * 0.1;
    ctx.fillStyle =
      charId === 'armored_speakerman'
        ? '#ef4444'
        : charId === 'speakerman' || charId === 'injured_speakerman'
          ? '#fb923c'
          : '#38bdf8';
    ctx.globalAlpha = alpha * 0.65;
    ctx.beginPath();
    ctx.ellipse(fx - pose.dir * flameLen * 0.4, fy, flameLen * 0.55, r * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.save();
  ctx.translate(x, pose.drawY);

  if (pose.spinAngle !== null) {
    ctx.rotate(pose.spinAngle);
  } else {
    ctx.scale(pose.dir, 1);
    ctx.rotate(pose.bodyTilt);
  }

  const rig = sprite ? getSpriteRig(sprite, spriteKey) : null;

  if (sprite && rig) {
    const { h: targetH } = getSpriteSize(sprite, r);
    const scale = targetH / Math.max(1, rig.baseH);
    const ox = rig.originX;
    const oy = rig.originY;
    const bodyUnit = rig.baseH / 120;

    ctx.save();
    ctx.scale(scale, scale);

    // 0. Watchman TVMan raised purple dorsal claws overlay (visible immediately at normal proportional size, hidden while out/on cooldown)
    if (charId === 'watchman_tvman' && !opts.wmTvClawsOut) {
      const clawsSprite = getLoadedSprite('watchman_tvman_claws');
      const clawsRig = clawsSprite ? getWatchmanClawsRig(clawsSprite) : null;
      if (clawsSprite && clawsRig) {
        const clawS =
          sprite.origHeight && clawsSprite.origHeight
            ? sprite.origHeight / clawsSprite.origHeight
            : 1;
        const clawSwing =
          pose.armsFiring
            ? 0.25 + Math.sin(t * 28) * 0.08
            : Math.sin(t * 5.2) * 0.09 + ((opts.attackSwing ?? 0) > 0 ? 0.28 : 0);
        ctx.save();
        ctx.translate(rig.torsoLeftX - ox - 2 * bodyUnit, rig.shoulderY - oy - 2 * bodyUnit);
        ctx.rotate(-0.18 - clawSwing);
        ctx.scale(clawS, clawS);
        ctx.drawImage(
          hitFlash ? clawsRig.leftClaw.flashCanvas : clawsRig.leftClaw.canvas,
          -clawsRig.leftClaw.localPivotX,
          -clawsRig.leftClaw.localPivotY
        );
        ctx.restore();

        ctx.save();
        ctx.translate(rig.torsoRightX - ox + 2 * bodyUnit, rig.shoulderY - oy - 2 * bodyUnit);
        ctx.rotate(0.18 + clawSwing);
        ctx.scale(clawS, clawS);
        ctx.drawImage(
          hitFlash ? clawsRig.rightClaw.flashCanvas : clawsRig.rightClaw.canvas,
          -clawsRig.rightClaw.localPivotX,
          -clawsRig.rightClaw.localPivotY
        );
        ctx.restore();
      }
    }

    // 0b. Executioner & Astro Titan Speaker Man back Astro Coil (floating/spinning behind upper torso)
    if (charId === 'executioner') {
      const coil = getLoadedSprite('exec_coil');
      if (coil) {
        const coilSpin = opts.execAstroSpeedActive ? t * 14 : t * 0.9;
        const cw = coil.width * 1.15;
        const ch = coil.height * 1.15;
        ctx.save();
        ctx.translate(
          pose.torsoOffsetX * 0.45 * bodyUnit,
          rig.neckY - oy + 8 * bodyUnit + pose.torsoOffsetY * bodyUnit
        );
        ctx.rotate(coilSpin);
        ctx.drawImage(hitFlash ? coil.flashCanvas : coil.canvas, -cw / 2, -ch / 2, cw, ch);
        ctx.restore();
      }
    }

    if (charId === 'astro_speakerman') {
      const coil = getLoadedSprite('astro_speakerman_coil');
      if (coil) {
        const fastCoil = !!opts.astroAirShotActive || !!opts.astroMasteryCoilSpin;
        const coilSpin = fastCoil ? t * 16 : t * 0.85;
        const cw = rig.baseW * 0.78;
        const ch = cw * (coil.height / Math.max(1, coil.width));
        ctx.save();
        ctx.translate(
          pose.torsoOffsetX * 0.42 * bodyUnit,
          rig.neckY - oy + 12 * bodyUnit + pose.torsoOffsetY * bodyUnit
        );
        ctx.rotate(coilSpin);
        ctx.drawImage(hitFlash ? coil.flashCanvas : coil.canvas, -cw / 2, -ch / 2, cw, ch);
        ctx.restore();
      }

      if (!opts.astroSpeakersDetached) {
        const spkSprite = getLoadedSprite('astro_speakerman_speakers');
        const spkRig = spkSprite ? getAstroSpeakersRig(spkSprite) : null;
        if (spkSprite && spkRig) {
          const spkS = (rig.baseW * 0.92) / Math.max(1, spkRig.baseW);
          const spkPulse = (opts.astroSoundBlastProgress ?? 0) > 0 ? Math.sin(t * 36) * 0.14 : 0;
          ctx.save();
          ctx.translate(rig.torsoLeftX - ox - 1 * bodyUnit + pose.torsoOffsetX * 0.4 * bodyUnit, rig.shoulderY - oy + pose.torsoOffsetY * bodyUnit);
          ctx.rotate(-0.08 - spkPulse);
          ctx.scale(spkS, spkS);
          ctx.drawImage(hitFlash ? spkRig.leftPod.flashCanvas : spkRig.leftPod.canvas, -spkRig.leftPod.localPivotX, -spkRig.leftPod.localPivotY);
          ctx.restore();

          ctx.save();
          ctx.translate(rig.torsoRightX - ox + 1 * bodyUnit + pose.torsoOffsetX * 0.4 * bodyUnit, rig.shoulderY - oy + pose.torsoOffsetY * bodyUnit);
          ctx.rotate(0.08 + spkPulse);
          ctx.scale(spkS, spkS);
          ctx.drawImage(hitFlash ? spkRig.rightPod.flashCanvas : spkRig.rightPod.canvas, -spkRig.rightPod.localPivotX, -spkRig.rightPod.localPivotY);
          ctx.restore();
        }
      }
    }

    // 0c. Diego separate dinosaur tail extending backward from waist/hip
    if (charId === 'diego') {
      const tail = getLoadedSprite('diego_tail');
      if (tail) {
        const tailBaseW = rig.baseW * 1.15;
        const tailH = tailBaseW * (tail.height / Math.max(1, tail.width));
        const tailWhip =
          opts.diegoSpinActive || (opts.diegoLeapPhase ?? 0) > 0
            ? Math.sin(t * 28) * 0.45
            : opts.isMoving
              ? Math.sin(t * 9) * 0.22
              : Math.sin(t * 3.2) * 0.1;
        ctx.save();
        ctx.translate(
          rig.torsoLeftX - ox + 4 * bodyUnit + pose.torsoOffsetX * 0.45 * bodyUnit,
          rig.waistY - oy - 2 * bodyUnit + pose.torsoOffsetY * bodyUnit
        );
        ctx.rotate(-0.18 + tailWhip);
        ctx.drawImage(
          hitFlash ? tail.flashCanvas : tail.canvas,
          -tailBaseW * 0.92,
          -tailH * 0.55,
          tailBaseW,
          tailH
        );
        ctx.restore();
      }
    }

    // 1 & 2. Legs (articulated knees + 2.5D stride lift)
    drawHumanoidLegs(ctx, rig, pose, hitFlash, opts.articulatedKnees !== false);

    // 3. Torso
    drawPart(
      ctx,
      rig.torso,
      ox,
      oy,
      0,
      hitFlash,
      pose.torsoOffsetX * bodyUnit,
      pose.torsoOffsetY * bodyUnit,
      pose.torsoScaleX,
      1
    );

    // 4. Head
    drawPart(
      ctx,
      rig.head,
      ox,
      oy,
      pose.headTilt,
      hitFlash,
      pose.torsoOffsetX * 0.65 * bodyUnit,
      (pose.torsoOffsetY + pose.headBobY) * bodyUnit,
      pose.headScale,
      pose.headScale
    );

    // 5. Back arm (top layer)
    if (rig.backArm && !opts.gt5HideLeftArm && !opts.sirenHideArms) {
      drawPart(
        ctx,
        rig.backArm,
        ox,
        oy,
        pose.backArmAngle,
        hitFlash,
        pose.torsoOffsetX * 0.35 * bodyUnit,
        (pose.torsoOffsetY + pose.backArmOffsetY) * bodyUnit
      );
    }

    // 6. Front arm + attached held weapon
    if (rig.frontArm && !opts.tvmanHandTeleportHideArm && !opts.gt5HideRightArm && !opts.sirenHideArms) {
      ctx.save();
      ctx.translate(
        rig.frontArm.pivotX - ox + pose.torsoOffsetX * 0.6 * bodyUnit,
        rig.frontArm.pivotY - oy + (pose.torsoOffsetY + pose.frontArmOffsetY) * bodyUnit
      );
      ctx.rotate(pose.frontArmAngle);
      ctx.drawImage(
        hitFlash ? rig.frontArm.flashCanvas : rig.frontArm.canvas,
        -rig.frontArm.localPivotX,
        -rig.frontArm.localPivotY
      );

      // Held weapons attached directly inside the front arm's closed fist
      const handX = rig.frontGripX;
      const handY = rig.frontGripY;

      if (charId === 'titan' && !opts.titanHammerThrown && opts.titanBattleMode) {
        const hammer = getLoadedSprite('titan_hammer');
        if (hammer) {
          const hs = rig.baseH * 0.58;
          ctx.save();
          ctx.translate(handX, handY);
          ctx.rotate(opts.titanHammerSpin ? t * 20 : 0.46);
          ctx.drawImage(hammer.canvas, -hs * 0.32, -hs * 0.68, hs, hs);
          ctx.restore();
        }
      }

      if (
        (charId === 'speakerman' || charId === 'injured_speakerman') &&
        !opts.speakerKnifeMissing &&
        (opts.attackSwing ?? 0) > 0 &&
        (opts.attackKind === 'utsm_knife' ||
          opts.attackKind === 'speaker_knife' ||
          opts.attackKind === 'injured_speakerman_knife_stab')
      ) {
        const knife = getLoadedSprite('speakerman_knife');
        if (knife) {
          const kw = rig.baseH * 0.42;
          const kh = kw * (knife.height / Math.max(1, knife.width));
          ctx.save();
          ctx.translate(handX, handY);
          ctx.rotate(Math.PI - 0.14);
          ctx.drawImage(knife.canvas, -kw * 0.8, -kh * 0.52, kw, kh);
          ctx.restore();
        }
      }

      if (charId === 'astro_speakerman' && !opts.astroSpearMissing) {
        const spear = getLoadedSprite('astro_speakerman_spear');
        if (spear) {
          const sh = rig.baseH * 0.82;
          const sw = sh * (spear.width / Math.max(1, spear.height));
          ctx.save();
          ctx.translate(handX, handY);
          ctx.rotate(0.55);
          ctx.drawImage(hitFlash ? spear.flashCanvas : spear.canvas, -sw * 0.22, -sh * 0.78, sw, sh);
          ctx.restore();
        }
      }

      if (charId === 'armored_speakerman') {
        const axe = getLoadedSprite('armored_speakerman_axe');
        if (axe) {
          const ah = rig.baseH * (opts.armoredSpinActive ? 0.92 : 0.82);
          const aw = ah * (axe.width / Math.max(1, axe.height));
          ctx.save();
          ctx.translate(handX + 5 * bodyUnit, handY - 3 * bodyUnit);
          // Handle grip is at top-right (ARMORED_AXE_GRIP.nx, ny); blade points bottom-left (~+2.5 rad),
          // so rotating by -2.95 rad holds the axe upright-forward in idle and -1.85 rad sweeps wide during attacks.
          ctx.rotate(opts.armoredSpinActive ? -1.42 : opts.attackKind === 'armored_axe' ? -1.85 : -2.95);
          ctx.drawImage(
            hitFlash ? axe.flashCanvas : axe.canvas,
            -aw * ARMORED_AXE_GRIP.nx,
            -ah * ARMORED_AXE_GRIP.ny,
            aw,
            ah
          );
          ctx.restore();
        }
      }

      if (
        charId === 'watchman_tvman' &&
        ((opts.wmTvSlamProgress ?? 0) > 0 ||
          opts.attackKind === 'wm_tv_sword' ||
          opts.attackKind === 'wm_tv_sweep')
      ) {
        const sword = getLoadedSprite('watchman_sword');
        ctx.save();
        ctx.translate(handX, handY);
        ctx.rotate(-Math.PI * 0.54);
        const sImg = sword ? sword.purpleCanvas ?? sword.canvas : null;
        if (sImg) {
          const sh = rig.baseH * 0.72;
          const sw = sh * (sImg.width / Math.max(1, sImg.height));
          ctx.drawImage(sImg, -sw * 0.8, -sh * 0.2, sw, sh);
        } else {
          ctx.strokeStyle = '#c084fc';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(0, 10);
          ctx.lineTo(0, -45);
          ctx.stroke();
        }
        ctx.restore();
      }

      ctx.restore();
    }

    ctx.restore();
  } else if (sprite) {
    const { w: sw, h: sh } = getSpriteSize(sprite, r);
    const img = hitFlash ? sprite.flashCanvas : sprite.canvas;
    ctx.drawImage(img, -sw / 2, -sh * 0.56, sw, sh);
  } else {
    ctx.fillStyle = hitFlash ? '#ffffff' : accent;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Dynamic emitter glow tied directly to pose & sprite rig
  const heroGlowCol =
    charId === 'mafia'
      ? opts.mafiaLasersActive
        ? '#fde047'
        : '#a3e635'
      : accent;
  drawPoseMuzzleAndCoreGlow(ctx, r, t, accent, pose, opts, heroGlowCol, spriteKey, charId);

  const heroAnchors = getRigAnchorContext(spriteKey, r, pose);

  // Hero overlays in rig-aligned body space (Executioner cross flare is drawn on the detached scythe below)

  if (charId === 'tvman' && opts.tvmanScreenActive) {
    const screenColor =
      opts.tvmanScreenMode === 'orange'
        ? '#f97316'
        : opts.tvmanScreenMode === 'white'
          ? '#f8fafc'
          : '#ef4444';
    const screenPt = heroAnchors.headPt(0, -0.92);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = screenColor;
    ctx.globalAlpha = 0.45 + Math.sin(t * 18) * 0.12;
    ctx.beginPath();
    ctx.arc(screenPt.lx, screenPt.ly, r * 0.52, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (opts.injuredAbsorbActive || (opts.tvmanClawAbsorb ?? 0) > 0.05 || opts.sirenAbsorbActive || opts.sirenTvAbsorbActive) {
    const absorbPt =
      charId === 'injured_titan'
        ? heroAnchors.backHand
        : charId === 'injured_tvman'
          ? heroAnchors.headPt(0, -1.26)
          : heroAnchors.torsoPt(0.04, -0.40);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle =
      charId === 'injured_titan'
        ? '#22d3ee'
        : charId === 'siren_titan'
          ? opts.sirenTvAbsorbActive
            ? '#a855f7'
            : '#22c55e'
          : charId === 'tvman' || charId === 'watchman_tvman'
            ? '#4ade80'
            : '#c084fc';
    ctx.lineWidth = opts.sirenAbsorbActive ? 3.5 : 3;
    ctx.globalAlpha = opts.sirenAbsorbActive ? 0.78 : 0.65;
    if (opts.sirenAbsorbActive) {
      ctx.setLineDash([8, 6]);
      ctx.lineDashOffset = -t * 48;
    }
    ctx.beginPath();
    ctx.arc(absorbPt.lx, absorbPt.ly, r * (opts.sirenAbsorbActive ? 0.42 : 0.34) + Math.sin(t * 20) * 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  if (opts.injuredHeldOrb) {
    const heldPt =
      charId === 'injured_titan'
        ? heroAnchors.backHand
        : heroAnchors.headPt(0, -1.26);
    ctx.save();
    ctx.fillStyle = opts.injuredHeldOrb.color;
    ctx.beginPath();
    ctx.arc(heldPt.lx, heldPt.ly, r * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = opts.injuredHeldOrb.coreColor;
    ctx.beginPath();
    ctx.arc(heldPt.lx, heldPt.ly, r * 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (opts.upgradeScientistReflectActive || opts.astroReflectActive) {
    ctx.save();
    ctx.strokeStyle = opts.astroReflectActive ? '#f87171' : '#38bdf8';
    ctx.lineWidth = 3.2;
    ctx.globalAlpha = 0.62;
    ctx.setLineDash([10, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.45, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  if (opts.clockSelfHealActive) {
    ctx.save();
    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 3;
    ctx.globalAlpha = 0.75;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();

  // Separate floating Executioner scythe (drawn independently outside character rig lock)
  if (charId === 'executioner') {
    drawExecutionerFloatingScythe(ctx, x, y, r, pose, opts, hitFlash);
  }

  // Armored Upgrade Titan Speaker Man: spinning crimson axe slash rings
  if (charId === 'armored_speakerman' && opts.armoredSpinActive) {
    ctx.save();
    ctx.translate(x, pose.drawY);
    ctx.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 2; k++) {
      const a0 = t * 19 + k * Math.PI;
      ctx.strokeStyle = k === 0 ? '#ef4444' : '#fca5a5';
      ctx.lineWidth = k === 0 ? 7 : 3.5;
      ctx.globalAlpha = k === 0 ? 0.65 : 0.82;
      ctx.beginPath();
      ctx.arc(0, 0, r * (1.72 - k * 0.2), a0, a0 + Math.PI * 0.88);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Armored Upgrade Titan Speaker Man: charging red blaster orb glow
  if (charId === 'armored_speakerman' && (opts.armoredChargeRatio ?? 0) > 0) {
    const cr = Math.min(1, opts.armoredChargeRatio ?? 0);
    const orbR = r * (0.22 + cr * 0.36);
    const ox = x + pose.dir * r * 0.95;
    const oy = pose.drawY - r * 0.08;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const grad = ctx.createRadialGradient(ox, oy, 2, ox, oy, orbR * 2.1);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.38, '#ef4444');
    grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(ox, oy, orbR * 2.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fca5a5';
    ctx.lineWidth = 2.5;
    ctx.globalAlpha = 0.72 + Math.sin(t * 28) * 0.22;
    ctx.beginPath();
    ctx.arc(ox, oy, orbR * (1.15 + Math.sin(t * 36) * 0.12), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // World-space expanding sonic blast ring
  const blastProg = Math.max(
    opts.speakerSoundBlastProgress ?? 0,
    opts.astroSoundBlastProgress ?? 0,
    opts.armoredSoundBlastProgress ?? 0
  );
  if (blastProg > 0) {
    const p = blastProg;
    ctx.save();
    ctx.strokeStyle = charId === 'upgrade_scientist' ? '#fb923c' : '#ef4444';
    ctx.globalAlpha = Math.max(0.15, 0.85 * (1 - p * 0.5));
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(x, y, r * (0.8 + p * 2.2), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  if ((opts.shieldRatio ?? 0) > 0) {
    drawShieldRing(ctx, x, pose.drawY, r, opts.shieldRatio ?? 0, accent, t);
  }

  ctx.restore();
};

// ============================================================
// Articulated Enemy & Boss Renderer
// ============================================================

export const drawEnemySprite = (
  ctx: CanvasRenderingContext2D,
  enemyId: EnemyId,
  x: number,
  y: number,
  radius: number,
  opts: SpriteRenderOptions
) => {
  if (enemyId === 'zombie_utvman' && opts.zombieUtvmanPhase2) {
    if (opts.blackClone) {
      ctx.save();
      ctx.filter = 'brightness(0.14) contrast(1.45)';
      renderZombieUtvmanPhase2(ctx, x, y, radius, opts);
      ctx.restore();
    } else {
      renderZombieUtvmanPhase2(ctx, x, y, radius, opts);
    }
    return;
  }

  // Zombie Upgrade Titan TV Man Phase 1: 10-circle Teleport scatter/reassemble
  if (
    enemyId === 'zombie_utvman' &&
    (opts.zombieUtvmanTeleportProgress ?? 0) > 0 &&
    (opts.zombieUtvmanTeleportProgress ?? 0) < 1 &&
    Array.isArray(opts.zombieUtvmanTeleportNodes) &&
    opts.zombieUtvmanTeleportNodes.length > 0
  ) {
    const p = opts.zombieUtvmanTeleportProgress ?? 0;
    const t = opts.time ?? 0;
    const nodes = opts.zombieUtvmanTeleportNodes;
    ctx.save();
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      let cx: number;
      let cy: number;
      if (p < 0.35) {
        const u = p / 0.35;
        cx = n.startX + (n.scatterX - n.startX) * u;
        cy = n.startY + (n.scatterY - n.startY) * u;
      } else if (p < 0.72) {
        const u = (p - 0.35) / 0.37;
        cx = n.scatterX + (n.endX - n.scatterX) * u;
        cy = n.scatterY + (n.endY - n.scatterY) * u;
      } else {
        const u = (p - 0.72) / 0.28;
        cx = n.endX + (x - n.endX) * u;
        cy = n.endY + (y - n.endY) * u;
      }
      const rCirc = n.radius * (0.9 + Math.sin(t * 20 + i) * 0.16);
      ctx.fillStyle = '#18181b';
      ctx.strokeStyle = i % 2 === 0 ? '#ec4899' : '#e11d48';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, rCirc, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f472b6';
      ctx.globalAlpha = 0.7;
      ctx.beginPath();
      ctx.arc(cx, cy, rCirc * 0.38, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.restore();
    if (p >= 0.14 && p <= 0.86) return;
  }

  const alpha = (opts.teleportAlpha ?? 1) * (opts.alphaOverride ?? 1);
  if (alpha <= 0.01) return;

  let spriteKey: SpriteKey = enemyId;
  if (enemyId === 'gman4' && opts.oldGt4Model) spriteKey = 'gman4_old';
  if (enemyId === 'astroufo' && opts.astroBroken) spriteKey = 'astroufo_broken';
  if (enemyId === 'infected_speakerman' && opts.infectedGt3Phase) spriteKey = 'inf_gt3';
  if (enemyId === 'astrojuggernaut' && opts.babyJuggPhase) spriteKey = 'baby_astro_juggernaut';

  const sprite = getLoadedSprite(spriteKey) ?? getLoadedSprite(enemyId);
  const accent = ENEMIES[enemyId]?.accentHex ?? '#ef4444';
  const t = opts.time ?? 0;
  const hitFlash = (opts.hitFlash ?? 0) > 0.05;
  const pose = solvePose(y, radius, opts, true);

  ctx.save();
  ctx.globalAlpha = alpha;
  if (opts.blackClone) {
    ctx.filter = 'brightness(0.14) contrast(1.45)';
  } else if (opts.grayscale) {
    ctx.filter = 'grayscale(100%) contrast(1.06)';
  }

  if (enemyId === 'astroduchess') {
    const ring = getLoadedSprite('astroduchess_ring');
    const ringSpin = opts.duchessRingSpin ?? t * 2.4;
    ctx.save();
    ctx.translate(x, pose.drawY);
    ctx.rotate(ringSpin);
    const ringR = radius * 1.48;
    if (ring) {
      ctx.drawImage(ring.canvas, -ringR, -ringR, ringR * 2, ringR * 2);
    } else {
      ctx.strokeStyle = opts.duchessPhase2 ? '#ef4444' : '#f87171';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, ringR * 0.85, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (enemyId === 'watchman' && (opts.doomIntroSmoke ?? 0) > 0.02) {
    ctx.save();
    ctx.fillStyle = `rgba(15, 23, 42, ${0.55 * (opts.doomIntroSmoke ?? 0)})`;
    ctx.beginPath();
    ctx.arc(x, y, radius * 1.65, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawGroundShadow(ctx, x, y, radius);

  const redEnraged =
    !!opts.doomRedPhase ||
    !!opts.astroRedCombo ||
    !!opts.duchessPhase2 ||
    !!opts.juggMegaDashActive;

  ctx.save();
  ctx.translate(x, pose.drawY);

  if (pose.spinAngle !== null) {
    ctx.rotate(pose.spinAngle);
  } else {
    ctx.scale(pose.dir, 1);
    ctx.rotate(pose.bodyTilt);
  }

  const rig = sprite ? getSpriteRig(sprite, spriteKey) : null;

  if (sprite && rig) {
    const { h: targetH } = getSpriteSize(sprite, radius);
    const scale = targetH / Math.max(1, rig.baseH);
    const ox = rig.originX;
    const oy = rig.originY;
    const bodyUnit = rig.baseH / 120;
    const hideDetainerArms = enemyId === 'detainer' && !!opts.detainerArmless;

    ctx.save();
    ctx.scale(scale, scale);

    if (enemyId === 'astrojuggernaut' && opts.babyJuggPhase) {
      const tail = getLoadedSprite('baby_astro_juggernaut_tail');
      if (tail) {
        const tailBaseW = rig.baseW * 0.92;
        const tailH = tailBaseW * (tail.height / Math.max(1, tail.width));
        const whip = (opts.babyJuggFallProgress ?? 0) > 0.15 ? 0 : Math.sin(t * 10) * 0.12;
        ctx.save();
        // Anchor directly behind the lower-back/waist (originY is 0.56 * h, waist sits just below it)
        ctx.translate(-rig.baseW * 0.02, rig.baseH * 0.01);
        ctx.rotate(0.06 + whip);
        ctx.drawImage(
          hitFlash ? tail.flashCanvas : tail.canvas,
          -tailBaseW * 0.92,
          -tailH * 0.25,
          tailBaseW,
          tailH
        );
        ctx.restore();
      }
    }

    if (rig.arch === 'hover_head') {
      drawPart(
        ctx,
        rig.torso,
        ox,
        oy,
        0,
        hitFlash,
        pose.torsoOffsetX * bodyUnit,
        pose.torsoOffsetY * bodyUnit,
        pose.torsoScaleX,
        1
      );
      drawPart(
        ctx,
        rig.head,
        ox,
        oy,
        pose.headTilt,
        hitFlash,
        pose.torsoOffsetX * 0.65 * bodyUnit,
        (pose.torsoOffsetY + pose.headBobY) * bodyUnit,
        pose.headScale,
        pose.headScale
      );
    } else {
      drawHumanoidLegs(ctx, rig, pose, hitFlash, true);

      drawPart(
        ctx,
        rig.torso,
        ox,
        oy,
        0,
        hitFlash,
        pose.torsoOffsetX * bodyUnit,
        pose.torsoOffsetY * bodyUnit,
        pose.torsoScaleX,
        1
      );
      drawPart(
        ctx,
        rig.head,
        ox,
        oy,
        pose.headTilt,
        hitFlash,
        pose.torsoOffsetX * 0.65 * bodyUnit,
        (pose.torsoOffsetY + pose.headBobY) * bodyUnit,
        pose.headScale,
        pose.headScale
      );

      // Arms drawn on top layer for all enemies
      if (rig.backArm && !hideDetainerArms) {
        drawPart(
          ctx,
          rig.backArm,
          ox,
          oy,
          pose.backArmAngle,
          hitFlash,
          pose.torsoOffsetX * 0.35 * bodyUnit,
          (pose.torsoOffsetY + pose.backArmOffsetY) * bodyUnit
        );
      }

      if (rig.frontArm && !hideDetainerArms) {
        ctx.save();
        ctx.translate(
          rig.frontArm.pivotX - ox + pose.torsoOffsetX * 0.6 * bodyUnit,
          rig.frontArm.pivotY - oy + (pose.torsoOffsetY + pose.frontArmOffsetY) * bodyUnit
        );
        ctx.rotate(pose.frontArmAngle);
        ctx.drawImage(
          hitFlash ? rig.frontArm.flashCanvas : rig.frontArm.canvas,
          -rig.frontArm.localPivotX,
          -rig.frontArm.localPivotY
        );

        if (enemyId === 'watchman' && !opts.doomSwordThrown) {
          const sword = getLoadedSprite('watchman_sword');
          const slam = opts.doomSlamProgress ?? 0;
          const glow = opts.doomSwordGlow ?? 0;
          ctx.save();
          ctx.translate(rig.frontGripX, rig.frontGripY);
          ctx.rotate(-Math.PI * 0.54);
          const sImg = sword ? (glow > 0.25 || slam > 0 ? sword.orangeCanvas ?? sword.canvas : sword.canvas) : null;
          if (sImg) {
            const sh = rig.baseH * 0.72;
            const sw = sh * (sImg.width / Math.max(1, sImg.height));
            ctx.drawImage(sImg, -sw * 0.8, -sh * 0.2, sw, sh);
          } else {
            ctx.strokeStyle = '#f97316';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(0, 10);
            ctx.lineTo(0, -52);
            ctx.stroke();
          }
          ctx.restore();
        }
        ctx.restore();
      }
    }

    ctx.restore();
  } else if (sprite) {
    const { w: sw, h: sh } = getSpriteSize(sprite, radius);
    const img = hitFlash ? sprite.flashCanvas : sprite.canvas;
    ctx.drawImage(img, -sw / 2, -sh * 0.56, sw, sh);
  } else {
    ctx.fillStyle = hitFlash ? '#ffffff' : accent;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.88, 0, Math.PI * 2);
    ctx.fill();
  }

  // Emitter glows for boss/enemy attacks and lasers
  const enemyGlowCol =
    enemyId === 'gman4'
      ? '#facc15'
      : enemyId === 'scientist'
        ? (opts.scientistAcidAnim ?? 0) > 0.1
          ? '#a3e635'
          : '#facc15'
        : enemyId === 'skull'
          ? '#a3e635'
          : enemyId === 'watchman'
            ? '#f97316'
            : enemyId === 'zombie_utsm'
              ? '#dc2626'
              : enemyId === 'infected_speakerman'
                ? opts.infectedGt3Phase
                  ? '#fb923c'
                  : '#eab308'
                : '#ef4444';

  drawPoseMuzzleAndCoreGlow(ctx, radius, t, accent, pose, opts, enemyGlowCol, spriteKey, enemyId);

  // Skull mouth acid glow during windup / spray
  if (enemyId === 'skull' && ((opts.acidTelegraph ?? 0) > 0.05 || opts.skullVomitActive)) {
    const skullAnchors = getRigAnchorContext(spriteKey, radius, pose);
    const mouthPt = skullAnchors.headPt(0.22, -0.68);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = '#a3e635';
    ctx.globalAlpha = opts.skullVomitActive ? 0.85 : 0.35 + (opts.acidTelegraph ?? 0) * 0.5;
    ctx.beginPath();
    ctx.arc(mouthPt.lx, mouthPt.ly, radius * 0.24, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Zombie UTSM core & shoulder blasters dynamic glows
  if (enemyId === 'zombie_utsm') {
    const zombieAnchors = getRigAnchorContext(spriteKey, radius, pose);
    const corePt = zombieAnchors.torsoPt(0.04, -0.40);
    const isFiringLaser = !!opts.zombieLaserActive || (opts.laserWindup ?? 0) > 0;
    const isFiringBlasters = (opts.zombieBlasterAnim ?? 0) > 0;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const coreR = radius * (isFiringLaser ? 0.34 : 0.22) * (1 + Math.sin(t * 18) * 0.12);
    ctx.fillStyle = '#dc2626';
    ctx.globalAlpha = isFiringLaser ? 0.95 : 0.7;
    ctx.beginPath();
    ctx.arc(corePt.lx, corePt.ly, coreR, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fee2e2';
    ctx.beginPath();
    ctx.arc(corePt.lx, corePt.ly, coreR * 0.45, 0, Math.PI * 2);
    ctx.fill();

    if (isFiringBlasters) {
      const leftSho = zombieAnchors.torsoPt(-0.48, -0.72);
      const rightSho = zombieAnchors.torsoPt(0.48, -0.72);
      for (const sho of [leftSho, rightSho]) {
        ctx.fillStyle = '#ef4444';
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.arc(sho.lx, sho.ly, radius * 0.18, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(sho.lx, sho.ly, radius * 0.08, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // Zombie Upgrade Titan TV Man Phase 1 pink core glow
  if (enemyId === 'zombie_utvman') {
    const zAnchors = getRigAnchorContext(spriteKey, radius, pose);
    const corePt = zAnchors.torsoPt(0.02, -0.38);
    const isLaser = !!opts.zombieUtvmanCoreLaserActive || (opts.laserWindup ?? 0) > 0;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const coreR = radius * (isLaser ? 0.34 : 0.18) * (1 + Math.sin(t * 18) * 0.12);
    ctx.fillStyle = '#ec4899';
    ctx.globalAlpha = isLaser ? 0.94 : 0.55;
    ctx.beginPath();
    ctx.arc(corePt.lx, corePt.ly, coreR, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fdf2f8';
    ctx.beginPath();
    ctx.arc(corePt.lx, corePt.ly, coreR * 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Astro Carrier glowing eyes, central orange core, hand cannons & summon aura
  if (enemyId === 'astro_carrier') {
    const carrierSp = getLoadedSprite('astro_carrier');
    const { w: cw, h: ch } = carrierSp
      ? getSpriteSize(carrierSp, radius)
      : { w: radius * 1.7, h: radius * 2.52 };
    const topY = -ch * 0.56;
    const toLocal = (pt: { nx: number; ny: number }) => ({
      lx: (pt.nx - 0.5) * cw * pose.dir,
      ly: topY + pt.ny * ch,
    });
    const pulse = 1 + Math.sin(t * 20) * 0.14;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    if ((opts.astroCarrierSummonAnim ?? 0) > 0.02) {
      const sa = opts.astroCarrierSummonAnim ?? 0;
      ctx.strokeStyle = '#fb923c';
      ctx.lineWidth = Math.max(3, radius * 0.06);
      ctx.globalAlpha = 0.72 * sa;
      ctx.beginPath();
      ctx.arc(0, topY + 0.45 * ch, radius * (1.25 + (1 - sa) * 0.65), 0, Math.PI * 2);
      ctx.stroke();
    }
    if (opts.astroCarrierEyeLaserActive) {
      for (const eyePt of [ASTRO_CARRIER_EMITTERS.leftEye, ASTRO_CARRIER_EMITTERS.rightEye]) {
        const p = toLocal(eyePt);
        ctx.fillStyle = '#ef4444';
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.arc(p.lx, p.ly, radius * 0.062 * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(p.lx, p.ly, radius * 0.026 * pulse, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    const coreL = toLocal(ASTRO_CARRIER_EMITTERS.core);
    const coreHot = !!opts.astroCarrierSweepLaserActive;
    ctx.fillStyle = '#f97316';
    ctx.globalAlpha = coreHot ? 0.92 : 0.45;
    ctx.beginPath();
    ctx.arc(coreL.lx, coreL.ly, radius * (coreHot ? 0.24 : 0.13) * pulse, 0, Math.PI * 2);
    ctx.fill();
    if (coreHot) {
      ctx.fillStyle = '#fff7ed';
      ctx.beginPath();
      ctx.arc(coreL.lx, coreL.ly, radius * 0.1 * pulse, 0, Math.PI * 2);
      ctx.fill();
      for (const hPt of [ASTRO_CARRIER_EMITTERS.leftHand, ASTRO_CARRIER_EMITTERS.rightHand]) {
        const hp = toLocal(hPt);
        ctx.fillStyle = '#fb923c';
        ctx.globalAlpha = 0.9;
        ctx.beginPath();
        ctx.arc(hp.lx, hp.ly, radius * 0.16 * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff7ed';
        ctx.beginPath();
        ctx.arc(hp.lx, hp.ly, radius * 0.075 * pulse, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  if (enemyId === 'detainer' && !opts.detainerArmless && opts.detainerHeldOrbs && opts.detainerHeldOrbs.length > 0) {
    for (let i = 0; i < opts.detainerHeldOrbs.length; i++) {
      const orb = opts.detainerHeldOrbs[i];
      const ox = radius * 0.7;
      const oy = (i - (opts.detainerHeldOrbs.length - 1) / 2) * (radius * 0.34);
      ctx.fillStyle = orb.color;
      ctx.beginPath();
      ctx.arc(ox, oy, radius * 0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = orb.coreColor;
      ctx.beginPath();
      ctx.arc(ox, oy, radius * 0.08, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (opts.detainerSelfHitSpark) {
    ctx.save();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(0, -radius * 0.52, radius * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();

  // Boss world-space scream ring for Infected UTSM, Zombie UTSM & Zombie UTVMan
  const zUtvScream = enemyId === 'zombie_utvman' ? (opts.zombieUtvmanScreamProgress ?? 0) : 0;
  const screamProg = Math.max(opts.speakerSoundBlastProgress ?? 0, zUtvScream);
  if (screamProg > 0) {
    const p = screamProg;
    const isZombie = enemyId === 'zombie_utsm';
    const isZombieTv = enemyId === 'zombie_utvman';
    ctx.save();
    ctx.strokeStyle = isZombieTv ? '#ec4899' : isZombie ? '#dc2626' : '#eab308';
    ctx.globalAlpha = Math.max(0.15, 0.85 * (1 - p * 0.45));
    ctx.lineWidth = isZombie || isZombieTv ? 5.5 : 4.5;
    ctx.beginPath();
    ctx.arc(x, y, radius * (0.85 + p * 2.4), 0, Math.PI * 2);
    ctx.stroke();
    if (isZombie || isZombieTv) {
      ctx.strokeStyle = isZombieTv ? '#f43f5e' : '#ef4444';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, y, radius * (0.65 + p * 1.7), 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  if ((opts.chargeTelegraph ?? 0) > 0.02 || (opts.juggRamWindup ?? 0) > 0.02) {
    const ratio = Math.max(opts.chargeTelegraph ?? 0, opts.juggRamWindup ?? 0);
    ctx.save();
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 3.5;
    ctx.globalAlpha = 0.4 + ratio * 0.5;
    ctx.beginPath();
    ctx.arc(x, y, radius * (1.05 + (1 - ratio) * 0.45), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  if (opts.juggStunned || opts.doomStunned) {
    ctx.save();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(x, y - radius * 0.85, radius * 0.42, t * 4, t * 4 + Math.PI * 1.6);
    ctx.stroke();
    ctx.restore();
  }

  if ((opts.shieldRatio ?? 0) > 0) {
    drawShieldRing(ctx, x, pose.drawY, radius, opts.shieldRatio ?? 0, '#ef4444', t);
  }

  ctx.restore();
};

// ============================================================
// Special Props, Projectiles & Infinite Mode Enemies
// ============================================================

export const drawDoomFloatingScreen = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  opts: any
) => {
  const appear = opts.appearScale ?? 1;
  if (appear <= 0.02) return;
  const t = opts.time ?? 0;
  const w = radius * 1.9 * appear;
  const h = radius * 1.35 * appear;

  ctx.save();
  ctx.translate(x, y + Math.sin(t * 4.5 + x * 0.02) * 4);
  ctx.fillStyle = (opts.hitFlash ?? 0) > 0.05 ? '#ffffff' : '#0f172a';
  ctx.strokeStyle = opts.vulnerable ? '#38bdf8' : opts.activeRed ? '#ef4444' : '#f97316';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = opts.activeRed
    ? 'rgba(239, 68, 68, 0.86)'
    : opts.vulnerable
      ? 'rgba(56, 189, 248, 0.35)'
      : 'rgba(249, 115, 22, 0.35)';
  ctx.fillRect(-w * 0.42, -h * 0.38, w * 0.84, h * 0.76);

  if (typeof opts.hp === 'number' && typeof opts.maxHp === 'number' && opts.maxHp > 0) {
    const pct = Math.max(0, Math.min(1, opts.hp / opts.maxHp));
    ctx.fillStyle = '#020617';
    ctx.fillRect(-w * 0.42, -h / 2 - 11, w * 0.84, 5);
    ctx.fillStyle = opts.vulnerable ? '#38bdf8' : '#ef4444';
    ctx.fillRect(-w * 0.42, -h / 2 - 11, w * 0.84 * pct, 5);
  }
  ctx.restore();
};

export const getGt5DetachedArmMuzzleDist = (
  heroRadius: number,
  side: 'left' | 'right',
  battleMode = false,
  ownerCharId: 'gt5' | 'siren_titan' = 'gt5'
): number => {
  const spriteKey: SpriteKey =
    ownerCharId === 'siren_titan' ? 'siren_titan' : battleMode ? 'gt5_combat' : 'gt5';
  const sprite = getLoadedSprite(spriteKey) ?? getLoadedSprite(ownerCharId);
  const rig = sprite ? getSpriteRig(sprite, spriteKey) : null;
  const armPart = rig ? (side === 'left' ? rig.backArm : rig.frontArm) : null;
  if (sprite && rig && armPart && armPart.canvas.height > 1) {
    const { h: targetH } = getSpriteSize(sprite, heroRadius);
    const scale = targetH / Math.max(1, rig.baseH);
    return armPart.canvas.height * scale * 0.42;
  }
  return Math.max(18, heroRadius * 0.42) * 0.55;
};

export const drawGt5DetachedArmSprite = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  side: 'left' | 'right',
  angle: number,
  hpRatio: number,
  time: number,
  firing: boolean,
  hitFlash: number,
  heroRadius: number,
  battleMode = false,
  ownerCharId: 'gt5' | 'siren_titan' = 'gt5'
) => {
  const bobY = Math.sin(time * 5 + (side === 'left' ? 0 : 1.5)) * 3;
  const isSiren = ownerCharId === 'siren_titan';
  const spriteKey: SpriteKey = isSiren ? 'siren_titan' : battleMode ? 'gt5_combat' : 'gt5';
  const sprite = getLoadedSprite(spriteKey) ?? getLoadedSprite(ownerCharId);
  const rig = sprite ? getSpriteRig(sprite, spriteKey) : null;
  const armPart = rig ? (side === 'left' ? rig.backArm : rig.frontArm) : null;
  const glowPrimary = isSiren ? '#22c55e' : '#f59e0b';
  const glowBright = isSiren ? '#86efac' : '#fde047';
  const muzzleCore = isSiren ? '#dcfce7' : '#fef08a';

  if (sprite && rig && armPart && armPart.canvas.width > 1 && armPart.canvas.height > 1) {
    const { h: targetH } = getSpriteSize(sprite, heroRadius);
    const scale = targetH / Math.max(1, rig.baseH);
    const armW = armPart.canvas.width * scale;
    const armH = armPart.canvas.height * scale;

    ctx.save();
    ctx.translate(x, y + bobY);
    // Sliced arm sprite hangs downward (+Y); rotate by angle - PI/2 so the fist aims along angle
    ctx.rotate(angle - Math.PI * 0.5);

    // Shoulder thruster exhaust behind the arm
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = firing ? glowBright : glowPrimary;
    ctx.globalAlpha = 0.55 + Math.sin(time * 28) * 0.15;
    ctx.beginPath();
    ctx.ellipse(0, -armH * 0.46, armW * 0.24, armH * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const img = hitFlash > 0.05 ? armPart.flashCanvas : armPart.canvas;
    ctx.drawImage(img, -armW * 0.5, -armH * 0.5, armW, armH);

    // Fist blaster muzzle flare
    if (firing) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const pulse = 1 + Math.sin(time * 34) * 0.15;
      ctx.fillStyle = glowPrimary;
      ctx.globalAlpha = 0.65;
      ctx.beginPath();
      ctx.arc(0, armH * 0.42, armW * 0.36 * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = muzzleCore;
      ctx.globalAlpha = 0.95;
      ctx.beginPath();
      ctx.arc(0, armH * 0.42, armW * 0.18 * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();

    if (hpRatio < 1) {
      ctx.save();
      ctx.fillStyle = 'rgba(239, 68, 68, 0.78)';
      ctx.fillRect(x - radius * 0.6, y + bobY + armH * 0.56, radius * 1.2 * Math.max(0, hpRatio), 3);
      ctx.restore();
    }
    return;
  }

  const d = Math.max(18, heroRadius * 0.42);
  ctx.save();
  ctx.translate(x, y + bobY);
  ctx.rotate(angle);

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = firing ? glowBright : glowPrimary;
  ctx.globalAlpha = 0.55 + Math.sin(time * 28) * 0.15;
  ctx.beginPath();
  ctx.ellipse(-d * 0.85, 0, d * 0.45, d * 0.24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = hitFlash > 0.05 ? '#ffffff' : '#334155';
  ctx.strokeStyle = firing ? glowBright : glowPrimary;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(-d * 0.7, -d * 0.45, d * 1.4, d * 0.9, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = firing ? muzzleCore : glowPrimary;
  ctx.beginPath();
  ctx.arc(d * 0.55, 0, d * 0.24, 0, Math.PI * 2);
  ctx.fill();

  if (hpRatio < 1) {
    ctx.rotate(-angle);
    ctx.fillStyle = 'rgba(239, 68, 68, 0.75)';
    ctx.fillRect(-radius * 0.6, radius * 0.65, radius * 1.2 * Math.max(0, hpRatio), 3);
  }
  ctx.restore();
};

export const drawHammerProjectile = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  angle: number,
  _time: number
) => {
  const sprite = getLoadedSprite('titan_hammer');
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (sprite) {
    const s = radius * 2.6;
    ctx.drawImage(sprite.canvas, -s / 2, -s / 2, s, s);
  } else {
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-radius, -radius * 0.4, radius * 2, radius * 0.8);
  }
  ctx.restore();
};

export const drawScytheProjectile = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  angle: number,
  time: number
) => {
  const sprite = getLoadedSprite('exec_scythe_blade');
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle + time * 18);
  if (sprite) {
    const maxDim = Math.max(1, sprite.canvas.width, sprite.canvas.height);
    const s = radius * 2.95;
    const sw = s * (sprite.canvas.width / maxDim);
    const sh = s * (sprite.canvas.height / maxDim);
    ctx.drawImage(sprite.canvas, -sw / 2, -sh / 2, sw, sh);
  } else {
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 1.4);
    ctx.stroke();
  }
  ctx.restore();
};

export const drawAstroSpearProjectile = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  angle: number,
  _time: number
) => {
  const sprite = getLoadedSprite('astro_speakerman_spear');
  ctx.save();
  ctx.translate(x, y);
  // Tip in sprite faces top-right (-PI/4), so +PI/4 aligns tip cleanly along flight angle
  ctx.rotate(angle + Math.PI * 0.25);
  if (sprite) {
    const sh = radius * 3.1;
    const sw = sh * (sprite.canvas.width / Math.max(1, sprite.canvas.height));
    ctx.drawImage(sprite.canvas, -sw / 2, -sh / 2, sw, sh);
  } else {
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-radius, 0);
    ctx.lineTo(radius, 0);
    ctx.stroke();
  }
  ctx.restore();
};

export const drawAstroDetachedSpeakerSprite = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  side: 'left' | 'right',
  angle: number,
  hpRatio: number,
  time: number,
  screaming: boolean,
  hitFlash: number,
  heroRadius: number
) => {
  const bobY = Math.sin(time * 5.2 + (side === 'left' ? 0 : 1.7)) * 3.5;
  const sprite = getLoadedSprite('astro_speakerman_speakers');
  const rig = sprite ? getAstroSpeakersRig(sprite) : null;
  const pod = rig ? (side === 'left' ? rig.leftPod : rig.rightPod) : null;

  if (screaming) {
    const wave = (time * 3.8) % 1;
    ctx.save();
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 3;
    ctx.globalAlpha = (1 - wave) * 0.72;
    ctx.beginPath();
    ctx.arc(x, y + bobY, radius * (0.9 + wave * 2.1), angle - 0.85, angle + 0.85);
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  ctx.translate(x, y + bobY);
  ctx.rotate(angle + (side === 'left' ? -0.35 : 0.35));
  if (sprite && rig && pod && pod.canvas.width > 1 && pod.canvas.height > 1) {
    const scale = (heroRadius * 2.1) / Math.max(1, rig.baseW);
    const pw = pod.canvas.width * scale;
    const ph = pod.canvas.height * scale;
    ctx.drawImage(hitFlash > 0.05 ? pod.flashCanvas : pod.canvas, -pw / 2, -ph / 2, pw, ph);
  } else {
    ctx.fillStyle = hitFlash > 0.05 ? '#ffffff' : '#1e293b';
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-radius * 0.55, -radius * 0.8, radius * 1.1, radius * 1.6, 5);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  if (hpRatio < 1) {
    ctx.save();
    ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
    ctx.fillRect(x - radius * 0.7, y + bobY - radius - 10, radius * 1.4, 4);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(x - radius * 0.7, y + bobY - radius - 10, radius * 1.4 * Math.max(0, hpRatio), 4);
    ctx.restore();
  }
};

export const drawAstroExecutionerAllySprite = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  state: {
    phase: 'entering' | 'planted' | 'leaving';
    hp: number;
    maxHp: number;
    hitFlash: number;
    angle: number;
    walkPhase: number;
    crossX: number;
    crossY: number;
    healingActive: boolean;
  },
  time: number
) => {
  // Draw planted red cross + skyward vertical laser beam when planted
  if (state.phase === 'planted') {
    const crossSprite = getLoadedSprite('exec_scythe_cross');
    const pulse = 0.85 + Math.sin(time * 24) * 0.15;

    ctx.save();
    // Vertical crimson beam shooting skyward from the planted cross
    const beamGrad = ctx.createLinearGradient(state.crossX - 24, state.crossY, state.crossX + 24, state.crossY);
    beamGrad.addColorStop(0, 'rgba(239, 68, 68, 0)');
    beamGrad.addColorStop(0.5, 'rgba(254, 202, 202, 0.92)');
    beamGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = beamGrad;
    ctx.fillRect(state.crossX - 26 * pulse, state.crossY - 1200, 52 * pulse, 1200);
    ctx.fillStyle = 'rgba(239, 68, 68, 0.42)';
    ctx.fillRect(state.crossX - 42 * pulse, state.crossY - 1200, 84 * pulse, 1200);
    ctx.restore();

    ctx.save();
    ctx.translate(state.crossX, state.crossY);
    if (crossSprite) {
      const ch = radius * 1.65;
      const cw = ch * (crossSprite.canvas.width / Math.max(1, crossSprite.canvas.height));
      ctx.rotate(-Math.PI * 0.25);
      ctx.drawImage(crossSprite.canvas, -cw / 2, -ch / 2, cw, ch);
    } else {
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(0, -34);
      ctx.lineTo(0, 14);
      ctx.moveTo(-18, -16);
      ctx.lineTo(18, -16);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawHeroSprite(ctx, 'executioner', x, y, radius, {
    angle: state.angle,
    time,
    walkPhase: state.walkPhase,
    isMoving: state.phase !== 'planted',
    hitFlash: state.hitFlash,
    execScytheThrown: state.phase === 'planted',
    execAstroSpeedActive: state.phase !== 'planted',
    scaleMultiplier: 1,
  });

  if (state.maxHp > 0) {
    const ratio = Math.max(0, Math.min(1, state.hp / state.maxHp));
    ctx.save();
    ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
    ctx.fillRect(x - 28, y - radius * 1.45, 56, 5);
    ctx.fillStyle = state.healingActive ? '#4ade80' : '#ef4444';
    ctx.fillRect(x - 28, y - radius * 1.45, 56 * ratio, 5);
    ctx.restore();
  }
};

export const drawSpeakerKnifeProjectile = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  angle: number,
  _time: number
) => {
  const sprite = getLoadedSprite('speakerman_knife');
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle + Math.PI * 0.5);
  if (sprite) {
    const s = radius * 2.4;
    ctx.drawImage(sprite.canvas, -s / 2, -s / 2, s, s);
  } else {
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.moveTo(0, -radius);
    ctx.lineTo(radius * 0.45, radius * 0.8);
    ctx.lineTo(-radius * 0.45, radius * 0.8);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
};

export const drawSpeakerKnifeEmbedded = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  time: number,
  opts?: { offsetX?: number; offsetY?: number; angle?: number; isEye?: boolean }
) => {
  const ox = opts?.offsetX ?? (opts?.isEye ? 0 : radius * 0.28);
  const oy = opts?.offsetY ?? (opts?.isEye ? -radius * 0.45 : -radius * 0.15);
  const ang = opts?.angle ?? (opts?.isEye ? -0.4 : 0.45);
  drawSpeakerKnifeProjectile(ctx, x + ox, y + oy, radius * 0.42, ang, time);
};

export const drawClockShuriken = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  angle: number,
  hpRatio: number,
  time: number
) => {
  const sprite = getLoadedSprite('clockman_shuriken');
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle + time * 14);
  if (sprite) {
    const s = radius * 2.25;
    ctx.drawImage(sprite.canvas, -s / 2, -s / 2, s, s);
  } else {
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 4;
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(radius, 0);
      ctx.stroke();
    }
  }
  ctx.restore();

  if (hpRatio < 1) {
    ctx.save();
    ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
    ctx.fillRect(x - 16, y - radius - 10, 32, 4);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(x - 16, y - radius - 10, 32 * Math.max(0, hpRatio), 4);
    ctx.restore();
  }
};

export const drawWatchmanClawsProjectile = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  angle: number,
  time: number,
  _heroRadius: number
) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.strokeStyle = '#c084fc';
  ctx.lineWidth = 4;
  for (const k of [-0.38, 0, 0.38]) {
    ctx.beginPath();
    ctx.moveTo(-radius * 0.7, k * radius);
    ctx.quadraticCurveTo(0, k * radius * 0.4, radius * 0.95, k * radius * 0.75 + Math.sin(time * 24) * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#f3e8ff';
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.36, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
};

export const drawWatchmanSwordProjectile = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  angle: number,
  glow: number,
  _time: number
) => {
  const sprite = getLoadedSprite('watchman_sword');
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle + Math.PI * 0.5);
  const img = sprite ? sprite.orangeCanvas ?? sprite.canvas : null;
  if (img) {
    const w = radius * (img.width / Math.max(1, img.height));
    ctx.drawImage(img, -w / 2, -radius / 2, w, radius);
  } else {
    ctx.strokeStyle = '#fb923c';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(0, radius * 0.45);
    ctx.lineTo(0, -radius * 0.45);
    ctx.stroke();
  }
  ctx.restore();
};

export const drawTvmanTeleportPortalAndArm = (ctx: CanvasRenderingContext2D, opts: any) => {
  const drawPortal = (px: number, py: number, scale: number) => {
    ctx.save();
    ctx.translate(px, py);
    ctx.fillStyle = 'rgba(88, 28, 135, 0.72)';
    ctx.strokeStyle = '#d8b4fe';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, 26 * scale, 44 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };

  const s = Math.sin(opts.progress * Math.PI);
  drawPortal(opts.sourceX, opts.sourceY, s);
  drawPortal(opts.portalX, opts.portalY, s);

  ctx.save();
  ctx.translate(opts.portalX, opts.portalY);
  ctx.rotate(opts.strikeAngle);
  const reach = 20 + s * 58;
  ctx.strokeStyle = '#1e1b4b';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(reach, 0);
  ctx.stroke();
  if (!opts.swordLost) {
    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(reach, 0);
    ctx.lineTo(reach + 44, 0);
    ctx.stroke();
  }
  ctx.restore();
};

export const drawUpgradeScientistTeleportGrab = (ctx: CanvasRenderingContext2D, opts: any) => {
  const scale = Math.max(0.25, Math.sin(opts.grabProgress * Math.PI));
  for (const p of [
    { x: opts.sourceX, y: opts.sourceY },
    { x: opts.portalX, y: opts.portalY },
  ]) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.fillStyle = 'rgba(234, 88, 12, 0.55)';
    ctx.strokeStyle = '#fb923c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, 24 * scale, 40 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  ctx.translate(opts.portalX, opts.portalY);
  ctx.rotate(opts.strikeAngle);
  ctx.strokeStyle = '#f97316';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(48 * scale + 16, 0);
  ctx.stroke();
  ctx.restore();
};

export const drawSandboxDummySprite = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  opts: any
) => {
  const sprite = getLoadedSprite('sandbox_dummy');
  const hitFlash = (opts.hitFlash ?? 0) > 0.05;
  const t = opts.time ?? 0;
  const frozen = !!opts.frozen;
  const recoil = hitFlash ? Math.sin(t * 48) * 0.14 : Math.sin(t * 2.5) * 0.03;

  drawGroundShadow(ctx, x, y, radius);
  ctx.save();
  if (opts.grayscale) {
    ctx.filter = 'grayscale(100%) contrast(1.06)';
  }
  ctx.translate(x, y);
  ctx.rotate(recoil);
  const rig = sprite ? getSpriteRig(sprite, 'sandbox_dummy') : null;
  if (sprite && rig) {
    const { h: targetH } = getSpriteSize(sprite, radius);
    const scale = targetH / Math.max(1, rig.baseH);
    const ox = rig.originX;
    const oy = rig.originY;
    ctx.save();
    ctx.scale(scale, scale);
    if (rig.backLeg) drawPart(ctx, rig.backLeg, ox, oy, 0.04, hitFlash);
    if (rig.frontLeg) drawPart(ctx, rig.frontLeg, ox, oy, -0.04, hitFlash);
    drawPart(ctx, rig.torso, ox, oy, 0, hitFlash);
    drawPart(ctx, rig.head, ox, oy, frozen ? 0 : Math.sin(t * 2.2) * 0.05, hitFlash);
    if (rig.backArm) drawPart(ctx, rig.backArm, ox, oy, frozen ? 0 : Math.sin(t * 2.4) * 0.08, hitFlash);
    if (rig.frontArm) drawPart(ctx, rig.frontArm, ox, oy, frozen ? 0 : -Math.sin(t * 2.4) * 0.08, hitFlash);
    ctx.restore();
  } else if (sprite) {
    const { w, h } = getSpriteSize(sprite, radius);
    const img = hitFlash ? sprite.flashCanvas : sprite.canvas;
    ctx.drawImage(img, -w / 2, -h * 0.56, w, h);
  } else {
    ctx.fillStyle = hitFlash ? '#ffffff' : '#64748b';
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.85, 0, Math.PI * 2);
    ctx.fill();
  }
  if (frozen) {
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 1.15, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
};

export const drawInfiniteEnemySprite = (
  ctx: CanvasRenderingContext2D,
  enemy: any,
  time: number
) => {
  const ramWindupRatio = enemy.ramWindup > 0 ? Math.min(1, enemy.ramWindup / 0.55) : 0;
  const laserWindupRatio = enemy.laserWindup > 0 ? Math.min(1, enemy.laserWindup / 0.6) : 0;

  if (
    enemy.type === 'skull' ||
    enemy.type === 'gman4' ||
    enemy.type === 'scientist' ||
    enemy.type === 'astrojuggernaut' ||
    enemy.type === 'infected_speakerman'
  ) {
    drawEnemySprite(ctx, enemy.type, enemy.x, enemy.y, enemy.radius, {
      angle: enemy.angle,
      time,
      walkPhase: enemy.walkPhase,
      isMoving: enemy.isMoving,
      hitFlash: enemy.hitFlash,
      attackSwing: enemy.attackSwing,
      castAnim: enemy.castAnim,
      isDashing: enemy.isCharging,
      chargeTelegraph: ramWindupRatio,
      laserWindup: laserWindupRatio,
      gmanLaserActive: enemy.type === 'gman4' && !!enemy.laserActive,
      scientistLaserActive: enemy.type === 'scientist' && !!enemy.laserActive,
      juggLaserActive: enemy.type === 'astrojuggernaut' && !!enemy.laserActive,
      juggMegaShotAnim: enemy.type === 'astrojuggernaut' && !enemy.laserActive ? enemy.castAnim : 0,
      infectedGt3Phase: enemy.type === 'infected_speakerman' && (enemy.phase ?? 1) >= 2,
      infectedLaserActive: enemy.type === 'infected_speakerman' && !!enemy.laserActive,
      speakerSoundBlastProgress: enemy.screamProgress ?? 0,
      grayscale: (enemy.grayscaleTimer ?? 0) > 0,
      blackClone: Boolean(enemy.blackClone),
    });
    return;
  }

  let spriteKey: SpriteKey = 'gman4';
  if (enemy.type === 'skibidi_human' || enemy.type === 'giant_skibidi') spriteKey = 'inf_skibidi_human';
  else if (enemy.type === 'large_rocket') spriteKey = 'inf_large_rocket';
  else if (enemy.type === 'triple_skibidi') spriteKey = 'inf_triple_skibidi';
  else if (enemy.type === 'g_t_1') spriteKey = 'inf_skibidi_human';
  else if (enemy.type === 'g_t_3') spriteKey = 'inf_gt3';

  const sprite = getLoadedSprite(spriteKey);
  const hitFlash = enemy.hitFlash > 0.05;
  const isEyeBeam = enemy.type === 'g_t_1';
  const isArmPodBeam = enemy.type === 'g_t_3';

  const waveOpts: SpriteRenderOptions = {
    angle: enemy.angle,
    time,
    walkPhase: enemy.walkPhase,
    isMoving: enemy.isMoving,
    attackSwing: enemy.attackSwing,
    castAnim: enemy.castAnim,
    isDashing: enemy.isCharging,
    chargeTelegraph: ramWindupRatio,
    laserWindup: laserWindupRatio,
    oldGt4Model: false,
    detainerRedEyeLaserActive: isEyeBeam && !!enemy.laserActive,
    infectedGt3Phase: isArmPodBeam,
    infectedLaserActive: isArmPodBeam && !!enemy.laserActive,
    speakerSoundBlastProgress: enemy.screamProgress ?? 0,
    grayscale: (enemy.grayscaleTimer ?? 0) > 0,
    blackClone: Boolean(enemy.blackClone),
  };
  const pose = solvePose(enemy.y, enemy.radius, waveOpts, true);

  drawGroundShadow(ctx, enemy.x, enemy.y, enemy.radius);
  ctx.save();
  if (waveOpts.blackClone) {
    ctx.filter = 'brightness(0.14) contrast(1.45)';
  } else if (waveOpts.grayscale) {
    ctx.filter = 'grayscale(100%) contrast(1.06)';
  }
  ctx.translate(enemy.x, pose.drawY);
  ctx.scale(pose.dir, 1);
  ctx.rotate(pose.bodyTilt);

  const rig = sprite ? getSpriteRig(sprite, spriteKey) : null;
  if (sprite && rig) {
    const { h: targetH } = getSpriteSize(sprite, enemy.radius);
    const scale = targetH / Math.max(1, rig.baseH);
    const ox = rig.originX;
    const oy = rig.originY;
    const bodyUnit = rig.baseH / 120;

    ctx.save();
    ctx.scale(scale, scale);
    if (rig.arch === 'hover_head') {
      drawPart(
        ctx,
        rig.torso,
        ox,
        oy,
        0,
        hitFlash,
        pose.torsoOffsetX * bodyUnit,
        pose.torsoOffsetY * bodyUnit,
        pose.torsoScaleX,
        1
      );
      drawPart(
        ctx,
        rig.head,
        ox,
        oy,
        pose.headTilt,
        hitFlash,
        pose.torsoOffsetX * 0.65 * bodyUnit,
        (pose.torsoOffsetY + pose.headBobY) * bodyUnit,
        pose.headScale,
        pose.headScale
      );
    } else {
      drawHumanoidLegs(ctx, rig, pose, hitFlash, true);
      drawPart(
        ctx,
        rig.torso,
        ox,
        oy,
        0,
        hitFlash,
        pose.torsoOffsetX * bodyUnit,
        pose.torsoOffsetY * bodyUnit,
        pose.torsoScaleX,
        1
      );
      drawPart(
        ctx,
        rig.head,
        ox,
        oy,
        pose.headTilt,
        hitFlash,
        pose.torsoOffsetX * 0.65 * bodyUnit,
        (pose.torsoOffsetY + pose.headBobY) * bodyUnit,
        pose.headScale,
        pose.headScale
      );
      if (rig.backArm) {
        drawPart(
          ctx,
          rig.backArm,
          ox,
          oy,
          pose.backArmAngle,
          hitFlash,
          pose.torsoOffsetX * 0.35 * bodyUnit,
          (pose.torsoOffsetY + pose.backArmOffsetY) * bodyUnit
        );
      }
      if (rig.frontArm) {
        drawPart(
          ctx,
          rig.frontArm,
          ox,
          oy,
          pose.frontArmAngle,
          hitFlash,
          pose.torsoOffsetX * 0.6 * bodyUnit,
          (pose.torsoOffsetY + pose.frontArmOffsetY) * bodyUnit
        );
      }
    }
    ctx.restore();
  } else if (sprite) {
    const { w, h } = getSpriteSize(sprite, enemy.radius);
    const img = hitFlash ? sprite.flashCanvas : sprite.canvas;
    ctx.drawImage(img, -w / 2, -h * 0.56, w, h);
  } else {
    ctx.fillStyle = hitFlash ? '#ffffff' : '#94a3b8';
    ctx.beginPath();
    ctx.arc(0, 0, enemy.radius * 0.85, 0, Math.PI * 2);
    ctx.fill();
  }

  const waveGlow =
    enemy.type === 'g_t_3'
      ? '#fb923c'
      : enemy.type === 'large_rocket'
        ? '#a3e635'
        : '#facc15';
  drawPoseMuzzleAndCoreGlow(ctx, enemy.radius, time, waveGlow, pose, waveOpts, waveGlow, spriteKey, enemy.type);

  ctx.restore();
};

export const drawPreviewSprite = (
  canvas: HTMLCanvasElement,
  kind: 'char' | 'enemy',
  id: CharacterId | EnemyId,
  time: number,
  oldGt4Model = false,
  gtX18MechMode = false
) => {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#020617';
  ctx.fillRect(0, 0, w, h);
  const cx = w * 0.5;
  const cy = h * 0.56;
  const r = Math.min(w, h) * 0.31;
  if (kind === 'char') {
    drawHeroSprite(ctx, id as CharacterId, cx, cy, r, {
      angle: 0,
      time,
      isMoving: false,
      scaleMultiplier: 1,
      titanBattleMode: false,
      gtX18MechMode,
    });
  } else if (id === 'astro_trio') {
    // Show all 3 Astro Trio bosses together in a crisp triangle formation
    drawAstroSubUnitSprite(ctx, 'astro_obliterator', cx - w * 0.24, cy - h * 0.08, r * 0.62, {
      angle: Math.PI,
      time,
      isMoving: false,
    });
    drawAstroSubUnitSprite(ctx, 'astro_destructor', cx + w * 0.24, cy - h * 0.08, r * 0.58, {
      angle: Math.PI,
      time,
      isMoving: false,
      astroLevitating: true,
    });
    drawAstroSubUnitSprite(ctx, 'astro_impactor', cx, cy + h * 0.14, r * 0.62, {
      angle: Math.PI,
      time,
      isMoving: false,
    });
  } else {
    drawEnemySprite(ctx, id as EnemyId, cx, cy, r, {
      angle: Math.PI,
      time,
      isMoving: false,
      oldGt4Model,
    });
  }
};

export const drawLobbyDiorama = (
  canvas: HTMLCanvasElement,
  time: number,
  articulatedKnees = false
) => {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const bg = ctx.createLinearGradient(0, 0, w, 0);
  bg.addColorStop(0, '#04120c');
  bg.addColorStop(0.42, '#070f1e');
  bg.addColorStop(1, '#190814');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Emerald aura behind G-T X18 (left) vs Zombie crimson/pink aura (right)
  const leftGlow = ctx.createRadialGradient(w * 0.24, h * 0.56, 8, w * 0.24, h * 0.56, Math.max(w * 0.28, h * 0.9));
  leftGlow.addColorStop(0, 'rgba(34, 197, 94, 0.24)');
  leftGlow.addColorStop(1, 'rgba(34, 197, 94, 0)');
  ctx.fillStyle = leftGlow;
  ctx.fillRect(0, 0, w, h);

  const rightGlow = ctx.createRadialGradient(w * 0.74, h * 0.54, 10, w * 0.74, h * 0.54, Math.max(w * 0.32, h));
  rightGlow.addColorStop(0, 'rgba(236, 72, 153, 0.22)');
  rightGlow.addColorStop(0.55, 'rgba(220, 38, 38, 0.14)');
  rightGlow.addColorStop(1, 'rgba(220, 38, 38, 0)');
  ctx.fillStyle = rightGlow;
  ctx.fillRect(0, 0, w, h);

  // Subtle tactical grid
  ctx.strokeStyle = 'rgba(45, 212, 191, 0.09)';
  ctx.lineWidth = 1;
  const step = Math.max(24, Math.round(w / 18));
  for (let gx = 0; gx < w; gx += step) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, h);
    ctx.stroke();
  }
  for (let gy = 0; gy < h; gy += step) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(w, gy);
    ctx.stroke();
  }

  // Ground line & floating energy motes between the two sides
  const groundY = h * 0.88;
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.18)';
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  ctx.lineTo(w, groundY);
  ctx.stroke();

  for (let i = 0; i < 12; i++) {
    const isLeft = i % 2 === 0;
    const p = (time * (0.28 + (i % 3) * 0.08) + i * 0.23) % 1;
    const mx = isLeft ? w * (0.1 + ((i * 0.07 + p * 0.18) % 0.36)) : w * (0.54 + ((i * 0.09 + p * 0.2) % 0.38));
    const my = h * (0.86 - p * 0.68);
    ctx.fillStyle = isLeft ? 'rgba(74, 222, 128, 0.42)' : i % 4 === 1 ? 'rgba(244, 114, 182, 0.44)' : 'rgba(248, 113, 113, 0.42)';
    ctx.beginPath();
    ctx.arc(mx, my, 1.5 + (i % 2), 0, Math.PI * 2);
    ctx.fill();
  }

  const r = Math.max(24, Math.min(w * 0.085, h * 0.29));
  const x18Y = h * 0.55 + Math.sin(time * 2.3) * 2.5;
  const utsmY = h * 0.56 + Math.sin(time * 2.5 + 1.1) * 2.2;
  const utvY = h * 0.53 + Math.sin(time * 2.0 + 2.2) * 2.5;

  // Left: G-T X18 standing in combat readiness facing right
  drawHeroSprite(ctx, 'gt_x18', w * 0.22, x18Y, r * 0.96, {
    angle: 0,
    time,
    walkPhase: time * 2.4,
    isMoving: false,
    castAnim: 0.35 + Math.sin(time * 2.6) * 0.15,
    articulatedKnees,
  });

  // Center clash spark line
  const clashPulse = 0.25 + 0.2 * Math.sin(time * 4.5);
  const clashGrad = ctx.createRadialGradient(w * 0.44, h * 0.54, 2, w * 0.44, h * 0.54, r * 1.1);
  clashGrad.addColorStop(0, `rgba(248, 250, 252, ${clashPulse * 0.45})`);
  clashGrad.addColorStop(1, 'rgba(248, 250, 252, 0)');
  ctx.fillStyle = clashGrad;
  ctx.beginPath();
  ctx.arc(w * 0.44, h * 0.54, r * 1.1, 0, Math.PI * 2);
  ctx.fill();

  // Right (back): Phase 2 Zombie Upgrade Titan TV Man with articulated long arms
  drawEnemySprite(ctx, 'zombie_utvman', w * 0.81, utvY, r * 1.14, {
    angle: Math.PI,
    time,
    walkPhase: time * 2.0,
    isMoving: false,
    zombieUtvmanPhase2: true,
    articulatedKnees,
  });

  // Right (front-left of pair): Zombie Upgrade Titan Speaker Man facing G-T X18
  drawEnemySprite(ctx, 'zombie_utsm', w * 0.62, utsmY, r * 1.04, {
    angle: Math.PI,
    time,
    walkPhase: time * 2.5,
    isMoving: false,
    articulatedKnees,
  });
};

// ============================================================
// Dynamic World-Space Emitter & Joint Helpers
// ============================================================

function rotateAround(
  cx: number,
  cy: number,
  lx: number,
  ly: number,
  dir: number,
  tilt: number
): { x: number; y: number } {
  const c = Math.cos(tilt);
  const s = Math.sin(tilt);
  const rx = lx * c - ly * s;
  const ry = lx * s + ly * c;
  return { x: cx + dir * rx, y: cy + ry };
}

function toWorldFromPose(
  x: number,
  pose: PoseTransform,
  pt: LocalPoint
): { x: number; y: number } {
  if (pose.spinAngle !== null) {
    return rotateAround(x, pose.drawY, pt.lx, pt.ly, 1, pose.spinAngle);
  }
  return rotateAround(x, pose.drawY, pt.lx, pt.ly, pose.dir, pose.bodyTilt);
}

function getHeroSpriteKey(charId: CharacterId, opts: SpriteRenderOptions): SpriteKey {
  if (charId === 'titan' && opts.titanBattleMode) return 'titan_battle';
  if (charId === 'gt5' && opts.gt5BattleMode) return 'gt5_combat';
  return charId;
}

function getEnemySpriteKey(enemyId: EnemyId, opts: SpriteRenderOptions): SpriteKey {
  if (enemyId === 'gman4' && opts.oldGt4Model) return 'gman4_old';
  if (enemyId === 'astroufo' && opts.astroBroken) return 'astroufo_broken';
  if (enemyId === 'infected_speakerman' && opts.infectedGt3Phase) return 'inf_gt3';
  return enemyId;
}

function toWorldFromGtX18(
  x: number,
  pose: ReturnType<typeof solveGtX18Pose>,
  pt: LocalPoint
): { x: number; y: number } {
  const ang = pose.spinAngle !== null ? pose.spinAngle : pose.bodyTilt;
  return rotateAround(x, pose.drawY, pt.lx, pt.ly, pose.dir, ang);
}

export const getHeroCoreWorldPos = (
  charId: CharacterId,
  x: number,
  y: number,
  radius: number,
  opts: SpriteRenderOptions
): { x: number; y: number } => {
  const r = radius * (opts.scaleMultiplier ?? 1);
  if (charId === 'jeffrey') {
    const jp = solveJeffreyPose(y, r, opts);
    return rotateAround(x, jp.drawY, r * 0.04, -r * 0.38, jp.dir, jp.bodyTilt);
  }
  if (charId === 'gt_x18') {
    const gx = getGtX18LocalAnchors(r, opts);
    gx.pose.drawY += y;
    return toWorldFromGtX18(x, gx.pose, gx.core);
  }
  if (charId === 'speaker_carrier') {
    return { x, y };
  }
  if (charId === 'magnet_titan') {
    return getMagnetTitanEmitterPositions(x, y, r, opts).core;
  }
  const pose = solvePose(y, r, opts, false);
  const anchors = getRigAnchorContext(getHeroSpriteKey(charId, opts), r, pose);
  return toWorldFromPose(x, pose, anchors.torsoPt(0.04, -0.40));
};

export const getHeroHandWorldPositions = (
  charId: CharacterId,
  x: number,
  y: number,
  radius: number,
  opts: SpriteRenderOptions
): [{ x: number; y: number }, { x: number; y: number }] => {
  const r = radius * (opts.scaleMultiplier ?? 1);
  if (charId === 'jeffrey') {
    const jp = solveJeffreyPose(y, r, opts);
    const s = (r * 2.52) / 113;
    const c = Math.cos(jp.bodyTilt);
    const sn = Math.sin(jp.bodyTilt);
    const evalArm = (sx: number, sy: number, upper: number, elbow: number) => {
      const ex = sx - Math.sin(upper) * 30;
      const ey = sy + Math.cos(upper) * 30;
      const total = upper + elbow;
      const fx = (ex - Math.sin(total) * 35 - 66) * s;
      const fy = (ey + Math.cos(total) * 35 - 75.28) * s;
      return { x: x + jp.dir * (fx * c - fy * sn), y: jp.drawY + (fx * sn + fy * c) };
    };
    return [
      evalArm(36.5, 48, jp.backArmUpper, jp.backElbowBend),
      evalArm(94.5, 48, jp.frontArmUpper, jp.frontElbowBend),
    ];
  }
  if (charId === 'gt_x18') {
    const gx = getGtX18LocalAnchors(r, opts);
    gx.pose.drawY += y;
    return [
      toWorldFromGtX18(x, gx.pose, gx.backHand),
      toWorldFromGtX18(x, gx.pose, gx.frontHand),
    ];
  }
  if (charId === 'speaker_carrier') {
    const blasters = getSpeakerCarrierBlasterOrigins(x, y, radius, opts);
    return [blasters[0], blasters[1]];
  }

  const pose = solvePose(y, r, opts, false);
  const anchors = getRigAnchorContext(getHeroSpriteKey(charId, opts), r, pose);
  if (charId === 'astro_speakerman') {
    return [
      toWorldFromPose(x, pose, anchors.backHand),
      toWorldFromPose(x, pose, anchors.backHand),
    ];
  }
  return [
    toWorldFromPose(x, pose, anchors.backHand),
    toWorldFromPose(x, pose, anchors.frontHand),
  ];
};

export const getHeroHeadClawWorldPos = (
  charId: CharacterId,
  x: number,
  y: number,
  radius: number,
  opts: SpriteRenderOptions
): { x: number; y: number } => {
  const r = radius * (opts.scaleMultiplier ?? 1);
  const pose = solvePose(y, r, opts, false);
  const anchors = getRigAnchorContext(getHeroSpriteKey(charId, opts), r, pose);
  if (charId === 'injured_titan') {
    return toWorldFromPose(x, pose, anchors.backHand);
  }
  return toWorldFromPose(x, pose, anchors.headPt(0, -1.26));
};

export const getHeroLaserWorldOrigins = (
  charId: CharacterId,
  x: number,
  y: number,
  radius: number,
  opts: SpriteRenderOptions
): [{ x: number; y: number }, { x: number; y: number }] => {
  const r = radius * (opts.scaleMultiplier ?? 1);
  if (charId === 'jeffrey') {
    const jp = solveJeffreyPose(y, r, opts);
    const s = (r * 2.52) / 113;
    const c = Math.cos(jp.bodyTilt);
    const sn = Math.sin(jp.bodyTilt);
    const evalClaw = (cx: number, cy: number, py: number, ang: number) => {
      const dx = cx - 66;
      const dy = cy - py;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const fx = (dx * ca - dy * sa) * s;
      const fy = (py - 75.28 + (dx * sa + dy * ca)) * s;
      return { x: x + jp.dir * (fx * c - fy * sn), y: jp.drawY + (fx * sn + fy * c) };
    };
    return [
      evalClaw(113, 24, 56, jp.clawBob + jp.clawAimAngle),
      evalClaw(114, 102, 70, -jp.clawBob - jp.clawAimAngle * 0.7),
    ];
  }

  if (charId === 'gt_x18') {
    const gx = getGtX18LocalAnchors(r, opts);
    gx.pose.drawY += y;
    if (opts.gtX18MechMode) {
      return [
        toWorldFromGtX18(x, gx.pose, gx.leftEye),
        toWorldFromGtX18(x, gx.pose, gx.rightEye),
      ];
    }
    return [
      toWorldFromGtX18(x, gx.pose, gx.leftShoulder),
      toWorldFromGtX18(x, gx.pose, gx.rightShoulder),
    ];
  }

  const pose = solvePose(y, r, opts, false);
  const anchors = getRigAnchorContext(getHeroSpriteKey(charId, opts), r, pose);
  if (charId === 'mafia') {
    return [
      toWorldFromPose(x, pose, anchors.torsoPt(-0.72, -0.92)),
      toWorldFromPose(x, pose, anchors.torsoPt(0.72, -0.92)),
    ];
  }
  if (charId === 'watchman_tvman') {
    return [
      toWorldFromPose(x, pose, anchors.torsoPt(-0.68, -0.92)),
      toWorldFromPose(x, pose, anchors.torsoPt(0.68, -0.92)),
    ];
  }
  if (
    charId === 'speakerman' ||
    charId === 'injured_speakerman' ||
    charId === 'titan' ||
    charId === 'injured_titan'
  ) {
    return [
      toWorldFromPose(x, pose, anchors.torsoPt(-0.52, -0.64)),
      toWorldFromPose(x, pose, anchors.torsoPt(0.52, -0.64)),
    ];
  }
  if (charId === 'astro_speakerman') {
    return [
      toWorldFromPose(x, pose, anchors.backHand),
      toWorldFromPose(x, pose, anchors.backHand),
    ];
  }
  return [
    toWorldFromPose(x, pose, anchors.backHand),
    toWorldFromPose(x, pose, anchors.frontHand),
  ];
};

export const getGtX18LaserOrigins = (
  x: number,
  y: number,
  radius: number,
  opts: SpriteRenderOptions
): { x: number; y: number }[] => {
  const r = radius * (opts.scaleMultiplier ?? 1);
  const gx = getGtX18LocalAnchors(r, opts);
  gx.pose.drawY += y;
  if (opts.gtX18MechMode) {
    return [
      toWorldFromGtX18(x, gx.pose, gx.leftEye),
      toWorldFromGtX18(x, gx.pose, gx.rightEye),
      toWorldFromGtX18(x, gx.pose, gx.backHand),
      toWorldFromGtX18(x, gx.pose, gx.frontHand),
    ];
  }
  return [
    toWorldFromGtX18(x, gx.pose, gx.leftShoulder),
    toWorldFromGtX18(x, gx.pose, gx.rightShoulder),
    toWorldFromGtX18(x, gx.pose, gx.backHand),
    toWorldFromGtX18(x, gx.pose, gx.frontHand),
    toWorldFromGtX18(x, gx.pose, gx.core),
  ];
};

export const getExecutionerScytheWorldPos = (
  x: number,
  y: number,
  radius: number,
  opts: SpriteRenderOptions
): { x: number; y: number } => {
  const r = radius * (opts.scaleMultiplier ?? 1);
  const pose = solvePose(y, r, opts, false);
  const sc = getExecutionerScytheWorldState(x, y, r, pose, opts);
  return { x: sc.cx, y: sc.cy };
};

export const getExecutionerCrossWorldPos = (
  x: number,
  y: number,
  radius: number,
  opts: SpriteRenderOptions
): { x: number; y: number } => {
  const r = radius * (opts.scaleMultiplier ?? 1);
  const pose = solvePose(y, r, opts, false);
  const sc = getExecutionerScytheWorldState(x, y, r, pose, {
    ...opts,
    execScytheLaserCharge:
      (opts.execScytheLaserCharge ?? 0) > 0 || opts.execScytheLaserActive
        ? opts.execScytheLaserCharge ?? 1
        : 1,
  });
  return { x: sc.crossX, y: sc.crossY };
};

export const getGt5HeadBlasterOrigins = (
  x: number,
  y: number,
  radius: number,
  opts: SpriteRenderOptions
): { x: number; y: number }[] => {
  const r = radius * (opts.scaleMultiplier ?? 1);
  const pose = solvePose(y, r, opts, false);
  const anchors = getRigAnchorContext(getHeroSpriteKey('gt5', opts), r, pose);
  return [
    toWorldFromPose(x, pose, anchors.headPt(-0.34, -1.04)),
    toWorldFromPose(x, pose, anchors.headPt(0.34, -1.04)),
    toWorldFromPose(x, pose, anchors.headPt(0.10, -1.08)),
  ];
};

export const getGt5LaserOrigins = (
  x: number,
  y: number,
  radius: number,
  opts: SpriteRenderOptions
): { x: number; y: number }[] => {
  const r = radius * (opts.scaleMultiplier ?? 1);
  const pose = solvePose(y, r, opts, false);
  const anchors = getRigAnchorContext(getHeroSpriteKey('gt5', opts), r, pose);
  return [
    toWorldFromPose(x, pose, anchors.backHand),
    toWorldFromPose(x, pose, anchors.frontHand),
    toWorldFromPose(x, pose, anchors.torsoPt(-0.48, -0.70)),
    toWorldFromPose(x, pose, anchors.torsoPt(0.48, -0.70)),
  ];
};

export const getUpgradeScientistLaserOrigins = (
  x: number,
  y: number,
  radius: number,
  opts: SpriteRenderOptions
): { x: number; y: number }[] => {
  const r = radius * (opts.scaleMultiplier ?? 1);
  const pose = solvePose(y, r, opts, false);
  const anchors = getRigAnchorContext('upgrade_scientist', r, pose);
  // [0, 1] shoulder cannons, [2] head beam, [3] chest core
  return [
    toWorldFromPose(x, pose, anchors.torsoPt(-0.68, -0.88)),
    toWorldFromPose(x, pose, anchors.torsoPt(0.68, -0.88)),
    toWorldFromPose(x, pose, anchors.headPt(0, -0.91)),
    toWorldFromPose(x, pose, anchors.torsoPt(0.04, -0.40)),
  ];
};

export const getGman4EmitterWorldPositions = (
  x: number,
  y: number,
  radius: number,
  opts: SpriteRenderOptions
): { x: number; y: number; isCore?: boolean }[] => {
  const spriteKey = getEnemySpriteKey('gman4', opts);
  const pose = solvePose(y, radius, opts, true);
  const anchors = getRigAnchorContext(spriteKey, radius, pose);
  if (opts.oldGt4Model) {
    return [
      toWorldFromPose(x, pose, anchors.torsoPt(0.15, -0.46)),
      toWorldFromPose(x, pose, anchors.torsoPt(0.55, -0.24)),
      toWorldFromPose(x, pose, anchors.torsoPt(0.62, 0.04)),
      toWorldFromPose(x, pose, anchors.torsoPt(0.55, 0.34)),
      toWorldFromPose(x, pose, anchors.torsoPt(0.18, 0.56)),
      toWorldFromPose(x, pose, anchors.torsoPt(-0.22, -0.42)),
      { ...toWorldFromPose(x, pose, anchors.torsoPt(0.32, 0.18)), isCore: true },
    ];
  }
  const bh = anchors.backHand;
  const fh = anchors.frontHand;
  return [
    toWorldFromPose(x, pose, { lx: bh.lx, ly: bh.ly - radius * 0.14 }),
    toWorldFromPose(x, pose, bh),
    toWorldFromPose(x, pose, { lx: bh.lx, ly: bh.ly + radius * 0.14 }),
    toWorldFromPose(x, pose, { lx: fh.lx, ly: fh.ly - radius * 0.14 }),
    toWorldFromPose(x, pose, fh),
    toWorldFromPose(x, pose, { lx: fh.lx, ly: fh.ly + radius * 0.14 }),
    { ...toWorldFromPose(x, pose, anchors.torsoPt(0.04, -0.40)), isCore: true },
  ];
};

export const getScientistEmitterWorldPositions = (
  x: number,
  y: number,
  radius: number,
  opts: SpriteRenderOptions
) => {
  const pose = solvePose(y, radius, opts, true);
  const anchors = getRigAnchorContext('scientist', radius, pose);
  return {
    acid: toWorldFromPose(x, pose, anchors.torsoPt(-0.86, -0.92)),
    laser: toWorldFromPose(x, pose, anchors.torsoPt(0.90, -0.82)),
  };
};

export const getDetainerClawWorldPositions = (
  x: number,
  y: number,
  radius: number,
  opts: SpriteRenderOptions
) => {
  const pose = solvePose(y, radius, opts, true);
  const anchors = getRigAnchorContext('detainer', radius, pose);
  return [
    toWorldFromPose(x, pose, anchors.backHand),
    toWorldFromPose(x, pose, anchors.frontHand),
    toWorldFromPose(x, pose, anchors.torsoPt(0.86, -0.78)),
  ];
};

export const getDetainerEyeWorldPositions = (
  x: number,
  y: number,
  radius: number,
  opts: SpriteRenderOptions
) => {
  const pose = solvePose(y, radius, opts, true);
  const anchors = getRigAnchorContext('detainer', radius, pose);
  return [
    toWorldFromPose(x, pose, anchors.headPt(0.12, -0.88)),
    toWorldFromPose(x, pose, anchors.headPt(0.26, -0.88)),
  ];
};

export const getJuggernautEmitterWorldPositions = (
  x: number,
  y: number,
  radius: number,
  opts: SpriteRenderOptions
) => {
  const pose = solvePose(y, radius, opts, true);
  const anchors = getRigAnchorContext('astrojuggernaut', radius, pose);
  return {
    eyes: toWorldFromPose(x, pose, anchors.headPt(0.18, -0.80)),
    cannon: toWorldFromPose(x, pose, anchors.backHand),
  };
};

export const getAstroUfoEmitterWorldPositions = (
  x: number,
  y: number,
  radius: number,
  opts: SpriteRenderOptions
) => {
  const pose = solvePose(y, radius, opts, true);
  const anchors = getRigAnchorContext(getEnemySpriteKey('astroufo', opts), radius, pose);
  return {
    eyes: toWorldFromPose(x, pose, anchors.headPt(0.20, -0.86)),
    blaster: toWorldFromPose(x, pose, anchors.frontHand),
  };
};

export const getAstroDuchessEmitterWorldPositions = (
  x: number,
  y: number,
  radius: number,
  opts: SpriteRenderOptions
) => {
  const pose = solvePose(y, radius, opts, true);
  const anchors = getRigAnchorContext('astroduchess', radius, pose);
  return {
    eyes: [
      toWorldFromPose(x, pose, anchors.headPt(0.12, -0.86)),
      toWorldFromPose(x, pose, anchors.headPt(0.26, -0.86)),
    ],
    claws: [
      toWorldFromPose(x, pose, anchors.torsoPt(-0.82, -0.92)),
      toWorldFromPose(x, pose, anchors.torsoPt(0.82, -0.92)),
      toWorldFromPose(x, pose, anchors.torsoPt(-0.80, 0.56)),
      toWorldFromPose(x, pose, anchors.torsoPt(0.80, 0.56)),
    ],
  };
};

export const getWatchmanEmitterWorldPositions = (
  x: number,
  y: number,
  radius: number,
  opts: SpriteRenderOptions
) => {
  const pose = solvePose(y, radius, opts, true);
  const anchors = getRigAnchorContext('watchman', radius, pose);
  return {
    core: toWorldFromPose(x, pose, anchors.torsoPt(0.04, -0.40)),
    blaster: toWorldFromPose(x, pose, anchors.backHand),
    swordHand: toWorldFromPose(x, pose, anchors.frontHand),
  };
};

export const getInfiniteEnemyEmitterOrigins = (
  type: InfiniteEnemyRenderType,
  x: number,
  y: number,
  radius: number,
  opts: SpriteRenderOptions
): {
  core: { x: number; y: number };
  mouth: { x: number; y: number };
  eyes: { x: number; y: number }[];
  hands: [{ x: number; y: number }, { x: number; y: number }];
  pods: { x: number; y: number }[];
  cannon: { x: number; y: number };
  shoulders?: [{ x: number; y: number }, { x: number; y: number }];
} => {
  if (type === 'gman4') {
    const em = getGman4EmitterWorldPositions(x, y, radius, opts);
    const core = em.find((e) => e.isCore) ?? em[0];
    return {
      core,
      mouth: core,
      eyes: [core],
      hands: [em[1] ?? core, em[4] ?? core],
      pods: em.filter((e) => !e.isCore),
      cannon: em[4] ?? core,
    };
  }
  if (type === 'scientist') {
    const sc = getScientistEmitterWorldPositions(x, y, radius, opts);
    return {
      core: sc.laser,
      mouth: sc.acid,
      eyes: [sc.laser],
      hands: [sc.acid, sc.laser],
      pods: [sc.acid, sc.laser],
      cannon: sc.laser,
    };
  }
  if (type === 'astrojuggernaut') {
    const j = getJuggernautEmitterWorldPositions(x, y, radius, opts);
    return {
      core: j.eyes,
      mouth: j.eyes,
      eyes: [j.eyes],
      hands: [j.cannon, j.cannon],
      pods: [j.cannon],
      cannon: j.cannon,
    };
  }

  let spriteKey: SpriteKey = 'gman4';
  if (type === 'skibidi_human' || type === 'giant_skibidi') spriteKey = 'inf_skibidi_human';
  else if (type === 'large_rocket') spriteKey = 'inf_large_rocket';
  else if (type === 'triple_skibidi') spriteKey = 'inf_triple_skibidi';
  else if (type === 'g_t_1') spriteKey = 'inf_skibidi_human';
  else if (type === 'g_t_3') spriteKey = 'inf_gt3';
  else if (type === 'skull') spriteKey = 'skull';
  else if (type === 'infected_speakerman') spriteKey = opts.infectedGt3Phase ? 'inf_gt3' : 'infected_speakerman';
  else if (type === 'zombie_utsm') spriteKey = 'zombie_utsm';

  const pose = solvePose(y, radius, opts, true);
  const anchors = getRigAnchorContext(spriteKey, radius, pose);
  const bh = anchors.backHand;
  const fh = anchors.frontHand;
  const backHand = toWorldFromPose(x, pose, bh);
  const frontHand = toWorldFromPose(x, pose, fh);
  const core = toWorldFromPose(x, pose, type === 'g_t_1' ? anchors.torsoPt(0.32, 0.18) : anchors.torsoPt(0.04, -0.40));
  const mouth = toWorldFromPose(x, pose, anchors.headPt(0.22, -0.68));
  const eyes =
    type === 'g_t_1'
      ? [
          toWorldFromPose(x, pose, anchors.headPt(-0.02, -0.44)),
          toWorldFromPose(x, pose, anchors.headPt(0.22, -0.44)),
        ]
      : [toWorldFromPose(x, pose, anchors.headPt(0.20, -0.86))];

  const shoulders: [{ x: number; y: number }, { x: number; y: number }] = [
    toWorldFromPose(x, pose, anchors.torsoPt(-0.48, -0.72)),
    toWorldFromPose(x, pose, anchors.torsoPt(0.48, -0.72)),
  ];

  const pods =
    type === 'g_t_3' || (type === 'infected_speakerman' && opts.infectedGt3Phase)
      ? [
          toWorldFromPose(x, pose, { lx: bh.lx, ly: bh.ly - radius * 0.14 }),
          backHand,
          toWorldFromPose(x, pose, { lx: bh.lx, ly: bh.ly + radius * 0.14 }),
          toWorldFromPose(x, pose, { lx: fh.lx, ly: fh.ly - radius * 0.14 }),
          frontHand,
          toWorldFromPose(x, pose, { lx: fh.lx, ly: fh.ly + radius * 0.14 }),
        ]
      : type === 'g_t_1'
        ? eyes
        : [backHand, frontHand];

  return {
    core,
    mouth,
    eyes,
    hands: [backHand, frontHand],
    pods,
    cannon: backHand,
    shoulders,
  };
};

export const getSpeakerCarrierBlasterOrigins = (
  x: number,
  y: number,
  radius: number,
  opts: SpriteRenderOptions
): Array<{ x: number; y: number }> => {
  const r = radius * (opts.scaleMultiplier ?? 1);
  const sprite = getLoadedSprite('speaker_carrier');
  const aspect = sprite ? (sprite.width / Math.max(1, sprite.height)) : 2.2;
  const h = r * 2.52;
  const w = h * aspect;
  const dir = Math.cos(opts.angle ?? 0) < -0.15 ? -1 : 1;
  const localOffsets = [
    { lx: -w * 0.36, ly: h * 0.41 },
    { lx: w * 0.36, ly: h * 0.41 },
    { lx: -w * 0.16, ly: h * 0.41 },
    { lx: w * 0.16, ly: h * 0.41 },
    { lx: -w * 0.26, ly: h * 0.41 },
    { lx: w * 0.26, ly: h * 0.41 },
  ];
  return localOffsets.map((lo) => ({
    x: x + lo.lx * dir,
    y: y + lo.ly,
  }));
};

function renderSpeakerCarrierStatic(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  opts: SpriteRenderOptions
): void {
  const sprite = getLoadedSprite('speaker_carrier');
  const hitFlash = (opts.hitFlash ?? 0) > 0.05;
  const alpha = opts.alphaOverride ?? 1;
  const dir = Math.cos(opts.angle ?? 0) < -0.15 ? -1 : 1;

  drawGroundShadow(ctx, x, y + r * 0.14, r * 1.15);

  ctx.save();
  ctx.globalAlpha = alpha;
  if (opts.grayscale) {
    ctx.filter = 'grayscale(100%) contrast(1.06)';
  }

  if ((opts.shieldRatio ?? 0) > 0.01) {
    ctx.strokeStyle = 'rgba(248, 113, 113, 0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, r * 1.18, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);

  if (sprite) {
    const { w, h } = getSpriteSize(sprite, r);
    const img = hitFlash ? sprite.flashCanvas : sprite.canvas;
    ctx.drawImage(img, -w / 2, -h * 0.54, w, h);
  } else {
    // Static dark-crimson Speaker Carrier warship hull (zero animation)
    ctx.fillStyle = hitFlash ? '#ffffff' : '#18181b';
    ctx.strokeStyle = hitFlash ? '#ffffff' : '#dc2626';
    ctx.lineWidth = Math.max(2, r * 0.06);

    // Side wings / pods carrying 4 side blasters
    ctx.beginPath();
    ctx.moveTo(-r * 1.05, -r * 0.36);
    ctx.lineTo(-r * 0.5, -r * 0.58);
    ctx.lineTo(r * 0.5, -r * 0.58);
    ctx.lineTo(r * 1.05, -r * 0.36);
    ctx.lineTo(r * 1.1, r * 0.28);
    ctx.lineTo(r * 0.55, r * 0.56);
    ctx.lineTo(-r * 0.55, r * 0.56);
    ctx.lineTo(-r * 1.1, r * 0.28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner speaker chassis
    ctx.fillStyle = hitFlash ? '#ffffff' : '#27272a';
    ctx.beginPath();
    ctx.roundRect(-r * 0.52, -r * 0.68, r * 1.04, r * 1.18, r * 0.14);
    ctx.fill();
    ctx.stroke();

    // Top dome / bridge
    ctx.fillStyle = hitFlash ? '#ffffff' : '#09090b';
    ctx.beginPath();
    ctx.roundRect(-r * 0.34, -r * 0.9, r * 0.68, r * 0.34, r * 0.1);
    ctx.fill();
    ctx.strokeStyle = '#ef4444';
    ctx.stroke();

    // Central crimson speaker cone
    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.arc(0, -r * 0.08, r * 0.34, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = Math.max(2, r * 0.05);
    ctx.stroke();

    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(0, -r * 0.08, r * 0.16, 0, Math.PI * 2);
    ctx.fill();

    const spriteObj = sprite || ({ width: 440, height: 200 } as any);
    const { w, h } = getSpriteSize(spriteObj, r);
    const mounts = [
      { bx: -w * 0.38, by: h * 0.41 },
      { bx: w * 0.38, by: h * 0.41 },
      { bx: -w * 0.12, by: h * 0.41 },
      { bx: w * 0.12, by: h * 0.41 },
    ];
    for (const m of mounts) {
      ctx.fillStyle = hitFlash ? '#ffffff' : '#111827';
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = Math.max(1.8, r * 0.045);
      ctx.beginPath();
      ctx.roundRect(m.bx - r * 0.15, m.by - r * 0.12, r * 0.3, r * 0.24, r * 0.06);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = opts.speakerCarrierLaserActive ? '#fca5a5' : '#ef4444';
      ctx.beginPath();
      ctx.arc(m.bx, m.by, r * 0.085, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();

  if (opts.speakerCarrierLaserActive) {
    const origins = getSpeakerCarrierBlasterOrigins(x, y, r, {
      scaleMultiplier: 1,
      angle: opts.angle,
    });
    ctx.save();
    for (const o of origins) {
      ctx.fillStyle = 'rgba(239, 68, 68, 0.72)';
      ctx.beginPath();
      ctx.arc(o.x, o.y, r * 0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fee2e2';
      ctx.beginPath();
      ctx.arc(o.x, o.y, r * 0.07, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.restore();
}

export const getBabyJuggernautShoulderPositions = (
  x: number,
  y: number,
  radius: number,
  opts: SpriteRenderOptions
): [{ x: number; y: number }, { x: number; y: number }] => {
  const sprite = getLoadedSprite('baby_astro_juggernaut');
  const pose = solvePose(y, radius, opts, true);
  const { w, h } = sprite
    ? getSpriteSize(sprite, radius)
    : { w: radius * 2.02, h: radius * 2.52 };
  const topY = pose.drawY - h * 0.56;
  const leftLocalX = (0.213 - 0.5) * w;
  const rightLocalX = (0.768 - 0.5) * w;
  const cannonY = topY + 0.291 * h;
  const dir = pose.dir;
  const left = { x: x + leftLocalX * dir, y: cannonY };
  const right = { x: x + rightLocalX * dir, y: cannonY };
  return [left, right];
};

export const getAstroCarrierEmitterPositions = (
  x: number,
  y: number,
  radius: number,
  opts: SpriteRenderOptions
): {
  leftEye: { x: number; y: number };
  rightEye: { x: number; y: number };
  core: { x: number; y: number };
  leftHand: { x: number; y: number };
  rightHand: { x: number; y: number };
} => {
  const sprite = getLoadedSprite('astro_carrier');
  const pose = solvePose(y, radius, opts, true);
  const { w, h } = sprite
    ? getSpriteSize(sprite, radius)
    : { w: radius * 1.7, h: radius * 2.52 };
  const topY = pose.drawY - h * 0.56;
  const dir = pose.dir;
  const mapPt = (pt: { nx: number; ny: number }) => ({
    x: x + (pt.nx - 0.5) * w * dir,
    y: topY + pt.ny * h,
  });
  return {
    leftEye: mapPt(ASTRO_CARRIER_EMITTERS.leftEye),
    rightEye: mapPt(ASTRO_CARRIER_EMITTERS.rightEye),
    core: mapPt(ASTRO_CARRIER_EMITTERS.core),
    leftHand: mapPt(ASTRO_CARRIER_EMITTERS.leftHand),
    rightHand: mapPt(ASTRO_CARRIER_EMITTERS.rightHand),
  };
};

export const getAstroSubUnitEmitterPositions = (
  kind: AstroTrioMemberKind,
  x: number,
  y: number,
  radius: number,
  opts: SpriteRenderOptions
): {
  blasters: Array<{ x: number; y: number }>;
  lasers: Array<{ x: number; y: number }>;
  handBlaster?: { x: number; y: number };
} => {
  const sprite = getLoadedSprite(kind);
  const t = opts.time ?? 0;
  const isDestructor = kind === 'astro_destructor' || !!opts.astroLevitating;
  const hoverY = isDestructor ? Math.sin(t * 4.2) * 8 - 10 : 0;
  const pose = solvePose(y + hoverY, radius, opts, true);
  const { w, h } = sprite
    ? getSpriteSize(sprite, radius)
    : { w: radius * 1.65, h: radius * 2.25 };
  const topY = pose.drawY - h * 0.56;
  const dir = pose.dir;
  const mapPt = (pt: { nx: number; ny: number }) => ({
    x: x + (pt.nx - 0.5) * w * dir,
    y: topY + pt.ny * h,
  });
  if (kind === 'astro_obliterator') {
    return {
      blasters: ASTRO_OBLITERATOR_BLASTERS.map(mapPt),
      lasers: [],
    };
  }
  if (kind === 'astro_impactor') {
    const hb = mapPt(ASTRO_IMPACTOR_EMITTERS.handBlaster);
    return {
      blasters: [hb],
      lasers: [
        mapPt(ASTRO_IMPACTOR_EMITTERS.shoulderLeft),
        mapPt(ASTRO_IMPACTOR_EMITTERS.shoulderRight),
      ],
      handBlaster: hb,
    };
  }
  return {
    blasters: ASTRO_DESTRUCTOR_EMITTERS.blasters.map(mapPt),
    lasers: [
      mapPt(ASTRO_DESTRUCTOR_EMITTERS.wristLeft),
      mapPt(ASTRO_DESTRUCTOR_EMITTERS.wristRight),
    ],
  };
};

export const drawAstroSubUnitSprite = (
  ctx: CanvasRenderingContext2D,
  kind: AstroTrioMemberKind,
  x: number,
  y: number,
  radius: number,
  opts: SpriteRenderOptions
) => {
  const sprite = getLoadedSprite(kind);
  const t = opts.time ?? 0;
  const hitFlash = (opts.hitFlash ?? 0) > 0.05;
  const alpha = (opts.teleportAlpha ?? 1) * (opts.alphaOverride ?? 1);
  if (alpha <= 0.01) return;

  const isDestructor = kind === 'astro_destructor' || !!opts.astroLevitating;
  const hoverOffset = isDestructor ? Math.sin(t * 4.2) * 8 - 10 : 0;
  const rushGlow = opts.astroRushGlow ?? 0;
  const isChargingRush = rushGlow > 0.05;

  // Destructor hovers smoothly; Obliterator and Impactor walk with full humanoid legs
  const poseOpts: SpriteRenderOptions = {
    ...opts,
    isMoving: isDestructor ? false : opts.isMoving,
    walkPhase: isDestructor ? 0 : opts.walkPhase,
  };
  const pose = solvePose(y + hoverOffset, radius, poseOpts, true);

  ctx.save();
  ctx.globalAlpha = alpha;
  if (opts.grayscale) {
    ctx.filter = 'grayscale(100%) contrast(1.06)';
  }

  // Ground shadow
  drawGroundShadow(ctx, x, y + (isDestructor ? 10 : 0), isDestructor ? radius * 0.95 : radius);

  // Destructor Levitation Thrusters: glowing orange ring + dual roaring plasma jet exhaust streams under boots
  if (isDestructor) {
    const pulse = 0.75 + Math.sin(t * 14) * 0.22;
    const isRamming = (opts.attackSwing ?? 0) > 0.2;
    const jetLen = radius * (isRamming ? 1.45 : 0.45) * pulse;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Thruster ring on ground/air
    ctx.strokeStyle = `rgba(249, 115, 22, ${0.62 * pulse})`;
    ctx.lineWidth = Math.max(2.5, radius * 0.08);
    ctx.beginPath();
    ctx.ellipse(x, y + radius * 0.44, radius * 0.65 * (0.95 + Math.sin(t * 9) * 0.06), radius * 0.22, 0, 0, Math.PI * 2);
    ctx.stroke();

    const grad = ctx.createRadialGradient(x, y + radius * 0.42, 2, x, y + radius * 0.42, radius * 0.62);
    grad.addColorStop(0, `rgba(254, 215, 170, ${0.5 * pulse})`);
    grad.addColorStop(0.5, `rgba(249, 115, 22, ${0.3 * pulse})`);
    grad.addColorStop(1, 'rgba(249, 115, 22, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(x, y + radius * 0.42, radius * 0.62, radius * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Dual plasma flame exhaust streams directly under the two boot thrusters
    const bootL = x - radius * 0.22 * pose.dir;
    const bootR = x + radius * 0.22 * pose.dir;
    const bootY = y + hoverOffset + radius * 0.52;

    for (const bx of [bootL, bootR]) {
      const flameGrad = ctx.createLinearGradient(bx, bootY, bx, bootY + jetLen);
      flameGrad.addColorStop(0, '#ffffff');
      flameGrad.addColorStop(0.2, '#fef08a');
      flameGrad.addColorStop(0.55, '#f97316');
      flameGrad.addColorStop(1, 'rgba(234, 88, 12, 0)');

      ctx.fillStyle = flameGrad;
      ctx.beginPath();
      ctx.moveTo(bx - radius * 0.1, bootY);
      ctx.lineTo(bx + radius * 0.1, bootY);
      ctx.lineTo(bx, bootY + jetLen);
      ctx.closePath();
      ctx.fill();

      // Core white heat line
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(2, radius * 0.05);
      ctx.beginPath();
      ctx.moveTo(bx, bootY);
      ctx.lineTo(bx, bootY + jetLen * 0.6);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Obliterator Rush glowing aura
  if (rushGlow > 0.02) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const auraR = radius * (1.35 + rushGlow * 0.55 + Math.sin(t * 18) * 0.08);
    const rg = ctx.createRadialGradient(x, pose.drawY, radius * 0.25, x, pose.drawY, auraR);
    rg.addColorStop(0, `rgba(255, 237, 213, ${0.62 * rushGlow})`);
    rg.addColorStop(0.45, `rgba(249, 115, 22, ${0.5 * rushGlow})`);
    rg.addColorStop(0.85, `rgba(234, 88, 12, ${0.2 * rushGlow})`);
    rg.addColorStop(1, 'rgba(234, 88, 12, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(x, pose.drawY, auraR, 0, Math.PI * 2);
    ctx.fill();

    // Crackling energy ring
    ctx.strokeStyle = `rgba(251, 146, 60, ${0.85 * rushGlow})`;
    ctx.lineWidth = Math.max(3, radius * 0.09);
    ctx.beginPath();
    ctx.arc(x, pose.drawY, auraR * 0.88, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  const rig = sprite ? getSpriteRig(sprite, kind) : null;
  const { w, h } = sprite
    ? getSpriteSize(sprite, radius)
    : { w: radius * 1.65, h: radius * 2.25 };

  if (sprite && rig && rig.head && rig.torso) {
    const scale = h / Math.max(1, rig.baseH);
    const ox = rig.originX;
    const oy = rig.originY;
    const bodyUnit = rig.baseH / 120;

    const rushTilt = isChargingRush ? 0.38 : 0;
    const ramTilt = isDestructor && (opts.attackSwing ?? 0) > 0.2 ? 0.36 : 0;
    const leapTilt = opts.astroLeapTilt ?? 0;
    const totalTilt = pose.bodyTilt + (opts.bodyTilt ?? 0) + rushTilt + ramTilt + leapTilt;

    ctx.save();
    ctx.translate(x, pose.drawY);
    ctx.scale(pose.dir, 1);
    ctx.rotate(totalTilt);
    ctx.scale(scale, scale);

    // 1. LEGS: For Destructor, stabilized hovering legs; for Obliterator & Impactor, FULL ARTICULATED WALKING LEGS
    if (isDestructor) {
      const legSway = Math.sin(t * 3.2) * 0.038;
      const hoverLegPose = {
        ...pose,
        backHipAngle: legSway,
        frontHipAngle: -legSway,
        backKneeAngle: 0.08,
        frontKneeAngle: 0.08,
        backLegOffsetY: 0,
        frontLegOffsetY: 0,
      };
      drawHumanoidLegs(ctx, rig, hoverLegPose, hitFlash, true);
    } else {
      drawHumanoidLegs(ctx, rig, pose, hitFlash, true);
    }

    // 2. TORSO
    drawPart(
      ctx,
      rig.torso,
      ox,
      oy,
      0,
      hitFlash,
      pose.torsoOffsetX * bodyUnit,
      pose.torsoOffsetY * bodyUnit,
      pose.torsoScaleX,
      1
    );

    // 3. HEAD
    drawPart(
      ctx,
      rig.head,
      ox,
      oy,
      pose.headTilt,
      hitFlash,
      pose.torsoOffsetX * 0.65 * bodyUnit,
      (pose.torsoOffsetY + pose.headBobY) * bodyUnit,
      pose.headScale,
      pose.headScale
    );

    // 4. ARMS: Always drawn on the TOPMOST layer as required
    // Back Arm (left shoulder/blasters)
    if (rig.backArm) {
      const blasterRecoil = (opts.astroBlasterFlash ?? 0) * -0.22;
      drawPart(
        ctx,
        rig.backArm,
        ox,
        oy,
        pose.backArmAngle + blasterRecoil,
        hitFlash,
        pose.torsoOffsetX * 0.35 * bodyUnit,
        (pose.torsoOffsetY + pose.backArmOffsetY) * bodyUnit
      );
    }

    // Front Arm (right shoulder/blasters)
    if (rig.frontArm) {
      const blasterRecoil = (opts.astroBlasterFlash ?? 0) * -0.22;
      ctx.save();
      ctx.translate(
        rig.frontArm.pivotX - ox + pose.torsoOffsetX * 0.6 * bodyUnit,
        rig.frontArm.pivotY - oy + (pose.torsoOffsetY + pose.frontArmOffsetY) * bodyUnit
      );
      ctx.rotate(pose.frontArmAngle + blasterRecoil);
      ctx.drawImage(
        hitFlash ? rig.frontArm.flashCanvas : rig.frontArm.canvas,
        -rig.frontArm.localPivotX,
        -rig.frontArm.localPivotY
      );
      ctx.restore();
    }

    ctx.restore();
  } else if (sprite) {
    // Fallback: whole sprite
    const img = hitFlash ? sprite.flashCanvas : sprite.canvas;
    const drawYTop = -h * 0.56;
    ctx.save();
    ctx.translate(x, pose.drawY);
    ctx.scale(pose.dir, 1);
    ctx.rotate(pose.bodyTilt);
    ctx.drawImage(img, -w * 0.5, drawYTop, w, h);
    ctx.restore();
  }

  // Weapon muzzle flashes & active laser glow
  const blasterFlash = opts.astroBlasterFlash ?? 0;
  const laserActive = !!opts.astroLaserActive;
  if (blasterFlash > 0.05 || laserActive) {
    const emitters =
      kind === 'astro_obliterator'
        ? { blasters: ASTRO_OBLITERATOR_BLASTERS, lasers: [] as const }
        : kind === 'astro_impactor'
          ? {
              blasters: [ASTRO_IMPACTOR_EMITTERS.handBlaster],
              lasers: [ASTRO_IMPACTOR_EMITTERS.shoulderLeft, ASTRO_IMPACTOR_EMITTERS.shoulderRight],
            }
          : {
              blasters: ASTRO_DESTRUCTOR_EMITTERS.blasters,
              lasers: [ASTRO_DESTRUCTOR_EMITTERS.wristLeft, ASTRO_DESTRUCTOR_EMITTERS.wristRight],
            };
    const drawYTop = pose.drawY - h * 0.56;
    const pulse = 1 + Math.sin(t * 26) * 0.16;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    if (blasterFlash > 0.05) {
      for (const pt of emitters.blasters) {
        const lx = x + (pt.nx - 0.5) * w * pose.dir;
        const ly = drawYTop + pt.ny * h;
        ctx.fillStyle = '#fb923c';
        ctx.globalAlpha = 0.9 * blasterFlash;
        ctx.beginPath();
        ctx.arc(lx, ly, radius * 0.22 * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(lx, ly, radius * 0.1 * pulse, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (laserActive) {
      for (const pt of emitters.lasers) {
        const lx = x + (pt.nx - 0.5) * w * pose.dir;
        const ly = drawYTop + pt.ny * h;
        ctx.fillStyle = '#f97316';
        ctx.globalAlpha = 0.95;
        ctx.beginPath();
        ctx.arc(lx, ly, radius * 0.2 * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(lx, ly, radius * 0.09 * pulse, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  ctx.restore();
};

export const getMagnetTitanEmitterPositions = (
  x: number,
  y: number,
  radius: number,
  opts: SpriteRenderOptions
): { core: { x: number; y: number }; blaster: { x: number; y: number } } => {
  const sprite = getLoadedSprite('magnet_titan');
  const pose = solvePose(y, radius, opts, false);
  const { w, h } = sprite
    ? getSpriteSize(sprite, radius)
    : { w: radius * 1.65, h: radius * 2.25 };
  const topY = pose.drawY - h * 0.56;
  const dir = pose.dir;
  const mapPt = (pt: { nx: number; ny: number }) => ({
    x: x + (pt.nx - 0.5) * w * dir,
    y: topY + pt.ny * h,
  });
  return {
    core: mapPt(MAGNET_TITAN_EMITTERS.core),
    blaster: mapPt(MAGNET_TITAN_EMITTERS.blaster),
  };
};
