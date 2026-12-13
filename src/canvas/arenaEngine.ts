import { SoundFX } from '../audio/soundFx';
import {
  CHARACTERS,
  ENEMIES,
  EXECUTIONER_PUNCH_SKILL,
  GT5_BATTLE_SKILLS,
  GT5_NORMAL_SKILLS,
  TITAN_BATTLE_SKILLS,
  TITAN_NORMAL_SKILLS,
  TVMAN_CORE_ORB_SKILL,
  TVMAN_HAND_SKILLS,
  TVMAN_SCREEN_SKILLS,
} from '../data/roster';
import {
  BattleResult,
  CharacterId,
  CoopPlayerInfo,
  CoopScoreEntry,
  EnemyId,
  getCoopBossMultiplier,
  HudSnapshot,
} from '../types/game';
import {
  CharMasteryMap,
  BOSS_KILL_MASTERY_XP,
  INFINITE_KILL_MASTERY_XP,
  INFECTED_UTSM_KILL_MASTERY_XP,
  getCharacterMasteryXp,
  hasMasteryPerk,
  getEffectiveHeroMaxHp,
  getEffectiveHeroMaxShield,
  getEffectiveHeroBaseSpeed,
  getEffectiveHeroScale,
} from '../data/mastery';
import {
  AttackAnimKind,
  drawAstroDetachedSpeakerSprite,
  drawAstroExecutionerAllySprite,
  drawAstroSpearProjectile,
  drawClockShuriken,
  drawDoomFloatingScreen,
  drawDoomGodSprite,
  drawEnemySprite,
  drawGt5DetachedArmSprite,
  drawHammerProjectile,
  drawHeroSprite,
  drawInfiniteEnemySprite,
  drawSandboxDummySprite,
  drawScytheProjectile,
  drawSpeakerKnifeEmbedded,
  drawSpeakerKnifeProjectile,
  drawTvmanTeleportPortalAndArm,
  drawUpgradeScientistTeleportGrab,
  drawWatchmanClawsProjectile,
  drawWatchmanSwordProjectile,
  getAstroDuchessEmitterWorldPositions,
  getAstroUfoEmitterWorldPositions,
  getDetainerClawWorldPositions,
  getDetainerEyeWorldPositions,
  getExecutionerCrossWorldPos,
  getExecutionerScytheWorldPos,
  getGman4EmitterWorldPositions,
  getGt5DetachedArmMuzzleDist,
  getGt5HeadBlasterOrigins,
  getGt5LaserOrigins,
  getHeroCoreWorldPos,
  getHeroHandWorldPositions,
  getHeroHeadClawWorldPos,
  getHeroLaserWorldOrigins,
  getInfiniteEnemyEmitterOrigins,
  getJuggernautEmitterWorldPositions,
  getScientistEmitterWorldPositions,
  getUpgradeScientistLaserOrigins,
  getWatchmanEmitterWorldPositions,
  InfiniteEnemyRenderType,
  SpriteRenderOptions,
} from './renderSprites';
import { ensureSpritesLoaded } from './spriteLoader';

type TargetKey = string; // 'main' | 'ally' | 'screen0'..'screen3' | 'inf:<id>'
type DoomPhase =
  | 'intro'
  | 'combat'
  | 'finale_speech'
  | 'red_lock'
  | 'cyan_stun'
  | 'red_doom'
  | 'outro_choice'
  | 'secret_cutscene'
  | 'outro_flyin'
  | 'camera_offline';

interface DoomFloatingScreen {
  id: 0 | 1 | 2 | 3;
  key: 'screen0' | 'screen1' | 'screen2' | 'screen3';
  x: number;
  y: number;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  hp: number;
  maxHp: number;
  radius: number;
  hitFlash: number;
  alive: boolean;
}

export const ARENA_W = 2100;
export const ARENA_H = 1320;

interface Projectile {
  fromPlayer: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  damage: number;
  knockback: number;
  color: string;
  coreColor: string;
  life: number;
  splashRadius?: number;
  kind: 'orb' | 'acid' | 'bolt' | 'hammer' | 'scythe' | 'knife' | 'wm_claws' | 'spear';
  spinAngle?: number;
  targetKey?: TargetKey;
  homing?: boolean;
  uncatchableByDetainer?: boolean;
  clockEffect?: 'freeze3' | 'charm10';
  eyeKnifeChecked?: boolean;
  reflectDamage?: number;
  visualOnly?: boolean;
  spawnAcidPool?: boolean;
  applyAcidDot?: boolean;
  uscFrozen?: boolean;
  astroFrozen?: boolean;
  astroRedScreenOnHit?: boolean;
  uscOrigSpeed?: number;
  uscHoldAngle?: number;
  uscHoldDist?: number;
  gt5StunSec?: number;
  gt5CoreDetainerEffect?: boolean;
}

interface CoopRemotePlayer {
  id: string;
  name: string;
  character: CharacterId;
  isHost: boolean;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  angle: number;
  targetAngle: number;
  hp: number;
  maxHp: number;
  shield: number;
  maxShield: number;
  alive: boolean;
  damageDealt: number;
  hitFlash: number;
  walkPhase: number;
  isMoving: boolean;
  isDashing: boolean;
  isFlaming: boolean;
  swing: number;
  attackKind: AttackAnimKind;
  castAnim: number;
  soundScreenActive: boolean;
  rtxActive: boolean;
  scaleMultiplier: number;
  stompProgress: number;
  coreLaserActive: boolean;
  titanBattleMode: boolean;
  titanRushActive: boolean;
  titanHammerSpin: boolean;
  titanHammerThrown: boolean;
  execScytheThrown: boolean;
  execScytheBroken: boolean;
  execAstroSpeedActive: boolean;
  execEnergyBlockActive: boolean;
  tvmanScreenMode?: 'red' | 'orange' | 'white';
  tvmanSwordLost: boolean;
  tvmanScreenActive: boolean;
  tvmanCoreLaserActive: boolean;
  tvmanSpinActive: boolean;
  tvmanClawAbsorb: number;
  speakerCoreLaserActive: boolean;
  speakerJetpackActive: boolean;
  speakerSpinActive: boolean;
  speakerSoundBlastProgress: number;
  speakerKnifeMissing: boolean;
  injuredAbsorbActive: boolean;
  injuredHeldOrb: { color: string; coreColor: string } | null;
  mafiaAcidSprayActive: boolean;
  mafiaLasersActive: boolean;
  mafiaSpinActive: boolean;
  tvmanCoreCharged: boolean;
  uscReflectActive: boolean;
  uscLaserActive: boolean;
  uscGrabActive: boolean;
  gt5BattleMode: boolean;
  gt5Invisible: boolean;
  gt5HideLeftArm: boolean;
  gt5HideRightArm: boolean;
  gt5LaserActive: boolean;
  gt5ShieldRushActive: boolean;
  gt5SlamPhase: number;
  drillBurrowed: boolean;
  wmTvSlamProgress: number;
  wmTvBlasterAnim: number;
  wmTvCoreBeamActive: boolean;
  wmTvRedScreenActive: boolean;
  wmTvClawsOut: boolean;
}

interface ClockShuriken {
  x: number;
  y: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  radius: number;
  angle: number;
  orbitAngle: number;
  targetKey: TargetKey;
  attached: boolean;
  tickTimer: number;
  swatTimer: number;
}

interface MafiaSummon {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  radius: number;
  angle: number;
  walkPhase: number;
  hitFlash: number;
  laserTick: number;
  laserSfx: number;
  firing: boolean;
  aimX: number;
  aimY: number;
}

interface Gt5ArmDrone {
  id: number;
  side: 'left' | 'right';
  x: number;
  y: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  radius: number;
  angle: number;
  hitFlash: number;
  laserTick: number;
  laserSfx: number;
  firing: boolean;
  aimX: number;
  aimY: number;
}

interface AstroSpeakerDrone {
  id: number;
  side: 'left' | 'right';
  x: number;
  y: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  radius: number;
  angle: number;
  hitFlash: number;
  tickTimer: number;
  sfxTimer: number;
  firing: boolean;
  aimX: number;
  aimY: number;
}

interface AstroExecutionerAlly {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  radius: number;
  angle: number;
  walkPhase: number;
  hitFlash: number;
  phase: 'entering' | 'planted' | 'leaving';
  phaseTimer: number;
  crossX: number;
  crossY: number;
  healTick: number;
  healToastTick: number;
}

interface ActiveBeam {
  fromPlayer: boolean;
  emitterIndex: number;
  getOrigin: () => { x: number; y: number };
  angle: number;
  length: number;
  width: number;
  color: string;
  followOwnerAim: boolean;
  trackRate: number;
  remainingTime: number;
  maxTime: number;
  tickInterval: number;
  tickTimer: number;
  ticksRemaining: number;
  damagePerTick: number;
  knockbackPerTick: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  hitting: boolean;
  uncatchableByDetainer?: boolean;
  slowAmount?: number;
  infinite?: boolean;
  tag?: string;
  hitSummonId?: number;
  hitArmDroneId?: number;
  hitAstroDroneId?: number;
  hitAstroExecId?: number;
  hitBuildingId?: string;
  infSourceId?: string;
}

interface TelegraphLine {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  life: number;
  maxLife: number;
  getEndpoints?: () => { x1: number; y1: number; x2: number; y2: number };
  onFire?: () => void;
}

interface AcidPool {
  x: number;
  y: number;
  radius: number;
  life: number;
  tickTimer: number;
  fromPlayer?: boolean;
}

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  life: number;
  maxLife: number;
}

interface SlashEffect {
  x: number;
  y: number;
  angle: number;
  radius: number;
  color: string;
  isSmash: boolean;
  life: number;
  maxLife: number;
  style?: 'default' | 'scythe_crescent';
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
}

interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  big?: boolean;
}

interface Afterimage {
  kind: 'hero' | 'enemy' | 'ally' | 'videotaper';
  x: number;
  y: number;
  angle: number;
  life: number;
  maxLife: number;
  astroBroken?: boolean;
  astroRedCombo?: boolean;
  infectedGt3Phase?: boolean;
  duchessPhase2?: boolean;
  allyEnemyId?: 'detainer' | 'astroduchess';
}

interface EnemyTarget {
  key: TargetKey;
  enemyId: EnemyId;
  color?: string;
  x: number;
  y: number;
  radius: number;
  hp: number;
}

export interface InfiniteEnemyState {
  id: string;
  type: InfiniteEnemyRenderType;
  name: string;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  vx: number;
  vy: number;
  angle: number;
  targetAngle: number;
  hp: number;
  maxHp: number;
  radius: number;
  speed: number;
  accentHex: string;
  coinReward: number;
  phase: number;
  walkPhase: number;
  isMoving: boolean;
  hitFlash: number;
  attackSwing: number;
  castAnim: number;
  meleeCd: number;
  specialCd: number;
  secondaryCd: number;
  tertiaryCd: number;
  laserTimer: number;
  laserWindup: number;
  laserAngle: number;
  laserTick: number;
  screamTimer: number;
  screamTick: number;
  ramTimer: number;
  ramWindup: number;
  ramAngle: number;
  ramHitDone: boolean;
  stunTimer?: number;
}

export interface InfiniteBuildingState {
  id: string;
  kind: 'b10' | 'b15' | 'b20' | 'b_giant' | 'tree';
  x: number;
  y: number;
  width: number;
  height: number;
  hp: number;
  maxHp: number;
  alive: boolean;
  hitFlash: number;
}

export class ArenaEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private sfx: SoundFX;
  private onHudUpdate: (hud: HudSnapshot) => void;
  private onBattleEnd: (result: BattleResult) => void;
  private onEarnCoins?: (amount: number) => void;

  private rafId: number | null = null;
  private lastTimestamp = 0;
  private maxFps = 0;
  private fpsFrameCount = 0;
  private fpsWindowStart = 0;
  private renderedFps = 0;
  private running = false;
  private time = 0;
  private elapsedSeconds = 0;
  private hudSyncTimer = 0;
  private lastHudEmitTime = 0;

  private charId: CharacterId = 'videotaper';
  private enemyId: EnemyId = 'gman4';

  public isInfiniteMode = false;
  public infiniteWave = 1;
  private infiniteWaveTransitionTimer = 0;
  private infiniteNextEnemyId = 1;
  private coopLastLocalInfHitAt = 0;
  public infiniteEnemies: InfiniteEnemyState[] = [];
  public infiniteBuildings: InfiniteBuildingState[] = [];

  // Camera state (world center)
  private camX = ARENA_W / 2;
  private camY = ARENA_H / 2;

  // Player state
  private px = ARENA_W / 2 - 220;
  private py = ARENA_H / 2;
  private pvx = 0;
  private pvy = 0;
  private pAngle = 0;
  private pHp = 320;
  private pMaxHp = 320;
  private pShield = 0;
  private pMaxShield = 0;
  private pRadius = 38;
  private pHitFlash = 0;
  private pSwing = 0;
  private pAttackKind: AttackAnimKind = 'none';
  private pCastAnim = 0;
  private pWalkPhase = 0;
  private pFootstepTimer = 0;
  private pDashTimer = 0;
  private pDashVx = 0;
  private pDashVy = 0;
  private pFlameTimer = 0;
  private pFlameTick = 0;
  private pFlameDmg = 10;
  private pFlameColor = '#60a5fa';
  private cooldowns: number[] = [0, 0, 0, 0];
  private pScaleMultiplier = 1;
  private pStompTimer = 0;
  private pStompExecuted = false;
  private pCoreLaserSlowTimer = 0;
  private pSoundScreenTimer = 0;
  private pSoundScreenTick = 0;
  private pRtxTimer = 0;
  private pTitanBattleMode = false;
  private pTitanRushTimer = 0;
  private pTitanHammerSpinTimer = 0;
  private pTitanHammerSpinTick = 0;
  private pTitanHammerSpinSfxTimer = 0;
  private pTitanHammerThrownTimer = 0;
  private pTitanModeSwitchTimer = 0;
  private pTitanModeSwitchDuration = 0.44;
  private titanNormalCooldowns: number[] = TITAN_NORMAL_SKILLS.map(() => 0);
  private titanBattleCooldowns: number[] = TITAN_BATTLE_SKILLS.map(() => 0);
  private pBackHitTextCd = 0;

  // Prototype Brute Videotaper Assist cutscene state
  private pBruteAssistUsed = false;
  private pBruteCutsceneActive = false;
  private pBruteCutsceneTimer = 0;
  private pBruteVtX = 0;
  private pBruteVtY = 0;
  private pBruteVtStartX = 0;
  private pBruteVtStartY = 0;
  private pBruteVtHoverX = 0;
  private pBruteVtHoverY = 0;
  private pBruteVtAngle = 0;
  private pBruteVtWalkPhase = 0;
  private pBruteVtCastAnim = 0;
  private pBruteVtAttackKind: AttackAnimKind = 'none';
  private pBruteVtLasersFired = false;
  private pBruteVtOrbsFiredCount = 0;
  private pBruteVtFlyAwayTriggered = false;
  private pBruteVtTargetKey: TargetKey = 'main';

  // Semi-Titan Executioner state
  private pExecScytheBroken = false;
  private pExecScytheFlightState: 'held' | 'flying' | 'spinning' = 'held';
  private pExecScytheSpinTarget: TargetKey = 'main';
  private pExecScytheSpinTimer = 0;
  private pExecScytheSpinTick = 0;
  private pExecScytheSpinAngle = 0;
  private pExecScytheSpinX = 0;
  private pExecScytheSpinY = 0;
  private pExecScytheLaserWindup = 0;
  private pExecScytheLaserTimer = 0;
  private pExecAstroSpeedTimer = 0;
  private pExecSoundBlastAnim = 0;
  private pExecSlowMainTimer = 0;
  private pExecSlowAllyTimer = 0;
  private pExecSlashLungeTimer = 0;
  private pExecSlashLungeVx = 0;
  private pExecSlashLungeVy = 0;
  private pExecEnergyBlockActive = false;

  // Upgrade Titan TV Man state
  private pTvmanSwordLost = false;
  private pTvmanScreenMode: 'red' | 'orange' | 'white' = 'red';
  private pTvmanActiveScreenMode: 'red' | 'orange' | 'white' = 'red';
  private pTvmanCoreNext: 'laser' | 'orb' = 'laser';
  private pTvmanSpinTimer = 0;
  private pTvmanSpinTick = 0;
  private pTvmanSpinSfxTimer = 0;
  private pTvmanScreenTimer = 0;
  private pTvmanScreenTick = 0;
  private pTvmanScreenFreezeMainTimer = 0;
  private pTvmanScreenFreezeAllyTimer = 0;
  private pTvmanScreenSlowMainTimer = 0;
  private pTvmanScreenSlowAllyTimer = 0;
  private pTvmanFireMainTimer = 0;
  private pTvmanFireAllyTimer = 0;
  private pTvmanFireTick = 0;
  private pTvmanCoreLaserTimer = 0;
  private pTvmanSlamTimer = 0;
  private pTvmanSlamExecuted = false;
  private pTvmanSlamAngle = 0;
  private pTvmanSlamDamage = 150;
  private pTvmanSlamCrackTimer = 0;
  private pTvmanSlamCrackX = 0;
  private pTvmanSlamCrackY = 0;
  private pTvmanPortalTimer = 0;
  private pTvmanPortalMax = 0.52;
  private pTvmanPortalTargetKey: TargetKey = 'main';
  private pTvmanPortalX = 0;
  private pTvmanPortalY = 0;
  private pTvmanPortalAngle = 0;
  private pTvmanPortalDealt = false;
  private pTvmanClawAbsorbTimer = 0;
  private pTvmanAbsorbTimer = 0;
  private pTvmanCoreChargedTimer = 0;
  private pCoreChargedByTvmanTimer = 0;
  private pTvmanLastCoreCd = 5.0;
  private pInjuredAbsorbActive = false;
  private pInjuredAbsorbTime = 0;
  private pInjuredHeldOrb: {
    damage: number;
    radius: number;
    color: string;
    coreColor: string;
    knockback: number;
  } | null = null;

  // Injured Titan Camera Man state
  private pInjuredTitanDualLaserActive = false;
  private pInjuredTitanDualLaserSfxTimer = 0;
  private pInjuredTitanYouAreMineTimer = 0;
  private pInjuredTitanYouAreMineTargetKey: TargetKey | null = null;
  private pInjuredTitanYouAreMineAngle = 0;
  private pInjuredTitanYouAreMineSlammed = false;
  private pInjuredTitanYouAreMineLaserTick = 0;
  private pInjuredTitanYouAreMineLaserSfx = 0;
  private pInjuredTitanYouAreMineCrackTimer = 0;
  private pInjuredTitanYouAreMineCrackX = 0;
  private pInjuredTitanYouAreMineCrackY = 0;
  private pInjuredTitanSlowMain = 0;
  private pInjuredTitanSlowAlly = 0;

  // Upgrade Titan Speaker Man state
  private pSpeakerCoreLaserActive = false;
  private pSpeakerCoreLaserSfxTimer = 0;
  private pSpeakerJetpackTimer = 0;
  private pSpeakerSpinTimer = 0;
  private pSpeakerSpinTick = 0;
  private pSpeakerSpinVolleyAngle = 0;
  private pSpeakerSoundBlastTimer = 0;
  private pSpeakerSoundBlastTriggered = false;
  private pSpeakerSoundBlastTick = 0;
  private pSpeakerSoundBlastEnemySlowMain = 0;
  private pSpeakerSoundBlastEnemySlowAlly = 0;
  private pSpeakerKnifeTargetKey: TargetKey | null = null;
  private pSpeakerKnifeTimer = 0;
  private pSpeakerKnifeTick = 0;
  // Semi-Titan Mafia state
  private pMafiaAcidSprayActive = false;
  private pMafiaAcidSprayTick = 0;
  private pMafiaAcidSpraySfxTimer = 0;
  private pMafiaLasersActive = false;
  private pMafiaLasersSfxTimer = 0;
  private pMafiaSpinTimer = 0;
  private pMafiaSpinTick = 0;
  private pMafiaSpinVolleyAngle = 0;
  private pMafiaSpamPairsLeft = 0;
  private pMafiaSpamTimer = 0;
  private pMafiaSpamAngle = 0;
  // Acid DoT passive (green orbs: 1/sec per stack for 3s, max 10 stacks = 10/sec)
  private acidDotStacks = new Map<TargetKey, number[]>();
  private acidDotAccum = new Map<TargetKey, number>();
  private acidDotTextTimer = new Map<TargetKey, number>();

  // Injured Overloaded Upgrade Titan Speaker Man state
  private pInjuredSpeakerEyeKnifeMain = false;
  private pInjuredSpeakerEyeKnifeAlly = false;
  private pInjuredSpeakerEyeKnifeTick = 0;
  private pInjuredSpeakerDivertWindow = 0;
  private pInjuredSpeakerDivertRoll = false;
  private pInjuredSpeakerDivertTextCd = 0;
  private pInjuredSpeakerStabLeapTimer = 0;
  private pInjuredSpeakerStabTargetKey: TargetKey | null = null;
  private pInjuredSpeakerStabDidHit = false;
  private pInjuredSpeakerStabReturnX = 0;
  private pInjuredSpeakerStabReturnY = 0;
  private pInjuredSpeakerCoreActive = false;
  private pInjuredSpeakerCoreTimer = 0;
  private pInjuredSpeakerCoreSfxTimer = 0;
  private pInjuredSpeakerSoundBlastTimer = 0;
  private pInjuredSpeakerSoundBlastTriggered = false;
  private pInjuredSpeakerSoundBlastTick = 0;
  private pInjuredSpeakerSoundBlastAngle = 0;
  private pInjuredSpeakerBlasterBurstLeft = 0;
  private pInjuredSpeakerBlasterBurstTick = 0;
  private pInjuredSpeakerSpinTimer = 0;
  private pInjuredSpeakerSpinTick = 0;
  private pInjuredSpeakerSpinSfxTimer = 0;
  private pInjuredSpeakerRushTimer = 0;
  private pInjuredSpeakerRushAngle = 0;
  private pInjuredSpeakerRushOrbTick = 0;
  private pInjuredSpeakerRushOrbsLeft = 0;
  private pInjuredSpeakerThrownKnives: Array<{
    targetKey: TargetKey;
    offsetX: number;
    offsetY: number;
    angle: number;
  }> = [];
  private pPvpSlowTimer = 0;
  private pPvpSlowMult = 1;

  // Titan Clock Man state
  private clockmanSkipFar = false;
  private pClockTimeStopTimer = 0;
  private pClockSelfHealTimer = 0;
  private pClockSelfHealTick = 0;
  private eClockFreezeTimer = 0;
  private allyClockFreezeTimer = 0;
  private eCharmedTimer = 0;
  private allyCharmedTimer = 0;
  private eCharmAttackCd = 0;
  private allyCharmAttackCd = 0;
  private clockCharmTextCd = 0;
  private clockShurikens: ClockShuriken[] = [];

  // Upgrade Skibidi Scientis state
  private pUscReflectActive = false;
  private pUscLaserActive = false;
  private pUscLaserTimer = 0;
  private pUscLaserSfxTimer = 0;
  private pUscSoundBlastTimer = 0;
  private pUscSoundBlastTriggered = false;
  private pUscSoundBlastTick = 0;
  private pUscSoundBlastAngle = 0;
  private pUscGrabTimer = 0;
  private pUscGrabTargetKey: TargetKey | null = null;
  private pUscGrabAngle = 0;
  private pUscGrabTeleported = false;
  private pUscGrabBlasted = false;
  private pUscGrabPortalX = 0;
  private pUscGrabPortalY = 0;
  private pUscPushTimer = 0;
  private pUscPushTargetKey: TargetKey | null = null;
  private pUscPushVx = 0;
  private pUscPushVy = 0;
  private mafiaSummons: MafiaSummon[] = [];
  private nextMafiaSummonId = 1;
  private activeBossSummonTarget: MafiaSummon | null = null;
  private activeBossArmDroneTarget: Gt5ArmDrone | null = null;

  // G-T 5.0 state & Astro Deteiner armless/stun state
  private pGt5BattleMode = false;
  private gt5NormalCooldowns: number[] = GT5_NORMAL_SKILLS.map(() => 0);
  private gt5BattleCooldowns: number[] = GT5_BATTLE_SKILLS.map(() => 0);
  private pGt5HeadBlasterBurstLeft = 0;
  private pGt5HeadBlasterBurstTick = 0;
  private pGt5HeadBlasterAngle = 0;
  private pGt5LaserActive = false;
  private pGt5LaserMode: 'normal' | 'battle' | null = null;
  private pGt5LaserTimer = 0;
  private pGt5LaserSfxTimer = 0;
  private pGt5InvisibleTimer = 0;
  private pGt5ArmsDetached = false;
  private pGt5ArmTimer = 0;
  private gt5ArmDrones: Gt5ArmDrone[] = [];
  private nextGt5ArmDroneId = 1;
  private pGt5ShieldRushTimer = 0;
  private pGt5ShieldRushAngle = 0;
  private pGt5ShieldRushHitKeys = new Set<TargetKey>();
  private pGt5SlamTimer = 0;
  private pGt5SlamTargetKey: TargetKey | null = null;
  private pGt5SlamAngle = 0;
  private pGt5SlamHit1 = false;
  private pGt5SlamHit2 = false;
  private pGt5MissMeTimer = 0;
  private pGt5MissMeTargetKey: TargetKey | null = null;
  private pGt5MissMeStage = 0;
  private pGt5MissMeBannerTimer = 0;
  private pGt5MissMeShoulderLaserTimer = 0;
  private pGt5MissMeArmLaserTimer = 0;
  private pGt5MissMeBehindX = 0;
  private pGt5MissMeBehindY = 0;
  private pScreenImmunityTextCd = 0;
  private eGeneralStunTimer = 0;
  private allyGeneralStunTimer = 0;
  private eDetainerCutsceneTimer = 0;
  private eDetainerArmless = false;
  private eDetainerRedEyeLaserCd = 2.0;
  private eDetainerRedEyeLaserTimer = 0;
  private eDetainerRedEyeLaserTick = 0;
  private eDetainerRedEyeLaserAngle = Math.PI;
  private eDetainerSelfPunchTick = 0;

  // Semi-Titan Drill Man state
  private pDrillPunchTimer = 0;
  private pDrillPunchTick = 0;
  private pDrillPunchTicksLeft = 0;
  private pDrillPunchAngle = 0;
  private pDrillCoreBeamTimer = 0;
  private pDrillBurrowTimer = 0;
  private pDrillBurrowTick = 0;
  private drillFissures: Array<{
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    life: number;
    maxLife: number;
    tickTimer: number;
  }> = [];

  // Watch Man Of TV Man state
  private pWmTvSlamTimer = 0;
  private pWmTvSlamTriggered = false;
  private pWmTvSlamAngle = 0;
  private pWmTvBlasterAnim = 0;
  private pWmTvCoreBeamTimer = 0;
  private pWmTvCoreBeamSfx = 0;
  private pWmTvRedScreenTimer = 0;
  private pWmTvRedScreenTick = 0;
  private pWmTvClawsOut = false;

  // Jeffrey state
  private pJeffreyDmgTakenAccum = 0;
  private pJeffreyGlitchTimer = 0;
  private pJeffreyStompTimer = 0;
  private pJeffreyStompHit = false;
  private pJeffreyClawLasersTimer = 0;
  private pJeffreyClawLasersSfx = 0;
  private pJeffreyClawExplosionSfx = 0;
  private pJeffreyInterfTimer = 0;
  private pJeffreyInterfFlickerDone = false;
  private pJeffreyInterfStrikeDone = false;
  private pJeffreyVoidTimer = 0;
  private pJeffreySubtitles = '';
  private pJeffreySubtitlesTimer = 0;

  // Astro Titan Speaker Man state
  private pAstroBlasterAnim = 0;
  private pAstroAirShotTimer = 0;
  private pAstroAirShotFired = false;
  private pAstroSoundBlastTimer = 0;
  private pAstroSoundBlastTriggered = false;
  private pAstroSoundBlastTick = 0;
  private pAstroSoundBlastAngle = 0;
  private pAstroSpeakersDetached = false;
  private astroSpeakerDrones: AstroSpeakerDrone[] = [];
  private nextAstroSpeakerDroneId = 1;
  private pAstroCoreBeamTimer = 0;
  private pAstroCoreBeamSfx = 0;
  private pAstroSpearMissingTimer = 0;
  private pAstroDropKickTimer = 0;
  private pAstroDropKickAngle = 0;
  private pAstroDropKickHitDone = false;
  private astroExecAllies: AstroExecutionerAlly[] = [];
  private nextAstroExecId = 1;
  private pAstroExecSubtitles = '';
  private pAstroExecSubtitlesTimer = 0;
  private pAstroReflectActive = false;
  private pAstroReflectTimer = 0;
  private pAstroRedScreenTimer = 0;
  private activeBossAstroDroneTarget: AstroSpeakerDrone | null = null;
  private activeBossAstroExecTarget: AstroExecutionerAlly | null = null;

  // Sandbox mode state
  public isSandboxMode = false;
  private sandboxEnemyKind: 'none' | 'boss' | 'dummy' | 'hero_dummy' | 'infinite_enemy' = 'none';
  private sandboxDummyCharId: CharacterId = 'videotaper';
  private sandboxTimeStopped = false;

  // PvP Online Multiplayer state
  public isPvpMode = false;

  // Co-op Boss Online Multiplayer state (1–5 players)
  public isCoopMode = false;
  public isCoopHost = false;
  private coopMyId = '';
  private coopMyName = 'Боец';
  private coopInitialPlayerCount = 1;
  private coopBossHpMult = 1;
  private coopBossDamageMult = 1;
  private coopDowned = false;
  private coopMatchEnded = false;
  private coopPeers = new Map<string, CoopRemotePlayer>();
  private coopPlayerSyncTimer = 0;
  private coopBossSyncTimer = 0;
  private coopAiTargetId = '';
  private coopAiRetargetTimer = 0;
  private coopActiveAiTargetId: string | null = null;
  private coopBossTargetX = ARENA_W / 2 + 220;
  private coopBossTargetY = ARENA_H / 2;
  private coopBossTargetAngle = Math.PI;
  private coopAllyTargetX = ARENA_W / 2 + 260;
  private coopAllyTargetY = ARENA_H / 2;
  private coopAllyTargetAngle = Math.PI;
  private coopLastLocalBossHitAt = 0;
  private coopLastLocalAllyHitAt = 0;
  private coopGuestDoomRedTick = 0;
  private coopSyncedHazards = new WeakSet<object>();
  private coopFinalScoreboard: CoopScoreEntry[] | undefined = undefined;
  private onCoopPlayerSync?: (state: any) => void;
  private onCoopBossSync?: (state: any) => void;
  private onCoopEvent?: (event: any) => void;
  public pvpOpponentCharId: CharacterId = 'videotaper';
  public pvpOpponentName = 'Соперник';
  public isPvpHost = false;
  private pvpSyncTimer = 0;
  private oppSwing = 0;
  private oppAttackKind: AttackAnimKind = 'none';
  private oppCastAnim = 0;
  private oppWalkPhase = 0;
  private oppTitanBattleMode = false;
  private oppTvmanScreenMode?: 'red' | 'orange' | 'white';
  private oppTvmanSwordLost = false;
  private oppTitanHammerSpinTimer = 0;
  private oppTitanHammerThrown = false;
  private onPvpSyncState?: (state: any) => void;
  private onPvpEvent?: (event: any) => void;
  private pvpMatchStartedAt = 0;
  private oppTargetX = ARENA_W / 2 + 220;
  private oppTargetY = ARENA_H / 2;
  private oppTargetAngle = Math.PI;
  private oppShield = 0;
  private oppMaxShield = 0;
  private oppIsMoving = false;
  private oppIsDashing = false;
  private oppIsFlaming = false;
  private oppSoundScreenActive = false;
  private oppRtxActive = false;
  private oppScaleMultiplier = 1;
  private oppStompProgress = 0;
  private oppCoreLaserActive = false;
  private oppTitanRushActive = false;
  private oppExecScytheThrown = false;
  private oppExecScytheBroken = false;
  private oppExecAstroSpeedActive = false;
  private oppExecEnergyBlockActive = false;
  private oppTvmanScreenActive = false;
  private oppTvmanCoreLaserActive = false;
  private oppTvmanSpinActive = false;
  private oppTvmanClawAbsorb = 0;
  private oppSpeakerCoreLaserActive = false;
  private oppSpeakerJetpackActive = false;
  private oppSpeakerSpinActive = false;
  private oppSpeakerSoundBlastProgress = 0;
  private oppSpeakerKnifeMissing = false;
  private oppInjuredAbsorbActive = false;
  private oppInjuredHeldOrb: { color: string; coreColor: string } | null = null;
  private oppMafiaAcidSprayActive = false;
  private oppMafiaLasersActive = false;
  private oppMafiaSpinActive = false;
  private oppUscReflectActive = false;
  private oppUscLaserActive = false;
  private oppUscGrabActive = false;
  private oppGt5BattleMode = false;
  private oppGt5Invisible = false;
  private oppGt5HideLeftArm = false;
  private oppGt5HideRightArm = false;
  private oppGt5LaserActive = false;
  private oppGt5ShieldRushActive = false;
  private oppGt5SlamPhase = 0;
  private oppDrillBurrowed = false;
  private oppWmTvSlamProgress = 0;
  private oppWmTvBlasterAnim = 0;
  private oppWmTvCoreBeamActive = false;
  private oppWmTvRedScreenActive = false;
  private oppWmTvClawsOut = false;
  private oppLastDealtHitTime = 0;

  // Boss state
  private ex = ARENA_W / 2 + 220;
  private ey = ARENA_H / 2;
  private evx = 0;
  private evy = 0;
  private eAngle = Math.PI;
  private eHp = 1475;
  private eMaxHp = 1475;
  private eRadius = 52;
  private eHitFlash = 0;
  private eCastAnim = 0;
  private eWalkPhase = 0;
  private eActuallyMoving = false;
  private allyWalkPhase = 0;
  private allyActuallyMoving = false;
  private eScientistAcidAnim = 0;
  private eScientistSpeakerAnim = 0;
  private eTeleportAlpha = 1;
  private eLaserCd = 2.0;
  private eVolleyCd = 1.4;
  private eDashCd = 3.8;
  private eDashTimer = 0;
  private eDashVx = 0;
  private eDashVy = 0;
  private eChargeWindup = 0;
  private eTeleportCd = 5.5;
  private eSpeakerCd = 3.2;
  private eSawCd = 0.4;
  private eAcidCd = 1.8;
  private eVomitWindup = 0;
  private eVomitSprayTimer = 0;
  private eVomitCd = 3.0;
  private eRamAngle = Math.PI;
  private eRamSpeed = 430;
  private eDetainerPunchCd = 0.6;
  private eDetainerPunchAnim = 0;
  private eDetainerLaserCd = 3.5;
  private eDetainerLaserWindup = 0;
  private eDetainerLaserTimer = 0;
  private eDetainerLaserTick = 0;
  private eDetainerLaserAngle = Math.PI;
  private eDetainerTrailTimer = 0;
  private eOrbHoldTimer = 0;
  private eHeldOrbs: {
    slot: 0 | 1 | 2;
    color: string;
    coreColor: string;
    damage: number;
    radius: number;
  }[] = [];

  private eJuggPunchCd = 1.5;
  private eJuggRamCd = 5.0;
  private eJuggRamWindup = 0;
  private eJuggRamTimer = 0;
  private eJuggRamAngle = Math.PI;
  private eJuggMegaShotCd = 25.0;
  private eJuggLaserCd = 15.0;
  private eJuggLaserTimer = 0;
  private eJuggLaserTick = 0;
  private eJuggShieldCd = 14.0;
  private eShieldHp = 0;
  private eJuggSpinCd = 8.0;
  private eJuggSpinTimer = 0;
  private eJuggSpinTick = 0;
  private eJuggPunchAnim = 0;
  private eJuggMegaShotAnim = 0;
  private eJuggEyeLaserAngle = Math.PI;
  private eJuggMegaDashCd = 16.0;
  private eJuggMegaDashWindup = 0;
  private eJuggMegaDashActive = false;
  private eJuggMegaDashTimer = 0;
  private eJuggStunTimer = 0;

  // Astro UFO & Phase 2 Ally (Astro Deteiner) state
  private eAstroPhase: 'phase1' | 'cutscene' | 'phase2' = 'phase1';
  private eAstroCutsceneTimer = 0;
  private eAstroFallProgress = 0;
  private eAstroPunchCd = 1.2;
  private eAstroPunchAnim = 0;
  private eAstroBlasterCd = 2.4;
  private eAstroBlasterAnim = 0;
  private eAstroDashCd = 2.5;
  private eAstroLaserCd = 4.2;
  private eAstroLaserTimer = 0;
  private eAstroComboCd = 6.5;
  private eAstroComboWindup = 0;
  private eAstroComboDashTimer = 0;
  private eAstroComboAngle = Math.PI;
  private eAstroRedLaserCd = 3.2;
  private eAstroRedLaserWindup = 0;
  private eAstroTrailTimer = 0;

  // Infected Titan Speaker Man -> Cutscene -> G-T 3.0 Phase 2 state
  private eInfectedPhase: 'phase1' | 'cutscene' | 'phase2' = 'phase1';
  private eInfectedCutsceneTimer = 0;
  private eInfectedFlyAngle = -Math.PI / 4;
  private eInfectedGt3Spawned = false;
  private eInfectedPunchAnim = 0;
  private eInfectedMeleeCd = 0.8;
  private eInfectedBlasterCd = 3.2;
  private eInfectedLaserCd = 9.0;
  private eInfectedLaserWindup = 0;
  private eInfectedLaserTimer = 0;
  private eInfectedScreamCd = 7.0;
  private eInfectedScreamTimer = 0;
  private eInfectedScreamTick = 0;
  private eInfectedRamCd = 8.0;
  private eInfectedRamWindup = 0;
  private eInfectedRamTimer = 0;
  private eInfectedRamAngle = Math.PI;
  private eInfectedRamHitDone = false;
  private eInfectedTrailTimer = 0;

  // Astro Duchess state
  private eDuchessPhase: 'phase1' | 'cutscene' | 'phase2' = 'phase1';
  private eDuchessCutsceneTimer = 0;
  private eDuchessCutsceneBlastDone = false;
  private eDuchessCutsceneLaserTimer = 0;
  private eDuchessFallProgress = 0;
  private eDuchessMeleeCd = 0.8;
  private eDuchessPunchAnim = 0;
  private eDuchessLaserCd = 3.2;
  private eDuchessLaserTimer = 0;
  private eDuchessLaserTick = 0;
  private eDuchessLaserAngle = Math.PI;
  private eDuchessRingCd = 5.5;
  private eDuchessRingState: 'idle' | 'windup' | 'charge' = 'idle';
  private eDuchessRingTimer = 0;
  private eDuchessRingSpin = 0;
  private eDuchessRingAngle = Math.PI;
  private eDuchessRingLaserBurstTimer = 0;
  private eDuchessDashCd = 3.2;
  private eDuchessDashTimer = 0;
  private eDuchessDashVx = 0;
  private eDuchessDashVy = 0;
  private eDuchessShieldCd = 5.0;
  private eDuchessTrailTimer = 0;

  private allyActive = false;
  private allyEnemyId: 'detainer' | 'astroduchess' = 'detainer';
  private allyEx = ARENA_W / 2 + 420;
  private allyEy = ARENA_H / 2;
  private allyVx = 0;
  private allyVy = 0;
  private allyAngle = Math.PI;
  private allyHp = 0;
  private allyMaxHp = 1200;
  private allyRadius = 48;
  private allyHitFlash = 0;
  private allyCastAnim = 0;
  private allyPunchCd = 0.8;
  private allyPunchAnim = 0;
  private allyLaserCd = 4.5;
  private allyLaserWindup = 0;
  private allyLaserTimer = 0;
  private allyLaserTick = 0;
  private allyLaserAngle = Math.PI;
  private allyTrailTimer = 0;
  private allyOrbHoldTimer = 0;
  private allyDuchessMeleeCd = 0.9;
  private allyDuchessLaserCd = 3.2;
  private allyDuchessLaserTimer = 0;
  private allyDuchessLaserTick = 0;
  private allyDuchessLaserAngle = Math.PI;
  private allyDuchessRingCd = 6.0;
  private allyDuchessRingState: 'idle' | 'windup' | 'charge' = 'idle';
  private allyDuchessRingTimer = 0;
  private allyDuchessRingSpin = 0;
  private allyDuchessRingAngle = Math.PI;
  private allyDuchessRingLaserBurstTimer = 0;
  private allyDuchessTrailTimer = 0;
  private allyHeldOrbs: {
    slot: 0 | 1 | 2;
    color: string;
    coreColor: string;
    damage: number;
    radius: number;
  }[] = [];

  // Watch Man Of Doom state
  private eDoomPhase: DoomPhase = 'combat';
  private eDoomPhaseTimer = 0;
  private eDoomIntroSmoke = 0;
  private eDoomIntroShotFired = false;
  private eDoomIntroOrb: {
    active: boolean;
    x: number;
    y: number;
    vx: number;
    vy: number;
    dist: number;
    maxDist: number;
  } = { active: false, x: 0, y: 0, vx: 0, vy: 0, dist: 0, maxDist: 420 };
  private eDoomSlashCd = 1.6;
  private eDoomSlashAnim = 0;
  private eDoomThrowCd = 8.5;
  private eDoomSwordThrowUsed = false;
  private eDoomSlamCd = 5.2;
  private eDoomSlamTimer = 0;
  private eDoomSlamX = ARENA_W / 2;
  private eDoomSlamY = ARENA_H / 2;
  private eDoomSlamRadius = 360;
  private eDoomBlasterCd = 3.6;
  private eDoomBlasterAnim = 0;
  private eDoomCoreCd = 2.0;
  private eDoomCoreAnim = 0;
  private eDoomSwordGlow = 0;
  private eDoomSwordState: 'held' | 'flying_out' | 'returning' = 'held';
  private eDoomSwordX = 0;
  private eDoomSwordY = 0;
  private eDoomSwordAngle = 0;
  private eDoomSwordHitDone = false;
  private eDoomScreens: DoomFloatingScreen[] = [];
  private eDoomRedTick = 0;
  private eDoomRedElapsed = 0;
  private eDoomCyanOriginX = 0;
  private eDoomCyanOriginY = 0;
  private eDoomOutroUfoX = 0;
  private eDoomOutroUfoY = 0;
  private eDoomOutroUfoAngle = Math.PI;
  private eDoomOutroDetX = 0;
  private eDoomOutroDetY = 0;
  private eDoomOutroDetAngle = Math.PI;
  private eDoomOutroLaserActive = false;
  private eDoomOutroLaserSfxPlayed = false;
  private eDoomOfflineSfxPlayed = false;
  private eDoomSlamCraterTimer = 0;
  private eDoomSlamCraterX = 0;
  private eDoomSlamCraterY = 0;
  private eDoomFinaleTriggered = false;
  private eDoomSecretFight = false;
  private eDoomVoidMap = false;
  private eDoomSecretMafiaX = 0;
  private eDoomSecretMafiaY = 0;
  private eDoomSecretMafiaAngle = 0;
  private eDoomSecretMafiaSwing = 0;
  private eDoomSecretMafiaAlpha = 0;
  private eDoomSecretDuchessX = 0;
  private eDoomSecretDuchessY = 0;
  private eDoomSecretDuchessAngle = Math.PI;
  private eDoomSecretDuchessAlpha = 0;
  private eDoomSecretDuchessLaserTimer = 0;
  private eDoomSecretCyanActive = false;
  private eDoomSecretCyanBroken = false;
  private eDoomSecretSmokeAlpha = 0;
  private eDoomSecretGodX = 0;
  private eDoomSecretGodY = 0;
  private eDoomSecretGodAngle = Math.PI;
  private eDoomSecretGodSwing = 0;
  private eDoomSecretGodAlpha = 0;
  private eDoomSecretStrikeDone = false;
  private eDoomSecretVoidSwapped = false;
  private eDoomSecretMafiaPunchTick = 0;
  private eDoomSecretBeamLaserPlayed = false;
  private eDoomSecretInterceptPlayed = false;
  private eDoomSecretSmokePlayed = false;
  private eDoomSecretGodAppearPlayed = false;

  // Effects
  private projectiles: Projectile[] = [];
  private beams: ActiveBeam[] = [];
  private telegraphs: TelegraphLine[] = [];
  private acidPools: AcidPool[] = [];
  private shockwaves: Shockwave[] = [];
  private slashes: SlashEffect[] = [];
  private particles: Particle[] = [];
  private texts: FloatingText[] = [];
  private afterimages: Afterimage[] = [];
  private floorCanvas: HTMLCanvasElement | null = null;
  private screenShake = 0;
  private damageDealt = 0;

  // Input state
  private keys = new Set<string>();
  private joystickVec = { x: 0, y: 0 };
  private mouseArena = { x: ARENA_W / 2 + 220, y: ARENA_H / 2, active: false };
  private forceLandscape = false;
  private articulatedKnees = true;
  private oldGt4Model = false;
  private autoAim = false;

  constructor(
    canvas: HTMLCanvasElement,
    sfx: SoundFX,
    onHudUpdate: (hud: HudSnapshot) => void,
    onBattleEnd: (result: BattleResult) => void
  ) {
    this.canvas = canvas;
    const context = canvas.getContext('2d', { alpha: false });
    if (!context) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = context;
    this.sfx = sfx;
    this.onHudUpdate = onHudUpdate;
    this.onBattleEnd = onBattleEnd;
    ensureSpritesLoaded();
    this.buildFloorCache();
  }

  public setForceLandscape(enabled: boolean) {
    this.forceLandscape = enabled;
  }

  public setArticulatedKnees(enabled: boolean) {
    this.articulatedKnees = enabled;
  }

  public setOldGt4Model(enabled: boolean) {
    this.oldGt4Model = enabled;
  }

  public setAutoAim(enabled: boolean) {
    this.autoAim = enabled;
    if (enabled) {
      this.mouseArena.active = false;
    }
  }

  public setOnEarnCoins(cb: (amount: number) => void) {
    this.onEarnCoins = cb;
  }

  private charMastery: CharMasteryMap = {};
  private onEarnMastery?: (charId: CharacterId, amount: number) => void;
  private battleMasteryEarned = 0;

  public setCharMastery(map: CharMasteryMap) {
    this.charMastery = { ...map };
  }

  public setOnEarnMastery(cb: (charId: CharacterId, amount: number) => void) {
    this.onEarnMastery = cb;
  }

  private awardMasteryXp(charId: CharacterId, amount: number, textX?: number, textY?: number) {
    if (this.isSandboxMode || this.isPvpMode) return;
    const safe = Number.isFinite(amount) && amount > 0 ? Math.floor(amount) : 0;
    if (safe <= 0) return;
    this.battleMasteryEarned += safe;
    const curr = Number(this.charMastery[charId] || 0);
    this.charMastery[charId] = curr + safe;
    this.onEarnMastery?.(charId, safe);
    if (typeof textX === 'number' && typeof textY === 'number') {
      this.spawnFloatingText(textX, textY, `+${safe} 🏆 МАСТЕРИ`, '#f59e0b', true);
    }
  }

  public setClockmanSkipFar(far: boolean) {
    this.clockmanSkipFar = far;
  }

  public setMaxFps(fps: number) {
    this.maxFps = Number.isFinite(fps) && fps > 0 ? Math.round(fps) : 0;
    this.fpsFrameCount = 0;
    this.fpsWindowStart = performance.now();
  }

  public getRenderedFps(): number | null {
    if (!this.running || this.renderedFps <= 0) return null;
    return this.renderedFps;
  }

  public setKey(code: string, down: boolean) {
    if (down) this.keys.add(code);
    else this.keys.delete(code);
  }

  public setJoystick(x: number, y: number) {
    this.joystickVec.x = x;
    this.joystickVec.y = y;
  }

  public clearInputs() {
    this.keys.clear();
    this.joystickVec.x = 0;
    this.joystickVec.y = 0;
  }

  public setMouseScreenPosition(clientX: number, clientY: number) {
    if (this.autoAim) return;
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    let normX: number;
    let normY: number;

    if (this.forceLandscape) {
      const relX = (clientY - rect.top) / rect.height;
      const relY = 1 - (clientX - rect.left) / rect.width;
      normX = relX;
      normY = relY;
    } else {
      normX = (clientX - rect.left) / rect.width;
      normY = (clientY - rect.top) / rect.height;
    }

    const { scale, offsetX, offsetY } = this.getViewportTransform();
    const canvasX = normX * this.canvas.width;
    const canvasY = normY * this.canvas.height;
    this.mouseArena.x = (canvasX - offsetX) / scale;
    this.mouseArena.y = (canvasY - offsetY) / scale;
    this.mouseArena.active = true;
  }

  public startBattle(charId: CharacterId, enemyId: EnemyId) {
    this.stop();
    this.isPvpMode = false;
    this.isCoopMode = false;
    this.isCoopHost = false;
    this.coopMyId = '';
    this.coopInitialPlayerCount = 1;
    this.coopBossHpMult = 1;
    this.coopBossDamageMult = 1;
    this.coopDowned = false;
    this.coopMatchEnded = false;
    this.coopPeers.clear();
    this.coopActiveAiTargetId = null;
    this.coopFinalScoreboard = undefined;
    this.onCoopPlayerSync = undefined;
    this.onCoopBossSync = undefined;
    this.onCoopEvent = undefined;
    this.isSandboxMode = false;
    this.isInfiniteMode = false;
    this.infiniteWave = 1;
    this.infiniteEnemies = [];
    this.infiniteBuildings = [];
    this.sandboxEnemyKind = 'none';
    this.sandboxTimeStopped = false;
    this.onPvpSyncState = undefined;
    this.onPvpEvent = undefined;
    this.battleMasteryEarned = 0;
    this.charId = charId;
    this.enemyId = enemyId;



    const hero = CHARACTERS[charId];
    const boss = ENEMIES[enemyId];

    // Spawn near arena center so both big fighters are visible immediately on frame 1,
    // with the entire 2100x1320 map surrounding them!
    this.px = ARENA_W / 2 - 220;
    this.py = ARENA_H / 2;
    this.pvx = 0;
    this.pvy = 0;
    this.pAngle = 0;
    const pvpMult = this.isPvpMode ? 6 : 1;
    const effMaxHp = getEffectiveHeroMaxHp(charId, hero.maxHp, this.charMastery) * pvpMult;
    const effMaxShield = getEffectiveHeroMaxShield(charId, hero.maxShield, this.charMastery) * pvpMult;
    this.pHp = effMaxHp;
    this.pMaxHp = effMaxHp;
    this.pShield = effMaxShield;
    this.pMaxShield = effMaxShield;
    this.pRadius = hero.radius;
    this.pHitFlash = 0;
    this.pSwing = 0;
    this.pAttackKind = 'none';
    this.pCastAnim = 0;
    this.pWalkPhase = 0;
    this.pFootstepTimer = 0;
    this.pDashTimer = 0;
    this.pFlameTimer = 0;
    this.cooldowns = hero.skills.map(() => 0);
    this.pScaleMultiplier = getEffectiveHeroScale(charId, this.charMastery);
    this.pStompTimer = 0;
    this.pStompExecuted = false;
    this.pCoreLaserSlowTimer = 0;
    this.pSoundScreenTimer = 0;
    this.pSoundScreenTick = 0;
    this.pRtxTimer = 0;
    this.pTitanBattleMode = false;
    this.pTitanRushTimer = 0;
    this.pTitanHammerSpinTimer = 0;
    this.pTitanHammerSpinTick = 0;
    this.pTitanHammerSpinSfxTimer = 0;
    this.pTitanHammerThrownTimer = 0;
    this.pTitanModeSwitchTimer = 0;
    this.pTitanModeSwitchDuration = 0.44;
    this.titanNormalCooldowns = TITAN_NORMAL_SKILLS.map(() => 0);
    this.titanBattleCooldowns = TITAN_BATTLE_SKILLS.map(() => 0);
    this.pBackHitTextCd = 0;

    this.pBruteAssistUsed = false;
    this.pBruteCutsceneActive = false;
    this.pBruteCutsceneTimer = 0;
    this.pBruteVtX = 0;
    this.pBruteVtY = 0;
    this.pBruteVtStartX = 0;
    this.pBruteVtStartY = 0;
    this.pBruteVtHoverX = 0;
    this.pBruteVtHoverY = 0;
    this.pBruteVtAngle = 0;
    this.pBruteVtWalkPhase = 0;
    this.pBruteVtCastAnim = 0;
    this.pBruteVtAttackKind = 'none';
    this.pBruteVtLasersFired = false;
    this.pBruteVtOrbsFiredCount = 0;
    this.pBruteVtFlyAwayTriggered = false;
    this.pBruteVtTargetKey = 'main';

    this.pExecScytheBroken = false;
    this.pExecScytheFlightState = 'held';
    this.pExecScytheSpinTarget = 'main';
    this.pExecScytheSpinTimer = 0;
    this.pExecScytheSpinTick = 0;
    this.pExecScytheSpinAngle = 0;
    this.pExecScytheSpinX = 0;
    this.pExecScytheSpinY = 0;
    this.pExecScytheLaserWindup = 0;
    this.pExecScytheLaserTimer = 0;
    this.pExecAstroSpeedTimer = 0;
    this.pExecSoundBlastAnim = 0;
    this.pExecSlowMainTimer = 0;
    this.pExecSlowAllyTimer = 0;
    this.pExecSlashLungeTimer = 0;
    this.pExecSlashLungeVx = 0;
    this.pExecSlashLungeVy = 0;
    this.pExecEnergyBlockActive = false;

    this.pTvmanSwordLost = false;
    this.pTvmanScreenMode = 'red';
    this.pTvmanActiveScreenMode = 'red';
    this.pTvmanCoreNext = 'laser';
    this.pTvmanSpinTimer = 0;
    this.pTvmanSpinTick = 0;
    this.pTvmanSpinSfxTimer = 0;
    this.pTvmanScreenTimer = 0;
    this.pTvmanScreenTick = 0;
    this.pTvmanScreenFreezeMainTimer = 0;
    this.pTvmanScreenFreezeAllyTimer = 0;
    this.pTvmanScreenSlowMainTimer = 0;
    this.pTvmanScreenSlowAllyTimer = 0;
    this.pTvmanFireMainTimer = 0;
    this.pTvmanFireAllyTimer = 0;
    this.pTvmanFireTick = 0;
    this.pTvmanCoreLaserTimer = 0;
    this.pTvmanSlamTimer = 0;
    this.pTvmanSlamExecuted = false;
    this.pTvmanSlamAngle = 0;
    this.pTvmanSlamDamage = 150;
    this.pTvmanSlamCrackTimer = 0;
    this.pTvmanSlamCrackX = 0;
    this.pTvmanSlamCrackY = 0;
    this.pTvmanPortalTimer = 0;
    this.pTvmanPortalMax = 0.52;
    this.pTvmanPortalTargetKey = 'main';
    this.pTvmanPortalX = 0;
    this.pTvmanPortalY = 0;
    this.pTvmanPortalAngle = 0;
    this.pTvmanPortalDealt = false;
    this.pTvmanClawAbsorbTimer = 0;
    this.pTvmanAbsorbTimer = 0;
    this.pTvmanLastCoreCd = 5.0;
    this.pInjuredAbsorbActive = false;
    this.pInjuredAbsorbTime = 0;
    this.pInjuredHeldOrb = null;

    this.pInjuredTitanDualLaserActive = false;
    this.pInjuredTitanDualLaserSfxTimer = 0;
    this.pInjuredTitanYouAreMineTimer = 0;
    this.pInjuredTitanYouAreMineTargetKey = null;
    this.pInjuredTitanYouAreMineAngle = 0;
    this.pInjuredTitanYouAreMineSlammed = false;
    this.pInjuredTitanYouAreMineLaserTick = 0;
    this.pInjuredTitanYouAreMineLaserSfx = 0;
    this.pInjuredTitanYouAreMineCrackTimer = 0;
    this.pInjuredTitanYouAreMineCrackX = 0;
    this.pInjuredTitanYouAreMineCrackY = 0;
    this.pInjuredTitanSlowMain = 0;
    this.pInjuredTitanSlowAlly = 0;

    this.pSpeakerCoreLaserActive = false;
    this.pSpeakerCoreLaserSfxTimer = 0;
    this.pSpeakerJetpackTimer = 0;
    this.pSpeakerSpinTimer = 0;
    this.pSpeakerSpinTick = 0;
    this.pSpeakerSpinVolleyAngle = 0;
    this.pSpeakerSoundBlastTimer = 0;
    this.pSpeakerSoundBlastTriggered = false;
    this.pSpeakerSoundBlastTick = 0;
    this.pSpeakerSoundBlastEnemySlowMain = 0;
    this.pSpeakerSoundBlastEnemySlowAlly = 0;
    this.pSpeakerKnifeTargetKey = null;
    this.pSpeakerKnifeTimer = 0;
    this.pSpeakerKnifeTick = 0;
    this.pMafiaAcidSprayActive = false;
    this.pMafiaAcidSprayTick = 0;
    this.pMafiaAcidSpraySfxTimer = 0;
    this.pMafiaLasersActive = false;
    this.pMafiaLasersSfxTimer = 0;
    this.pMafiaSpinTimer = 0;
    this.pMafiaSpinTick = 0;
    this.pMafiaSpinVolleyAngle = 0;
    this.pMafiaSpamPairsLeft = 0;
    this.pMafiaSpamTimer = 0;
    this.pMafiaSpamAngle = 0;
    this.acidDotStacks.clear();
    this.acidDotAccum.clear();
    this.acidDotTextTimer.clear();
    this.pInjuredSpeakerEyeKnifeMain = false;
    this.pInjuredSpeakerEyeKnifeAlly = false;
    this.pInjuredSpeakerEyeKnifeTick = 0;
    this.pInjuredSpeakerDivertWindow = 0;
    this.pInjuredSpeakerDivertRoll = false;
    this.pInjuredSpeakerDivertTextCd = 0;
    this.pInjuredSpeakerStabLeapTimer = 0;
    this.pInjuredSpeakerStabTargetKey = null;
    this.pInjuredSpeakerStabDidHit = false;
    this.pInjuredSpeakerCoreActive = false;
    this.pInjuredSpeakerCoreTimer = 0;
    this.pInjuredSpeakerCoreSfxTimer = 0;
    this.pInjuredSpeakerSoundBlastTimer = 0;
    this.pInjuredSpeakerSoundBlastTriggered = false;
    this.pInjuredSpeakerSoundBlastTick = 0;
    this.pInjuredSpeakerSoundBlastAngle = 0;
    this.pInjuredSpeakerBlasterBurstLeft = 0;
    this.pInjuredSpeakerBlasterBurstTick = 0;
    this.pInjuredSpeakerSpinTimer = 0;
    this.pInjuredSpeakerSpinTick = 0;
    this.pInjuredSpeakerSpinSfxTimer = 0;
    this.pInjuredSpeakerRushTimer = 0;
    this.pInjuredSpeakerRushAngle = 0;
    this.pInjuredSpeakerRushOrbTick = 0;
    this.pInjuredSpeakerRushOrbsLeft = 0;
    this.pInjuredSpeakerThrownKnives = [];
    this.pPvpSlowTimer = 0;
    this.pPvpSlowMult = 1;

    this.pClockTimeStopTimer = 0;
    this.pClockSelfHealTimer = 0;
    this.pClockSelfHealTick = 0;
    this.eClockFreezeTimer = 0;
    this.allyClockFreezeTimer = 0;
    this.eCharmedTimer = 0;
    this.allyCharmedTimer = 0;
    this.eCharmAttackCd = 0;
    this.allyCharmAttackCd = 0;
    this.clockCharmTextCd = 0;
    this.clockShurikens = [];

    this.pUscReflectActive = false;
    this.pUscLaserActive = false;
    this.pUscLaserTimer = 0;
    this.pUscLaserSfxTimer = 0;
    this.pUscSoundBlastTimer = 0;
    this.pUscSoundBlastTriggered = false;
    this.pUscSoundBlastTick = 0;
    this.pUscSoundBlastAngle = 0;
    this.pUscGrabTimer = 0;
    this.pUscGrabTargetKey = null;
    this.pUscGrabAngle = 0;
    this.pUscGrabTeleported = false;
    this.pUscGrabBlasted = false;
    this.pUscGrabPortalX = 0;
    this.pUscGrabPortalY = 0;
    this.pUscPushTimer = 0;
    this.pUscPushTargetKey = null;
    this.pUscPushVx = 0;
    this.pUscPushVy = 0;
    this.mafiaSummons = [];
    this.nextMafiaSummonId = 1;
    this.activeBossSummonTarget = null;
    this.activeBossArmDroneTarget = null;

    this.pGt5BattleMode = false;
    this.gt5NormalCooldowns = GT5_NORMAL_SKILLS.map(() => 0);
    this.gt5BattleCooldowns = GT5_BATTLE_SKILLS.map(() => 0);
    this.pGt5HeadBlasterBurstLeft = 0;
    this.pGt5HeadBlasterBurstTick = 0;
    this.pGt5LaserActive = false;
    this.pGt5LaserMode = null;
    this.pGt5LaserTimer = 0;
    this.pGt5LaserSfxTimer = 0;
    this.pGt5InvisibleTimer = 0;
    this.pGt5ArmsDetached = false;
    this.pGt5ArmTimer = 0;
    this.gt5ArmDrones = [];
    this.nextGt5ArmDroneId = 1;
    this.pGt5ShieldRushTimer = 0;
    this.pGt5ShieldRushHitKeys.clear();
    this.pGt5SlamTimer = 0;
    this.pGt5SlamTargetKey = null;
    this.pGt5SlamHit1 = false;
    this.pGt5SlamHit2 = false;
    this.pGt5MissMeTimer = 0;
    this.pGt5MissMeTargetKey = null;
    this.pGt5MissMeStage = 0;
    this.pGt5MissMeBannerTimer = 0;
    this.pGt5MissMeShoulderLaserTimer = 0;
    this.pGt5MissMeArmLaserTimer = 0;
    this.pDrillPunchTimer = 0;
    this.pDrillPunchTick = 0;
    this.pDrillPunchTicksLeft = 0;
    this.pDrillPunchAngle = 0;
    this.pDrillCoreBeamTimer = 0;
    this.pDrillBurrowTimer = 0;
    this.pDrillBurrowTick = 0;
    this.drillFissures = [];
    this.pWmTvSlamTimer = 0;
    this.pWmTvSlamTriggered = false;
    this.pWmTvSlamAngle = 0;
    this.pWmTvBlasterAnim = 0;
    this.pWmTvCoreBeamTimer = 0;
    this.pWmTvCoreBeamSfx = 0;
    this.pWmTvRedScreenTimer = 0;
    this.pWmTvRedScreenTick = 0;
    this.pWmTvClawsOut = false;
    this.pJeffreyDmgTakenAccum = 0;
    this.pJeffreyGlitchTimer = 0;
    this.pJeffreyStompTimer = 0;
    this.pJeffreyStompHit = false;
    this.pJeffreyClawLasersTimer = 0;
    this.pJeffreyClawLasersSfx = 0;
    this.pJeffreyClawExplosionSfx = 0;
    this.pJeffreyInterfTimer = 0;
    this.pJeffreyInterfFlickerDone = false;
    this.pJeffreyInterfStrikeDone = false;
    this.pJeffreyVoidTimer = 0;
    this.pJeffreySubtitles = '';
    this.pJeffreySubtitlesTimer = 0;
    this.pAstroBlasterAnim = 0;
    this.pAstroAirShotTimer = 0;
    this.pAstroAirShotFired = false;
    this.pAstroSoundBlastTimer = 0;
    this.pAstroSoundBlastTriggered = false;
    this.pAstroSoundBlastTick = 0;
    this.pAstroSoundBlastAngle = 0;
    this.pAstroSpeakersDetached = false;
    this.astroSpeakerDrones = [];
    this.nextAstroSpeakerDroneId = 1;
    this.pAstroCoreBeamTimer = 0;
    this.pAstroCoreBeamSfx = 0;
    this.pAstroSpearMissingTimer = 0;
    this.pAstroDropKickTimer = 0;
    this.pAstroDropKickAngle = 0;
    this.pAstroDropKickHitDone = false;
    this.astroExecAllies = [];
    this.nextAstroExecId = 1;
    this.pAstroExecSubtitles = '';
    this.pAstroExecSubtitlesTimer = 0;
    this.pAstroReflectActive = false;
    this.pAstroReflectTimer = 0;
    this.pAstroRedScreenTimer = 0;
    this.activeBossAstroDroneTarget = null;
    this.activeBossAstroExecTarget = null;
    this.pScreenImmunityTextCd = 0;
    this.eGeneralStunTimer = 0;
    this.allyGeneralStunTimer = 0;
    this.eDetainerCutsceneTimer = 0;
    this.eDetainerArmless = false;
    this.eDetainerRedEyeLaserCd = 2.0;
    this.eDetainerRedEyeLaserTimer = 0;
    this.eDetainerRedEyeLaserTick = 0;
    this.eDetainerRedEyeLaserAngle = Math.atan2(this.py - this.ey, this.px - this.ex);
    this.eDetainerSelfPunchTick = 0;

    this.ex = ARENA_W / 2 + 220;
    this.ey = ARENA_H / 2;
    this.evx = 0;
    this.evy = 0;
    this.eAngle = Math.PI;
    this.eHp = boss.maxHp;
    this.eMaxHp = boss.maxHp;
    this.eRadius = boss.radius;
    this.eHitFlash = 0;
    this.eCastAnim = 0;
    this.eWalkPhase = 0;
    this.eActuallyMoving = false;
    this.allyWalkPhase = 0;
    this.allyActuallyMoving = false;
    this.eScientistAcidAnim = 0;
    this.eScientistSpeakerAnim = 0;
    this.eTeleportAlpha = 1;
    this.eLaserCd = 1.6;
    this.eVolleyCd = 1.1;
    this.eDashCd = 3.2;
    this.eDashTimer = 0;
    this.eChargeWindup = 0;
    this.eTeleportCd = 4.8;
    this.eSpeakerCd = 2.6;
    this.eSawCd = 0.4;
    this.eAcidCd = 1.4;
    this.eVomitWindup = 0;
    this.eVomitSprayTimer = 0;
    this.eVomitCd = 2.6;
    this.eRamAngle = Math.atan2(this.py - this.ey, this.px - this.ex);
    this.eRamSpeed = 430;
    this.eDetainerPunchCd = 0.6;
    this.eDetainerPunchAnim = 0;
    this.eDetainerLaserCd = 3.5;
    this.eDetainerLaserWindup = 0;
    this.eDetainerLaserTimer = 0;
    this.eDetainerLaserTick = 0;
    this.eDetainerLaserAngle = Math.atan2(this.py - this.ey, this.px - this.ex);
    this.eDetainerTrailTimer = 0;
    this.eOrbHoldTimer = 0;
    this.eHeldOrbs = [];
    this.eJuggPunchCd = 0.8;
    this.eJuggRamCd = 2.5;
    this.eJuggRamWindup = 0;
    this.eJuggRamTimer = 0;
    this.eJuggMegaShotCd = 6.0;
    this.eJuggLaserCd = 4.0;
    this.eJuggLaserTimer = 0;
    this.eJuggShieldCd = 5.0;
    this.eShieldHp = 0;
    this.eJuggSpinCd = 3.5;
    this.eJuggSpinTimer = 0;
    this.eJuggSpinTick = 0;
    this.eJuggPunchAnim = 0;
    this.eJuggMegaShotAnim = 0;
    this.eJuggEyeLaserAngle = Math.atan2(this.py - this.ey, this.px - this.ex);
    this.eJuggMegaDashCd = 7.5;
    this.eJuggMegaDashWindup = 0;
    this.eJuggMegaDashActive = false;
    this.eJuggMegaDashTimer = 0;
    this.eJuggStunTimer = 0;

    this.eAstroPhase = 'phase1';
    this.eAstroCutsceneTimer = 0;
    this.eAstroFallProgress = 0;
    this.eAstroPunchCd = 1.2;
    this.eAstroPunchAnim = 0;
    this.eAstroBlasterCd = 2.6;
    this.eAstroBlasterAnim = 0;
    this.eAstroDashCd = 2.4;
    this.eAstroLaserCd = 4.2;
    this.eAstroLaserTimer = 0;
    this.eAstroComboCd = 6.5;
    this.eAstroComboWindup = 0;
    this.eAstroComboDashTimer = 0;
    this.eAstroComboAngle = Math.PI;
    this.eAstroRedLaserCd = 3.2;
    this.eAstroRedLaserWindup = 0;
    this.eAstroTrailTimer = 0;

    this.eInfectedPhase = 'phase1';
    this.eInfectedCutsceneTimer = 0;
    this.eInfectedFlyAngle = -Math.PI / 4;
    this.eInfectedGt3Spawned = false;
    this.eInfectedPunchAnim = 0;
    this.eInfectedMeleeCd = 0.8;
    this.eInfectedBlasterCd = 3.2;
    this.eInfectedLaserCd = 9.0;
    this.eInfectedLaserWindup = 0;
    this.eInfectedLaserTimer = 0;
    this.eInfectedScreamCd = 7.0;
    this.eInfectedScreamTimer = 0;
    this.eInfectedScreamTick = 0;
    this.eInfectedRamCd = 8.0;
    this.eInfectedRamWindup = 0;
    this.eInfectedRamTimer = 0;
    this.eInfectedRamAngle = Math.PI;
    this.eInfectedRamHitDone = false;
    this.eInfectedTrailTimer = 0;

    this.eDuchessPhase = 'phase1';
    this.eDuchessCutsceneTimer = 0;
    this.eDuchessCutsceneBlastDone = false;
    this.eDuchessCutsceneLaserTimer = 0;
    this.eDuchessFallProgress = 0;
    this.eDuchessMeleeCd = 0.8;
    this.eDuchessPunchAnim = 0;
    this.eDuchessLaserCd = 3.2;
    this.eDuchessLaserTimer = 0;
    this.eDuchessLaserTick = 0;
    this.eDuchessLaserAngle = Math.PI;
    this.eDuchessRingCd = 5.5;
    this.eDuchessRingState = 'idle';
    this.eDuchessRingTimer = 0;
    this.eDuchessRingSpin = 0;
    this.eDuchessRingAngle = Math.PI;
    this.eDuchessRingLaserBurstTimer = 0;
    this.eDuchessDashCd = 3.2;
    this.eDuchessDashTimer = 0;
    this.eDuchessDashVx = 0;
    this.eDuchessDashVy = 0;
    this.eDuchessShieldCd = 5.0;
    this.eDuchessTrailTimer = 0;

    this.allyActive = false;
    this.allyEx = this.ex + 420;
    this.allyEy = this.ey;
    this.allyVx = 0;
    this.allyVy = 0;
    this.allyAngle = Math.PI;
    this.allyHp = 0;
    this.allyMaxHp = ENEMIES.detainer.maxHp;
    this.allyRadius = ENEMIES.detainer.radius;
    this.allyHitFlash = 0;
    this.allyCastAnim = 0;
    this.allyPunchCd = 0.8;
    this.allyPunchAnim = 0;
    this.allyLaserCd = 4.5;
    this.allyLaserWindup = 0;
    this.allyLaserTimer = 0;
    this.allyLaserTick = 0;
    this.allyLaserAngle = Math.PI;
    this.allyTrailTimer = 0;
    this.allyOrbHoldTimer = 0;
    this.allyHeldOrbs = [];

    this.resetDoomState(enemyId === 'watchman');
    this.sfx.stopTvScreen(0.05);

    this.camX = enemyId === 'watchman' ? this.ex : (this.px + this.ex) / 2;
    this.camY = enemyId === 'watchman' ? this.ey : (this.py + this.ey) / 2;

    this.projectiles = [];
    this.beams = [];
    this.telegraphs = [];
    this.acidPools = [];
    this.shockwaves = [];
    this.slashes = [];
    this.particles = [];
    this.texts = [];
    this.afterimages = [];
    this.screenShake = 0;
    this.damageDealt = 0;
    this.elapsedSeconds = 0;
    this.time = 0;
    this.keys.clear();

    this.running = true;
    this.lastTimestamp = performance.now();
    if (charId === 'clockman') {
      this.sfx.clockmanSfx();
    }
    this.emitHud();
    this.loop(this.lastTimestamp);
  }

  private resetDoomState(withIntro: boolean) {
    this.eDoomPhase = withIntro ? 'intro' : 'combat';
    this.eDoomPhaseTimer = 0;
    this.eDoomIntroSmoke = withIntro ? 1 : 0;
    this.eDoomIntroShotFired = false;
    this.eDoomIntroOrb = { active: false, x: 0, y: 0, vx: 0, vy: 0, dist: 0, maxDist: 420 };
    this.eDoomSlashCd = 1.6;
    this.eDoomSlashAnim = 0;
    this.eDoomThrowCd = 8.5;
    this.eDoomSwordThrowUsed = false;
    this.eDoomSlamCd = 5.2;
    this.eDoomSlamTimer = 0;
    this.eDoomSlamX = this.ex;
    this.eDoomSlamY = this.ey;
    this.eDoomSlamRadius = 360;
    this.eDoomBlasterCd = 3.6;
    this.eDoomBlasterAnim = 0;
    this.eDoomCoreCd = 2.0;
    this.eDoomCoreAnim = 0;
    this.eDoomSwordGlow = 0;
    this.eDoomSwordState = 'held';
    this.eDoomSwordX = this.ex;
    this.eDoomSwordY = this.ey;
    this.eDoomSwordAngle = Math.PI;
    this.eDoomSwordHitDone = false;
    this.eDoomScreens = [];
    this.eDoomRedTick = 0;
    this.eDoomRedElapsed = 0;
    this.eDoomCyanOriginX = -320;
    this.eDoomCyanOriginY = this.ey - 220;
    this.eDoomOutroUfoX = this.ex + 900;
    this.eDoomOutroUfoY = this.ey - 220;
    this.eDoomOutroUfoAngle = Math.PI;
    this.eDoomOutroDetX = this.ex + 960;
    this.eDoomOutroDetY = this.ey + 180;
    this.eDoomOutroDetAngle = Math.PI;
    this.eDoomOutroLaserActive = false;
    this.eDoomOutroLaserSfxPlayed = false;
    this.eDoomOfflineSfxPlayed = false;
    this.eDoomSlamCraterTimer = 0;
    this.eDoomFinaleTriggered = false;
    this.eDoomSecretFight = false;
    this.eDoomVoidMap = false;
    this.eDoomSecretMafiaAlpha = 0;
    this.eDoomSecretMafiaSwing = 0;
    this.eDoomSecretDuchessAlpha = 0;
    this.eDoomSecretDuchessLaserTimer = 0;
    this.eDoomSecretCyanActive = false;
    this.eDoomSecretCyanBroken = false;
    this.eDoomSecretSmokeAlpha = 0;
    this.eDoomSecretGodAlpha = 0;
    this.eDoomSecretGodSwing = 0;
    this.eDoomSecretStrikeDone = false;
    this.eDoomSecretVoidSwapped = false;
    this.eDoomSecretMafiaPunchTick = 0;
    this.eDoomSecretBeamLaserPlayed = false;
    this.eDoomSecretInterceptPlayed = false;
    this.eDoomSecretSmokePlayed = false;
    this.eDoomSecretGodAppearPlayed = false;
  }

  private isWatchmanActiveBoss(): boolean {
    return (
      !this.isPvpMode &&
      (!this.isSandboxMode || this.sandboxEnemyKind === 'boss') &&
      this.enemyId === 'watchman'
    );
  }

  private isDoomFullCutscene(): boolean {
    return (
      this.isWatchmanActiveBoss() &&
      (this.eDoomPhase === 'intro' ||
        this.eDoomPhase === 'finale_speech' ||
        this.eDoomPhase === 'secret_cutscene' ||
        this.eDoomPhase === 'outro_flyin' ||
        this.eDoomPhase === 'camera_offline')
    );
  }

  private isDoomPlayerLocked(): boolean {
    return (
      this.isDoomFullCutscene() ||
      (this.isWatchmanActiveBoss() &&
        (this.eDoomPhase === 'red_lock' ||
          this.eDoomPhase === 'red_doom' ||
          this.eDoomPhase === 'outro_choice'))
    );
  }

  private getTargetWorldInfo(key: TargetKey): { alive: boolean; x: number; y: number; radius: number } {
    if (key.startsWith('inf:')) {
      const id = key.slice(4);
      const en = this.infiniteEnemies.find((e) => e.id === id && e.hp > 0);
      if (en) {
        return { alive: true, x: en.x, y: en.y, radius: en.radius };
      }
      return { alive: false, x: this.px, y: this.py, radius: 32 };
    }
    if (key === 'ally') {
      return {
        alive: this.allyActive && this.allyHp > 0,
        x: this.allyEx,
        y: this.allyEy,
        radius: this.allyRadius,
      };
    }
    if (key.startsWith('screen')) {
      const sc = this.eDoomScreens.find((s) => s.key === key);
      if (sc && sc.alive && sc.hp > 0 && this.isWatchmanActiveBoss() && this.eDoomPhase === 'cyan_stun') {
        return { alive: true, x: sc.x, y: sc.y, radius: sc.radius };
      }
      return { alive: false, x: this.ex, y: this.ey, radius: 40 };
    }
    const doomMainTargetable =
      !this.isWatchmanActiveBoss() || this.eDoomPhase === 'combat';
    return {
      alive:
        !this.isInfiniteMode &&
        this.eHp > 0 &&
        !(this.isSandboxMode && (this.sandboxEnemyKind === 'none' || this.sandboxEnemyKind === 'infinite_enemy')) &&
        !(this.enemyId === 'astroufo' && this.eAstroPhase === 'cutscene') &&
        !(this.enemyId === 'infected_speakerman' && this.eInfectedPhase === 'cutscene') &&
        !(this.enemyId === 'astroduchess' && this.eDuchessPhase === 'cutscene') &&
        doomMainTargetable,
      x: this.ex,
      y: this.ey,
      radius: this.eRadius,
    };
  }

  private startDoomFinale() {
    if (this.eDoomFinaleTriggered) return;
    this.eDoomFinaleTriggered = true;
    this.pBruteCutsceneActive = false;
    this.eDoomPhase = 'finale_speech';
    this.eDoomPhaseTimer = 0;
    this.eDoomSlamTimer = 0;
    this.eDoomSwordState = 'held';
    this.eDoomSlashAnim = 0;
    this.eDoomBlasterAnim = 0;
    this.eDoomCoreAnim = 0;
    this.evx = 0;
    this.evy = 0;
    this.pvx = 0;
    this.pvy = 0;
    this.pDashTimer = 0;
    this.pSoundScreenTimer = 0;
    this.pTvmanScreenTimer = 0;
    this.pTvmanCoreLaserTimer = 0;
    this.pTvmanSpinTimer = 0;
    this.pExecScytheLaserWindup = 0;
    this.pExecScytheLaserTimer = 0;
    this.pExecScytheSpinTimer = 0;
    this.pInjuredTitanYouAreMineTimer = 0;
    this.pInjuredTitanYouAreMineTargetKey = null;
    this.pInjuredSpeakerStabLeapTimer = 0;
    this.pInjuredSpeakerStabTargetKey = null;
    this.pClockTimeStopTimer = 0;
    this.eClockFreezeTimer = 0;
    this.eCharmedTimer = 0;
    this.projectiles = [];
    this.beams = [];
    this.telegraphs = [];
    this.slashes = [];
    this.sfx.stopTvScreen(0.1);

    // Keep Watch Man Of Doom comfortably away from arena edge so all 4 screens stay accessible
    const marginX = 270;
    const marginY = 260;
    this.ex = Math.max(marginX, Math.min(ARENA_W - marginX, this.ex));
    this.ey = Math.max(marginY, Math.min(ARENA_H - marginY, this.ey));
    this.eAngle = Math.atan2(this.py - this.ey, this.px - this.ex);

    // Arrange 4 floating screens emerging from behind Doom in an arc reachable by the player
    const awayAng = Math.atan2(this.ey - this.py, this.ex - this.px);
    const arcOffsets = [-1.18, -0.44, 0.44, 1.18];
    const distFromBoss = 195;
    const pad = 82;
    this.eDoomScreens = ([0, 1, 2, 3] as const).map((id, idx) => {
      const a = awayAng + arcOffsets[idx];
      const tx = Math.max(pad, Math.min(ARENA_W - pad, this.ex + Math.cos(a) * distFromBoss));
      const ty = Math.max(pad, Math.min(ARENA_H - pad, this.ey + Math.sin(a) * distFromBoss));
      const sx = this.ex + Math.cos(a) * 520;
      const sy = this.ey + Math.sin(a) * 520;
      return {
        id,
        key: `screen${id}` as 'screen0' | 'screen1' | 'screen2' | 'screen3',
        x: sx,
        y: sy,
        startX: sx,
        startY: sy,
        targetX: tx,
        targetY: ty,
        hp: Math.round(175 * this.coopBossHpMult),
        maxHp: Math.round(175 * this.coopBossHpMult),
        radius: 40,
        hitFlash: 0,
        alive: true,
      };
    });

    this.sfx.explosion(0.35);
    this.screenShake = 14;
    this.spawnBurst(this.ex, this.ey, '#ef4444', 28);
    this.shockwaves.push({
      x: this.ex,
      y: this.ey,
      radius: 26,
      maxRadius: 280,
      color: '#ef4444',
      life: 0.55,
      maxLife: 0.55,
    });
    this.emitHud();
  }

  public startInfiniteMode(charId: CharacterId) {
    this.startBattle(charId, 'gman4');
    this.isInfiniteMode = true;
    this.eHp = 0;
    this.eMaxHp = 0;
    this.infiniteWave = 1;
    this.infiniteWaveTransitionTimer = 0;
    this.infiniteNextEnemyId = 1;
    this.px = ARENA_W / 2;
    this.py = ARENA_H / 2;
    this.camX = this.px;
    this.camY = this.py;
    this.initInfiniteBuildings();
    this.spawnInfiniteWave(1);
    this.emitHud();
  }

  public startCoopInfiniteMode(opts: {
    myId: string;
    myName: string;
    myCharId: CharacterId;
    isHost: boolean;
    players: CoopPlayerInfo[];
    onPlayerSync: (state: any) => void;
    onBossSync: (state: any) => void;
    onEvent: (event: any) => void;
  }) {
    this.startCoopBattle({
      ...opts,
      bossId: 'gman4',
    });
    this.isInfiniteMode = true;
    this.eHp = 0;
    this.eMaxHp = 0;
    this.infiniteWave = 1;
    this.infiniteWaveTransitionTimer = 0;
    this.infiniteNextEnemyId = 1;
    this.coopBossHpMult = 1;
    this.coopBossDamageMult = 1;
    this.infiniteEnemies = [];
    this.infiniteBuildings = [];

    // Spread players near center
    const count = Math.max(1, Math.min(5, opts.players.length));
    const spacingX = 90;
    const midIdx = (count - 1) / 2;
    opts.players.forEach((pl, idx) => {
      const sx = ARENA_W / 2 + (idx - midIdx) * spacingX;
      const sy = ARENA_H / 2;
      if (pl.id === opts.myId) {
        this.px = sx;
        this.py = sy;
      } else {
        const peer = this.coopPeers.get(pl.id);
        if (peer) {
          peer.x = sx;
          peer.y = sy;
          peer.targetX = sx;
          peer.targetY = sy;
        }
      }
    });

    if (opts.isHost) {
      this.initInfiniteBuildings();
      this.spawnInfiniteWave(1);
    }
    this.camX = this.px;
    this.camY = this.py;
    this.emitHud();
  }

  private initInfiniteBuildings() {
    this.infiniteBuildings = [];
    // Exactly 10 random buildings (mixed 10, 15, 20 stories, plus rare giant wide) + 9 trees
    // 15-story matches x1.0 Titan height (~138px); zero overlaps guaranteed
    const bldgPool: Array<{ kind: 'b10' | 'b15' | 'b20' | 'b_giant'; hp: number; w: number; h: number }> = [
      { kind: 'b10', hp: 200, w: 88, h: 108 },
      { kind: 'b15', hp: 300, w: 98, h: 138 },
      { kind: 'b20', hp: 700, w: 118, h: 184 },
    ];
    const hasGiant = Math.random() < 0.65;
    const specs: Array<{ kind: 'b10' | 'b15' | 'b20' | 'b_giant' | 'tree'; hp: number; w: number; h: number }> = [];
    if (hasGiant) {
      specs.push({ kind: 'b_giant', hp: 3000, w: 210, h: 170 });
    }
    while (specs.length < 10) {
      specs.push(bldgPool[Math.floor(Math.random() * bldgPool.length)]);
    }
    for (let t = 0; t < 9; t++) {
      specs.push({ kind: 'tree', hp: 35, w: 44, h: 48 });
    }

    const marginBetween = 60;
    const edgePad = 110;
    const centerX = ARENA_W / 2;
    const centerY = ARENA_H / 2;

    for (let i = 0; i < specs.length; i++) {
      const spec = specs[i];
      let placed = false;
      for (let attempt = 0; attempt < 180; attempt++) {
        const minX = edgePad + spec.w / 2;
        const maxX = ARENA_W - edgePad - spec.w / 2;
        const minY = edgePad + spec.h / 2;
        const maxY = ARENA_H - edgePad - spec.h / 2;
        const bx = Math.round(minX + Math.random() * Math.max(40, maxX - minX));
        const by = Math.round(minY + Math.random() * Math.max(40, maxY - minY));

        // Keep player center spawn clear
        if (Math.hypot(bx - centerX, by - centerY) < 280 + Math.max(spec.w, spec.h) * 0.35) {
          continue;
        }

        // Strict non-overlapping AABB separation check
        let overlaps = false;
        for (const existing of this.infiniteBuildings) {
          if (
            Math.abs(bx - existing.x) < (spec.w + existing.width) / 2 + marginBetween &&
            Math.abs(by - existing.y) < (spec.h + existing.height) / 2 + marginBetween
          ) {
            overlaps = true;
            break;
          }
        }
        if (!overlaps) {
          this.infiniteBuildings.push({
            id: `b_${i}`,
            kind: spec.kind,
            x: bx,
            y: by,
            width: spec.w,
            height: spec.h,
            hp: spec.hp,
            maxHp: spec.hp,
            alive: true,
            hitFlash: 0,
          });
          placed = true;
          break;
        }
      }
      if (!placed) {
        // Fallback relaxed margin if arena happens to be unusually tight
        for (let attempt = 0; attempt < 80; attempt++) {
          const bx = Math.round(edgePad + spec.w / 2 + Math.random() * (ARENA_W - 2 * edgePad - spec.w));
          const by = Math.round(edgePad + spec.h / 2 + Math.random() * (ARENA_H - 2 * edgePad - spec.h));
          if (Math.hypot(bx - centerX, by - centerY) < 250) continue;
          const overlaps = this.infiniteBuildings.some(
            (ex) =>
              Math.abs(bx - ex.x) < (spec.w + ex.width) / 2 + 24 &&
              Math.abs(by - ex.y) < (spec.h + ex.height) / 2 + 24
          );
          if (!overlaps) {
            this.infiniteBuildings.push({
              id: `b_${i}`,
              kind: spec.kind,
              x: bx,
              y: by,
              width: spec.w,
              height: spec.h,
              hp: spec.hp,
              maxHp: spec.hp,
              alive: true,
              hitFlash: 0,
            });
            break;
          }
        }
      }
    }
  }

  private resolveBuildingCollisions(x: number, y: number, radius: number): { x: number; y: number } {
    if (!this.isInfiniteMode || this.infiniteBuildings.length === 0) return { x, y };
    let rx = x;
    let ry = y;
    for (let pass = 0; pass < 2; pass++) {
      for (const b of this.infiniteBuildings) {
        if (!b.alive) continue;
        const hw = b.width * 0.5;
        const hh = b.height * 0.5;
        const cx = Math.max(b.x - hw, Math.min(b.x + hw, rx));
        const cy = Math.max(b.y - hh, Math.min(b.y + hh, ry));
        const dx = rx - cx;
        const dy = ry - cy;
        const distSq = dx * dx + dy * dy;
        if (distSq === 0) {
          // Circle center is inside the rectangle — push out along shallowest axis
          const penLeft = rx - (b.x - hw);
          const penRight = b.x + hw - rx;
          const penTop = ry - (b.y - hh);
          const penBottom = b.y + hh - ry;
          const minPen = Math.min(penLeft, penRight, penTop, penBottom);
          if (minPen === penLeft) rx = b.x - hw - radius;
          else if (minPen === penRight) rx = b.x + hw + radius;
          else if (minPen === penTop) ry = b.y - hh - radius;
          else ry = b.y + hh + radius;
        } else if (distSq < radius * radius) {
          const dist = Math.sqrt(distSq);
          const push = radius - dist;
          rx += (dx / dist) * push;
          ry += (dy / dist) * push;
        }
      }
    }
    return { x: rx, y: ry };
  }

  private segmentAabbHitPoint(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    rx: number,
    ry: number,
    rw: number,
    rh: number
  ): { x: number; y: number; dist: number } | null {
    const minX = rx - rw * 0.5;
    const maxX = rx + rw * 0.5;
    const minY = ry - rh * 0.5;
    const maxY = ry + rh * 0.5;
    const dx = x2 - x1;
    const dy = y2 - y1;
    let tmin = 0;
    let tmax = 1;

    if (Math.abs(dx) < 1e-8) {
      if (x1 < minX || x1 > maxX) return null;
    } else {
      const invD = 1 / dx;
      let t1 = (minX - x1) * invD;
      let t2 = (maxX - x1) * invD;
      if (t1 > t2) {
        const tmp = t1;
        t1 = t2;
        t2 = tmp;
      }
      tmin = Math.max(tmin, t1);
      tmax = Math.min(tmax, t2);
      if (tmin > tmax) return null;
    }

    if (Math.abs(dy) < 1e-8) {
      if (y1 < minY || y1 > maxY) return null;
    } else {
      const invD = 1 / dy;
      let t1 = (minY - y1) * invD;
      let t2 = (maxY - y1) * invD;
      if (t1 > t2) {
        const tmp = t1;
        t1 = t2;
        t2 = tmp;
      }
      tmin = Math.max(tmin, t1);
      tmax = Math.min(tmax, t2);
      if (tmin > tmax) return null;
    }

    const hx = x1 + dx * tmin;
    const hy = y1 + dy * tmin;
    return { x: hx, y: hy, dist: Math.hypot(hx - x1, hy - y1) };
  }

  private damageBuilding(b: InfiniteBuildingState, amount: number, hitX: number, hitY: number) {
    if (!b.alive || amount <= 0) return;
    if (this.isCoopMode && !this.isCoopHost) return;
    b.hp = Math.max(0, b.hp - amount);
    b.hitFlash = 0.14;
    this.spawnBurst(hitX, hitY, b.kind === 'tree' ? '#4ade80' : '#f59e0b', 5);
    if (b.hp <= 0) {
      b.alive = false;
      this.sfx.explosion(b.kind === 'tree' ? 0.18 : 0.36);
      this.screenShake = Math.min(14, this.screenShake + (b.kind === 'tree' ? 2 : 6));
      this.spawnBurst(b.x, b.y, b.kind === 'tree' ? '#22c55e' : '#ef4444', b.kind === 'tree' ? 12 : 22);
      this.shockwaves.push({
        x: b.x,
        y: b.y,
        radius: 14,
        maxRadius: b.kind === 'tree' ? 70 : Math.max(120, b.width * 0.9),
        color: b.kind === 'tree' ? '#22c55e' : '#f59e0b',
        life: 0.45,
        maxLife: 0.45,
      });
      this.spawnFloatingText(
        b.x,
        b.y - b.height * 0.5 - 8,
        b.kind === 'tree' ? '🌲 ДЕРЕВО СЛОМАНО!' : '💥 ЗДАНИЕ СЛОМАНО!',
        b.kind === 'tree' ? '#86efac' : '#f87171',
        b.kind !== 'tree'
      );
    }
  }

  private damageBuildingsInRadius(cx: number, cy: number, radius: number, amount: number) {
    if (!this.isInfiniteMode || amount <= 0) return;
    for (const b of this.infiniteBuildings) {
      if (!b.alive) continue;
      const nearX = Math.max(b.x - b.width * 0.5, Math.min(b.x + b.width * 0.5, cx));
      const nearY = Math.max(b.y - b.height * 0.5, Math.min(b.y + b.height * 0.5, cy));
      if (Math.hypot(cx - nearX, cy - nearY) <= radius) {
        this.damageBuilding(b, amount, nearX, nearY);
      }
    }
  }

  private awardInfiniteCoins(amount: number) {
    if (!this.isInfiniteMode || amount <= 0) return;
    this.onEarnCoins?.(amount);
    if (this.isCoopMode && this.isCoopHost && this.coopPeers.size > 0) {
      this.onCoopEvent?.({ kind: 'coop_earn_coins', amount });
    }
  }

  private getInfiniteEnemySpec(type: InfiniteEnemyRenderType): {
    name: string;
    hp: number;
    radius: number;
    speed: number;
    accentHex: string;
    coinReward: number;
  } {
    switch (type) {
      case 'skibidi_human':
        return { name: 'Skibidi Human', hp: 50, radius: 24, speed: 185, accentHex: '#94a3b8', coinReward: 5 };
      case 'giant_skibidi':
        return { name: 'Giant Skibidi Human', hp: 400, radius: 52, speed: 148, accentHex: '#cbd5e1', coinReward: 20 };
      case 'large_rocket':
        return { name: 'Large Rocket Skibidi', hp: 375, radius: 39, speed: 165, accentHex: '#84cc16', coinReward: 30 };
      case 'triple_skibidi':
        return { name: 'Triple Skibidi Human', hp: 900, radius: 58, speed: 145, accentHex: '#f87171', coinReward: 25 };
      case 'g_t_1':
        return { name: 'G-T 1.0', hp: 750, radius: 52, speed: 185, accentHex: '#fbbf24', coinReward: 70 };
      case 'g_t_3':
        return { name: 'G-T 3.0', hp: 1000, radius: 54, speed: 200, accentHex: '#fb923c', coinReward: 120 };
      case 'infected_speakerman':
        return {
          name: 'Infected Upgrade Titan Speaker Man',
          hp: 1350,
          radius: 58,
          speed: 195,
          accentHex: '#eab308',
          coinReward: 180,
        };
      case 'skull':
        return { name: 'Skibidi Scull', hp: 675, radius: 45, speed: 290, accentHex: '#f59e0b', coinReward: 80 };
      case 'gman4':
        return { name: 'G-T 4.0', hp: 1475, radius: 52, speed: 205, accentHex: '#fbbf24', coinReward: 150 };
      case 'scientist':
        return { name: 'Skibidi Scientis', hp: 1750, radius: 58, speed: 180, accentHex: '#a3e635', coinReward: 180 };
      case 'astrojuggernaut':
        return { name: 'Astro Juggernaut', hp: 2700, radius: 54, speed: 220, accentHex: '#ef4444', coinReward: 250 };
      default:
        return { name: 'Astro Enemy', hp: 2000, radius: 55, speed: 200, accentHex: '#ef4444', coinReward: 200 };
    }
  }

  private createInfiniteEnemyState(
    type: InfiniteEnemyRenderType,
    name: string,
    hp: number,
    radius: number,
    speed: number,
    accentHex: string,
    coinReward: number,
    ex: number,
    ey: number
  ): InfiniteEnemyState {
    const id = `${this.infiniteNextEnemyId++}`;
    const angToPlayer = Math.atan2(this.py - ey, this.px - ex);
    return {
      id,
      type,
      name,
      x: ex,
      y: ey,
      targetX: ex,
      targetY: ey,
      vx: 0,
      vy: 0,
      angle: angToPlayer,
      targetAngle: angToPlayer,
      hp,
      maxHp: hp,
      radius,
      speed,
      accentHex,
      coinReward,
      phase: 1,
      walkPhase: Math.random() * Math.PI * 2,
      isMoving: false,
      hitFlash: 0,
      attackSwing: 0,
      castAnim: 0,
      meleeCd: 0.4 + Math.random() * 0.5,
      specialCd: 2.0 + Math.random() * 2.0,
      secondaryCd: 3.5 + Math.random() * 2.0,
      tertiaryCd: 5.0 + Math.random() * 2.0,
      laserTimer: 0,
      laserWindup: 0,
      laserAngle: angToPlayer,
      laserTick: 0,
      screamTimer: 0,
      screamTick: 0,
      ramTimer: 0,
      ramWindup: 0,
      ramAngle: angToPlayer,
      ramHitDone: false,
    };
  }

  private spawnInfiniteWave(waveNum: number) {
    this.infiniteEnemies = [];
    const addEnemy = (
      type: InfiniteEnemyRenderType,
      name: string,
      hp: number,
      radius: number,
      speed: number,
      accentHex: string,
      coinReward: number
    ) => {
      let ex = ARENA_W / 2;
      let ey = ARENA_H / 2;
      for (let tries = 0; tries < 24; tries++) {
        const ang = Math.random() * Math.PI * 2;
        const dist = 340 + Math.random() * 440;
        ex = Math.max(radius + 40, Math.min(ARENA_W - radius - 40, ARENA_W / 2 + Math.cos(ang) * dist));
        ey = Math.max(radius + 40, Math.min(ARENA_H - radius - 40, ARENA_H / 2 + Math.sin(ang) * dist));
        const res = this.resolveBuildingCollisions(ex, ey, radius + 8);
        ex = Math.max(radius + 32, Math.min(ARENA_W - radius - 32, res.x));
        ey = Math.max(radius + 32, Math.min(ARENA_H - radius - 32, res.y));
        if (Math.hypot(ex - this.px, ey - this.py) > 220) break;
      }
      this.infiniteEnemies.push(
        this.createInfiniteEnemyState(type, name, hp, radius, speed, accentHex, coinReward, ex, ey)
      );
    };

    const spawnHuman = (n: number) => {
      for (let i = 0; i < n; i++) addEnemy('skibidi_human', 'Skibidi Human', 50, 24, 185, '#94a3b8', 5);
    };
    const spawnGiant = (n: number) => {
      for (let i = 0; i < n; i++) addEnemy('giant_skibidi', 'Giant Skibidi Human', 400, 52, 148, '#cbd5e1', 20);
    };
    const spawnRocket = (n: number) => {
      for (let i = 0; i < n; i++) addEnemy('large_rocket', 'Large Rocket Skibidi', 375, 39, 165, '#84cc16', 30);
    };
    const spawnTriple = (n: number) => {
      for (let i = 0; i < n; i++) addEnemy('triple_skibidi', 'Triple Skibidi Human', 900, 58, 145, '#f87171', 25);
    };
    const spawnGt1 = (n: number) => {
      for (let i = 0; i < n; i++) addEnemy('g_t_1', 'G-T 1.0', 750, 52, 185, '#fbbf24', 70);
    };
    const spawnGt3 = (n: number) => {
      for (let i = 0; i < n; i++) addEnemy('g_t_3', 'G-T 3.0', 1000, 54, 200, '#fb923c', 120);
    };
    const spawnInfectedSpeaker = (n: number) => {
      for (let i = 0; i < n; i++) {
        addEnemy('infected_speakerman', 'Infected Upgrade Titan Speaker Man', 1350, 58, 195, '#eab308', 180);
      }
    };
    const spawnSkull = (n: number) => {
      for (let i = 0; i < n; i++) addEnemy('skull', 'Skibidi Scull', 675, 45, 290, '#f59e0b', 80);
    };
    const spawnGt4 = () => addEnemy('gman4', 'G-T 4.0', 1475, 52, 205, '#fbbf24', 150);
    const spawnScientist = () => addEnemy('scientist', 'Skibidi Scientis', 1750, 58, 180, '#a3e635', 180);
    const spawnJuggernaut = () => addEnemy('astrojuggernaut', 'Astro Juggernaut', 2700, 54, 220, '#ef4444', 250);

    if (waveNum === 1) spawnHuman(3);
    else if (waveNum === 2) spawnHuman(5);
    else if (waveNum === 3) { spawnGiant(1); spawnHuman(4); }
    else if (waveNum === 4) { spawnGiant(2); spawnHuman(6); }
    else if (waveNum === 5) spawnGt1(1);
    else if (waveNum === 6) spawnGiant(2);
    else if (waveNum === 7) { spawnGiant(2); spawnRocket(1); }
    else if (waveNum === 8) { spawnRocket(2); spawnGiant(3); spawnHuman(8); }
    else if (waveNum === 9) spawnGiant(4);
    else if (waveNum === 10) spawnTriple(1);
    else if (waveNum === 11) { spawnGiant(3); spawnRocket(6); }
    else if (waveNum === 12) spawnGiant(5);
    else if (waveNum === 13) { spawnHuman(15); spawnRocket(1); }
    else if (waveNum === 14) spawnRocket(5);
    else if (waveNum === 15) { spawnGt1(1); spawnTriple(1); }
    else if (waveNum === 16) spawnHuman(1);
    else if (waveNum === 17) { spawnGiant(4); spawnRocket(7); }
    else if (waveNum === 18) spawnTriple(1);
    else if (waveNum === 19) { spawnGt1(1); spawnTriple(1); }
    else if (waveNum === 20) { spawnSkull(1); spawnGt1(1); }
    else if (waveNum === 21) spawnSkull(1);
    else if (waveNum === 22) { spawnTriple(1); spawnRocket(6); }
    else if (waveNum === 23) spawnTriple(2);
    else if (waveNum === 24) { spawnRocket(7); spawnGiant(4); }
    else if (waveNum === 25) spawnInfectedSpeaker(1);
    else if (waveNum === 26) spawnSkull(3);
    else if (waveNum === 27) { spawnGt1(2); spawnSkull(1); spawnTriple(1); }
    else if (waveNum === 28) spawnGt3(1);
    else if (waveNum === 29) { spawnSkull(1); spawnHuman(20); }
    else if (waveNum === 30) { spawnInfectedSpeaker(1); spawnSkull(1); spawnGt3(1); }
    else {
      spawnGt4();
      spawnScientist();
      spawnJuggernaut();
      spawnSkull(1);
      spawnTriple(1);
      this.spawnFloatingText(ARENA_W / 2, ARENA_H / 2 - 140, 'MORE WAVES COMING SOON!', '#38bdf8', true);
    }

    this.spawnFloatingText(this.px, this.py - 90, `⚔️ ВОЛНА ${waveNum}`, '#facc15', true);
  }

  private handleInfiniteEnemyPostDamage(en: InfiniteEnemyState) {
    if (en.type === 'triple_skibidi') {
      if (en.phase === 1 && en.hp <= 600 && en.hp > 300) {
        en.phase = 2;
        this.awardInfiniteCoins(25);
        this.sfx.explosion(0.32);
        this.spawnBurst(en.x, en.y - en.radius * 0.4, '#ef4444', 18);
        this.spawnFloatingText(
          en.x,
          en.y - en.radius - 28,
          this.isInfiniteMode ? '💀 ГОЛОВА 1 ПОВЕРЖЕНА! +25 🪙' : '💀 ГОЛОВА 1 ПОВЕРЖЕНА!',
          '#fbbf24',
          true
        );
      } else if (en.phase < 3 && en.hp <= 300 && en.hp > 0) {
        if (en.phase === 1) {
          this.awardInfiniteCoins(50);
        } else {
          this.awardInfiniteCoins(25);
        }
        en.phase = 3;
        en.specialCd = 2.0; // Ready to ram soon
        this.sfx.explosion(0.36);
        this.spawnBurst(en.x, en.y - en.radius * 0.4, '#ef4444', 22);
        this.spawnFloatingText(
          en.x,
          en.y - en.radius - 28,
          this.isInfiniteMode ? '🔥 ГЛАВНАЯ ГОЛОВА! +25 🪙' : '🔥 ГЛАВНАЯ ГОЛОВА!',
          '#f87171',
          true
        );
      }
    }

    if (en.hp <= 0) {
      const idx = this.infiniteEnemies.indexOf(en);
      if (idx !== -1) this.infiniteEnemies.splice(idx, 1);
      const reward = en.type === 'triple_skibidi' ? 25 : en.coinReward;
      this.awardInfiniteCoins(reward);
      this.sfx.explosion(en.radius > 44 ? 0.34 : 0.2);
      this.spawnBurst(en.x, en.y, en.accentHex, en.radius > 44 ? 22 : 12);
      if (this.isInfiniteMode) {
        this.spawnFloatingText(en.x, en.y - en.radius - 16, `+${reward} 🪙`, '#facc15', reward >= 50);
      } else {
        this.spawnFloatingText(en.x, en.y - en.radius - 16, `💀 ${en.name}`, '#facc15', true);
      }
      if (!this.isSandboxMode && !this.isPvpMode) {
        const masteryReward = INFINITE_KILL_MASTERY_XP[en.type] ?? 0;
        if (masteryReward > 0) {
          this.awardMasteryXp(this.charId, masteryReward, en.x, en.y - en.radius - 40);
          if (this.isCoopMode) {
            this.onCoopEvent?.({ kind: 'coop_earn_mastery', amount: masteryReward });
          }
        }
      }
    }
  }

  private pickInfiniteTargetForEnemy(ex: number, ey: number): {
    kind: 'local' | 'peer' | 'summon' | 'arm' | 'astro_drone' | 'astro_exec';
    id?: string;
    x: number;
    y: number;
    radius: number;
    summon?: MafiaSummon;
    arm?: Gt5ArmDrone;
    astroDrone?: AstroSpeakerDrone;
    astroExec?: AstroExecutionerAlly;
  } | null {
    let bestDist = Infinity;
    let best: {
      kind: 'local' | 'peer' | 'summon' | 'arm' | 'astro_drone' | 'astro_exec';
      id?: string;
      x: number;
      y: number;
      radius: number;
      summon?: MafiaSummon;
      arm?: Gt5ArmDrone;
      astroDrone?: AstroSpeakerDrone;
      astroExec?: AstroExecutionerAlly;
    } | null = null;

    if (this.pGt5ArmsDetached && this.pGt5MissMeTimer <= 0) {
      for (const arm of this.gt5ArmDrones) {
        if (arm.hp <= 0) continue;
        const d = Math.hypot(arm.x - ex, arm.y - ey);
        if (d < bestDist) {
          bestDist = d;
          best = { kind: 'arm', x: arm.x, y: arm.y, radius: arm.radius, arm };
        }
      }
    }
    if (this.pAstroSpeakersDetached) {
      for (const ad of this.astroSpeakerDrones) {
        if (ad.hp <= 0) continue;
        const d = Math.hypot(ad.x - ex, ad.y - ey);
        if (d < bestDist) {
          bestDist = d;
          best = { kind: 'astro_drone', x: ad.x, y: ad.y, radius: ad.radius, astroDrone: ad };
        }
      }
    }
    for (const exAlly of this.astroExecAllies) {
      if (exAlly.hp <= 0 || exAlly.phase === 'leaving') continue;
      const d = Math.hypot(exAlly.x - ex, exAlly.y - ey);
      if (d < bestDist) {
        bestDist = d;
        best = { kind: 'astro_exec', x: exAlly.x, y: exAlly.y, radius: exAlly.radius, astroExec: exAlly };
      }
    }
    for (const sm of this.mafiaSummons) {
      if (sm.hp <= 0) continue;
      const d = Math.hypot(sm.x - ex, sm.y - ey);
      if (d < bestDist) {
        bestDist = d;
        best = { kind: 'summon', x: sm.x, y: sm.y, radius: sm.radius, summon: sm };
      }
    }
    if (best) return best;

    const localVisible =
      !(this.isCoopMode && this.coopDowned) &&
      this.pHp > 0 &&
      !(this.charId === 'gt5' && this.pGt5InvisibleTimer > 0) &&
      !(this.charId === 'drillman' && this.pDrillBurrowTimer > 0);
    if (localVisible) {
      const d = Math.hypot(this.px - ex, this.py - ey);
      if (d < bestDist) {
        bestDist = d;
        best = { kind: 'local', id: this.coopMyId, x: this.px, y: this.py, radius: this.getPlayerHitRadius() };
      }
    }
    if (this.isCoopMode) {
      for (const peer of this.coopPeers.values()) {
        if (!peer.alive || peer.hp <= 0) continue;
        if (peer.character === 'gt5' && peer.gt5Invisible) continue;
        if (peer.character === 'drillman' && peer.drillBurrowed) continue;
        const hDef = CHARACTERS[peer.character] ?? CHARACTERS.videotaper;
        const d = Math.hypot(peer.x - ex, peer.y - ey);
        if (d < bestDist) {
          bestDist = d;
          best = {
            kind: 'peer',
            id: peer.id,
            x: peer.x,
            y: peer.y,
            radius: hDef.radius * (peer.scaleMultiplier || 1),
          };
        }
      }
    }
    return best;
  }

  private damageInfiniteTarget(
    target: ReturnType<ArenaEngine['pickInfiniteTargetForEnemy']>,
    amount: number,
    kbx: number,
    kby: number,
    srcX: number,
    srcY: number,
    isLaser = false
  ) {
    if (!target || amount <= 0) return;
    if (target.kind === 'arm' && target.arm) {
      this.damageGt5ArmDrone(target.arm, amount, kbx, kby);
    } else if (target.kind === 'astro_drone' && target.astroDrone) {
      this.damageAstroSpeakerDrone(target.astroDrone, amount, kbx, kby);
    } else if (target.kind === 'astro_exec' && target.astroExec) {
      this.damageAstroExecAlly(target.astroExec, amount, kbx, kby);
    } else if (target.kind === 'summon' && target.summon) {
      this.damageMafiaSummon(target.summon, amount, kbx, kby, srcX, srcY);
    } else if (target.kind === 'local') {
      const prevTarget = this.coopActiveAiTargetId;
      this.coopActiveAiTargetId = this.coopMyId;
      try {
        this.damagePlayer(amount, kbx, kby, srcX, srcY, isLaser);
      } finally {
        this.coopActiveAiTargetId = prevTarget;
      }
    } else if (target.kind === 'peer' && target.id) {
      this.onCoopEvent?.({
        kind: 'coop_boss_hit',
        targetId: target.id,
        amount,
        kbx,
        kby,
        srcX,
        srcY,
        isLaser,
        guaranteed: false,
      });
    }
  }

  private updateInfiniteMode(dt: number) {
    if (!this.isInfiniteMode && !this.isSandboxInfiniteActive()) return;
    for (const b of this.infiniteBuildings) {
      if (b.hitFlash > 0) b.hitFlash = Math.max(0, b.hitFlash - dt);
    }

    const timeFrozen =
      this.sandboxTimeStopped ||
      this.pClockTimeStopTimer > 0 ||
      this.pTvmanCoreLaserTimer > 0 ||
      this.pTvmanScreenFreezeMainTimer > 0 ||
      (this.charId === 'watchman_tvman' && this.pWmTvRedScreenTimer > 0) ||
      (this.charId === 'astro_speakerman' && this.pAstroAirShotTimer > 0) ||
      (this.charId === 'injured_speakerman' && this.pInjuredSpeakerSpinTimer > 0);

    let slowFactor = 1;
    if (this.pExecSlowMainTimer > 0) slowFactor = Math.min(slowFactor, 0.4);
    if (this.pTvmanScreenSlowMainTimer > 0) slowFactor = Math.min(slowFactor, 0.3);
    if (this.pSpeakerSoundBlastEnemySlowMain > 0) slowFactor = Math.min(slowFactor, 0.25);
    if (this.pInjuredTitanSlowMain > 0) slowFactor = Math.min(slowFactor, 0.7);
    if (
      (this.charId === 'injured_speakerman' && this.pInjuredSpeakerSoundBlastTimer > 0) ||
      (this.charId === 'astro_speakerman' && this.pAstroSoundBlastTimer > 0) ||
      (this.charId === 'upgrade_scientist' && this.pUscSoundBlastTimer > 0)
    ) {
      slowFactor = 0;
    }

    const effDt = timeFrozen ? 0 : dt * slowFactor;

    for (let i = this.infiniteEnemies.length - 1; i >= 0; i--) {
      const en = this.infiniteEnemies[i];
      if (!en) continue;
      if (en.hp <= 0) {
        this.handleInfiniteEnemyPostDamage(en);
        continue;
      }

      en.hitFlash = Math.max(0, en.hitFlash - dt);
      en.attackSwing = Math.max(0, en.attackSwing - dt * 3.8);
      en.castAnim = Math.max(0, en.castAnim - dt * 3.2);
      en.stunTimer = Math.max(0, (en.stunTimer ?? 0) - dt);
      en.meleeCd = Math.max(0, en.meleeCd - effDt);
      en.specialCd = Math.max(0, en.specialCd - effDt);
      en.secondaryCd = Math.max(0, en.secondaryCd - effDt);
      en.tertiaryCd = Math.max(0, en.tertiaryCd - effDt);

      const damp = Math.pow(0.002, dt);
      en.vx *= damp;
      en.vy *= damp;
      en.x += en.vx * dt;
      en.y += en.vy * dt;

      if (effDt <= 0 || (en.stunTimer ?? 0) > 0) {
        en.isMoving = false;
        const resolved = this.resolveBuildingCollisions(en.x, en.y, en.radius);
        const pad = en.radius + 24;
        en.x = Math.max(pad, Math.min(ARENA_W - pad, resolved.x));
        en.y = Math.max(pad, Math.min(ARENA_H - pad, resolved.y));
        continue;
      }

      const tgt = this.pickInfiniteTargetForEnemy(en.x, en.y);
      if (!tgt) {
        en.isMoving = false;
        continue;
      }

      const dx = tgt.x - en.x;
      const dy = tgt.y - en.y;
      const dist = Math.max(1, Math.hypot(dx, dy));
      const angToTarget = Math.atan2(dy, dx);

      // Update active ram
      if (en.ramTimer > 0) {
        en.ramTimer = Math.max(0, en.ramTimer - effDt);
        const ramSpeed = en.type === 'g_t_3' ? 760 : en.type === 'astrojuggernaut' ? 780 : 680;
        en.x += Math.cos(en.ramAngle) * ramSpeed * effDt;
        en.y += Math.sin(en.ramAngle) * ramSpeed * effDt;
        en.angle = en.ramAngle;
        en.isMoving = true;
        en.walkPhase += effDt * 18;
        if (Math.random() < 0.65) {
          this.spawnBurst(en.x, en.y, en.accentHex, 2);
        }
        // Ram smashes nearby buildings in path
        for (const b of this.infiniteBuildings) {
          if (!b.alive) continue;
          const nearX = Math.max(b.x - b.width * 0.5, Math.min(b.x + b.width * 0.5, en.x));
          const nearY = Math.max(b.y - b.height * 0.5, Math.min(b.y + b.height * 0.5, en.y));
          if (Math.hypot(en.x - nearX, en.y - nearY) <= en.radius + 14) {
            this.damageBuilding(b, 140 * effDt * 6, nearX, nearY);
          }
        }
        if (!en.ramHitDone && dist <= en.radius + tgt.radius + 18) {
          en.ramHitDone = true;
          const ramDmg = en.type === 'g_t_3' ? 75 : en.type === 'triple_skibidi' ? 65 : 70;
          this.damageInfiniteTarget(tgt, ramDmg, Math.cos(en.ramAngle) * 420, Math.sin(en.ramAngle) * 420, en.x, en.y);
          this.sfx.explosion(0.32);
          this.screenShake = Math.min(14, this.screenShake + 6);
          en.ramTimer = 0;
        }
        const resolved = this.resolveBuildingCollisions(en.x, en.y, en.radius);
        const pad = en.radius + 24;
        en.x = Math.max(pad, Math.min(ARENA_W - pad, resolved.x));
        en.y = Math.max(pad, Math.min(ARENA_H - pad, resolved.y));
        continue;
      }

      if (en.ramWindup > 0) {
        en.ramWindup = Math.max(0, en.ramWindup - effDt);
        en.angle = angToTarget;
        en.isMoving = false;
        if (en.ramWindup <= 0) {
          en.ramTimer = 0.52;
          en.ramAngle = angToTarget;
          en.ramHitDone = false;
          this.sfx.dash();
        }
        continue;
      }

      // Active Scream (Infected UTSM: 2s, 65 dmg/sec = 13 per 0.2s tick)
      if (en.screamTimer > 0) {
        en.screamTimer = Math.max(0, en.screamTimer - effDt);
        en.screamTick -= effDt;
        en.castAnim = 1;
        en.angle = angToTarget;
        en.isMoving = true;
        en.x += Math.cos(angToTarget) * en.speed * 0.75 * effDt;
        en.y += Math.sin(angToTarget) * en.speed * 0.75 * effDt;
        en.walkPhase += effDt * 9;
        if (en.screamTick <= 0) {
          en.screamTick = 0.2;
          this.shockwaves.push({
            x: en.x,
            y: en.y,
            radius: en.radius,
            maxRadius: 340,
            color: '#eab308',
            life: 0.32,
            maxLife: 0.32,
          });
          this.damageBuildingsInRadius(en.x, en.y, 330, 14);
          if (dist <= 340 + tgt.radius) {
            this.damageInfiniteTarget(tgt, 13, Math.cos(angToTarget) * 140, Math.sin(angToTarget) * 140, en.x, en.y);
          }
        }
      }

      // Active Lasers (G-T 1.0: 2 eye beams 5s 16dps; G-T 3.0: 6 beams 5s 35dps; Infected UTSM: 1 core beam 5s 30dps)
      if (en.laserWindup > 0) {
        en.laserWindup = Math.max(0, en.laserWindup - effDt);
        en.laserAngle = angToTarget;
        en.angle = angToTarget;
        en.isMoving = false;
        if (en.laserWindup <= 0) {
          en.laserTimer = 5.0;
          en.laserTick = 0.2;
          this.sfx.laser(1.1);
          const beamCount = en.type === 'g_t_3' ? 6 : en.type === 'g_t_1' ? 2 : 1;
          const beamDps = en.type === 'g_t_3' ? 35 : en.type === 'infected_speakerman' ? 30 : en.type === 'g_t_1' ? 16 : 32;
          const dmgPerTickPerBeam = (beamDps * 0.2) / beamCount;
          const beamCol = en.type === 'scientist' ? '#ef4444' : en.type === 'g_t_3' ? '#fb923c' : '#facc15';
          const beamW = en.type === 'infected_speakerman' ? 24 : en.type === 'g_t_3' ? 11 : 13;
          for (let bi = 0; bi < beamCount; bi++) {
            const spreadOff = beamCount === 1 ? 0 : beamCount === 2 ? (bi === 0 ? -0.14 : 0.14) : ((bi - 2.5) * 0.14);
            this.spawnSustainedBeam({
              fromPlayer: false,
              emitterIndex: bi,
              getOrigin: () => {
                const live = this.infiniteEnemies.find((e) => e.id === en.id) ?? en;
                const liveOpts = this.getInfiniteEnemySpriteOpts(live, { laserActive: true });
                const em = getInfiniteEnemyEmitterOrigins(live.type, live.x, live.y, live.radius, liveOpts);
                if (live.type === 'infected_speakerman' && (live.phase ?? 1) < 2) {
                  return em.core;
                }
                if (live.type === 'scientist') {
                  return em.cannon;
                }
                if (live.type === 'astrojuggernaut') {
                  return em.eyes[0] ?? em.core;
                }
                if (live.type === 'g_t_1') {
                  return em.eyes[bi] ?? em.eyes[0] ?? em.core;
                }
                return em.pods[bi] ?? em.core;
              },
              angle: angToTarget + spreadOff * 0.25,
              length: 980,
              width: beamW,
              color: beamCol,
              followOwnerAim: false,
              trackRate: 1.55,
              duration: 5.0,
              ticks: 25,
              damagePerTick: dmgPerTickPerBeam,
              knockbackPerTick: 12,
              infSourceId: en.id,
            });
          }
        }
        continue;
      }

      if (en.laserTimer > 0) {
        en.laserTimer = Math.max(0, en.laserTimer - effDt);
        const diff = Math.atan2(Math.sin(angToTarget - en.angle), Math.cos(angToTarget - en.angle));
        en.angle += Math.sign(diff) * Math.min(Math.abs(diff), effDt * 2.2);
        en.castAnim = 0.85;
      }

      // Movement toward target
      const desiredRange =
        en.type === 'large_rocket' ? 320 :
        en.type === 'gman4' || en.type === 'scientist' ? 280 :
        en.radius + tgt.radius + 14;
      en.angle = angToTarget;
      if (dist > desiredRange) {
        const moveMult = en.laserTimer > 0 ? 0.35 : 1;
        en.x += Math.cos(angToTarget) * en.speed * moveMult * effDt;
        en.y += Math.sin(angToTarget) * en.speed * moveMult * effDt;
        en.walkPhase += effDt * (en.radius < 32 ? 15 : 10);
        en.isMoving = true;
      } else {
        en.isMoving = false;
      }

      // Solid separation between infinite enemies so hordes don't stack on one pixel
      for (let j = 0; j < this.infiniteEnemies.length; j++) {
        if (i === j) continue;
        const other = this.infiniteEnemies[j];
        const sdx = en.x - other.x;
        const sdy = en.y - other.y;
        const sdist = Math.hypot(sdx, sdy);
        const minSep = (en.radius + other.radius) * 0.88;
        if (sdist > 0 && sdist < minSep) {
          const push = (minSep - sdist) * Math.min(1, effDt * 8) * 0.5;
          en.x += (sdx / sdist) * push;
          en.y += (sdy / sdist) * push;
        }
      }

      const resolved = this.resolveBuildingCollisions(en.x, en.y, en.radius);
      const pad = en.radius + 24;
      en.x = Math.max(pad, Math.min(ARENA_W - pad, resolved.x));
      en.y = Math.max(pad, Math.min(ARENA_H - pad, resolved.y));

      // Melee Attacks
      const meleeReach = en.radius + tgt.radius + 22;
      if (dist <= meleeReach && en.meleeCd <= 0) {
        if (en.type === 'skibidi_human') {
          en.meleeCd = 1.0;
          en.attackSwing = 1.0;
          this.damageInfiniteTarget(tgt, 3, Math.cos(angToTarget) * 90, Math.sin(angToTarget) * 90, en.x, en.y);
        } else if (en.type === 'giant_skibidi') {
          en.meleeCd = 1.0;
          en.attackSwing = 1.0;
          this.damageInfiniteTarget(tgt, 8, Math.cos(angToTarget) * 180, Math.sin(angToTarget) * 180, en.x, en.y);
        } else if (en.type === 'triple_skibidi') {
          en.meleeCd = 2.0;
          en.attackSwing = 1.0;
          const dmg = en.phase >= 3 ? 25 : 20;
          this.damageInfiniteTarget(tgt, dmg, Math.cos(angToTarget) * 240, Math.sin(angToTarget) * 240, en.x, en.y);
          this.sfx.punch();
        } else if (en.type === 'g_t_1') {
          en.meleeCd = 1.2;
          en.attackSwing = 1.0;
          this.damageInfiniteTarget(tgt, 25, Math.cos(angToTarget) * 220, Math.sin(angToTarget) * 220, en.x, en.y);
          this.sfx.punch();
        } else if (en.type === 'g_t_3') {
          en.meleeCd = 1.2;
          en.attackSwing = 1.0;
          this.damageInfiniteTarget(tgt, 35, Math.cos(angToTarget) * 280, Math.sin(angToTarget) * 280, en.x, en.y);
          this.sfx.punch();
        } else if (en.type === 'infected_speakerman') {
          en.meleeCd = 1.0;
          en.attackSwing = 1.0;
          this.damageInfiniteTarget(tgt, 20, Math.cos(angToTarget) * 210, Math.sin(angToTarget) * 210, en.x, en.y);
          this.sfx.punch();
        } else if (en.type === 'skull') {
          en.meleeCd = 0.65;
          en.attackSwing = 1.0;
          this.damageInfiniteTarget(tgt, 14, Math.cos(angToTarget) * 160, Math.sin(angToTarget) * 160, en.x, en.y);
        } else {
          en.meleeCd = 1.25;
          en.attackSwing = 1.0;
          const bDmg = en.type === 'astrojuggernaut' ? 42 : 28;
          this.damageInfiniteTarget(tgt, bDmg, Math.cos(angToTarget) * 260, Math.sin(angToTarget) * 260, en.x, en.y);
          this.sfx.punch();
        }
      }

      // Special / Ranged Attacks
      if (en.type === 'large_rocket' && en.specialCd <= 0 && dist <= 780) {
        en.specialCd = 4.0;
        en.castAnim = 1.0;
        this.sfx.orb();
        const rocketHands = getInfiniteEnemyEmitterOrigins(
          'large_rocket',
          en.x,
          en.y,
          en.radius,
          this.getInfiniteEnemySpriteOpts(en)
        ).hands;
        for (const muzzle of rocketHands) {
          const rAng = Math.atan2(tgt.y - muzzle.y, tgt.x - muzzle.x);
          this.projectiles.push({
            fromPlayer: false,
            x: muzzle.x,
            y: muzzle.y,
            vx: Math.cos(rAng) * 580,
            vy: Math.sin(rAng) * 580,
            radius: 11,
            damage: 15,
            knockback: 140,
            color: '#65a30d',
            coreColor: '#bef264',
            life: 2.3,
            splashRadius: 48,
            kind: 'bolt',
          });
        }
      } else if (en.type === 'triple_skibidi' && en.phase >= 3 && en.specialCd <= 0 && dist <= 650) {
        en.specialCd = 6.0;
        en.ramWindup = 0.55;
        this.telegraphs.push({
          x1: en.x,
          y1: en.y,
          x2: en.x + Math.cos(angToTarget) * 420,
          y2: en.y + Math.sin(angToTarget) * 420,
          color: '#ef4444',
          life: 0.55,
          maxLife: 0.55,
        });
      } else if (en.type === 'g_t_1' && en.specialCd <= 0 && dist <= 780 && en.laserTimer <= 0) {
        en.specialCd = 8.0;
        en.laserWindup = 0.55;
        this.telegraphs.push({
          x1: en.x,
          y1: en.y,
          x2: en.x + Math.cos(angToTarget) * 820,
          y2: en.y + Math.sin(angToTarget) * 820,
          color: '#facc15',
          life: 0.55,
          maxLife: 0.55,
        });
      } else if (en.type === 'g_t_3') {
        if (en.specialCd <= 0 && dist <= 820 && en.laserTimer <= 0) {
          en.specialCd = 10.0;
          en.laserWindup = 0.6;
          this.telegraphs.push({
            x1: en.x,
            y1: en.y,
            x2: en.x + Math.cos(angToTarget) * 860,
            y2: en.y + Math.sin(angToTarget) * 860,
            color: '#fb923c',
            life: 0.6,
            maxLife: 0.6,
          });
        } else if (en.secondaryCd <= 0 && dist <= 680 && en.laserTimer <= 0) {
          en.secondaryCd = 10.0;
          en.ramWindup = 0.55;
          this.telegraphs.push({
            x1: en.x,
            y1: en.y,
            x2: en.x + Math.cos(angToTarget) * 460,
            y2: en.y + Math.sin(angToTarget) * 460,
            color: '#fb923c',
            life: 0.55,
            maxLife: 0.55,
          });
        }
      } else if (en.type === 'infected_speakerman') {
        if (en.secondaryCd <= 0 && dist <= 820) {
          // 4 orbs: 2 per blaster cannon, 15 dmg each, 3.5s cd
          en.secondaryCd = 3.5;
          en.castAnim = 1.0;
          this.sfx.orb();
          const infHands = getInfiniteEnemyEmitterOrigins(
            'infected_speakerman',
            en.x,
            en.y,
            en.radius,
            this.getInfiniteEnemySpriteOpts(en)
          ).hands;
          for (const muzzle of infHands) {
            for (const spread of [-0.08, 0.08] as const) {
              const sAng = Math.atan2(tgt.y - muzzle.y, tgt.x - muzzle.x) + spread;
              this.projectiles.push({
                fromPlayer: false,
                x: muzzle.x + Math.cos(sAng) * 10,
                y: muzzle.y + Math.sin(sAng) * 10,
                vx: Math.cos(sAng) * 690,
                vy: Math.sin(sAng) * 690,
                radius: 13,
                damage: 15,
                knockback: 130,
                color: '#eab308',
                coreColor: '#fef08a',
                life: 2.2,
                splashRadius: 42,
                kind: 'orb',
              });
            }
          }
        } else if (en.specialCd <= 0 && dist <= 850 && en.laserTimer <= 0) {
          // Yellow core laser 5s 30/s dmg, 12s cd
          en.specialCd = 12.0;
          en.laserWindup = 0.55;
          this.telegraphs.push({
            x1: en.x,
            y1: en.y,
            x2: en.x + Math.cos(angToTarget) * 860,
            y2: en.y + Math.sin(angToTarget) * 860,
            color: '#eab308',
            life: 0.55,
            maxLife: 0.55,
          });
        } else if (en.tertiaryCd <= 0 && dist <= 380) {
          // Speaker Scream 2s 65/s dmg, 8s cd
          en.tertiaryCd = 8.0;
          en.screamTimer = 2.0;
          en.screamTick = 0;
          this.sfx.speakerWave();
          this.spawnFloatingText(en.x, en.y - en.radius - 26, '🔊 УЛЬТРАЗВУК!', '#eab308', true);
        }
      } else if (en.type === 'skull' && en.specialCd <= 0 && dist <= 620) {
        en.specialCd = 3.0;
        en.castAnim = 1.0;
        this.sfx.acid();
        const mouth = getInfiniteEnemyEmitterOrigins(
          'skull',
          en.x,
          en.y,
          en.radius,
          this.getInfiniteEnemySpriteOpts(en)
        ).mouth;
        for (const spread of [-0.18, 0, 0.18]) {
          const sAng = angToTarget + spread;
          this.projectiles.push({
            fromPlayer: false,
            x: mouth.x + Math.cos(sAng) * 8,
            y: mouth.y + Math.sin(sAng) * 8,
            vx: Math.cos(sAng) * 540,
            vy: Math.sin(sAng) * 540,
            radius: 12,
            damage: 14,
            knockback: 90,
            color: '#84cc16',
            coreColor: '#ecfccb',
            life: 1.9,
            kind: 'acid',
          });
        }
      } else if ((en.type === 'gman4' || en.type === 'scientist' || en.type === 'astrojuggernaut') && en.specialCd <= 0 && dist <= 820) {
        const em = getInfiniteEnemyEmitterOrigins(
          en.type,
          en.x,
          en.y,
          en.radius,
          this.getInfiniteEnemySpriteOpts(en)
        );
        if (en.type === 'astrojuggernaut') {
          en.specialCd = 4.2;
          en.castAnim = 1.0;
          this.sfx.orb();
          const cAng = Math.atan2(tgt.y - em.cannon.y, tgt.x - em.cannon.x);
          this.projectiles.push({
            fromPlayer: false,
            x: em.cannon.x + Math.cos(cAng) * 12,
            y: em.cannon.y + Math.sin(cAng) * 12,
            vx: Math.cos(cAng) * 650,
            vy: Math.sin(cAng) * 650,
            radius: 22,
            damage: 38,
            knockback: 260,
            color: '#ef4444',
            coreColor: '#ffffff',
            life: 2.3,
            splashRadius: 96,
            kind: 'orb',
          });
          if (en.secondaryCd <= 0) {
            en.secondaryCd = 7.5;
            en.ramWindup = 0.55;
          }
        } else {
          en.specialCd = 3.8;
          en.castAnim = 1.0;
          this.sfx.orb();
          const orbCol = en.type === 'scientist' ? '#a3e635' : '#facc15';
          const origin = en.type === 'scientist' ? em.mouth : em.cannon;
          const baseAng = Math.atan2(tgt.y - origin.y, tgt.x - origin.x);
          for (const spread of [-0.14, 0, 0.14]) {
            const sAng = baseAng + spread;
            this.projectiles.push({
              fromPlayer: false,
              x: origin.x + Math.cos(sAng) * 10,
              y: origin.y + Math.sin(sAng) * 10,
              vx: Math.cos(sAng) * 620,
              vy: Math.sin(sAng) * 620,
              radius: 14,
              damage: 18,
              knockback: 140,
              color: orbCol,
              coreColor: '#ffffff',
              life: 2.2,
              splashRadius: 50,
              kind: 'orb',
            });
          }
        }
      }
    }

    // Check wave completion with short 1.2s breather (or finish sandbox infinite wave)
    if (this.infiniteEnemies.length === 0) {
      if (this.isSandboxInfiniteActive()) {
        this.sandboxEnemyKind = 'none';
        this.clearEnemyHazards();
        this.spawnFloatingText(this.px, this.py - 64, '💀 ЦЕЛИ УНИЧТОЖЕНЫ', '#fbbf24', true);
        this.emitHud();
        return;
      }
      if (this.infiniteWaveTransitionTimer <= 0) {
        const reward =
          this.infiniteWave <= 5 ? 20 :
          this.infiniteWave <= 10 ? 60 :
          this.infiniteWave <= 20 ? 100 :
          this.infiniteWave <= 29 ? 150 :
          this.infiniteWave === 30 ? 500 : 1000;
        this.awardInfiniteCoins(reward);
        if (!this.coopDowned && this.pHp > 0) {
          const healAmt = Math.round(this.pMaxHp * 0.2);
          const prevHp = this.pHp;
          this.pHp = Math.min(this.pMaxHp, this.pHp + healAmt);
          const actualHeal = Math.max(0, Math.round(this.pHp - prevHp));
          if (actualHeal > 0) {
            this.spawnBurst(this.px, this.py, '#22c55e', 14);
            this.spawnFloatingText(this.px, this.py - 54, `💚 +${actualHeal} ХП (20%)`, '#4ade80', true);
          }
        }
        if (this.isCoopMode && this.isCoopHost && this.coopPeers.size > 0) {
          this.onCoopEvent?.({ kind: 'coop_wave_heal', ratio: 0.2, wave: this.infiniteWave });
        }
        this.sfx.victory();
        this.spawnFloatingText(
          this.px,
          this.py - 84,
          `🏆 ВОЛНА ${this.infiniteWave} ПРОЙДЕНА! +${reward} 🪙`,
          '#facc15',
          true
        );
        this.emitHud();
        this.infiniteWaveTransitionTimer = 1.2;
      } else {
        this.infiniteWaveTransitionTimer -= dt;
        if (this.infiniteWaveTransitionTimer <= 0) {
          this.infiniteWaveTransitionTimer = 0;
          this.infiniteWave++;
          const waveToSpawn = this.infiniteWave > 31 ? 31 : this.infiniteWave;
          this.spawnInfiniteWave(waveToSpawn);
          this.emitHud();
        }
      }
    }
  }

  private applyDoomRedScreenDamage(amount: number) {
    if (!this.running || amount <= 0) return;
    if (this.charId === 'jeffrey' && this.pJeffreyVoidTimer > 0) {
      if (this.pScreenImmunityTextCd <= 0) {
        this.pScreenImmunityTextCd = 1.2;
        this.spawnFloatingText(this.px, this.py - this.pRadius * this.pScaleMultiplier - 18, '🌑 БЕССМЕРТИЕ (VOID)', '#c084fc', true);
      }
      return;
    }
    if (this.charId === 'gt5') {
      if (this.pScreenImmunityTextCd <= 0) {
        this.pScreenImmunityTextCd = 1.2;
        this.spawnFloatingText(this.px, this.py - this.pRadius * this.pScaleMultiplier - 18, '🛡️ ИММУНИТЕТ К ЭКРАНАМ', '#facc15', true);
      }
      return;
    }
    if (this.isCoopMode && this.coopActiveAiTargetId && this.coopActiveAiTargetId !== this.coopMyId) {
      return; // Each alive client applies local red-screen tick independently
    }
    if (this.isCoopMode && this.coopDowned) return;
    const scaled = this.isCoopMode ? amount * this.coopBossDamageMult : amount;
    let remaining = scaled;
    if (this.pShield > 0) {
      const absorbed = Math.min(this.pShield, remaining);
      this.pShield -= absorbed;
      remaining -= absorbed;
    }
    const hpBefore = this.pHp;
    if (remaining > 0) {
      this.pHp = Math.max(0, this.pHp - remaining);
    }
    this.pHitFlash = Math.max(this.pHitFlash, 0.08);
    this.screenShake = Math.max(this.screenShake, 2.2);
    if (Math.random() < 0.36) {
      this.spawnFloatingText(
        this.px + (Math.random() - 0.5) * 44,
        this.py - this.pRadius - 8 - Math.random() * 16,
        `-${Math.round(scaled)}`,
        '#ef4444'
      );
    }
    if (Math.random() < 0.45) {
      this.addParticle({
        x: this.px + (Math.random() - 0.5) * this.pRadius * 1.4,
        y: this.py + (Math.random() - 0.5) * this.pRadius * 1.4,
        vx: (Math.random() - 0.5) * 45,
        vy: -28 - Math.random() * 40,
        size: 3.5 + Math.random() * 3,
        color: Math.random() > 0.35 ? '#ef4444' : '#fca5a5',
        life: 0.22,
        maxLife: 0.22,
      });
    }
    if (this.pHp <= 0) {
      this.sfx.stopTvScreen(0.14);
      if (this.isCoopMode) {
        this.handleLocalCoopDowned();
      } else {
        this.finishBattle('DEFEAT');
      }
    } else {
      this.handleJeffreyDamageTaken(hpBefore - this.pHp);
    }
  }

  private damagePlayerGuaranteed(amount: number, kbx: number, kby: number, srcX: number, srcY: number, color = '#f97316') {
    if (!this.running) return;
    if (this.isCoopMode && this.coopActiveAiTargetId && this.coopActiveAiTargetId !== this.coopMyId) {
      this.onCoopEvent?.({
        kind: 'coop_boss_hit',
        targetId: this.coopActiveAiTargetId,
        amount,
        kbx,
        kby,
        srcX,
        srcY,
        color,
        guaranteed: true,
      });
      return;
    }
    if (this.isCoopMode && this.coopDowned) return;
    if (this.charId === 'jeffrey' && this.pJeffreyVoidTimer > 0) {
      if (this.pScreenImmunityTextCd <= 0) {
        this.pScreenImmunityTextCd = 0.8;
        this.spawnFloatingText(this.px, this.py - this.pRadius * this.pScaleMultiplier - 18, '🌑 БЕССМЕРТИЕ (VOID)', '#c084fc', true);
      }
      return;
    }
    const scaledAmount = this.isCoopMode ? amount * this.coopBossDamageMult : amount;
    let remaining =
      this.charId === 'titan' && this.pTitanBattleMode ? scaledAmount * 0.65 : scaledAmount;
    if (this.pShield > 0) {
      const absorbed = Math.min(this.pShield, remaining);
      this.pShield -= absorbed;
      remaining -= absorbed;
      this.spawnFloatingText(
        this.px,
        this.py - this.pRadius - 22,
        `-${Math.round(absorbed)} ЩИТ`,
        '#38bdf8'
      );
    }
    const hpBefore = this.pHp;
    if (remaining > 0) {
      this.pHp = Math.max(0, this.pHp - remaining);
      this.spawnFloatingText(
        this.px + (Math.random() - 0.5) * 24,
        this.py - this.pRadius - 12,
        `-${Math.round(remaining)}`,
        color,
        true
      );
    }
    this.pvx += kbx;
    this.pvy += kby;
    this.pHitFlash = 0.2;
    this.screenShake = Math.min(20, this.screenShake + 14);
    this.sfx.hammerHit();
    this.sfx.explosion(0.3);
    this.spawnBurst(this.px, this.py, color, 20);
    this.shockwaves.push({
      x: (this.px + srcX) * 0.5,
      y: (this.py + srcY) * 0.5,
      radius: 18,
      maxRadius: 130,
      color,
      life: 0.32,
      maxLife: 0.32,
    });
    if (this.pHp <= 0) {
      if (this.isCoopMode) {
        this.handleLocalCoopDowned();
      } else {
        this.finishBattle('DEFEAT');
      }
    } else {
      this.handleJeffreyDamageTaken(hpBefore - this.pHp);
    }
  }

  private getSandboxSpawnPoint(radius: number, desiredDist: number = 300): { x: number; y: number } {
    const pad = radius + 36;
    const facing = Number.isFinite(this.pAngle) ? this.pAngle : 0;
    const candidates = [facing, 0, Math.PI, Math.PI * 0.5, -Math.PI * 0.5];
    let bestX = Math.max(pad, Math.min(ARENA_W - pad, this.px + Math.cos(facing) * desiredDist));
    let bestY = Math.max(pad, Math.min(ARENA_H - pad, this.py + Math.sin(facing) * desiredDist));
    let bestDist = Math.hypot(bestX - this.px, bestY - this.py);
    for (const ang of candidates) {
      const cx = Math.max(pad, Math.min(ARENA_W - pad, this.px + Math.cos(ang) * desiredDist));
      const cy = Math.max(pad, Math.min(ARENA_H - pad, this.py + Math.sin(ang) * desiredDist));
      const d = Math.hypot(cx - this.px, cy - this.py);
      if (d > bestDist + 20) {
        bestDist = d;
        bestX = cx;
        bestY = cy;
      }
    }
    return { x: bestX, y: bestY };
  }

  private clearEnemyHazards() {
    this.projectiles = this.projectiles.filter((p) => p.fromPlayer);
    this.beams = this.beams.filter((b) => b.fromPlayer);
    this.telegraphs = [];
    this.acidPools = [];
    this.allyActive = false;
    this.allyEnemyId = 'detainer';
    this.allyHp = 0;
    this.allyDuchessMeleeCd = 0.9;
    this.allyDuchessLaserCd = 3.2;
    this.allyDuchessLaserTimer = 0;
    this.allyDuchessRingCd = 6.0;
    this.allyDuchessRingState = 'idle';
    this.allyDuchessRingTimer = 0;
    this.allyDuchessRingSpin = 0;
    this.allyDuchessRingLaserBurstTimer = 0;
    this.allyHeldOrbs = [];
    this.eHeldOrbs = [];
    this.eClockFreezeTimer = 0;
    this.allyClockFreezeTimer = 0;
    this.eCharmedTimer = 0;
    this.allyCharmedTimer = 0;
    this.eShieldHp = 0;
    this.pSpeakerKnifeTimer = 0;
    this.pSpeakerKnifeTargetKey = null;
    this.pInjuredSpeakerEyeKnifeMain = false;
    this.pInjuredSpeakerEyeKnifeAlly = false;
    this.pInjuredSpeakerStabLeapTimer = 0;
    this.pInjuredSpeakerStabTargetKey = null;
    this.pInjuredSpeakerThrownKnives = [];
    this.pTvmanFireMainTimer = 0;
    this.pTvmanFireAllyTimer = 0;
    this.pTvmanScreenFreezeMainTimer = 0;
    this.pTvmanScreenFreezeAllyTimer = 0;
    this.pTvmanScreenSlowMainTimer = 0;
    this.pTvmanScreenSlowAllyTimer = 0;
    this.pExecSlowMainTimer = 0;
    this.pExecSlowAllyTimer = 0;
    this.pSpeakerSoundBlastEnemySlowMain = 0;
    this.pSpeakerSoundBlastEnemySlowAlly = 0;
    this.pInjuredTitanSlowMain = 0;
    this.pInjuredTitanSlowAlly = 0;
    this.pInjuredTitanYouAreMineTimer = 0;
    this.pInjuredTitanYouAreMineTargetKey = null;
    this.pInjuredTitanYouAreMineSlammed = false;
    this.pInjuredTitanYouAreMineLaserTick = 0;
    this.pInjuredTitanYouAreMineLaserSfx = 0;
    this.pInjuredTitanYouAreMineCrackTimer = 0;
    this.eGeneralStunTimer = 0;
    this.allyGeneralStunTimer = 0;
    this.eDetainerCutsceneTimer = 0;
    this.eDetainerArmless = false;
    this.eDetainerRedEyeLaserCd = 2.0;
    this.eDetainerRedEyeLaserTimer = 0;
    this.eDetainerRedEyeLaserTick = 0;
    this.eDetainerSelfPunchTick = 0;
    this.eDuchessPhase = 'phase1';
    this.eDuchessCutsceneTimer = 0;
    this.eDuchessCutsceneBlastDone = false;
    this.eDuchessCutsceneLaserTimer = 0;
    this.eDuchessFallProgress = 0;
    this.eDuchessPunchAnim = 0;
    this.eDuchessLaserTimer = 0;
    this.eDuchessRingState = 'idle';
    this.eDuchessRingTimer = 0;
    this.eDuchessRingLaserBurstTimer = 0;
    this.eDuchessDashTimer = 0;
    this.pJeffreyGlitchTimer = 0;
    this.pJeffreySubtitles = '';
    this.pJeffreySubtitlesTimer = 0;
    this.pAstroRedScreenTimer = 0;
    this.pAstroExecSubtitles = '';
    this.pAstroExecSubtitlesTimer = 0;
    this.pJeffreyGlitchTimer = 0;
    this.pJeffreySubtitles = '';
    this.pJeffreySubtitlesTimer = 0;
    this.pAstroRedScreenTimer = 0;
    this.pAstroExecSubtitles = '';
    this.pAstroExecSubtitlesTimer = 0;
    this.resetDoomState(false);
    this.sfx.stopTvScreen(0.12);
  }

  public startSandbox(charId: CharacterId) {
    this.startBattle(charId, 'gman4');
    this.isSandboxMode = true;
    this.sandboxEnemyKind = 'none';
    this.sandboxTimeStopped = false;
    this.px = ARENA_W / 2;
    this.py = ARENA_H / 2;
    this.pAngle = 0;
    this.camX = this.px;
    this.camY = this.py;
    this.eHp = 0;
    this.eMaxHp = 0;
    this.allyActive = false;
    this.allyHp = 0;
    this.clearEnemyHazards();
    this.spawnFloatingText(this.px, this.py - 72, '🧪 SANDBOX — НАЖМИТЕ CMD ДЛЯ КОМАНД', '#2dd4bf', true);
    this.emitHud();
  }

  public sandboxSetCharacter(charId: CharacterId) {
    if (!this.isSandboxMode) return;
    const hero = CHARACTERS[charId];
    if (!hero) return;
    this.charId = charId;
    const effMaxHp = getEffectiveHeroMaxHp(charId, hero.maxHp, this.charMastery);
    const effMaxShield = getEffectiveHeroMaxShield(charId, hero.maxShield, this.charMastery);
    this.pHp = effMaxHp;
    this.pMaxHp = effMaxHp;
    this.pShield = effMaxShield;
    this.pMaxShield = effMaxShield;
    this.pRadius = hero.radius;
    this.pHitFlash = 0;
    this.pSwing = 0;
    this.pAttackKind = 'none';
    this.pCastAnim = 0;
    this.pDashTimer = 0;
    this.pFlameTimer = 0;
    this.pScaleMultiplier = getEffectiveHeroScale(charId, this.charMastery);
    this.pStompTimer = 0;
    this.pStompExecuted = false;
    this.pCoreLaserSlowTimer = 0;
    this.pSoundScreenTimer = 0;
    this.pRtxTimer = 0;
    this.pTitanBattleMode = false;
    this.pTitanRushTimer = 0;
    this.pTitanHammerSpinTimer = 0;
    this.pTitanHammerThrownTimer = 0;
    this.pTitanModeSwitchTimer = 0;
    this.pBruteAssistUsed = false;
    this.pBruteCutsceneActive = false;
    this.pExecScytheBroken = false;
    this.pExecScytheFlightState = 'held';
    this.pExecScytheSpinTimer = 0;
    this.pExecScytheLaserWindup = 0;
    this.pExecScytheLaserTimer = 0;
    this.pExecAstroSpeedTimer = 0;
    this.pExecEnergyBlockActive = false;
    this.pTvmanSwordLost = false;
    this.pTvmanScreenMode = 'red';
    this.pTvmanSpinTimer = 0;
    this.pTvmanScreenTimer = 0;
    this.pTvmanCoreLaserTimer = 0;
    this.pTvmanSlamTimer = 0;
    this.pTvmanPortalTimer = 0;
    this.pTvmanAbsorbTimer = 0;
    this.pInjuredAbsorbActive = false;
    this.pInjuredAbsorbTime = 0;
    this.pInjuredHeldOrb = null;
    this.pInjuredTitanDualLaserActive = false;
    this.pInjuredTitanDualLaserSfxTimer = 0;
    this.pInjuredTitanYouAreMineTimer = 0;
    this.pInjuredTitanYouAreMineTargetKey = null;
    this.pInjuredTitanYouAreMineSlammed = false;
    this.pInjuredTitanYouAreMineLaserTick = 0;
    this.pInjuredTitanYouAreMineLaserSfx = 0;
    this.pInjuredTitanYouAreMineCrackTimer = 0;
    this.pInjuredTitanSlowMain = 0;
    this.pInjuredTitanSlowAlly = 0;
    this.pSpeakerCoreLaserActive = false;
    this.pSpeakerJetpackTimer = 0;
    this.pSpeakerSpinTimer = 0;
    this.pSpeakerSoundBlastTimer = 0;
    this.pSpeakerKnifeTimer = 0;
    this.pSpeakerKnifeTargetKey = null;
    this.pMafiaAcidSprayActive = false;
    this.pMafiaAcidSprayTick = 0;
    this.pMafiaAcidSpraySfxTimer = 0;
    this.pMafiaLasersActive = false;
    this.pMafiaLasersSfxTimer = 0;
    this.pMafiaSpinTimer = 0;
    this.pMafiaSpinTick = 0;
    this.pMafiaSpamPairsLeft = 0;
    this.pMafiaSpamTimer = 0;
    this.pInjuredSpeakerEyeKnifeMain = false;
    this.pInjuredSpeakerEyeKnifeAlly = false;
    this.pInjuredSpeakerStabLeapTimer = 0;
    this.pInjuredSpeakerStabTargetKey = null;
    this.pInjuredSpeakerCoreActive = false;
    this.pInjuredSpeakerCoreTimer = 0;
    this.pInjuredSpeakerSoundBlastTimer = 0;
    this.pInjuredSpeakerSoundBlastTriggered = false;
    this.pInjuredSpeakerBlasterBurstLeft = 0;
    this.pInjuredSpeakerSpinTimer = 0;
    this.pInjuredSpeakerRushTimer = 0;
    this.pInjuredSpeakerRushOrbsLeft = 0;
    this.pInjuredSpeakerThrownKnives = [];
    this.pClockTimeStopTimer = 0;
    this.pClockSelfHealTimer = 0;
    this.clockShurikens = [];
    this.pUscReflectActive = false;
    this.pUscLaserActive = false;
    this.pUscLaserTimer = 0;
    this.pUscLaserSfxTimer = 0;
    this.pUscSoundBlastTimer = 0;
    this.pUscSoundBlastTriggered = false;
    this.pUscSoundBlastTick = 0;
    this.pUscGrabTimer = 0;
    this.pUscGrabTargetKey = null;
    this.pUscGrabTeleported = false;
    this.pUscGrabBlasted = false;
    this.pUscPushTimer = 0;
    this.pUscPushTargetKey = null;
    this.pUscPushVx = 0;
    this.pUscPushVy = 0;
    this.mafiaSummons = [];
    this.activeBossSummonTarget = null;
    this.activeBossArmDroneTarget = null;
    this.pGt5BattleMode = false;
    this.gt5NormalCooldowns = GT5_NORMAL_SKILLS.map(() => 0);
    this.gt5BattleCooldowns = GT5_BATTLE_SKILLS.map(() => 0);
    this.pGt5HeadBlasterBurstLeft = 0;
    this.pGt5HeadBlasterBurstTick = 0;
    this.pGt5LaserActive = false;
    this.pGt5LaserMode = null;
    this.pGt5LaserTimer = 0;
    this.pGt5LaserSfxTimer = 0;
    this.pGt5InvisibleTimer = 0;
    this.pGt5ArmsDetached = false;
    this.pGt5ArmTimer = 0;
    this.gt5ArmDrones = [];
    this.pGt5ShieldRushTimer = 0;
    this.pGt5ShieldRushHitKeys.clear();
    this.pGt5SlamTimer = 0;
    this.pGt5SlamTargetKey = null;
    this.pGt5SlamHit1 = false;
    this.pGt5SlamHit2 = false;
    this.pGt5MissMeTimer = 0;
    this.pGt5MissMeTargetKey = null;
    this.pGt5MissMeStage = 0;
    this.pGt5MissMeBannerTimer = 0;
    this.pGt5MissMeShoulderLaserTimer = 0;
    this.pGt5MissMeArmLaserTimer = 0;
    this.pDrillPunchTimer = 0;
    this.pDrillPunchTick = 0;
    this.pDrillPunchTicksLeft = 0;
    this.pDrillCoreBeamTimer = 0;
    this.pDrillBurrowTimer = 0;
    this.pDrillBurrowTick = 0;
    this.drillFissures = [];
    this.pWmTvSlamTimer = 0;
    this.pWmTvSlamTriggered = false;
    this.pWmTvSlamAngle = 0;
    this.pWmTvBlasterAnim = 0;
    this.pWmTvCoreBeamTimer = 0;
    this.pWmTvCoreBeamSfx = 0;
    this.pWmTvRedScreenTimer = 0;
    this.pWmTvRedScreenTick = 0;
    this.pWmTvClawsOut = false;
    this.pJeffreyDmgTakenAccum = 0;
    this.pJeffreyGlitchTimer = 0;
    this.pJeffreyStompTimer = 0;
    this.pJeffreyStompHit = false;
    this.pJeffreyClawLasersTimer = 0;
    this.pJeffreyClawLasersSfx = 0;
    this.pJeffreyClawExplosionSfx = 0;
    this.pJeffreyInterfTimer = 0;
    this.pJeffreyInterfFlickerDone = false;
    this.pJeffreyInterfStrikeDone = false;
    this.pJeffreyVoidTimer = 0;
    this.pJeffreySubtitles = '';
    this.pJeffreySubtitlesTimer = 0;
    this.pAstroBlasterAnim = 0;
    this.pAstroAirShotTimer = 0;
    this.pAstroAirShotFired = false;
    this.pAstroSoundBlastTimer = 0;
    this.pAstroSoundBlastTriggered = false;
    this.pAstroSoundBlastTick = 0;
    this.pAstroSoundBlastAngle = 0;
    this.pAstroSpeakersDetached = false;
    this.astroSpeakerDrones = [];
    this.pAstroCoreBeamTimer = 0;
    this.pAstroCoreBeamSfx = 0;
    this.pAstroSpearMissingTimer = 0;
    this.pAstroDropKickTimer = 0;
    this.pAstroDropKickAngle = 0;
    this.pAstroDropKickHitDone = false;
    this.astroExecAllies = [];
    this.pAstroExecSubtitles = '';
    this.pAstroExecSubtitlesTimer = 0;
    this.pAstroReflectActive = false;
    this.pAstroReflectTimer = 0;
    this.pAstroRedScreenTimer = 0;
    this.activeBossAstroDroneTarget = null;
    this.activeBossAstroExecTarget = null;
    for (const p of this.projectiles) {
      if (p.uscFrozen || p.astroFrozen) {
        const ang = Math.atan2(p.vy, p.vx) || 0;
        const spd = p.uscOrigSpeed ?? 520;
        p.vx = Math.cos(ang) * spd;
        p.vy = Math.sin(ang) * spd;
        p.uscFrozen = false;
        p.astroFrozen = false;
      }
    }
    this.beams = this.beams.filter((b) => !b.fromPlayer);
    this.cooldowns = hero.skills.map(() => 0);
    this.titanNormalCooldowns = TITAN_NORMAL_SKILLS.map(() => 0);
    this.titanBattleCooldowns = TITAN_BATTLE_SKILLS.map(() => 0);

    if (charId === 'clockman') {
      this.sfx.clockmanSfx();
    } else {
      this.sfx.shield();
    }
    this.shockwaves.push({
      x: this.px,
      y: this.py,
      radius: 18,
      maxRadius: 140,
      color: hero.accentHex,
      life: 0.35,
      maxLife: 0.35,
    });
    this.spawnBurst(this.px, this.py, hero.accentHex, 16);
    this.spawnFloatingText(this.px, this.py - 68, `🔄 ${hero.name}`, hero.accentHex, true);
    this.emitHud();
  }

  private isSandboxInfiniteActive(): boolean {
    return this.isSandboxMode && this.sandboxEnemyKind === 'infinite_enemy';
  }

  public sandboxSpawnInfiniteEnemy(enemyType: InfiniteEnemyRenderType) {
    if (!this.isSandboxMode) return;
    const spec = this.getInfiniteEnemySpec(enemyType);
    if (this.sandboxEnemyKind !== 'infinite_enemy') {
      this.clearEnemyHazards();
      this.infiniteEnemies = [];
      this.eHp = 0;
      this.eMaxHp = 0;
    }
    this.sandboxEnemyKind = 'infinite_enemy';
    const basePos = this.getSandboxSpawnPoint(spec.radius, 320);
    const jx = this.infiniteEnemies.length > 0 ? (Math.random() - 0.5) * 180 : 0;
    const jy = this.infiniteEnemies.length > 0 ? (Math.random() - 0.5) * 180 : 0;
    const sx = Math.max(spec.radius + 40, Math.min(ARENA_W - spec.radius - 40, basePos.x + jx));
    const sy = Math.max(spec.radius + 40, Math.min(ARENA_H - spec.radius - 40, basePos.y + jy));
    const en = this.createInfiniteEnemyState(
      enemyType,
      spec.name,
      spec.hp,
      spec.radius,
      spec.speed,
      spec.accentHex,
      spec.coinReward,
      sx,
      sy
    );
    this.infiniteEnemies.push(en);
    this.sfx.dash();
    this.shockwaves.push({
      x: sx,
      y: sy,
      radius: 18,
      maxRadius: 145,
      color: spec.accentHex,
      life: 0.36,
      maxLife: 0.36,
    });
    this.spawnBurst(sx, sy, spec.accentHex, 16);
    this.spawnFloatingText(sx, sy - spec.radius - 24, `⚡ ${spec.name} (${spec.hp} HP)`, spec.accentHex, true);
    this.emitHud();
  }

  public sandboxSpawnBoss(enemyId: EnemyId) {
    if (!this.isSandboxMode) return;
    const boss = ENEMIES[enemyId];
    if (!boss) return;
    this.clearEnemyHazards();
    this.infiniteEnemies = [];
    this.enemyId = enemyId;
    this.sandboxEnemyKind = 'boss';
    const pos = this.getSandboxSpawnPoint(boss.radius, 340);
    this.ex = pos.x;
    this.ey = pos.y;
    this.evx = 0;
    this.evy = 0;
    this.eAngle = Math.atan2(this.py - this.ey, this.px - this.ex);
    this.eHp = boss.maxHp;
    this.eMaxHp = boss.maxHp;
    this.eRadius = boss.radius;
    this.eHitFlash = 0;
    this.eCastAnim = 0;
    this.eTeleportAlpha = 1;
    this.eLaserCd = 1.6;
    this.eVolleyCd = 1.1;
    this.eDashCd = 3.2;
    this.eDashTimer = 0;
    this.eChargeWindup = 0;
    this.eTeleportCd = 4.8;
    this.eSpeakerCd = 2.6;
    this.eSawCd = 0.4;
    this.eAcidCd = 1.4;
    this.eVomitWindup = 0;
    this.eVomitSprayTimer = 0;
    this.eVomitCd = 2.6;
    this.eRamAngle = this.eAngle;
    this.eRamSpeed = 430;
    this.eDetainerPunchCd = 0.6;
    this.eDetainerPunchAnim = 0;
    this.eDetainerLaserCd = 3.5;
    this.eDetainerLaserWindup = 0;
    this.eDetainerLaserTimer = 0;
    this.eDetainerLaserTick = 0;
    this.eDetainerLaserAngle = this.eAngle;
    this.eDetainerTrailTimer = 0;
    this.eOrbHoldTimer = 0;
    this.eDetainerCutsceneTimer = 0;
    this.eDetainerArmless = false;
    this.eDetainerRedEyeLaserCd = 2.0;
    this.eDetainerRedEyeLaserTimer = 0;
    this.eDetainerRedEyeLaserTick = 0;
    this.eDetainerRedEyeLaserAngle = this.eAngle;
    this.eDetainerSelfPunchTick = 0;
    this.eGeneralStunTimer = 0;
    this.allyGeneralStunTimer = 0;
    this.eJuggPunchCd = 0.8;
    this.eJuggRamCd = 2.5;
    this.eJuggRamWindup = 0;
    this.eJuggRamTimer = 0;
    this.eJuggMegaShotCd = 6.0;
    this.eJuggLaserCd = 4.0;
    this.eJuggLaserTimer = 0;
    this.eJuggShieldCd = 5.0;
    this.eShieldHp = 0;
    this.eJuggSpinCd = 3.5;
    this.eJuggSpinTimer = 0;
    this.eJuggSpinTick = 0;
    this.eJuggPunchAnim = 0;
    this.eJuggMegaShotAnim = 0;
    this.eJuggEyeLaserAngle = this.eAngle;
    this.eJuggMegaDashCd = 7.5;
    this.eJuggMegaDashWindup = 0;
    this.eJuggMegaDashActive = false;
    this.eJuggMegaDashTimer = 0;
    this.eJuggStunTimer = 0;
    this.eAstroPhase = 'phase1';
    this.eAstroCutsceneTimer = 0;
    this.eAstroFallProgress = 0;
    this.eAstroPunchCd = 1.2;
    this.eAstroPunchAnim = 0;
    this.eAstroBlasterCd = 2.6;
    this.eAstroBlasterAnim = 0;
    this.eAstroDashCd = 2.4;
    this.eAstroLaserCd = 4.2;
    this.eAstroLaserTimer = 0;
    this.eAstroComboCd = 6.5;
    this.eAstroComboWindup = 0;
    this.eAstroComboDashTimer = 0;
    this.eAstroComboAngle = this.eAngle;
    this.eAstroRedLaserCd = 3.2;
    this.eAstroRedLaserWindup = 0;
    this.eAstroTrailTimer = 0;
    this.eInfectedPhase = 'phase1';
    this.eInfectedCutsceneTimer = 0;
    this.eInfectedFlyAngle = -Math.PI / 4;
    this.eInfectedGt3Spawned = false;
    this.eInfectedPunchAnim = 0;
    this.eInfectedMeleeCd = 0.8;
    this.eInfectedBlasterCd = 3.2;
    this.eInfectedLaserCd = 9.0;
    this.eInfectedLaserWindup = 0;
    this.eInfectedLaserTimer = 0;
    this.eInfectedScreamCd = 7.0;
    this.eInfectedScreamTimer = 0;
    this.eInfectedScreamTick = 0;
    this.eInfectedRamCd = 8.0;
    this.eInfectedRamWindup = 0;
    this.eInfectedRamTimer = 0;
    this.eInfectedRamAngle = this.eAngle;
    this.eInfectedRamHitDone = false;
    this.eInfectedTrailTimer = 0;
    this.eDuchessPhase = 'phase1';
    this.eDuchessCutsceneTimer = 0;
    this.eDuchessCutsceneBlastDone = false;
    this.eDuchessCutsceneLaserTimer = 0;
    this.eDuchessFallProgress = 0;
    this.eDuchessMeleeCd = 0.8;
    this.eDuchessPunchAnim = 0;
    this.eDuchessLaserCd = 3.2;
    this.eDuchessLaserTimer = 0;
    this.eDuchessLaserTick = 0;
    this.eDuchessLaserAngle = this.eAngle;
    this.eDuchessRingCd = 5.5;
    this.eDuchessRingState = 'idle';
    this.eDuchessRingTimer = 0;
    this.eDuchessRingSpin = 0;
    this.eDuchessRingAngle = this.eAngle;
    this.eDuchessRingLaserBurstTimer = 0;
    this.eDuchessDashCd = 3.2;
    this.eDuchessDashTimer = 0;
    this.eDuchessDashVx = 0;
    this.eDuchessDashVy = 0;
    this.eDuchessShieldCd = 5.0;
    this.eDuchessTrailTimer = 0;
    this.resetDoomState(enemyId === 'watchman');

    this.sfx.dash();
    this.shockwaves.push({
      x: this.ex,
      y: this.ey,
      radius: 20,
      maxRadius: 170,
      color: boss.accentHex,
      life: 0.4,
      maxLife: 0.4,
    });
    this.spawnBurst(this.ex, this.ey, boss.accentHex, 18);
    this.spawnFloatingText(this.ex, this.ey - this.eRadius - 24, `⚡ ${boss.name}`, boss.accentHex, true);
    this.emitHud();
  }

  public sandboxSpawnDummy() {
    if (!this.isSandboxMode) return;
    this.clearEnemyHazards();
    this.infiniteEnemies = [];
    this.enemyId = 'gman4';
    this.sandboxEnemyKind = 'dummy';
    const radius = 46;
    const pos = this.getSandboxSpawnPoint(radius, 270);
    this.ex = pos.x;
    this.ey = pos.y;
    this.evx = 0;
    this.evy = 0;
    this.eAngle = Math.PI;
    this.eHp = 1000;
    this.eMaxHp = 1000;
    this.eRadius = radius;
    this.eHitFlash = 0;
    this.eTeleportAlpha = 1;

    this.sfx.shield();
    this.shockwaves.push({
      x: this.ex,
      y: this.ey,
      radius: 16,
      maxRadius: 130,
      color: '#cbd5e1',
      life: 0.35,
      maxLife: 0.35,
    });
    this.spawnBurst(this.ex, this.ey, '#cbd5e1', 12);
    this.spawnFloatingText(this.ex, this.ey - radius - 26, '🎯 DUMMY (1000 HP)', '#e2e8f0', true);
    this.emitHud();
  }

  public sandboxSpawnHeroDummy(charId: CharacterId) {
    if (!this.isSandboxMode) return;
    const hero = CHARACTERS[charId];
    if (!hero) return;
    this.clearEnemyHazards();
    this.infiniteEnemies = [];
    this.enemyId = 'gman4';
    this.sandboxEnemyKind = 'hero_dummy';
    this.sandboxDummyCharId = charId;
    const pos = this.getSandboxSpawnPoint(hero.radius, 280);
    this.ex = pos.x;
    this.ey = pos.y;
    this.evx = 0;
    this.evy = 0;
    this.eAngle = Math.PI;
    this.eHp = hero.maxHp;
    this.eMaxHp = hero.maxHp;
    this.eRadius = hero.radius;
    this.eHitFlash = 0;
    this.eTeleportAlpha = 1;

    this.sfx.shield();
    this.shockwaves.push({
      x: this.ex,
      y: this.ey,
      radius: 18,
      maxRadius: 140,
      color: hero.accentHex,
      life: 0.35,
      maxLife: 0.35,
    });
    this.spawnBurst(this.ex, this.ey, hero.accentHex, 14);
    this.spawnFloatingText(
      this.ex,
      this.ey - hero.radius - 26,
      `🎯 DUMMY: ${hero.name} (${hero.maxHp} HP)`,
      hero.accentHex,
      true
    );
    this.emitHud();
  }

  public sandboxSetTimeStop(stopped: boolean) {
    if (!this.isSandboxMode) return;
    this.sandboxTimeStopped = stopped;
    if (stopped) {
      this.sfx.clockmanTimeStop();
      this.shockwaves.push({
        x: this.px,
        y: this.py,
        radius: 24,
        maxRadius: 680,
        color: '#cbd5e1',
        life: 0.6,
        maxLife: 0.6,
      });
      this.spawnFloatingText(this.px, this.py - 68, '⏳ TIME STOP', '#e2e8f0', true);
    } else {
      this.pClockTimeStopTimer = 0;
      this.sfx.dash();
      this.shockwaves.push({
        x: this.px,
        y: this.py,
        radius: 24,
        maxRadius: 420,
        color: '#38bdf8',
        life: 0.4,
        maxLife: 0.4,
      });
      this.spawnFloatingText(this.px, this.py - 68, '▶ TIME RESTORE', '#38bdf8', true);
    }
    this.emitHud();
  }

  public sandboxClearEnemy() {
    if (!this.isSandboxMode) return;
    this.sandboxEnemyKind = 'none';
    this.eHp = 0;
    this.eMaxHp = 0;
    this.infiniteEnemies = [];
    this.clockShurikens = [];
    this.clearEnemyHazards();
    this.spawnFloatingText(this.px, this.py - 62, '🧹 АРЕНА ОЧИЩЕНА', '#94a3b8', true);
    this.emitHud();
  }

  public sandboxHealPlayer() {
    if (!this.isSandboxMode) return;
    this.pHp = this.pMaxHp;
    this.pShield = this.pMaxShield;
    this.cooldowns = this.cooldowns.map(() => 0);
    this.titanNormalCooldowns = this.titanNormalCooldowns.map(() => 0);
    this.titanBattleCooldowns = this.titanBattleCooldowns.map(() => 0);
    this.gt5NormalCooldowns = this.gt5NormalCooldowns.map(() => 0);
    this.gt5BattleCooldowns = this.gt5BattleCooldowns.map(() => 0);
    this.sfx.shield();
    this.spawnBurst(this.px, this.py, '#4ade80', 14);
    this.spawnFloatingText(this.px, this.py - 62, '💚 HP И КД ВОССТАНОВЛЕНЫ', '#4ade80', true);
    this.emitHud();
  }

  public startPvpBattle(opts: {
    myCharId: CharacterId;
    opponentCharId: CharacterId;
    opponentName: string;
    isHost: boolean;
    onSyncState: (state: any) => void;
    onEvent: (event: any) => void;
  }) {
    this.startBattle(opts.myCharId, 'gman4');
    this.isPvpMode = true;
    this.pvpOpponentCharId = opts.opponentCharId;
    this.pvpOpponentName = opts.opponentName;
    this.isPvpHost = opts.isHost;
    this.onPvpSyncState = opts.onSyncState;
    this.onPvpEvent = opts.onEvent;
    this.pvpSyncTimer = 0;
    this.oppLastDealtHitTime = 0;
    this.pvpMatchStartedAt = performance.now();

    const PVP_HP_MULT = 6;
    const myHero = CHARACTERS[opts.myCharId];
    const oppHero = CHARACTERS[opts.opponentCharId];
    this.px = opts.isHost ? ARENA_W / 2 - 280 : ARENA_W / 2 + 280;
    this.py = ARENA_H / 2;
    this.pAngle = opts.isHost ? 0 : Math.PI;
    const myEffMaxHp = getEffectiveHeroMaxHp(opts.myCharId, myHero.maxHp, this.charMastery);
    const myEffMaxShield = getEffectiveHeroMaxShield(opts.myCharId, myHero.maxShield, this.charMastery);
    this.pHp = myEffMaxHp * PVP_HP_MULT;
    this.pMaxHp = myEffMaxHp * PVP_HP_MULT;
    this.pShield = myEffMaxShield * PVP_HP_MULT;
    this.pMaxShield = myEffMaxShield * PVP_HP_MULT;

    this.ex = opts.isHost ? ARENA_W / 2 + 280 : ARENA_W / 2 - 280;
    this.ey = ARENA_H / 2;
    this.oppTargetX = this.ex;
    this.oppTargetY = this.ey;
    this.eAngle = opts.isHost ? Math.PI : 0;
    this.oppTargetAngle = this.eAngle;

    this.eHp = oppHero.maxHp * PVP_HP_MULT;
    this.eMaxHp = oppHero.maxHp * PVP_HP_MULT;
    this.oppShield = oppHero.maxShield * PVP_HP_MULT;
    this.oppMaxShield = oppHero.maxShield * PVP_HP_MULT;
    this.eRadius = oppHero.radius;
    this.oppSwing = 0;
    this.oppAttackKind = 'none';
    this.oppCastAnim = 0;
    this.oppWalkPhase = 0;
    this.oppIsMoving = false;
    this.oppIsDashing = false;
    this.oppIsFlaming = false;
    this.oppSoundScreenActive = false;
    this.oppRtxActive = false;
    this.oppScaleMultiplier = getEffectiveHeroScale(opts.opponentCharId);
    this.oppStompProgress = 0;
    this.oppCoreLaserActive = false;
    this.oppTitanBattleMode = false;
    this.oppTitanRushActive = false;
    this.oppTitanHammerSpinTimer = 0;
    this.oppTitanHammerThrown = false;
    this.oppExecScytheThrown = false;
    this.oppExecScytheBroken = false;
    this.oppExecAstroSpeedActive = false;
    this.oppExecEnergyBlockActive = false;
    this.oppTvmanScreenMode = opts.opponentCharId === 'tvman' ? 'red' : undefined;
    this.oppTvmanSwordLost = false;
    this.oppTvmanScreenActive = false;
    this.oppTvmanCoreLaserActive = false;
    this.oppTvmanSpinActive = false;
    this.oppTvmanClawAbsorb = 0;
    this.oppSpeakerCoreLaserActive = false;
    this.oppSpeakerJetpackActive = false;
    this.oppSpeakerSpinActive = false;
    this.oppSpeakerSoundBlastProgress = 0;
    this.oppSpeakerKnifeMissing = false;
    this.oppInjuredAbsorbActive = false;
    this.oppInjuredHeldOrb = null;
    this.oppMafiaAcidSprayActive = false;
    this.oppMafiaLasersActive = false;
    this.oppMafiaSpinActive = false;
    this.oppUscReflectActive = false;
    this.oppUscLaserActive = false;
    this.oppUscGrabActive = false;
    this.oppGt5BattleMode = false;
    this.oppGt5Invisible = false;
    this.oppGt5HideLeftArm = false;
    this.oppGt5HideRightArm = false;
    this.oppGt5LaserActive = false;
    this.oppGt5ShieldRushActive = false;
    this.oppGt5SlamPhase = 0;
    this.oppDrillBurrowed = false;
    this.oppWmTvSlamProgress = 0;
    this.oppWmTvBlasterAnim = 0;
    this.oppWmTvCoreBeamActive = false;
    this.oppWmTvRedScreenActive = false;
    this.oppWmTvClawsOut = false;

    this.camX = (this.px + this.ex) / 2;
    this.camY = (this.py + this.ey) / 2;
    this.emitHud();
  }

  public applyRemoteSync(state: any) {
    if (!this.isPvpMode || !state) return;
    if (typeof state.x === 'number') this.oppTargetX = state.x;
    if (typeof state.y === 'number') this.oppTargetY = state.y;
    if (typeof state.angle === 'number') this.oppTargetAngle = state.angle;
    if (typeof state.hp === 'number') {
      const elapsedSinceStart = performance.now() - this.pvpMatchStartedAt;
      if (state.hp <= 0 && elapsedSinceStart < 600) {
        return;
      }
      const recentlyHitLocally = performance.now() - this.oppLastDealtHitTime < 350;
      if (!recentlyHitLocally || state.hp < this.eHp) {
        this.eHp = Math.max(0, state.hp);
      }
      if (state.hp <= 0 && this.running) {
        this.finishBattle('VICTORY');
        return;
      }
    }
    if (typeof state.maxHp === 'number' && state.maxHp > 0) this.eMaxHp = state.maxHp;
    if (typeof state.shield === 'number') this.oppShield = state.shield;
    if (typeof state.maxShield === 'number') this.oppMaxShield = state.maxShield;
    if (typeof state.swing === 'number') this.oppSwing = state.swing;
    if (typeof state.attackKind === 'string') this.oppAttackKind = state.attackKind as AttackAnimKind;
    if (typeof state.castAnim === 'number') this.oppCastAnim = state.castAnim;
    if (typeof state.walkPhase === 'number') this.oppWalkPhase = state.walkPhase;
    if (typeof state.isMoving === 'boolean') this.oppIsMoving = state.isMoving;
    if (typeof state.isDashing === 'boolean') this.oppIsDashing = state.isDashing;
    if (typeof state.isFlaming === 'boolean') this.oppIsFlaming = state.isFlaming;
    if (typeof state.soundScreenActive === 'boolean') {
      if (state.soundScreenActive && !this.oppSoundScreenActive) {
        this.sfx.playTvScreen({ duration: 5.0, gain: 0.52 });
      }
      this.oppSoundScreenActive = state.soundScreenActive;
    }
    if (typeof state.rtxActive === 'boolean') this.oppRtxActive = state.rtxActive;
    if (typeof state.scaleMultiplier === 'number') this.oppScaleMultiplier = state.scaleMultiplier;
    if (typeof state.stompProgress === 'number') this.oppStompProgress = state.stompProgress;
    if (typeof state.coreLaserActive === 'boolean') this.oppCoreLaserActive = state.coreLaserActive;
    if (typeof state.titanBattleMode === 'boolean') this.oppTitanBattleMode = state.titanBattleMode;
    if (typeof state.titanRushActive === 'boolean') this.oppTitanRushActive = state.titanRushActive;
    if (typeof state.titanHammerSpin === 'boolean') this.oppTitanHammerSpinTimer = state.titanHammerSpin ? 0.2 : 0;
    if (typeof state.titanHammerThrown === 'boolean') this.oppTitanHammerThrown = state.titanHammerThrown;
    if (typeof state.execScytheThrown === 'boolean') this.oppExecScytheThrown = state.execScytheThrown;
    if (typeof state.execScytheBroken === 'boolean') this.oppExecScytheBroken = state.execScytheBroken;
    if (typeof state.execAstroSpeedActive === 'boolean') this.oppExecAstroSpeedActive = state.execAstroSpeedActive;
    if (typeof state.execEnergyBlockActive === 'boolean') this.oppExecEnergyBlockActive = state.execEnergyBlockActive;
    if (typeof state.tvmanScreenMode === 'string') this.oppTvmanScreenMode = state.tvmanScreenMode;
    if (typeof state.tvmanSwordLost === 'boolean') this.oppTvmanSwordLost = state.tvmanSwordLost;
    if (typeof state.tvmanScreenActive === 'boolean') {
      if (state.tvmanScreenActive && !this.oppTvmanScreenActive) {
        this.sfx.playTvScreen({ duration: 5.0, gain: 0.52 });
      }
      this.oppTvmanScreenActive = state.tvmanScreenActive;
    }
    if (typeof state.tvmanCoreLaserActive === 'boolean') this.oppTvmanCoreLaserActive = state.tvmanCoreLaserActive;
    if (typeof state.tvmanSpinActive === 'boolean') this.oppTvmanSpinActive = state.tvmanSpinActive;
    if (typeof state.tvmanClawAbsorb === 'number') this.oppTvmanClawAbsorb = state.tvmanClawAbsorb;
    if (typeof state.speakerCoreLaserActive === 'boolean') this.oppSpeakerCoreLaserActive = state.speakerCoreLaserActive;
    if (typeof state.speakerJetpackActive === 'boolean') this.oppSpeakerJetpackActive = state.speakerJetpackActive;
    if (typeof state.speakerSpinActive === 'boolean') this.oppSpeakerSpinActive = state.speakerSpinActive;
    if (typeof state.speakerSoundBlastProgress === 'number') this.oppSpeakerSoundBlastProgress = state.speakerSoundBlastProgress;
    if (typeof state.speakerKnifeMissing === 'boolean') this.oppSpeakerKnifeMissing = state.speakerKnifeMissing;
    if (typeof state.injuredAbsorbActive === 'boolean') this.oppInjuredAbsorbActive = state.injuredAbsorbActive;
    if ('injuredHeldOrb' in state) {
      this.oppInjuredHeldOrb =
        state.injuredHeldOrb && typeof state.injuredHeldOrb.color === 'string'
          ? { color: state.injuredHeldOrb.color, coreColor: state.injuredHeldOrb.coreColor || '#ffffff' }
          : null;
    }
    if (typeof state.mafiaAcidSprayActive === 'boolean') this.oppMafiaAcidSprayActive = state.mafiaAcidSprayActive;
    if (typeof state.mafiaLasersActive === 'boolean') this.oppMafiaLasersActive = state.mafiaLasersActive;
    if (typeof state.mafiaSpinActive === 'boolean') this.oppMafiaSpinActive = state.mafiaSpinActive;
    if (typeof state.uscReflectActive === 'boolean') this.oppUscReflectActive = state.uscReflectActive;
    if (typeof state.uscLaserActive === 'boolean') this.oppUscLaserActive = state.uscLaserActive;
    if (typeof state.uscGrabActive === 'boolean') this.oppUscGrabActive = state.uscGrabActive;
    if (typeof state.gt5BattleMode === 'boolean') this.oppGt5BattleMode = state.gt5BattleMode;
    if (typeof state.gt5Invisible === 'boolean') this.oppGt5Invisible = state.gt5Invisible;
    if (typeof state.gt5HideLeftArm === 'boolean') this.oppGt5HideLeftArm = state.gt5HideLeftArm;
    if (typeof state.gt5HideRightArm === 'boolean') this.oppGt5HideRightArm = state.gt5HideRightArm;
    if (typeof state.gt5LaserActive === 'boolean') this.oppGt5LaserActive = state.gt5LaserActive;
    if (typeof state.gt5ShieldRushActive === 'boolean') this.oppGt5ShieldRushActive = state.gt5ShieldRushActive;
    if (typeof state.gt5SlamPhase === 'number') this.oppGt5SlamPhase = state.gt5SlamPhase;
    if (typeof state.drillBurrowed === 'boolean') this.oppDrillBurrowed = state.drillBurrowed;
    if (typeof state.wmTvSlamProgress === 'number') this.oppWmTvSlamProgress = state.wmTvSlamProgress;
    if (typeof state.wmTvBlasterAnim === 'number') this.oppWmTvBlasterAnim = state.wmTvBlasterAnim;
    if (typeof state.wmTvCoreBeamActive === 'boolean') this.oppWmTvCoreBeamActive = state.wmTvCoreBeamActive;
    if (typeof state.wmTvRedScreenActive === 'boolean') {
      if (state.wmTvRedScreenActive && !this.oppWmTvRedScreenActive) {
        this.sfx.playTvScreen({ duration: 7.0, gain: 0.55 });
      }
      this.oppWmTvRedScreenActive = state.wmTvRedScreenActive;
    }
    if (typeof state.wmTvClawsOut === 'boolean') this.oppWmTvClawsOut = state.wmTvClawsOut;
  }

  public applyRemoteEvent(event: any) {
    if (!this.isPvpMode || !this.running || !event) return;
    switch (event.kind) {
      case 'hit': {
        const amount = Number(event.amount || 0);
        if (amount <= 0) break;
        if (event.isScreen && this.charId === 'gt5') {
          if (this.pScreenImmunityTextCd <= 0) {
            this.pScreenImmunityTextCd = 1.2;
            this.spawnFloatingText(this.px, this.py - this.pRadius * this.pScaleMultiplier - 18, '🛡️ ИММУНИТЕТ К ЭКРАНАМ', '#facc15', true);
          }
          break;
        }
        if (event.isLaser && this.isPlayerAbsorbingLasers()) {
          const healAmt = Math.max(1, Math.round(amount * 0.85));
          this.healTvmanFromLaser(healAmt);
        } else if (event.isOrb && this.charId === 'executioner' && this.pExecEnergyBlockActive) {
          this.sfx.shield();
        } else {
          this.damagePlayer(
            amount,
            Number(event.kbx || 0),
            Number(event.kby || 0),
            event.srcX,
            event.srcY,
            Boolean(event.isLaser)
          );
        }
        break;
      }
      case 'defeated': {
        if (performance.now() - this.pvpMatchStartedAt < 500) break;
        this.eHp = 0;
        if (this.running) {
          this.finishBattle('VICTORY');
        }
        break;
      }
      case 'forfeit': {
        this.eHp = 0;
        this.spawnFloatingText(this.ex, this.ey - 55, 'СОПЕРНИК ПОКИНУЛ БОЙ', '#fbbf24', true);
        if (this.running) {
          this.finishBattle('VICTORY');
        }
        break;
      }
      case 'visual_slash': {
        this.sfx.punch();
        this.slashes.push({
          x: Number(event.x ?? this.ex),
          y: Number(event.y ?? this.ey),
          angle: Number(event.angle ?? this.eAngle),
          radius: Number(event.radius ?? 90),
          color: String(event.color ?? '#f43f5e'),
          isSmash: Boolean(event.isSmash),
          life: Number(event.life ?? 0.2),
          maxLife: Number(event.life ?? 0.2),
          style: event.style || 'default',
        });
        this.shockwaves.push({
          x: Number(event.x ?? this.ex),
          y: Number(event.y ?? this.ey),
          radius: 20,
          maxRadius: Number(event.shockRadius ?? 110),
          color: String(event.color ?? '#f43f5e'),
          life: 0.22,
          maxLife: 0.22,
        });
        break;
      }
      case 'visual_projectile': {
        this.sfx.orb();
        this.projectiles.push({
          fromPlayer: false,
          x: Number(event.x ?? this.ex),
          y: Number(event.y ?? this.ey),
          vx: Number(event.vx ?? 0),
          vy: Number(event.vy ?? 0),
          radius: Number(event.radius ?? 14),
          damage: 0, // Damage comes from attacker's authoritative hit event
          reflectDamage: typeof event.damage === 'number' && event.damage > 0 ? event.damage : undefined,
          knockback: 0,
          color: String(event.color ?? '#f43f5e'),
          coreColor: String(event.coreColor ?? '#ffe4e6'),
          life: Number(event.life ?? 2.0),
          splashRadius: event.splashRadius,
          kind: event.projKind || 'orb',
          spinAngle: event.spinAngle,
        });
        break;
      }
      case 'visual_beam': {
        this.sfx.laser(0.75);
        const startX = Number(event.x1 ?? this.ex);
        const startY = Number(event.y1 ?? this.ey);
        const offsetX = startX - this.ex;
        const offsetY = startY - this.ey;
        const dur = Number(event.duration ?? 0.8);
        this.beams.push({
          fromPlayer: false,
          emitterIndex: Number(event.emitterIndex ?? 0),
          getOrigin: () => ({ x: this.ex + offsetX, y: this.ey + offsetY }),
          angle: Number(event.angle ?? this.eAngle),
          length: Number(event.length ?? 900),
          width: Number(event.width ?? 14),
          color: String(event.color ?? '#f43f5e'),
          followOwnerAim: Boolean(event.followOwnerAim),
          trackRate: 0,
          remainingTime: dur,
          maxTime: dur,
          tickInterval: dur,
          tickTimer: dur,
          ticksRemaining: 0,
          damagePerTick: 0,
          knockbackPerTick: 0,
          x1: startX,
          y1: startY,
          x2: startX + Math.cos(Number(event.angle ?? 0)) * Number(event.length ?? 900),
          y2: startY + Math.sin(Number(event.angle ?? 0)) * Number(event.length ?? 900),
          hitting: false,
        });
        break;
      }
      case 'visual_shockwave': {
        if (event.sfx === 'utsmSoundWave') this.sfx.utsmSoundWave();
        this.shockwaves.push({
          x: Number(event.x ?? this.ex),
          y: Number(event.y ?? this.ey),
          radius: Number(event.radius ?? 24),
          maxRadius: Number(event.maxRadius ?? 440),
          color: String(event.color ?? '#ef4444'),
          life: Number(event.life ?? 0.45),
          maxLife: Number(event.life ?? 0.45),
        });
        break;
      }
      case 'pvp_slow': {
        if (event.isScreen && this.charId === 'gt5') {
          if (this.pScreenImmunityTextCd <= 0) {
            this.pScreenImmunityTextCd = 1.2;
            this.spawnFloatingText(this.px, this.py - this.pRadius * this.pScaleMultiplier - 18, '🛡️ ИММУНИТЕТ К ЭКРАНАМ', '#facc15', true);
          }
          break;
        }
        this.pPvpSlowTimer = Math.max(this.pPvpSlowTimer, Number(event.duration ?? 0.32));
        this.pPvpSlowMult = Math.min(this.pPvpSlowMult, Number(event.factor ?? 0.25));
        break;
      }
    }
  }

  public startCoopBattle(opts: {
    myId: string;
    myName: string;
    myCharId: CharacterId;
    bossId: EnemyId;
    isHost: boolean;
    players: CoopPlayerInfo[];
    onPlayerSync: (state: any) => void;
    onBossSync: (state: any) => void;
    onEvent: (event: any) => void;
  }) {
    this.startBattle(opts.myCharId, opts.bossId);
    this.isCoopMode = true;
    this.isCoopHost = opts.isHost;
    this.coopMyId = opts.myId;
    this.coopMyName = opts.myName;
    this.coopDowned = false;
    this.coopMatchEnded = false;
    this.coopFinalScoreboard = undefined;
    this.onCoopPlayerSync = opts.onPlayerSync;
    this.onCoopBossSync = opts.onBossSync;
    this.onCoopEvent = opts.onEvent;
    this.coopPlayerSyncTimer = 0;
    this.coopBossSyncTimer = 0;
    this.coopAiTargetId = opts.myId;
    this.coopAiRetargetTimer = 2.0;
    this.coopActiveAiTargetId = null;
    this.coopLastLocalBossHitAt = 0;
    this.coopLastLocalAllyHitAt = 0;
    this.coopGuestDoomRedTick = 0;
    this.coopSyncedHazards = new WeakSet<object>();

    const count = Math.max(1, Math.min(5, opts.players.length));
    this.coopInitialPlayerCount = count;
    const mult = getCoopBossMultiplier(count);
    this.coopBossHpMult = mult;
    this.coopBossDamageMult = mult;

    const boss = ENEMIES[opts.bossId];
    this.eMaxHp = Math.round(boss.maxHp * mult);
    this.eHp = this.eMaxHp;
    this.allyMaxHp = Math.round(ENEMIES.detainer.maxHp * mult);
    this.coopBossTargetX = this.ex;
    this.coopBossTargetY = this.ey;
    this.coopBossTargetAngle = this.eAngle;
    this.coopAllyTargetX = this.allyEx;
    this.coopAllyTargetY = this.allyEy;
    this.coopAllyTargetAngle = this.allyAngle;

    this.coopPeers.clear();
    const spacingY = count > 3 ? 118 : 138;
    const midIdx = (count - 1) / 2;
    opts.players.forEach((pl, idx) => {
      const offsetIdx = idx - midIdx;
      const sx = ARENA_W / 2 - 270 - Math.abs(offsetIdx) * 34;
      const sy = Math.max(150, Math.min(ARENA_H - 150, ARENA_H / 2 + offsetIdx * spacingY));
      if (pl.id === opts.myId) {
        this.px = sx;
        this.py = sy;
        this.pAngle = Math.atan2(this.ey - sy, this.ex - sx);
      } else {
        const hDef = CHARACTERS[pl.character] ?? CHARACTERS.videotaper;
        this.coopPeers.set(pl.id, {
          id: pl.id,
          name: pl.name,
          character: pl.character,
          isHost: pl.isHost,
          x: sx,
          y: sy,
          targetX: sx,
          targetY: sy,
          angle: Math.atan2(this.ey - sy, this.ex - sx),
          targetAngle: Math.atan2(this.ey - sy, this.ex - sx),
          hp: hDef.maxHp,
          maxHp: hDef.maxHp,
          shield: hDef.maxShield,
          maxShield: hDef.maxShield,
          alive: true,
          damageDealt: 0,
          hitFlash: 0,
          walkPhase: 0,
          isMoving: false,
          isDashing: false,
          isFlaming: false,
          swing: 0,
          attackKind: 'none',
          castAnim: 0,
          soundScreenActive: false,
          rtxActive: false,
          scaleMultiplier: getEffectiveHeroScale(pl.character),
          stompProgress: 0,
          coreLaserActive: false,
          titanBattleMode: false,
          titanRushActive: false,
          titanHammerSpin: false,
          titanHammerThrown: false,
          execScytheThrown: false,
          execScytheBroken: false,
          execAstroSpeedActive: false,
          execEnergyBlockActive: false,
          tvmanScreenMode: pl.character === 'tvman' ? 'red' : undefined,
          tvmanSwordLost: false,
          tvmanScreenActive: false,
          tvmanCoreLaserActive: false,
          tvmanSpinActive: false,
          tvmanClawAbsorb: 0,
          speakerCoreLaserActive: false,
          speakerJetpackActive: false,
          speakerSpinActive: false,
          speakerSoundBlastProgress: 0,
          speakerKnifeMissing: false,
          injuredAbsorbActive: false,
          injuredHeldOrb: null,
          mafiaAcidSprayActive: false,
          mafiaLasersActive: false,
          mafiaSpinActive: false,
          tvmanCoreCharged: false,
          uscReflectActive: false,
          uscLaserActive: false,
          uscGrabActive: false,
          gt5BattleMode: false,
          gt5Invisible: false,
          gt5HideLeftArm: false,
          gt5HideRightArm: false,
          gt5LaserActive: false,
          gt5ShieldRushActive: false,
          gt5SlamPhase: 0,
          drillBurrowed: false,
          wmTvSlamProgress: 0,
          wmTvBlasterAnim: 0,
          wmTvCoreBeamActive: false,
          wmTvRedScreenActive: false,
          wmTvClawsOut: false,
        });
      }
    });

    if (mult > 1) {
      this.spawnFloatingText(
        this.ex,
        this.ey - this.eRadius - 44,
        `👥 ${count} ИГР. · БОСС ×${mult % 1 === 0 ? mult.toFixed(0) : mult.toFixed(1)} HP/УРОН`,
        '#fbbf24',
        true
      );
    }

    this.camX = this.px * 0.72 + this.ex * 0.28;
    this.camY = this.py * 0.72 + this.ey * 0.28;
    this.emitHud();
  }

  public applyCoopPlayerSync(fromId: string, state: any) {
    if (!this.isCoopMode || !state || fromId === this.coopMyId) return;
    const peer = this.coopPeers.get(fromId);
    if (!peer) return;
    if (typeof state.x === 'number') peer.targetX = state.x;
    if (typeof state.y === 'number') peer.targetY = state.y;
    if (typeof state.angle === 'number') peer.targetAngle = state.angle;
    if (typeof state.hp === 'number') {
      if (state.hp < peer.hp) peer.hitFlash = 0.12;
      peer.hp = Math.max(0, state.hp);
    }
    if (typeof state.maxHp === 'number' && state.maxHp > 0) peer.maxHp = state.maxHp;
    if (typeof state.shield === 'number') peer.shield = Math.max(0, state.shield);
    if (typeof state.maxShield === 'number') peer.maxShield = Math.max(0, state.maxShield);
    if (typeof state.alive === 'boolean') {
      const wasAlive = peer.alive;
      peer.alive = state.alive;
      if (wasAlive && !peer.alive) {
        peer.hp = 0;
        if (this.isCoopHost) this.checkCoopAllPlayersDown();
      }
    }
    if (typeof state.damageDealt === 'number' && !this.isCoopHost) {
      peer.damageDealt = Math.max(peer.damageDealt, Math.round(state.damageDealt));
    }
    if (typeof state.swing === 'number') peer.swing = state.swing;
    if (typeof state.attackKind === 'string') peer.attackKind = state.attackKind as AttackAnimKind;
    if (typeof state.castAnim === 'number') peer.castAnim = state.castAnim;
    if (typeof state.walkPhase === 'number') peer.walkPhase = state.walkPhase;
    if (typeof state.isMoving === 'boolean') peer.isMoving = state.isMoving;
    if (typeof state.isDashing === 'boolean') peer.isDashing = state.isDashing;
    if (typeof state.isFlaming === 'boolean') peer.isFlaming = state.isFlaming;
    if (typeof state.soundScreenActive === 'boolean') {
      if (state.soundScreenActive && !peer.soundScreenActive) {
        this.sfx.playTvScreen({ duration: 4.5, gain: 0.35 });
      }
      peer.soundScreenActive = state.soundScreenActive;
    }
    if (typeof state.rtxActive === 'boolean') peer.rtxActive = state.rtxActive;
    if (typeof state.scaleMultiplier === 'number') peer.scaleMultiplier = state.scaleMultiplier;
    if (typeof state.stompProgress === 'number') peer.stompProgress = state.stompProgress;
    if (typeof state.coreLaserActive === 'boolean') peer.coreLaserActive = state.coreLaserActive;
    if (typeof state.titanBattleMode === 'boolean') peer.titanBattleMode = state.titanBattleMode;
    if (typeof state.titanRushActive === 'boolean') peer.titanRushActive = state.titanRushActive;
    if (typeof state.titanHammerSpin === 'boolean') peer.titanHammerSpin = state.titanHammerSpin;
    if (typeof state.titanHammerThrown === 'boolean') peer.titanHammerThrown = state.titanHammerThrown;
    if (typeof state.execScytheThrown === 'boolean') peer.execScytheThrown = state.execScytheThrown;
    if (typeof state.execScytheBroken === 'boolean') peer.execScytheBroken = state.execScytheBroken;
    if (typeof state.execAstroSpeedActive === 'boolean') peer.execAstroSpeedActive = state.execAstroSpeedActive;
    if (typeof state.execEnergyBlockActive === 'boolean') peer.execEnergyBlockActive = state.execEnergyBlockActive;
    if (typeof state.tvmanScreenMode === 'string') {
      peer.tvmanScreenMode = state.tvmanScreenMode as 'red' | 'orange' | 'white';
    }
    if (typeof state.tvmanSwordLost === 'boolean') peer.tvmanSwordLost = state.tvmanSwordLost;
    if (typeof state.tvmanScreenActive === 'boolean') {
      if (state.tvmanScreenActive && !peer.tvmanScreenActive) {
        this.sfx.playTvScreen({ duration: 4.5, gain: 0.35 });
      }
      peer.tvmanScreenActive = state.tvmanScreenActive;
    }
    if (typeof state.tvmanCoreLaserActive === 'boolean') peer.tvmanCoreLaserActive = state.tvmanCoreLaserActive;
    if (typeof state.tvmanSpinActive === 'boolean') peer.tvmanSpinActive = state.tvmanSpinActive;
    if (typeof state.tvmanClawAbsorb === 'number') peer.tvmanClawAbsorb = state.tvmanClawAbsorb;
    if (typeof state.speakerCoreLaserActive === 'boolean') peer.speakerCoreLaserActive = state.speakerCoreLaserActive;
    if (typeof state.speakerJetpackActive === 'boolean') peer.speakerJetpackActive = state.speakerJetpackActive;
    if (typeof state.speakerSpinActive === 'boolean') peer.speakerSpinActive = state.speakerSpinActive;
    if (typeof state.speakerSoundBlastProgress === 'number') {
      peer.speakerSoundBlastProgress = state.speakerSoundBlastProgress;
    }
    if (typeof state.speakerKnifeMissing === 'boolean') peer.speakerKnifeMissing = state.speakerKnifeMissing;
    if (typeof state.injuredAbsorbActive === 'boolean') peer.injuredAbsorbActive = state.injuredAbsorbActive;
    if ('injuredHeldOrb' in state) {
      peer.injuredHeldOrb =
        state.injuredHeldOrb && typeof state.injuredHeldOrb.color === 'string'
          ? { color: state.injuredHeldOrb.color, coreColor: state.injuredHeldOrb.coreColor || '#ffffff' }
          : null;
    }
    if (typeof state.mafiaAcidSprayActive === 'boolean') peer.mafiaAcidSprayActive = state.mafiaAcidSprayActive;
    if (typeof state.mafiaLasersActive === 'boolean') peer.mafiaLasersActive = state.mafiaLasersActive;
    if (typeof state.mafiaSpinActive === 'boolean') peer.mafiaSpinActive = state.mafiaSpinActive;
    if (typeof state.tvmanCoreCharged === 'boolean') peer.tvmanCoreCharged = state.tvmanCoreCharged;
    if (typeof state.uscReflectActive === 'boolean') peer.uscReflectActive = state.uscReflectActive;
    if (typeof state.uscLaserActive === 'boolean') peer.uscLaserActive = state.uscLaserActive;
    if (typeof state.uscGrabActive === 'boolean') peer.uscGrabActive = state.uscGrabActive;
    if (typeof state.gt5BattleMode === 'boolean') peer.gt5BattleMode = state.gt5BattleMode;
    if (typeof state.gt5Invisible === 'boolean') peer.gt5Invisible = state.gt5Invisible;
    if (typeof state.gt5HideLeftArm === 'boolean') peer.gt5HideLeftArm = state.gt5HideLeftArm;
    if (typeof state.gt5HideRightArm === 'boolean') peer.gt5HideRightArm = state.gt5HideRightArm;
    if (typeof state.gt5LaserActive === 'boolean') peer.gt5LaserActive = state.gt5LaserActive;
    if (typeof state.gt5ShieldRushActive === 'boolean') peer.gt5ShieldRushActive = state.gt5ShieldRushActive;
    if (typeof state.gt5SlamPhase === 'number') peer.gt5SlamPhase = state.gt5SlamPhase;
    if (typeof state.drillBurrowed === 'boolean') peer.drillBurrowed = state.drillBurrowed;
    if (typeof state.wmTvSlamProgress === 'number') peer.wmTvSlamProgress = state.wmTvSlamProgress;
    if (typeof state.wmTvBlasterAnim === 'number') peer.wmTvBlasterAnim = state.wmTvBlasterAnim;
    if (typeof state.wmTvCoreBeamActive === 'boolean') peer.wmTvCoreBeamActive = state.wmTvCoreBeamActive;
    if (typeof state.wmTvRedScreenActive === 'boolean') {
      if (state.wmTvRedScreenActive && !peer.wmTvRedScreenActive) {
        this.sfx.playTvScreen({ duration: 7.0, gain: 0.35 });
      }
      peer.wmTvRedScreenActive = state.wmTvRedScreenActive;
    }
    if (typeof state.wmTvClawsOut === 'boolean') peer.wmTvClawsOut = state.wmTvClawsOut;
  }

  public applyCoopBossSync(state: any) {
    if (!this.isCoopMode || this.isCoopHost || !state) return;
    if (typeof state.ex === 'number') this.coopBossTargetX = state.ex;
    if (typeof state.ey === 'number') this.coopBossTargetY = state.ey;
    if (typeof state.eAngle === 'number') this.coopBossTargetAngle = state.eAngle;
    if (typeof state.eMaxHp === 'number' && state.eMaxHp > 0) this.eMaxHp = state.eMaxHp;
    if (typeof state.eHp === 'number') {
      const recentlyHit = performance.now() - this.coopLastLocalBossHitAt < 260;
      if (!recentlyHit || state.eHp < this.eHp) {
        this.eHp = Math.max(0, state.eHp);
      }
    }
    if (typeof state.eShieldHp === 'number') this.eShieldHp = Math.max(0, state.eShieldHp);
    if (typeof state.eHitFlash === 'number' && state.eHitFlash > this.eHitFlash) this.eHitFlash = state.eHitFlash;
    if (typeof state.eCastAnim === 'number') this.eCastAnim = state.eCastAnim;
    if (typeof state.eTeleportAlpha === 'number') this.eTeleportAlpha = state.eTeleportAlpha;
    if (typeof state.eDashTimer === 'number') this.eDashTimer = state.eDashTimer;
    if (typeof state.eChargeWindup === 'number') this.eChargeWindup = state.eChargeWindup;
    if (typeof state.eVomitSprayTimer === 'number') this.eVomitSprayTimer = state.eVomitSprayTimer;
    if (typeof state.eDetainerPunchAnim === 'number') this.eDetainerPunchAnim = state.eDetainerPunchAnim;
    if (typeof state.eDetainerLaserTimer === 'number') this.eDetainerLaserTimer = state.eDetainerLaserTimer;
    if (typeof state.eDetainerLaserAngle === 'number') this.eDetainerLaserAngle = state.eDetainerLaserAngle;
    if (typeof state.eDetainerArmless === 'boolean') this.eDetainerArmless = state.eDetainerArmless;
    if (typeof state.eDetainerCutsceneTimer === 'number') this.eDetainerCutsceneTimer = state.eDetainerCutsceneTimer;
    if (typeof state.eDetainerRedEyeLaserTimer === 'number') this.eDetainerRedEyeLaserTimer = state.eDetainerRedEyeLaserTimer;
    if (typeof state.eDetainerRedEyeLaserAngle === 'number') this.eDetainerRedEyeLaserAngle = state.eDetainerRedEyeLaserAngle;
    if (typeof state.eJuggLaserTimer === 'number') this.eJuggLaserTimer = state.eJuggLaserTimer;
    if (typeof state.eJuggEyeLaserAngle === 'number') this.eJuggEyeLaserAngle = state.eJuggEyeLaserAngle;
    if (typeof state.eJuggSpinTimer === 'number') this.eJuggSpinTimer = state.eJuggSpinTimer;
    if (typeof state.eJuggPunchAnim === 'number') this.eJuggPunchAnim = state.eJuggPunchAnim;
    if (typeof state.eJuggMegaShotAnim === 'number') this.eJuggMegaShotAnim = state.eJuggMegaShotAnim;
    if (typeof state.eJuggRamTimer === 'number') this.eJuggRamTimer = state.eJuggRamTimer;
    if (typeof state.eJuggMegaDashActive === 'boolean') this.eJuggMegaDashActive = state.eJuggMegaDashActive;
    if (typeof state.eJuggStunTimer === 'number') this.eJuggStunTimer = state.eJuggStunTimer;
    if (typeof state.eCharmedTimer === 'number') this.eCharmedTimer = state.eCharmedTimer;
    if (typeof state.eClockFreezeTimer === 'number') this.eClockFreezeTimer = state.eClockFreezeTimer;

    if (typeof state.eAstroPhase === 'string') {
      this.eAstroPhase = state.eAstroPhase as 'phase1' | 'cutscene' | 'phase2';
    }
    if (typeof state.eAstroCutsceneTimer === 'number') this.eAstroCutsceneTimer = state.eAstroCutsceneTimer;
    if (typeof state.eAstroFallProgress === 'number') this.eAstroFallProgress = state.eAstroFallProgress;
    if (typeof state.eAstroPunchAnim === 'number') this.eAstroPunchAnim = state.eAstroPunchAnim;
    if (typeof state.eAstroBlasterAnim === 'number') this.eAstroBlasterAnim = state.eAstroBlasterAnim;
    if (typeof state.eAstroLaserTimer === 'number') this.eAstroLaserTimer = state.eAstroLaserTimer;
    if (typeof state.eAstroComboDashTimer === 'number') this.eAstroComboDashTimer = state.eAstroComboDashTimer;
    if (typeof state.eAstroComboWindup === 'number') this.eAstroComboWindup = state.eAstroComboWindup;
    if (typeof state.eAstroRedLaserWindup === 'number') this.eAstroRedLaserWindup = state.eAstroRedLaserWindup;
    if (typeof state.eInfectedPhase === 'string') {
      this.eInfectedPhase = state.eInfectedPhase as 'phase1' | 'cutscene' | 'phase2';
    }
    if (typeof state.eInfectedCutsceneTimer === 'number') this.eInfectedCutsceneTimer = state.eInfectedCutsceneTimer;
    if (typeof state.eInfectedPunchAnim === 'number') this.eInfectedPunchAnim = state.eInfectedPunchAnim;
    if (typeof state.eInfectedLaserTimer === 'number') this.eInfectedLaserTimer = state.eInfectedLaserTimer;
    if (typeof state.eInfectedLaserWindup === 'number') this.eInfectedLaserWindup = state.eInfectedLaserWindup;
    if (typeof state.eInfectedScreamTimer === 'number') this.eInfectedScreamTimer = state.eInfectedScreamTimer;
    if (typeof state.eInfectedRamTimer === 'number') this.eInfectedRamTimer = state.eInfectedRamTimer;
    if (typeof state.eInfectedRamWindup === 'number') this.eInfectedRamWindup = state.eInfectedRamWindup;
    if (this.enemyId === 'infected_speakerman') {
      this.eRadius =
        this.eInfectedPhase === 'phase2' ||
        (this.eInfectedPhase === 'cutscene' && this.eInfectedCutsceneTimer >= 2.25)
          ? 54
          : 58;
    }
    if (
      this.enemyId === 'infected_speakerman' &&
      this.eInfectedPhase === 'cutscene' &&
      typeof state.ex === 'number' &&
      typeof state.ey === 'number' &&
      Math.hypot(state.ex - this.ex, state.ey - this.ey) > 520
    ) {
      this.ex = state.ex;
      this.ey = state.ey;
      this.coopBossTargetX = state.ex;
      this.coopBossTargetY = state.ey;
    }
    if (typeof state.eDuchessPhase === 'string') {
      this.eDuchessPhase = state.eDuchessPhase as 'phase1' | 'cutscene' | 'phase2';
    }
    if (typeof state.eDuchessCutsceneTimer === 'number') this.eDuchessCutsceneTimer = state.eDuchessCutsceneTimer;
    if (typeof state.eDuchessCutsceneLaserTimer === 'number') {
      this.eDuchessCutsceneLaserTimer = state.eDuchessCutsceneLaserTimer;
    }
    if (typeof state.eDuchessFallProgress === 'number') this.eDuchessFallProgress = state.eDuchessFallProgress;
    if (typeof state.eDuchessPunchAnim === 'number') this.eDuchessPunchAnim = state.eDuchessPunchAnim;
    if (typeof state.eDuchessLaserTimer === 'number') this.eDuchessLaserTimer = state.eDuchessLaserTimer;
    if (typeof state.eDuchessLaserAngle === 'number') this.eDuchessLaserAngle = state.eDuchessLaserAngle;
    if (typeof state.eDuchessRingState === 'string') {
      this.eDuchessRingState = state.eDuchessRingState as 'idle' | 'windup' | 'charge';
    }
    if (typeof state.eDuchessRingTimer === 'number') this.eDuchessRingTimer = state.eDuchessRingTimer;
    if (typeof state.eDuchessRingSpin === 'number') this.eDuchessRingSpin = state.eDuchessRingSpin;
    if (typeof state.eDuchessRingAngle === 'number') this.eDuchessRingAngle = state.eDuchessRingAngle;
    if (typeof state.eDuchessRingLaserBurstTimer === 'number') {
      this.eDuchessRingLaserBurstTimer = state.eDuchessRingLaserBurstTimer;
    }
    if (typeof state.eDuchessDashTimer === 'number') this.eDuchessDashTimer = state.eDuchessDashTimer;
    if (typeof state.allyActive === 'boolean') this.allyActive = state.allyActive;
    if (state.allyEnemyId === 'detainer' || state.allyEnemyId === 'astroduchess') {
      this.allyEnemyId = state.allyEnemyId;
      this.allyRadius = ENEMIES[this.allyEnemyId].radius;
    }
    if (typeof state.allyDuchessLaserTimer === 'number') this.allyDuchessLaserTimer = state.allyDuchessLaserTimer;
    if (typeof state.allyDuchessLaserAngle === 'number') this.allyDuchessLaserAngle = state.allyDuchessLaserAngle;
    if (typeof state.allyDuchessRingState === 'string') {
      this.allyDuchessRingState = state.allyDuchessRingState as 'idle' | 'windup' | 'charge';
    }
    if (typeof state.allyDuchessRingTimer === 'number') this.allyDuchessRingTimer = state.allyDuchessRingTimer;
    if (typeof state.allyDuchessRingSpin === 'number') this.allyDuchessRingSpin = state.allyDuchessRingSpin;
    if (typeof state.allyDuchessRingLaserBurstTimer === 'number') {
      this.allyDuchessRingLaserBurstTimer = state.allyDuchessRingLaserBurstTimer;
    }
    if (typeof state.allyEx === 'number') this.coopAllyTargetX = state.allyEx;
    if (typeof state.allyEy === 'number') this.coopAllyTargetY = state.allyEy;
    if (typeof state.allyAngle === 'number') this.coopAllyTargetAngle = state.allyAngle;
    if (typeof state.allyMaxHp === 'number' && state.allyMaxHp > 0) this.allyMaxHp = state.allyMaxHp;
    if (typeof state.allyHp === 'number') {
      const recentlyHitAlly = performance.now() - this.coopLastLocalAllyHitAt < 260;
      if (!recentlyHitAlly || state.allyHp < this.allyHp) {
        this.allyHp = Math.max(0, state.allyHp);
      }
    }
    if (typeof state.allyHitFlash === 'number' && state.allyHitFlash > this.allyHitFlash) {
      this.allyHitFlash = state.allyHitFlash;
    }
    if (typeof state.allyLaserTimer === 'number') this.allyLaserTimer = state.allyLaserTimer;
    if (typeof state.allyLaserAngle === 'number') this.allyLaserAngle = state.allyLaserAngle;

    if (this.isInfiniteMode && state.isInfinite) {
      if (typeof state.infWave === 'number') {
        this.infiniteWave = Math.max(1, state.infWave);
      }
      if (Array.isArray(state.infBuildings)) {
        const prevMap = new Map(this.infiniteBuildings.map((b) => [b.id, b]));
        this.infiniteBuildings = state.infBuildings.map((b: any) => {
          const prev = prevMap.get(String(b.id));
          return {
            id: String(b.id),
            kind: b.kind,
            x: Number(b.x),
            y: Number(b.y),
            width: Number(b.width),
            height: Number(b.height),
            hp: Number(b.hp),
            maxHp: Number(b.maxHp),
            alive: Boolean(b.alive),
            hitFlash: Math.max(prev?.hitFlash ?? 0, Number(b.hitFlash ?? 0)),
          };
        });
      }
      if (Array.isArray(state.infEnemies)) {
        const prevMap = new Map(this.infiniteEnemies.map((e) => [e.id, e]));
        const recentlyHitInf = performance.now() - this.coopLastLocalInfHitAt < 260;
        this.infiniteEnemies = state.infEnemies.map((e: any) => {
          const prev = prevMap.get(String(e.id));
          const serverHp = Math.max(0, Number(e.hp ?? 0));
          const hp = prev && recentlyHitInf && serverHp > prev.hp ? prev.hp : serverHp;
          return {
            id: String(e.id),
            type: e.type as InfiniteEnemyRenderType,
            name: String(e.name ?? ''),
            x: prev ? prev.x : Number(e.x),
            y: prev ? prev.y : Number(e.y),
            targetX: Number(e.x),
            targetY: Number(e.y),
            vx: 0,
            vy: 0,
            angle: prev ? prev.angle : Number(e.angle ?? 0),
            targetAngle: Number(e.angle ?? 0),
            hp,
            maxHp: Math.max(1, Number(e.maxHp ?? 100)),
            radius: Number(e.radius ?? 40),
            speed: Number(e.speed ?? 160),
            accentHex: String(e.accentHex ?? '#f87171'),
            coinReward: Number(e.coinReward ?? 0),
            phase: Number(e.phase ?? 1),
            walkPhase: Number(e.walkPhase ?? prev?.walkPhase ?? 0),
            isMoving: Boolean(e.isMoving),
            hitFlash: Math.max(prev?.hitFlash ?? 0, Number(e.hitFlash ?? 0)),
            attackSwing: Math.max(prev?.attackSwing ?? 0, Number(e.attackSwing ?? 0)),
            castAnim: Math.max(prev?.castAnim ?? 0, Number(e.castAnim ?? 0)),
            meleeCd: 0,
            specialCd: 0,
            secondaryCd: 0,
            tertiaryCd: 0,
            laserTimer: Number(e.laserTimer ?? 0),
            laserWindup: Number(e.laserWindup ?? 0),
            laserAngle: Number(e.angle ?? 0),
            laserTick: 0,
            screamTimer: Number(e.screamTimer ?? 0),
            screamTick: 0,
            ramTimer: Number(e.ramTimer ?? 0),
            ramWindup: Number(e.ramWindup ?? 0),
            ramAngle: Number(e.angle ?? 0),
            ramHitDone: false,
          };
        });
      }
      return;
    }

    if (this.enemyId === 'watchman' && state.doom) {
      const d = state.doom;
      const prevPhase = this.eDoomPhase;
      if (typeof d.phase === 'string') this.eDoomPhase = d.phase as DoomPhase;
      if (prevPhase !== this.eDoomPhase) {
        if (this.eDoomPhase === 'red_lock' || this.eDoomPhase === 'red_doom') {
          this.sfx.playTvScreen({ duration: this.eDoomPhase === 'red_lock' ? 7.2 : 12.0, gain: 0.56 });
        } else if (prevPhase === 'red_lock' || prevPhase === 'red_doom') {
          this.sfx.stopTvScreen(0.16);
        }
        if (this.eDoomPhase === 'cyan_stun') {
          this.sfx.laser();
          this.screenShake = Math.max(this.screenShake, 12);
        }
        if (this.eDoomPhase === 'camera_offline') {
          this.sfx.stopTvScreen(0.08);
          this.sfx.explosion(0.32);
        }
      }
      if (typeof d.phaseTimer === 'number') this.eDoomPhaseTimer = d.phaseTimer;
      if (typeof d.introSmoke === 'number') this.eDoomIntroSmoke = d.introSmoke;
      if (d.introOrb && typeof d.introOrb === 'object') {
        this.eDoomIntroOrb = {
          active: Boolean(d.introOrb.active),
          x: Number(d.introOrb.x ?? 0),
          y: Number(d.introOrb.y ?? 0),
          vx: Number(d.introOrb.vx ?? 0),
          vy: Number(d.introOrb.vy ?? 0),
          dist: Number(d.introOrb.dist ?? 0),
          maxDist: Number(d.introOrb.maxDist ?? 420),
        };
      } else {
        this.eDoomIntroOrb.active = false;
      }
      if (typeof d.slashAnim === 'number') this.eDoomSlashAnim = d.slashAnim;
      if (typeof d.slamTimer === 'number') this.eDoomSlamTimer = d.slamTimer;
      if (typeof d.slamX === 'number') this.eDoomSlamX = d.slamX;
      if (typeof d.slamY === 'number') this.eDoomSlamY = d.slamY;
      if (typeof d.slamRadius === 'number') this.eDoomSlamRadius = d.slamRadius;
      if (typeof d.blasterAnim === 'number') this.eDoomBlasterAnim = d.blasterAnim;
      if (typeof d.coreAnim === 'number') this.eDoomCoreAnim = d.coreAnim;
      if (typeof d.swordGlow === 'number') this.eDoomSwordGlow = d.swordGlow;
      if (typeof d.swordState === 'string') this.eDoomSwordState = d.swordState;
      if (typeof d.swordX === 'number') this.eDoomSwordX = d.swordX;
      if (typeof d.swordY === 'number') this.eDoomSwordY = d.swordY;
      if (typeof d.swordAngle === 'number') this.eDoomSwordAngle = d.swordAngle;
      if (typeof d.cyanOriginX === 'number') this.eDoomCyanOriginX = d.cyanOriginX;
      if (typeof d.cyanOriginY === 'number') this.eDoomCyanOriginY = d.cyanOriginY;
      if (typeof d.outroUfoX === 'number') this.eDoomOutroUfoX = d.outroUfoX;
      if (typeof d.outroUfoY === 'number') this.eDoomOutroUfoY = d.outroUfoY;
      if (typeof d.outroUfoAngle === 'number') this.eDoomOutroUfoAngle = d.outroUfoAngle;
      if (typeof d.outroDetX === 'number') this.eDoomOutroDetX = d.outroDetX;
      if (typeof d.outroDetY === 'number') this.eDoomOutroDetY = d.outroDetY;
      if (typeof d.outroDetAngle === 'number') this.eDoomOutroDetAngle = d.outroDetAngle;
      if (typeof d.outroLaserActive === 'boolean') this.eDoomOutroLaserActive = d.outroLaserActive;
      if (typeof d.slamCraterTimer === 'number') this.eDoomSlamCraterTimer = d.slamCraterTimer;
      if (typeof d.slamCraterX === 'number') this.eDoomSlamCraterX = d.slamCraterX;
      if (typeof d.slamCraterY === 'number') this.eDoomSlamCraterY = d.slamCraterY;
      if (typeof d.finaleTriggered === 'boolean') this.eDoomFinaleTriggered = d.finaleTriggered;
      if (typeof d.secretFight === 'boolean') this.eDoomSecretFight = d.secretFight;
      if (typeof d.voidMap === 'boolean') this.eDoomVoidMap = d.voidMap;
      if (typeof d.sMafiaX === 'number') this.eDoomSecretMafiaX = d.sMafiaX;
      if (typeof d.sMafiaY === 'number') this.eDoomSecretMafiaY = d.sMafiaY;
      if (typeof d.sMafiaAngle === 'number') this.eDoomSecretMafiaAngle = d.sMafiaAngle;
      if (typeof d.sMafiaSwing === 'number') this.eDoomSecretMafiaSwing = d.sMafiaSwing;
      if (typeof d.sMafiaAlpha === 'number') this.eDoomSecretMafiaAlpha = d.sMafiaAlpha;
      if (typeof d.sDuchessX === 'number') this.eDoomSecretDuchessX = d.sDuchessX;
      if (typeof d.sDuchessY === 'number') this.eDoomSecretDuchessY = d.sDuchessY;
      if (typeof d.sDuchessAngle === 'number') this.eDoomSecretDuchessAngle = d.sDuchessAngle;
      if (typeof d.sDuchessAlpha === 'number') this.eDoomSecretDuchessAlpha = d.sDuchessAlpha;
      if (typeof d.sDuchessLaser === 'number') this.eDoomSecretDuchessLaserTimer = d.sDuchessLaser;
      if (typeof d.sCyanActive === 'boolean') this.eDoomSecretCyanActive = d.sCyanActive;
      if (typeof d.sCyanBroken === 'boolean') this.eDoomSecretCyanBroken = d.sCyanBroken;
      if (typeof d.sSmokeAlpha === 'number') this.eDoomSecretSmokeAlpha = d.sSmokeAlpha;
      if (typeof d.sGodX === 'number') this.eDoomSecretGodX = d.sGodX;
      if (typeof d.sGodY === 'number') this.eDoomSecretGodY = d.sGodY;
      if (typeof d.sGodAngle === 'number') this.eDoomSecretGodAngle = d.sGodAngle;
      if (typeof d.sGodSwing === 'number') this.eDoomSecretGodSwing = d.sGodSwing;
      if (typeof d.sGodAlpha === 'number') this.eDoomSecretGodAlpha = d.sGodAlpha;
      if (Array.isArray(d.screens)) {
        this.eDoomScreens = d.screens.map((s: any, idx: number) => {
          const prev = this.eDoomScreens[idx];
          return {
            id: (idx as 0 | 1 | 2 | 3),
            key: `screen${idx}` as 'screen0' | 'screen1' | 'screen2' | 'screen3',
            x: Number(s.x ?? this.ex),
            y: Number(s.y ?? this.ey),
            startX: Number(s.x ?? this.ex),
            startY: Number(s.y ?? this.ey),
            targetX: Number(s.x ?? this.ex),
            targetY: Number(s.y ?? this.ey),
            hp: Number(s.hp ?? 0),
            maxHp: Number(s.maxHp ?? Math.round(175 * this.coopBossHpMult)),
            radius: 40,
            hitFlash: Math.max(prev?.hitFlash ?? 0, Number(s.hitFlash ?? 0)),
            alive: Boolean(s.alive),
          };
        });
      }
    }
  }

  public applyCoopEvent(fromId: string, event: any) {
    if (!this.isCoopMode || !this.running || !event) return;
    switch (event.kind) {
      case 'coop_earn_coins': {
        if (this.isCoopHost) break;
        const amt = Math.max(0, Math.round(Number(event.amount || 0)));
        if (amt > 0) {
          this.onEarnCoins?.(amt);
        }
        break;
      }
      case 'coop_earn_mastery': {
        if (this.isCoopHost) break;
        const amt = Math.max(0, Math.round(Number(event.amount || 0)));
        if (amt > 0) {
          this.awardMasteryXp(this.charId, amt, this.px, this.py - this.pRadius - 32);
        }
        break;
      }
      case 'coop_wave_heal': {
        if (this.isCoopHost || !this.isInfiniteMode || this.coopDowned || this.pHp <= 0) break;
        const ratio = Math.max(0, Math.min(1, Number(event.ratio ?? 0.2)));
        const healAmt = Math.round(this.pMaxHp * ratio);
        const prevHp = this.pHp;
        this.pHp = Math.min(this.pMaxHp, this.pHp + healAmt);
        const actualHeal = Math.max(0, Math.round(this.pHp - prevHp));
        if (actualHeal > 0) {
          this.spawnBurst(this.px, this.py, '#22c55e', 14);
          this.spawnFloatingText(this.px, this.py - 54, `💚 +${actualHeal} ХП (20%)`, '#4ade80', true);
          this.emitHud();
        }
        break;
      }
      case 'coop_dmg': {
        if (!this.isCoopHost) break;
        const targetKey = String(event.targetKey || 'main') as TargetKey;
        const amount = Math.max(0, Math.min(2500, Number(event.amount || 0)));
        if (amount <= 0) break;
        const peer = this.coopPeers.get(fromId);
        if (peer) peer.damageDealt += Math.round(amount);
        this.applyCoopAuthoritativeDamage(
          targetKey,
          amount,
          Number(event.kbx || 0),
          Number(event.kby || 0),
          String(event.color || '#38bdf8')
        );
        break;
      }
      case 'coop_boss_hit': {
        if (this.coopDowned) break;
        if (event.targetId && event.targetId !== this.coopMyId) break;
        const amount = Math.max(0, Number(event.amount || 0));
        if (amount <= 0) break;
        if (event.guaranteed) {
          this.damagePlayerGuaranteed(
            amount,
            Number(event.kbx || 0),
            Number(event.kby || 0),
            Number(event.srcX ?? this.ex),
            Number(event.srcY ?? this.ey),
            String(event.color || '#f97316')
          );
        } else {
          this.damagePlayer(
            amount,
            Number(event.kbx || 0),
            Number(event.kby || 0),
            typeof event.srcX === 'number' ? event.srcX : this.ex,
            typeof event.srcY === 'number' ? event.srcY : this.ey,
            Boolean(event.isLaser)
          );
        }
        break;
      }
      case 'coop_hazard': {
        if (this.isCoopHost || !event.data) break;
        const d = event.data;
        if (event.hType === 'proj') {
          const proj: Projectile = {
            fromPlayer: false,
            x: Number(d.x ?? this.ex),
            y: Number(d.y ?? this.ey),
            vx: Number(d.vx ?? 0),
            vy: Number(d.vy ?? 0),
            radius: Number(d.radius ?? 14),
            damage: Number(d.damage ?? 20),
            knockback: Number(d.knockback ?? 160),
            color: String(d.color ?? '#f97316'),
            coreColor: String(d.coreColor ?? '#fff7ed'),
            life: Number(d.life ?? 2.4),
            splashRadius: typeof d.splashRadius === 'number' ? d.splashRadius : undefined,
            kind: (d.kind || 'orb') as Projectile['kind'],
            spinAngle: typeof d.spinAngle === 'number' ? d.spinAngle : undefined,
            uncatchableByDetainer: Boolean(d.uncatchableByDetainer),
          };
          this.coopSyncedHazards.add(proj);
          this.projectiles.push(proj);
        } else if (event.hType === 'acid') {
          const pool: AcidPool = {
            x: Number(d.x ?? this.ex),
            y: Number(d.y ?? this.ey),
            radius: Number(d.radius ?? 62),
            life: Number(d.life ?? 4.0),
            tickTimer: 0.25,
          };
          this.coopSyncedHazards.add(pool);
          this.acidPools.push(pool);
        } else if (event.hType === 'telegraph') {
          const tl: TelegraphLine = {
            x1: Number(d.x1 ?? this.ex),
            y1: Number(d.y1 ?? this.ey),
            x2: Number(d.x2 ?? this.px),
            y2: Number(d.y2 ?? this.py),
            color: String(d.color ?? '#facc15'),
            life: Number(d.life ?? 0.55),
            maxLife: Number(d.maxLife ?? 0.55),
          };
          this.coopSyncedHazards.add(tl);
          this.telegraphs.push(tl);
        } else if (event.hType === 'beam') {
          const ox = Number(d.ox ?? 0);
          const oy = Number(d.oy ?? 0);
          const fromAlly = Boolean(d.fromAlly);
          const infId = typeof d.infId === 'string' ? d.infId : undefined;
          const fallbackX = Number(d.x1 ?? this.ex);
          const fallbackY = Number(d.y1 ?? this.ey);
          const beam: ActiveBeam = {
            fromPlayer: false,
            emitterIndex: Number(d.emitterIndex ?? 0),
            infSourceId: infId,
            getOrigin: () => {
              if (infId) {
                const live = this.infiniteEnemies.find((e) => e.id === infId);
                return live ? { x: live.x + ox, y: live.y + oy } : { x: fallbackX, y: fallbackY };
              }
              return fromAlly
                ? { x: this.allyEx + ox, y: this.allyEy + oy }
                : { x: this.ex + ox, y: this.ey + oy };
            },
            angle: Number(d.angle ?? this.eAngle),
            length: Number(d.length ?? 950),
            width: Number(d.width ?? 14),
            color: String(d.color ?? '#facc15'),
            followOwnerAim: false,
            trackRate: Number(d.trackRate ?? 0),
            remainingTime: Number(d.remainingTime ?? 0.6),
            maxTime: Number(d.maxTime ?? 0.6),
            tickInterval: Number(d.tickInterval ?? 0.14),
            tickTimer: 0.04,
            ticksRemaining: Number(d.ticksRemaining ?? 4),
            damagePerTick: Number(d.damagePerTick ?? 12),
            knockbackPerTick: Number(d.knockbackPerTick ?? 40),
            x1: Number(d.x1 ?? this.ex),
            y1: Number(d.y1 ?? this.ey),
            x2: Number(d.x2 ?? this.px),
            y2: Number(d.y2 ?? this.py),
            hitting: false,
            slowAmount: typeof d.slowAmount === 'number' ? d.slowAmount : undefined,
          };
          this.computeBeamEndpoints(beam);
          this.coopSyncedHazards.add(beam);
          this.beams.push(beam);
          this.sfx.laser();
        }
        break;
      }
      case 'coop_visual_proj': {
        const proj: Projectile = {
          fromPlayer: true,
          visualOnly: true,
          x: Number(event.x ?? 0),
          y: Number(event.y ?? 0),
          vx: Number(event.vx ?? 0),
          vy: Number(event.vy ?? 0),
          radius: Number(event.radius ?? 12),
          damage: 0,
          knockback: 0,
          color: String(event.color ?? '#2dd4bf'),
          coreColor: String(event.coreColor ?? '#ffffff'),
          life: Number(event.life ?? 1.8),
          kind: (event.projKind || 'orb') as Projectile['kind'],
          spinAngle: typeof event.spinAngle === 'number' ? event.spinAngle : undefined,
        };
        this.projectiles.push(proj);
        break;
      }
      case 'coop_visual_beam': {
        const peer = this.coopPeers.get(fromId);
        const startX = Number(event.x1 ?? peer?.x ?? 0);
        const startY = Number(event.y1 ?? peer?.y ?? 0);
        const ox = peer ? startX - peer.x : 0;
        const oy = peer ? startY - peer.y : 0;
        const dur = Math.max(0.1, Number(event.duration ?? 0.35));
        const beam: ActiveBeam = {
          fromPlayer: true,
          emitterIndex: Number(event.emitterIndex ?? 0),
          getOrigin: () => (peer ? { x: peer.x + ox, y: peer.y + oy } : { x: startX, y: startY }),
          angle: Number(event.angle ?? peer?.angle ?? 0),
          length: Number(event.length ?? 620),
          width: Number(event.width ?? 10),
          color: String(event.color ?? '#2dd4bf'),
          followOwnerAim: false,
          trackRate: 0,
          remainingTime: dur,
          maxTime: dur,
          tickInterval: 99,
          tickTimer: 99,
          ticksRemaining: 0,
          damagePerTick: 0,
          knockbackPerTick: 0,
          x1: startX,
          y1: startY,
          x2: startX + Math.cos(Number(event.angle ?? 0)) * Number(event.length ?? 620),
          y2: startY + Math.sin(Number(event.angle ?? 0)) * Number(event.length ?? 620),
          hitting: false,
        };
        this.beams.push(beam);
        break;
      }
      case 'coop_player_down': {
        const peer = this.coopPeers.get(fromId);
        if (peer && peer.alive) {
          peer.alive = false;
          peer.hp = 0;
          this.spawnBurst(peer.x, peer.y, '#ef4444', 18);
          this.spawnFloatingText(peer.x, peer.y - 54, `💀 ${peer.name} ПОВЕРЖЕН`, '#f87171', true);
          if (this.isCoopHost) this.checkCoopAllPlayersDown();
        }
        break;
      }
      case 'tvman_core_charge': {
        // Spawn purple core energy projectile coming towards me
        const sender = this.coopPeers.get(fromId);
        const startX = sender ? sender.x : this.ex;
        const startY = sender ? sender.y : this.ey;
        const chargeAngle = Math.atan2(this.py - startY, this.px - startX);
        this.projectiles.push({
          fromPlayer: true,
          visualOnly: true,
          x: startX,
          y: startY,
          vx: Math.cos(chargeAngle) * 950,
          vy: Math.sin(chargeAngle) * 950,
          radius: 22,
          damage: 0,
          knockback: 0,
          color: '#c084fc',
          coreColor: '#38bdf8',
          life: 1.5,
          kind: 'orb',
        });

        // If teammate used Core Charge, check if my character can be charged
        const ineligibleChars = new Set(['executioner', 'mafia', 'injured_speakerman', 'clockman']);
        if (!ineligibleChars.has(this.charId)) {
          this.pCoreChargedByTvmanTimer = 10.0;
          this.sfx.shield();
          this.spawnBurst(this.px, this.py, '#38bdf8', 16);
          this.spawnFloatingText(this.px, this.py - 58, '⚡ ЯДРО ЗАРЯЖЕНО TV MAN (УРОН ×2, КД -35%)!', '#38bdf8', true);
        }
        break;
      }
      case 'coop_match_end': {
        if (this.coopMatchEnded) break;
        const outcome: 'VICTORY' | 'DEFEAT' = event.outcome === 'VICTORY' ? 'VICTORY' : 'DEFEAT';
        if (outcome === 'VICTORY') {
          this.eHp = 0;
          if (typeof event.secretVictory === 'boolean') {
            this.eDoomSecretFight = event.secretVictory;
          }
        }
        if (Array.isArray(event.scoreboard)) {
          this.coopFinalScoreboard = event.scoreboard.map((s: any) => ({
            id: String(s.id || ''),
            name: String(s.name || 'Боец'),
            character: (CHARACTERS[s.character as CharacterId] ? s.character : 'videotaper') as CharacterId,
            damageDealt: Math.round(Number(s.damageDealt || 0)),
            alive: Boolean(s.alive),
            isHost: Boolean(s.isHost),
          }));
        }
        if (typeof event.infiniteWave === 'number') {
          this.infiniteWave = Math.max(1, Math.round(event.infiniteWave));
        }
        this.coopMatchEnded = true;
        this.finishBattle(outcome);
        break;
      }
    }
  }

  public removeCoopPlayer(playerId: string, playerName?: string) {
    if (!this.isCoopMode) return;
    const peer = this.coopPeers.get(playerId);
    if (peer) {
      this.coopPeers.delete(playerId);
      this.spawnFloatingText(peer.x, peer.y - 45, `${playerName || peer.name} вышел`, '#fbbf24');
    }
    if (this.isCoopHost && this.running) {
      this.checkCoopAllPlayersDown();
    }
    this.emitHud();
  }

  public promoteToCoopHost() {
    if (!this.isCoopMode || this.isCoopHost) return;
    this.isCoopHost = true;
    for (const p of this.projectiles) this.coopSyncedHazards.add(p);
    for (const b of this.beams) this.coopSyncedHazards.add(b);
    for (const t of this.telegraphs) this.coopSyncedHazards.add(t);
    for (const a of this.acidPools) this.coopSyncedHazards.add(a);
    this.coopAiTargetId = this.coopMyId;
    this.coopAiRetargetTimer = 0.5;
    this.spawnFloatingText(this.px, this.py - 70, '👑 ВЫ СТАЛИ ХОСТОМ', '#fde047', true);
    if (this.running) {
      this.checkCoopAllPlayersDown();
    }
    this.emitHud();
  }

  private buildCoopScoreboard(): CoopScoreEntry[] {
    const entries: CoopScoreEntry[] = [
      {
        id: this.coopMyId,
        name: this.coopMyName,
        character: this.charId,
        damageDealt: Math.round(this.damageDealt),
        alive: !this.coopDowned && this.pHp > 0,
        isHost: this.isCoopHost,
      },
    ];
    for (const peer of this.coopPeers.values()) {
      entries.push({
        id: peer.id,
        name: peer.name,
        character: peer.character,
        damageDealt: Math.round(peer.damageDealt),
        alive: peer.alive && peer.hp > 0,
        isHost: peer.isHost,
      });
    }
    entries.sort((a, b) => b.damageDealt - a.damageDealt);
    return entries;
  }

  private handleLocalCoopDowned() {
    if (!this.isCoopMode || this.coopDowned || this.coopMatchEnded) return;
    this.coopDowned = true;
    this.pHp = 0;
    this.pShield = 0;
    this.pMafiaAcidSprayActive = false;
    this.pMafiaLasersActive = false;
    this.pMafiaSpinTimer = 0;
    this.pMafiaSpamPairsLeft = 0;
    this.releaseUscReflect(false);
    this.stopUscLaser(false);
    this.pUscSoundBlastTimer = 0;
    this.pUscGrabTimer = 0;
    this.pUscPushTimer = 0;
    for (let i = this.beams.length - 1; i >= 0; i--) {
      if (this.beams[i].tag === 'mafia_claw_lasers' || this.beams[i].tag === 'usc_triple_laser') {
        this.beams.splice(i, 1);
      }
    }
    this.clearInputs();
    this.sfx.defeat();
    this.spawnBurst(this.px, this.py, '#ef4444', 26);
    this.spawnFloatingText(this.px, this.py - 56, '💀 ВЫ ПОВЕРЖЕНЫ', '#f87171', true);
    this.onCoopEvent?.({ kind: 'coop_player_down' });
    if (this.isCoopHost) {
      this.checkCoopAllPlayersDown();
    }
    this.emitHud();
  }

  private checkCoopAllPlayersDown() {
    if (!this.isCoopMode || !this.isCoopHost || !this.running || this.coopMatchEnded) return;
    const localAlive = !this.coopDowned && this.pHp > 0;
    let peerAlive = false;
    for (const peer of this.coopPeers.values()) {
      if (peer.alive && peer.hp > 0) {
        peerAlive = true;
        break;
      }
    }
    if (!localAlive && !peerAlive) {
      this.finishBattle('DEFEAT');
    }
  }

  private pickCoopBossTarget(): { id: string; x: number; y: number; radius: number; scale: number; isDashing: boolean } | null {
    const candidates: Array<{ id: string; x: number; y: number; radius: number; scale: number; isDashing: boolean; dist: number }> = [];
    if (
      !this.coopDowned &&
      this.pHp > 0 &&
      !(this.charId === 'gt5' && this.pGt5InvisibleTimer > 0) &&
      !(this.charId === 'drillman' && this.pDrillBurrowTimer > 0)
    ) {
      candidates.push({
        id: this.coopMyId,
        x: this.px,
        y: this.py,
        radius: this.pRadius,
        scale: this.pScaleMultiplier,
        isDashing: this.pDashTimer > 0,
        dist: Math.hypot(this.px - this.ex, this.py - this.ey),
      });
    }
    for (const peer of this.coopPeers.values()) {
      if (!peer.alive || peer.hp <= 0) continue;
      if (peer.character === 'gt5' && peer.gt5Invisible) continue;
      if (peer.character === 'drillman' && peer.drillBurrowed) continue;
      const hDef = CHARACTERS[peer.character] ?? CHARACTERS.videotaper;
      candidates.push({
        id: peer.id,
        x: peer.x,
        y: peer.y,
        radius: hDef.radius,
        scale: peer.scaleMultiplier || 1,
        isDashing: peer.isDashing,
        dist: Math.hypot(peer.x - this.ex, peer.y - this.ey),
      });
    }
    if (candidates.length === 0) return null;
    const current = candidates.find((c) => c.id === this.coopAiTargetId);
    if (current && this.coopAiRetargetTimer > 0) return current;
    this.coopAiRetargetTimer = 2.6 + Math.random() * 1.4;
    candidates.sort((a, b) => a.dist - b.dist);
    const chosen = candidates.length > 1 && Math.random() < 0.35
      ? candidates[Math.floor(Math.random() * Math.min(3, candidates.length))]
      : candidates[0];
    this.coopAiTargetId = chosen.id;
    return chosen;
  }

  private applyCoopAuthoritativeDamage(
    targetKey: TargetKey,
    amount: number,
    kbx: number,
    kby: number,
    color: string
  ) {
    if (!this.running || this.coopMatchEnded) return;
    if (targetKey.startsWith('inf:')) {
      const id = targetKey.slice(4);
      const en = this.infiniteEnemies.find((e) => e.id === id);
      if (!en || en.hp <= 0) return;
      en.hp = Math.max(0, en.hp - amount);
      en.vx += kbx * 0.45;
      en.vy += kby * 0.45;
      en.hitFlash = 0.14;
      this.spawnBurst(en.x, en.y, color, 5);
      this.handleInfiniteEnemyPostDamage(en);
      return;
    }
    if (this.enemyId === 'astroufo' && this.eAstroPhase === 'cutscene') return;
    if (this.enemyId === 'infected_speakerman' && this.eInfectedPhase === 'cutscene') return;
    if (this.enemyId === 'astroduchess' && this.eDuchessPhase === 'cutscene') return;

    if (targetKey.startsWith('screen')) {
      if (!this.isWatchmanActiveBoss() || this.eDoomPhase !== 'cyan_stun') return;
      const sc = this.eDoomScreens.find((s) => s.key === targetKey);
      if (!sc || !sc.alive || sc.hp <= 0) return;
      sc.hp = Math.max(0, sc.hp - amount);
      sc.hitFlash = 0.12;
      this.spawnBurst(sc.x, sc.y, color, 5);
      if (sc.hp <= 0) {
        sc.alive = false;
        this.sfx.explosion(0.35);
        this.spawnBurst(sc.x, sc.y, '#ef4444', 22);
        const remaining = this.eDoomScreens.filter((s) => s.alive).length;
        this.spawnFloatingText(
          sc.x,
          sc.y - sc.radius - 28,
          remaining > 0 ? `📺 ЭКРАН СЛОМАН! (${4 - remaining}/4)` : '📺 ВСЕ ЭКРАНЫ СЛОМАНЫ!',
          '#38bdf8',
          true
        );
        if (remaining === 0) {
          this.triggerDoomOutroChoice();
        }
      }
      return;
    }

    if (targetKey === 'ally') {
      if (!this.allyActive || this.allyHp <= 0) return;
      this.allyHp = Math.max(0, this.allyHp - amount);
      this.allyVx += kbx * 0.45;
      this.allyVy += kby * 0.45;
      this.allyHitFlash = 0.1;
      this.spawnBurst(this.allyEx, this.allyEy, color, 5);
      if (this.allyHp <= 0) {
        this.sfx.explosion(0.36);
        const isDuchess = this.allyEnemyId === 'astroduchess';
        this.spawnBurst(this.allyEx, this.allyEy, isDuchess ? '#ef4444' : '#fb923c', 26);
        this.spawnFloatingText(
          this.allyEx,
          this.allyEy - 60,
          isDuchess ? 'ASTRO DUCHESS ПОВЕРЖЕНА!' : 'ASTRO DETEINER ПОВЕРЖЕН!',
          isDuchess ? '#ef4444' : '#fb923c',
          true
        );
        if (this.eHp <= 0) this.finishBattle('VICTORY');
      }
      return;
    }

    if (this.eHp <= 0) return;
    if (this.enemyId === 'watchman' && this.eDoomPhase !== 'combat') return;
    if (
      (this.enemyId === 'astrojuggernaut' || this.enemyId === 'astroduchess') &&
      this.eShieldHp > 0
    ) {
      const absorbed = Math.min(this.eShieldHp, amount);
      this.eShieldHp -= absorbed;
      amount -= absorbed;
      if (amount <= 0) {
        this.eHitFlash = 0.08;
        return;
      }
    }
    this.eHp = Math.max(0, this.eHp - amount);
    const kbScale = this.enemyId === 'watchman' ? 0.2 : 0.45;
    this.evx += kbx * kbScale;
    this.evy += kby * kbScale;
    this.eHitFlash = 0.1;
    this.spawnBurst(this.ex, this.ey, color, 5);

    const doomThreshold = Math.round(2500 * this.coopBossHpMult);
    if (this.enemyId === 'watchman' && !this.eDoomFinaleTriggered && this.eHp <= doomThreshold) {
      this.eHp = Math.max(1, this.eHp);
      this.startDoomFinale();
      return;
    }

    if (this.eHp <= 0) {
      if (this.enemyId === 'astroufo' && this.eAstroPhase === 'phase1') {
        this.startAstroCutscene();
        return;
      }
      if (this.enemyId === 'astroufo' && this.eAstroPhase === 'phase2') {
        this.sfx.explosion(0.32);
        this.spawnBurst(this.ex, this.ey, '#ef4444', 24);
        this.spawnFloatingText(this.ex, this.ey - 60, 'СЛОМАННЫЙ UFO ПОВЕРЖЕН!', '#ef4444', true);
        if (!this.allyActive || this.allyHp <= 0) this.finishBattle('VICTORY');
        return;
      }
      if (this.enemyId === 'infected_speakerman' && this.eInfectedPhase === 'phase1') {
        this.startInfectedCutscene();
        return;
      }
      if (this.enemyId === 'astroduchess' && this.eDuchessPhase === 'phase1') {
        this.startDuchessCutscene();
        return;
      }
      if (this.enemyId === 'watchman' && this.eDoomSecretFight) {
        this.sfx.explosion(0.35);
        this.spawnBurst(this.ex, this.ey, '#f97316', 26);
        this.spawnFloatingText(this.ex, this.ey - 60, 'WATCH MAN OF DOOM ПОВЕРЖЕН!', '#f97316', true);
        if (!this.allyActive || this.allyHp <= 0) this.finishBattle('VICTORY');
        return;
      }
      this.finishBattle('VICTORY');
    }
  }

  private broadcastNewCoopEnemyHazards() {
    if (!this.isCoopMode || !this.isCoopHost || this.coopPeers.size === 0) return;
    for (const p of this.projectiles) {
      if (p.fromPlayer || this.coopSyncedHazards.has(p)) continue;
      this.coopSyncedHazards.add(p);
      this.onCoopEvent?.({
        kind: 'coop_hazard',
        hType: 'proj',
        data: {
          x: Math.round(p.x),
          y: Math.round(p.y),
          vx: Math.round(p.vx),
          vy: Math.round(p.vy),
          radius: p.radius,
          damage: p.damage,
          knockback: p.knockback,
          color: p.color,
          coreColor: p.coreColor,
          life: Number(p.life.toFixed(2)),
          splashRadius: p.splashRadius,
          kind: p.kind,
          spinAngle: p.spinAngle,
          uncatchableByDetainer: p.uncatchableByDetainer,
        },
      });
    }
    for (const pool of this.acidPools) {
      if (pool.fromPlayer) continue;
      if (this.coopSyncedHazards.has(pool)) continue;
      this.coopSyncedHazards.add(pool);
      this.onCoopEvent?.({
        kind: 'coop_hazard',
        hType: 'acid',
        data: {
          x: Math.round(pool.x),
          y: Math.round(pool.y),
          radius: pool.radius,
          life: Number(pool.life.toFixed(2)),
        },
      });
    }
    for (const tl of this.telegraphs) {
      if (this.coopSyncedHazards.has(tl)) continue;
      this.coopSyncedHazards.add(tl);
      this.onCoopEvent?.({
        kind: 'coop_hazard',
        hType: 'telegraph',
        data: {
          x1: Math.round(tl.x1),
          y1: Math.round(tl.y1),
          x2: Math.round(tl.x2),
          y2: Math.round(tl.y2),
          color: tl.color,
          life: Number(tl.life.toFixed(2)),
          maxLife: Number(tl.maxLife.toFixed(2)),
        },
      });
    }
    for (const b of this.beams) {
      if (b.fromPlayer || this.coopSyncedHazards.has(b)) continue;
      this.coopSyncedHazards.add(b);
      const infEn = b.infSourceId ? this.infiniteEnemies.find((e) => e.id === b.infSourceId) : undefined;
      const distMain = Math.hypot(b.x1 - this.ex, b.y1 - this.ey);
      const distAlly = this.allyActive ? Math.hypot(b.x1 - this.allyEx, b.y1 - this.allyEy) : Infinity;
      const fromAlly = !infEn && distAlly < distMain;
      const originBaseX = infEn ? infEn.x : fromAlly ? this.allyEx : this.ex;
      const originBaseY = infEn ? infEn.y : fromAlly ? this.allyEy : this.ey;
      this.onCoopEvent?.({
        kind: 'coop_hazard',
        hType: 'beam',
        data: {
          fromAlly,
          infId: b.infSourceId,
          ox: Math.round(b.x1 - originBaseX),
          oy: Math.round(b.y1 - originBaseY),
          emitterIndex: b.emitterIndex,
          angle: Number(b.angle.toFixed(3)),
          length: Math.round(b.length),
          width: b.width,
          color: b.color,
          trackRate: b.trackRate,
          remainingTime: Number(b.remainingTime.toFixed(2)),
          maxTime: Number(b.maxTime.toFixed(2)),
          tickInterval: b.tickInterval,
          ticksRemaining: b.ticksRemaining,
          damagePerTick: b.damagePerTick,
          knockbackPerTick: b.knockbackPerTick,
          x1: Math.round(b.x1),
          y1: Math.round(b.y1),
          x2: Math.round(b.x2),
          y2: Math.round(b.y2),
          slowAmount: b.slowAmount,
        },
      });
    }
  }

  private getCoopPeerSpriteOpts(peer: CoopRemotePlayer): SpriteRenderOptions {
    return {
      angle: peer.angle,
      time: this.time,
      walkPhase: peer.walkPhase,
      isMoving: peer.isMoving,
      hitFlash: peer.hitFlash,
      shieldRatio: peer.maxShield > 0 ? peer.shield / peer.maxShield : 0,
      attackSwing: peer.swing,
      attackKind: peer.attackKind,
      castAnim: peer.castAnim,
      isFlaming: peer.isFlaming,
      isDashing: peer.isDashing,
      articulatedKnees: this.articulatedKnees,
      scaleMultiplier: peer.scaleMultiplier,
      soundScreenActive: peer.soundScreenActive,
      rtxActive: peer.rtxActive,
      coreLaserActive: peer.coreLaserActive,
      stompProgress: peer.stompProgress,
      titanBattleMode: peer.character === 'titan' && peer.titanBattleMode,
      titanRushActive: peer.character === 'titan' && peer.titanRushActive,
      titanHammerSpin: peer.character === 'titan' && peer.titanHammerSpin,
      titanHammerThrown: peer.character === 'titan' && peer.titanHammerThrown,
      execScytheThrown: peer.character === 'executioner' && peer.execScytheThrown,
      execScytheBroken: peer.character === 'executioner' && peer.execScytheBroken,
      execAstroSpeedActive: peer.character === 'executioner' && peer.execAstroSpeedActive,
      execEnergyBlockActive: peer.character === 'executioner' && peer.execEnergyBlockActive,
      tvmanScreenMode: peer.character === 'tvman' ? peer.tvmanScreenMode : undefined,
      tvmanSwordLost: peer.character === 'tvman' && peer.tvmanSwordLost,
      tvmanScreenActive: peer.character === 'tvman' && peer.tvmanScreenActive,
      tvmanCoreLaserActive: peer.character === 'tvman' && peer.tvmanCoreLaserActive,
      tvmanSpinActive: peer.character === 'tvman' && peer.tvmanSpinActive,
      tvmanClawAbsorb: peer.tvmanClawAbsorb,
      speakerCoreLaserActive:
        (peer.character === 'speakerman' || peer.character === 'injured_speakerman') &&
        peer.speakerCoreLaserActive,
      speakerJetpackActive: peer.character === 'speakerman' && peer.speakerJetpackActive,
      speakerSpinActive:
        (peer.character === 'speakerman' || peer.character === 'injured_speakerman') &&
        peer.speakerSpinActive,
      speakerSoundBlastProgress: peer.speakerSoundBlastProgress,
      speakerKnifeMissing: peer.speakerKnifeMissing,
      injuredAbsorbActive: peer.injuredAbsorbActive,
      injuredHeldOrb: peer.injuredHeldOrb,
      mafiaAcidSprayActive: peer.character === 'mafia' && peer.mafiaAcidSprayActive,
      mafiaLasersActive: peer.character === 'mafia' && peer.mafiaLasersActive,
      mafiaSpinActive: peer.character === 'mafia' && peer.mafiaSpinActive,
      upgradeScientistReflectActive: peer.character === 'upgrade_scientist' && peer.uscReflectActive,
      upgradeScientistLaserActive: peer.character === 'upgrade_scientist' && peer.uscLaserActive,
      upgradeScientistGrabActive: peer.character === 'upgrade_scientist' && peer.uscGrabActive,
      gt5BattleMode: peer.character === 'gt5' && peer.gt5BattleMode,
      gt5Invisible: peer.character === 'gt5' && peer.gt5Invisible,
      gt5HideLeftArm: peer.character === 'gt5' && peer.gt5HideLeftArm,
      gt5HideRightArm: peer.character === 'gt5' && peer.gt5HideRightArm,
      gt5LaserActive: peer.character === 'gt5' && peer.gt5LaserActive,
      gt5ShieldRushActive: peer.character === 'gt5' && peer.gt5ShieldRushActive,
      gt5SlamPhase: peer.character === 'gt5' ? peer.gt5SlamPhase : 0,
      drillBurrowed: peer.character === 'drillman' && peer.drillBurrowed,
      drillPunching: peer.character === 'drillman' && peer.attackKind === 'drill_punch' && peer.swing > 0,
      drillCoreBeamActive: peer.character === 'drillman' && peer.attackKind === 'drill_core_beam' && peer.castAnim > 0,
      wmTvSlamProgress: peer.character === 'watchman_tvman' ? peer.wmTvSlamProgress : 0,
      wmTvBlasterAnim: peer.character === 'watchman_tvman' ? peer.wmTvBlasterAnim : 0,
      wmTvCoreBeamActive: peer.character === 'watchman_tvman' && peer.wmTvCoreBeamActive,
      wmTvRedScreenActive: peer.character === 'watchman_tvman' && peer.wmTvRedScreenActive,
      wmTvClawsOut: peer.character === 'watchman_tvman' && peer.wmTvClawsOut,
    };
  }

  private pushPlayerProjectile(p: Projectile) {
    this.projectiles.push(p);
    if (this.isPvpMode && p.fromPlayer) {
      this.onPvpEvent?.({
        kind: 'visual_projectile',
        x: p.x,
        y: p.y,
        vx: p.vx,
        vy: p.vy,
        radius: p.radius,
        damage: p.damage,
        color: p.color,
        coreColor: p.coreColor,
        life: p.life,
        splashRadius: p.splashRadius,
        projKind: p.kind,
        spinAngle: p.spinAngle,
      });
    } else if (this.isCoopMode && p.fromPlayer && !p.visualOnly && this.coopPeers.size > 0) {
      this.onCoopEvent?.({
        kind: 'coop_visual_proj',
        x: Math.round(p.x),
        y: Math.round(p.y),
        vx: Math.round(p.vx),
        vy: Math.round(p.vy),
        radius: p.radius,
        color: p.color,
        coreColor: p.coreColor,
        life: Number(p.life.toFixed(2)),
        projKind: p.kind,
        spinAngle: p.spinAngle,
      });
    }
  }

  private getOpponentHeroSpriteOpts(): SpriteRenderOptions {
    return {
      angle: this.eAngle,
      time: this.time,
      walkPhase: this.oppWalkPhase,
      isMoving: this.oppIsMoving,
      hitFlash: this.eHitFlash,
      shieldRatio: this.oppMaxShield > 0 ? this.oppShield / this.oppMaxShield : 0,
      attackSwing: this.oppSwing,
      attackKind: this.oppAttackKind,
      castAnim: this.oppCastAnim,
      isFlaming: this.oppIsFlaming,
      isDashing: this.oppIsDashing,
      articulatedKnees: this.articulatedKnees,
      scaleMultiplier: this.oppScaleMultiplier,
      soundScreenActive: this.oppSoundScreenActive,
      rtxActive: this.oppRtxActive,
      coreLaserActive: this.oppCoreLaserActive,
      stompProgress: this.oppStompProgress,
      titanBattleMode: this.pvpOpponentCharId === 'titan' && this.oppTitanBattleMode,
      titanRushActive: this.pvpOpponentCharId === 'titan' && this.oppTitanRushActive,
      titanHammerSpin: this.pvpOpponentCharId === 'titan' && this.oppTitanHammerSpinTimer > 0,
      titanHammerThrown: this.pvpOpponentCharId === 'titan' && this.oppTitanHammerThrown,
      execScytheThrown: this.pvpOpponentCharId === 'executioner' && this.oppExecScytheThrown,
      execScytheBroken: this.pvpOpponentCharId === 'executioner' && this.oppExecScytheBroken,
      execAstroSpeedActive: this.pvpOpponentCharId === 'executioner' && this.oppExecAstroSpeedActive,
      execEnergyBlockActive: this.pvpOpponentCharId === 'executioner' && this.oppExecEnergyBlockActive,
      tvmanSwordLost: this.pvpOpponentCharId === 'tvman' && this.oppTvmanSwordLost,
      tvmanScreenMode: this.pvpOpponentCharId === 'tvman' ? (this.oppTvmanScreenMode || 'red') : 'red',
      tvmanScreenActive: this.pvpOpponentCharId === 'tvman' && this.oppTvmanScreenActive,
      tvmanCoreLaserActive: this.pvpOpponentCharId === 'tvman' && this.oppTvmanCoreLaserActive,
      tvmanSpinActive: this.pvpOpponentCharId === 'tvman' && this.oppTvmanSpinActive,
      tvmanClawAbsorb:
        this.pvpOpponentCharId === 'tvman' ||
        this.pvpOpponentCharId === 'injured_tvman' ||
        this.pvpOpponentCharId === 'watchman_tvman'
          ? this.oppTvmanClawAbsorb
          : 0,
      speakerCoreLaserActive: (this.pvpOpponentCharId === 'speakerman' || this.pvpOpponentCharId === 'injured_speakerman') && this.oppSpeakerCoreLaserActive,
      speakerJetpackActive: (this.pvpOpponentCharId === 'speakerman' || this.pvpOpponentCharId === 'injured_speakerman') && this.oppSpeakerJetpackActive,
      speakerSpinActive: (this.pvpOpponentCharId === 'speakerman' || this.pvpOpponentCharId === 'injured_speakerman') && this.oppSpeakerSpinActive,
      speakerSoundBlastProgress: (this.pvpOpponentCharId === 'speakerman' || this.pvpOpponentCharId === 'injured_speakerman' || this.pvpOpponentCharId === 'upgrade_scientist') ? this.oppSpeakerSoundBlastProgress : 0,
      speakerKnifeMissing: (this.pvpOpponentCharId === 'speakerman' || this.pvpOpponentCharId === 'injured_speakerman') && this.oppSpeakerKnifeMissing,
      injuredAbsorbActive: this.pvpOpponentCharId === 'injured_tvman' && this.oppInjuredAbsorbActive,
      injuredHeldOrb: this.pvpOpponentCharId === 'injured_tvman' ? this.oppInjuredHeldOrb : null,
      mafiaAcidSprayActive: this.pvpOpponentCharId === 'mafia' && this.oppMafiaAcidSprayActive,
      mafiaLasersActive: this.pvpOpponentCharId === 'mafia' && this.oppMafiaLasersActive,
      mafiaSpinActive: this.pvpOpponentCharId === 'mafia' && this.oppMafiaSpinActive,
      upgradeScientistReflectActive: this.pvpOpponentCharId === 'upgrade_scientist' && this.oppUscReflectActive,
      upgradeScientistLaserActive: this.pvpOpponentCharId === 'upgrade_scientist' && this.oppUscLaserActive,
      upgradeScientistGrabActive: this.pvpOpponentCharId === 'upgrade_scientist' && this.oppUscGrabActive,
      gt5BattleMode: this.pvpOpponentCharId === 'gt5' && this.oppGt5BattleMode,
      gt5Invisible: this.pvpOpponentCharId === 'gt5' && this.oppGt5Invisible,
      gt5HideLeftArm: this.pvpOpponentCharId === 'gt5' && this.oppGt5HideLeftArm,
      gt5HideRightArm: this.pvpOpponentCharId === 'gt5' && this.oppGt5HideRightArm,
      gt5LaserActive: this.pvpOpponentCharId === 'gt5' && this.oppGt5LaserActive,
      gt5ShieldRushActive: this.pvpOpponentCharId === 'gt5' && this.oppGt5ShieldRushActive,
      gt5SlamPhase: this.pvpOpponentCharId === 'gt5' ? this.oppGt5SlamPhase : 0,
      drillBurrowed: this.pvpOpponentCharId === 'drillman' && this.oppDrillBurrowed,
      drillPunching:
        this.pvpOpponentCharId === 'drillman' &&
        this.oppAttackKind === 'drill_punch' &&
        this.oppSwing > 0,
      drillCoreBeamActive:
        this.pvpOpponentCharId === 'drillman' &&
        this.oppAttackKind === 'drill_core_beam' &&
        this.oppCastAnim > 0,
      wmTvSlamProgress: this.pvpOpponentCharId === 'watchman_tvman' ? this.oppWmTvSlamProgress : 0,
      wmTvBlasterAnim: this.pvpOpponentCharId === 'watchman_tvman' ? this.oppWmTvBlasterAnim : 0,
      wmTvCoreBeamActive: this.pvpOpponentCharId === 'watchman_tvman' && this.oppWmTvCoreBeamActive,
      wmTvRedScreenActive: this.pvpOpponentCharId === 'watchman_tvman' && this.oppWmTvRedScreenActive,
      wmTvClawsOut: this.pvpOpponentCharId === 'watchman_tvman' && this.oppWmTvClawsOut,
      alphaOverride: this.pvpOpponentCharId === 'gt5' && this.oppGt5Invisible ? 0 : 1,
    };
  }

  public stop() {
    this.running = false;
    this.sfx.stopTvScreen(0.12);
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.emitHud(true);
  }

  public resize(width: number, height: number) {
    const isMobile =
      typeof window !== 'undefined' &&
      (window.innerWidth <= 768 || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent));
    const dpr = isMobile ? 1.0 : Math.min(window.devicePixelRatio || 1, 1.25);
    this.canvas.width = Math.max(1, Math.floor(width * dpr));
    this.canvas.height = Math.max(1, Math.floor(height * dpr));
    if (!this.running) {
      this.render();
    }
  }

  private getActiveSkillsForPlayer() {
    const hero = CHARACTERS[this.charId];
    if (this.charId === 'titan') {
      return this.pTitanBattleMode ? TITAN_BATTLE_SKILLS : TITAN_NORMAL_SKILLS;
    }
    if (this.charId === 'gt5') {
      return this.pGt5BattleMode ? GT5_BATTLE_SKILLS : GT5_NORMAL_SKILLS;
    }
    if (this.charId === 'executioner') {
      const skills = [...hero.skills];
      if (this.pExecScytheBroken || this.pExecScytheFlightState !== 'held') {
        skills[0] = EXECUTIONER_PUNCH_SKILL;
      }
      return skills;
    }
    if (this.charId === 'tvman') {
      const skills = [...hero.skills];
      if (this.pTvmanSwordLost) {
        skills[0] = TVMAN_HAND_SKILLS[0];
        skills[1] = TVMAN_HAND_SKILLS[1];
        skills[2] = TVMAN_HAND_SKILLS[2];
        skills[6] = TVMAN_HAND_SKILLS[6];
      }
      skills[4] = TVMAN_SCREEN_SKILLS[this.pTvmanScreenMode];
      if (this.pTvmanCoreNext === 'orb') {
        skills[5] = TVMAN_CORE_ORB_SKILL;
      }
      return skills;
    }
    return hero.skills;
  }

  public triggerSkill(slot: number, autoAimAtBoss = false) {
    if (!this.running) return;
    if (this.isCoopMode && this.coopDowned) return;
    if (
      (this.enemyId === 'astroufo' && this.eAstroPhase === 'cutscene') ||
      (this.enemyId === 'infected_speakerman' && this.eInfectedPhase === 'cutscene') ||
      (this.enemyId === 'astroduchess' && this.eDuchessPhase === 'cutscene') ||
      this.pBruteCutsceneActive
    ) return;
    if (this.isDoomPlayerLocked()) return;
    if (this.charId === 'brute' && slot === 4 && this.pBruteAssistUsed) return;
    const activeSkills = this.getActiveSkillsForPlayer();
    const activeCooldowns =
      this.charId === 'titan'
        ? this.pTitanBattleMode
          ? this.titanBattleCooldowns
          : this.titanNormalCooldowns
        : this.charId === 'gt5'
          ? this.pGt5BattleMode
            ? this.gt5BattleCooldowns
            : this.gt5NormalCooldowns
          : this.cooldowns;

    if (this.charId === 'speakerman') {
      if (this.pSpeakerJetpackTimer > 0 && slot !== 2 && slot !== 4) {
        this.spawnFloatingText(this.px, this.py - 56, 'ТОЛЬКО БЛАСТЕРЫ И ЯДРО!', '#fb923c');
        return;
      }
      if (slot === 2 && this.pSpeakerCoreLaserActive) {
        // Turn OFF infinite Core Laser immediately and start 5s cooldown
        this.pSpeakerCoreLaserActive = false;
        this.pSpeakerCoreLaserSfxTimer = 0;
        for (let i = this.beams.length - 1; i >= 0; i--) {
          if (this.beams[i].tag === 'speakerman_core') {
            this.beams.splice(i, 1);
          }
        }
        activeCooldowns[2] = activeSkills[2].cooldown;
        this.cooldowns = [...activeCooldowns];
        this.spawnFloatingText(this.px, this.py - 56, '🔴 ЛАЗЕР ЯДРА ВЫКЛ', '#f87171');
        this.emitHud();
        return;
      }
      if (slot === 3 && this.pSpeakerSoundBlastTimer > 0) return;
      if (slot === 5 && this.pSpeakerSpinTimer > 0) return;
    }

    if (this.charId === 'injured_speakerman') {
      if (slot === 2 && this.pInjuredSpeakerCoreActive) {
        this.stopInjuredSpeakermanCoreLaser(true);
        return;
      }
      if (
        this.pInjuredSpeakerStabLeapTimer > 0 ||
        this.pInjuredSpeakerSoundBlastTimer > 0 ||
        this.pInjuredSpeakerSpinTimer > 0
      ) {
        return;
      }
      if (slot === 6 && this.pInjuredSpeakerRushTimer > 0) return;
    }

    if (this.charId === 'mafia') {
      if (slot === 1 && this.pMafiaAcidSprayActive) {
        this.pMafiaAcidSprayActive = false;
        this.pMafiaAcidSpraySfxTimer = 0;
        this.spawnFloatingText(this.px, this.py - 56, '🧪 СПРЕЙ ВЫКЛ', '#a3e635');
        this.emitHud();
        return;
      }
      if (slot === 4 && this.pMafiaLasersActive) {
        this.pMafiaLasersActive = false;
        this.pMafiaLasersSfxTimer = 0;
        for (let i = this.beams.length - 1; i >= 0; i--) {
          if (this.beams[i].tag === 'mafia_claw_lasers') {
            this.beams.splice(i, 1);
          }
        }
        this.spawnFloatingText(this.px, this.py - 56, '⚡ ЛАЗЕРЫ ВЫКЛ', '#facc15');
        this.emitHud();
        return;
      }
      if (slot === 5 && this.pMafiaSpinTimer > 0) return;
    }

    if (this.charId === 'upgrade_scientist') {
      if (slot === 1 && this.pUscReflectActive) {
        this.releaseUscReflect(true);
        return;
      }
      if (slot === 2 && this.pUscLaserActive) {
        this.stopUscLaser(true);
        return;
      }
      if (this.pUscSoundBlastTimer > 0 || this.pUscGrabTimer > 0) {
        return;
      }
      if (slot === 4 && this.mafiaSummons.length >= 3) {
        this.spawnFloatingText(this.px, this.py - 56, '🕶️ МАКСИМУМ МАФИЙ (3/3)!', '#a3e635', true);
        return;
      }
    }

    if (this.charId === 'gt5') {
      if (this.pGt5MissMeTimer > 0 || this.pGt5SlamTimer > 0 || this.pGt5ShieldRushTimer > 0) {
        return;
      }
      if (!this.pGt5BattleMode && slot === 3 && this.pGt5LaserActive) {
        this.stopGt5Lasers(true);
        return;
      }
      if (this.pGt5BattleMode && slot === 3 && this.pGt5LaserActive) {
        this.stopGt5Lasers(true);
        return;
      }
      if (this.pGt5BattleMode && slot === 2 && this.pGt5InvisibleTimer > 0) {
        this.stopGt5Invisibility(true);
        return;
      }
      if (!this.pGt5BattleMode && slot === 5 && this.pGt5ArmsDetached) {
        this.recallGt5Arms(true);
        return;
      }
    }

    if (this.charId === 'drillman' && this.pDrillBurrowTimer > 0 && (slot === 0 || slot === 1)) {
      this.spawnFloatingText(this.px, this.py - 56, '⛏️ ПОД ЗЕМЛЁЙ!', '#fb923c');
      return;
    }

    if (this.charId === 'injured_titan') {
      if (this.pInjuredTitanYouAreMineTimer > 0) return;
      if (slot === 1 && this.pInjuredTitanDualLaserActive) {
        this.pInjuredTitanDualLaserActive = false;
        this.pInjuredTitanDualLaserSfxTimer = 0;
        for (let i = this.beams.length - 1; i >= 0; i--) {
          if (this.beams[i].tag === 'injured_titan_dual') {
            this.beams.splice(i, 1);
          }
        }
        activeCooldowns[1] = activeSkills[1].cooldown;
        this.cooldowns = [...activeCooldowns];
        this.spawnFloatingText(this.px, this.py - 56, '⚡ ЛАЗЕРЫ ВЫКЛ', '#38bdf8');
        this.emitHud();
        return;
      }
      if (slot === 4 && this.pInjuredAbsorbActive) {
        if (this.pInjuredHeldOrb) {
          const nearestTarget = this.getNearestLivingTarget();
          const clawPos = getHeroHeadClawWorldPos(
            this.charId,
            this.px,
            this.py,
            this.pRadius * this.pScaleMultiplier,
            this.getPlayerSpriteOpts()
          );
          const throwAngle =
            this.autoAim
              ? Math.atan2(nearestTarget.y - clawPos.y, nearestTarget.x - clawPos.x)
              : this.mouseArena.active
                ? Math.atan2(this.mouseArena.y - this.py, this.mouseArena.x - this.px)
                : Math.atan2(nearestTarget.y - this.py, nearestTarget.x - this.px);
          this.pAngle = this.autoAim ? Math.atan2(nearestTarget.y - this.py, nearestTarget.x - this.px) : throwAngle;
          const held = this.pInjuredHeldOrb;
          this.pInjuredHeldOrb = null;
          this.pInjuredAbsorbActive = false;
          this.pInjuredAbsorbTime = 0;
          activeCooldowns[4] = activeSkills[4].cooldown;
          this.cooldowns = [...activeCooldowns];
          this.pAttackKind = 'orbs';
          this.pCastAnim = 1;
          this.sfx.orb();
          this.pushPlayerProjectile({
            fromPlayer: true,
            x: clawPos.x + Math.cos(throwAngle) * 14,
            y: clawPos.y + Math.sin(throwAngle) * 14,
            vx: Math.cos(throwAngle) * 780,
            vy: Math.sin(throwAngle) * 780,
            radius: Math.max(16, held.radius),
            damage: Math.max(40, held.damage),
            knockback: Math.max(280, held.knockback),
            color: held.color,
            coreColor: held.coreColor,
            life: 2.5,
            splashRadius: 95,
            kind: 'orb',
          });
          this.spawnBurst(clawPos.x, clawPos.y, held.color, 14);
          this.spawnFloatingText(
            this.px,
            this.py - 60,
            `💠 ВОЗВРАТ ОРБА (${Math.round(Math.max(40, held.damage))})!`,
            '#22d3ee',
            true
          );
          this.emitHud();
          return;
        }
        this.pInjuredAbsorbActive = false;
        this.pInjuredAbsorbTime = 0;
        activeCooldowns[4] = activeSkills[4].cooldown;
        this.cooldowns = [...activeCooldowns];
        this.spawnFloatingText(this.px, this.py - 56, '🌀 ПОГЛОЩЕНИЕ ВЫКЛ', '#22d3ee');
        this.emitHud();
        return;
      }
    }

    if (this.charId === 'injured_tvman') {
      if (slot === 2 && this.pInjuredAbsorbActive) {
        if (this.pInjuredHeldOrb) {
          const nearestTarget = this.getNearestLivingTarget();
          const clawPos = getHeroHeadClawWorldPos(
            this.charId,
            this.px,
            this.py,
            this.pRadius * this.pScaleMultiplier,
            this.getPlayerSpriteOpts()
          );
          const throwAngle =
            this.autoAim
              ? Math.atan2(nearestTarget.y - clawPos.y, nearestTarget.x - clawPos.x)
              : this.mouseArena.active
                ? Math.atan2(this.mouseArena.y - this.py, this.mouseArena.x - this.px)
                : Math.atan2(nearestTarget.y - this.py, nearestTarget.x - this.px);
          this.pAngle = this.autoAim ? Math.atan2(nearestTarget.y - this.py, nearestTarget.x - this.px) : throwAngle;
          const held = this.pInjuredHeldOrb;
          this.pInjuredHeldOrb = null;
          this.pInjuredAbsorbActive = false;
          this.pInjuredAbsorbTime = 0;
          activeCooldowns[2] = activeSkills[2].cooldown;
          this.cooldowns = [...activeCooldowns];
          this.pAttackKind = 'orbs';
          this.pCastAnim = 1;
          this.sfx.orb();
          this.pushPlayerProjectile({
            fromPlayer: true,
            x: clawPos.x + Math.cos(throwAngle) * 14,
            y: clawPos.y + Math.sin(throwAngle) * 14,
            vx: Math.cos(throwAngle) * 780,
            vy: Math.sin(throwAngle) * 780,
            radius: Math.max(16, held.radius),
            damage: Math.max(40, held.damage),
            knockback: Math.max(280, held.knockback),
            color: held.color,
            coreColor: held.coreColor,
            life: 2.5,
            splashRadius: 95,
            kind: 'orb',
          });
          this.spawnBurst(clawPos.x, clawPos.y, held.color, 14);
          this.spawnFloatingText(
            this.px,
            this.py - 60,
            `🟣 ВОЗВРАТ ОРБА (${Math.round(Math.max(40, held.damage))})!`,
            '#c084fc',
            true
          );
          this.emitHud();
          return;
        }
        this.pInjuredAbsorbActive = false;
        this.pInjuredAbsorbTime = 0;
        activeCooldowns[2] = activeSkills[2].cooldown;
        this.cooldowns = [...activeCooldowns];
        this.spawnFloatingText(this.px, this.py - 56, '🌀 ПОГЛОЩЕНИЕ ВЫКЛ', '#c084fc');
        this.emitHud();
        return;
      }
      if (slot === 3 && this.pTvmanCoreLaserTimer > 0) return;
    }

    if (this.charId === 'executioner' && slot === 5 && this.pExecEnergyBlockActive) {
      this.pExecEnergyBlockActive = false;
      if (this.pAttackKind === 'energy_block') this.pAttackKind = 'none';
      this.sfx.modeSwitch(false);
      this.spawnBurst(this.px, this.py, '#f87171', 10);
      this.spawnFloatingText(this.px, this.py - 58, '🛡️ ЭНЕРГО-БЛОК ВЫКЛ', '#fca5a5', true);
      this.emitHud();
      return;
    }

    if (this.charId === 'astro_speakerman') {
      if (slot === 4 && this.pAstroSpeakersDetached) {
        this.recallAstroSpeakers(true);
        return;
      }
      if (slot === 5 && this.pAstroCoreBeamTimer > 0) {
        this.stopAstroCoreBeam(true);
        return;
      }
      if (slot === 9 && this.pAstroReflectActive) {
        this.releaseAstroReflect(true);
        return;
      }
    }

    if (this.charId === 'astro_speakerman') {
      if (slot === 4 && this.pAstroSpeakersDetached) {
        this.recallAstroSpeakers(true);
        return;
      }
      if (slot === 5 && this.pAstroCoreBeamTimer > 0) {
        this.stopAstroCoreBeam(true);
        return;
      }
      if (slot === 9 && this.pAstroReflectActive) {
        this.releaseAstroReflect(true);
        return;
      }
    }

    if (slot < 0 || slot >= activeSkills.length) return;
    if (!Number.isFinite(activeCooldowns[slot]) || activeCooldowns[slot] > 0) return;

    if (this.charId === 'executioner') {
      if (
        (slot === 1 || slot === 2 || slot === 5) &&
        (this.pExecScytheBroken ||
          this.pExecScytheFlightState !== 'held' ||
          this.pExecScytheLaserWindup > 0 ||
          this.pExecScytheLaserTimer > 0)
      ) {
        if (this.pExecScytheBroken) {
          this.spawnFloatingText(this.px, this.py - 56, '💔 КОСА СЛОМАНА!', '#f87171');
        } else if (this.pExecScytheFlightState !== 'held') {
          this.spawnFloatingText(this.px, this.py - 56, 'КОСА В ПОЛЁТЕ!', '#f87171');
        }
        return;
      }
      if (slot !== 5 && this.pExecEnergyBlockActive) {
        this.spawnFloatingText(this.px, this.py - 56, 'ЭНЕРГО-БЛОК АКТИВЕН (C/6 ВЫКЛ)!', '#f87171');
        return;
      }
    }

    if (this.charId === 'tvman') {
      if (slot === 4 && this.pTvmanScreenTimer > 0) return;
      if (slot === 5 && this.pTvmanCoreLaserTimer > 0) return;
      if (slot === 1 && this.pTvmanSlamTimer > 0) return;
      if (slot === 6 && this.pTvmanPortalTimer > 0) return;
      if (slot === 7 && this.pTvmanAbsorbTimer > 0) return;
    }

    if (this.charId === 'watchman_tvman') {
      if (slot === 8 && this.pTvmanAbsorbTimer > 0) return;
    }

    if (this.charId === 'clockman' && slot === 5 && this.clockShurikens.length >= 6) {
      this.spawnFloatingText(this.px, this.py - 56, '✴️ ЛИМИТ СЮРИКЕНОВ (6/6)!', '#facc15', true);
      return;
    }

    if (this.charId === 'gt5') {
      if (this.pGt5ArmsDetached) {
        if ((!this.pGt5BattleMode && slot === 0) || (this.pGt5BattleMode && (slot === 0 || slot === 1))) {
          this.spawnFloatingText(this.px, this.py - 68, '🦾 СНАЧАЛА ВЕРНИТЕ РУКИ!', '#f87171', true);
          return;
        }
      } else {
        if ((!this.pGt5BattleMode && slot === 7) || (this.pGt5BattleMode && slot === 6)) {
          this.spawnFloatingText(this.px, this.py - 68, '🦾 СНАЧАЛА ОТСОЕДИНИТЕ РУКИ!', '#f87171', true);
          return;
        }
      }
    }

    if (this.charId === 'jeffrey') {
      if (this.pJeffreyInterfTimer > 0 || (slot === 0 && this.pJeffreyStompTimer > 0)) {
        return;
      }
    }

    if (this.charId === 'astro_speakerman') {
      if (slot === 0 && this.pAstroSpearMissingTimer > 0) {
        this.spawnFloatingText(this.px, this.py - 64, '🔱 НЕТ КОПЬЯ В РУКАХ!', '#f87171', true);
        return;
      }
      if (slot === 3 && this.pAstroSpeakersDetached) {
        this.spawnFloatingText(this.px, this.py - 64, '📡 КОЛОНКИ ОТСОЕДИНЕНЫ!', '#f87171', true);
        return;
      }
      if (slot === 3 && this.pAstroSoundBlastTimer > 0) return;
      if (slot === 8 && this.astroExecAllies.filter((e) => e.hp > 0 && e.phase !== 'leaving').length >= 2) {
        this.spawnFloatingText(this.px, this.py - 64, '⚔️ МАКСИМУМ 2 ПАЛАЧА!', '#fca5a5', true);
        return;
      }
      if (this.pAstroDropKickTimer > 0 || this.pAstroAirShotTimer > 0) return;
    }

    const skill = activeSkills[slot];
    // For Upgrade Titan Speaker Man Core Laser & Injured Titan TV Man Absorption & G-T 5.0 / Astro Titan Speaker Man toggles: cooldown starts on deactivate/throw
    if (this.charId === 'brute' && slot === 4) {
      activeCooldowns[4] = Infinity;
    } else if (
      !(this.charId === 'speakerman' && slot === 2) &&
      !(this.charId === 'injured_speakerman' && slot === 2) &&
      !(this.charId === 'injured_tvman' && slot === 2) &&
      !(this.charId === 'injured_titan' && (slot === 1 || slot === 4)) &&
      !(this.charId === 'mafia' && (slot === 1 || slot === 4)) &&
      !(this.charId === 'upgrade_scientist' && (slot === 1 || slot === 2)) &&
      !(this.charId === 'gt5' && !this.pGt5BattleMode && (slot === 3 || slot === 5)) &&
      !(this.charId === 'gt5' && this.pGt5BattleMode && (slot === 2 || slot === 3)) &&
      !(this.charId === 'astro_speakerman' && (slot === 4 || slot === 5 || slot === 9))
    ) {
      let effectiveCd = skill.cooldown;
      if (
        this.charId === 'watchman_tvman' &&
        slot === 2 &&
        hasMasteryPerk('watchman_tvman', getCharacterMasteryXp('watchman_tvman', this.charMastery), 100)
      ) {
        effectiveCd = 5.0;
      }
      activeCooldowns[slot] = effectiveCd;
    }
    this.cooldowns = [...activeCooldowns];

    const nearest = this.getNearestLivingTarget();
    const aimAngle =
      this.autoAim || autoAimAtBoss || !this.mouseArena.active
        ? Math.atan2(nearest.y - this.py, nearest.x - this.px)
        : Math.atan2(this.mouseArena.y - this.py, this.mouseArena.x - this.px);
    this.pAngle = aimAngle;

    const core = this.getPlayerCorePos();

    if (this.charId === 'videotaper') {
      if (slot === 0) {
        // Удар руками
        this.sfx.punch();
        this.pAttackKind = 'punch';
        this.pSwing = 1;
        this.spawnMeleeSlash(aimAngle, 130, '#2dd4bf', 28, 280, false);
      } else if (slot === 1) {
        // Лазеры рук (длительный ДПС-луч из бластеров обеих рук: 8 тиков по 2.75 = ровно 22 урона на луч, 44 суммарно)
        this.sfx.laser(0.85);
        this.pAttackKind = 'lasers';
        this.pCastAnim = 1;
        this.spawnSustainedBeam({
          fromPlayer: true,
          emitterIndex: 0,
          getOrigin: () =>
            getHeroLaserWorldOrigins(this.charId, this.px, this.py, this.pRadius, this.getPlayerSpriteOpts())[0],
          angle: aimAngle,
          length: 920,
          width: 13,
          color: '#2dd4bf',
          followOwnerAim: true,
          trackRate: 0,
          duration: 0.8,
          ticks: 8,
          damagePerTick: 2.75,
          knockbackPerTick: 12.5,
        });
        this.spawnSustainedBeam({
          fromPlayer: true,
          emitterIndex: 1,
          getOrigin: () =>
            getHeroLaserWorldOrigins(this.charId, this.px, this.py, this.pRadius, this.getPlayerSpriteOpts())[1],
          angle: aimAngle,
          length: 920,
          width: 13,
          color: '#5eead4',
          followOwnerAim: true,
          trackRate: 0,
          duration: 0.8,
          ticks: 8,
          damagePerTick: 2.75,
          knockbackPerTick: 12.5,
        });
      } else if (slot === 2) {
        // Бирюзовые шары ровно из ядра и обеих рук
        this.sfx.orb();
        this.pAttackKind = 'orbs';
        this.pCastAnim = 1;
        const hands = getHeroHandWorldPositions(this.charId, this.px, this.py, this.pRadius, this.getPlayerSpriteOpts());
        for (const spread of [-0.17, 0, 0.17]) {
          const isCenter = spread === 0;
          const origin = isCenter ? core : spread < 0 ? hands[0] : hands[1];
          const a = this.autoAim ? Math.atan2(nearest.y - origin.y, nearest.x - origin.x) : aimAngle + spread;
          this.pushPlayerProjectile({
            fromPlayer: true,
            x: origin.x + Math.cos(a) * 10,
            y: origin.y + Math.sin(a) * 10,
            vx: Math.cos(a) * 680,
            vy: Math.sin(a) * 680,
            radius: isCenter ? 14 : 11,
            damage: isCenter ? 22 : 16,
            knockback: 120,
            color: '#14f1d9',
            coreColor: '#ccfbf1',
            life: 2.0,
            kind: 'orb',
          });
        }
      } else {
        // Рывок ядра
        this.sfx.dash();
        this.pAttackKind = 'none';
        this.pDashTimer = 0.24;
        this.pDashVx = Math.cos(aimAngle) * 960;
        this.pDashVy = Math.sin(aimAngle) * 960;
        this.shockwaves.push({
          x: core.x,
          y: core.y,
          radius: 18,
          maxRadius: 155,
          color: '#2dd4bf',
          life: 0.28,
          maxLife: 0.28,
        });
        for (const t of this.getLivingTargets()) {
          const dist = Math.hypot(t.x - this.px, t.y - this.py);
          if (dist < 175) {
            this.damageTarget(t.key, 36, Math.cos(aimAngle) * 280, Math.sin(aimAngle) * 280, '#2dd4bf');
          }
        }
      }
    } else if (this.charId === 'brute') {
      if (slot === 0) {
        // Удар с отбросом
        this.sfx.punch();
        this.pAttackKind = 'smash';
        this.pSwing = 1;
        this.spawnMeleeSlash(aimAngle, 150, '#60a5fa', 40, 680, true);
      } else if (slot === 1) {
        // Синие шары ровно из пушек на руках (×1.5 урон = 37.5 за шар)
        this.sfx.orb();
        this.pAttackKind = 'orbs';
        this.pCastAnim = 1;
        const hands = getHeroHandWorldPositions(this.charId, this.px, this.py, this.pRadius, this.getPlayerSpriteOpts());
        for (const [idx, spread] of ([-0.1, 0.1] as const).entries()) {
          const origin = hands[idx] ?? core;
          const a = this.autoAim ? Math.atan2(nearest.y - origin.y, nearest.x - origin.x) : aimAngle + spread;
          this.pushPlayerProjectile({
            fromPlayer: true,
            x: origin.x + Math.cos(a) * 10,
            y: origin.y + Math.sin(a) * 10,
            vx: Math.cos(a) * 580,
            vy: Math.sin(a) * 580,
            radius: 15,
            damage: 37.5,
            knockback: 220,
            color: '#3b82f6',
            coreColor: '#dbeafe',
            life: 2.2,
            splashRadius: 65,
            kind: 'orb',
          });
        }
      } else if (slot === 2) {
        // Синее пламя ровно из ядра (×1.5 урон = 21 за тик)
        this.sfx.flame();
        this.pAttackKind = 'none';
        this.pFlameTimer = 1.05;
        this.pFlameTick = 0;
        this.pFlameDmg = 21;
        this.pFlameColor = '#60a5fa';
      } else if (slot === 3) {
        // Силовой таран
        this.sfx.dash();
        this.pAttackKind = 'none';
        this.pDashTimer = 0.28;
        this.pDashVx = Math.cos(aimAngle) * 900;
        this.pDashVy = Math.sin(aimAngle) * 900;
        this.shockwaves.push({
          x: this.px,
          y: this.py,
          radius: 20,
          maxRadius: 180,
          color: '#60a5fa',
          life: 0.34,
          maxLife: 0.34,
        });
        for (const t of this.getLivingTargets()) {
          const dist = Math.hypot(t.x - this.px, t.y - this.py);
          if (dist < 195) {
            this.damageTarget(t.key, 46, Math.cos(aimAngle) * 540, Math.sin(aimAngle) * 540, '#60a5fa');
          }
        }
      } else if (slot === 4) {
        // Помощь Видео Тапера (1 раз за бой, катсцена, 220 суммарного урона)
        this.startBruteCutscene();
      }
    } else if (this.charId === 'pcman') {
      if (slot === 0) {
        // Hit - 35 урона
        this.sfx.punch();
        this.pAttackKind = 'punch';
        this.pSwing = 1;
        this.spawnMeleeSlash(aimAngle, 140, '#00f5d4', 35, 340, false);
      } else if (slot === 1) {
        // Core Laser - 35/0.5 sec урона в течении 5 секунд [во время атаки им ты замедлен, кд 10сек]
        this.sfx.laser(1.1);
        this.pAttackKind = 'core_laser';
        this.pCastAnim = 1;
        this.pCoreLaserSlowTimer = 5.0;
        this.spawnSustainedBeam({
          fromPlayer: true,
          emitterIndex: 0,
          getOrigin: () => this.getPlayerCorePos(),
          angle: aimAngle,
          length: 1100,
          width: 22,
          color: '#00f5d4',
          followOwnerAim: true,
          trackRate: 0,
          duration: 5.0,
          ticks: 10,
          damagePerTick: 35,
          knockbackPerTick: 18,
        });
      } else if (slot === 2) {
        // Keyboard - ты печатает на клавиатуре на правом плече и становишься в 5 раз больше, топаешь ногой нанося 400 урона[кд 15с]
        this.sfx.keyboardType();
        this.pAttackKind = 'keyboard';
        this.pSwing = 0;
        this.pStompTimer = 1.6;
        this.pStompExecuted = false;
        this.pScaleMultiplier = 1;
        this.spawnFloatingText(this.px, this.py - 60, '⌨️ 5X OVERCLOCK!', '#a855f7', true);
      } else if (slot === 3) {
        // Sound Screen - включаешь белый экран и колонки на 5 секунд, во время них не ты не враг(если он попадает в зону действия) не можете двигатся, и враг получает 20 урона/сек[кд 8сек]
        this.sfx.playTvScreen({ duration: 5.0, gain: 0.56 });
        this.pAttackKind = 'sound';
        this.pSoundScreenTimer = 5.0;
        this.pSoundScreenTick = 0;
        this.screenShake = 10;
        this.spawnFloatingText(this.px, this.py - 60, '🔊 SOUND SCREEN (5s)', '#ffffff', true);
        this.shockwaves.push({
          x: this.px,
          y: this.py,
          radius: 25,
          maxRadius: 400,
          color: '#ffffff',
          life: 0.5,
          maxLife: 0.5,
        });
      } else if (slot === 4) {
        // RTX 5090 - ты становишься в 2 раза быстрее на 3 сек[кд 6сек]
        this.sfx.dash();
        this.pAttackKind = 'rtx';
        this.pRtxTimer = 3.0;
        this.spawnFloatingText(this.px, this.py - 55, '🚀 RTX 5090 x2 SPEED!', '#10b981', true);
        for (let i = 0; i < 20; i++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = 60 + Math.random() * 220;
          this.addParticle({
            x: this.px,
            y: this.py,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            size: 5 + Math.random() * 5,
            color: '#10b981',
            life: 0.35,
            maxLife: 0.35,
          });
        }
      }
    } else if (this.charId === 'executioner') {
      if (slot === 0) {
        if (!this.pExecScytheBroken && this.pExecScytheFlightState === 'held') {
          // Scythe - 70 урона [кд 3с]
          this.sfx.hammerHit();
          this.pAttackKind = 'scythe_slash';
          this.pSwing = 1;
          this.pExecSlashLungeTimer = 0.13;
          this.pExecSlashLungeVx = Math.cos(aimAngle) * 290;
          this.pExecSlashLungeVy = Math.sin(aimAngle) * 290;
          this.screenShake = Math.min(15, this.screenShake + 8);
          this.spawnMeleeSlash(aimAngle, 185, '#ef4444', 70, 460, true, 'scythe_crescent');
          for (let i = 0; i < 14; i++) {
            const ang = aimAngle + (i / 13 - 0.5) * 2.1;
            const spd = 160 + Math.random() * 240;
            this.addParticle({
              x: this.px + Math.cos(ang) * 42,
              y: this.py + Math.sin(ang) * 42,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              size: 4 + Math.random() * 4.5,
              color: Math.random() > 0.3 ? '#ef4444' : '#fecaca',
              life: 0.3,
              maxLife: 0.3,
            });
          }
        } else {
          // Обычный удар (когда коса брошена или сломана) - 25 урона [кд 0.9с]
          this.sfx.punch();
          this.pAttackKind = 'punch';
          this.pSwing = 1;
          this.pExecSlashLungeTimer = 0.08;
          this.pExecSlashLungeVx = Math.cos(aimAngle) * 190;
          this.pExecSlashLungeVy = Math.sin(aimAngle) * 190;
          this.screenShake = Math.min(10, this.screenShake + 4);
          this.spawnMeleeSlash(aimAngle, 144, '#f87171', 25, 310, false);
        }
      } else if (slot === 1) {
        // Scythe throwing - коса летит к врагу и крутится на нём 10с (30/с), слот 0 -> обычный удар [кд 17с]
        this.sfx.hammerSpin();
        this.pAttackKind = 'scythe_throw';
        this.pCastAnim = 1;
        this.pExecScytheFlightState = 'flying';
        this.pExecScytheSpinTimer = 0;
        this.cooldowns[0] = Math.min(this.cooldowns[0], 0.15);
        const origin = getExecutionerScytheWorldPos(
          this.px,
          this.py,
          this.pRadius,
          this.getPlayerSpriteOpts()
        );
        const scytheAngle = this.autoAim ? Math.atan2(nearest.y - origin.y, nearest.x - origin.x) : aimAngle;
        this.pushPlayerProjectile({
          fromPlayer: true,
          x: origin.x + Math.cos(scytheAngle) * 14,
          y: origin.y + Math.sin(scytheAngle) * 14,
          vx: Math.cos(scytheAngle) * 940,
          vy: Math.sin(scytheAngle) * 940,
          radius: 34,
          damage: 0,
          knockback: 0,
          color: '#ef4444',
          coreColor: '#fecaca',
          life: 2.4,
          kind: 'scythe',
          spinAngle: scytheAngle,
          targetKey: nearest.key,
        });
        this.spawnFloatingText(this.px, this.py - 58, '🌀 БРОСОК КОСЫ!', '#ef4444', true);
      } else if (slot === 2) {
        // Scythe laser - поднимает косу -> крест (1.5с заряд) -> крик отталкивает в край карты -> лазер 10с (100/с ДПС, 60% замедление, не ловится Детенером) -> коса ломается [inf кд]
        this.sfx.modeSwitch(true);
        this.pAttackKind = 'scythe_laser';
        this.pCastAnim = 1;
        this.pExecScytheLaserWindup = 1.5;
        this.pExecScytheLaserTimer = 0;
        this.spawnFloatingText(this.px, this.py - 64, '✝️ ЗАРЯД КРЕСТА (1.5с)!', '#ef4444', true);
      } else if (slot === 3) {
        // Sound Blast - немного отталкивает врага и наносит 50 урона [кд 5с]
        this.sfx.speakerWave();
        this.pAttackKind = 'sound_blast';
        this.pCastAnim = 0.9;
        this.pExecSoundBlastAnim = 1.0;
        this.screenShake = Math.min(13, this.screenShake + 6);
        this.shockwaves.push({
          x: this.px,
          y: this.py,
          radius: 22,
          maxRadius: 270,
          color: '#ef4444',
          life: 0.38,
          maxLife: 0.38,
        });
        this.shockwaves.push({
          x: this.px,
          y: this.py,
          radius: 16,
          maxRadius: 215,
          color: '#fecaca',
          life: 0.3,
          maxLife: 0.3,
        });
        for (const t of this.getLivingTargets()) {
          const dist = Math.hypot(t.x - this.px, t.y - this.py);
          if (dist <= 270 + t.radius) {
            const ang = Math.atan2(t.y - this.py, t.x - this.px);
            this.damageTarget(t.key, 50, Math.cos(ang) * 520, Math.sin(ang) * 520, '#ef4444');
          }
        }
      } else if (slot === 4) {
        // Astro Speed - задняя катушка раскручивается, +50% скорости (×1.5) на 7с [кд 15с]
        this.sfx.dash();
        this.pAttackKind = 'astro_speed';
        this.pCastAnim = 0.7;
        this.pExecAstroSpeedTimer = 7.0;
        this.spawnBurst(this.px, this.py, '#ef4444', 18);
        this.shockwaves.push({
          x: this.px,
          y: this.py,
          radius: 18,
          maxRadius: 150,
          color: '#ef4444',
          life: 0.3,
          maxLife: 0.3,
        });
        this.spawnFloatingText(this.px, this.py - 58, '🔴 АСТРО СКОРОСТЬ ×1.5 (7с)', '#ef4444', true);
      } else if (slot === 5) {
        // Energy Block - вкл/выкл раскручивания косы. Когда активен: -50% скорости, нельзя атаковать, орбы летят обратно во врага, лазеры хилят
        this.pExecEnergyBlockActive = true;
        this.sfx.modeSwitch(true);
        this.sfx.hammerSpin();
        this.pAttackKind = 'energy_block';
        this.pCastAnim = 0.65;
        this.spawnBurst(this.px, this.py, '#ef4444', 18);
        this.shockwaves.push({
          x: this.px,
          y: this.py,
          radius: 18,
          maxRadius: 120,
          color: '#ef4444',
          life: 0.28,
          maxLife: 0.28,
        });
        this.spawnFloatingText(
          this.px,
          this.py - 58,
          '🛡️ ЭНЕРГО-БЛОК ВКЛ',
          '#f87171',
          true
        );
        this.emitHud();
      }
    } else if (this.charId === 'tvman') {
      if (slot === 0) {
        if (!this.pTvmanSwordLost) {
          // Меч - 85 урона [кд 1.5с]
          this.sfx.hammerHit();
          this.pAttackKind = 'tv_sword_slash';
          this.pSwing = 1;
          this.screenShake = Math.min(14, this.screenShake + 6);
          this.spawnMeleeSlash(aimAngle, 182, '#a855f7', 85, 420, true);
        } else {
          // Удар рукой (без меча) - 45 урона [кд 0.85с]
          this.sfx.punch();
          this.pAttackKind = 'punch';
          this.pSwing = 1;
          this.screenShake = Math.min(10, this.screenShake + 4);
          this.spawnMeleeSlash(aimAngle, 148, '#c084fc', 45, 340, false);
        }
      } else if (slot === 1) {
        // Меч В пол (150) или Удар в пол (85) [кд 5с]
        this.sfx.dash();
        this.pAttackKind = 'tv_sword_slam';
        this.pSwing = 1;
        this.pTvmanSlamTimer = 0.24;
        this.pTvmanSlamExecuted = false;
        this.pTvmanSlamAngle = aimAngle;
        this.pTvmanSlamDamage = this.pTvmanSwordLost ? 85 : 150;
      } else if (slot === 2) {
        // Спин с мечом (100/с × 3с, +35% скорости) или Вихрь руками (50/с × 3с) [кд 12с]
        this.sfx.hammerSpin();
        this.pTvmanSpinTimer = 3.0;
        this.pTvmanSpinTick = 0;
        this.pTvmanSpinSfxTimer = 0.24;
        this.spawnFloatingText(
          this.px,
          this.py - 60,
          this.pTvmanSwordLost ? '🌀 ВИХРЬ РУКАМИ (3с)' : '🌀 СПИН С МЕЧОМ (3с)',
          '#c084fc',
          true
        );
      } else if (slot === 3) {
        // Смена режима экрана (Красн -> Оранж -> Белый) [кд 0с]
        this.pTvmanScreenMode =
          this.pTvmanScreenMode === 'red'
            ? 'orange'
            : this.pTvmanScreenMode === 'orange'
              ? 'white'
              : 'red';
        this.pAttackKind = 'tv_screen_mode';
        this.pCastAnim = 0.9;
        this.sfx.modeSwitch(true);
        const modeText =
          this.pTvmanScreenMode === 'red'
            ? '🟥 КРАСНЫЙ ЭКРАН'
            : this.pTvmanScreenMode === 'orange'
              ? '🟧 ОРАНЖЕВЫЙ ЭКРАН'
              : '⬜ БЕЛЫЙ ЭКРАН';
        const modeCol =
          this.pTvmanScreenMode === 'red'
            ? '#ef4444'
            : this.pTvmanScreenMode === 'orange'
              ? '#f97316'
              : '#f8fafc';
        this.spawnFloatingText(this.px, this.py - 62, modeText, modeCol, true);
      } else if (slot === 4) {
        // Экран (красный 75/с 13с кд | оранжевый 30/с + огонь 20с кд | белый 10/с + стоп 15с кд)
        this.pTvmanActiveScreenMode = this.pTvmanScreenMode;
        this.pTvmanScreenTimer = 5.0;
        this.pTvmanScreenTick = 0;
        this.pAttackKind = 'sound';
        this.pCastAnim = 1;
        this.sfx.playTvScreen({ duration: 5.0, gain: 0.6 });
        this.screenShake = Math.min(14, this.screenShake + 8);
        const modeCol =
          this.pTvmanActiveScreenMode === 'red'
            ? '#ef4444'
            : this.pTvmanActiveScreenMode === 'orange'
              ? '#f97316'
              : '#ffffff';
        const label =
          this.pTvmanActiveScreenMode === 'red'
            ? '🟥 КРАСНЫЙ ЭКРАН (37.5/с × 5с)!'
            : this.pTvmanActiveScreenMode === 'orange'
              ? '🟧 ОРАНЖЕВЫЙ ЭКРАН (15/с + ОГОНЬ 5/с)!'
              : '⬜ БЕЛЫЙ ЭКРАН (5/с + ПАРАЛИЧ 8с)!';
        this.spawnFloatingText(this.px, this.py - 66, label, modeCol, true);
        this.shockwaves.push({
          x: this.px,
          y: this.py,
          radius: 25,
          maxRadius: 520,
          color: modeCol,
          life: 0.48,
          maxLife: 0.48,
        });
      } else if (slot === 5) {
        this.pTvmanLastCoreCd = skill.cooldown;
        if (this.pTvmanCoreNext === 'laser') {
          // Лазер Ядра - 100/0.5с × 2.5с, стоп оба [кд 5с] -> далее Орб
          this.pTvmanCoreNext = 'orb';
          this.pTvmanCoreLaserTimer = 2.5;
          this.pAttackKind = 'tv_core_laser';
          this.pCastAnim = 1;
          this.sfx.laser(2.5);
          this.spawnSustainedBeam({
            fromPlayer: true,
            emitterIndex: 0,
            getOrigin: () => this.getPlayerCorePos(),
            angle: aimAngle,
            length: 1320,
            width: 30,
            color: '#a855f7',
            followOwnerAim: true,
            trackRate: 0,
            duration: 2.5,
            ticks: 5,
            damagePerTick: 100,
            knockbackPerTick: 22,
          });
          this.spawnFloatingText(this.px, this.py - 64, '⚡ ЛАЗЕР ЯДРА (100/0.5с)!', '#c084fc', true);
        } else {
          // Орб ядра - 125 урона [кд 20с] -> далее Лазер
          this.pTvmanCoreNext = 'laser';
          this.pAttackKind = 'orbs';
          this.pCastAnim = 1;
          this.sfx.orb();
          const orbAngle = this.autoAim ? Math.atan2(nearest.y - core.y, nearest.x - core.x) : aimAngle;
          this.pushPlayerProjectile({
            fromPlayer: true,
            x: core.x + Math.cos(orbAngle) * 16,
            y: core.y + Math.sin(orbAngle) * 16,
            vx: Math.cos(orbAngle) * 760,
            vy: Math.sin(orbAngle) * 760,
            radius: 24,
            damage: 125,
            knockback: 440,
            color: '#a855f7',
            coreColor: '#f3e8ff',
            life: 2.4,
            splashRadius: 105,
            kind: 'orb',
          });
          this.spawnBurst(core.x, core.y, '#c084fc', 14);
          this.spawnFloatingText(this.px, this.py - 58, '🟣 ОРБ ЯДРА (125)!', '#e879f9', true);
        }
      } else if (slot === 6) {
        // Телепорт руки за спину врагу (100 урона с мечом, 55 без меча) [кд 7с]
        const enemyFacing = nearest.key === 'ally' ? this.allyAngle : this.eAngle;
        const backDist = nearest.radius + 54;
        const pxPortal = Math.max(40, Math.min(ARENA_W - 40, nearest.x - Math.cos(enemyFacing) * backDist));
        const pyPortal = Math.max(40, Math.min(ARENA_H - 40, nearest.y - Math.sin(enemyFacing) * backDist));
        this.pTvmanPortalTargetKey = nearest.key;
        this.pTvmanPortalX = pxPortal;
        this.pTvmanPortalY = pyPortal;
        this.pTvmanPortalAngle = Math.atan2(nearest.y - pyPortal, nearest.x - pxPortal);
        this.pTvmanPortalMax = 0.52;
        this.pTvmanPortalTimer = 0.52;
        this.pTvmanPortalDealt = false;
        this.pAttackKind = 'tv_sword_slash';
        this.pCastAnim = 0.85;
        this.sfx.teleport();
        this.spawnBurst(pxPortal, pyPortal, '#c084fc', 14);
      } else if (slot === 7) {
        // Поглощение ядром — активный щит ядра на 4.5с (хил от вражеских лазеров) [кд 11с]
        this.pTvmanAbsorbTimer = 4.5;
        this.pTvmanClawAbsorbTimer = Math.max(this.pTvmanClawAbsorbTimer, 0.35);
        this.pCastAnim = Math.max(this.pCastAnim, 0.55);
        this.sfx.shield();
        this.shockwaves.push({
          x: core.x,
          y: core.y,
          radius: 16,
          maxRadius: 96,
          color: '#4ade80',
          life: 0.28,
          maxLife: 0.28,
        });
        this.spawnBurst(core.x, core.y, '#4ade80', 14);
        this.spawnFloatingText(this.px, this.py - 60, '🛡️ ПОГЛОЩЕНИЕ ЯДРОМ (4.5с)!', '#4ade80', true);
      } else if (slot === 8) {
        // Зарядка Ядра (заряжает других персонажей в онлайн режиме в ядро на 10с: КД -35%, урон ядра ×2) [кд 60с]
        this.pTvmanCoreChargedTimer = 10.0;
        this.pCastAnim = Math.max(this.pCastAnim, 0.85);
        this.sfx.shield();
        this.shockwaves.push({
          x: core.x,
          y: core.y,
          radius: 20,
          maxRadius: 220,
          color: '#38bdf8',
          life: 0.45,
          maxLife: 0.45,
        });
        this.spawnBurst(core.x, core.y, '#38bdf8', 20);
        this.spawnFloatingText(this.px, this.py - 66, '🔋 ЗАРЯДКА ЯДРА КОМАНДЫ (10с)!', '#38bdf8', true);

        // Notify coop peers or allies if in online mode
        if (this.isCoopMode) {
          // Find nearest teammate peer to send the purple core beam/projectile to
          let targetPeerX = this.px + 120;
          let targetPeerY = this.py;
          for (const peer of this.coopPeers.values()) {
            if (peer.alive) {
              targetPeerX = peer.x;
              targetPeerY = peer.y;
              break;
            }
          }
          const chargeAngle = Math.atan2(targetPeerY - core.y, targetPeerX - core.x);
          this.pushPlayerProjectile({
            fromPlayer: true,
            x: core.x,
            y: core.y,
            vx: Math.cos(chargeAngle) * 950,
            vy: Math.sin(chargeAngle) * 950,
            radius: 22,
            damage: 0,
            knockback: 0,
            color: '#c084fc',
            coreColor: '#38bdf8',
            life: 1.5,
            kind: 'orb',
          });

          this.onCoopEvent?.({
            kind: 'tvman_core_charge',
            fromId: this.coopMyId,
            targetX: targetPeerX,
            targetY: targetPeerY,
          });
        }
      }
    } else if (this.charId === 'injured_tvman') {
      if (slot === 0) {
        // Удар пушкой - 55 урона [кд 2с]
        this.sfx.punch();
        this.pAttackKind = 'punch';
        this.pSwing = 1;
        this.screenShake = Math.min(10, this.screenShake + 4);
        this.spawnMeleeSlash(aimAngle, 160, '#ef4444', 55, 360, false);
      } else if (slot === 1) {
        // Выстрел с пушки (красный орб из левой пушки) - 300 урона [кд 13с]
        this.sfx.orb();
        this.pAttackKind = 'injured_cannon_shot';
        this.pCastAnim = 1;
        const hands = getHeroHandWorldPositions(
          this.charId,
          this.px,
          this.py,
          this.pRadius,
          this.getPlayerSpriteOpts()
        );
        const muzzle = hands[0] ?? core;
        const shotAngle = this.autoAim ? Math.atan2(nearest.y - muzzle.y, nearest.x - muzzle.x) : aimAngle;
        this.pushPlayerProjectile({
          fromPlayer: true,
          x: muzzle.x + Math.cos(shotAngle) * 14,
          y: muzzle.y + Math.sin(shotAngle) * 14,
          vx: Math.cos(shotAngle) * 780,
          vy: Math.sin(shotAngle) * 780,
          radius: 28,
          damage: 300,
          knockback: 500,
          color: '#ef4444',
          coreColor: '#fecaca',
          life: 2.5,
          splashRadius: 120,
          kind: 'orb',
        });
        this.spawnBurst(muzzle.x, muzzle.y, '#ef4444', 16);
        this.spawnFloatingText(this.px, this.py - 58, '🔴 ВЫСТРЕЛ С ПУШКИ (300)!', '#ef4444', true);
      } else if (slot === 2) {
        // Поглощение лазеров/орбов в клешню над головой (бесконечное пока не выкл, -35%/сек скорости, кд 3с после выкл/броска)
        this.pInjuredAbsorbActive = true;
        this.pInjuredAbsorbTime = 0;
        this.pInjuredHeldOrb = null;
        this.sfx.shield();
        this.spawnFloatingText(this.px, this.py - 58, '🌀 ПОГЛОЩЕНИЕ КЛЕШНЁЙ!', '#c084fc', true);
      } else if (slot === 3) {
        // Лазер Ядра [кд 15с]
        this.pTvmanCoreLaserTimer = 2.5;
        this.pAttackKind = 'injured_core_laser';
        this.pCastAnim = 1;
        this.sfx.laser(2.5);
        this.spawnSustainedBeam({
          fromPlayer: true,
          emitterIndex: 0,
          getOrigin: () => this.getPlayerCorePos(),
          angle: aimAngle,
          length: 1320,
          width: 30,
          color: '#a855f7',
          followOwnerAim: true,
          trackRate: 0,
          duration: 2.5,
          ticks: 5,
          damagePerTick: 100,
          knockbackPerTick: 22,
        });
        this.spawnFloatingText(this.px, this.py - 64, '⚡ ЛАЗЕР ЯДРА (100/0.5с)!', '#c084fc', true);
      } else if (slot === 4) {
        // Энерго щит (125 HP) [кд 12с]
        this.pMaxShield = Math.max(this.pMaxShield, 125);
        this.pShield = 125;
        this.pAttackKind = 'shield';
        this.pCastAnim = 1;
        this.sfx.shield();
        this.spawnFloatingText(this.px, this.py - 58, '🛡️ ЭНЕРГО ЩИТ (125 HP)!', '#22d3ee', true);
      }
    } else if (this.charId === 'injured_titan') {
      if (slot === 0) {
        // Удар клешней - 75 урона [кд 2с]
        this.sfx.punch();
        this.pAttackKind = 'punch';
        this.pSwing = 1;
        this.screenShake = Math.min(10, this.screenShake + 4);
        this.spawnMeleeSlash(aimAngle, 165, '#38bdf8', 75, 420, false);
      } else if (slot === 1) {
        // Лазер клешни + плечные лазеры (вкл/выкл, 7/0.1с суммарно = 3 + 2 + 2, -30% врагу, -50% себе) [кд 2с]
        this.pInjuredTitanDualLaserActive = true;
        this.pInjuredTitanDualLaserSfxTimer = 0.9;
        this.pAttackKind = 'injured_titan_dual_laser';
        this.pCastAnim = 1;
        this.sfx.laser(1.0);
        // Main claw laser (3 / 0.1s)
        this.spawnSustainedBeam({
          fromPlayer: true,
          emitterIndex: 0,
          getOrigin: () =>
            getHeroHeadClawWorldPos(
              this.charId,
              this.px,
              this.py,
              this.pRadius * this.pScaleMultiplier,
              this.getPlayerSpriteOpts()
            ),
          angle: aimAngle,
          length: 1180,
          width: 22,
          color: '#0ea5e9',
          followOwnerAim: true,
          trackRate: 0,
          duration: 1.0,
          ticks: 10,
          damagePerTick: 3,
          knockbackPerTick: 4,
          slowAmount: 0.3,
          infinite: true,
          tag: 'injured_titan_dual',
        });
        // Left & right shoulder laser pods (2 + 2 / 0.1s -> 3 + 2 + 2 = exact 7 / 0.1s)
        for (const podIdx of [0, 1] as const) {
          this.spawnSustainedBeam({
            fromPlayer: true,
            emitterIndex: podIdx + 1,
            getOrigin: () =>
              getHeroLaserWorldOrigins(
                this.charId,
                this.px,
                this.py,
                this.pRadius * this.pScaleMultiplier,
                this.getPlayerSpriteOpts()
              )[podIdx] ?? this.getPlayerCorePos(),
            angle: aimAngle,
            length: 1180,
            width: 14,
            color: '#38bdf8',
            followOwnerAim: true,
            trackRate: 0,
            duration: 1.0,
            ticks: 10,
            damagePerTick: 2,
            knockbackPerTick: 2,
            slowAmount: 0.3,
            infinite: true,
            tag: 'injured_titan_dual',
          });
        }
        this.spawnFloatingText(this.px, this.py - 60, '⚡ ЛАЗЕРЫ ВКЛ (7/0.1с)', '#38bdf8', true);
      } else if (slot === 2) {
        // YOU'RE MY (8с: 4с телепорт в клешню + удар об пол + захват головы под звук, 4с жарка плечными лазерами 150 DPS, бросок) [кд 35с]
        const living = this.getLivingTargets();
        if (living.length === 0) {
          activeCooldowns[2] = 0;
          this.cooldowns = [...activeCooldowns];
          this.spawnFloatingText(this.px, this.py - 56, 'НЕТ ЦЕЛИ!', '#f87171', true);
          this.emitHud();
          return;
        }
        // Turn off active toggle skills cleanly
        if (this.pInjuredTitanDualLaserActive) {
          this.pInjuredTitanDualLaserActive = false;
          this.pInjuredTitanDualLaserSfxTimer = 0;
          for (let i = this.beams.length - 1; i >= 0; i--) {
            if (this.beams[i].tag === 'injured_titan_dual') {
              this.beams.splice(i, 1);
            }
          }
          activeCooldowns[1] = Math.max(activeCooldowns[1], activeSkills[1].cooldown);
        }
        if (this.pInjuredAbsorbActive) {
          this.pInjuredAbsorbActive = false;
          this.pInjuredAbsorbTime = 0;
          this.pInjuredHeldOrb = null;
          activeCooldowns[4] = Math.max(activeCooldowns[4], activeSkills[4].cooldown);
        }
        this.cooldowns = [...activeCooldowns];

        const grabAngle = Math.atan2(nearest.y - this.py, nearest.x - this.px);
        this.pAngle = Number.isFinite(grabAngle) ? grabAngle : aimAngle;
        this.pInjuredTitanYouAreMineTimer = 8.0;
        this.pInjuredTitanYouAreMineTargetKey = nearest.key;
        this.pInjuredTitanYouAreMineAngle = this.pAngle;
        this.pInjuredTitanYouAreMineSlammed = false;
        this.pInjuredTitanYouAreMineLaserTick = 0;
        this.pInjuredTitanYouAreMineLaserSfx = 0;
        this.pAttackKind = 'punch';
        this.pCastAnim = 1;
        this.sfx.youAreMine();
        this.screenShake = Math.min(20, this.screenShake + 10);

        // Cancel grabbed target's active laser/dash states & remove enemy beams from it
        if (nearest.key === 'main') {
          this.eDashTimer = 0;
          this.eChargeWindup = 0;
          this.eVomitWindup = 0;
          this.eVomitSprayTimer = 0;
          this.eDetainerLaserWindup = 0;
          this.eDetainerLaserTimer = 0;
          this.eJuggRamWindup = 0;
          this.eJuggRamTimer = 0;
          this.eJuggLaserTimer = 0;
          this.eJuggSpinTimer = 0;
          this.eJuggMegaDashWindup = 0;
          this.eJuggMegaDashActive = false;
          this.eJuggMegaDashTimer = 0;
          this.eAstroLaserTimer = 0;
          this.eAstroComboWindup = 0;
          this.eAstroComboDashTimer = 0;
          this.eAstroRedLaserWindup = 0;
          this.evx = 0;
          this.evy = 0;
          this.beams = this.beams.filter((b) => b.fromPlayer);
        } else {
          this.allyLaserWindup = 0;
          this.allyLaserTimer = 0;
          this.allyVx = 0;
          this.allyVy = 0;
        }

        const fx = Math.cos(this.pInjuredTitanYouAreMineAngle);
        const fy = Math.sin(this.pInjuredTitanYouAreMineAngle);
        const tRadius = nearest.key === 'main' ? this.eRadius : this.allyRadius;
        const pad = tRadius + 24;
        const pullX = Math.max(pad, Math.min(ARENA_W - pad, this.px + fx * (this.pRadius + tRadius + 22)));
        const pullY = Math.max(pad, Math.min(ARENA_H - pad, this.py + fy * (this.pRadius + tRadius + 22) - 18));
        if (nearest.key === 'main') {
          this.spawnBurst(this.ex, this.ey, '#38bdf8', 16);
          this.ex = pullX;
          this.ey = pullY;
        } else {
          this.spawnBurst(this.allyEx, this.allyEy, '#38bdf8', 16);
          this.allyEx = pullX;
          this.allyEy = pullY;
        }
        this.shockwaves.push({
          x: pullX,
          y: pullY,
          radius: 16,
          maxRadius: 120,
          color: '#38bdf8',
          life: 0.32,
          maxLife: 0.32,
        });
        this.spawnBurst(pullX, pullY, '#38bdf8', 22);
        this.spawnFloatingText(this.px, this.py - 72, "YOU'RE MINE!", '#38bdf8', true);
      } else if (slot === 3) {
        // Пламя ядра — точно такое же как у Upgrade Titan Camera Man [кд 3.4с]
        this.sfx.flame();
        this.pAttackKind = 'none';
        this.pFlameTimer = 1.15;
        this.pFlameTick = 0;
        this.pFlameDmg = 15;
        this.pFlameColor = '#38bdf8';
      } else if (slot === 4) {
        // Поглощение — точно такое же как у Injured Titan TV Man, энергия идёт в клешню [кд 3с при выкл/броске]
        this.pInjuredAbsorbActive = true;
        this.pInjuredAbsorbTime = 0;
        this.pInjuredHeldOrb = null;
        this.sfx.shield();
        this.spawnFloatingText(this.px, this.py - 58, '🌀 ПОГЛОЩЕНИЕ КЛЕШНЁЙ!', '#22d3ee', true);
      } else if (slot === 5) {
        // Выстрел энергией (2 голубых орба по 100 урона из лазеров на плечах) [кд 3с]
        this.sfx.orb();
        this.pAttackKind = 'shoulder_orbs';
        this.pCastAnim = 1;
        const shoulders = getHeroLaserWorldOrigins(
          this.charId,
          this.px,
          this.py,
          this.pRadius * this.pScaleMultiplier,
          this.getPlayerSpriteOpts()
        );
        for (const muzzle of [shoulders[0] ?? core, shoulders[1] ?? core]) {
          const shotAngle = this.autoAim ? Math.atan2(nearest.y - muzzle.y, nearest.x - muzzle.x) : aimAngle;
          this.pushPlayerProjectile({
            fromPlayer: true,
            x: muzzle.x + Math.cos(shotAngle) * 14,
            y: muzzle.y + Math.sin(shotAngle) * 14,
            vx: Math.cos(shotAngle) * 820,
            vy: Math.sin(shotAngle) * 820,
            radius: 17,
            damage: 100,
            knockback: 260,
            color: '#38bdf8',
            coreColor: '#e0f2fe',
            life: 2.3,
            splashRadius: 70,
            kind: 'orb',
          });
          this.spawnBurst(muzzle.x, muzzle.y, '#38bdf8', 10);
        }
        this.spawnFloatingText(this.px, this.py - 58, '💠 ВЫСТРЕЛ ЭНЕРГИЕЙ (2 × 100)!', '#38bdf8', true);
      }
    } else if (this.charId === 'speakerman') {
      if (slot === 0) {
        // Удар - 35 урона [кд 1.4с]
        this.sfx.punch();
        this.pAttackKind = 'punch';
        this.pSwing = 1;
        this.spawnMeleeSlash(aimAngle, 152, '#ef4444', 35, 360, false);
      } else if (slot === 1) {
        // Втыкнуть нож - 125 урона + 15 дпс 5с [кд 14с]
        this.sfx.hammerHit();
        this.pAttackKind = 'speaker_knife';
        this.pSwing = 1;
        this.screenShake = Math.min(14, this.screenShake + 6);
        this.slashes.push({
          x: this.px + Math.cos(aimAngle) * 58,
          y: this.py + Math.sin(aimAngle) * 58,
          angle: aimAngle,
          radius: 120,
          color: '#dc2626',
          isSmash: true,
          life: 0.24,
          maxLife: 0.24,
        });
        if (this.isPvpMode) {
          this.onPvpEvent?.({
            kind: 'visual_slash',
            x: this.px + Math.cos(aimAngle) * 58,
            y: this.py + Math.sin(aimAngle) * 58,
            angle: aimAngle,
            radius: 120,
            color: '#dc2626',
            isSmash: true,
            life: 0.24,
            shockRadius: 135,
          });
        }
        let hitKnifeTarget: EnemyTarget | null = null;
        let bestKnifeDist = Infinity;
        for (const target of this.getLivingTargets()) {
          const dx = target.x - this.px;
          const dy = target.y - this.py;
          const dist = Math.hypot(dx, dy);
          if (dist <= 185 + target.radius) {
            const angleToEnemy = Math.atan2(dy, dx);
            const diff = Math.abs(Math.atan2(Math.sin(angleToEnemy - aimAngle), Math.cos(angleToEnemy - aimAngle)));
            if (diff <= 1.25 || dist < this.pRadius + target.radius + 32) {
              this.damageTarget(target.key, 125, Math.cos(angleToEnemy) * 260, Math.sin(angleToEnemy) * 260, '#ef4444');
              if (dist < bestKnifeDist) {
                bestKnifeDist = dist;
                hitKnifeTarget = target;
              }
            }
          }
        }
        if (hitKnifeTarget && hitKnifeTarget.hp > 125) {
          this.pSpeakerKnifeTargetKey = hitKnifeTarget.key;
          this.pSpeakerKnifeTimer = 5.0;
          this.pSpeakerKnifeTick = 0.2;
          this.spawnBurst(hitKnifeTarget.x, hitKnifeTarget.y, '#dc2626', 18);
          this.spawnFloatingText(hitKnifeTarget.x, hitKnifeTarget.y - hitKnifeTarget.radius - 26, '🔪 НОЖ ВОТКНУТ (15/с)!', '#ef4444', true);
        }
      } else if (slot === 2) {
        // Лазер Ядра - 40 дпс бесконечно, -50% скорости, выкл в любой момент [кд 5с]
        this.pSpeakerCoreLaserActive = true;
        this.pSpeakerCoreLaserSfxTimer = 0.9;
        this.pAttackKind = 'utsm_core_laser';
        this.pCastAnim = 1;
        this.sfx.laser(1.0);
        this.spawnSustainedBeam({
          fromPlayer: true,
          emitterIndex: 0,
          getOrigin: () => this.getPlayerCorePos(),
          angle: aimAngle,
          length: 1350,
          width: 28,
          color: '#ef4444',
          followOwnerAim: true,
          trackRate: 0,
          duration: 1.0,
          ticks: 5,
          damagePerTick: 8, // 8 dmg every 0.2s = 40 DPS
          knockbackPerTick: 10,
          infinite: true,
          tag: 'speakerman_core',
        });
        this.spawnFloatingText(this.px, this.py - 60, '🔴 ЛАЗЕР ЯДРА (40/с)', '#ef4444', true);
      } else if (slot === 3) {
        // Звуковой взрыв - перекрестить руки на голове -> резко вниз + крик 10/0.2с × 2с, -75% скорость обоих [кд 8.5с]
        this.pSpeakerSoundBlastTimer = 2.22;
        this.pSpeakerSoundBlastTriggered = false;
        this.pSpeakerSoundBlastTick = 0;
        this.pAttackKind = 'speaker_sound_blast';
        this.pCastAnim = 1;
        this.spawnFloatingText(this.px, this.py - 62, '🔊 ЗАРЯД КРИКА...', '#fb7185');
      } else if (slot === 4) {
        // Бластеры - 4 орба (по 2 из каждой пушки) по 25 урона [кд 4с]
        this.sfx.orb();
        this.pAttackKind = 'speaker_blasters';
        this.pCastAnim = 1;
        const hands = getHeroHandWorldPositions(
          this.charId,
          this.px,
          this.py,
          this.pRadius,
          this.getPlayerSpriteOpts()
        );
        for (const muzzle of hands) {
          for (const [spread, lead] of [
            [-0.045, 16],
            [0.045, 2],
          ] as const) {
            const shotAng = this.autoAim ? Math.atan2(nearest.y - muzzle.y, nearest.x - muzzle.x) : aimAngle + spread;
            this.pushPlayerProjectile({
              fromPlayer: true,
              x: muzzle.x + Math.cos(shotAng) * lead,
              y: muzzle.y + Math.sin(shotAng) * lead,
              vx: Math.cos(shotAng) * 780,
              vy: Math.sin(shotAng) * 780,
              radius: 14,
              damage: 25,
              knockback: 180,
              color: '#ef4444',
              coreColor: '#fecaca',
              life: 2.1,
              splashRadius: 55,
              kind: 'orb',
            });
          }
          this.spawnBurst(muzzle.x, muzzle.y, '#ef4444', 7);
        }
      } else if (slot === 5) {
        // Спин - взлёт и раскручивание со стрельбой бластерами во все направления [кд 25с]
        this.sfx.utsmJetpack();
        this.pSpeakerSpinTimer = 2.8;
        this.pSpeakerSpinTick = 0;
        this.pSpeakerSpinVolleyAngle = aimAngle;
        this.pAttackKind = 'speaker_spin';
        this.pCastAnim = 1;
        this.shockwaves.push({
          x: this.px,
          y: this.py,
          radius: 22,
          maxRadius: 190,
          color: '#ef4444',
          life: 0.35,
          maxLife: 0.35,
        });
        this.spawnFloatingText(this.px, this.py - 64, '🌀 СПИН БАРРАЖ!', '#f43f5e', true);
      } else if (slot === 6) {
        // Джетпак - 4с на 70% быстрее, только Бластеры и Ядро [кд 7с]
        this.sfx.dash();
        this.pSpeakerJetpackTimer = 4.0;
        this.pAttackKind = 'speaker_jetpack';
        this.pCastAnim = 0.7;
        this.shockwaves.push({
          x: this.px,
          y: this.py,
          radius: 20,
          maxRadius: 155,
          color: '#fb923c',
          life: 0.32,
          maxLife: 0.32,
        });
        this.spawnFloatingText(this.px, this.py - 60, '🚀 ДЖЕТПАК +70% (4с)', '#fb923c', true);
      }
    } else if (this.charId === 'injured_speakerman') {
      if (slot === 0) {
        // Удар - 92 урона [кд 1.4с] (40 × 2.3)
        this.sfx.punch();
        this.pAttackKind = 'injured_speakerman_punch';
        this.pSwing = 1;
        this.spawnMeleeSlash(aimAngle, 158, '#ef4444', 92, 380, false);
      } else if (slot === 1) {
        // Втыкнуть нож - телепорт на плечи врага и удар ножом в глаз: 288 урона + 16 дпс всю катку [кд 35с, 25% шанс промаха врага]
        const targets = this.getLivingTargets();
        if (targets.length === 0) {
          activeCooldowns[1] = 0;
          this.cooldowns = [...activeCooldowns];
          this.spawnFloatingText(this.px, this.py - 56, 'НЕТ ЦЕЛИ!', '#f87171');
          return;
        }
        const target = nearest;
        if (this.pInjuredSpeakerCoreActive) {
          this.stopInjuredSpeakermanCoreLaser(false);
        }
        this.pInjuredSpeakerRushTimer = 0;
        this.pInjuredSpeakerRushOrbsLeft = 0;
        this.pInjuredSpeakerStabReturnX = this.px;
        this.pInjuredSpeakerStabReturnY = this.py;
        // Warp afterimage & shockwave at origin
        this.afterimages.push({
          kind: 'hero',
          x: this.px,
          y: this.py,
          angle: this.pAngle,
          life: 0.34,
          maxLife: 0.34,
        });
        this.shockwaves.push({
          x: this.px,
          y: this.py,
          radius: 18,
          maxRadius: 110,
          color: '#ef4444',
          life: 0.25,
          maxLife: 0.25,
        });
        // Teleport right onto enemy shoulders/head!
        this.px = Math.max(this.pRadius + 24, Math.min(ARENA_W - this.pRadius - 24, target.x));
        this.py = Math.max(this.pRadius + 24, Math.min(ARENA_H - this.pRadius - 24, target.y - target.radius - 16));
        this.pvx = 0;
        this.pvy = 0;
        this.pAngle = Math.atan2(target.y - this.py, target.x - this.px);
        this.pInjuredSpeakerStabLeapTimer = 0.46;
        this.pInjuredSpeakerStabTargetKey = target.key;
        this.pInjuredSpeakerStabDidHit = false;
        this.pAttackKind = 'injured_speakerman_knife_stab';
        this.pSwing = 1;
        this.sfx.dash();
        this.spawnBurst(this.px, this.py, '#ef4444', 18);
        this.spawnFloatingText(this.px, this.py - 52, '⚡ ТЕЛЕПОРТ НА ПЛЕЧИ!', '#fecaca', true);
      } else if (slot === 2) {
        // Лазер Ядра - 345 дпс (150 × 2.3), макс 5с, можно выключить когда угодно [кд 20с, -40% скорости]
        this.pInjuredSpeakerCoreActive = true;
        this.pInjuredSpeakerCoreTimer = 5.0;
        this.pInjuredSpeakerCoreSfxTimer = 0.85;
        this.pAttackKind = 'injured_speakerman_core_laser';
        this.pCastAnim = 1;
        this.sfx.laser(1.1);
        this.spawnSustainedBeam({
          fromPlayer: true,
          emitterIndex: 0,
          getOrigin: () => this.getPlayerCorePos(),
          angle: aimAngle,
          length: 1450,
          width: 38,
          color: '#ef4444',
          followOwnerAim: true,
          trackRate: 0,
          duration: 1.0,
          ticks: 5,
          damagePerTick: 69, // 69 dmg every 0.2s = 345 DPS
          knockbackPerTick: 18,
          infinite: true,
          tag: 'injured_speakerman_core',
        });
        this.spawnFloatingText(this.px, this.py - 62, '🔴 ПЕРЕГРУЗКА ЯДРА (345/с · 5с)', '#ef4444', true);
      } else if (slot === 3) {
        // Звуковой взрыв - руки на голове -> резко вниз + прямой крик 46/0.2с × 2.5с, оба замедлены 100%, враг отталкивается [кд 8.5с]
        if (this.pInjuredSpeakerCoreActive) {
          this.stopInjuredSpeakermanCoreLaser(false);
        }
        this.pInjuredSpeakerRushTimer = 0;
        this.pInjuredSpeakerRushOrbsLeft = 0;
        this.pInjuredSpeakerSoundBlastTimer = 2.86; // 0.36s cross-arms windup + 2.5s active roar
        this.pInjuredSpeakerSoundBlastTriggered = false;
        this.pInjuredSpeakerSoundBlastTick = 0;
        this.pInjuredSpeakerSoundBlastAngle = aimAngle;
        this.pAngle = aimAngle;
        this.pAttackKind = 'speaker_sound_blast';
        this.pCastAnim = 1;
        this.spawnFloatingText(this.px, this.py - 64, '🔊 ЗАРЯД КРИКА...', '#fb7185');
      } else if (slot === 4) {
        // Бластеры - 10 орбов (по 5 из каждой пушки) по 81 урона [кд 8с] (35 × 2.3)
        this.pInjuredSpeakerBlasterBurstLeft = 5;
        this.pInjuredSpeakerBlasterBurstTick = 0;
        this.pAttackKind = 'injured_speakerman_blasters';
        this.pCastAnim = 1;
        this.spawnFloatingText(this.px, this.py - 58, '💥 ЗАЛП БЛАСТЕРОВ (10×81)!', '#f87171');
      } else if (slot === 5) {
        // Спин - взлёт и раскручивание со стрельбой ядром во все направления, 150/0.5с по всей карте, оба не могут двигаться [кд 45с] (65 × 2.3)
        if (this.pInjuredSpeakerCoreActive) {
          this.stopInjuredSpeakermanCoreLaser(false);
        }
        this.pInjuredSpeakerRushTimer = 0;
        this.pInjuredSpeakerRushOrbsLeft = 0;
        this.sfx.utsmJetpack();
        this.sfx.laser(1.2);
        this.pInjuredSpeakerSpinTimer = 3.5; // 7 ticks of 150 dmg every 0.5s
        this.pInjuredSpeakerSpinTick = 0.05;
        this.pInjuredSpeakerSpinSfxTimer = 0.65;
        this.pAttackKind = 'speaker_spin';
        this.pCastAnim = 1;
        this.screenShake = Math.min(22, this.screenShake + 14);
        this.shockwaves.push({
          x: this.px,
          y: this.py,
          radius: 26,
          maxRadius: 340,
          color: '#ef4444',
          life: 0.45,
          maxLife: 0.45,
        });
        this.spawnFloatingText(this.px, this.py - 68, '🌀 ПЕРЕГРУЖЕННЫЙ СПИН (ВСЯ КАРТА)!', '#f43f5e', true);
      } else if (slot === 6) {
        // Раш - 7с полёт вперёд (или куда смотришь) + 35 орбов по 58 урона строго вперёд без автонаводки [кд 15с] (25 × 2.3)
        this.sfx.utsmJetpack();
        this.sfx.dash();
        let initialRushAngle = this.pAngle;
        const kdx = (this.keys.has('KeyD') || this.keys.has('ArrowRight') ? 1 : 0) - (this.keys.has('KeyA') || this.keys.has('ArrowLeft') ? 1 : 0) + this.joystickVec.x;
        const kdy = (this.keys.has('KeyS') || this.keys.has('ArrowDown') ? 1 : 0) - (this.keys.has('KeyW') || this.keys.has('ArrowUp') ? 1 : 0) + this.joystickVec.y;
        if (Math.hypot(kdx, kdy) > 0.2) {
          initialRushAngle = Math.atan2(kdy, kdx);
        } else if (this.mouseArena.active) {
          initialRushAngle = Math.atan2(this.mouseArena.y - this.py, this.mouseArena.x - this.px);
        }
        this.pInjuredSpeakerRushTimer = 7.0;
        this.pInjuredSpeakerRushAngle = initialRushAngle;
        this.pInjuredSpeakerRushOrbsLeft = 35;
        this.pInjuredSpeakerRushOrbTick = 0.02;
        this.pAngle = initialRushAngle;
        this.pAttackKind = 'speaker_jetpack';
        this.pCastAnim = 0.85;
        this.shockwaves.push({
          x: this.px,
          y: this.py,
          radius: 24,
          maxRadius: 190,
          color: '#ea580c',
          life: 0.36,
          maxLife: 0.36,
        });
        this.spawnFloatingText(this.px, this.py - 64, '🚀 РАШ 7с (35 ОРБОВ ПРЯМО)!', '#fb923c', true);
      } else if (slot === 7) {
        // Выстрел ножем - стреляешь ножом во врага, если попадёт — застревает нанеся 288 урона [кд 8с] (125 × 2.3)
        this.sfx.hammerSpin();
        this.pAttackKind = 'injured_speakerman_knife_shot';
        this.pSwing = 1;
        const hands = getHeroHandWorldPositions(
          this.charId,
          this.px,
          this.py,
          this.pRadius,
          this.getPlayerSpriteOpts()
        );
        const throwOrigin = hands[1] ?? core;
        const shotAng = this.autoAim
          ? Math.atan2(nearest.y - throwOrigin.y, nearest.x - throwOrigin.x)
          : aimAngle;
        this.pushPlayerProjectile({
          fromPlayer: true,
          x: throwOrigin.x + Math.cos(shotAng) * 16,
          y: throwOrigin.y + Math.sin(shotAng) * 16,
          vx: Math.cos(shotAng) * 1040,
          vy: Math.sin(shotAng) * 1040,
          radius: 17,
          damage: 288,
          knockback: 260,
          color: '#ef4444',
          coreColor: '#fecaca',
          life: 2.2,
          kind: 'knife',
          spinAngle: shotAng,
          uncatchableByDetainer: true,
        });
        this.spawnBurst(throwOrigin.x, throwOrigin.y, '#ef4444', 10);
        this.spawnFloatingText(this.px, this.py - 56, '🗡️ ВЫСТРЕЛ НОЖОМ!', '#fb7185');
      }
    } else if (this.charId === 'clockman') {
      const hands = getHeroHandWorldPositions(
        this.charId,
        this.px,
        this.py,
        this.pRadius,
        this.getPlayerSpriteOpts()
      );
      const cannonPos = hands[0] ?? core;
      const cannonAngle = this.autoAim ? Math.atan2(nearest.y - cannonPos.y, nearest.x - cannonPos.x) : aimAngle;

      if (slot === 0) {
        // Тяжёлый удар - 250 урона [кд 1.7с]
        this.sfx.punch();
        this.pAttackKind = 'smash';
        this.pSwing = 1;
        this.spawnMeleeSlash(aimAngle, 165, '#facc15', 250, 480, true);
      } else if (slot === 1) {
        // Тайм стоп - 7 секунд заморозки, серый экран, игрок наносит -50% урона [кд 47с]
        this.sfx.clockmanTimeStop();
        this.pClockTimeStopTimer = 7.0;
        this.pAttackKind = 'clock_time_stop';
        this.pCastAnim = 1;
        this.screenShake = Math.min(18, this.screenShake + 10);
        this.shockwaves.push({
          x: this.px,
          y: this.py,
          radius: 24,
          maxRadius: 680,
          color: '#cbd5e1',
          life: 0.65,
          maxLife: 0.65,
        });
        this.spawnBurst(this.px, this.py, '#fde047', 22);
        this.spawnFloatingText(this.px, this.py - 68, '⏳ ТАЙМ СТОП (7с · -50% УРОН)', '#e2e8f0', true);
        if (this.isPvpMode) {
          this.onPvpEvent?.({
            kind: 'pvp_slow',
            factor: 0,
            duration: 7.0,
          });
        }
      } else if (slot === 2) {
        // Тайм-стоп бластер - 75 урона + заморозка цели на 3 секунды [кд 8.5с]
        this.sfx.clockmanSfx();
        this.pAttackKind = 'clock_yellow_blaster';
        this.pCastAnim = 1;
        this.pushPlayerProjectile({
          fromPlayer: true,
          x: cannonPos.x + Math.cos(cannonAngle) * 14,
          y: cannonPos.y + Math.sin(cannonAngle) * 14,
          vx: Math.cos(cannonAngle) * 820,
          vy: Math.sin(cannonAngle) * 820,
          radius: 17,
          damage: 75,
          knockback: 180,
          color: '#facc15',
          coreColor: '#fef9c3',
          life: 2.3,
          splashRadius: 65,
          kind: 'orb',
          uncatchableByDetainer: true,
          clockEffect: 'freeze3',
        });
        this.spawnBurst(cannonPos.x, cannonPos.y, '#fde047', 10);
      } else if (slot === 3) {
        // Красный бластер - 150 урона [кд 3.4с]
        this.sfx.clockmanSfx();
        this.pAttackKind = 'clock_red_blaster';
        this.pCastAnim = 1;
        this.pushPlayerProjectile({
          fromPlayer: true,
          x: cannonPos.x + Math.cos(cannonAngle) * 14,
          y: cannonPos.y + Math.sin(cannonAngle) * 14,
          vx: Math.cos(cannonAngle) * 860,
          vy: Math.sin(cannonAngle) * 860,
          radius: 18,
          damage: 150,
          knockback: 320,
          color: '#ef4444',
          coreColor: '#fee2e2',
          life: 2.3,
          splashRadius: 78,
          kind: 'orb',
        });
        this.spawnBurst(cannonPos.x, cannonPos.y, '#f87171', 10);
      } else if (slot === 4) {
        // Зелёный бластер - враг становится союзником на 10с (нельзя бить, бьёт своих союзников) [кд 30с]
        this.sfx.clockmanSfx();
        this.pAttackKind = 'clock_green_blaster';
        this.pCastAnim = 1;
        this.pushPlayerProjectile({
          fromPlayer: true,
          x: cannonPos.x + Math.cos(cannonAngle) * 14,
          y: cannonPos.y + Math.sin(cannonAngle) * 14,
          vx: Math.cos(cannonAngle) * 800,
          vy: Math.sin(cannonAngle) * 800,
          radius: 17,
          damage: 0,
          knockback: 100,
          color: '#22c55e',
          coreColor: '#dcfce7',
          life: 2.4,
          splashRadius: 72,
          kind: 'orb',
          uncatchableByDetainer: true,
          clockEffect: 'charm10',
        });
        this.spawnBurst(cannonPos.x, cannonPos.y, '#4ade80', 10);
      } else if (slot === 5) {
        // Сюрекены - 3 штуки (по 35 HP, 7/s каждый, лимит 6 на карте) [кд 45с]
        const availableSlots = Math.max(0, 6 - this.clockShurikens.length);
        const toSpawn = Math.min(3, availableSlots);
        this.sfx.dash();
        this.pAttackKind = 'clock_shurikens';
        this.pCastAnim = 0.85;
        const targets = this.getLivingTargets();
        const preferred =
          targets.find((t) => !(t.key === 'main' ? this.eCharmedTimer > 0 : this.allyCharmedTimer > 0)) ??
          nearest;
        for (let i = 0; i < toSpawn; i++) {
          const spread = (i - (toSpawn - 1) / 2) * 0.42;
          const launchAng = aimAngle + spread;
          this.clockShurikens.push({
            x: this.px + Math.cos(launchAng) * 38,
            y: this.py + Math.sin(launchAng) * 38,
            vx: Math.cos(launchAng) * 620,
            vy: Math.sin(launchAng) * 620,
            hp: 35,
            maxHp: 35,
            radius: 16,
            angle: launchAng,
            orbitAngle: (i / Math.max(1, toSpawn)) * Math.PI * 2,
            targetKey: preferred.key,
            attached: false,
            tickTimer: 0.25,
            swatTimer: 0.9 + i * 0.25,
          });
        }
        this.spawnBurst(this.px, this.py, '#f59e0b', 14);
        this.spawnFloatingText(
          this.px,
          this.py - 60,
          `✴️ СЮРИКЕНЫ (${this.clockShurikens.length}/6)!`,
          '#fbbf24',
          true
        );
      } else if (slot === 6) {
        // Тайм скип - телепорт к мышке или ближней/дальней точке от врага при авто-наводке [кд 4с]
        this.sfx.clockmanSfx();
        this.pAttackKind = 'clock_time_skip';
        this.pCastAnim = 0.9;
        const pad = this.pRadius + 24;
        const oldX = this.px;
        const oldY = this.py;

        this.afterimages.push({
          kind: 'hero',
          x: oldX,
          y: oldY,
          angle: this.pAngle,
          life: 0.4,
          maxLife: 0.4,
        });
        this.shockwaves.push({
          x: oldX,
          y: oldY,
          radius: 16,
          maxRadius: 120,
          color: '#facc15',
          life: 0.3,
          maxLife: 0.3,
        });
        this.spawnBurst(oldX, oldY, '#fde047', 12);

        let destX = oldX;
        let destY = oldY;
        if (!this.autoAim && this.mouseArena.active) {
          destX = this.mouseArena.x;
          destY = this.mouseArena.y;
        } else {
          const dx = this.px - nearest.x;
          const dy = this.py - nearest.y;
          const dist = Math.hypot(dx, dy);
          const angFromEnemy = dist > 8 ? Math.atan2(dy, dx) : this.pAngle + Math.PI;
          if (this.clockmanSkipFar) {
            const desiredDist = 660;
            const candidates = [
              angFromEnemy,
              angFromEnemy + Math.PI,
              angFromEnemy + Math.PI * 0.5,
              angFromEnemy - Math.PI * 0.5,
            ];
            let bestScore = -Infinity;
            for (const candAng of candidates) {
              const cx = Math.max(pad, Math.min(ARENA_W - pad, nearest.x + Math.cos(candAng) * desiredDist));
              const cy = Math.max(pad, Math.min(ARENA_H - pad, nearest.y + Math.sin(candAng) * desiredDist));
              const d = Math.hypot(cx - nearest.x, cy - nearest.y);
              if (d > bestScore) {
                bestScore = d;
                destX = cx;
                destY = cy;
              }
            }
          } else {
            const nearDist = nearest.radius + this.pRadius + 36;
            destX = nearest.x + Math.cos(angFromEnemy) * nearDist;
            destY = nearest.y + Math.sin(angFromEnemy) * nearDist;
          }
        }

        this.px = Math.max(pad, Math.min(ARENA_W - pad, destX));
        this.py = Math.max(pad, Math.min(ARENA_H - pad, destY));
        this.pvx = 0;
        this.pvy = 0;
        this.pDashTimer = 0;
        this.pAngle = Math.atan2(nearest.y - this.py, nearest.x - this.px);

        this.shockwaves.push({
          x: this.px,
          y: this.py,
          radius: 14,
          maxRadius: 135,
          color: '#fde047',
          life: 0.34,
          maxLife: 0.34,
        });
        this.spawnBurst(this.px, this.py, '#facc15', 14);
        this.spawnFloatingText(this.px, this.py - 56, '⏩ ТАЙМ СКИП!', '#fde047', true);
      } else if (slot === 7) {
        // Само хилл - по 10/0.1с в течение 1с (100 HP) [кд 8с]
        this.sfx.shield();
        this.pAttackKind = 'clock_self_heal';
        this.pCastAnim = 1;
        this.pClockSelfHealTimer = 1.0;
        this.pClockSelfHealTick = 0;
        this.shockwaves.push({
          x: this.px,
          y: this.py,
          radius: 20,
          maxRadius: 130,
          color: '#facc15',
          life: 0.4,
          maxLife: 0.4,
        });
        this.spawnFloatingText(this.px, this.py - 58, '⏱️ САМОХИЛ (+10/0.1с)', '#fde047', true);
      }
    } else if (this.charId === 'titan') {
      // Upgrade Titan Camera Man (Normal Mode vs Battle Mode)
      if (!this.pTitanBattleMode) {
        if (slot === 0) {
          // Удар - 50 урона [кд 1.8с]
          this.sfx.punch();
          this.pAttackKind = 'punch';
          this.pSwing = 1;
          this.spawnMeleeSlash(aimAngle, 155, '#38bdf8', 50, 390, false);
        } else if (slot === 1) {
          // Выстрел с пушки на руке - 100 урона [кд 4с]
          this.sfx.orb();
          this.pAttackKind = 'arm_cannon';
          this.pCastAnim = 1;
          const hands = getHeroHandWorldPositions(
            this.charId,
            this.px,
            this.py,
            this.pRadius,
            this.getPlayerSpriteOpts()
          );
          const barrel = hands[1] ?? core;
          const shotAngle = this.autoAim ? Math.atan2(nearest.y - barrel.y, nearest.x - barrel.x) : aimAngle;
          this.pushPlayerProjectile({
            fromPlayer: true,
            x: barrel.x + Math.cos(shotAngle) * 14,
            y: barrel.y + Math.sin(shotAngle) * 14,
            vx: Math.cos(shotAngle) * 760,
            vy: Math.sin(shotAngle) * 760,
            radius: 19,
            damage: 100,
            knockback: 360,
            color: '#0ea5e9',
            coreColor: '#e0f2fe',
            life: 2.3,
            splashRadius: 85,
            kind: 'orb',
          });
          this.spawnBurst(barrel.x, barrel.y, '#7dd3fc', 10);
        } else if (slot === 2) {
          // Огонь ядра - тот же самый огонь ядра как и сейчас [кд 3.4с]
          this.sfx.flame();
          this.pAttackKind = 'none';
          this.pFlameTimer = 1.15;
          this.pFlameTick = 0;
          this.pFlameDmg = 15;
          this.pFlameColor = '#38bdf8';
        } else if (slot === 3) {
          // Щит спереди 100 HP [кд 7.5с]
          this.sfx.shield();
          this.pAttackKind = 'shield';
          this.pCastAnim = 1;
          this.pShield = this.pMaxShield;
          this.shockwaves.push({
            x: core.x,
            y: core.y,
            radius: 28,
            maxRadius: 130,
            color: '#22d3ee',
            life: 0.35,
            maxLife: 0.35,
          });
          this.spawnFloatingText(this.px, this.py - 56, '+100 ЩИТ (СПЕРЕДИ)', '#22d3ee', true);
        } else if (slot === 4) {
          // Раш - полёт (+70% скорости) 5 секунд [кд 11с]
          this.sfx.dash();
          this.pAttackKind = 'rtx';
          this.pCastAnim = 0.7;
          this.pTitanRushTimer = 5.0;
          this.shockwaves.push({
            x: this.px,
            y: this.py,
            radius: 20,
            maxRadius: 155,
            color: '#38bdf8',
            life: 0.32,
            maxLife: 0.32,
          });
          this.spawnFloatingText(this.px, this.py - 56, '🚀 РАШ +70% (5с)', '#38bdf8', true);
        } else if (slot === 5) {
          // Смена режима -> Боевой режим + достаёт молот из-за спины [кд 3с]
          this.pTitanBattleMode = true;
          this.pTitanModeSwitchDuration = 0.44;
          this.pTitanModeSwitchTimer = 0.44;
          this.titanBattleCooldowns[4] = 3.0;
          this.cooldowns = [...this.titanBattleCooldowns];
          this.pAttackKind = 'mode_switch';
          this.pCastAnim = 1;
          this.sfx.modeSwitch(true);
          this.shockwaves.push({
            x: core.x,
            y: core.y,
            radius: 20,
            maxRadius: 145,
            color: '#facc15',
            life: 0.34,
            maxLife: 0.34,
          });
          this.spawnBurst(this.px, this.py, '#38bdf8', 16);
          this.spawnFloatingText(this.px, this.py - 62, '🔨 БОЕВОЙ РЕЖИМ (-35% УРОНА)', '#facc15', true);
        }
      } else {
        // Боевой режим (-35% получаемого урона)
        if (slot === 0) {
          // Молот - 100 урона [кд 2.2с]
          this.sfx.hammerHit();
          this.pAttackKind = 'hammer_swing';
          this.pSwing = 1;
          this.screenShake = Math.min(14, this.screenShake + 6);
          this.spawnMeleeSlash(aimAngle, 172, '#38bdf8', 100, 560, true);
        } else if (slot === 1) {
          // Крутится с молотом - 3с, 15 / 0.2с, +35% скорости [кд 12с]
          this.sfx.hammerSpin();
          this.pTitanHammerSpinTimer = 3.0;
          this.pTitanHammerSpinTick = 0;
          this.pTitanHammerSpinSfxTimer = 0.24;
          this.spawnFloatingText(this.px, this.py - 60, '🌀 ВИХРЬ МОЛОТА (3с)', '#60a5fa', true);
        } else if (slot === 2) {
          // Бросок молота - 200 урона [кд 15с]
          this.sfx.hammerHit();
          this.pAttackKind = 'hammer_throw';
          this.pCastAnim = 1;
          this.pTitanHammerThrownTimer = 0.95;
          const hands = getHeroHandWorldPositions(
            this.charId,
            this.px,
            this.py,
            this.pRadius,
            this.getPlayerSpriteOpts()
          );
          const origin = hands[1] ?? core;
          const hammerAngle = this.autoAim ? Math.atan2(nearest.y - origin.y, nearest.x - origin.x) : aimAngle;
          this.pushPlayerProjectile({
            fromPlayer: true,
            x: origin.x + Math.cos(hammerAngle) * 16,
            y: origin.y + Math.sin(hammerAngle) * 16,
            vx: Math.cos(hammerAngle) * 740,
            vy: Math.sin(hammerAngle) * 740,
            radius: 30,
            damage: 200,
            knockback: 620,
            color: '#38bdf8',
            coreColor: '#e0f2fe',
            life: 2.0,
            splashRadius: 115,
            kind: 'hammer',
            spinAngle: hammerAngle,
          });
          this.spawnFloatingText(this.px, this.py - 56, '☄️ БРОСОК МОЛОТА!', '#22d3ee', true);
        } else if (slot === 3) {
          // Пушки - 2 маленьких жёлтых орба с плеч по 35 урона [кд 4с]
          this.sfx.orb();
          this.pAttackKind = 'shoulder_orbs';
          this.pCastAnim = 1;
          const shoulders = getHeroLaserWorldOrigins(
            this.charId,
            this.px,
            this.py,
            this.pRadius,
            this.getPlayerSpriteOpts()
          );
          for (const origin of shoulders) {
            const shoulderAngle = this.autoAim ? Math.atan2(nearest.y - origin.y, nearest.x - origin.x) : aimAngle;
            this.pushPlayerProjectile({
              fromPlayer: true,
              x: origin.x + Math.cos(shoulderAngle) * 14,
              y: origin.y + Math.sin(shoulderAngle) * 14,
              vx: Math.cos(shoulderAngle) * 700,
              vy: Math.sin(shoulderAngle) * 700,
              radius: 11,
              damage: 35,
              knockback: 140,
              color: '#facc15',
              coreColor: '#fef9c3',
              life: 2.2,
              kind: 'orb',
            });
            this.spawnBurst(origin.x, origin.y, '#fde047', 6);
          }
        } else if (slot === 4) {
          // Смена режима -> Обычный режим [кд 3с]
          this.pTitanBattleMode = false;
          this.pTitanHammerSpinTimer = 0;
          this.pTitanModeSwitchDuration = 0.36;
          this.pTitanModeSwitchTimer = 0.36;
          this.titanNormalCooldowns[5] = 3.0;
          this.cooldowns = [...this.titanNormalCooldowns];
          this.pAttackKind = 'mode_switch';
          this.pCastAnim = 1;
          this.sfx.modeSwitch(false);
          this.spawnBurst(this.px, this.py, '#94a3b8', 12);
          this.spawnFloatingText(this.px, this.py - 60, '🔄 ОБЫЧНЫЙ РЕЖИМ', '#38bdf8', true);
        }
      }
    } else if (this.charId === 'mafia') {
      const hands = getHeroHandWorldPositions(
        this.charId,
        this.px,
        this.py,
        this.pRadius * this.pScaleMultiplier,
        this.getPlayerSpriteOpts()
      );
      if (slot === 0) {
        // Удар - 15 урона [кд 1.5с]
        this.sfx.punch();
        this.pAttackKind = 'mafia_punch';
        this.pSwing = 1;
        this.spawnMeleeSlash(aimAngle, 148, '#a3e635', 15, 320, false);
      } else if (slot === 1) {
        // Кислотные брызги - спрей из пушек 35/с (вкл/выкл в любой момент)
        this.pMafiaAcidSprayActive = true;
        this.pMafiaAcidSprayTick = 0;
        this.pMafiaAcidSpraySfxTimer = 0.05;
        this.pAttackKind = 'mafia_acid_shot';
        this.pCastAnim = 0.8;
        this.sfx.orb();
        this.spawnFloatingText(this.px, this.py - 58, '🧪 СПРЕЙ ВКЛ (35/с)', '#a3e635', true);
      } else if (slot === 2) {
        // Кислотный выстрел - 2 зелёных орба из пистолетов (22.5 урона каждый + зелёная лужа + яд) [кд 2.3с]
        this.sfx.orb();
        this.pAttackKind = 'mafia_acid_shot';
        this.pCastAnim = 1;
        this.fireMafiaAcidOrbPair(hands, aimAngle, nearest);
      } else if (slot === 3) {
        // Кислотный спам - 3 орба на каждый бластер (6 в сумме, 22.5 урона + лужа + яд каждый) [кд 7с]
        this.sfx.orb();
        this.pAttackKind = 'mafia_acid_spam';
        this.pCastAnim = 1;
        this.pMafiaSpamAngle = aimAngle;
        this.fireMafiaAcidOrbPair(hands, aimAngle, nearest);
        this.pMafiaSpamPairsLeft = 2;
        this.pMafiaSpamTimer = 0.12;
        this.spawnFloatingText(this.px, this.py - 58, '☣️ КИСЛОТНЫЙ СПАМ ×6!', '#84cc16', true);
      } else if (slot === 4) {
        // Лазеры - жёлтые лазеры из клешней 3.5/0.1с (1.75 × 2) (вкл/выкл в любой момент)
        this.pMafiaLasersActive = true;
        this.pMafiaLasersSfxTimer = 0.85;
        this.pAttackKind = 'lasers';
        this.pCastAnim = 1;
        this.sfx.laser(0.95);
        for (const podIdx of [0, 1] as const) {
          this.spawnSustainedBeam({
            fromPlayer: true,
            emitterIndex: podIdx,
            getOrigin: () =>
              getHeroLaserWorldOrigins(
                this.charId,
                this.px,
                this.py,
                this.pRadius * this.pScaleMultiplier,
                this.getPlayerSpriteOpts()
              )[podIdx] ?? this.getPlayerCorePos(),
            angle: aimAngle,
            length: 1120,
            width: 14,
            color: podIdx === 0 ? '#facc15' : '#fde047',
            followOwnerAim: true,
            trackRate: 0,
            duration: 1.0,
            ticks: 10,
            damagePerTick: 1.75,
            knockbackPerTick: 3,
            infinite: true,
            tag: 'mafia_claw_lasers',
          });
        }
        this.spawnFloatingText(this.px, this.py - 58, '⚡ ЛАЗЕРЫ ВКЛ (3.5/0.1с)', '#facc15', true);
      } else if (slot === 5) {
        // Спин - точно как у Upgrade Titan Speaker Man, но с зелёными кислотными орбами [кд 35с]
        this.sfx.utsmJetpack();
        this.pMafiaSpinTimer = 2.8;
        this.pMafiaSpinTick = 0;
        this.pMafiaSpinVolleyAngle = aimAngle;
        this.pAttackKind = 'mafia_spin';
        this.pCastAnim = 1;
        this.shockwaves.push({
          x: this.px,
          y: this.py,
          radius: 22,
          maxRadius: 190,
          color: '#84cc16',
          life: 0.35,
          maxLife: 0.35,
        });
        this.spawnFloatingText(this.px, this.py - 64, '🌀 КИСЛОТНЫЙ СПИН!', '#a3e635', true);
      }
    } else if (this.charId === 'upgrade_scientist') {
      if (slot === 0) {
        // Клешня — 142.5 урона (КД 2.2с)
        this.sfx.punch();
        this.pAttackKind = 'usc_claw';
        this.pSwing = 1;
        this.spawnMeleeSlash(aimAngle, 152, '#f97316', 142.5, 340, false);
      } else if (slot === 1) {
        // Отбитие — включает колонковое поле, останавливает вражеские снаряды до 2-го нажатия (лазеры не отбивает)
        this.pUscReflectActive = true;
        this.pAttackKind = 'usc_reflect';
        this.pCastAnim = 0.7;
        this.sfx.modeSwitch(true);
        this.shockwaves.push({
          x: this.px,
          y: this.py,
          radius: 26,
          maxRadius: 210,
          color: '#38bdf8',
          life: 0.35,
          maxLife: 0.35,
        });
        this.spawnBurst(this.px, this.py, '#38bdf8', 14);
        this.spawnFloatingText(this.px, this.py - 72, '🔊 ОТБИТИЕ ВКЛ! (НАЖМИТЕ ДЛЯ ВОЗВРАТА)', '#38bdf8', true);
      } else if (slot === 2) {
        // Лазер — 3 лазера (2 плечевых + голова), 27 dmg / 0.1s (3 x 9), до 5с, выкл в любой момент, КД 14с при выкл
        this.pUscLaserActive = true;
        this.pUscLaserTimer = 5.0;
        this.pUscLaserSfxTimer = 0.65;
        this.pAttackKind = 'usc_laser';
        this.pCastAnim = 1;
        this.sfx.laser(1.25);
        for (const emitterIndex of [0, 1, 2] as const) {
          this.spawnSustainedBeam({
            fromPlayer: true,
            emitterIndex,
            getOrigin: () =>
              getUpgradeScientistLaserOrigins(this.px, this.py, this.pRadius, this.getPlayerSpriteOpts())[
                emitterIndex
              ] ??
              getHeroCoreWorldPos('upgrade_scientist', this.px, this.py, this.pRadius, this.getPlayerSpriteOpts()),
            angle: aimAngle,
            length: 1120,
            width: emitterIndex === 2 ? 15 : 12,
            color: '#facc15',
            followOwnerAim: true,
            trackRate: 0,
            duration: 1.0,
            ticks: 10,
            damagePerTick: 9,
            knockbackPerTick: 0,
            infinite: true,
            tag: 'usc_triple_laser',
          });
        }
        this.spawnFloatingText(this.px, this.py - 72, '🔴 ТРОЙНОЙ ЛАЗЕР (27/0.1с)!', '#facc15', true);
      } else if (slot === 3) {
        // Звуковой взрыв — работает абсолютно так же как у Injured Overloaded Titan Speaker Man
        this.pUscSoundBlastTimer = 2.86;
        this.pUscSoundBlastTriggered = false;
        this.pUscSoundBlastTick = 0;
        this.pUscSoundBlastAngle = aimAngle;
        this.pAttackKind = 'usc_sound_blast';
        this.pCastAnim = 1;
        this.sfx.modeSwitch(true);
        this.spawnFloatingText(this.px, this.py - 72, '🔊 РАЗМАХ...', '#fca5a5', true);
      } else if (slot === 4) {
        // Помощь мафии — спавнит Семи-Титана Мафию (250 HP, лазеры 15/с, переагривает врага, макс 3, КД 15с)
        const spawnOffAng = aimAngle + (this.mafiaSummons.length - 1) * 0.65;
        const sx = Math.max(90, Math.min(ARENA_W - 90, this.px + Math.cos(spawnOffAng) * 115));
        const sy = Math.max(90, Math.min(ARENA_H - 90, this.py + Math.sin(spawnOffAng) * 115));
        this.mafiaSummons.push({
          id: this.nextMafiaSummonId++,
          x: sx,
          y: sy,
          vx: 0,
          vy: 0,
          hp: 250,
          maxHp: 250,
          radius: 44,
          angle: aimAngle,
          walkPhase: 0,
          hitFlash: 0,
          laserTick: 0,
          laserSfx: 0,
          firing: false,
          aimX: sx + Math.cos(aimAngle) * 260,
          aimY: sy + Math.sin(aimAngle) * 260,
        });
        this.pAttackKind = 'usc_mafia_help';
        this.pCastAnim = 1;
        this.sfx.teleport();
        this.shockwaves.push({
          x: sx,
          y: sy,
          radius: 18,
          maxRadius: 120,
          color: '#84cc16',
          life: 0.34,
          maxLife: 0.34,
        });
        this.spawnBurst(sx, sy, '#a3e635', 18);
        this.spawnFloatingText(sx, sy - 64, `🕶️ МАФИЯ ПРИБЫЛА (${this.mafiaSummons.length}/3)!`, '#a3e635', true);
      } else if (slot === 5) {
        // Телепорт руки — руки из портала за спиной врага хватают его, телепортируют к тебе и отбрасывают колонками на всю карту (675 урона, КД 17с)
        const targets = this.getLivingTargets();
        const t = targets.length > 0 ? nearest : null;
        if (!t) {
          this.pAttackKind = 'usc_teleport_hands';
          this.pCastAnim = 0.8;
          this.sfx.utsmSoundWave();
          this.shockwaves.push({
            x: this.px,
            y: this.py,
            radius: 26,
            maxRadius: 340,
            color: '#fb923c',
            life: 0.42,
            maxLife: 0.42,
          });
        } else {
          const awayAngle = Math.atan2(t.y - this.py, t.x - this.px);
          const behindDist = t.radius + 78;
          this.pUscGrabTargetKey = t.key;
          this.pUscGrabAngle = awayAngle;
          this.pUscGrabPortalX = Math.max(40, Math.min(ARENA_W - 40, t.x + Math.cos(awayAngle) * behindDist));
          this.pUscGrabPortalY = Math.max(40, Math.min(ARENA_H - 40, t.y + Math.sin(awayAngle) * behindDist));
          this.pUscGrabTimer = 1.05;
          this.pUscGrabTeleported = false;
          this.pUscGrabBlasted = false;
          this.pAttackKind = 'usc_teleport_hands';
          this.pCastAnim = 1;
          this.sfx.teleport();
          this.spawnBurst(this.pUscGrabPortalX, this.pUscGrabPortalY, '#fb923c', 16);
          this.spawnFloatingText(t.x, t.y - t.radius - 28, '🌀 ТЕЛЕПОРТ РУК!', '#fb923c', true);
        }
      }
    } else if (this.charId === 'gt5') {
      // Cancel invisibility immediately on any attacking skill (everything except mode switch & invisibility itself)
      const isNonAttackSkill =
        (!this.pGt5BattleMode && slot === 6) ||
        (this.pGt5BattleMode && (slot === 2 || slot === 5));
      if (!isNonAttackSkill && this.pGt5InvisibleTimer > 0) {
        this.stopGt5Invisibility(true);
      }

      if (!this.pGt5BattleMode) {
        if (slot === 0) {
          // Удар — 130 урона (кд 1.8с)
          this.sfx.punch();
          this.pAttackKind = 'gt5_punch';
          this.pSwing = 1;
          this.spawnMeleeSlash(aimAngle, 170, '#f59e0b', 130, 460, false);
        } else if (slot === 1) {
          // Бластеры головы — 20 оранжевых орбов по 6 урона (10 пар × 2 пушки, кд 8с)
          this.pAttackKind = 'gt5_head_blasters';
          this.pCastAnim = 1;
          this.pGt5HeadBlasterAngle = aimAngle;
          this.pGt5HeadBlasterBurstLeft = 9;
          this.pGt5HeadBlasterBurstTick = 0.045;
          this.fireGt5HeadBlasterPair(aimAngle, nearest);
          this.spawnFloatingText(this.px, this.py - 84, '🔥 БЛАСТЕРЫ ГОЛОВЫ ×20!', '#fb923c', true);
        } else if (slot === 2) {
          // Выстрел ядром — жёлтый орб с фиолетовыми частицами: 100 урона + стан 2с (особая катсцена на Astro Deteiner) [кд 25с]
          this.sfx.orb();
          this.pAttackKind = 'gt5_core_shot';
          this.pCastAnim = 1;
          const corePos = this.getPlayerCorePos();
          this.pushPlayerProjectile({
            fromPlayer: true,
            x: corePos.x + Math.cos(aimAngle) * 20,
            y: corePos.y + Math.sin(aimAngle) * 20,
            vx: Math.cos(aimAngle) * 760,
            vy: Math.sin(aimAngle) * 760,
            radius: 20,
            damage: 100,
            knockback: 260,
            color: '#facc15',
            coreColor: '#c084fc',
            life: 2.8,
            splashRadius: 95,
            kind: 'orb',
            uncatchableByDetainer: true,
            gt5StunSec: 2.0,
            gt5CoreDetainerEffect: true,
          });
          this.spawnBurst(corePos.x, corePos.y, '#c084fc', 16);
          this.spawnFloatingText(this.px, this.py - 84, '🟡 ВЫСТРЕЛ ЯДРОМ!', '#facc15', true);
        } else if (slot === 3) {
          // Лазеры — из рук и плеч: 400 дпс (4 × 10 / 0.1с), до 15с, -45% скорости (если руки отсоединены — только плечи 200 дпс)
          this.pGt5LaserActive = true;
          this.pGt5LaserMode = 'normal';
          this.pGt5LaserTimer = 15.0;
          this.pGt5LaserSfxTimer = 0.65;
          this.pAttackKind = this.pGt5ArmsDetached ? 'gt5_battle_lasers' : 'gt5_lasers';
          this.pCastAnim = 1;
          this.sfx.laser(1.2);
          const emitterIndices = this.pGt5ArmsDetached ? ([2, 3] as const) : ([0, 1, 2, 3] as const);
          for (const emitterIndex of emitterIndices) {
            this.spawnSustainedBeam({
              fromPlayer: true,
              emitterIndex,
              getOrigin: () =>
                getGt5LaserOrigins(this.px, this.py, this.pRadius, this.getPlayerSpriteOpts())[emitterIndex] ??
                this.getPlayerCorePos(),
              angle: aimAngle,
              length: 1220,
              width: emitterIndex < 2 ? 15 : 13,
              color: '#facc15',
              followOwnerAim: true,
              trackRate: 0,
              duration: 1.0,
              ticks: 10,
              damagePerTick: 10,
              knockbackPerTick: 0,
              infinite: true,
              tag: 'gt5_lasers',
            });
          }
          this.spawnFloatingText(
            this.px,
            this.py - 84,
            this.pGt5ArmsDetached ? '⚡ ЛАЗЕРЫ ПЛЕЧ (200/с)!' : '⚡ ЛАЗЕРЫ (400/с)!',
            '#fde047',
            true
          );
        } else if (slot === 4) {
          // Щит — жёлтый энергощит на 150 ХП (×6 в PvP) [кд 15с]
          const shieldAmt = 150 * (this.isPvpMode ? 6 : 1);
          this.pShield = Math.max(this.pShield, shieldAmt);
          this.pMaxShield = Math.max(this.pMaxShield, shieldAmt);
          this.pAttackKind = 'shield';
          this.pCastAnim = 0.85;
          this.sfx.shield();
          this.shockwaves.push({
            x: this.px,
            y: this.py,
            radius: 26,
            maxRadius: 170,
            color: '#fbbf24',
            life: 0.36,
            maxLife: 0.36,
          });
          this.spawnBurst(this.px, this.py, '#fde047', 16);
          this.spawnFloatingText(this.px, this.py - 84, `🛡️ ЭНЕРГОЩИТ +${shieldAmt}!`, '#fbbf24', true);
        } else if (slot === 5) {
          // Отсоединить руки — 2 дрона по 70 ХП, каждый 200 ДПС, возврат через 20с или по повторному нажатию [кд 20с]
          if (this.pGt5LaserActive && this.pGt5LaserMode === 'normal') {
            for (let i = this.beams.length - 1; i >= 0; i--) {
              if (this.beams[i].tag === 'gt5_lasers' && this.beams[i].emitterIndex < 2) {
                this.beams.splice(i, 1);
              }
            }
          }
          this.pGt5ArmsDetached = true;
          this.pGt5ArmTimer = 20.0;
          this.gt5ArmDrones = (['left', 'right'] as const).map((side, idx) => {
            const offAng = aimAngle + (idx === 0 ? -Math.PI * 0.45 : Math.PI * 0.45);
            const sx = Math.max(80, Math.min(ARENA_W - 80, this.px + Math.cos(offAng) * 108));
            const sy = Math.max(80, Math.min(ARENA_H - 80, this.py + Math.sin(offAng) * 108));
            return {
              id: this.nextGt5ArmDroneId++,
              side,
              x: sx,
              y: sy,
              vx: 0,
              vy: 0,
              hp: 70,
              maxHp: 70,
              radius: 46,
              angle: aimAngle,
              hitFlash: 0,
              laserTick: 0,
              laserSfx: 0,
              firing: false,
              aimX: sx + Math.cos(aimAngle) * 200,
              aimY: sy + Math.sin(aimAngle) * 200,
            };
          });
          this.pCastAnim = 0.85;
          this.sfx.dash();
          this.spawnBurst(this.px, this.py, '#fb923c', 18);
          this.spawnFloatingText(this.px, this.py - 84, '🦾 РУКИ ОТСОЕДИНЕНЫ (2×200/с, 20с)!', '#fb923c', true);
        } else if (slot === 6) {
          // Перейти в Боевой режим (КД 3с общий)
          if (this.pGt5LaserActive) {
            this.stopGt5Lasers(true);
          }
          this.pGt5BattleMode = true;
          this.gt5NormalCooldowns[6] = 3.0;
          this.gt5BattleCooldowns[5] = 3.0;
          this.cooldowns = [...this.gt5BattleCooldowns];
          this.pAttackKind = 'mode_switch';
          this.pCastAnim = 0.7;
          this.sfx.modeSwitch(true);
          this.shockwaves.push({
            x: this.px,
            y: this.py,
            radius: 22,
            maxRadius: 175,
            color: '#f97316',
            life: 0.34,
            maxLife: 0.34,
          });
          this.spawnFloatingText(this.px, this.py - 84, '⚔️ БОЕВОЙ РЕЖИМ!', '#fb923c', true);
        } else if (slot === 7) {
          this.startGt5MissMe(aimAngle);
        }
      } else {
        // Боевой режим G-T 5.0
        if (slot === 0) {
          // Меч — 200 урона (кд 2.1с)
          this.sfx.hammerHit();
          this.pAttackKind = 'gt5_sword';
          this.pSwing = 1;
          this.spawnMeleeSlash(aimAngle, 185, '#fb923c', 200, 500, true);
        } else if (slot === 1) {
          // Вбить в землю — захват 200 + добивание обеими руками 400 (кд 35с)
          const targets = this.getLivingTargets();
          const t = targets.length > 0 ? nearest : null;
          if (!t || Math.hypot(t.x - this.px, t.y - this.py) > 420 + t.radius) {
            this.gt5BattleCooldowns[1] = 0;
            this.cooldowns = [...this.gt5BattleCooldowns];
            this.spawnFloatingText(this.px, this.py - 84, '📏 ПОДОЙДИТЕ БЛИЖЕ К ВРАГУ!', '#f87171', true);
          } else {
            this.pGt5SlamTimer = 1.6;
            this.pGt5SlamTargetKey = t.key;
            this.pGt5SlamAngle = Math.atan2(t.y - this.py, t.x - this.px);
            this.pGt5SlamHit1 = false;
            this.pGt5SlamHit2 = false;
            this.pAngle = this.pGt5SlamAngle;
            this.pAttackKind = 'gt5_slam';
            this.pCastAnim = 1;
            this.sfx.punch();
            this.spawnFloatingText(this.px, this.py - 84, '💥 ЗАХВАТ В ЗЕМЛЮ!', '#f97316', true);
          }
        } else if (slot === 2) {
          // Невидимость — 10с (вкл/выкл, спадает при атаке) [кд 25с]
          this.pGt5InvisibleTimer = 10.0;
          this.sfx.teleport();
          this.spawnBurst(this.px, this.py, '#e2e8f0', 14);
          this.spawnFloatingText(this.px, this.py - 84, '👻 НЕВИДИМОСТЬ (10с)!', '#e2e8f0', true);
        } else if (slot === 3) {
          // Лазеры плеч — 200 дпс (2 × 10 / 0.1с), до 15с, -25% скорости [кд 20с]
          this.pGt5LaserActive = true;
          this.pGt5LaserMode = 'battle';
          this.pGt5LaserTimer = 15.0;
          this.pGt5LaserSfxTimer = 0.65;
          this.pAttackKind = 'gt5_battle_lasers';
          this.pCastAnim = 1;
          this.sfx.laser(1.1);
          for (const emitterIndex of [2, 3] as const) {
            this.spawnSustainedBeam({
              fromPlayer: true,
              emitterIndex,
              getOrigin: () =>
                getGt5LaserOrigins(this.px, this.py, this.pRadius, this.getPlayerSpriteOpts())[emitterIndex] ??
                this.getPlayerCorePos(),
              angle: aimAngle,
              length: 1220,
              width: 14,
              color: '#fde047',
              followOwnerAim: true,
              trackRate: 0,
              duration: 1.0,
              ticks: 10,
              damagePerTick: 10,
              knockbackPerTick: 0,
              infinite: true,
              tag: 'gt5_lasers',
            });
          }
          this.spawnFloatingText(this.px, this.py - 84, '⚡ ЛАЗЕРЫ ПЛЕЧ (200/с)!', '#fde047', true);
        } else if (slot === 4) {
          // Щит раш — рывок вперёд со щитом на 200 урона [кд 10с]
          this.pGt5ShieldRushTimer = 0.48;
          this.pGt5ShieldRushAngle = aimAngle;
          this.pGt5ShieldRushHitKeys.clear();
          this.pAttackKind = 'gt5_shield_bash';
          this.pCastAnim = 0.85;
          this.sfx.dash();
          this.sfx.shield();
          this.shockwaves.push({
            x: this.px,
            y: this.py,
            radius: 24,
            maxRadius: 155,
            color: '#fbbf24',
            life: 0.3,
            maxLife: 0.3,
          });
          this.spawnFloatingText(this.px, this.py - 84, '🛡️ ЩИТ РАШ (200)!', '#fbbf24', true);
        } else if (slot === 5) {
          // Вернуться в Обычный режим (КД 3с общий)
          if (this.pGt5LaserActive) {
            this.stopGt5Lasers(true);
          }
          this.pGt5BattleMode = false;
          this.gt5NormalCooldowns[6] = 3.0;
          this.gt5BattleCooldowns[5] = 3.0;
          this.cooldowns = [...this.gt5NormalCooldowns];
          this.pAttackKind = 'mode_switch';
          this.pCastAnim = 0.7;
          this.sfx.modeSwitch(false);
          this.shockwaves.push({
            x: this.px,
            y: this.py,
            radius: 22,
            maxRadius: 175,
            color: '#f59e0b',
            life: 0.34,
            maxLife: 0.34,
          });
          this.spawnFloatingText(this.px, this.py - 84, '🔄 ОБЫЧНЫЙ РЕЖИМ!', '#f59e0b', true);
        } else if (slot === 6) {
          this.startGt5MissMe(aimAngle);
        }
      }
    } else if (this.charId === 'drillman') {
      if (slot === 0) {
        // Удар: 20/0.1s в течение 0.3s (3 удара по 20 = 60 урона)
        this.pDrillPunchTimer = 0.3;
        this.pDrillPunchTick = 0.1;
        this.pDrillPunchTicksLeft = 2;
        this.pDrillPunchAngle = aimAngle;
        this.pAttackKind = 'drill_punch';
        this.pSwing = 1;
        this.sfx.punch();
        this.spawnMeleeSlash(aimAngle, 134, '#f97316', 20, 85, false);
      } else if (slot === 1) {
        // Выстрел ядра: красный луч 20/0.1s в течение 1.0s
        this.pDrillCoreBeamTimer = 1.0;
        this.pAttackKind = 'drill_core_beam';
        this.pCastAnim = 1;
        this.sfx.laser(1.0);
        this.spawnSustainedBeam({
          fromPlayer: true,
          emitterIndex: 0,
          getOrigin: () => this.getPlayerCorePos(),
          angle: aimAngle,
          length: 1200,
          width: 24,
          color: '#ef4444',
          followOwnerAim: true,
          trackRate: 5.5,
          duration: 1.0,
          ticks: 10,
          damagePerTick: 20,
          knockbackPerTick: 18,
          tag: 'drill_core_beam',
        });
        this.spawnFloatingText(this.px, this.py - 68, '🔴 ЛУЧ ЯДРА!', '#ef4444', true);
      } else if (slot === 2) {
        // Сверло: закапывается под землю на 5с (невидим для врагов + 20/с урона сверху)
        this.pDrillBurrowTimer = 5.0;
        this.pDrillBurrowTick = 0.25;
        this.pAttackKind = 'drill_burrow';
        this.pCastAnim = 0.9;
        this.sfx.dash();
        this.screenShake = Math.min(12, this.screenShake + 6);
        this.spawnBurst(this.px, this.py, '#f97316', 20);
        this.shockwaves.push({
          x: this.px,
          y: this.py,
          radius: 18,
          maxRadius: 135,
          color: '#fb923c',
          life: 0.35,
          maxLife: 0.35,
        });
        this.spawnFloatingText(this.px, this.py - 68, '⛏️ ПОД ЗЕМЛЮ (5с)!', '#fb923c', true);
      } else if (slot === 3) {
        // Разлом: разлом через всю карту на 15с, 10/с урона врагам на нём
        this.pAttackKind = 'drill_fissure';
        this.pCastAnim = 0.95;
        this.sfx.explosion(0.36);
        this.screenShake = Math.min(16, this.screenShake + 10);
        const seg = this.clipLineToArena(this.px, this.py, aimAngle);
        this.drillFissures.push({
          x1: seg.x1,
          y1: seg.y1,
          x2: seg.x2,
          y2: seg.y2,
          life: 15.0,
          maxLife: 15.0,
          tickTimer: 0.15,
        });
        this.spawnBurst(this.px, this.py, '#ea580c', 22);
        this.shockwaves.push({
          x: this.px,
          y: this.py,
          radius: 22,
          maxRadius: 195,
          color: '#ea580c',
          life: 0.4,
          maxLife: 0.4,
        });
        this.spawnFloatingText(this.px, this.py - 72, '🌋 РАЗЛОМ ЧЕРЕЗ ВСЮ КАРТУ!', '#fb923c', true);
      }
    } else if (this.charId === 'watchman_tvman') {
      if (slot === 0) {
        // Меч - 375 урона (кд 2.3с)
        this.sfx.hammerHit();
        this.pAttackKind = 'wm_tv_sword';
        this.pSwing = 1;
        this.screenShake = Math.min(14, this.screenShake + 6);
        this.spawnMeleeSlash(aimAngle, 200, '#a855f7', 375, 440, true);
      } else if (slot === 1) {
        // Размашистый меч - 2с летит в пол, светится фиолетовым и взрывается на 900 урона (кд 7с)
        this.sfx.dash();
        this.pWmTvSlamTimer = 2.0;
        this.pWmTvSlamTriggered = false;
        this.pWmTvSlamAngle = aimAngle;
        this.pAttackKind = 'wm_tv_sweep';
        this.pSwing = 1;
        this.spawnFloatingText(this.px, this.py - 78, '⚔️ ГИГАНТСКИЙ ЗАМАХ (2с)!', '#d946ef', true);
      } else if (slot === 2) {
        // Выстрел с бластерами - фиолетовый орб с бластера на правой руке (1050 урона, кд 10с / 5с на 100 мастери)
        this.pWmTvBlasterAnim = 1;
        this.pAttackKind = 'wm_tv_blaster';
        this.pCastAnim = 1;
        this.sfx.laser(0.45);
        this.sfx.orb();
        const opts = this.getPlayerSpriteOpts();
        const hands = getHeroHandWorldPositions(
          'watchman_tvman',
          this.px,
          this.py,
          this.pRadius * this.pScaleMultiplier,
          opts
        );
        const muzzle = hands[1] ?? core;
        const orbAngle = this.autoAim ? Math.atan2(nearest.y - muzzle.y, nearest.x - muzzle.x) : aimAngle;
        this.pushPlayerProjectile({
          fromPlayer: true,
          x: muzzle.x + Math.cos(orbAngle) * 16,
          y: muzzle.y + Math.sin(orbAngle) * 16,
          vx: Math.cos(orbAngle) * 840,
          vy: Math.sin(orbAngle) * 840,
          radius: 28,
          damage: 1050,
          knockback: 540,
          color: '#a855f7',
          coreColor: '#f3e8ff',
          life: 2.4,
          splashRadius: 120,
          kind: 'orb',
        });
        this.spawnBurst(muzzle.x, muzzle.y, '#c084fc', 16);
        this.spawnFloatingText(this.px, this.py - 76, '💥 БЛАСТЕР (1050)!', '#c084fc', true);
      } else if (slot === 3) {
        // Выстрел ядром - фиолетовый орб на 75 урона (кд 1.5с)
        this.pAttackKind = 'wm_tv_core_shot';
        this.pCastAnim = 0.85;
        this.sfx.orb();
        const orbAngle = this.autoAim ? Math.atan2(nearest.y - core.y, nearest.x - core.x) : aimAngle;
        this.pushPlayerProjectile({
          fromPlayer: true,
          x: core.x + Math.cos(orbAngle) * 16,
          y: core.y + Math.sin(orbAngle) * 16,
          vx: Math.cos(orbAngle) * 780,
          vy: Math.sin(orbAngle) * 780,
          radius: 17,
          damage: 75,
          knockback: 260,
          color: '#9333ea',
          coreColor: '#f5d0fe',
          life: 2.3,
          splashRadius: 72,
          kind: 'orb',
        });
        this.spawnBurst(core.x, core.y, '#a855f7', 10);
      } else if (slot === 4) {
        // Щит - фиолетовый щит на 250 хп (275 на 25 мастери)
        const shieldMult = this.isPvpMode ? 6 : 1;
        const shieldAmt = getEffectiveHeroMaxShield('watchman_tvman', 250, this.charMastery) * shieldMult;
        this.pMaxShield = Math.max(this.pMaxShield, shieldAmt);
        this.pShield = shieldAmt;
        this.pAttackKind = 'wm_tv_shield';
        this.pCastAnim = 0.7;
        this.sfx.shield();
        this.shockwaves.push({
          x: this.px,
          y: this.py,
          radius: 26,
          maxRadius: 155,
          color: '#a855f7',
          life: 0.34,
          maxLife: 0.34,
        });
        this.spawnBurst(this.px, this.py, '#c084fc', 16);
        this.spawnFloatingText(this.px, this.py - 78, `🛡️ ЩИТ +${Math.round(shieldAmt)}`, '#d8b4fe', true);
      } else if (slot === 5) {
        // Луч ядра - фиолетовый луч 262.5 dps в течение 5 секунд (кд 30с)
        this.pWmTvCoreBeamTimer = 5.0;
        this.pWmTvCoreBeamSfx = 0.85;
        this.pAttackKind = 'wm_tv_core_beam';
        this.pCastAnim = 1;
        this.sfx.laser(1.0);
        this.spawnSustainedBeam({
          fromPlayer: true,
          emitterIndex: 0,
          getOrigin: () => this.getPlayerCorePos(),
          angle: aimAngle,
          length: 1420,
          width: 34,
          color: '#a855f7',
          followOwnerAim: true,
          trackRate: 0,
          duration: 5.0,
          ticks: 50,
          damagePerTick: 26.25,
          knockbackPerTick: 14,
          tag: 'wm_tv_core_beam',
        });
        this.spawnFloatingText(this.px, this.py - 80, '⚡ ЛУЧ ЯДРА (262.5/с × 5с)!', '#c084fc', true);
      } else if (slot === 6) {
        // Красный экран - 4 экрана на 7с, 75/с всем врагам на карте, стоп обоим, но игрок может атаковать (кд 15с)
        this.pWmTvRedScreenTimer = 7.0;
        this.pWmTvRedScreenTick = 0.01;
        this.pAttackKind = 'wm_tv_red_screen';
        this.pCastAnim = 1;
        this.sfx.playTvScreen({ duration: 7.0, gain: 0.65 });
        this.screenShake = Math.min(14, this.screenShake + 8);
        this.shockwaves.push({
          x: this.px,
          y: this.py,
          radius: 30,
          maxRadius: 560,
          color: '#ef4444',
          life: 0.5,
          maxLife: 0.5,
        });
        this.spawnFloatingText(this.px, this.py - 82, '🟥 КРАСНЫЙ ЭКРАН (75/с × 7с)!', '#ef4444', true);
      } else if (slot === 7) {
        // Клешни с плеч - самонаводка, 450 урона при попадании (кд 6с)
        this.pWmTvClawsOut = true;
        this.pAttackKind = 'wm_tv_claws';
        this.pCastAnim = 0.85;
        this.sfx.dash();
        const dorsalClaws = getHeroLaserWorldOrigins(
          'watchman_tvman',
          this.px,
          this.py,
          this.pRadius * this.pScaleMultiplier,
          this.getPlayerSpriteOpts()
        );
        const clawOrigin = dorsalClaws[1] ?? dorsalClaws[0];
        const clawAng = this.autoAim ? Math.atan2(nearest.y - clawOrigin.y, nearest.x - clawOrigin.x) : aimAngle;
        this.pushPlayerProjectile({
          fromPlayer: true,
          x: clawOrigin.x,
          y: clawOrigin.y,
          vx: Math.cos(clawAng) * 720,
          vy: Math.sin(clawAng) * 720,
          radius: 48,
          damage: 450,
          knockback: 380,
          color: '#c084fc',
          coreColor: '#f3e8ff',
          life: 5.5,
          kind: 'wm_claws',
          homing: true,
          targetKey: nearest?.key,
          uncatchableByDetainer: true,
        });
        this.spawnBurst(clawOrigin.x, clawOrigin.y, '#c084fc', 12);
        this.spawnFloatingText(this.px, this.py - 78, '🦾 КЛЕШНИ (450)!', '#d8b4fe', true);
      } else if (slot === 8) {
        // Поглощение ядром — активный щит ядра на 4.5с (хил от вражеских лазеров) [кд 11с]
        this.pTvmanAbsorbTimer = 4.5;
        this.pTvmanClawAbsorbTimer = Math.max(this.pTvmanClawAbsorbTimer, 0.35);
        this.pCastAnim = Math.max(this.pCastAnim, 0.55);
        this.sfx.shield();
        this.shockwaves.push({
          x: core.x,
          y: core.y,
          radius: 16,
          maxRadius: 96,
          color: '#4ade80',
          life: 0.28,
          maxLife: 0.28,
        });
        this.spawnBurst(core.x, core.y, '#4ade80', 14);
        this.spawnFloatingText(this.px, this.py - 60, '🛡️ ПОГЛОЩЕНИЕ ЯДРОМ (4.5с)!', '#4ade80', true);
      }
    } else if (this.charId === 'jeffrey') {
      if (slot === 0) {
        // Стомп — 2с зарядка ноги, затем 700 урона по площади (кд 5с)
        this.pJeffreyStompTimer = 2.0;
        this.pJeffreyStompHit = false;
        this.pAttackKind = 'jeffrey_stomp';
        this.pCastAnim = 0.8;
        this.sfx.dash();
        this.spawnFloatingText(this.px, this.py - 84, '🦶 ЗАРЯД СТОМПА (2с)...', '#d8b4fe', true);
      } else if (slot === 1) {
        // Лазеры Клешней — 2 фиолетовых лазера по 200 дпс (всего 400 дпс) 3с со взрывами (кд 6с)
        this.pJeffreyClawLasersTimer = 3.0;
        this.pJeffreyClawLasersSfx = 0.85;
        this.pJeffreyClawExplosionSfx = 0;
        this.pAttackKind = 'jeffrey_claw_lasers';
        this.pCastAnim = 1;
        this.sfx.laser(0.95);
        for (const emitterIndex of [0, 1] as const) {
          this.spawnSustainedBeam({
            fromPlayer: true,
            emitterIndex,
            getOrigin: () =>
              getHeroLaserWorldOrigins(
                'jeffrey',
                this.px,
                this.py,
                this.pRadius * this.pScaleMultiplier,
                this.getPlayerSpriteOpts()
              )[emitterIndex] ?? this.getPlayerCorePos(),
            angle: aimAngle,
            length: 1120,
            width: 24,
            color: '#c084fc',
            followOwnerAim: true,
            trackRate: 0,
            duration: 3.0,
            ticks: 30,
            damagePerTick: 20, // 20 dmg * 10 ticks/s = 200 DPS each claw -> 400 DPS total
            knockbackPerTick: 16,
            tag: 'jeffrey_claw_laser',
          });
        }
        this.spawnFloatingText(this.px, this.py - 84, '🟣 ЛАЗЕРЫ КЛЕШНЕЙ (400 ДПС)!', '#e879f9', true);
      } else if (slot === 2) {
        // Помехи — экран мерцает, телепорт в Чёрное Измерение на 15с, субтитры и удар 2 руками 2000 урона (кд 30с)
        this.pJeffreyInterfTimer = 2.8;
        this.pJeffreyInterfFlickerDone = false;
        this.pJeffreyInterfStrikeDone = false;
        this.pJeffreyGlitchTimer = 1.0;
        this.pJeffreySubtitles =
          "WHO'S MAD DOG IS OFF THE LEASH? THIS IS MY RESIDENCE. MY UNIVERSE. I AM GOD HERE!";
        this.pJeffreySubtitlesTimer = 5.0;
        this.pAttackKind = 'jeffrey_interference';
        this.pCastAnim = 1;
        this.sfx.dash();
        this.screenShake = Math.min(18, this.screenShake + 10);
      }
    } else if (this.charId === 'astro_speakerman') {
      const xp = getCharacterMasteryXp('astro_speakerman', this.charMastery);
      const blasterOrbDmg = hasMasteryPerk('astro_speakerman', xp, 500) ? 950 : 750;
      if (slot === 0) {
        // Копьё — ближний удар 95 урона (кд 1.6с)
        this.pAttackKind = 'astro_spear';
        this.pSwing = 1;
        this.sfx.hammerHit();
        this.spawnMeleeSlash(aimAngle, 185, '#ef4444', 95, 360, true);
      } else if (slot === 1) {
        // Бластер — медленный красный орб 750 (950 на M500) урона, красный экран + тряска 2с при попадании
        this.pAstroBlasterAnim = 1;
        this.pAttackKind = 'astro_blaster';
        this.pCastAnim = 1;
        this.sfx.orb();
        const origins = getHeroLaserWorldOrigins(
          'astro_speakerman',
          this.px,
          this.py,
          this.pRadius * this.pScaleMultiplier,
          this.getPlayerSpriteOpts()
        );
        const muzzle = origins[0] ?? this.getPlayerCorePos();
        const shotAng = this.autoAim ? Math.atan2(nearest.y - muzzle.y, nearest.x - muzzle.x) : aimAngle;
        this.pushPlayerProjectile({
          fromPlayer: true,
          x: muzzle.x + Math.cos(shotAng) * 18,
          y: muzzle.y + Math.sin(shotAng) * 18,
          vx: Math.cos(shotAng) * 440,
          vy: Math.sin(shotAng) * 440,
          radius: 26,
          damage: blasterOrbDmg,
          knockback: 460,
          color: '#ef4444',
          coreColor: '#fee2e2',
          life: 3.4,
          splashRadius: 120,
          kind: 'orb',
          astroRedScreenOnHit: true,
        });
        this.spawnBurst(muzzle.x, muzzle.y, '#ef4444', 14);
        this.spawnFloatingText(this.px, this.py - 74, `🔴 КРАСНЫЙ ОРБ (${blasterOrbDmg})!`, '#f87171', true);
      } else if (slot === 2) {
        // Выстрел в воздухе — раскручиваешь катушку, вылетаешь и стреляешь орбом; враги не двигаются
        this.pAstroAirShotTimer = 1.65;
        this.pAstroAirShotFired = false;
        this.pAttackKind = 'astro_air_shot';
        this.pCastAnim = 1;
        this.sfx.utsmJetpack();
        this.spawnBurst(this.px, this.py, '#ef4444', 18);
        this.spawnFloatingText(this.px, this.py - 84, '🌀 ВЗЛЁТ С КАТУШКОЙ!', '#f87171', true);
        if (this.isPvpMode) {
          this.onPvpEvent?.({
            kind: 'pvp_slow',
            factor: 0,
            duration: 1.65,
          });
        }
      } else if (slot === 3) {
        // Колонки — звуковой крик как перегруженный ×1.5 урона (69 за тик 0.2с = 345 дпс)
        this.pAstroSoundBlastTimer = 2.86;
        this.pAstroSoundBlastTriggered = false;
        this.pAstroSoundBlastTick = 0;
        this.pAstroSoundBlastAngle = aimAngle;
        this.pAngle = aimAngle;
        this.pAttackKind = 'astro_speakers';
        this.pCastAnim = 1;
        this.sfx.dash();
        this.spawnBurst(this.px, this.py, '#ef4444', 14);
      } else if (slot === 4) {
        // Отсоединить колонки — 2 дрона по 100 ХП, каждый орёт по 80 дпс (кд 20с при возврате/смерти)
        this.pAstroSpeakersDetached = true;
        this.pAstroSoundBlastTimer = 0;
        const perp = aimAngle + Math.PI * 0.5;
        this.astroSpeakerDrones = (['left', 'right'] as const).map((side) => {
          const sign = side === 'left' ? -1 : 1;
          return {
            id: this.nextAstroSpeakerDroneId++,
            side,
            x: this.px + Math.cos(perp) * 46 * sign,
            y: this.py + Math.sin(perp) * 46 * sign,
            vx: 0,
            vy: 0,
            hp: 100,
            maxHp: 100,
            radius: 28,
            angle: aimAngle,
            hitFlash: 0,
            tickTimer: 0.1,
            sfxTimer: 0.2,
            firing: false,
            aimX: this.px + Math.cos(aimAngle) * 200,
            aimY: this.py + Math.sin(aimAngle) * 200,
          };
        });
        this.pAttackKind = 'astro_detach_speakers';
        this.pCastAnim = 0.7;
        this.sfx.dash();
        this.spawnBurst(this.px, this.py, '#ef4444', 16);
        this.spawnFloatingText(this.px, this.py - 84, '📡 КОЛОНКИ ОТСОЕДИНЕНЫ!', '#f87171', true);
      } else if (slot === 5) {
        // Ядро — 100 дпс до 6с, можно выключить в любой момент (кд 15с при выключении)
        this.pAstroCoreBeamTimer = 6.0;
        this.pAstroCoreBeamSfx = 0.85;
        this.pAttackKind = 'astro_core';
        this.pCastAnim = 1;
        this.sfx.laser(0.8);
        this.spawnSustainedBeam({
          fromPlayer: true,
          emitterIndex: 0,
          getOrigin: () => this.getPlayerCorePos(),
          angle: aimAngle,
          length: 1120,
          width: 28,
          color: '#ef4444',
          followOwnerAim: true,
          trackRate: 0,
          duration: 6.0,
          ticks: 60,
          damagePerTick: 10, // 10 dmg / 0.1s = 100 DPS
          knockbackPerTick: 18,
          tag: 'astro_core',
        });
        this.spawnFloatingText(this.px, this.py - 78, '💥 ЯДРО (100 ДПС, ВЫКЛ C/6)!', '#f87171', true);
      } else if (slot === 6) {
        // Бросок копья — 100% попадание 300 урона, 3с без копья в руках (кд 6с)
        this.pAstroSpearMissingTimer = 3.0;
        this.pAttackKind = 'astro_spear_throw';
        this.pSwing = 1;
        this.sfx.dash();
        const hands = getHeroHandWorldPositions(
          'astro_speakerman',
          this.px,
          this.py,
          this.pRadius * this.pScaleMultiplier,
          this.getPlayerSpriteOpts()
        );
        const launchPos = hands[1] ?? { x: this.px, y: this.py };
        const throwAng = Math.atan2(nearest.y - launchPos.y, nearest.x - launchPos.x);
        this.pushPlayerProjectile({
          fromPlayer: true,
          x: launchPos.x + Math.cos(throwAng) * 16,
          y: launchPos.y + Math.sin(throwAng) * 16,
          vx: Math.cos(throwAng) * 1150,
          vy: Math.sin(throwAng) * 1150,
          radius: 20,
          damage: 300,
          knockback: 380,
          color: '#ef4444',
          coreColor: '#ffffff',
          life: 8.0,
          kind: 'spear',
          homing: true,
          targetKey: nearest?.key,
          uncatchableByDetainer: true,
        });
        this.spawnBurst(launchPos.x, launchPos.y, '#ef4444', 12);
        this.spawnFloatingText(this.px, this.py - 76, '🔱 БРОСОК КОПЬЯ (300)!', '#f87171', true);
      } else if (slot === 7) {
        // Дроп кик — отлёт назад + рывок ногой: 150 урона + откидывание + стан 2с (кд 10с)
        this.pAstroDropKickTimer = 0.72;
        this.pAstroDropKickAngle = aimAngle;
        this.pAstroDropKickHitDone = false;
        this.pAttackKind = 'astro_drop_kick';
        this.pSwing = 1;
        this.sfx.dash();
        this.spawnFloatingText(this.px, this.py - 76, '🦵 ДРОП КИК!', '#fb923c', true);
      } else if (slot === 8) {
        // Палач — спавнит 1 палача (250 ХП; на M1000 — 2 палача по 350 ХП), крест, лазер вверх, хил 10/с 15с
        const hasM1000 = hasMasteryPerk('astro_speakerman', xp, 1000);
        const activeExecs = this.astroExecAllies.filter((e) => e.hp > 0 && e.phase !== 'leaving').length;
        const maxSpawn = Math.max(0, 2 - activeExecs);
        const spawnCount = Math.min(maxSpawn, hasM1000 ? 2 : 1);
        const execHp = hasM1000 ? 350 : 250;
        for (let i = 0; i < spawnCount; i++) {
          const sideSign = i === 0 ? -1 : 1;
          const sx = Math.max(80, Math.min(ARENA_W - 80, this.px + sideSign * 115));
          const sy = Math.max(80, Math.min(ARENA_H - 80, this.py - 32));
          this.astroExecAllies.push({
            id: this.nextAstroExecId++,
            x: sx,
            y: sy,
            vx: 0,
            vy: 0,
            hp: execHp,
            maxHp: execHp,
            radius: 44,
            angle: aimAngle,
            walkPhase: 0,
            hitFlash: 0,
            phase: 'entering',
            phaseTimer: 0.45,
            crossX: sx,
            crossY: sy + 18,
            healTick: 0.5,
            healToastTick: 0,
          });
          this.spawnBurst(sx, sy, '#e11d48', 18);
        }
        this.pAstroExecSubtitles = 'No more hiding! All invaders will be executed';
        this.pAstroExecSubtitlesTimer = 4.2;
        this.pAttackKind = 'astro_executioner';
        this.pCastAnim = 0.85;
        this.sfx.teleport();
        this.spawnFloatingText(
          this.px,
          this.py - 84,
          spawnCount > 1 ? `⚔️ 2 ПАЛАЧА (${execHp} ХП)!` : `⚔️ ПАЛАЧ ПРИЗВАН (${execHp} ХП)!`,
          '#fb7185',
          true
        );
      } else if (slot === 9) {
        // Отражение — -35% скорости, ловит вражеские атаки и возвращает обратно (кд 6с при отпускании)
        this.pAstroReflectActive = true;
        this.pAstroReflectTimer = 5.0;
        this.pAttackKind = 'astro_reflect';
        this.pCastAnim = 0.8;
        this.sfx.shield();
        this.spawnBurst(this.px, this.py, '#fda4af', 14);
        this.spawnFloatingText(this.px, this.py - 78, '🛡️ ОТРАЖЕНИЕ АКТИВНО (0/V ВЕРНУТЬ)', '#fda4af', true);
      }
    }

    this.emitHud();
  }

  private getPlayerHitRadius(): number {
    return this.pRadius * this.pScaleMultiplier;
  }

  private releaseUscReflect(startCooldown: boolean) {
    let reflectedCount = 0;
    const targets = this.getLivingTargets();
    const nearest = targets.length > 0 ? this.getNearestLivingTarget() : null;
    for (const p of this.projectiles) {
      if (!p.uscFrozen) continue;
      p.uscFrozen = false;
      p.fromPlayer = true;
      const retAng = nearest
        ? Math.atan2(nearest.y - p.y, nearest.x - p.x)
        : Math.atan2(p.y - this.py, p.x - this.px);
      const speed = Math.max(820, (p.uscOrigSpeed ?? 560) * 1.4);
      p.vx = Math.cos(retAng) * speed;
      p.vy = Math.sin(retAng) * speed;
      p.damage = Math.max(48, Math.round((p.reflectDamage ?? p.damage) * 1.5));
      p.knockback = Math.max(240, p.knockback);
      p.life = Math.max(2.6, p.life);
      p.uncatchableByDetainer = true;
      p.color = '#38bdf8';
      p.coreColor = '#ffffff';
      this.spawnBurst(p.x, p.y, '#38bdf8', 8);
      if (this.isPvpMode) {
        this.onPvpEvent?.({
          kind: 'visual_projectile',
          x: p.x,
          y: p.y,
          vx: p.vx,
          vy: p.vy,
          radius: p.radius,
          damage: p.damage,
          color: p.color,
          coreColor: p.coreColor,
          life: p.life,
          splashRadius: p.splashRadius,
          projKind: p.kind,
          spinAngle: p.spinAngle,
        });
      }
      reflectedCount++;
    }
    this.pUscReflectActive = false;
    if (startCooldown) {
      const skills = this.getActiveSkillsForPlayer();
      if (skills[1]) {
        this.cooldowns[1] = skills[1].cooldown;
      }
    }
    this.sfx.speakerWave();
    this.shockwaves.push({
      x: this.px,
      y: this.py,
      radius: 28,
      maxRadius: 320,
      color: '#38bdf8',
      life: 0.35,
      maxLife: 0.35,
    });
    this.spawnFloatingText(
      this.px,
      this.py - 72,
      reflectedCount > 0 ? `🔊 ОТБИТО ×${reflectedCount}!` : '🔊 ОТБИТИЕ ВЫКЛ',
      '#38bdf8',
      reflectedCount > 0
    );
    this.emitHud();
  }

  private stopUscLaser(startCooldown: boolean) {
    if (!this.pUscLaserActive && this.pUscLaserTimer <= 0) return;
    this.pUscLaserActive = false;
    this.pUscLaserTimer = 0;
    this.pUscLaserSfxTimer = 0;
    for (let i = this.beams.length - 1; i >= 0; i--) {
      if (this.beams[i].tag === 'usc_triple_laser') {
        this.beams.splice(i, 1);
      }
    }
    if (startCooldown) {
      const skills = this.getActiveSkillsForPlayer();
      if (skills[2]) {
        this.cooldowns[2] = skills[2].cooldown;
      }
      this.spawnFloatingText(this.px, this.py - 68, '🔴 ЛАЗЕРЫ ВЫКЛ', '#f87171');
    }
    this.emitHud();
  }

  private damageMafiaSummon(summon: MafiaSummon, amount: number, kbx: number, kby: number, srcX?: number, srcY?: number) {
    if (summon.hp <= 0 || amount <= 0) return;
    summon.hp = Math.max(0, summon.hp - amount);
    summon.vx += kbx;
    summon.vy += kby;
    summon.hitFlash = 0.14;
    this.sfx.hit();
    this.spawnBurst(summon.x, summon.y, '#f87171', 8);
    this.spawnFloatingText(
      summon.x + (Math.random() - 0.5) * 24,
      summon.y - summon.radius - 12,
      `-${Math.round(amount)}`,
      '#fb923c',
      amount >= 100
    );
    if (summon.hp <= 0) {
      this.sfx.explosion(0.28);
      this.spawnBurst(summon.x, summon.y, '#84cc16', 22);
      this.spawnFloatingText(summon.x, summon.y - 52, '💀 МАФИЯ УНИЧТОЖЕНА!', '#f87171', true);
      const idx = this.mafiaSummons.indexOf(summon);
      if (idx !== -1) this.mafiaSummons.splice(idx, 1);
      if (this.activeBossSummonTarget === summon) {
        this.activeBossSummonTarget = null;
      }
      this.emitHud();
    }
  }

  private updateMafiaSummons(dt: number) {
    if (this.mafiaSummons.length === 0) return;
    const targets = this.getLivingTargets();
    const isTargetCharmed = (k: TargetKey) =>
      k === 'main' ? this.eCharmedTimer > 0 : k === 'ally' ? this.allyCharmedTimer > 0 : false;
    const damp = Math.pow(0.002, dt);

    for (let i = this.mafiaSummons.length - 1; i >= 0; i--) {
      const s = this.mafiaSummons[i];
      if (!s || s.hp <= 0) continue;
      s.hitFlash = Math.max(0, s.hitFlash - dt);
      s.firing = false;

      let bestTarget: EnemyTarget | null = null;
      let bestDist = Infinity;
      for (const t of targets) {
        if (isTargetCharmed(t.key)) continue;
        const d = Math.hypot(t.x - s.x, t.y - s.y);
        if (d < bestDist) {
          bestDist = d;
          bestTarget = t;
        }
      }

      if (bestTarget) {
        const ang = Math.atan2(bestTarget.y - s.y, bestTarget.x - s.x);
        s.angle = ang;
        const desiredDist = bestTarget.radius + s.radius + 175;
        if (bestDist > desiredDist + 18) {
          s.x += Math.cos(ang) * 250 * dt;
          s.y += Math.sin(ang) * 250 * dt;
          s.walkPhase += dt * 11;
        } else if (bestDist < desiredDist - 42) {
          s.x -= Math.cos(ang) * 140 * dt;
          s.y -= Math.sin(ang) * 140 * dt;
          s.walkPhase += dt * 8;
        }
        // Gentle separation from other summons
        for (let j = 0; j < this.mafiaSummons.length; j++) {
          if (i === j) continue;
          const other = this.mafiaSummons[j];
          const sepDx = s.x - other.x;
          const sepDy = s.y - other.y;
          const sepD = Math.hypot(sepDx, sepDy);
          if (sepD > 0 && sepD < 95) {
            s.x += (sepDx / sepD) * 110 * dt;
            s.y += (sepDy / sepD) * 110 * dt;
          }
        }

        if (bestDist <= 740) {
          s.firing = true;
          s.aimX = bestTarget.x;
          s.aimY = bestTarget.y;
          s.laserTick -= dt;
          s.laserSfx -= dt;
          if (s.laserSfx <= 0) {
            s.laserSfx = 0.72;
            this.sfx.laser(0.45);
          }
          if (s.laserTick <= 0) {
            s.laserTick = 0.2; // 3 dmg every 0.2s = exact 15 dmg/sec
            if (bestTarget.enemyId === 'detainer') {
              const healAmt = 1.5;
              if (bestTarget.key === 'ally') {
                this.allyHp = Math.min(this.allyMaxHp, this.allyHp + healAmt);
              } else {
                this.eHp = Math.min(this.eMaxHp, this.eHp + healAmt);
              }
            } else {
              this.damageTarget(bestTarget.key, 3, 0, 0, '#facc15', true);
            }
          }
        }
      }

      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vx *= damp;
      s.vy *= damp;
      if (this.isInfiniteMode) {
        const res = this.resolveBuildingCollisions(s.x, s.y, s.radius);
        s.x = res.x;
        s.y = res.y;
      }
      const pad = s.radius + 24;
      s.x = Math.max(pad, Math.min(ARENA_W - pad, s.x));
      s.y = Math.max(pad, Math.min(ARENA_H - pad, s.y));
    }
  }

  private fireMafiaAcidOrbPair(
    hands: [{ x: number; y: number }, { x: number; y: number }],
    aimAngle: number,
    nearest: { x: number; y: number }
  ) {
    for (let h = 0; h < 2; h++) {
      const muzzle = hands[h];
      const baseAng =
        this.autoAim && nearest
          ? Math.atan2(nearest.y - muzzle.y, nearest.x - muzzle.x)
          : aimAngle;
      const spread = (h === 0 ? -1 : 1) * 0.045;
      const shotAng = baseAng + spread;
      this.pushPlayerProjectile({
        fromPlayer: true,
        x: muzzle.x + Math.cos(shotAng) * 14,
        y: muzzle.y + Math.sin(shotAng) * 14,
        vx: Math.cos(shotAng) * 760,
        vy: Math.sin(shotAng) * 760,
        radius: 14,
        damage: 22.5,
        knockback: 145,
        color: '#84cc16',
        coreColor: '#ecfccb',
        life: 2.1,
        splashRadius: 48,
        kind: 'orb',
        spawnAcidPool: true,
        applyAcidDot: true,
      });
      this.spawnBurst(muzzle.x, muzzle.y, '#84cc16', 6);
    }
  }

  private applyAcidDotStack(targetKey: TargetKey) {
    let list = this.acidDotStacks.get(targetKey);
    if (!list) {
      list = [];
      this.acidDotStacks.set(targetKey, list);
    }
    if (list.length < 10) {
      list.push(3.0);
    } else {
      // Refresh shortest remaining timer so max 10 stacks (10/sec) stay crisp
      let minIdx = 0;
      for (let i = 1; i < list.length; i++) {
        if (list[i] < list[minIdx]) minIdx = i;
      }
      list[minIdx] = 3.0;
    }
  }

  private fireGt5HeadBlasterPair(aimAngle: number, nearest: { x: number; y: number }) {
    this.sfx.orb();
    const cannons = getGt5HeadBlasterOrigins(this.px, this.py, this.pRadius, this.getPlayerSpriteOpts());
    for (let idx = 0; idx < 2; idx++) {
      const org = cannons[idx];
      const baseAng = this.autoAim ? Math.atan2(nearest.y - org.y, nearest.x - org.x) : aimAngle;
      const spread = (Math.random() - 0.5) * 0.14;
      const shotAng = baseAng + spread;
      this.pushPlayerProjectile({
        fromPlayer: true,
        x: org.x + Math.cos(shotAng) * 8,
        y: org.y + Math.sin(shotAng) * 8,
        vx: Math.cos(shotAng) * 780,
        vy: Math.sin(shotAng) * 780,
        radius: 9,
        damage: 6,
        knockback: 35,
        color: '#f97316',
        coreColor: '#fef08a',
        life: 1.8,
        kind: 'orb',
      });
    }
  }

  private stopGt5Lasers(startCooldown: boolean) {
    if (!this.pGt5LaserActive && this.pGt5LaserTimer <= 0) return;
    const prevMode = this.pGt5LaserMode;
    this.pGt5LaserActive = false;
    this.pGt5LaserMode = null;
    this.pGt5LaserTimer = 0;
    this.pGt5LaserSfxTimer = 0;
    for (let i = this.beams.length - 1; i >= 0; i--) {
      if (this.beams[i].tag === 'gt5_lasers') {
        this.beams.splice(i, 1);
      }
    }
    if (startCooldown) {
      if (prevMode === 'normal') {
        this.gt5NormalCooldowns[3] = 25.0;
      } else if (prevMode === 'battle') {
        this.gt5BattleCooldowns[3] = 20.0;
      }
      this.cooldowns = [...(this.pGt5BattleMode ? this.gt5BattleCooldowns : this.gt5NormalCooldowns)];
      this.spawnFloatingText(this.px, this.py - 84, '⚡ ЛАЗЕРЫ ВЫКЛ', '#fde047');
    }
    this.emitHud();
  }

  private stopGt5Invisibility(startCooldown: boolean) {
    if (this.pGt5InvisibleTimer <= 0) return;
    this.pGt5InvisibleTimer = 0;
    if (startCooldown) {
      this.gt5BattleCooldowns[2] = 25.0;
      if (this.pGt5BattleMode) {
        this.cooldowns = [...this.gt5BattleCooldowns];
      }
      this.spawnFloatingText(this.px, this.py - 84, '👻 НЕВИДИМОСТЬ СНЯТА', '#cbd5e1');
    }
    this.emitHud();
  }

  private startGt5MissMe(aimAngle: number) {
    if (this.pGt5LaserActive) this.stopGt5Lasers(true);
    if (this.pGt5InvisibleTimer > 0) this.stopGt5Invisibility(true);
    this.gt5NormalCooldowns[7] = 40.0;
    this.gt5BattleCooldowns[6] = 40.0;
    this.cooldowns = [...(this.pGt5BattleMode ? this.gt5BattleCooldowns : this.gt5NormalCooldowns)];

    const targets = this.getLivingTargets();
    const target = targets.length > 0 ? this.getNearestLivingTarget() : null;
    this.pGt5MissMeTimer = 4.2;
    this.pGt5MissMeTargetKey = target ? target.key : null;
    this.pGt5MissMeStage = 1;
    this.pGt5MissMeBannerTimer = 0;
    this.pGt5MissMeShoulderLaserTimer = 0;
    this.pGt5MissMeArmLaserTimer = 0;

    if (target) {
      const targetFacing =
        target.key === 'ally' ? this.allyAngle : this.eAngle;
      const behindAng = targetFacing + Math.PI;
      const distBehind = target.radius + this.getPlayerHitRadius() + 42;
      const pad = this.pRadius + 28;
      this.px = Math.max(pad, Math.min(ARENA_W - pad, target.x + Math.cos(behindAng) * distBehind));
      this.py = Math.max(pad, Math.min(ARENA_H - pad, target.y + Math.sin(behindAng) * distBehind));
      this.pAngle = Math.atan2(target.y - this.py, target.x - this.px);
      this.pGt5MissMeBehindX = this.px;
      this.pGt5MissMeBehindY = this.py;
      if (!this.isPvpMode) {
        if (target.key === 'ally') this.allyGeneralStunTimer = Math.max(this.allyGeneralStunTimer, 4.2);
        else if (target.key === 'main') this.eGeneralStunTimer = Math.max(this.eGeneralStunTimer, 4.2);
      }
    } else {
      this.pAngle = aimAngle;
    }

    this.sfx.teleport();
    this.screenShake = Math.min(18, this.screenShake + 10);
    this.spawnBurst(this.px, this.py, '#fde047', 22);
    this.shockwaves.push({
      x: this.px,
      y: this.py,
      radius: 26,
      maxRadius: 210,
      color: '#ef4444',
      life: 0.4,
      maxLife: 0.4,
    });
    this.emitHud();
  }

  private restoreGt5NormalArmLaserBeams() {
    if (!this.pGt5LaserActive || this.pGt5LaserMode !== 'normal') return;
    for (const emitterIndex of [0, 1] as const) {
      const exists = this.beams.some((b) => b.tag === 'gt5_lasers' && b.emitterIndex === emitterIndex);
      if (!exists) {
        this.spawnSustainedBeam({
          fromPlayer: true,
          emitterIndex,
          getOrigin: () =>
            getGt5LaserOrigins(this.px, this.py, this.pRadius, this.getPlayerSpriteOpts())[emitterIndex] ??
            this.getPlayerCorePos(),
          angle: this.pAngle,
          length: 1220,
          width: 15,
          color: '#facc15',
          followOwnerAim: true,
          trackRate: 0,
          duration: 1.0,
          ticks: 10,
          damagePerTick: 10,
          knockbackPerTick: 0,
          infinite: true,
          tag: 'gt5_lasers',
        });
      }
    }
  }

  private recallGt5Arms(startCooldown: boolean) {
    if (!this.pGt5ArmsDetached && this.gt5ArmDrones.length === 0) return;
    this.pGt5ArmsDetached = false;
    this.pGt5ArmTimer = 0;
    this.gt5ArmDrones = [];
    this.activeBossArmDroneTarget = null;
    this.restoreGt5NormalArmLaserBeams();
    if (startCooldown) {
      this.gt5NormalCooldowns[5] = 20.0;
      if (!this.pGt5BattleMode) {
        this.cooldowns = [...this.gt5NormalCooldowns];
      }
    }
    this.sfx.shield();
    this.spawnBurst(this.px, this.py, '#fbbf24', 14);
    this.spawnFloatingText(this.px, this.py - 84, '🦾 РУКИ ВЕРНУЛИСЬ!', '#fbbf24', true);
    this.emitHud();
  }

  private damageGt5ArmDrone(drone: Gt5ArmDrone, amount: number, kbx: number, kby: number) {
    if (drone.hp <= 0 || amount <= 0) return;
    drone.hp = Math.max(0, drone.hp - amount);
    drone.vx += kbx;
    drone.vy += kby;
    drone.hitFlash = 0.14;
    this.sfx.hit();
    this.spawnBurst(drone.x, drone.y, '#fb923c', 7);
    this.spawnFloatingText(
      drone.x + (Math.random() - 0.5) * 18,
      drone.y - drone.radius - 10,
      `-${Math.round(amount)}`,
      '#fb923c'
    );
    if (drone.hp <= 0) {
      this.sfx.explosion(0.24);
      this.spawnBurst(drone.x, drone.y, '#f59e0b', 18);
      this.spawnFloatingText(drone.x, drone.y - 40, '🦾 РУКА СЛОМАНА!', '#f87171', true);
      if (this.activeBossArmDroneTarget === drone) {
        this.activeBossArmDroneTarget = null;
      }
      const idx = this.gt5ArmDrones.indexOf(drone);
      if (idx !== -1) this.gt5ArmDrones.splice(idx, 1);
      if (this.gt5ArmDrones.length === 0 && this.pGt5ArmsDetached) {
        this.pGt5ArmsDetached = false;
        this.pGt5ArmTimer = 0;
        this.restoreGt5NormalArmLaserBeams();
        this.gt5NormalCooldowns[5] = 20.0;
        if (!this.pGt5BattleMode) {
          this.cooldowns = [...this.gt5NormalCooldowns];
        }
        this.spawnFloatingText(this.px, this.py - 84, '🦾 РУКИ ВОССТАНОВЛЕНЫ!', '#fbbf24', true);
      }
      this.emitHud();
    }
  }

  private updateGt5ArmDrones(dt: number) {
    if (!this.pGt5ArmsDetached) return;
    if (this.pGt5MissMeTimer > 0) return;

    this.pGt5ArmTimer = Math.max(0, this.pGt5ArmTimer - dt);
    if (this.pGt5ArmTimer <= 0 || this.gt5ArmDrones.length === 0) {
      this.recallGt5Arms(true);
      return;
    }

    const targets = this.getLivingTargets();
    const isTargetCharmed = (k: TargetKey) =>
      k === 'main' ? this.eCharmedTimer > 0 : k === 'ally' ? this.allyCharmedTimer > 0 : false;
    const damp = Math.pow(0.002, dt);

    for (const d of this.gt5ArmDrones) {
      d.hitFlash = Math.max(0, d.hitFlash - dt);
      d.firing = false;
      let best: EnemyTarget | null = null;
      let bestDist = Infinity;
      for (const t of targets) {
        if (isTargetCharmed(t.key)) continue;
        const dist = Math.hypot(t.x - d.x, t.y - d.y);
        if (dist < bestDist) {
          bestDist = dist;
          best = t;
        }
      }
      if (best) {
        const angToTarget = Math.atan2(best.y - d.y, best.x - d.x);
        d.angle = angToTarget;
        const sideOffset = d.side === 'left' ? -0.45 : 0.45;
        const desiredDist = best.radius + d.radius + 145;
        const destX = best.x - Math.cos(angToTarget + sideOffset) * desiredDist;
        const destY = best.y - Math.sin(angToTarget + sideOffset) * desiredDist;
        const moveDx = destX - d.x;
        const moveDy = destY - d.y;
        const moveD = Math.hypot(moveDx, moveDy);
        if (moveD > 14) {
          const stepSpd = Math.min(460, moveD * 4.2);
          d.x += (moveDx / moveD) * stepSpd * dt;
          d.y += (moveDy / moveD) * stepSpd * dt;
        }
        if (bestDist <= 680) {
          d.firing = true;
          d.aimX = best.x;
          d.aimY = best.y;
          d.laserTick -= dt;
          d.laserSfx -= dt;
          if (d.laserSfx <= 0) {
            d.laserSfx = 0.65;
            this.sfx.laser(0.45);
          }
          if (d.laserTick <= 0) {
            d.laserTick = 0.1; // 20 dmg / 0.1s = 200 DPS per arm
            const canDetainerAbsorb =
              best.enemyId === 'detainer' && !(best.key === 'main' && this.eDetainerArmless);
            if (canDetainerAbsorb) {
              const healAmt = 17;
              if (best.key === 'ally') this.allyHp = Math.min(this.allyMaxHp, this.allyHp + healAmt);
              else this.eHp = Math.min(this.eMaxHp, this.eHp + healAmt);
            } else {
              this.damageTarget(best.key, 20, 0, 0, '#fde047', true);
            }
          }
        }
      } else {
        const orbitAng = this.time * 2.4 + (d.side === 'left' ? Math.PI * 0.75 : -Math.PI * 0.75);
        const destX = this.px + Math.cos(orbitAng) * 95;
        const destY = this.py + Math.sin(orbitAng) * 95;
        d.x += (destX - d.x) * Math.min(1, dt * 6);
        d.y += (destY - d.y) * Math.min(1, dt * 6);
        d.angle = this.pAngle;
      }

      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.vx *= damp;
      d.vy *= damp;
      if (this.isInfiniteMode) {
        const res = this.resolveBuildingCollisions(d.x, d.y, d.radius);
        d.x = res.x;
        d.y = res.y;
      }
      const pad = d.radius + 20;
      d.x = Math.max(pad, Math.min(ARENA_W - pad, d.x));
      d.y = Math.max(pad, Math.min(ARENA_H - pad, d.y));
    }
  }

  private handleJeffreyDamageTaken(dmgTaken: number) {
    if (this.charId !== 'jeffrey' || dmgTaken <= 0 || this.pHp <= 0) return;
    this.pJeffreyDmgTakenAccum += dmgTaken;
    while (this.pJeffreyDmgTakenAccum >= 1000) {
      this.pJeffreyDmgTakenAccum -= 1000;
      this.triggerJeffreyPassiveShock();
    }
  }

  private triggerJeffreyPassiveShock() {
    this.pJeffreyGlitchTimer = Math.max(this.pJeffreyGlitchTimer, 1.0);
    this.sfx.explosion(0.42);
    this.screenShake = Math.min(22, this.screenShake + 14);
    this.shockwaves.push({
      x: this.px,
      y: this.py,
      radius: 24,
      maxRadius: 420,
      color: '#c084fc',
      life: 0.42,
      maxLife: 0.42,
    });
    this.spawnFloatingText(this.px, this.py - 88, '⚡ ПОМЕХИ! ОТДАЧА (-100)', '#e879f9', true);

    for (const t of this.getLivingTargets()) {
      const ang = Math.atan2(t.y - this.py, t.x - this.px);
      const pad = t.radius + 95;
      const oppX = Math.max(pad, Math.min(ARENA_W - pad, t.x < ARENA_W * 0.5 ? ARENA_W - pad : pad));
      const oppY = Math.max(pad, Math.min(ARENA_H - pad, ARENA_H - t.y));
      this.spawnBurst(t.x, t.y, '#c084fc', 16);
      if (!this.isPvpMode) {
        if (t.key === 'main') {
          this.ex = oppX;
          this.ey = oppY;
          this.evx = Math.cos(ang) * 420;
          this.evy = Math.sin(ang) * 420;
        } else if (t.key === 'ally') {
          this.allyEx = oppX;
          this.allyEy = oppY;
          this.allyVx = Math.cos(ang) * 420;
          this.allyVy = Math.sin(ang) * 420;
        } else if (t.key.startsWith('inf:')) {
          const en = this.infiniteEnemies.find((e) => e.id === t.key.slice(4));
          if (en) {
            en.x = oppX;
            en.y = oppY;
          }
        }
      }
      this.spawnBurst(oppX, oppY, '#a855f7', 16);
      this.damageTarget(
        t.key,
        100,
        Math.cos(ang) * 520,
        Math.sin(ang) * 520,
        '#c084fc',
        false,
        { bypassJeffreyVoidMult: true }
      );
    }
  }

  private stopAstroCoreBeam(startCooldown: boolean) {
    if (this.pAstroCoreBeamTimer <= 0 && !this.beams.some((b) => b.tag === 'astro_core')) return;
    this.pAstroCoreBeamTimer = 0;
    this.pAstroCoreBeamSfx = 0;
    for (let i = this.beams.length - 1; i >= 0; i--) {
      if (this.beams[i].tag === 'astro_core') {
        this.beams.splice(i, 1);
      }
    }
    if (startCooldown) {
      const skills = this.getActiveSkillsForPlayer();
      if (skills[5]) {
        this.cooldowns[5] = skills[5].cooldown;
      }
      this.spawnFloatingText(this.px, this.py - 74, '💥 ЯДРО ВЫКЛ', '#f87171');
    }
    this.emitHud();
  }

  private recallAstroSpeakers(startCooldown: boolean) {
    if (!this.pAstroSpeakersDetached && this.astroSpeakerDrones.length === 0) return;
    this.pAstroSpeakersDetached = false;
    this.astroSpeakerDrones = [];
    this.activeBossAstroDroneTarget = null;
    if (startCooldown) {
      const skills = this.getActiveSkillsForPlayer();
      if (skills[4]) {
        this.cooldowns[4] = skills[4].cooldown;
      }
    }
    this.sfx.shield();
    this.spawnBurst(this.px, this.py, '#ef4444', 14);
    this.spawnFloatingText(this.px, this.py - 84, '📡 КОЛОНКИ ВЕРНУЛИСЬ!', '#f87171', true);
    this.emitHud();
  }

  private damageAstroSpeakerDrone(drone: AstroSpeakerDrone, amount: number, kbx: number, kby: number) {
    if (drone.hp <= 0 || amount <= 0) return;
    drone.hp = Math.max(0, drone.hp - amount);
    drone.vx += kbx;
    drone.vy += kby;
    drone.hitFlash = 0.14;
    this.sfx.hit();
    this.spawnBurst(drone.x, drone.y, '#ef4444', 7);
    this.spawnFloatingText(
      drone.x + (Math.random() - 0.5) * 18,
      drone.y - drone.radius - 10,
      `-${Math.round(amount)}`,
      '#f87171'
    );
    if (drone.hp <= 0) {
      this.sfx.explosion(0.24);
      this.spawnBurst(drone.x, drone.y, '#ef4444', 18);
      this.spawnFloatingText(drone.x, drone.y - 40, '📡 КОЛОНКА СЛОМАНА!', '#f87171', true);
      if (this.activeBossAstroDroneTarget === drone) {
        this.activeBossAstroDroneTarget = null;
      }
      const idx = this.astroSpeakerDrones.indexOf(drone);
      if (idx !== -1) this.astroSpeakerDrones.splice(idx, 1);
      if (this.astroSpeakerDrones.length === 0 && this.pAstroSpeakersDetached) {
        this.pAstroSpeakersDetached = false;
        const skills = this.getActiveSkillsForPlayer();
        if (skills[4]) {
          this.cooldowns[4] = skills[4].cooldown;
        }
        this.spawnFloatingText(this.px, this.py - 84, '📡 ВСЕ КОЛОНКИ УНИЧТОЖЕНЫ!', '#f87171', true);
      }
      this.emitHud();
    }
  }

  private updateAstroSpeakerDrones(dt: number) {
    if (!this.pAstroSpeakersDetached) return;
    if (this.astroSpeakerDrones.length === 0) {
      this.recallAstroSpeakers(true);
      return;
    }
    const targets = this.getLivingTargets();
    const isTargetCharmed = (k: TargetKey) =>
      k === 'main' ? this.eCharmedTimer > 0 : k === 'ally' ? this.allyCharmedTimer > 0 : false;
    const damp = Math.pow(0.002, dt);

    for (const d of this.astroSpeakerDrones) {
      d.hitFlash = Math.max(0, d.hitFlash - dt);
      d.firing = false;
      let best: EnemyTarget | null = null;
      let bestDist = Infinity;
      for (const t of targets) {
        if (isTargetCharmed(t.key)) continue;
        const dist = Math.hypot(t.x - d.x, t.y - d.y);
        if (dist < bestDist) {
          bestDist = dist;
          best = t;
        }
      }
      if (best) {
        const angToTarget = Math.atan2(best.y - d.y, best.x - d.x);
        d.angle = angToTarget;
        const sideOffset = d.side === 'left' ? -0.48 : 0.48;
        const desiredDist = best.radius + d.radius + 145;
        const destX = best.x - Math.cos(angToTarget + sideOffset) * desiredDist;
        const destY = best.y - Math.sin(angToTarget + sideOffset) * desiredDist;
        const moveDx = destX - d.x;
        const moveDy = destY - d.y;
        const moveD = Math.hypot(moveDx, moveDy);
        if (moveD > 14) {
          const stepSpd = Math.min(470, moveD * 4.3);
          d.x += (moveDx / moveD) * stepSpd * dt;
          d.y += (moveDy / moveD) * stepSpd * dt;
        }
        if (bestDist <= 680) {
          d.firing = true;
          d.aimX = best.x;
          d.aimY = best.y;
          d.tickTimer -= dt;
          d.sfxTimer -= dt;
          if (d.sfxTimer <= 0) {
            d.sfxTimer = 0.95;
            this.sfx.speakerWave();
          }
          if (d.tickTimer <= 0) {
            d.tickTimer = 0.125; // 10 dmg every 0.125s = exact 80 DPS per speaker
            this.damageTarget(best.key, 10, 0, 0, '#ef4444');
          }
        }
      } else {
        const orbitAng = this.time * 2.5 + (d.side === 'left' ? Math.PI * 0.75 : -Math.PI * 0.75);
        const destX = this.px + Math.cos(orbitAng) * 95;
        const destY = this.py + Math.sin(orbitAng) * 95;
        d.x += (destX - d.x) * Math.min(1, dt * 6);
        d.y += (destY - d.y) * Math.min(1, dt * 6);
        d.angle = this.pAngle;
      }

      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.vx *= damp;
      d.vy *= damp;
      if (this.isInfiniteMode) {
        const res = this.resolveBuildingCollisions(d.x, d.y, d.radius);
        d.x = res.x;
        d.y = res.y;
      }
      const pad = d.radius + 20;
      d.x = Math.max(pad, Math.min(ARENA_W - pad, d.x));
      d.y = Math.max(pad, Math.min(ARENA_H - pad, d.y));
    }
  }

  private damageAstroExecAlly(exAlly: AstroExecutionerAlly, amount: number, kbx: number, kby: number) {
    if (exAlly.hp <= 0 || amount <= 0) return;
    exAlly.hp = Math.max(0, exAlly.hp - amount);
    const kbMult = exAlly.phase === 'planted' ? 0.2 : 0.7;
    exAlly.vx += kbx * kbMult;
    exAlly.vy += kby * kbMult;
    exAlly.hitFlash = 0.14;
    this.sfx.hit();
    this.spawnBurst(exAlly.x, exAlly.y, '#fb7185', 8);
    this.spawnFloatingText(
      exAlly.x + (Math.random() - 0.5) * 20,
      exAlly.y - exAlly.radius - 12,
      `-${Math.round(amount)}`,
      '#fda4af',
      amount >= 100
    );
    if (exAlly.hp <= 0) {
      this.sfx.explosion(0.32);
      this.spawnBurst(exAlly.x, exAlly.y, '#e11d48', 24);
      this.spawnFloatingText(exAlly.x, exAlly.y - 48, '💀 ПАЛАЧ ПОГИБ!', '#f87171', true);
      if (this.activeBossAstroExecTarget === exAlly) {
        this.activeBossAstroExecTarget = null;
      }
      const idx = this.astroExecAllies.indexOf(exAlly);
      if (idx !== -1) this.astroExecAllies.splice(idx, 1);
      this.emitHud();
    }
  }

  private updateAstroExecAllies(dt: number) {
    if (this.astroExecAllies.length === 0) return;
    const damp = Math.pow(0.002, dt);

    for (let i = this.astroExecAllies.length - 1; i >= 0; i--) {
      const exAlly = this.astroExecAllies[i];
      if (!exAlly || exAlly.hp <= 0) continue;
      exAlly.hitFlash = Math.max(0, exAlly.hitFlash - dt);

      if (exAlly.phase === 'entering') {
        exAlly.phaseTimer -= dt;
        const sideSign = exAlly.id % 2 === 1 ? -1 : 1;
        const destX = Math.max(85, Math.min(ARENA_W - 85, this.px + sideSign * 115));
        const destY = Math.max(85, Math.min(ARENA_H - 85, this.py + 20));
        const dx = destX - exAlly.x;
        const dy = destY - exAlly.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 14) {
          exAlly.x += (dx / dist) * 320 * dt;
          exAlly.y += (dy / dist) * 320 * dt;
          exAlly.angle = Math.atan2(dy, dx);
          exAlly.walkPhase += dt * 12;
        }
        if (exAlly.phaseTimer <= 0 || dist <= 18) {
          exAlly.phase = 'planted';
          exAlly.phaseTimer = 15.0;
          exAlly.crossX = exAlly.x;
          exAlly.crossY = exAlly.y + 18;
          exAlly.healTick = 0.5;
          exAlly.healToastTick = 0;
          this.sfx.hammerHit();
          this.sfx.laser(0.95);
          this.spawnBurst(exAlly.crossX, exAlly.crossY, '#ef4444', 18);
          this.shockwaves.push({
            x: exAlly.crossX,
            y: exAlly.crossY,
            radius: 16,
            maxRadius: 145,
            color: '#ef4444',
            life: 0.34,
            maxLife: 0.34,
          });
        }
      } else if (exAlly.phase === 'planted') {
        exAlly.phaseTimer -= dt;
        exAlly.crossX = exAlly.x;
        exAlly.crossY = exAlly.y + 18;
        if (Math.random() < 0.55) {
          this.addParticle({
            x: exAlly.crossX + (Math.random() - 0.5) * 28,
            y: exAlly.crossY - Math.random() * 140,
            vx: (Math.random() - 0.5) * 24,
            vy: -420 - Math.random() * 180,
            size: 4.5,
            color: Math.random() > 0.35 ? '#ef4444' : '#fecaca',
            life: 0.28,
            maxLife: 0.28,
          });
        }
        exAlly.healTick -= dt;
        exAlly.healToastTick -= dt;
        if (exAlly.healTick <= 0) {
          exAlly.healTick += 0.5; // 5 HP / 0.5s = 10 HP/s
          if (this.pHp > 0) {
            const gained = Math.min(5, Math.max(0, this.pMaxHp - this.pHp));
            this.pHp = Math.min(this.pMaxHp, this.pHp + 5);
            if (gained > 0 && exAlly.healToastTick <= 0) {
              exAlly.healToastTick = 1.0;
              this.spawnFloatingText(this.px, this.py - this.pRadius - 24, '+10 💚', '#4ade80');
            }
          }
        }
        if (exAlly.phaseTimer <= 0) {
          exAlly.phase = 'leaving';
          exAlly.phaseTimer = 1.15;
          this.sfx.dash();
          this.spawnFloatingText(exAlly.x, exAlly.y - 68, '⚔️ ПАЛАЧ УЛЕТАЕТ!', '#fca5a5');
        }
      } else {
        exAlly.phaseTimer -= dt;
        exAlly.y -= 780 * dt;
        exAlly.angle = -Math.PI * 0.5;
        exAlly.walkPhase += dt * 16;
        if (Math.random() < 0.75) {
          this.addParticle({
            x: exAlly.x + (Math.random() - 0.5) * 24,
            y: exAlly.y + 22,
            vx: (Math.random() - 0.5) * 60,
            vy: 160 + Math.random() * 90,
            size: 5,
            color: '#ef4444',
            life: 0.26,
            maxLife: 0.26,
          });
        }
        if (exAlly.phaseTimer <= 0 || exAlly.y < -120) {
          if (this.activeBossAstroExecTarget === exAlly) {
            this.activeBossAstroExecTarget = null;
          }
          this.astroExecAllies.splice(i, 1);
          this.emitHud();
          continue;
        }
      }

      if (exAlly.phase !== 'leaving') {
        exAlly.x += exAlly.vx * dt;
        exAlly.y += exAlly.vy * dt;
        exAlly.vx *= damp;
        exAlly.vy *= damp;
        if (this.isInfiniteMode) {
          const res = this.resolveBuildingCollisions(exAlly.x, exAlly.y, exAlly.radius);
          exAlly.x = res.x;
          exAlly.y = res.y;
        }
        const pad = exAlly.radius + 24;
        exAlly.x = Math.max(pad, Math.min(ARENA_W - pad, exAlly.x));
        exAlly.y = Math.max(pad, Math.min(ARENA_H - pad, exAlly.y));
      }
    }
  }

  private releaseAstroReflect(startCooldown: boolean) {
    let reflectedCount = 0;
    const targets = this.getLivingTargets();
    const nearest = targets.length > 0 ? this.getNearestLivingTarget() : null;
    for (const p of this.projectiles) {
      if (!p.astroFrozen) continue;
      p.astroFrozen = false;
      p.fromPlayer = true;
      const retAng = nearest
        ? Math.atan2(nearest.y - p.y, nearest.x - p.x)
        : Math.atan2(p.y - this.py, p.x - this.px);
      const speed = Math.max(820, (p.uscOrigSpeed ?? 560) * 1.45);
      p.vx = Math.cos(retAng) * speed;
      p.vy = Math.sin(retAng) * speed;
      p.damage = Math.max(60, Math.round((p.reflectDamage ?? p.damage) * 1.5));
      p.knockback = Math.max(260, p.knockback);
      p.life = Math.max(2.8, p.life);
      p.uncatchableByDetainer = true;
      p.color = '#ef4444';
      p.coreColor = '#fee2e2';
      this.spawnBurst(p.x, p.y, '#ef4444', 8);
      if (this.isPvpMode) {
        this.onPvpEvent?.({
          kind: 'visual_projectile',
          x: p.x,
          y: p.y,
          vx: p.vx,
          vy: p.vy,
          radius: p.radius,
          damage: p.damage,
          color: p.color,
          coreColor: p.coreColor,
          life: p.life,
          splashRadius: p.splashRadius,
          projKind: p.kind,
          spinAngle: p.spinAngle,
        });
      }
      reflectedCount++;
    }
    this.pAstroReflectActive = false;
    this.pAstroReflectTimer = 0;
    if (startCooldown) {
      const skills = this.getActiveSkillsForPlayer();
      if (skills[9]) {
        this.cooldowns[9] = skills[9].cooldown;
      }
    }
    this.sfx.speakerWave();
    this.shockwaves.push({
      x: this.px,
      y: this.py,
      radius: 28,
      maxRadius: 320,
      color: '#ef4444',
      life: 0.35,
      maxLife: 0.35,
    });
    this.spawnFloatingText(
      this.px,
      this.py - 78,
      reflectedCount > 0 ? `🛡️ ОТРАЖЕНО ×${reflectedCount}!` : '🛡️ ОТРАЖЕНИЕ ВЫКЛ',
      '#fda4af',
      reflectedCount > 0
    );
    this.emitHud();
  }

  private isPlayerMoving(): boolean {
    if (this.pSoundScreenTimer > 0) return false;
    if (this.charId === 'upgrade_scientist' && (this.pUscSoundBlastTimer > 0 || this.pUscGrabTimer > 0)) {
      return false;
    }
    if (this.charId === 'astro_speakerman' && (this.pAstroSoundBlastTimer > 0 || this.pAstroDropKickTimer > 0)) {
      return false;
    }
    if (this.charId === 'gt5' && (this.pGt5SlamTimer > 0 || this.pGt5MissMeTimer > 0)) {
      return false;
    }
    if (
      (this.charId === 'tvman' || this.charId === 'injured_tvman') &&
      (this.pTvmanCoreLaserTimer > 0 || (this.pTvmanScreenTimer > 0 && this.pTvmanActiveScreenMode === 'red'))
    ) {
      return false;
    }
    return (
      this.pDashTimer > 0 ||
      this.pGt5ShieldRushTimer > 0 ||
      Math.abs(this.joystickVec.x) > 0.1 ||
      Math.abs(this.joystickVec.y) > 0.1 ||
      this.keys.has('KeyW') ||
      this.keys.has('KeyS') ||
      this.keys.has('KeyA') ||
      this.keys.has('KeyD') ||
      this.keys.has('ArrowUp') ||
      this.keys.has('ArrowDown') ||
      this.keys.has('ArrowLeft') ||
      this.keys.has('ArrowRight')
    );
  }

  private getPlayerSpriteOpts(): SpriteRenderOptions {
    const modeSwitchProg =
      this.pTitanModeSwitchTimer > 0
        ? 1 - this.pTitanModeSwitchTimer / Math.max(0.1, this.pTitanModeSwitchDuration)
        : 0;
    return {
      angle: this.pAngle,
      time: this.time,
      walkPhase: this.pWalkPhase,
      isMoving: this.isPlayerMoving(),
      hitFlash: this.pHitFlash,
      shieldRatio: this.pMaxShield > 0 ? this.pShield / this.pMaxShield : 0,
      attackSwing: this.pSwing,
      attackKind: this.pAttackKind,
      castAnim: this.pCastAnim,
      isFlaming: this.pFlameTimer > 0,
      isDashing: this.pDashTimer > 0,
      articulatedKnees: this.articulatedKnees,
      scaleMultiplier: this.pScaleMultiplier,
      soundScreenActive: this.pSoundScreenTimer > 0,
      rtxActive: this.pRtxTimer > 0,
      coreLaserActive: this.charId === 'pcman' && this.pCoreLaserSlowTimer > 0,
      stompProgress: this.pStompTimer > 0 ? (1.6 - this.pStompTimer) / 1.6 : 0,
      titanBattleMode: this.charId === 'titan' && this.pTitanBattleMode,
      titanRushActive: this.charId === 'titan' && this.pTitanRushTimer > 0,
      titanHammerSpin: this.charId === 'titan' && this.pTitanHammerSpinTimer > 0,
      titanHammerThrown: this.charId === 'titan' && this.pTitanHammerThrownTimer > 0,
      titanModeSwitchProgress: this.charId === 'titan' ? modeSwitchProg : 0,
      execScytheThrown: this.charId === 'executioner' && this.pExecScytheFlightState !== 'held',
      execScytheBroken: this.charId === 'executioner' && this.pExecScytheBroken,
      execScytheLaserCharge:
        this.charId === 'executioner' && this.pExecScytheLaserWindup > 0
          ? 1 - this.pExecScytheLaserWindup / 1.5
          : 0,
      execScytheLaserActive: this.charId === 'executioner' && this.pExecScytheLaserTimer > 0,
      execAstroSpeedActive: this.charId === 'executioner' && this.pExecAstroSpeedTimer > 0,
      execEnergyBlockActive: this.charId === 'executioner' && this.pExecEnergyBlockActive,
      execSoundBlastAnim: this.charId === 'executioner' ? this.pExecSoundBlastAnim : 0,
      tvmanSwordLost: this.charId === 'tvman' && this.pTvmanSwordLost,
      tvmanHandTeleportHideArm: this.charId === 'tvman' && this.pTvmanPortalTimer > 0,
      tvmanScreenMode:
        this.charId === 'tvman'
          ? this.pTvmanScreenTimer > 0
            ? this.pTvmanActiveScreenMode
            : this.pTvmanScreenMode
          : 'red',
      tvmanScreenActive: this.charId === 'tvman' && this.pTvmanScreenTimer > 0,
      tvmanCoreLaserActive: (this.charId === 'tvman' || this.charId === 'injured_tvman') && this.pTvmanCoreLaserTimer > 0,
      tvmanSpinActive: this.charId === 'tvman' && this.pTvmanSpinTimer > 0,
      tvmanClawAbsorb:
        this.charId === 'tvman' || this.charId === 'watchman_tvman'
          ? this.pTvmanAbsorbTimer > 0
            ? 1
            : Math.min(1, this.pTvmanClawAbsorbTimer / 0.32)
          : this.charId === 'injured_tvman' || this.charId === 'injured_titan'
            ? Math.min(1, this.pTvmanClawAbsorbTimer / 0.32)
            : 0,
      speakerCoreLaserActive:
        (this.charId === 'speakerman' && this.pSpeakerCoreLaserActive) ||
        (this.charId === 'injured_speakerman' && (this.pInjuredSpeakerCoreActive || this.pInjuredSpeakerSpinTimer > 0)),
      speakerJetpackActive:
        (this.charId === 'speakerman' && this.pSpeakerJetpackTimer > 0) ||
        (this.charId === 'injured_speakerman' && (this.pInjuredSpeakerRushTimer > 0 || this.pInjuredSpeakerStabLeapTimer > 0)),
      speakerSpinActive:
        (this.charId === 'speakerman' && this.pSpeakerSpinTimer > 0) ||
        (this.charId === 'injured_speakerman' && this.pInjuredSpeakerSpinTimer > 0),
      speakerSoundBlastProgress:
        this.charId === 'speakerman' && this.pSpeakerSoundBlastTimer > 0
          ? Math.max(0, Math.min(1, (2.22 - this.pSpeakerSoundBlastTimer) / 2.22))
          : (this.charId === 'injured_speakerman' && this.pInjuredSpeakerSoundBlastTimer > 0)
            ? this.pInjuredSpeakerSoundBlastTimer > 2.5
              ? Math.max(0, Math.min(0.19, ((2.86 - this.pInjuredSpeakerSoundBlastTimer) / 0.36) * 0.19))
              : Math.max(0.19, Math.min(1, 0.19 + ((2.5 - this.pInjuredSpeakerSoundBlastTimer) / 2.5) * 0.81))
            : this.charId === 'upgrade_scientist' && this.pUscSoundBlastTimer > 0
              ? this.pUscSoundBlastTimer > 2.5
                ? Math.max(0, Math.min(0.19, ((2.86 - this.pUscSoundBlastTimer) / 0.36) * 0.19))
                : Math.max(0.19, Math.min(1, 0.19 + ((2.5 - this.pUscSoundBlastTimer) / 2.5) * 0.81))
              : 0,
      speakerKnifeMissing: this.charId === 'speakerman' && this.pSpeakerKnifeTimer > 0,
      injuredAbsorbActive: (this.charId === 'injured_tvman' || this.charId === 'injured_titan') && this.pInjuredAbsorbActive,
      injuredHeldOrb:
        (this.charId === 'injured_tvman' || this.charId === 'injured_titan') && this.pInjuredHeldOrb
          ? { color: this.pInjuredHeldOrb.color, coreColor: this.pInjuredHeldOrb.coreColor }
          : null,
      clockTimeStopActive: this.charId === 'clockman' && this.pClockTimeStopTimer > 0,
      clockSelfHealActive: this.charId === 'clockman' && this.pClockSelfHealTimer > 0,
      mafiaAcidSprayActive: this.charId === 'mafia' && this.pMafiaAcidSprayActive,
      mafiaLasersActive: this.charId === 'mafia' && this.pMafiaLasersActive,
      mafiaSpinActive: this.charId === 'mafia' && this.pMafiaSpinTimer > 0,
      upgradeScientistReflectActive: this.charId === 'upgrade_scientist' && this.pUscReflectActive,
      upgradeScientistLaserActive: this.charId === 'upgrade_scientist' && this.pUscLaserActive,
      upgradeScientistGrabActive: this.charId === 'upgrade_scientist' && this.pUscGrabTimer > 0 && !this.pUscGrabTeleported,
      gt5BattleMode: this.charId === 'gt5' && this.pGt5BattleMode,
      gt5Invisible: this.charId === 'gt5' && this.pGt5InvisibleTimer > 0,
      gt5HideLeftArm: this.charId === 'gt5' && this.pGt5ArmsDetached,
      gt5HideRightArm: this.charId === 'gt5' && this.pGt5ArmsDetached,
      gt5LaserActive: this.charId === 'gt5' && (this.pGt5LaserActive || this.pGt5MissMeShoulderLaserTimer > 0),
      gt5ShieldRushActive: this.charId === 'gt5' && this.pGt5ShieldRushTimer > 0,
      gt5SlamPhase:
        this.charId === 'gt5' && this.pGt5SlamTimer > 0
          ? Math.max(0.01, Math.min(1, (1.6 - this.pGt5SlamTimer) / 1.6))
          : 0,
      drillBurrowed: this.charId === 'drillman' && this.pDrillBurrowTimer > 0,
      drillPunching: this.charId === 'drillman' && this.pDrillPunchTimer > 0,
      drillCoreBeamActive: this.charId === 'drillman' && this.pDrillCoreBeamTimer > 0,
      wmTvSlamProgress:
        this.charId === 'watchman_tvman' && this.pWmTvSlamTimer > 0
          ? Math.max(0.01, Math.min(1, (2.0 - this.pWmTvSlamTimer) / 2.0))
          : 0,
      wmTvBlasterAnim: this.charId === 'watchman_tvman' ? this.pWmTvBlasterAnim : 0,
      wmTvCoreBeamActive: this.charId === 'watchman_tvman' && this.pWmTvCoreBeamTimer > 0,
      wmTvRedScreenActive: this.charId === 'watchman_tvman' && this.pWmTvRedScreenTimer > 0,
      wmTvClawsOut:
        this.charId === 'watchman_tvman' &&
        (this.pWmTvClawsOut || (this.cooldowns[7] ?? 0) > 0.05),
      injuredDualLaserActive:
        this.charId === 'injured_titan' && this.pInjuredTitanDualLaserActive,
      youAreMineProgress:
        this.charId === 'injured_titan' && this.pInjuredTitanYouAreMineTimer > 0
          ? Math.max(0.01, Math.min(1, (8.0 - this.pInjuredTitanYouAreMineTimer) / 8.0))
          : 0,
      tvmanSlamProgress:
        (this.charId === 'tvman' || this.charId === 'injured_tvman') && this.pTvmanSlamTimer > 0
          ? Math.max(0.01, Math.min(1, (0.24 - this.pTvmanSlamTimer) / 0.24))
          : 0,
      playerLaserActive: this.beams.some((b) => b.fromPlayer),
      gt5ArmLaserActive:
        this.charId === 'gt5' &&
        (this.pGt5LaserActive || this.pGt5MissMeArmLaserTimer > 0),
      jeffreyStompProgress:
        this.charId === 'jeffrey' && this.pJeffreyStompTimer > 0
          ? Math.max(0.01, Math.min(1, (2.0 - this.pJeffreyStompTimer) / 2.0))
          : 0,
      jeffreyLasersActive: this.charId === 'jeffrey' && this.pJeffreyClawLasersTimer > 0,
      jeffreyInterferenceProgress:
        this.charId === 'jeffrey' && this.pJeffreyInterfTimer > 0
          ? Math.max(0.01, Math.min(1, (2.8 - this.pJeffreyInterfTimer) / 2.8))
          : 0,
      jeffreyVoidActive: this.charId === 'jeffrey' && this.pJeffreyVoidTimer > 0,
      astroAirShotActive: this.charId === 'astro_speakerman' && this.pAstroAirShotTimer > 0,
      astroMasteryCoilSpin:
        this.charId === 'astro_speakerman' &&
        hasMasteryPerk(
          'astro_speakerman',
          getCharacterMasteryXp('astro_speakerman', this.charMastery),
          100
        ),
      astroCoreBeamActive: this.charId === 'astro_speakerman' && this.pAstroCoreBeamTimer > 0,
      astroSpeakersDetached: this.charId === 'astro_speakerman' && this.pAstroSpeakersDetached,
      astroSpearMissing: this.charId === 'astro_speakerman' && this.pAstroSpearMissingTimer > 0,
      astroDropKickPhase:
        this.charId === 'astro_speakerman' && this.pAstroDropKickTimer > 0
          ? Math.max(0.01, Math.min(1, (0.72 - this.pAstroDropKickTimer) / 0.72))
          : 0,
      astroSoundBlastProgress:
        this.charId === 'astro_speakerman' && this.pAstroSoundBlastTimer > 0
          ? this.pAstroSoundBlastTimer > 2.5
            ? Math.max(0, Math.min(0.19, ((2.86 - this.pAstroSoundBlastTimer) / 0.36) * 0.19))
            : Math.max(0.19, Math.min(1, 0.19 + ((2.5 - this.pAstroSoundBlastTimer) / 2.5) * 0.81))
          : 0,
      astroReflectActive: this.charId === 'astro_speakerman' && this.pAstroReflectActive,
      astroBlasterAnim: this.charId === 'astro_speakerman' ? this.pAstroBlasterAnim : 0,
    };
  }

  private getLivingTargets(): EnemyTarget[] {
    if (this.isInfiniteMode || this.isSandboxInfiniteActive()) {
      return this.infiniteEnemies
        .filter((en) => en.hp > 0)
        .map((en) => {
          const fallbackEnemyId: EnemyId =
            en.type === 'skull' || en.type === 'gman4' || en.type === 'scientist' || en.type === 'astrojuggernaut'
              ? en.type
              : 'gman4';
          return {
            key: `inf:${en.id}`,
            enemyId: fallbackEnemyId,
            color: en.accentHex,
            x: en.x,
            y: en.y,
            radius: en.radius,
            hp: en.hp,
          };
        });
    }
    if (this.isSandboxMode) {
      if (this.sandboxEnemyKind === 'none') return [];
      if (this.sandboxEnemyKind === 'dummy' || this.sandboxEnemyKind === 'hero_dummy') {
        if (this.eHp > 0) {
          return [
            {
              key: 'main',
              enemyId: 'gman4',
              x: this.ex,
              y: this.ey,
              radius: this.eRadius,
              hp: this.eHp,
            },
          ];
        }
        return [];
      }
    }
    if (this.isPvpMode) {
      if (this.eHp > 0) {
        return [
          {
            key: 'main',
            enemyId: 'gman4',
            x: this.ex,
            y: this.ey,
            radius: this.eRadius,
            hp: this.eHp,
          },
        ];
      }
      return [];
    }
    if (this.isWatchmanActiveBoss()) {
      if (this.eDoomPhase === 'cyan_stun') {
        const screens: EnemyTarget[] = [];
        for (const sc of this.eDoomScreens) {
          if (sc.alive && sc.hp > 0) {
            screens.push({
              key: sc.key,
              enemyId: 'watchman',
              x: sc.x,
              y: sc.y,
              radius: sc.radius,
              hp: sc.hp,
            });
          }
        }
        return screens;
      }
      if (this.eDoomPhase !== 'combat') {
        return [];
      }
    }
    const targets: EnemyTarget[] = [];
    if (
      this.eHp > 0 &&
      !(this.enemyId === 'astroufo' && this.eAstroPhase === 'cutscene') &&
      !(this.enemyId === 'infected_speakerman' && this.eInfectedPhase === 'cutscene') &&
      !(this.enemyId === 'astroduchess' && this.eDuchessPhase === 'cutscene')
    ) {
      targets.push({
        key: 'main',
        enemyId: this.enemyId,
        x: this.ex,
        y: this.ey,
        radius: this.eRadius,
        hp: this.eHp,
      });
    }
    if (this.allyActive && this.allyHp > 0 && (this.eAstroPhase === 'phase2' || this.eDoomSecretFight)) {
      targets.push({
        key: 'ally',
        enemyId: this.allyEnemyId,
        x: this.allyEx,
        y: this.allyEy,
        radius: this.allyRadius,
        hp: this.allyHp,
      });
    }
    return targets;
  }

  private getNearestLivingTarget(): EnemyTarget {
    const targets = this.getLivingTargets();
    if (targets.length === 0) {
      if (this.isSandboxMode || this.isInfiniteMode) {
        return {
          key: 'main',
          enemyId: this.enemyId,
          x: this.px + Math.cos(this.pAngle) * 320,
          y: this.py + Math.sin(this.pAngle) * 320,
          radius: 40,
          hp: 0,
        };
      }
      return {
        key: 'main',
        enemyId: this.enemyId,
        x: this.ex,
        y: this.ey,
        radius: this.eRadius,
        hp: this.eHp,
      };
    }
    let best = targets[0];
    let bestDist = Math.hypot(best.x - this.px, best.y - this.py);
    for (let i = 1; i < targets.length; i++) {
      const d = Math.hypot(targets[i].x - this.px, targets[i].y - this.py);
      if (d < bestDist) {
        bestDist = d;
        best = targets[i];
      }
    }
    return best;
  }

  private getEnemySpriteOpts(): SpriteRenderOptions {
    const gmanWindup =
      this.enemyId === 'gman4' && this.telegraphs.length > 0
        ? Math.max(0, Math.min(1, 1 - this.telegraphs[0].life / this.telegraphs[0].maxLife))
        : 0;
    const gmanLaserActive =
      this.enemyId === 'gman4' && this.beams.some((b) => !b.fromPlayer);
    const scientistLaserActive =
      this.enemyId === 'scientist' && this.beams.some((b) => !b.fromPlayer);
    const scientistLaserWindup =
      this.enemyId === 'scientist' && this.telegraphs.length > 0
        ? Math.max(0, Math.min(1, 1 - this.telegraphs[0].life / Math.max(0.01, this.telegraphs[0].maxLife)))
        : 0;
    const astroBroken = this.enemyId === 'astroufo' && this.eAstroPhase !== 'phase1';
    const astroRedCombo =
      this.enemyId === 'astroufo' &&
      this.eAstroPhase === 'phase2' &&
      (this.eAstroComboWindup > 0 || this.eAstroComboDashTimer > 0);
    const astroLaserActive =
      this.enemyId === 'astroufo' && (this.eAstroLaserTimer > 0 || this.eAstroRedLaserWindup > 0);
    const infectedGt3Active =
      this.enemyId === 'infected_speakerman' &&
      (this.eInfectedPhase === 'phase2' ||
        (this.eInfectedPhase === 'cutscene' && this.eInfectedCutsceneTimer >= 2.25));
    return {
      angle: this.eAngle,
      time: this.time,
      walkPhase: this.eWalkPhase,
      isMoving:
        this.eActuallyMoving &&
        this.eVomitWindup <= 0 &&
        this.eChargeWindup <= 0 &&
        !(
          this.enemyId === 'astrojuggernaut' &&
          (this.eJuggRamWindup > 0 ||
            this.eJuggLaserTimer > 0 ||
            this.eJuggMegaDashWindup > 0 ||
            this.eJuggStunTimer > 0)
        ) &&
        !(this.enemyId === 'detainer' && this.eDetainerLaserTimer > 0) &&
        !(this.enemyId === 'astroufo' && (this.eAstroPhase === 'cutscene' || this.eAstroComboWindup > 0 || this.eAstroRedLaserWindup > 0)) &&
        !(this.enemyId === 'infected_speakerman' && (this.eInfectedLaserWindup > 0 || this.eInfectedRamWindup > 0 || (this.eInfectedPhase === 'cutscene' && this.eInfectedCutsceneTimer < 0.65))) &&
        !(this.enemyId === 'astroduchess' && (this.eDuchessPhase === 'cutscene' || this.eDuchessRingState === 'windup')) &&
        !(this.enemyId === 'watchman' && (this.eDoomPhase !== 'combat' || this.eDoomSlamTimer > 0)),
      hitFlash: this.eHitFlash,
      shieldRatio:
        this.enemyId === 'astrojuggernaut'
          ? Math.max(0, Math.min(1, this.eShieldHp / (100 * Math.max(1, this.coopBossHpMult))))
          : this.enemyId === 'astroduchess'
            ? Math.max(0, Math.min(1, this.eShieldHp / (200 * Math.max(1, this.coopBossHpMult))))
            : 0,
      attackSwing:
        this.enemyId === 'detainer'
          ? this.eDetainerPunchAnim
          : this.enemyId === 'astrojuggernaut'
            ? this.eJuggPunchAnim
            : this.enemyId === 'astroufo'
              ? this.eAstroPunchAnim
              : this.enemyId === 'infected_speakerman'
                ? this.eInfectedPunchAnim
                : this.enemyId === 'astroduchess'
                  ? this.eDuchessPunchAnim
                  : this.enemyId === 'watchman'
                    ? this.eDoomSlashAnim
                    : this.enemyId === 'skull' && this.eSawCd > 0.36
                      ? Math.min(1, (this.eSawCd - 0.36) / 0.34)
                      : 0,
      castAnim: this.eCastAnim,
      isDashing:
        this.eDashTimer > 0 ||
        this.eAstroComboDashTimer > 0 ||
        (this.enemyId === 'astrojuggernaut' && (this.eJuggRamTimer > 0 || this.eJuggMegaDashActive)) ||
        (this.enemyId === 'infected_speakerman' && (this.eInfectedRamTimer > 0 || (this.eInfectedPhase === 'cutscene' && this.eInfectedCutsceneTimer >= 0.65 && this.eInfectedCutsceneTimer < 4.1))) ||
        (this.enemyId === 'astroduchess' && (this.eDuchessDashTimer > 0 || this.eDuchessRingState === 'charge')),
      teleportAlpha: this.eTeleportAlpha,
      acidTelegraph: this.eVomitWindup > 0 ? 1 - this.eVomitWindup / 0.78 : 0,
      skullVomitActive: this.enemyId === 'skull' && this.eVomitSprayTimer > 0,
      gmanLaserActive,
      scientistLaserActive,
      scientistAcidAnim: this.enemyId === 'scientist' ? this.eScientistAcidAnim : 0,
      scientistSpeakerAnim: this.enemyId === 'scientist' ? this.eScientistSpeakerAnim : 0,
      chargeTelegraph:
        this.eChargeWindup > 0
          ? 1 - this.eChargeWindup / 0.62
          : this.eAstroComboWindup > 0
            ? 1 - this.eAstroComboWindup / 0.65
            : this.enemyId === 'astrojuggernaut' && this.eJuggRamWindup > 0
              ? 1 - this.eJuggRamWindup / 0.6
              : this.enemyId === 'astrojuggernaut' && this.eJuggMegaDashWindup > 0
                ? 1 - this.eJuggMegaDashWindup / 0.45
                : this.enemyId === 'infected_speakerman' && this.eInfectedRamWindup > 0
                  ? 1 - this.eInfectedRamWindup / 0.55
                  : this.enemyId === 'astroduchess' && this.eDuchessRingState === 'windup'
                    ? Math.max(0, Math.min(1, 1 - this.eDuchessRingTimer / 3.0))
                    : 0,
      laserWindup:
        this.enemyId === 'infected_speakerman' && this.eInfectedLaserWindup > 0
          ? Math.max(0, Math.min(1, 1 - this.eInfectedLaserWindup / 0.6))
          : this.enemyId === 'astroufo' && this.eAstroRedLaserWindup > 0
            ? Math.max(0, Math.min(1, 1 - this.eAstroRedLaserWindup / 1.7))
            : Math.max(gmanWindup, scientistLaserWindup),
      detainerHeldOrbs: this.enemyId === 'detainer' && !this.eDetainerArmless ? this.eHeldOrbs : undefined,
      detainerLaserActive: this.enemyId === 'detainer' && !this.eDetainerArmless && this.eDetainerLaserTimer > 0,
      detainerArmless: this.enemyId === 'detainer' && this.eDetainerArmless,
      detainerSelfHitSpark:
        this.enemyId === 'detainer' &&
        this.eDetainerCutsceneTimer > 0.8 &&
        this.eDetainerCutsceneTimer <= 2.4,
      detainerRedEyeLaserActive: this.enemyId === 'detainer' && this.eDetainerRedEyeLaserTimer > 0,
      oldGt4Model: this.oldGt4Model,
      astroBroken,
      astroFallProgress: this.enemyId === 'astroufo' ? this.eAstroFallProgress : 0,
      astroRedCombo,
      astroLaserActive,
      astroBlasterAnim: this.enemyId === 'astroufo' ? this.eAstroBlasterAnim : 0,
      juggSpinActive: this.enemyId === 'astrojuggernaut' && this.eJuggSpinTimer > 0,
      juggLaserActive: this.enemyId === 'astrojuggernaut' && this.eJuggLaserTimer > 0,
      juggMegaShotAnim: this.enemyId === 'astrojuggernaut' ? this.eJuggMegaShotAnim : 0,
      juggRamWindup:
        this.enemyId === 'astrojuggernaut' && this.eJuggRamWindup > 0 ? 1 - this.eJuggRamWindup / 0.6 : 0,
      juggMegaDashActive: this.enemyId === 'astrojuggernaut' && this.eJuggMegaDashActive,
      juggStunned: this.enemyId === 'astrojuggernaut' && this.eJuggStunTimer > 0,
      doomSwordGlow: this.enemyId === 'watchman' ? this.eDoomSwordGlow : 0,
      doomSwordThrown: this.enemyId === 'watchman' && this.eDoomSwordState !== 'held',
      doomSwordSlashAnim: this.enemyId === 'watchman' ? this.eDoomSlashAnim : 0,
      doomSlamProgress:
        this.enemyId === 'watchman' && this.eDoomSlamTimer > 0
          ? Math.max(0, Math.min(1, 1 - this.eDoomSlamTimer / 2.0))
          : 0,
      doomBlasterAnim: this.enemyId === 'watchman' ? this.eDoomBlasterAnim : 0,
      doomCoreShotAnim: this.enemyId === 'watchman' ? this.eDoomCoreAnim : 0,
      doomStunned: this.enemyId === 'watchman' && this.eDoomPhase === 'cyan_stun',
      doomRedPhase:
        this.enemyId === 'watchman' &&
        (this.eDoomPhase === 'red_lock' || this.eDoomPhase === 'red_doom'),
      doomIntroSmoke: this.enemyId === 'watchman' ? this.eDoomIntroSmoke : 0,
      speakerSoundBlastProgress:
        this.enemyId === 'infected_speakerman' && this.eInfectedScreamTimer > 0
          ? Math.max(0, Math.min(1, 1 - this.eInfectedScreamTimer / 2.0))
          : 0,
      infectedGt3Phase: infectedGt3Active,
      infectedLaserActive:
        this.enemyId === 'infected_speakerman' &&
        (this.eInfectedLaserTimer > 0 || this.eInfectedLaserWindup > 0),
      duchessPhase2:
        this.enemyId === 'astroduchess' &&
        (this.eDuchessPhase === 'phase2' ||
          (this.eDuchessPhase === 'cutscene' && this.eDuchessCutsceneTimer >= 2.55)),
      duchessRingSpin: this.enemyId === 'astroduchess' ? this.eDuchessRingSpin : 0,
      duchessRingWindup:
        this.enemyId === 'astroduchess' && this.eDuchessRingState === 'windup'
          ? Math.max(0, Math.min(1, 1 - this.eDuchessRingTimer / 3.0))
          : 0,
      duchessLasersActive:
        this.enemyId === 'astroduchess' &&
        (this.eDuchessLaserTimer > 0 || this.eDuchessRingLaserBurstTimer > 0),
      duchessEyeLasersActive:
        this.enemyId === 'astroduchess' && this.eDuchessCutsceneLaserTimer > 0,
      duchessFallProgress: this.enemyId === 'astroduchess' ? this.eDuchessFallProgress : 0,
    };
  }

  private getAllySpriteOpts(): SpriteRenderOptions {
    if (this.allyEnemyId === 'astroduchess') {
      return {
        angle: this.allyAngle,
        time: this.time,
        walkPhase: this.allyWalkPhase,
        isMoving: this.allyActuallyMoving && this.allyDuchessRingState !== 'windup',
        hitFlash: this.allyHitFlash,
        attackSwing: this.allyPunchAnim,
        castAnim: this.allyCastAnim,
        isDashing: this.allyDuchessRingState === 'charge',
        duchessPhase2: false,
        duchessRingSpin: this.allyDuchessRingSpin,
        duchessRingWindup:
          this.allyDuchessRingState === 'windup'
            ? Math.max(0, Math.min(1, 1 - this.allyDuchessRingTimer / 3.0))
            : 0,
        duchessLasersActive:
          this.allyDuchessLaserTimer > 0 || this.allyDuchessRingLaserBurstTimer > 0,
      };
    }
    return {
      angle: this.allyAngle,
      time: this.time,
      walkPhase: this.allyWalkPhase,
      isMoving:
        this.allyActuallyMoving &&
        (this.eAstroPhase === 'cutscene' ? this.eAstroCutsceneTimer >= 1.2 && this.eAstroCutsceneTimer < 2.9 : this.allyLaserTimer <= 0),
      hitFlash: this.allyHitFlash,
      attackSwing: this.allyPunchAnim,
      castAnim: this.allyCastAnim,
      isDashing: this.eAstroPhase === 'cutscene' && this.eAstroCutsceneTimer >= 1.2 && this.eAstroCutsceneTimer < 2.9,
      detainerHeldOrbs: this.allyHeldOrbs,
      detainerLaserActive: this.allyLaserTimer > 0,
    };
  }

  private getInfiniteEnemySpriteOpts(
    en: InfiniteEnemyState,
    overrides?: { laserActive?: boolean }
  ): SpriteRenderOptions {
    const isCharging = en.ramTimer > 0;
    const laserActive = overrides?.laserActive ?? en.laserTimer > 0;
    const screamProgress = en.screamTimer > 0 ? Math.max(0.2, 1 - en.screamTimer / 2.0) : 0;
    return {
      angle: en.angle,
      time: this.time,
      walkPhase: en.walkPhase,
      isMoving: en.isMoving,
      hitFlash: en.hitFlash,
      attackSwing: en.attackSwing,
      castAnim: en.castAnim,
      isDashing: isCharging,
      chargeTelegraph: en.ramWindup > 0 ? Math.min(1, en.ramWindup / 0.55) : 0,
      laserWindup: en.laserWindup > 0 ? Math.min(1, en.laserWindup / 0.6) : 0,
      oldGt4Model: en.type === 'g_t_1',
      detainerRedEyeLaserActive: en.type === 'g_t_1' && laserActive,
      gmanLaserActive: en.type === 'gman4' && laserActive,
      scientistLaserActive: en.type === 'scientist' && laserActive,
      juggLaserActive: en.type === 'astrojuggernaut' && laserActive,
      juggMegaShotAnim: en.type === 'astrojuggernaut' && !laserActive ? en.castAnim : 0,
      infectedGt3Phase: en.type === 'g_t_3' || (en.type === 'infected_speakerman' && (en.phase ?? 1) >= 2),
      infectedLaserActive: (en.type === 'g_t_3' || en.type === 'infected_speakerman') && laserActive,
      speakerSoundBlastProgress: screamProgress,
    };
  }

  private getPlayerCorePos(): { x: number; y: number } {
    const coreRadius =
      this.charId === 'upgrade_scientist' || this.charId === 'gt5'
        ? this.pRadius
        : this.pRadius * this.pScaleMultiplier;
    return getHeroCoreWorldPos(this.charId, this.px, this.py, coreRadius, this.getPlayerSpriteOpts());
  }

  private spawnMeleeSlash(
    angle: number,
    range: number,
    color: string,
    damage: number,
    knockback: number,
    isSmash: boolean,
    style: 'default' | 'scythe_crescent' = 'default'
  ) {
    const slashX = this.px + Math.cos(angle) * (style === 'scythe_crescent' ? 52 : isSmash ? 44 : 36);
    const slashY = this.py - this.pRadius * 0.12 + Math.sin(angle) * (style === 'scythe_crescent' ? 52 : isSmash ? 44 : 36);
    const slashR = range * (style === 'scythe_crescent' ? 0.78 : 0.72);
    const slashLife = style === 'scythe_crescent' ? 0.32 : isSmash ? 0.24 : 0.18;
    const shockR = range * (style === 'scythe_crescent' ? 1.04 : isSmash ? 0.92 : 0.78);

    this.slashes.push({
      x: slashX,
      y: slashY,
      angle,
      radius: slashR,
      color,
      isSmash,
      life: slashLife,
      maxLife: slashLife,
      style,
    });

    this.shockwaves.push({
      x: this.px + Math.cos(angle) * 46,
      y: this.py + Math.sin(angle) * 46,
      radius: 22,
      maxRadius: shockR,
      color,
      life: style === 'scythe_crescent' ? 0.3 : isSmash ? 0.26 : 0.2,
      maxLife: style === 'scythe_crescent' ? 0.3 : isSmash ? 0.26 : 0.2,
    });

    if (this.isPvpMode) {
      this.onPvpEvent?.({
        kind: 'visual_slash',
        x: slashX,
        y: slashY,
        angle,
        radius: slashR,
        color,
        isSmash,
        life: slashLife,
        shockRadius: shockR,
        style,
      });
    }

    for (const target of this.getLivingTargets()) {
      const dx = target.x - this.px;
      const dy = target.y - this.py;
      const dist = Math.hypot(dx, dy);
      if (dist <= range + target.radius) {
        const angleToEnemy = Math.atan2(dy, dx);
        const diff = Math.abs(Math.atan2(Math.sin(angleToEnemy - angle), Math.cos(angleToEnemy - angle)));
        if (diff <= 1.25 || dist < this.pRadius + target.radius + 30) {
          this.damageTarget(
            target.key,
            damage,
            Math.cos(angleToEnemy) * knockback,
            Math.sin(angleToEnemy) * knockback,
            color
          );
          if (style === 'scythe_crescent') {
            this.spawnBurst(target.x, target.y, '#ef4444', 14);
          }
        }
      }
    }

    if (this.isInfiniteMode) {
      for (const b of this.infiniteBuildings) {
        if (!b.alive) continue;
        const nearX = Math.max(b.x - b.width * 0.5, Math.min(b.x + b.width * 0.5, this.px + Math.cos(angle) * (range * 0.4)));
        const nearY = Math.max(b.y - b.height * 0.5, Math.min(b.y + b.height * 0.5, this.py + Math.sin(angle) * (range * 0.4)));
        const distB = Math.hypot(nearX - this.px, nearY - this.py);
        if (distB <= range + 16) {
          const angToB = Math.atan2(nearY - this.py, nearX - this.px);
          const diff = Math.abs(Math.atan2(Math.sin(angToB - angle), Math.cos(angToB - angle)));
          if (diff <= 1.15 || distB < this.pRadius + 24) {
            this.damageBuilding(b, damage, nearX, nearY);
          }
        }
      }
    }
  }

  private computeBeamEndpoints(b: ActiveBeam) {
    const origin = b.getOrigin();
    b.x1 = origin.x;
    b.y1 = origin.y;
    const rawEndX = b.x1 + Math.cos(b.angle) * b.length;
    const rawEndY = b.y1 + Math.sin(b.angle) * b.length;
    b.hitBuildingId = undefined;

    let bestBldgHit: { x: number; y: number; dist: number; building: InfiniteBuildingState } | null = null;
    if (this.isInfiniteMode) {
      for (const bldg of this.infiniteBuildings) {
        if (!bldg.alive) continue;
        const pt = this.segmentAabbHitPoint(b.x1, b.y1, rawEndX, rawEndY, bldg.x, bldg.y, bldg.width, bldg.height);
        if (pt && (!bestBldgHit || pt.dist < bestBldgHit.dist)) {
          bestBldgHit = { x: pt.x, y: pt.y, dist: pt.dist, building: bldg };
        }
      }
    }

    if (b.fromPlayer) {
      let bestHit: { x: number; y: number; dist: number; target: EnemyTarget } | null = null;
      for (const target of this.getLivingTargets()) {
        const pt = this.segmentCircleHitPoint(
          b.x1,
          b.y1,
          rawEndX,
          rawEndY,
          target.x,
          target.y,
          target.radius + 10
        );
        if (pt) {
          const d = Math.hypot(pt.x - b.x1, pt.y - b.y1);
          if (!bestHit || d < bestHit.dist) {
            bestHit = { x: pt.x, y: pt.y, dist: d, target };
          }
        }
      }
      if (bestBldgHit && (!bestHit || bestBldgHit.dist < bestHit.dist)) {
        b.hitting = true;
        b.hitBuildingId = bestBldgHit.building.id;
        b.x2 = bestBldgHit.x;
        b.y2 = bestBldgHit.y;
        return;
      }
      if (bestHit) {
        b.hitting = true;
        if (
          bestHit.target.enemyId === 'detainer' &&
          !(bestHit.target.key === 'main' && this.eDetainerArmless) &&
          !b.uncatchableByDetainer &&
          !this.isInfiniteMode
        ) {
          const claws =
            bestHit.target.key === 'ally'
              ? getDetainerClawWorldPositions(this.allyEx, this.allyEy, this.allyRadius, this.getAllySpriteOpts())
              : getDetainerClawWorldPositions(this.ex, this.ey, this.eRadius, this.getEnemySpriteOpts());
          const targetClaw = claws[b.emitterIndex % 2] ?? claws[0];
          b.x2 = targetClaw.x;
          b.y2 = targetClaw.y;
        } else {
          b.x2 = bestHit.x;
          b.y2 = bestHit.y;
        }
      } else {
        b.hitting = false;
        b.x2 = rawEndX;
        b.y2 = rawEndY;
      }
    } else {
      b.hitSummonId = undefined;
      b.hitArmDroneId = undefined;
      b.hitAstroDroneId = undefined;
      b.hitAstroExecId = undefined;
      if (!this.isPvpMode && this.gt5ArmDrones.length > 0 && this.pGt5MissMeTimer <= 0) {
        let bestArmHit: { x: number; y: number; dist: number; drone: Gt5ArmDrone } | null = null;
        for (const d of this.gt5ArmDrones) {
          if (d.hp <= 0) continue;
          const pt = this.segmentCircleHitPoint(b.x1, b.y1, rawEndX, rawEndY, d.x, d.y, d.radius + 8);
          if (pt) {
            const dist = Math.hypot(pt.x - b.x1, pt.y - b.y1);
            if (!bestArmHit || dist < bestArmHit.dist) {
              bestArmHit = { x: pt.x, y: pt.y, dist, drone: d };
            }
          }
        }
        if (bestArmHit && (!bestBldgHit || bestArmHit.dist < bestBldgHit.dist)) {
          b.hitting = true;
          b.hitArmDroneId = bestArmHit.drone.id;
          b.x2 = bestArmHit.x;
          b.y2 = bestArmHit.y;
          return;
        }
      }
      if (!this.isPvpMode && this.astroSpeakerDrones.length > 0 && this.pAstroSpeakersDetached) {
        let bestAstroDroneHit: { x: number; y: number; dist: number; drone: AstroSpeakerDrone } | null = null;
        for (const d of this.astroSpeakerDrones) {
          if (d.hp <= 0) continue;
          const pt = this.segmentCircleHitPoint(b.x1, b.y1, rawEndX, rawEndY, d.x, d.y, d.radius + 8);
          if (pt) {
            const dist = Math.hypot(pt.x - b.x1, pt.y - b.y1);
            if (!bestAstroDroneHit || dist < bestAstroDroneHit.dist) {
              bestAstroDroneHit = { x: pt.x, y: pt.y, dist, drone: d };
            }
          }
        }
        if (bestAstroDroneHit && (!bestBldgHit || bestAstroDroneHit.dist < bestBldgHit.dist)) {
          b.hitting = true;
          b.hitAstroDroneId = bestAstroDroneHit.drone.id;
          b.x2 = bestAstroDroneHit.x;
          b.y2 = bestAstroDroneHit.y;
          return;
        }
      }
      if (!this.isPvpMode && this.astroExecAllies.length > 0) {
        let bestExecHit: { x: number; y: number; dist: number; exec: AstroExecutionerAlly } | null = null;
        for (const exAlly of this.astroExecAllies) {
          if (exAlly.hp <= 0 || exAlly.phase === 'leaving') continue;
          const pt = this.segmentCircleHitPoint(b.x1, b.y1, rawEndX, rawEndY, exAlly.x, exAlly.y, exAlly.radius + 8);
          if (pt) {
            const dist = Math.hypot(pt.x - b.x1, pt.y - b.y1);
            if (!bestExecHit || dist < bestExecHit.dist) {
              bestExecHit = { x: pt.x, y: pt.y, dist, exec: exAlly };
            }
          }
        }
        if (bestExecHit && (!bestBldgHit || bestExecHit.dist < bestBldgHit.dist)) {
          b.hitting = true;
          b.hitAstroExecId = bestExecHit.exec.id;
          b.x2 = bestExecHit.x;
          b.y2 = bestExecHit.y;
          return;
        }
      }
      if (!this.isPvpMode && this.mafiaSummons.length > 0) {
        let bestSummonHit: { x: number; y: number; dist: number; summon: MafiaSummon } | null = null;
        for (const sm of this.mafiaSummons) {
          if (sm.hp <= 0) continue;
          const pt = this.segmentCircleHitPoint(b.x1, b.y1, rawEndX, rawEndY, sm.x, sm.y, sm.radius + 8);
          if (pt) {
            const d = Math.hypot(pt.x - b.x1, pt.y - b.y1);
            if (!bestSummonHit || d < bestSummonHit.dist) {
              bestSummonHit = { x: pt.x, y: pt.y, dist: d, summon: sm };
            }
          }
        }
        if (bestSummonHit && (!bestBldgHit || bestSummonHit.dist < bestBldgHit.dist)) {
          b.hitting = true;
          b.hitSummonId = bestSummonHit.summon.id;
          b.x2 = bestSummonHit.x;
          b.y2 = bestSummonHit.y;
          return;
        }
      }

      const hitPt = this.segmentCircleHitPoint(
        b.x1,
        b.y1,
        rawEndX,
        rawEndY,
        this.px,
        this.py,
        this.getPlayerHitRadius() + 8
      );
      const hitPlayerDist = hitPt ? Math.hypot(hitPt.x - b.x1, hitPt.y - b.y1) : Infinity;
      if (bestBldgHit && bestBldgHit.dist < hitPlayerDist) {
        b.hitting = true;
        b.hitBuildingId = bestBldgHit.building.id;
        b.x2 = bestBldgHit.x;
        b.y2 = bestBldgHit.y;
      } else if (hitPt) {
        b.hitting = true;
        if (this.isPlayerAbsorbingLasers()) {
          const absorbPt = this.getLaserAbsorbPoint();
          b.x2 = absorbPt.x;
          b.y2 = absorbPt.y;
        } else {
          b.x2 = hitPt.x;
          b.y2 = hitPt.y;
        }
      } else {
        b.hitting = false;
        b.x2 = rawEndX;
        b.y2 = rawEndY;
      }
    }
  }

  private spawnSustainedBeam(opts: {
    fromPlayer: boolean;
    emitterIndex: number;
    getOrigin: () => { x: number; y: number };
    angle: number;
    length: number;
    width: number;
    color: string;
    followOwnerAim: boolean;
    trackRate: number;
    duration: number;
    ticks: number;
    damagePerTick: number;
    knockbackPerTick: number;
    uncatchableByDetainer?: boolean;
    slowAmount?: number;
    infinite?: boolean;
    tag?: string;
    infSourceId?: string;
  }) {
    const beam: ActiveBeam = {
      fromPlayer: opts.fromPlayer,
      emitterIndex: opts.emitterIndex,
      getOrigin: opts.getOrigin,
      angle: opts.angle,
      length: opts.length,
      width: opts.width,
      color: opts.color,
      followOwnerAim: opts.followOwnerAim,
      trackRate: opts.trackRate,
      remainingTime: opts.duration,
      maxTime: opts.duration,
      tickInterval: opts.duration / opts.ticks,
      tickTimer: 0,
      ticksRemaining: opts.ticks,
      damagePerTick: opts.damagePerTick,
      knockbackPerTick: opts.knockbackPerTick,
      x1: 0,
      y1: 0,
      x2: 0,
      y2: 0,
      hitting: false,
      uncatchableByDetainer: opts.uncatchableByDetainer,
      slowAmount: opts.slowAmount,
      infinite: opts.infinite,
      tag: opts.tag,
      infSourceId: opts.infSourceId,
    };
    if (this.autoAim && beam.fromPlayer && beam.followOwnerAim) {
      const origin = beam.getOrigin();
      const nearest = this.getNearestLivingTarget();
      beam.angle = Math.atan2(nearest.y - origin.y, nearest.x - origin.x);
    }
    if (!beam.fromPlayer && !this.isPvpMode) {
      const origin = beam.getOrigin();
      const distMain = Math.hypot(origin.x - this.ex, origin.y - this.ey);
      const distAlly = this.allyActive && this.allyHp > 0 ? Math.hypot(origin.x - this.allyEx, origin.y - this.allyEy) : Infinity;
      const srcKey: 'main' | 'ally' = distAlly < distMain ? 'ally' : 'main';
      if (this.shouldDivertEnemyAttack(srcKey)) {
        beam.angle += Math.PI + (Math.random() - 0.5) * 0.42;
        beam.trackRate = 0;
        beam.followOwnerAim = false;
      }
    }
    this.computeBeamEndpoints(beam);
    this.beams.push(beam);
    if (this.isPvpMode && opts.fromPlayer && !opts.infinite) {
      this.onPvpEvent?.({
        kind: 'visual_beam',
        x1: beam.x1,
        y1: beam.y1,
        angle: beam.angle,
        length: beam.length,
        width: beam.width,
        color: beam.color,
        duration: opts.duration,
        emitterIndex: opts.emitterIndex,
        followOwnerAim: opts.followOwnerAim,
      });
    } else if (this.isCoopMode && opts.fromPlayer && !opts.infinite && this.coopPeers.size > 0) {
      this.onCoopEvent?.({
        kind: 'coop_visual_beam',
        x1: Math.round(beam.x1),
        y1: Math.round(beam.y1),
        angle: Number(beam.angle.toFixed(3)),
        length: Math.round(beam.length),
        width: beam.width,
        color: beam.color,
        duration: opts.duration,
        emitterIndex: opts.emitterIndex,
      });
    }
  }

  private segmentCircleHitPoint(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    cx: number,
    cy: number,
    r: number
  ): { x: number; y: number } | null {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return null;
    let t = ((cx - x1) * dx + (cy - y1) * dy) / lenSq;
    t = Math.max(0, Math.min(1, t));
    const nearX = x1 + t * dx;
    const nearY = y1 + t * dy;
    if (Math.hypot(cx - nearX, cy - nearY) <= r) {
      return { x: nearX, y: nearY };
    }
    return null;
  }

  private segmentCircleHit(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    cx: number,
    cy: number,
    r: number
  ): boolean {
    return this.segmentCircleHitPoint(x1, y1, x2, y2, cx, cy, r) !== null;
  }

  private clipLineToArena(
    x0: number,
    y0: number,
    angle: number
  ): { x1: number; y1: number; x2: number; y2: number } {
    const pad = 28;
    const minX = pad;
    const maxX = ARENA_W - pad;
    const minY = pad;
    const maxY = ARENA_H - pad;
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    const ts: number[] = [];
    if (Math.abs(dx) > 1e-6) {
      for (const bx of [minX, maxX]) {
        const t = (bx - x0) / dx;
        const yy = y0 + t * dy;
        if (yy >= minY - 0.5 && yy <= maxY + 0.5) ts.push(t);
      }
    }
    if (Math.abs(dy) > 1e-6) {
      for (const by of [minY, maxY]) {
        const t = (by - y0) / dy;
        const xx = x0 + t * dx;
        if (xx >= minX - 0.5 && xx <= maxX + 0.5) ts.push(t);
      }
    }
    if (ts.length < 2) {
      return {
        x1: Math.max(minX, Math.min(maxX, x0 - dx * 1200)),
        y1: Math.max(minY, Math.min(maxY, y0 - dy * 1200)),
        x2: Math.max(minX, Math.min(maxX, x0 + dx * 1200)),
        y2: Math.max(minY, Math.min(maxY, y0 + dy * 1200)),
      };
    }
    const tMin = Math.min(...ts);
    const tMax = Math.max(...ts);
    return {
      x1: x0 + dx * tMin,
      y1: y0 + dy * tMin,
      x2: x0 + dx * tMax,
      y2: y0 + dy * tMax,
    };
  }

  private pointToSegmentDist(
    px: number,
    py: number,
    x1: number,
    y1: number,
    x2: number,
    y2: number
  ): number {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return Math.hypot(px - x1, py - y1);
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  private startBruteCutscene() {
    this.pBruteAssistUsed = true;
    this.cooldowns[4] = Infinity;
    this.pBruteCutsceneActive = true;
    this.pBruteCutsceneTimer = 0;
    this.pBruteVtLasersFired = false;
    this.pBruteVtOrbsFiredCount = 0;
    this.pBruteVtFlyAwayTriggered = false;
    this.pBruteVtCastAnim = 0;
    this.pBruteVtAttackKind = 'none';
    this.pBruteVtWalkPhase = 0;

    // Pause active player dashes/flames & clear stray effects so the assist cutscene is clean
    this.pDashTimer = 0;
    this.pFlameTimer = 0;
    this.projectiles = [];
    this.beams = [];
    this.telegraphs = [];
    this.slashes = [];

    const target = this.getNearestLivingTarget();
    this.pBruteVtTargetKey = target.key;

    const side = this.px <= target.x ? -1 : 1;
    this.pBruteVtHoverX = Math.max(110, Math.min(ARENA_W - 110, target.x + side * 235));
    this.pBruteVtHoverY = Math.max(120, Math.min(ARENA_H - 120, target.y - 35));
    this.pBruteVtStartX = Math.max(40, Math.min(ARENA_W - 40, this.pBruteVtHoverX + side * 540));
    this.pBruteVtStartY = Math.max(50, this.pBruteVtHoverY - 260);
    this.pBruteVtX = this.pBruteVtStartX;
    this.pBruteVtY = this.pBruteVtStartY;
    this.pBruteVtAngle = Math.atan2(target.y - this.pBruteVtY, target.x - this.pBruteVtX);

    this.sfx.teleport();
    this.screenShake = Math.min(12, this.screenShake + 6);
    this.spawnBurst(this.pBruteVtX, this.pBruteVtY, '#2dd4bf', 18);
    this.spawnFloatingText(this.px, this.py - 68, '📹 ПОМОЩЬ VIDEOTAPER!', '#2dd4bf', true);
    this.emitHud();
  }

  private getBruteVideotaperOpts(): SpriteRenderOptions {
    const t = this.pBruteCutsceneTimer;
    const flying = t < 0.85 || t >= 3.45;
    return {
      angle: this.pBruteVtAngle,
      time: this.time,
      walkPhase: this.pBruteVtWalkPhase,
      isMoving: flying,
      isDashing: flying,
      attackKind: this.pBruteVtAttackKind,
      castAnim: this.pBruteVtCastAnim,
      articulatedKnees: this.articulatedKnees,
    };
  }

  private updateBruteCutscene(dt: number) {
    this.pBruteCutsceneTimer += dt;
    const t = this.pBruteCutsceneTimer;
    this.pBruteVtCastAnim = Math.max(0, this.pBruteVtCastAnim - dt * 2.8);

    const targets = this.getLivingTargets();
    const target = targets.find((x) => x.key === this.pBruteVtTargetKey) ?? targets[0];
    if (!target) {
      this.pBruteCutsceneActive = false;
      this.emitHud();
      return;
    }

    const aimToTarget = Math.atan2(target.y - this.pBruteVtY, target.x - this.pBruteVtX);

    if (t < 0.85) {
      // Stage 1: Prototype Videotaper flies in rapidly
      const u = Math.min(1, t / 0.82);
      const ease = 1 - Math.pow(1 - u, 3);
      this.pBruteVtX = this.pBruteVtStartX + (this.pBruteVtHoverX - this.pBruteVtStartX) * ease;
      this.pBruteVtY = this.pBruteVtStartY + (this.pBruteVtHoverY - this.pBruteVtStartY) * ease;
      this.pBruteVtAngle = aimToTarget;
      this.pBruteVtWalkPhase += dt * 10;
      if (u < 0.92 && Math.random() < 0.65) {
        this.afterimages.push({
          kind: 'videotaper',
          x: this.pBruteVtX,
          y: this.pBruteVtY,
          angle: this.pBruteVtAngle,
          life: 0.18,
          maxLife: 0.18,
        });
      }
    } else if (t < 2.2) {
      // Stage 2: Twin Hand Lasers (2 beams * 5 ticks * 10 dmg = 100 total laser damage)
      this.pBruteVtX = this.pBruteVtHoverX;
      this.pBruteVtY = this.pBruteVtHoverY;
      this.pBruteVtAngle = aimToTarget;
      this.pBruteVtAttackKind = 'lasers';
      this.pBruteVtCastAnim = 0.9;

      if (!this.pBruteVtLasersFired) {
        this.pBruteVtLasersFired = true;
        this.sfx.laser(1.2);
        this.shockwaves.push({
          x: this.pBruteVtX,
          y: this.pBruteVtY,
          radius: 16,
          maxRadius: 115,
          color: '#2dd4bf',
          life: 0.28,
          maxLife: 0.28,
        });
        this.spawnBurst(this.pBruteVtX, this.pBruteVtY, '#5eead4', 14);
        for (const emitterIndex of [0, 1] as const) {
          this.spawnSustainedBeam({
            fromPlayer: true,
            emitterIndex,
            getOrigin: () =>
              getHeroLaserWorldOrigins(
                'videotaper',
                this.pBruteVtX,
                this.pBruteVtY,
                38,
                this.getBruteVideotaperOpts()
              )[emitterIndex],
            angle: aimToTarget,
            length: 980,
            width: 15,
            color: '#5eead4',
            followOwnerAim: false,
            trackRate: 0,
            duration: 1.2,
            ticks: 5,
            damagePerTick: 10,
            knockbackPerTick: 10,
            uncatchableByDetainer: true,
          });
        }
      }
    } else if (t < 3.45) {
      // Stage 3: 4 Teal Orbs (4 * 30 dmg = 120 total orb damage; combined = 220 damage)
      this.pBruteVtX = this.pBruteVtHoverX;
      this.pBruteVtY = this.pBruteVtHoverY;
      this.pBruteVtAngle = aimToTarget;

      const orbTimes = [2.22, 2.42, 2.62, 2.82];
      while (
        this.pBruteVtOrbsFiredCount < orbTimes.length &&
        t >= orbTimes[this.pBruteVtOrbsFiredCount]
      ) {
        const idx = this.pBruteVtOrbsFiredCount;
        this.pBruteVtOrbsFiredCount++;
        this.pBruteVtAttackKind = 'orbs';
        this.pBruteVtCastAnim = 1;
        this.sfx.orb();

        const vtOpts = this.getBruteVideotaperOpts();
        const hands = getHeroHandWorldPositions('videotaper', this.pBruteVtX, this.pBruteVtY, 38, vtOpts);
        const corePos = getHeroCoreWorldPos('videotaper', this.pBruteVtX, this.pBruteVtY, 38, vtOpts);
        const origin = idx === 0 ? hands[0] : idx === 2 ? hands[1] : corePos;
        const shotAngle = Math.atan2(target.y - origin.y, target.x - origin.x);

        this.pushPlayerProjectile({
          fromPlayer: true,
          x: origin.x + Math.cos(shotAngle) * 12,
          y: origin.y + Math.sin(shotAngle) * 12,
          vx: Math.cos(shotAngle) * 940,
          vy: Math.sin(shotAngle) * 940,
          radius: 15,
          damage: 30,
          knockback: 140,
          color: '#14f1d9',
          coreColor: '#ccfbf1',
          life: 1.5,
          splashRadius: 68,
          kind: 'orb',
          uncatchableByDetainer: true,
        });
        this.spawnBurst(origin.x, origin.y, '#14f1d9', 10);
      }
    } else if (t < 4.2) {
      // Stage 4: Prototype Videotaper flies away
      if (!this.pBruteVtFlyAwayTriggered) {
        this.pBruteVtFlyAwayTriggered = true;
        this.pBruteVtAttackKind = 'none';
        this.pBruteVtCastAnim = 0;
        this.sfx.dash();
        this.shockwaves.push({
          x: this.pBruteVtX,
          y: this.pBruteVtY,
          radius: 16,
          maxRadius: 120,
          color: '#2dd4bf',
          life: 0.28,
          maxLife: 0.28,
        });
      }
      const exitX = this.pBruteVtStartX;
      const exitY = Math.max(30, this.pBruteVtStartY - 120);
      const outU = Math.min(1, (t - 3.45) / 0.72);
      const easeIn = outU * outU;
      this.pBruteVtX = this.pBruteVtHoverX + (exitX - this.pBruteVtHoverX) * easeIn;
      this.pBruteVtY = this.pBruteVtHoverY + (exitY - this.pBruteVtHoverY) * easeIn;
      this.pBruteVtAngle = Math.atan2(exitY - this.pBruteVtHoverY, exitX - this.pBruteVtHoverX);
      if (Math.random() < 0.75) {
        this.afterimages.push({
          kind: 'videotaper',
          x: this.pBruteVtX,
          y: this.pBruteVtY,
          angle: this.pBruteVtAngle,
          life: 0.18,
          maxLife: 0.18,
        });
      }
    } else {
      this.pBruteCutsceneActive = false;
      this.emitHud();
    }
  }

  private startAstroCutscene() {
    this.pBruteCutsceneActive = false;
    this.eAstroPhase = 'cutscene';
    this.eAstroCutsceneTimer = 0;
    this.eAstroFallProgress = 0;
    this.eHp = 0;
    this.evx = 0;
    this.evy = 0;
    this.eDashTimer = 0;
    this.eAstroLaserTimer = 0;
    this.eAstroBlasterAnim = 0;
    this.eAstroPunchAnim = 0;
    this.pDashTimer = 0;
    this.pFlameTimer = 0;
    this.pTitanHammerSpinTimer = 0;
    this.pSoundScreenTimer = 0;
    this.pExecScytheLaserWindup = 0;
    this.pExecScytheLaserTimer = 0;
    this.pExecScytheSpinTimer = 0;
    this.pExecEnergyBlockActive = false;
    if (!this.pExecScytheBroken) {
      this.pExecScytheFlightState = 'held';
    }
    this.pTvmanSpinTimer = 0;
    this.pTvmanScreenTimer = 0;
    this.sfx.stopTvScreen(0.12);
    this.pTvmanCoreLaserTimer = 0;
    this.pInjuredAbsorbActive = false;
    this.pInjuredAbsorbTime = 0;
    this.pTvmanSlamTimer = 0;
    this.pTvmanPortalTimer = 0;
    this.pTvmanScreenFreezeMainTimer = 0;
    this.pTvmanScreenFreezeAllyTimer = 0;
    this.pTvmanScreenSlowMainTimer = 0;
    this.pTvmanScreenSlowAllyTimer = 0;

    // Clear active projectiles/beams/telegraphs so the scene is clean
    this.projectiles = [];
    this.beams = [];
    this.telegraphs = [];
    this.slashes = [];

    this.allyActive = false;
    const spawnSide = this.ex > ARENA_W / 2 ? -1 : 1;
    this.allyEx = Math.max(90, Math.min(ARENA_W - 90, this.ex + spawnSide * 560));
    this.allyEy = Math.max(120, Math.min(ARENA_H - 120, this.ey - 40));
    this.allyHp = this.allyMaxHp;
    this.allyAngle = Math.atan2(this.ey - this.allyEy, this.ex - this.allyEx);

    this.sfx.explosion(0.4);
    this.screenShake = 16;
    this.spawnBurst(this.ex, this.ey, '#ef4444', 28);
    this.shockwaves.push({
      x: this.ex,
      y: this.ey,
      radius: 20,
      maxRadius: 210,
      color: '#ef4444',
      life: 0.45,
      maxLife: 0.45,
    });
    this.emitHud();
  }

  private startInfectedCutscene() {
    this.pBruteCutsceneActive = false;
    this.eInfectedPhase = 'cutscene';
    this.eInfectedCutsceneTimer = 0;
    this.eInfectedGt3Spawned = false;
    if (!this.isSandboxMode && !this.isPvpMode) {
      this.awardMasteryXp(this.charId, INFECTED_UTSM_KILL_MASTERY_XP, this.ex, this.ey - this.eRadius - 38);
    }
    const dx = this.ex - this.px;
    const dy = this.ey - this.py;
    this.eInfectedFlyAngle = Math.hypot(dx, dy) > 12 ? Math.atan2(dy, dx) : -Math.PI / 4;
    this.eHp = 0;
    this.evx = 0;
    this.evy = 0;
    this.eDashTimer = 0;
    this.eInfectedPunchAnim = 0;
    this.eInfectedLaserWindup = 0;
    this.eInfectedLaserTimer = 0;
    this.eInfectedScreamTimer = 0;
    this.eInfectedScreamTick = 0;
    this.eInfectedRamWindup = 0;
    this.eInfectedRamTimer = 0;
    this.eInfectedRamHitDone = false;
    this.eInfectedTrailTimer = 0;
    this.pDashTimer = 0;
    this.pFlameTimer = 0;
    this.pTitanHammerSpinTimer = 0;
    this.pSoundScreenTimer = 0;
    this.pExecScytheLaserWindup = 0;
    this.pExecScytheLaserTimer = 0;
    this.pExecScytheSpinTimer = 0;
    this.pExecEnergyBlockActive = false;
    if (!this.pExecScytheBroken) {
      this.pExecScytheFlightState = 'held';
    }
    this.pTvmanSpinTimer = 0;
    this.pTvmanScreenTimer = 0;
    this.sfx.stopTvScreen(0.12);
    this.pTvmanCoreLaserTimer = 0;
    this.pInjuredAbsorbActive = false;
    this.pInjuredAbsorbTime = 0;
    this.pTvmanSlamTimer = 0;
    this.pTvmanPortalTimer = 0;
    this.pTvmanScreenFreezeMainTimer = 0;
    this.pTvmanScreenFreezeAllyTimer = 0;
    this.pTvmanScreenSlowMainTimer = 0;
    this.pTvmanScreenSlowAllyTimer = 0;

    this.projectiles = [];
    this.beams = [];
    this.telegraphs = [];
    this.slashes = [];

    this.sfx.explosion(0.38);
    this.screenShake = 15;
    this.spawnBurst(this.ex, this.ey, '#eab308', 28);
    this.shockwaves.push({
      x: this.ex,
      y: this.ey,
      radius: 22,
      maxRadius: 220,
      color: '#eab308',
      life: 0.45,
      maxLife: 0.45,
    });
    this.emitHud();
  }

  private startDuchessCutscene() {
    this.pBruteCutsceneActive = false;
    this.eDuchessPhase = 'cutscene';
    this.eDuchessCutsceneTimer = 0;
    this.eDuchessCutsceneBlastDone = false;
    this.eDuchessCutsceneLaserTimer = 0;
    this.eDuchessFallProgress = 0;
    this.eHp = 0;
    this.eShieldHp = 0;
    this.evx = 0;
    this.evy = 0;
    this.eDashTimer = 0;
    this.eDuchessLaserTimer = 0;
    this.eDuchessRingState = 'idle';
    this.eDuchessRingTimer = 0;
    this.eDuchessRingLaserBurstTimer = 0;
    this.eDuchessDashTimer = 0;
    this.eDuchessPunchAnim = 0;
    this.pDashTimer = 0;
    this.pFlameTimer = 0;
    this.pTitanHammerSpinTimer = 0;
    this.pSoundScreenTimer = 0;
    this.pExecScytheLaserWindup = 0;
    this.pExecScytheLaserTimer = 0;
    this.pExecScytheSpinTimer = 0;
    this.pExecEnergyBlockActive = false;
    if (!this.pExecScytheBroken) {
      this.pExecScytheFlightState = 'held';
    }
    this.pTvmanSpinTimer = 0;
    this.pTvmanScreenTimer = 0;
    this.sfx.stopTvScreen(0.12);
    this.pTvmanCoreLaserTimer = 0;
    this.pInjuredAbsorbActive = false;
    this.pInjuredAbsorbTime = 0;
    this.pTvmanSlamTimer = 0;
    this.pTvmanPortalTimer = 0;
    this.pTvmanScreenFreezeMainTimer = 0;
    this.pTvmanScreenFreezeAllyTimer = 0;
    this.pTvmanScreenSlowMainTimer = 0;
    this.pTvmanScreenSlowAllyTimer = 0;
    this.pUscReflectActive = false;
    this.pUscGrabTimer = 0;
    this.pUscLaserActive = false;

    this.projectiles = [];
    this.beams = [];
    this.telegraphs = [];
    this.slashes = [];

    this.sfx.explosion(0.42);
    this.screenShake = 16;
    this.spawnBurst(this.ex, this.ey, '#ef4444', 28);
    this.shockwaves.push({
      x: this.ex,
      y: this.ey,
      radius: 20,
      maxRadius: 210,
      color: '#ef4444',
      life: 0.45,
      maxLife: 0.45,
    });
    this.emitHud();
  }

  private damageTarget(
    targetKey: TargetKey,
    amount: number,
    kbx: number,
    kby: number,
    color: string,
    isLaser = false,
    options?: {
      bypassTimeStop?: boolean;
      bypassCharm?: boolean;
      bypassJeffreyVoidMult?: boolean;
      isOrb?: boolean;
      isScreen?: boolean;
      isProj?: boolean;
    }
  ) {
    if (!this.running) return;
    if (!this.isPvpMode && this.enemyId === 'astroufo' && this.eAstroPhase === 'cutscene') return;
    if (!this.isPvpMode && this.enemyId === 'infected_speakerman' && this.eInfectedPhase === 'cutscene') return;
    if (!this.isPvpMode && this.enemyId === 'astroduchess' && this.eDuchessPhase === 'cutscene') return;

    if (this.charId === 'jeffrey' && this.pJeffreyVoidTimer > 0 && !options?.bypassJeffreyVoidMult) {
      amount *= 1.5;
    }

    if (targetKey.startsWith('inf:')) {
      const id = targetKey.slice(4);
      const en = this.infiniteEnemies.find((e) => e.id === id);
      if (!en || en.hp <= 0) return;
      if (this.charId === 'clockman' && this.pClockTimeStopTimer > 0 && !options?.bypassTimeStop) {
        amount *= 0.5;
      }
      en.hp = Math.max(0, en.hp - amount);
      this.damageDealt += amount;
      en.hitFlash = 0.14;
      this.screenShake = Math.min(12, this.screenShake + 3.5);
      this.sfx.hit();
      this.spawnFloatingText(
        en.x + (Math.random() - 0.5) * 28,
        en.y - en.radius - 12,
        `-${Math.round(amount)}`,
        color
      );
      this.spawnBurst(en.x, en.y, color, 8);
      if (this.isCoopMode && !this.isCoopHost) {
        this.coopLastLocalInfHitAt = performance.now();
        this.onCoopEvent?.({ kind: 'coop_dmg', targetKey, amount, kbx, kby, color });
        return;
      }
      en.vx += kbx;
      en.vy += kby;
      this.handleInfiniteEnemyPostDamage(en);
      return;
    }

    // Watch Man Of Doom floating screens (175 HP each, breakable during 15s cyan beam stun)
    if (targetKey.startsWith('screen')) {
      if (!this.isWatchmanActiveBoss() || this.eDoomPhase !== 'cyan_stun') return;
      const sc = this.eDoomScreens.find((s) => s.key === targetKey);
      if (!sc || !sc.alive || sc.hp <= 0) return;
      if (this.charId === 'clockman' && this.pClockTimeStopTimer > 0 && !options?.bypassTimeStop) {
        amount *= 0.5;
      }
      sc.hp = Math.max(0, sc.hp - amount);
      sc.hitFlash = 0.14;
      this.damageDealt += amount;
      this.screenShake = Math.min(12, this.screenShake + 3.2);
      this.sfx.hit();
      this.spawnFloatingText(
        sc.x + (Math.random() - 0.5) * 24,
        sc.y - sc.radius - 14,
        `-${Math.round(amount)}`,
        color
      );
      this.spawnBurst(sc.x, sc.y, color, 8);

      if (this.isCoopMode && !this.isCoopHost) {
        this.onCoopEvent?.({
          kind: 'coop_dmg',
          targetKey,
          amount,
          kbx: 0,
          kby: 0,
          color,
        });
        return;
      }

      if (sc.hp <= 0) {
        sc.alive = false;
        this.sfx.explosion(0.38);
        this.screenShake = Math.min(18, this.screenShake + 10);
        this.spawnBurst(sc.x, sc.y, '#ef4444', 26);
        this.spawnBurst(sc.x, sc.y, '#e2e8f0', 14);
        this.shockwaves.push({
          x: sc.x,
          y: sc.y,
          radius: 16,
          maxRadius: 155,
          color: '#38bdf8',
          life: 0.42,
          maxLife: 0.42,
        });
        const remaining = this.eDoomScreens.filter((s) => s.alive).length;
        this.spawnFloatingText(
          sc.x,
          sc.y - sc.radius - 28,
          remaining > 0 ? `📺 ЭКРАН СЛОМАН! (${4 - remaining}/4)` : '📺 ВСЕ ЭКРАНЫ СЛОМАНЫ!',
          '#38bdf8',
          true
        );
        if (remaining === 0) {
          this.triggerDoomOutroChoice();
        }
      }
      return;
    }

    const isCharmed = targetKey === 'ally' ? this.allyCharmedTimer > 0 : this.eCharmedTimer > 0;
    if (isCharmed && !options?.bypassCharm) {
      if (this.clockCharmTextCd <= 0) {
        this.clockCharmTextCd = 0.45;
        const tx = targetKey === 'ally' ? this.allyEx : this.ex;
        const ty = targetKey === 'ally' ? this.allyEy : this.ey;
        this.spawnFloatingText(tx, ty - 58, '💚 СОЮЗНИК (НЕУЯЗВИМ)', '#4ade80');
      }
      return;
    }

    if (this.charId === 'clockman' && this.pClockTimeStopTimer > 0 && !options?.bypassTimeStop) {
      amount *= 0.5;
    }

    if (this.isPvpMode && targetKey === 'main') {
      if (this.eHp <= 0) return;
      if (this.pvpOpponentCharId === 'drillman' && options?.isProj) {
        amount *= 0.5;
      }
      if (this.pvpOpponentCharId === 'executioner' && this.oppExecEnergyBlockActive && options?.isOrb) {
        this.sfx.shield();
        this.spawnBurst(this.ex, this.ey, '#ef4444', 10);
        this.spawnFloatingText(this.ex, this.ey - this.eRadius - 14, '🛡️ ОТРАЖЕНО!', '#fca5a5');
        return;
      }
      if (this.pvpOpponentCharId === 'executioner' && this.oppExecEnergyBlockActive && isLaser) {
        this.onPvpEvent?.({
          kind: 'hit',
          amount,
          kbx: 0,
          kby: 0,
          color,
          isLaser: true,
          srcX: this.px,
          srcY: this.py,
        });
        this.spawnBurst(this.ex, this.ey, '#4ade80', 5);
        return;
      }
      this.oppLastDealtHitTime = performance.now();
      this.eHp = Math.max(0, this.eHp - amount);
      this.damageDealt += amount;
      this.eHitFlash = 0.12;
      this.screenShake = Math.min(12, this.screenShake + 4);
      this.sfx.hit();

      this.spawnFloatingText(
        this.ex + (Math.random() - 0.5) * 32,
        this.ey - this.eRadius - 12,
        `-${Math.round(amount)}`,
        color
      );
      this.spawnBurst(this.ex, this.ey, color, 10);

      this.onPvpEvent?.({
        kind: 'hit',
        amount,
        kbx,
        kby,
        color,
        isLaser,
        isOrb: Boolean(options?.isOrb),
        isScreen: Boolean(options?.isScreen),
        srcX: this.px,
        srcY: this.py,
      });

      if (this.eHp <= 0) {
        this.finishBattle('VICTORY');
      }
      return;
    }

    if (targetKey === 'ally') {
      if (!this.allyActive || this.allyHp <= 0) return;
      this.allyHp = Math.max(0, this.allyHp - amount);
      this.damageDealt += amount;
      this.allyVx += kbx;
      this.allyVy += kby;
      this.allyHitFlash = 0.12;
      this.screenShake = Math.min(12, this.screenShake + 4);
      this.sfx.hit();

      this.spawnFloatingText(
        this.allyEx + (Math.random() - 0.5) * 32,
        this.allyEy - this.allyRadius - 12,
        `-${Math.round(amount)}`,
        color
      );
      this.spawnBurst(this.allyEx, this.allyEy, color, 10);

      if (this.isCoopMode && !this.isCoopHost) {
        this.coopLastLocalAllyHitAt = performance.now();
        this.onCoopEvent?.({ kind: 'coop_dmg', targetKey: 'ally', amount, kbx, kby, color });
        return;
      }

      if (this.allyHp <= 0) {
        this.sfx.explosion(0.36);
        const isDuchess = this.allyEnemyId === 'astroduchess';
        this.spawnBurst(this.allyEx, this.allyEy, isDuchess ? '#ef4444' : '#fb923c', 28);
        this.spawnFloatingText(
          this.allyEx,
          this.allyEy - 60,
          isDuchess ? 'ASTRO DUCHESS ПОВЕРЖЕНА!' : 'ASTRO DETEINER ПОВЕРЖЕН!',
          isDuchess ? '#ef4444' : '#fb923c',
          true
        );
        if (this.eHp <= 0) {
          this.finishBattle('VICTORY');
        }
      }
      return;
    }

    if (this.eHp <= 0) return;
    const isSandboxDummy =
      this.isSandboxMode && (this.sandboxEnemyKind === 'dummy' || this.sandboxEnemyKind === 'hero_dummy');
    if (!isSandboxDummy && this.enemyId === 'watchman' && this.eDoomPhase !== 'combat') {
      return;
    }
    if (
      !isSandboxDummy &&
      (this.enemyId === 'astrojuggernaut' || this.enemyId === 'astroduchess') &&
      this.eShieldHp > 0
    ) {
      const absorbed = Math.min(this.eShieldHp, amount);
      this.eShieldHp -= absorbed;
      amount -= absorbed;
      const shCol = this.enemyId === 'astroduchess' ? '#fb7185' : '#38bdf8';
      this.spawnFloatingText(
        this.ex + (Math.random() - 0.5) * 26,
        this.ey - this.eRadius - 24,
        `-${Math.round(absorbed)} ЩИТ`,
        shCol
      );
      this.spawnBurst(this.ex, this.ey, shCol, 6);
      if (amount <= 0) {
        this.eHitFlash = 0.08;
        this.sfx.shield();
        return;
      }
    }
    this.eHp = Math.max(0, this.eHp - amount);
    this.damageDealt += amount;
    if (!isSandboxDummy) {
      const kbScale = this.enemyId === 'watchman' ? 0.32 : 1;
      this.evx += kbx * kbScale;
      this.evy += kby * kbScale;
    }
    this.eHitFlash = 0.12;
    this.screenShake = Math.min(12, this.screenShake + 4);
    this.sfx.hit();

    this.spawnFloatingText(
      this.ex + (Math.random() - 0.5) * 32,
      this.ey - this.eRadius - 12,
      `-${Math.round(amount)}`,
      color
    );
    this.spawnBurst(this.ex, this.ey, color, 10);

    if (this.isCoopMode && !this.isCoopHost) {
      this.coopLastLocalBossHitAt = performance.now();
      this.onCoopEvent?.({ kind: 'coop_dmg', targetKey: 'main', amount, kbx, kby, color });
      return;
    }

    // Watch Man Of Doom triggers Phase 2 Finale at or below 2500 HP (scaled in co-op)
    const doomFinaleThreshold = Math.round(2500 * this.coopBossHpMult);
    if (!isSandboxDummy && this.enemyId === 'watchman' && !this.eDoomFinaleTriggered && this.eHp <= doomFinaleThreshold) {
      this.eHp = Math.max(1, this.eHp);
      this.startDoomFinale();
      return;
    }

    if (this.eHp <= 0) {
      if (!isSandboxDummy && this.enemyId === 'astroufo' && this.eAstroPhase === 'phase1') {
        this.startAstroCutscene();
        return;
      }
      if (!isSandboxDummy && this.enemyId === 'astroufo' && this.eAstroPhase === 'phase2') {
        this.sfx.explosion(0.32);
        this.spawnBurst(this.ex, this.ey, '#ef4444', 24);
        this.spawnFloatingText(this.ex, this.ey - 60, 'СЛОМАННЫЙ UFO ПОВЕРЖЕН!', '#ef4444', true);
        if (!this.allyActive || this.allyHp <= 0) {
          this.finishBattle('VICTORY');
        }
        return;
      }
      if (!isSandboxDummy && this.enemyId === 'infected_speakerman' && this.eInfectedPhase === 'phase1') {
        this.startInfectedCutscene();
        return;
      }
      if (!isSandboxDummy && this.enemyId === 'astroduchess' && this.eDuchessPhase === 'phase1') {
        this.startDuchessCutscene();
        return;
      }
      if (!isSandboxDummy && this.enemyId === 'watchman' && this.eDoomSecretFight) {
        this.sfx.explosion(0.35);
        this.spawnBurst(this.ex, this.ey, '#f97316', 26);
        this.spawnFloatingText(this.ex, this.ey - 60, 'WATCH MAN OF DOOM ПОВЕРЖЕН!', '#f97316', true);
        if (!this.allyActive || this.allyHp <= 0) {
          this.finishBattle('VICTORY');
        }
        return;
      }
      this.finishBattle('VICTORY');
    }
  }

  private triggerDoomOutroChoice() {
    if (!this.running || !this.isWatchmanActiveBoss() || this.eDoomPhase !== 'cyan_stun') return;
    this.eDoomPhase = 'outro_choice';
    this.eDoomPhaseTimer = 0;
    this.sfx.stopTvScreen(0.16);
    this.projectiles = [];
    this.beams = [];
    this.telegraphs = [];
    this.slashes = [];
    this.pDashTimer = 0;
    this.pvx = 0;
    this.pvy = 0;
    this.evx = 0;
    this.evy = 0;
    this.eDoomSlamTimer = 0;
    this.eDoomSwordState = 'held';
    this.emitHud();
  }

  public resolveDoomChoice(action: 'victory' | 'continue') {
    if (!this.running || !this.isWatchmanActiveBoss() || this.eDoomPhase !== 'outro_choice') return;
    if (this.isCoopMode && !this.isCoopHost) return;
    if (action === 'victory') {
      this.finishBattle('VICTORY');
      return;
    }
    this.startDoomSecretCutscene();
  }

  private startDoomSecretCutscene() {
    this.eDoomPhase = 'secret_cutscene';
    this.eDoomPhaseTimer = 0;
    this.eDoomScreens = [];
    this.eDoomSecretFight = false;
    this.eDoomVoidMap = false;
    this.eDoomSecretStrikeDone = false;
    this.eDoomSecretVoidSwapped = false;
    this.eDoomSecretMafiaPunchTick = 0.25;
    this.eDoomSecretBeamLaserPlayed = false;
    this.eDoomSecretInterceptPlayed = false;
    this.eDoomSecretSmokePlayed = false;
    this.eDoomSecretGodAppearPlayed = false;

    const cyanFromLeft = this.eDoomCyanOriginX < this.ex;
    const mafiaSide = cyanFromLeft ? 1 : -1;
    const duchessSide = cyanFromLeft ? -1 : 1;

    this.eDoomSecretMafiaX = this.ex + mafiaSide * 620;
    this.eDoomSecretMafiaY = this.ey - 90;
    this.eDoomSecretMafiaAngle = Math.atan2(this.ey - this.eDoomSecretMafiaY, this.ex - this.eDoomSecretMafiaX);
    this.eDoomSecretMafiaSwing = 0;
    this.eDoomSecretMafiaAlpha = 0;

    this.eDoomSecretDuchessX = this.ex + duchessSide * 780;
    this.eDoomSecretDuchessY = this.ey - 240;
    this.eDoomSecretDuchessAngle = 0;
    this.eDoomSecretDuchessAlpha = 0;
    this.eDoomSecretDuchessLaserTimer = 0;

    this.eDoomSecretCyanActive = false;
    this.eDoomSecretCyanBroken = false;
    this.eDoomSecretSmokeAlpha = 0;
    this.eDoomSecretGodX = this.ex + 180;
    this.eDoomSecretGodY = this.ey;
    this.eDoomSecretGodAngle = Math.PI;
    this.eDoomSecretGodSwing = 0;
    this.eDoomSecretGodAlpha = 0;

    this.sfx.stopTvScreen(0.18);
    this.sfx.dash();
    this.projectiles = [];
    this.beams = [];
    this.telegraphs = [];
    this.slashes = [];
    this.pDashTimer = 0;
    this.pvx = 0;
    this.pvy = 0;
    this.pSoundScreenTimer = 0;
    this.pTvmanScreenTimer = 0;
    this.pTvmanCoreLaserTimer = 0;
    this.pTvmanSpinTimer = 0;
    this.pExecScytheLaserWindup = 0;
    this.pExecScytheLaserTimer = 0;
    this.pExecAstroSpeedTimer = 0;
    this.pSpeakerCoreLaserActive = false;
    this.pSpeakerSpinTimer = 0;
    this.pSpeakerSoundBlastTimer = 0;
    this.pInjuredSpeakerCoreActive = false;
    this.pInjuredSpeakerSpinTimer = 0;
    this.pInjuredSpeakerSoundBlastTimer = 0;
    this.pInjuredSpeakerRushTimer = 0;
    this.pMafiaAcidSprayActive = false;
    this.pMafiaLasersActive = false;
    this.pMafiaSpinTimer = 0;
    this.pUscReflectActive = false;
    this.pUscLaserActive = false;
    this.pUscSoundBlastTimer = 0;
    this.pUscGrabTimer = 0;
    this.pUscPushTimer = 0;
    this.pGt5LaserActive = false;
    this.pGt5ShieldRushTimer = 0;
    this.pGt5SlamTimer = 0;
    this.pClockTimeStopTimer = 0;
    this.eClockFreezeTimer = 0;
    this.emitHud();
  }

  private startDoomOutroCutscene() {
    this.eDoomPhase = 'outro_flyin';
    this.eDoomPhaseTimer = 0;
    this.eDoomOutroLaserActive = false;
    this.eDoomOutroLaserSfxPlayed = false;
    this.eDoomOfflineSfxPlayed = false;
    this.sfx.stopTvScreen(0.18);
    this.projectiles = [];
    this.beams = [];
    this.telegraphs = [];
    this.slashes = [];
    this.pDashTimer = 0;
    this.pvx = 0;
    this.pvy = 0;
    this.pSoundScreenTimer = 0;
    this.pTvmanScreenTimer = 0;
    this.pTvmanCoreLaserTimer = 0;
    this.pTvmanSpinTimer = 0;
    this.pExecScytheLaserWindup = 0;
    this.pExecScytheLaserTimer = 0;
    this.pExecScytheSpinTimer = 0;
    this.pInjuredTitanYouAreMineTimer = 0;
    this.pInjuredTitanYouAreMineTargetKey = null;

    const side = this.px < ARENA_W / 2 ? 1 : -1;
    this.eDoomOutroUfoX = this.px + side * 860;
    this.eDoomOutroUfoY = Math.max(120, Math.min(ARENA_H - 120, this.py - 190));
    this.eDoomOutroDetX = this.px + side * 920;
    this.eDoomOutroDetY = Math.max(120, Math.min(ARENA_H - 120, this.py + 120));
    this.eDoomOutroUfoAngle = Math.atan2(this.py - this.eDoomOutroUfoY, this.px - this.eDoomOutroUfoX);
    this.eDoomOutroDetAngle = Math.atan2(this.py - this.eDoomOutroDetY, this.px - this.eDoomOutroDetX);
    this.sfx.teleport();
    this.emitHud();
  }

  private damageEnemy(amount: number, kbx: number, kby: number, color: string) {
    this.damageTarget('main', amount, kbx, kby, color);
  }

  private stopInjuredSpeakermanCoreLaser(showText = true) {
    this.pInjuredSpeakerCoreActive = false;
    this.pInjuredSpeakerCoreTimer = 0;
    this.pInjuredSpeakerCoreSfxTimer = 0;
    for (let i = this.beams.length - 1; i >= 0; i--) {
      if (this.beams[i].tag === 'injured_speakerman_core') {
        this.beams.splice(i, 1);
      }
    }
    const activeSkills = this.getActiveSkillsForPlayer();
    if (activeSkills[2]) {
      this.cooldowns[2] = activeSkills[2].cooldown;
      this.cooldowns = [...this.cooldowns];
    }
    if (showText) {
      this.spawnFloatingText(this.px, this.py - 58, '🔴 ЛАЗЕР ЯДРА ВЫКЛ', '#f87171');
    }
    this.emitHud();
  }

  private shouldDivertEnemyAttack(sourceKey: 'main' | 'ally'): boolean {
    if (this.isPvpMode || this.charId !== 'injured_speakerman') return false;
    const hasKnife =
      sourceKey === 'ally' ? this.pInjuredSpeakerEyeKnifeAlly : this.pInjuredSpeakerEyeKnifeMain;
    if (!hasKnife) return false;
    if (this.pInjuredSpeakerDivertWindow <= 0) {
      this.pInjuredSpeakerDivertWindow = 0.14;
      this.pInjuredSpeakerDivertRoll = Math.random() < 0.25;
    }
    if (this.pInjuredSpeakerDivertRoll && this.pInjuredSpeakerDivertTextCd <= 0) {
      this.pInjuredSpeakerDivertTextCd = 1.1;
      const tx = sourceKey === 'ally' ? this.allyEx : this.ex;
      const ty = sourceKey === 'ally' ? this.allyEy : this.ey;
      const tr = sourceKey === 'ally' ? this.allyRadius : this.eRadius;
      this.spawnFloatingText(tx, ty - tr - 30, '🔪 ПОМЕХА В ГЛАЗУ!', '#fb7185', true);
    }
    return this.pInjuredSpeakerDivertRoll;
  }

  private isPlayerAbsorbingLasers(): boolean {
    if (this.activeBossSummonTarget || this.activeBossArmDroneTarget) return false;
    return (
      ((this.charId === 'tvman' || this.charId === 'watchman_tvman') && this.pTvmanAbsorbTimer > 0) ||
      ((this.charId === 'injured_tvman' || this.charId === 'injured_titan') && this.pInjuredAbsorbActive) ||
      (this.charId === 'executioner' && this.pExecEnergyBlockActive)
    );
  }

  private getLaserAbsorbPoint(): { x: number; y: number } {
    if (this.charId === 'injured_tvman' || this.charId === 'injured_titan') {
      return getHeroHeadClawWorldPos(
        this.charId,
        this.px,
        this.py,
        this.pRadius * this.pScaleMultiplier,
        this.getPlayerSpriteOpts()
      );
    }
    if (this.charId === 'executioner' && this.pExecEnergyBlockActive) {
      const facingDir = Math.cos(this.pAngle) < -0.05 ? -1 : 1;
      return {
        x: this.px + facingDir * this.pRadius * 0.85,
        y: this.py - this.pRadius * 0.08,
      };
    }
    return this.getPlayerCorePos();
  }

  private healTvmanFromLaser(amount: number) {
    if (!this.running || !this.isPlayerAbsorbingLasers() || amount <= 0) return;
    this.pHp = Math.min(this.pMaxHp, this.pHp + amount);
    this.pTvmanClawAbsorbTimer = 0.35;
    this.sfx.shield();
    const absorbPt = this.getLaserAbsorbPoint();
    this.shockwaves.push({
      x: absorbPt.x,
      y: absorbPt.y,
      radius: 14,
      maxRadius: 72,
      color: '#4ade80',
      life: 0.22,
      maxLife: 0.22,
    });
    this.spawnBurst(absorbPt.x, absorbPt.y, '#4ade80', 8);
    this.spawnFloatingText(
      absorbPt.x + (Math.random() - 0.5) * 28,
      absorbPt.y - 18,
      `+${amount} ХИЛ`,
      '#4ade80'
    );
  }

  private damagePlayer(
    amount: number,
    kbx: number,
    kby: number,
    srcX?: number,
    srcY?: number,
    isLaser = false
  ) {
    if (!this.running) return;
    if (this.activeBossArmDroneTarget && !this.isPvpMode) {
      this.damageGt5ArmDrone(this.activeBossArmDroneTarget, amount, kbx, kby);
      return;
    }
    if (this.activeBossAstroDroneTarget && !this.isPvpMode) {
      this.damageAstroSpeakerDrone(this.activeBossAstroDroneTarget, amount, kbx, kby);
      return;
    }
    if (this.activeBossAstroExecTarget && !this.isPvpMode) {
      this.damageAstroExecAlly(this.activeBossAstroExecTarget, amount, kbx, kby);
      return;
    }
    if (this.activeBossSummonTarget && !this.isPvpMode) {
      this.damageMafiaSummon(this.activeBossSummonTarget, amount, kbx, kby, srcX, srcY);
      return;
    }
    if (this.isCoopMode && this.coopActiveAiTargetId && this.coopActiveAiTargetId !== this.coopMyId) {
      this.onCoopEvent?.({
        kind: 'coop_boss_hit',
        targetId: this.coopActiveAiTargetId,
        amount,
        kbx,
        kby,
        srcX,
        srcY,
        isLaser,
        guaranteed: false,
      });
      return;
    }
    if (this.isCoopMode && this.coopDowned) return;
    if (this.pDashTimer > 0) return;
    if (this.charId === 'executioner' && (this.pExecScytheLaserTimer > 0 || this.pExecScytheLaserWindup > 0)) return;
    if (this.charId === 'injured_titan' && this.pInjuredTitanYouAreMineTimer > 0) return;
    if (this.charId === 'jeffrey' && this.pJeffreyVoidTimer > 0) {
      if (this.pScreenImmunityTextCd <= 0) {
        this.pScreenImmunityTextCd = 0.8;
        this.spawnFloatingText(this.px, this.py - this.pRadius * this.pScaleMultiplier - 18, '🌑 БЕССМЕРТИЕ (VOID)', '#c084fc', true);
      }
      return;
    }

    const scaledAmount = this.isCoopMode ? amount * this.coopBossDamageMult : amount;
    // Upgrade Titan Camera Man takes 35% less damage in Battle Mode;
    // Upgrade Skibidi Scientis takes 35% less damage from lasers.
    let remaining =
      this.charId === 'titan' && this.pTitanBattleMode
        ? scaledAmount * 0.65
        : this.charId === 'upgrade_scientist' && isLaser
          ? scaledAmount * 0.65
          : scaledAmount;

    if (this.pShield > 0) {
      let shieldBlocks = true;
      if (this.charId === 'titan') {
        const hitAngle =
          srcX !== undefined && srcY !== undefined
            ? Math.atan2(srcY - this.py, srcX - this.px)
            : kbx !== 0 || kby !== 0
              ? Math.atan2(-kby, -kbx)
              : Math.atan2(this.ey - this.py, this.ex - this.px);
        const diff = Math.abs(
          Math.atan2(Math.sin(hitAngle - this.pAngle), Math.cos(hitAngle - this.pAngle))
        );
        shieldBlocks = diff <= Math.PI * 0.56;
      }

      if (shieldBlocks) {
        const absorbed = Math.min(this.pShield, remaining);
        this.pShield -= absorbed;
        remaining -= absorbed;
        this.spawnFloatingText(
          this.px,
          this.py - this.pRadius - 18,
          `-${Math.round(absorbed)} ЩИТ`,
          '#38bdf8'
        );
      } else if (this.pBackHitTextCd <= 0 && remaining >= 8) {
        this.pBackHitTextCd = 0.55;
        this.spawnFloatingText(
          this.px,
          this.py - this.pRadius - 26,
          'В СПИНУ!',
          '#fb7185'
        );
      }
    }

    const hpBefore = this.pHp;
    if (remaining > 0) {
      this.pHp = Math.max(0, this.pHp - remaining);
      this.spawnFloatingText(
        this.px + (Math.random() - 0.5) * 28,
        this.py - this.pRadius - 10,
        `-${Math.round(remaining)}`,
        '#f87171',
        remaining >= 100
      );
    }

    this.pvx += kbx;
    this.pvy += kby;
    this.pHitFlash = 0.14;
    this.screenShake = Math.min(16, this.screenShake + (scaledAmount >= 100 ? 12 : 4.5));
    this.sfx.hit();
    this.spawnBurst(this.px, this.py, '#f87171', 10);

    if (this.pHp <= 0) {
      if (this.isCoopMode) {
        this.handleLocalCoopDowned();
      } else {
        this.finishBattle('DEFEAT');
      }
    } else {
      this.handleJeffreyDamageTaken(hpBefore - this.pHp);
    }
  }

  private finishBattle(outcome: 'VICTORY' | 'DEFEAT') {
    if (this.isSandboxMode) {
      if (outcome === 'VICTORY') {
        this.sfx.explosion(0.32);
        this.spawnBurst(this.ex, this.ey, '#fbbf24', 28);
        this.spawnFloatingText(this.ex, this.ey - 56, '💀 ЦЕЛЬ УНИЧТОЖЕНА', '#fbbf24', true);
        this.sandboxEnemyKind = 'none';
        this.infiniteEnemies = [];
        this.eHp = 0;
        this.eMaxHp = 0;
        this.clearEnemyHazards();
      } else {
        this.sfx.stopTvScreen(0.12);
        this.sfx.shield();
        this.spawnBurst(this.px, this.py, '#2dd4bf', 20);
        this.pHp = this.pMaxHp;
        this.pShield = this.pMaxShield;
        this.pHitFlash = 0.18;
        this.projectiles = this.projectiles.filter((p) => p.fromPlayer);
        if (this.enemyId === 'watchman' && (this.eDoomPhase === 'red_lock' || this.eDoomPhase === 'red_doom')) {
          this.resetDoomState(false);
          this.eHp = Math.max(this.eHp, 3000);
        }
        this.spawnFloatingText(this.px, this.py - 64, '🔄 ВОЗРОЖДЕНИЕ (SANDBOX)', '#2dd4bf', true);
      }
      this.emitHud();
      return;
    }

    this.running = false;
    this.pBruteCutsceneActive = false;
    this.sfx.stopTvScreen(0.14);
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }

    if (this.isPvpMode && outcome === 'DEFEAT') {
      this.onPvpEvent?.({ kind: 'defeated' });
    }

    let coopScoreboard: CoopScoreEntry[] | undefined = undefined;
    if (this.isCoopMode) {
      if (this.isCoopHost && !this.coopMatchEnded) {
        this.coopMatchEnded = true;
        coopScoreboard = this.buildCoopScoreboard();
        this.onCoopEvent?.({
          kind: 'coop_match_end',
          outcome,
          scoreboard: coopScoreboard,
          infiniteWave: this.isInfiniteMode ? this.infiniteWave : undefined,
          secretVictory: outcome === 'VICTORY' && this.eDoomSecretFight ? true : undefined,
        });
      } else {
        coopScoreboard = this.coopFinalScoreboard ?? this.buildCoopScoreboard();
      }
    }

    const fromCameraOffline =
      !this.isPvpMode && this.enemyId === 'watchman' && this.eDoomPhase === 'camera_offline';
    if (!fromCameraOffline) {
      this.sfx.explosion(0.36);
    }
    const isSecretVictory = outcome === 'VICTORY' && this.enemyId === 'watchman' && this.eDoomSecretFight;
    if (outcome === 'VICTORY') {
      this.sfx.victory();
      if (!fromCameraOffline) {
        this.spawnBurst(this.ex, this.ey, '#fbbf24', 34);
      }
      if (!this.isSandboxMode && !this.isPvpMode && !this.isInfiniteMode) {
        const bossXp = isSecretVictory ? 1500 : (BOSS_KILL_MASTERY_XP[this.enemyId] ?? 150);
        if (bossXp > 0) {
          this.awardMasteryXp(this.charId, bossXp, this.ex, this.ey - this.eRadius - 44);
        }
      }
    } else {
      this.sfx.defeat();
      this.spawnBurst(this.px, this.py, '#ef4444', 30);
    }

    this.emitHud();
    this.render();
    this.onBattleEnd({
      outcome,
      charId: this.charId,
      enemyId: this.isPvpMode || this.isInfiniteMode ? undefined : this.enemyId,
      pvpOpponentName: this.isPvpMode ? this.pvpOpponentName : undefined,
      pvpOpponentCharId: this.isPvpMode ? this.pvpOpponentCharId : undefined,
      isInfinite: this.isInfiniteMode || undefined,
      infiniteWaveReached: this.isInfiniteMode ? this.infiniteWave : undefined,
      isCoop: this.isCoopMode || undefined,
      coopPlayerCount: this.isCoopMode ? this.coopInitialPlayerCount : undefined,
      coopBossMult: this.isCoopMode ? this.coopBossHpMult : undefined,
      coopScoreboard,
      damageDealt: Math.round(this.damageDealt),
      elapsedSeconds: this.elapsedSeconds,
      remainingHp: Math.round(this.pHp),
      masteryEarned: this.battleMasteryEarned > 0 ? this.battleMasteryEarned : undefined,
      doomSecretVictory: isSecretVictory || undefined,
    });
  }

  private addParticle(p: Particle) {
    if (this.particles.length >= 110) {
      this.particles.shift();
    }
    this.particles.push(p);
  }

  private spawnBurst(x: number, y: number, color: string, count: number) {
    const capped = Math.min(count, 24);
    for (let i = 0; i < capped; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 80 + Math.random() * 260;
      const life = 0.25 + Math.random() * 0.35;
      this.addParticle({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: 3.5 + Math.random() * 5,
        color,
        life,
        maxLife: life,
      });
    }
  }

  private spawnFloatingText(x: number, y: number, text: string, color: string, big = false) {
    this.texts.push({
      x,
      y,
      vy: -56,
      text,
      color,
      life: 0.78,
      maxLife: 0.78,
      big,
    });
  }

  private loop = (now: number) => {
    if (!this.running) return;
    const elapsedMs = now - this.lastTimestamp;
    if (this.maxFps > 0) {
      const minInterval = 1000 / this.maxFps;
      const tolerance = Math.min(1.5, minInterval * 0.12);
      if (elapsedMs < minInterval - tolerance) {
        this.rafId = requestAnimationFrame(this.loop);
        return;
      }
    }
    const dt = Math.min(0.05, Math.max(0, elapsedMs / 1000));
    this.lastTimestamp = now;

    this.update(dt);
    this.render();

    if (this.fpsWindowStart === 0) {
      this.fpsWindowStart = now;
    }
    this.fpsFrameCount++;
    const fpsElapsed = now - this.fpsWindowStart;
    if (fpsElapsed >= 400) {
      this.renderedFps = Math.round((this.fpsFrameCount * 1000) / fpsElapsed);
      this.fpsFrameCount = 0;
      this.fpsWindowStart = now;
    }

    if (this.running) {
      this.rafId = requestAnimationFrame(this.loop);
    }
  };

  private update(dt: number) {
    this.time += dt;
    const doomCutscene = this.isDoomFullCutscene();
    const inCutscene =
      (this.enemyId === 'astroufo' && this.eAstroPhase === 'cutscene') ||
      (this.enemyId === 'infected_speakerman' && this.eInfectedPhase === 'cutscene') ||
      (this.enemyId === 'astroduchess' && this.eDuchessPhase === 'cutscene') ||
      this.pBruteCutsceneActive ||
      doomCutscene;
    if (!inCutscene) {
      this.elapsedSeconds += dt;
    }
    this.eDoomSlamCraterTimer = Math.max(0, this.eDoomSlamCraterTimer - dt);
    for (const sc of this.eDoomScreens) {
      if (sc.hitFlash > 0) sc.hitFlash = Math.max(0, sc.hitFlash - dt);
    }
    this.screenShake = Math.max(0, this.screenShake - dt * 22);
    this.pHitFlash = Math.max(0, this.pHitFlash - dt);
    this.eHitFlash = Math.max(0, this.eHitFlash - dt);
    this.allyHitFlash = Math.max(0, this.allyHitFlash - dt);
    const playerBeamsActive = this.beams.some((b) => b.fromPlayer);
    const enemyBeamsActive = this.beams.some((b) => !b.fromPlayer);
    const swingRate =
      this.charId === 'executioner' && this.pAttackKind === 'scythe_slash'
        ? 2.65
        : this.charId === 'tvman' && this.pAttackKind === 'tv_sword_slam'
          ? 2.25
          : 3.8;
    this.pSwing = Math.max(0, this.pSwing - dt * swingRate);
    this.pCastAnim = Math.max(0, this.pCastAnim - dt * 3.4);
    if (playerBeamsActive) {
      this.pCastAnim = Math.max(this.pCastAnim, 0.55);
      if (this.pSwing <= 0 && this.pAttackKind === 'none') {
        this.pAttackKind = 'lasers';
      }
    } else if ((this.charId === 'tvman' && this.pTvmanScreenTimer > 0) || ((this.charId === 'tvman' || this.charId === 'injured_tvman') && this.pTvmanCoreLaserTimer > 0)) {
      this.pCastAnim = Math.max(this.pCastAnim, 0.55);
    } else if (
      this.charId === 'speakerman' &&
      (this.pSpeakerCoreLaserActive || this.pSpeakerSoundBlastTimer > 0 || this.pSpeakerSpinTimer > 0)
    ) {
      this.pCastAnim = Math.max(this.pCastAnim, 0.55);
    } else if (
      this.charId === 'injured_speakerman' &&
      (this.pInjuredSpeakerCoreActive ||
        this.pInjuredSpeakerSoundBlastTimer > 0 ||
        this.pInjuredSpeakerSpinTimer > 0 ||
        this.pInjuredSpeakerBlasterBurstLeft > 0)
    ) {
      this.pCastAnim = Math.max(this.pCastAnim, 0.58);
    } else if (
      this.charId === 'injured_titan' &&
      (this.pInjuredTitanDualLaserActive || this.pInjuredTitanYouAreMineTimer > 0)
    ) {
      this.pCastAnim = Math.max(this.pCastAnim, 0.6);
      if (this.pInjuredTitanYouAreMineTimer > 0 && this.pInjuredTitanYouAreMineTimer <= 4.0) {
        this.pAttackKind = 'injured_titan_you_are_mine';
      }
    } else if (
      this.charId === 'mafia' &&
      (this.pMafiaAcidSprayActive || this.pMafiaLasersActive || this.pMafiaSpinTimer > 0 || this.pMafiaSpamPairsLeft > 0)
    ) {
      this.pCastAnim = Math.max(this.pCastAnim, 0.58);
      if (this.pMafiaSpinTimer > 0) this.pAttackKind = 'mafia_spin';
    } else if (
      this.charId === 'upgrade_scientist' &&
      (this.pUscReflectActive || this.pUscLaserActive || this.pUscSoundBlastTimer > 0 || this.pUscGrabTimer > 0)
    ) {
      this.pCastAnim = Math.max(this.pCastAnim, 0.58);
      if (this.pUscSoundBlastTimer > 0) this.pAttackKind = 'usc_sound_blast';
      else if (this.pUscGrabTimer > 0) this.pAttackKind = 'usc_teleport_hands';
      else if (this.pUscLaserActive) this.pAttackKind = 'usc_laser';
      else if (this.pUscReflectActive) this.pAttackKind = 'usc_reflect';
    } else if (
      this.charId === 'gt5' &&
      (this.pGt5LaserActive ||
        this.pGt5ShieldRushTimer > 0 ||
        this.pGt5SlamTimer > 0 ||
        this.pGt5MissMeTimer > 0 ||
        this.pGt5HeadBlasterBurstLeft > 0)
    ) {
      this.pCastAnim = Math.max(this.pCastAnim, 0.58);
      if (this.pGt5SlamTimer > 0) this.pAttackKind = 'gt5_slam';
      else if (this.pGt5ShieldRushTimer > 0) this.pAttackKind = 'gt5_shield_bash';
      else if (this.pGt5MissMeTimer > 0) {
        this.pAttackKind = this.pGt5MissMeTimer <= 0.65 ? 'gt5_punch' : 'gt5_battle_lasers';
      } else if (this.pGt5LaserActive) {
        this.pAttackKind = this.pGt5BattleMode || this.pGt5ArmsDetached ? 'gt5_battle_lasers' : 'gt5_lasers';
      } else if (this.pGt5HeadBlasterBurstLeft > 0) this.pAttackKind = 'gt5_head_blasters';
    } else if (
      this.charId === 'jeffrey' &&
      (this.pJeffreyStompTimer > 0 || this.pJeffreyClawLasersTimer > 0 || this.pJeffreyInterfTimer > 0)
    ) {
      this.pCastAnim = Math.max(this.pCastAnim, 0.58);
      if (this.pJeffreyInterfTimer > 0) this.pAttackKind = 'jeffrey_interference';
      else if (this.pJeffreyClawLasersTimer > 0) this.pAttackKind = 'jeffrey_claw_lasers';
      else if (this.pJeffreyStompTimer > 0) this.pAttackKind = 'jeffrey_stomp';
    } else if (
      this.charId === 'astro_speakerman' &&
      (this.pAstroAirShotTimer > 0 ||
        this.pAstroSoundBlastTimer > 0 ||
        this.pAstroCoreBeamTimer > 0 ||
        this.pAstroDropKickTimer > 0 ||
        this.pAstroReflectActive)
    ) {
      this.pCastAnim = Math.max(this.pCastAnim, 0.58);
      if (this.pAstroDropKickTimer > 0) this.pAttackKind = 'astro_drop_kick';
      else if (this.pAstroAirShotTimer > 0) this.pAttackKind = 'astro_air_shot';
      else if (this.pAstroSoundBlastTimer > 0) this.pAttackKind = 'astro_speakers';
      else if (this.pAstroCoreBeamTimer > 0) this.pAttackKind = 'astro_core';
      else if (this.pAstroReflectActive) this.pAttackKind = 'astro_reflect';
    } else if (this.pStompTimer > 0) {
      if (this.pSwing <= 0) this.pAttackKind = 'keyboard';
    } else if (this.pSwing <= 0 && this.pCastAnim <= 0) {
      this.pAttackKind = 'none';
    }
    this.eCastAnim = Math.max(0, this.eCastAnim - dt * 3.2);
    this.allyCastAnim = Math.max(0, this.allyCastAnim - dt * 3.2);
    if (enemyBeamsActive) {
      this.eCastAnim = Math.max(this.eCastAnim, 0.55);
    }
    this.eDetainerPunchAnim = Math.max(0, this.eDetainerPunchAnim - dt * 3.8);
    this.eDetainerPunchCd = Math.max(0, this.eDetainerPunchCd - dt);
    this.eJuggPunchAnim = Math.max(0, this.eJuggPunchAnim - dt * 3.8);
    this.eJuggMegaShotAnim = Math.max(0, this.eJuggMegaShotAnim - dt * 2.4);
    this.allyPunchAnim = Math.max(0, this.allyPunchAnim - dt * 3.8);
    this.allyPunchCd = Math.max(0, this.allyPunchCd - dt);
    this.eAstroPunchAnim = Math.max(0, this.eAstroPunchAnim - dt * 3.8);
    this.eAstroBlasterAnim = Math.max(0, this.eAstroBlasterAnim - dt * 2.8);
    this.eInfectedPunchAnim = Math.max(0, this.eInfectedPunchAnim - dt * 3.8);
    this.eScientistAcidAnim = Math.max(0, this.eScientistAcidAnim - dt * 3.0);
    this.eScientistSpeakerAnim = Math.max(0, this.eScientistSpeakerAnim - dt * 2.4);
    this.eVomitSprayTimer = Math.max(0, this.eVomitSprayTimer - dt);
    this.eTeleportAlpha = Math.min(1, this.eTeleportAlpha + dt * 2.5);

    this.pJeffreyGlitchTimer = Math.max(0, this.pJeffreyGlitchTimer - dt);
    this.pJeffreyVoidTimer = Math.max(0, this.pJeffreyVoidTimer - dt);
    this.pJeffreySubtitlesTimer = Math.max(0, this.pJeffreySubtitlesTimer - dt);
    this.pJeffreyClawExplosionSfx = Math.max(0, this.pJeffreyClawExplosionSfx - dt);
    this.pAstroRedScreenTimer = Math.max(0, this.pAstroRedScreenTimer - dt);
    this.pAstroExecSubtitlesTimer = Math.max(0, this.pAstroExecSubtitlesTimer - dt);
    this.pTitanModeSwitchTimer = Math.max(0, this.pTitanModeSwitchTimer - dt);
    this.pTitanHammerThrownTimer = Math.max(0, this.pTitanHammerThrownTimer - dt);
    this.pBackHitTextCd = Math.max(0, this.pBackHitTextCd - dt);
    this.pExecSoundBlastAnim = Math.max(0, this.pExecSoundBlastAnim - dt * 2.6);
    this.pExecSlowMainTimer = Math.max(0, this.pExecSlowMainTimer - dt);
    this.pExecSlowAllyTimer = Math.max(0, this.pExecSlowAllyTimer - dt);
    this.pInjuredTitanSlowMain = Math.max(0, this.pInjuredTitanSlowMain - dt);
    this.pInjuredTitanSlowAlly = Math.max(0, this.pInjuredTitanSlowAlly - dt);
    this.pInjuredTitanYouAreMineCrackTimer = Math.max(0, this.pInjuredTitanYouAreMineCrackTimer - dt);
    this.pSpeakerSoundBlastEnemySlowMain = Math.max(0, this.pSpeakerSoundBlastEnemySlowMain - dt);
    this.pSpeakerSoundBlastEnemySlowAlly = Math.max(0, this.pSpeakerSoundBlastEnemySlowAlly - dt);
    this.pTvmanClawAbsorbTimer = Math.max(0, this.pTvmanClawAbsorbTimer - dt);
    this.pTvmanAbsorbTimer = Math.max(0, this.pTvmanAbsorbTimer - dt);
    this.pTvmanCoreChargedTimer = Math.max(0, this.pTvmanCoreChargedTimer - dt);
    this.pCoreChargedByTvmanTimer = Math.max(0, this.pCoreChargedByTvmanTimer - dt);
    this.pTvmanSlamCrackTimer = Math.max(0, this.pTvmanSlamCrackTimer - dt);
    this.pTvmanScreenFreezeMainTimer = Math.max(0, this.pTvmanScreenFreezeMainTimer - dt);
    this.pTvmanScreenFreezeAllyTimer = Math.max(0, this.pTvmanScreenFreezeAllyTimer - dt);
    this.pTvmanScreenSlowMainTimer = Math.max(0, this.pTvmanScreenSlowMainTimer - dt);
    this.pTvmanScreenSlowAllyTimer = Math.max(0, this.pTvmanScreenSlowAllyTimer - dt);
    this.pClockTimeStopTimer = Math.max(0, this.pClockTimeStopTimer - dt);
    this.eClockFreezeTimer = Math.max(0, this.eClockFreezeTimer - dt);
    this.allyClockFreezeTimer = Math.max(0, this.allyClockFreezeTimer - dt);
    this.eCharmedTimer = Math.max(0, this.eCharmedTimer - dt);
    this.allyCharmedTimer = Math.max(0, this.allyCharmedTimer - dt);
    this.clockCharmTextCd = Math.max(0, this.clockCharmTextCd - dt);

    if (!inCutscene) {
      if (this.pTvmanFireMainTimer > 0 || this.pTvmanFireAllyTimer > 0) {
        if (this.pTvmanFireMainTimer > 0) {
          this.pTvmanFireMainTimer = Math.max(0, this.pTvmanFireMainTimer - dt);
          if (this.eHp > 0 && Math.random() < 0.35) {
            this.addParticle({
              x: this.ex + (Math.random() - 0.5) * this.eRadius * 1.4,
              y: this.ey + (Math.random() - 0.5) * this.eRadius * 1.2,
              vx: (Math.random() - 0.5) * 35,
              vy: -55 - Math.random() * 45,
              size: 5 + Math.random() * 3,
              color: Math.random() > 0.35 ? '#f97316' : '#fde047',
              life: 0.28,
              maxLife: 0.28,
            });
          }
        }
        if (this.pTvmanFireAllyTimer > 0) {
          this.pTvmanFireAllyTimer = Math.max(0, this.pTvmanFireAllyTimer - dt);
          if (this.allyActive && this.allyHp > 0 && Math.random() < 0.35) {
            this.addParticle({
              x: this.allyEx + (Math.random() - 0.5) * this.allyRadius * 1.4,
              y: this.allyEy + (Math.random() - 0.5) * this.allyRadius * 1.2,
              vx: (Math.random() - 0.5) * 35,
              vy: -55 - Math.random() * 45,
              size: 5 + Math.random() * 3,
              color: Math.random() > 0.35 ? '#f97316' : '#fde047',
              life: 0.28,
              maxLife: 0.28,
            });
          }
        }
        this.pTvmanFireTick -= dt;
        if (this.pTvmanFireTick <= 0) {
          this.pTvmanFireTick = 0.2;
          if (this.pTvmanFireMainTimer > 0 && this.eHp > 0) {
            this.damageTarget('main', 1, 0, 0, '#f97316'); // 5/sec burn
          }
          if (this.pTvmanFireAllyTimer > 0 && this.allyActive && this.allyHp > 0) {
            this.damageTarget('ally', 1, 0, 0, '#f97316');
          }
        }
      }

      this.pScreenImmunityTextCd = Math.max(0, this.pScreenImmunityTextCd - dt);
      if (this.charId === 'titan') {
        for (let i = 0; i < this.titanNormalCooldowns.length; i++) {
          this.titanNormalCooldowns[i] = Math.max(0, this.titanNormalCooldowns[i] - dt);
        }
        for (let i = 0; i < this.titanBattleCooldowns.length; i++) {
          this.titanBattleCooldowns[i] = Math.max(0, this.titanBattleCooldowns[i] - dt);
        }
        this.cooldowns = [...(this.pTitanBattleMode ? this.titanBattleCooldowns : this.titanNormalCooldowns)];
      } else if (this.charId === 'gt5') {
        for (let i = 0; i < this.gt5NormalCooldowns.length; i++) {
          this.gt5NormalCooldowns[i] = Math.max(0, this.gt5NormalCooldowns[i] - dt);
        }
        for (let i = 0; i < this.gt5BattleCooldowns.length; i++) {
          this.gt5BattleCooldowns[i] = Math.max(0, this.gt5BattleCooldowns[i] - dt);
        }
        this.cooldowns = [...(this.pGt5BattleMode ? this.gt5BattleCooldowns : this.gt5NormalCooldowns)];
      } else {
        for (let i = 0; i < this.cooldowns.length; i++) {
          if (Number.isFinite(this.cooldowns[i])) {
            this.cooldowns[i] = Math.max(0, this.cooldowns[i] - dt);
          }
        }
      }
      if (!(this.isCoopMode && this.coopDowned)) {
        this.updatePlayer(dt);
      }
    }

    if (!inCutscene && this.mafiaSummons.length > 0) {
      this.updateMafiaSummons(dt);
    }
    if (!inCutscene && this.pGt5ArmsDetached) {
      this.updateGt5ArmDrones(dt);
    }
    if (!inCutscene && this.pAstroSpeakersDetached) {
      this.updateAstroSpeakerDrones(dt);
    }
    if (!inCutscene && this.astroExecAllies.length > 0) {
      this.updateAstroExecAllies(dt);
    }

    const canAggroGt5Arms =
      !this.isPvpMode &&
      this.pGt5ArmsDetached &&
      this.pGt5MissMeTimer <= 0 &&
      this.gt5ArmDrones.some((d) => d.hp > 0) &&
      !(this.enemyId === 'watchman' && this.eDoomPhase !== 'combat') &&
      !(this.enemyId === 'astroufo' && this.eAstroPhase === 'cutscene') &&
      !(this.enemyId === 'infected_speakerman' && this.eInfectedPhase === 'cutscene') &&
      !(this.enemyId === 'astroduchess' && this.eDuchessPhase === 'cutscene');

    const pickNearestGt5ArmDrone = (): Gt5ArmDrone | null => {
      let best: Gt5ArmDrone | null = null;
      let bestDist = Infinity;
      for (const d of this.gt5ArmDrones) {
        if (d.hp <= 0) continue;
        const dist = Math.hypot(d.x - this.ex, d.y - this.ey);
        if (dist < bestDist) {
          bestDist = dist;
          best = d;
        }
      }
      return best;
    };

    const canAggroAstroDrones =
      !this.isPvpMode &&
      this.pAstroSpeakersDetached &&
      this.astroSpeakerDrones.some((d) => d.hp > 0) &&
      !(this.enemyId === 'watchman' && this.eDoomPhase !== 'combat') &&
      !(this.enemyId === 'astroufo' && this.eAstroPhase === 'cutscene') &&
      !(this.enemyId === 'infected_speakerman' && this.eInfectedPhase === 'cutscene') &&
      !(this.enemyId === 'astroduchess' && this.eDuchessPhase === 'cutscene');

    const pickNearestAstroDrone = (): AstroSpeakerDrone | null => {
      let best: AstroSpeakerDrone | null = null;
      let bestDist = Infinity;
      for (const d of this.astroSpeakerDrones) {
        if (d.hp <= 0) continue;
        const dist = Math.hypot(d.x - this.ex, d.y - this.ey);
        if (dist < bestDist) {
          bestDist = dist;
          best = d;
        }
      }
      return best;
    };

    const canAggroAstroExec =
      !this.isPvpMode &&
      this.astroExecAllies.some((e) => e.hp > 0 && e.phase !== 'leaving') &&
      !(this.enemyId === 'watchman' && this.eDoomPhase !== 'combat') &&
      !(this.enemyId === 'astroufo' && this.eAstroPhase === 'cutscene') &&
      !(this.enemyId === 'infected_speakerman' && this.eInfectedPhase === 'cutscene') &&
      !(this.enemyId === 'astroduchess' && this.eDuchessPhase === 'cutscene');

    const pickNearestAstroExec = (): AstroExecutionerAlly | null => {
      let best: AstroExecutionerAlly | null = null;
      let bestDist = Infinity;
      for (const e of this.astroExecAllies) {
        if (e.hp <= 0 || e.phase === 'leaving') continue;
        const dist = Math.hypot(e.x - this.ex, e.y - this.ey);
        if (dist < bestDist) {
          bestDist = dist;
          best = e;
        }
      }
      return best;
    };

    const canAggroMafiaSummon =
      !this.isPvpMode &&
      this.mafiaSummons.length > 0 &&
      !(this.enemyId === 'watchman' && this.eDoomPhase !== 'combat') &&
      !(this.enemyId === 'astroufo' && this.eAstroPhase === 'cutscene') &&
      !(this.enemyId === 'infected_speakerman' && this.eInfectedPhase === 'cutscene') &&
      !(this.enemyId === 'astroduchess' && this.eDuchessPhase === 'cutscene');

    const pickNearestMafiaSummon = (): MafiaSummon | null => {
      let best: MafiaSummon | null = null;
      let bestDist = Infinity;
      for (const sm of this.mafiaSummons) {
        if (sm.hp <= 0) continue;
        const d = Math.hypot(sm.x - this.ex, sm.y - this.ey);
        if (d < bestDist) {
          bestDist = d;
          best = sm;
        }
      }
      return best;
    };

    const prevEx = this.ex;
    const prevEy = this.ey;
    const prevAllyEx = this.allyEx;
    const prevAllyEy = this.allyEy;

    if (this.pBruteCutsceneActive) {
      this.updateBruteCutscene(dt);
    } else if (this.isInfiniteMode || this.isSandboxInfiniteActive()) {
      if (this.isCoopMode && !this.isCoopHost) {
        const eLerp = 1 - Math.pow(0.00008, dt);
        for (const b of this.infiniteBuildings) {
          b.hitFlash = Math.max(0, b.hitFlash - dt);
        }
        for (const en of this.infiniteEnemies) {
          en.x += (en.targetX - en.x) * eLerp;
          en.y += (en.targetY - en.y) * eLerp;
          const aDiff = Math.atan2(Math.sin(en.targetAngle - en.angle), Math.cos(en.targetAngle - en.angle));
          en.angle += aDiff * eLerp;
          en.hitFlash = Math.max(0, en.hitFlash - dt);
          en.attackSwing = Math.max(0, en.attackSwing - dt * 3.8);
          en.castAnim = Math.max(0, en.castAnim - dt * 3.2);
          en.walkPhase += dt * (en.isMoving ? 10 : 0);
        }
      } else {
        this.updateInfiniteMode(dt);
        if (this.isCoopMode && this.isCoopHost) {
          this.broadcastNewCoopEnemyHazards();
        }
      }
    } else if (this.isCoopMode && !this.isCoopHost) {
      // Guest smoothly interpolates authoritative boss & ally from host
      const bLerp = 1 - Math.pow(0.00008, dt);
      this.ex += (this.coopBossTargetX - this.ex) * bLerp;
      this.ey += (this.coopBossTargetY - this.ey) * bLerp;
      const bDiff = Math.atan2(
        Math.sin(this.coopBossTargetAngle - this.eAngle),
        Math.cos(this.coopBossTargetAngle - this.eAngle)
      );
      this.eAngle += bDiff * bLerp;
      if (this.allyActive) {
        this.allyEx += (this.coopAllyTargetX - this.allyEx) * bLerp;
        this.allyEy += (this.coopAllyTargetY - this.allyEy) * bLerp;
        const aDiff = Math.atan2(
          Math.sin(this.coopAllyTargetAngle - this.allyAngle),
          Math.cos(this.coopAllyTargetAngle - this.allyAngle)
        );
        this.allyAngle += aDiff * bLerp;
      }
      this.eHitFlash = Math.max(0, this.eHitFlash - dt);
      this.allyHitFlash = Math.max(0, this.allyHitFlash - dt);
      for (const sc of this.eDoomScreens) {
        sc.hitFlash = Math.max(0, sc.hitFlash - dt);
      }
      // Watch Man Of Doom red screen affects every alive player independently
      if (
        this.enemyId === 'watchman' &&
        !this.coopDowned &&
        (this.eDoomPhase === 'red_lock' || this.eDoomPhase === 'red_doom')
      ) {
        this.coopGuestDoomRedTick -= dt;
        if (this.coopGuestDoomRedTick <= 0) {
          this.coopGuestDoomRedTick = 0.1;
          this.applyDoomRedScreenDamage(2);
        }
      } else {
        this.coopGuestDoomRedTick = 0.1;
      }
    } else if (this.isCoopMode && this.isCoopHost) {
      this.coopAiRetargetTimer = Math.max(0, this.coopAiRetargetTimer - dt);
      const armTarget = canAggroGt5Arms ? pickNearestGt5ArmDrone() : null;
      const astroDroneTarget = !armTarget && canAggroAstroDrones ? pickNearestAstroDrone() : null;
      const astroExecTarget = !armTarget && !astroDroneTarget && canAggroAstroExec ? pickNearestAstroExec() : null;
      const summonTarget = !armTarget && !astroDroneTarget && !astroExecTarget && canAggroMafiaSummon ? pickNearestMafiaSummon() : null;
      if (armTarget) {
        const savedPx = this.px;
        const savedPy = this.py;
        const savedPRadius = this.pRadius;
        const savedPScale = this.pScaleMultiplier;
        const savedPDash = this.pDashTimer;
        this.px = armTarget.x;
        this.py = armTarget.y;
        this.pRadius = armTarget.radius;
        this.pScaleMultiplier = 1;
        this.pDashTimer = 0;
        this.activeBossArmDroneTarget = armTarget;
        try {
          this.updateBoss(dt);
        } finally {
          this.px = savedPx;
          this.py = savedPy;
          this.pRadius = savedPRadius;
          this.pScaleMultiplier = savedPScale;
          this.pDashTimer = savedPDash;
          this.activeBossArmDroneTarget = null;
        }
      } else if (astroDroneTarget) {
        const savedPx = this.px;
        const savedPy = this.py;
        const savedPRadius = this.pRadius;
        const savedPScale = this.pScaleMultiplier;
        const savedPDash = this.pDashTimer;
        this.px = astroDroneTarget.x;
        this.py = astroDroneTarget.y;
        this.pRadius = astroDroneTarget.radius;
        this.pScaleMultiplier = 1;
        this.pDashTimer = 0;
        this.activeBossAstroDroneTarget = astroDroneTarget;
        try {
          this.updateBoss(dt);
        } finally {
          this.px = savedPx;
          this.py = savedPy;
          this.pRadius = savedPRadius;
          this.pScaleMultiplier = savedPScale;
          this.pDashTimer = savedPDash;
          this.activeBossAstroDroneTarget = null;
        }
      } else if (astroExecTarget) {
        const savedPx = this.px;
        const savedPy = this.py;
        const savedPRadius = this.pRadius;
        const savedPScale = this.pScaleMultiplier;
        const savedPDash = this.pDashTimer;
        this.px = astroExecTarget.x;
        this.py = astroExecTarget.y;
        this.pRadius = astroExecTarget.radius;
        this.pScaleMultiplier = 1;
        this.pDashTimer = 0;
        this.activeBossAstroExecTarget = astroExecTarget;
        try {
          this.updateBoss(dt);
        } finally {
          this.px = savedPx;
          this.py = savedPy;
          this.pRadius = savedPRadius;
          this.pScaleMultiplier = savedPScale;
          this.pDashTimer = savedPDash;
          this.activeBossAstroExecTarget = null;
        }
      } else if (summonTarget) {
        const savedPx = this.px;
        const savedPy = this.py;
        const savedPRadius = this.pRadius;
        const savedPScale = this.pScaleMultiplier;
        const savedPDash = this.pDashTimer;
        this.px = summonTarget.x;
        this.py = summonTarget.y;
        this.pRadius = summonTarget.radius;
        this.pScaleMultiplier = 1;
        this.pDashTimer = 0;
        this.activeBossSummonTarget = summonTarget;
        try {
          this.updateBoss(dt);
        } finally {
          this.px = savedPx;
          this.py = savedPy;
          this.pRadius = savedPRadius;
          this.pScaleMultiplier = savedPScale;
          this.pDashTimer = savedPDash;
          this.activeBossSummonTarget = null;
        }
      } else {
        const target = this.pickCoopBossTarget();
        if (!target) {
          // All alive players are invisible or downed
          if (
            this.eDetainerCutsceneTimer > 0 ||
            (this.enemyId === 'infected_speakerman' && this.eInfectedPhase === 'cutscene') ||
            (this.enemyId === 'astroduchess' && this.eDuchessPhase === 'cutscene')
          ) {
            this.updateBoss(dt);
          } else {
            this.eGeneralStunTimer = Math.max(0, this.eGeneralStunTimer - dt);
            this.allyGeneralStunTimer = Math.max(0, this.allyGeneralStunTimer - dt);
          }
        } else if (target.id !== this.coopMyId) {
          const savedPx = this.px;
          const savedPy = this.py;
          const savedPRadius = this.pRadius;
          const savedPScale = this.pScaleMultiplier;
          const savedPDash = this.pDashTimer;
          this.px = target.x;
          this.py = target.y;
          this.pRadius = target.radius;
          this.pScaleMultiplier = target.scale;
          this.pDashTimer = target.isDashing ? 0.1 : 0;
          this.coopActiveAiTargetId = target.id;
          try {
            this.updateBoss(dt);
          } finally {
            this.px = savedPx;
            this.py = savedPy;
            this.pRadius = savedPRadius;
            this.pScaleMultiplier = savedPScale;
            this.pDashTimer = savedPDash;
            this.coopActiveAiTargetId = null;
          }
          // Host still takes Watchman red screen tick if alive while boss focused a teammate
          if (
            this.enemyId === 'watchman' &&
            !this.coopDowned &&
            (this.eDoomPhase === 'red_lock' || this.eDoomPhase === 'red_doom')
          ) {
            this.coopGuestDoomRedTick -= dt;
            if (this.coopGuestDoomRedTick <= 0) {
              this.coopGuestDoomRedTick = 0.1;
              this.applyDoomRedScreenDamage(2);
            }
          } else {
            this.coopGuestDoomRedTick = 0.1;
          }
        } else {
          this.coopActiveAiTargetId = this.coopMyId;
          try {
            this.updateBoss(dt);
          } finally {
            this.coopActiveAiTargetId = null;
          }
        }
      }
      this.broadcastNewCoopEnemyHazards();
    } else {
      const armTarget = canAggroGt5Arms ? pickNearestGt5ArmDrone() : null;
      const astroDroneTarget = !armTarget && canAggroAstroDrones ? pickNearestAstroDrone() : null;
      const astroExecTarget = !armTarget && !astroDroneTarget && canAggroAstroExec ? pickNearestAstroExec() : null;
      const summonTarget = !armTarget && !astroDroneTarget && !astroExecTarget && canAggroMafiaSummon ? pickNearestMafiaSummon() : null;
      if (armTarget) {
        const savedPx = this.px;
        const savedPy = this.py;
        const savedPRadius = this.pRadius;
        const savedPScale = this.pScaleMultiplier;
        const savedPDash = this.pDashTimer;
        this.px = armTarget.x;
        this.py = armTarget.y;
        this.pRadius = armTarget.radius;
        this.pScaleMultiplier = 1;
        this.pDashTimer = 0;
        this.activeBossArmDroneTarget = armTarget;
        try {
          this.updateBoss(dt);
        } finally {
          this.px = savedPx;
          this.py = savedPy;
          this.pRadius = savedPRadius;
          this.pScaleMultiplier = savedPScale;
          this.pDashTimer = savedPDash;
          this.activeBossArmDroneTarget = null;
        }
      } else if (astroDroneTarget) {
        const savedPx = this.px;
        const savedPy = this.py;
        const savedPRadius = this.pRadius;
        const savedPScale = this.pScaleMultiplier;
        const savedPDash = this.pDashTimer;
        this.px = astroDroneTarget.x;
        this.py = astroDroneTarget.y;
        this.pRadius = astroDroneTarget.radius;
        this.pScaleMultiplier = 1;
        this.pDashTimer = 0;
        this.activeBossAstroDroneTarget = astroDroneTarget;
        try {
          this.updateBoss(dt);
        } finally {
          this.px = savedPx;
          this.py = savedPy;
          this.pRadius = savedPRadius;
          this.pScaleMultiplier = savedPScale;
          this.pDashTimer = savedPDash;
          this.activeBossAstroDroneTarget = null;
        }
      } else if (astroExecTarget) {
        const savedPx = this.px;
        const savedPy = this.py;
        const savedPRadius = this.pRadius;
        const savedPScale = this.pScaleMultiplier;
        const savedPDash = this.pDashTimer;
        this.px = astroExecTarget.x;
        this.py = astroExecTarget.y;
        this.pRadius = astroExecTarget.radius;
        this.pScaleMultiplier = 1;
        this.pDashTimer = 0;
        this.activeBossAstroExecTarget = astroExecTarget;
        try {
          this.updateBoss(dt);
        } finally {
          this.px = savedPx;
          this.py = savedPy;
          this.pRadius = savedPRadius;
          this.pScaleMultiplier = savedPScale;
          this.pDashTimer = savedPDash;
          this.activeBossAstroExecTarget = null;
        }
      } else if (summonTarget) {
        const savedPx = this.px;
        const savedPy = this.py;
        const savedPRadius = this.pRadius;
        const savedPScale = this.pScaleMultiplier;
        const savedPDash = this.pDashTimer;
        this.px = summonTarget.x;
        this.py = summonTarget.y;
        this.pRadius = summonTarget.radius;
        this.pScaleMultiplier = 1;
        this.pDashTimer = 0;
        this.activeBossSummonTarget = summonTarget;
        try {
          this.updateBoss(dt);
        } finally {
          this.px = savedPx;
          this.py = savedPy;
          this.pRadius = savedPRadius;
          this.pScaleMultiplier = savedPScale;
          this.pDashTimer = savedPDash;
          this.activeBossSummonTarget = null;
        }
      } else {
        this.updateBoss(dt);
      }
    }
    const bossMoved = Math.hypot(this.ex - prevEx, this.ey - prevEy);
    this.eActuallyMoving = dt > 0 && bossMoved > Math.max(0.5, 22 * dt);
    if (this.eActuallyMoving) {
      const spd = bossMoved / Math.max(0.001, dt);
      this.eWalkPhase += dt * Math.min(18, Math.max(6, spd * 0.045));
    }
    const allyMoved = Math.hypot(this.allyEx - prevAllyEx, this.allyEy - prevAllyEy);
    this.allyActuallyMoving = dt > 0 && allyMoved > Math.max(0.5, 22 * dt);
    if (this.allyActuallyMoving) {
      const allySpd = allyMoved / Math.max(0.001, dt);
      this.allyWalkPhase += dt * Math.min(18, Math.max(6, allySpd * 0.045));
    }
    this.updateEffects(dt);
    if (this.isCoopMode && this.isCoopHost) {
      this.broadcastNewCoopEnemyHazards();
    }

    if (this.isCoopMode) {
      const peerLerp = 1 - Math.pow(0.00008, dt);
      for (const peer of this.coopPeers.values()) {
        peer.x += (peer.targetX - peer.x) * peerLerp;
        peer.y += (peer.targetY - peer.y) * peerLerp;
        const pDiff = Math.atan2(
          Math.sin(peer.targetAngle - peer.angle),
          Math.cos(peer.targetAngle - peer.angle)
        );
        peer.angle += pDiff * peerLerp;
        peer.hitFlash = Math.max(0, peer.hitFlash - dt);
      }

      this.coopPlayerSyncTimer += dt;
      if (this.coopPlayerSyncTimer >= 0.05 && this.coopPeers.size > 0) {
        this.coopPlayerSyncTimer = 0;
        const myOpts = this.getPlayerSpriteOpts();
        this.onCoopPlayerSync?.({
          x: Math.round(this.px),
          y: Math.round(this.py),
          angle: Number(this.pAngle.toFixed(3)),
          hp: Math.round(this.pHp),
          maxHp: this.pMaxHp,
          shield: Math.round(this.pShield),
          maxShield: this.pMaxShield,
          alive: !this.coopDowned && this.pHp > 0,
          damageDealt: Math.round(this.damageDealt),
          swing: Number(this.pSwing.toFixed(2)),
          attackKind: this.pAttackKind,
          castAnim: Number(this.pCastAnim.toFixed(2)),
          walkPhase: Number(this.pWalkPhase.toFixed(2)),
          isMoving: myOpts.isMoving,
          isDashing: myOpts.isDashing,
          isFlaming: myOpts.isFlaming,
          soundScreenActive: myOpts.soundScreenActive,
          rtxActive: myOpts.rtxActive,
          scaleMultiplier: myOpts.scaleMultiplier,
          stompProgress: myOpts.stompProgress,
          coreLaserActive: myOpts.coreLaserActive,
          titanBattleMode: myOpts.titanBattleMode,
          titanRushActive: myOpts.titanRushActive,
          titanHammerSpin: myOpts.titanHammerSpin,
          titanHammerThrown: myOpts.titanHammerThrown,
          execScytheThrown: myOpts.execScytheThrown,
          execScytheBroken: myOpts.execScytheBroken,
          execAstroSpeedActive: myOpts.execAstroSpeedActive,
          execEnergyBlockActive: myOpts.execEnergyBlockActive,
          tvmanScreenMode: myOpts.tvmanScreenMode,
          tvmanSwordLost: myOpts.tvmanSwordLost,
          tvmanScreenActive: myOpts.tvmanScreenActive,
          tvmanCoreLaserActive: myOpts.tvmanCoreLaserActive,
          tvmanSpinActive: myOpts.tvmanSpinActive,
          tvmanClawAbsorb: myOpts.tvmanClawAbsorb,
          speakerCoreLaserActive: myOpts.speakerCoreLaserActive,
          speakerJetpackActive: myOpts.speakerJetpackActive,
          speakerSpinActive: myOpts.speakerSpinActive,
          speakerSoundBlastProgress: myOpts.speakerSoundBlastProgress,
          speakerKnifeMissing: myOpts.speakerKnifeMissing,
          injuredAbsorbActive: myOpts.injuredAbsorbActive,
          injuredHeldOrb: myOpts.injuredHeldOrb,
          mafiaAcidSprayActive: myOpts.mafiaAcidSprayActive,
          mafiaLasersActive: myOpts.mafiaLasersActive,
          mafiaSpinActive: myOpts.mafiaSpinActive,
          uscReflectActive: myOpts.upgradeScientistReflectActive,
          uscLaserActive: myOpts.upgradeScientistLaserActive,
          uscGrabActive: myOpts.upgradeScientistGrabActive,
          gt5BattleMode: myOpts.gt5BattleMode,
          gt5Invisible: myOpts.gt5Invisible,
          gt5HideLeftArm: myOpts.gt5HideLeftArm,
          gt5HideRightArm: myOpts.gt5HideRightArm,
          gt5LaserActive: myOpts.gt5LaserActive,
          gt5ShieldRushActive: myOpts.gt5ShieldRushActive,
          gt5SlamPhase: myOpts.gt5SlamPhase,
          drillBurrowed: myOpts.drillBurrowed,
          wmTvSlamProgress: myOpts.wmTvSlamProgress,
          wmTvBlasterAnim: myOpts.wmTvBlasterAnim,
          wmTvCoreBeamActive: myOpts.wmTvCoreBeamActive,
          wmTvRedScreenActive: myOpts.wmTvRedScreenActive,
          wmTvClawsOut: myOpts.wmTvClawsOut,
        });
      }

      if (this.isCoopHost && this.coopPeers.size > 0) {
        this.coopBossSyncTimer += dt;
        if (this.coopBossSyncTimer >= 0.05) {
          this.coopBossSyncTimer = 0;
          if (this.isInfiniteMode) {
            this.onCoopBossSync?.({
              isInfinite: true,
              infWave: this.infiniteWave,
              infBuildings: this.infiniteBuildings.map((b) => ({
                id: b.id,
                kind: b.kind,
                x: b.x,
                y: b.y,
                width: b.width,
                height: b.height,
                hp: Math.round(b.hp),
                maxHp: b.maxHp,
                alive: b.alive,
                hitFlash: Number(b.hitFlash.toFixed(2)),
              })),
              infEnemies: this.infiniteEnemies.map((e) => ({
                id: e.id,
                type: e.type,
                name: e.name,
                x: Math.round(e.x),
                y: Math.round(e.y),
                angle: Number(e.angle.toFixed(2)),
                hp: Math.round(e.hp),
                maxHp: e.maxHp,
                radius: e.radius,
                speed: e.speed,
                accentHex: e.accentHex,
                coinReward: e.coinReward,
                phase: e.phase,
                walkPhase: Number(e.walkPhase.toFixed(2)),
                isMoving: e.isMoving,
                hitFlash: Number(e.hitFlash.toFixed(2)),
                attackSwing: Number(e.attackSwing.toFixed(2)),
                castAnim: Number(e.castAnim.toFixed(2)),
                laserTimer: Number(e.laserTimer.toFixed(2)),
                laserWindup: Number(e.laserWindup.toFixed(2)),
                screamTimer: Number(e.screamTimer.toFixed(2)),
                ramTimer: Number(e.ramTimer.toFixed(2)),
                ramWindup: Number(e.ramWindup.toFixed(2)),
              })),
            });
          } else {
            this.onCoopBossSync?.({
              ex: Math.round(this.ex),
              ey: Math.round(this.ey),
              eAngle: Number(this.eAngle.toFixed(3)),
              eHp: Math.round(this.eHp),
              eMaxHp: this.eMaxHp,
              eShieldHp: Math.round(this.eShieldHp),
              eHitFlash: Number(this.eHitFlash.toFixed(2)),
              eCastAnim: Number(this.eCastAnim.toFixed(2)),
              eTeleportAlpha: Number(this.eTeleportAlpha.toFixed(2)),
              eDashTimer: Number(this.eDashTimer.toFixed(2)),
              eChargeWindup: Number(this.eChargeWindup.toFixed(2)),
              eVomitSprayTimer: Number(this.eVomitSprayTimer.toFixed(2)),
              eDetainerPunchAnim: Number(this.eDetainerPunchAnim.toFixed(2)),
              eDetainerLaserTimer: Number(this.eDetainerLaserTimer.toFixed(2)),
              eDetainerLaserAngle: Number(this.eDetainerLaserAngle.toFixed(3)),
              eDetainerArmless: this.eDetainerArmless,
              eDetainerCutsceneTimer: Number(this.eDetainerCutsceneTimer.toFixed(2)),
              eDetainerRedEyeLaserTimer: Number(this.eDetainerRedEyeLaserTimer.toFixed(2)),
              eDetainerRedEyeLaserAngle: Number(this.eDetainerRedEyeLaserAngle.toFixed(3)),
              eJuggLaserTimer: Number(this.eJuggLaserTimer.toFixed(2)),
              eJuggEyeLaserAngle: Number(this.eJuggEyeLaserAngle.toFixed(3)),
              eJuggSpinTimer: Number(this.eJuggSpinTimer.toFixed(2)),
              eJuggPunchAnim: Number(this.eJuggPunchAnim.toFixed(2)),
              eJuggMegaShotAnim: Number(this.eJuggMegaShotAnim.toFixed(2)),
              eJuggRamTimer: Number(this.eJuggRamTimer.toFixed(2)),
              eJuggMegaDashActive: this.eJuggMegaDashActive,
              eJuggStunTimer: Number(this.eJuggStunTimer.toFixed(2)),
              eCharmedTimer: Number(this.eCharmedTimer.toFixed(2)),
              eClockFreezeTimer: Number(this.eClockFreezeTimer.toFixed(2)),
              eAstroPhase: this.eAstroPhase,
              eAstroCutsceneTimer: Number(this.eAstroCutsceneTimer.toFixed(2)),
              eAstroFallProgress: Number(this.eAstroFallProgress.toFixed(2)),
              eAstroPunchAnim: Number(this.eAstroPunchAnim.toFixed(2)),
              eAstroBlasterAnim: Number(this.eAstroBlasterAnim.toFixed(2)),
              eAstroLaserTimer: Number(this.eAstroLaserTimer.toFixed(2)),
              eAstroComboDashTimer: Number(this.eAstroComboDashTimer.toFixed(2)),
              eAstroComboWindup: Number(this.eAstroComboWindup.toFixed(2)),
              eAstroRedLaserWindup: Number(this.eAstroRedLaserWindup.toFixed(2)),
              eInfectedPhase: this.eInfectedPhase,
              eInfectedCutsceneTimer: Number(this.eInfectedCutsceneTimer.toFixed(2)),
              eInfectedPunchAnim: Number(this.eInfectedPunchAnim.toFixed(2)),
              eInfectedLaserTimer: Number(this.eInfectedLaserTimer.toFixed(2)),
              eInfectedLaserWindup: Number(this.eInfectedLaserWindup.toFixed(2)),
              eInfectedScreamTimer: Number(this.eInfectedScreamTimer.toFixed(2)),
              eInfectedRamTimer: Number(this.eInfectedRamTimer.toFixed(2)),
              eInfectedRamWindup: Number(this.eInfectedRamWindup.toFixed(2)),
              eDuchessPhase: this.eDuchessPhase,
              eDuchessCutsceneTimer: Number(this.eDuchessCutsceneTimer.toFixed(2)),
              eDuchessCutsceneLaserTimer: Number(this.eDuchessCutsceneLaserTimer.toFixed(2)),
              eDuchessFallProgress: Number(this.eDuchessFallProgress.toFixed(2)),
              eDuchessPunchAnim: Number(this.eDuchessPunchAnim.toFixed(2)),
              eDuchessLaserTimer: Number(this.eDuchessLaserTimer.toFixed(2)),
              eDuchessLaserAngle: Number(this.eDuchessLaserAngle.toFixed(3)),
              eDuchessRingState: this.eDuchessRingState,
              eDuchessRingTimer: Number(this.eDuchessRingTimer.toFixed(2)),
              eDuchessRingSpin: Number(this.eDuchessRingSpin.toFixed(2)),
              eDuchessRingAngle: Number(this.eDuchessRingAngle.toFixed(3)),
              eDuchessRingLaserBurstTimer: Number(this.eDuchessRingLaserBurstTimer.toFixed(2)),
              eDuchessDashTimer: Number(this.eDuchessDashTimer.toFixed(2)),
              allyActive: this.allyActive,
              allyEnemyId: this.allyEnemyId,
              allyEx: Math.round(this.allyEx),
              allyEy: Math.round(this.allyEy),
              allyAngle: Number(this.allyAngle.toFixed(3)),
              allyHp: Math.round(this.allyHp),
              allyMaxHp: this.allyMaxHp,
              allyHitFlash: Number(this.allyHitFlash.toFixed(2)),
              allyLaserTimer: Number(this.allyLaserTimer.toFixed(2)),
              allyLaserAngle: Number(this.allyLaserAngle.toFixed(3)),
              allyDuchessLaserTimer: Number(this.allyDuchessLaserTimer.toFixed(2)),
              allyDuchessLaserAngle: Number(this.allyDuchessLaserAngle.toFixed(3)),
              allyDuchessRingState: this.allyDuchessRingState,
              allyDuchessRingTimer: Number(this.allyDuchessRingTimer.toFixed(2)),
              allyDuchessRingSpin: Number(this.allyDuchessRingSpin.toFixed(2)),
              allyDuchessRingLaserBurstTimer: Number(this.allyDuchessRingLaserBurstTimer.toFixed(2)),
              ...(this.enemyId === 'watchman'
                ? {
                    doom: {
                      phase: this.eDoomPhase,
                      phaseTimer: Number(this.eDoomPhaseTimer.toFixed(2)),
                      introSmoke: Number(this.eDoomIntroSmoke.toFixed(2)),
                      introOrb: this.eDoomIntroOrb.active
                        ? {
                            active: true,
                            x: Math.round(this.eDoomIntroOrb.x),
                            y: Math.round(this.eDoomIntroOrb.y),
                            vx: Math.round(this.eDoomIntroOrb.vx),
                            vy: Math.round(this.eDoomIntroOrb.vy),
                            dist: Math.round(this.eDoomIntroOrb.dist),
                            maxDist: Math.round(this.eDoomIntroOrb.maxDist),
                          }
                        : null,
                      slashAnim: Number(this.eDoomSlashAnim.toFixed(2)),
                      slamTimer: Number(this.eDoomSlamTimer.toFixed(2)),
                      slamX: Math.round(this.eDoomSlamX),
                      slamY: Math.round(this.eDoomSlamY),
                      slamRadius: this.eDoomSlamRadius,
                      blasterAnim: Number(this.eDoomBlasterAnim.toFixed(2)),
                      coreAnim: Number(this.eDoomCoreAnim.toFixed(2)),
                      swordGlow: Number(this.eDoomSwordGlow.toFixed(2)),
                      swordState: this.eDoomSwordState,
                      swordX: Math.round(this.eDoomSwordX),
                      swordY: Math.round(this.eDoomSwordY),
                      swordAngle: Number(this.eDoomSwordAngle.toFixed(3)),
                      cyanOriginX: Math.round(this.eDoomCyanOriginX),
                      cyanOriginY: Math.round(this.eDoomCyanOriginY),
                      outroUfoX: Math.round(this.eDoomOutroUfoX),
                      outroUfoY: Math.round(this.eDoomOutroUfoY),
                      outroUfoAngle: Number(this.eDoomOutroUfoAngle.toFixed(3)),
                      outroDetX: Math.round(this.eDoomOutroDetX),
                      outroDetY: Math.round(this.eDoomOutroDetY),
                      outroDetAngle: Number(this.eDoomOutroDetAngle.toFixed(3)),
                      outroLaserActive: this.eDoomOutroLaserActive,
                      slamCraterTimer: Number(this.eDoomSlamCraterTimer.toFixed(2)),
                      slamCraterX: Math.round(this.eDoomSlamCraterX),
                      slamCraterY: Math.round(this.eDoomSlamCraterY),
                      finaleTriggered: this.eDoomFinaleTriggered,
                      secretFight: this.eDoomSecretFight,
                      voidMap: this.eDoomVoidMap,
                      sMafiaX: Math.round(this.eDoomSecretMafiaX),
                      sMafiaY: Math.round(this.eDoomSecretMafiaY),
                      sMafiaAngle: Number(this.eDoomSecretMafiaAngle.toFixed(3)),
                      sMafiaSwing: Number(this.eDoomSecretMafiaSwing.toFixed(2)),
                      sMafiaAlpha: Number(this.eDoomSecretMafiaAlpha.toFixed(2)),
                      sDuchessX: Math.round(this.eDoomSecretDuchessX),
                      sDuchessY: Math.round(this.eDoomSecretDuchessY),
                      sDuchessAngle: Number(this.eDoomSecretDuchessAngle.toFixed(3)),
                      sDuchessAlpha: Number(this.eDoomSecretDuchessAlpha.toFixed(2)),
                      sDuchessLaser: Number(this.eDoomSecretDuchessLaserTimer.toFixed(2)),
                      sCyanActive: this.eDoomSecretCyanActive,
                      sCyanBroken: this.eDoomSecretCyanBroken,
                      sSmokeAlpha: Number(this.eDoomSecretSmokeAlpha.toFixed(2)),
                      sGodX: Math.round(this.eDoomSecretGodX),
                      sGodY: Math.round(this.eDoomSecretGodY),
                      sGodAngle: Number(this.eDoomSecretGodAngle.toFixed(3)),
                      sGodSwing: Number(this.eDoomSecretGodSwing.toFixed(2)),
                      sGodAlpha: Number(this.eDoomSecretGodAlpha.toFixed(2)),
                      screens: this.eDoomScreens.map((sc) => ({
                        x: Math.round(sc.x),
                        y: Math.round(sc.y),
                        hp: Math.round(sc.hp),
                        maxHp: sc.maxHp,
                        alive: sc.alive,
                        hitFlash: Number(sc.hitFlash.toFixed(2)),
                      })),
                    },
                  }
                : {}),
            });
          }
        }
      }
    }

    if (this.isPvpMode) {
      const oppLerp = 1 - Math.pow(0.00008, dt);
      this.ex += (this.oppTargetX - this.ex) * oppLerp;
      this.ey += (this.oppTargetY - this.ey) * oppLerp;
      const angDiff = Math.atan2(
        Math.sin(this.oppTargetAngle - this.eAngle),
        Math.cos(this.oppTargetAngle - this.eAngle)
      );
      this.eAngle += angDiff * oppLerp;

      this.pvpSyncTimer += dt;
      if (this.pvpSyncTimer >= 0.04) {
        this.pvpSyncTimer = 0;
        const myOpts = this.getPlayerSpriteOpts();
        this.onPvpSyncState?.({
          x: Math.round(this.px),
          y: Math.round(this.py),
          angle: Number(this.pAngle.toFixed(3)),
          hp: Math.round(this.pHp),
          maxHp: this.pMaxHp,
          shield: Math.round(this.pShield),
          maxShield: this.pMaxShield,
          swing: Number(this.pSwing.toFixed(2)),
          attackKind: this.pAttackKind,
          castAnim: Number(this.pCastAnim.toFixed(2)),
          walkPhase: Number(this.pWalkPhase.toFixed(2)),
          isMoving: myOpts.isMoving,
          isDashing: myOpts.isDashing,
          isFlaming: myOpts.isFlaming,
          soundScreenActive: myOpts.soundScreenActive,
          rtxActive: myOpts.rtxActive,
          scaleMultiplier: myOpts.scaleMultiplier,
          stompProgress: myOpts.stompProgress,
          coreLaserActive: myOpts.coreLaserActive,
          titanBattleMode: myOpts.titanBattleMode,
          titanRushActive: myOpts.titanRushActive,
          titanHammerSpin: myOpts.titanHammerSpin,
          titanHammerThrown: myOpts.titanHammerThrown,
          execScytheThrown: myOpts.execScytheThrown,
          execScytheBroken: myOpts.execScytheBroken,
          execAstroSpeedActive: myOpts.execAstroSpeedActive,
          execEnergyBlockActive: myOpts.execEnergyBlockActive,
          tvmanScreenMode: myOpts.tvmanScreenMode,
          tvmanSwordLost: myOpts.tvmanSwordLost,
          tvmanScreenActive: myOpts.tvmanScreenActive,
          tvmanCoreLaserActive: myOpts.tvmanCoreLaserActive,
          tvmanSpinActive: myOpts.tvmanSpinActive,
          tvmanClawAbsorb: myOpts.tvmanClawAbsorb,
          speakerCoreLaserActive: myOpts.speakerCoreLaserActive,
          speakerJetpackActive: myOpts.speakerJetpackActive,
          speakerSpinActive: myOpts.speakerSpinActive,
          speakerSoundBlastProgress: myOpts.speakerSoundBlastProgress,
          speakerKnifeMissing: myOpts.speakerKnifeMissing,
          injuredAbsorbActive: myOpts.injuredAbsorbActive,
          injuredHeldOrb: myOpts.injuredHeldOrb,
          mafiaAcidSprayActive: myOpts.mafiaAcidSprayActive,
          mafiaLasersActive: myOpts.mafiaLasersActive,
          mafiaSpinActive: myOpts.mafiaSpinActive,
          uscReflectActive: myOpts.upgradeScientistReflectActive,
          uscLaserActive: myOpts.upgradeScientistLaserActive,
          uscGrabActive: myOpts.upgradeScientistGrabActive,
          gt5BattleMode: myOpts.gt5BattleMode,
          gt5Invisible: myOpts.gt5Invisible,
          gt5HideLeftArm: myOpts.gt5HideLeftArm,
          gt5HideRightArm: myOpts.gt5HideRightArm,
          gt5LaserActive: myOpts.gt5LaserActive,
          gt5ShieldRushActive: myOpts.gt5ShieldRushActive,
          gt5SlamPhase: myOpts.gt5SlamPhase,
          drillBurrowed: myOpts.drillBurrowed,
          wmTvSlamProgress: myOpts.wmTvSlamProgress,
          wmTvBlasterAnim: myOpts.wmTvBlasterAnim,
          wmTvCoreBeamActive: myOpts.wmTvCoreBeamActive,
          wmTvRedScreenActive: myOpts.wmTvRedScreenActive,
          wmTvClawsOut: myOpts.wmTvClawsOut,
        });
      }
    }

    if (this.pBruteCutsceneActive) {
      const targets = this.getLivingTargets();
      const tTarget = targets.find((x) => x.key === this.pBruteVtTargetKey) ?? targets[0];
      const focusX = tTarget ? (tTarget.x + this.pBruteVtX) * 0.5 : this.pBruteVtX;
      const focusY = tTarget ? (tTarget.y + this.pBruteVtY) * 0.5 : this.pBruteVtY;
      const camLerp = 1 - Math.pow(0.002, dt);
      this.camX += (focusX - this.camX) * camLerp;
      this.camY += (focusY - this.camY) * camLerp;
    } else if (doomCutscene) {
      let focusX = this.ex;
      let focusY = this.ey;
      if (this.eDoomPhase === 'outro_flyin') {
        focusX = this.px * 0.56 + this.eDoomOutroDetX * 0.44;
        focusY = this.py * 0.56 + (this.eDoomOutroDetY + this.eDoomOutroUfoY) * 0.22;
      } else if (this.eDoomPhase === 'secret_cutscene') {
        const st = this.eDoomPhaseTimer;
        if (st < 3.9) {
          focusX = this.ex * 0.65 + (this.eDoomSecretDuchessAlpha > 0.1 ? this.eDoomSecretDuchessX : this.eDoomSecretMafiaX) * 0.35;
          focusY = this.ey * 0.65 + (this.eDoomSecretDuchessAlpha > 0.1 ? this.eDoomSecretDuchessY : this.eDoomSecretMafiaY) * 0.35;
        } else if (st < 7.85) {
          focusX = (this.ex + this.px + this.eDoomSecretDuchessX) / 3;
          focusY = (this.ey + this.py + this.eDoomSecretDuchessY) / 3;
        } else {
          focusX = this.ex * 0.52 + this.eDoomSecretGodX * 0.28 + this.px * 0.2;
          focusY = this.ey * 0.52 + this.eDoomSecretGodY * 0.28 + this.py * 0.2;
        }
      }
      const camLerp = 1 - Math.pow(0.002, dt);
      this.camX += (focusX - this.camX) * camLerp;
      this.camY += (focusY - this.camY) * camLerp;
    } else if (inCutscene) {
      const duchessBlastFocus =
        this.enemyId === 'astroduchess' &&
        this.eDuchessPhase === 'cutscene' &&
        this.eDuchessCutsceneTimer >= 2.55;
      const focusX = duchessBlastFocus
        ? (this.ex + this.px) * 0.5
        : this.allyActive
          ? (this.ex + this.allyEx) * 0.5
          : this.ex;
      const focusY = duchessBlastFocus
        ? (this.ey + this.py) * 0.5
        : this.allyActive
          ? (this.ey + this.allyEy) * 0.5
          : this.ey;
      const camLerp = 1 - Math.pow(0.002, dt);
      this.camX += (focusX - this.camX) * camLerp;
      this.camY += (focusY - this.camY) * camLerp;
    } else if (this.isWatchmanActiveBoss() && (this.eDoomPhase === 'red_lock' || this.eDoomPhase === 'red_doom')) {
      const targetCamX = this.px * 0.55 + this.ex * 0.45;
      const targetCamY = this.py * 0.55 + this.ey * 0.45;
      const camLerp = 1 - Math.pow(0.002, dt);
      this.camX += (targetCamX - this.camX) * camLerp;
      this.camY += (targetCamY - this.camY) * camLerp;
    } else if (this.isCoopMode && this.coopDowned) {
      // Spectate first alive teammate blended with boss
      let specX = this.ex;
      let specY = this.ey;
      for (const peer of this.coopPeers.values()) {
        if (peer.alive && peer.hp > 0) {
          specX = peer.x * 0.65 + this.ex * 0.35;
          specY = peer.y * 0.65 + this.ey * 0.35;
          break;
        }
      }
      const camLerp = 1 - Math.pow(0.002, dt);
      this.camX += (specX - this.camX) * camLerp;
      this.camY += (specY - this.camY) * camLerp;
    } else {
      const hasTargets = this.getLivingTargets().length > 0;
      const nearest = this.getNearestLivingTarget();
      const targetCamX = hasTargets ? this.px * 0.82 + nearest.x * 0.18 : this.px;
      const targetCamY = hasTargets ? this.py * 0.82 + nearest.y * 0.18 : this.py;
      const camLerp = 1 - Math.pow(0.001, dt);
      this.camX += (targetCamX - this.camX) * camLerp;
      this.camY += (targetCamY - this.camY) * camLerp;
    }

    this.hudSyncTimer += dt;
    if (this.hudSyncTimer >= 0.08) {
      this.hudSyncTimer = 0;
      this.emitHud();
    }
  }

  private updatePlayer(dt: number) {
    const hero = CHARACTERS[this.charId];
    const nearest = this.getNearestLivingTarget();

    let mx = this.joystickVec.x;
    let my = this.joystickVec.y;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) my -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) my += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) mx -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) mx += 1;

    const mag = Math.hypot(mx, my);
    if (mag > 1) {
      mx /= mag;
      my /= mag;
    }

    if (this.charId === 'injured_speakerman' && this.pInjuredSpeakerRushTimer > 0) {
      // Rush: NO auto-aim! Player steers forward where looking or pressing movement
      if (mag > 0.15) {
        const desired = Math.atan2(my, mx);
        const diff = Math.atan2(
          Math.sin(desired - this.pInjuredSpeakerRushAngle),
          Math.cos(desired - this.pInjuredSpeakerRushAngle)
        );
        this.pInjuredSpeakerRushAngle += Math.sign(diff) * Math.min(Math.abs(diff), dt * 5.2);
      } else if (this.mouseArena.active) {
        const desired = Math.atan2(this.mouseArena.y - this.py, this.mouseArena.x - this.px);
        const diff = Math.atan2(
          Math.sin(desired - this.pInjuredSpeakerRushAngle),
          Math.cos(desired - this.pInjuredSpeakerRushAngle)
        );
        this.pInjuredSpeakerRushAngle += Math.sign(diff) * Math.min(Math.abs(diff), dt * 5.2);
      }
      this.pAngle = this.pInjuredSpeakerRushAngle;
    } else if (this.charId === 'injured_speakerman' && this.pInjuredSpeakerSoundBlastTimer > 0) {
      this.pAngle = this.pInjuredSpeakerSoundBlastAngle;
    } else if (!this.autoAim && this.mouseArena.active) {
      this.pAngle = Math.atan2(this.mouseArena.y - this.py, this.mouseArena.x - this.px);
    } else {
      this.pAngle = Math.atan2(nearest.y - this.py, nearest.x - this.px);
    }

    let currentSpeed = getEffectiveHeroBaseSpeed(this.charId, hero.speed, this.charMastery);
    if (this.charId === 'astro_speakerman' && this.pHp > 0 && this.pHp < this.pMaxHp * 0.3) {
      currentSpeed *= 1.2;
    }
    if (this.pPvpSlowTimer > 0) {
      this.pPvpSlowTimer = Math.max(0, this.pPvpSlowTimer - dt);
      currentSpeed *= this.pPvpSlowMult;
      if (this.pPvpSlowTimer <= 0) {
        this.pPvpSlowMult = 1;
      }
    }
    if (this.pClockSelfHealTimer > 0) {
      this.pClockSelfHealTimer = Math.max(0, this.pClockSelfHealTimer - dt);
      this.pClockSelfHealTick -= dt;
      if (Math.random() < 0.65) {
        const ang = Math.random() * Math.PI * 2;
        const r = this.pRadius * 0.9 + Math.random() * 20;
        this.addParticle({
          x: this.px + Math.cos(ang) * r,
          y: this.py + Math.sin(ang) * r,
          vx: (Math.random() - 0.5) * 30,
          vy: -45 - Math.random() * 40,
          size: 4.5,
          color: Math.random() > 0.35 ? '#fde047' : '#f59e0b',
          life: 0.32,
          maxLife: 0.32,
        });
      }
      while (this.pClockSelfHealTick <= 0 && (this.pClockSelfHealTimer > 0 || this.pClockSelfHealTick > -0.05)) {
        this.pClockSelfHealTick += 0.1;
        const healStep = this.isPvpMode ? 70 : 10;
        const gained = Math.min(healStep, Math.max(0, this.pMaxHp - this.pHp));
        this.pHp = Math.min(this.pMaxHp, this.pHp + healStep);
        if (gained > 0) {
          this.spawnFloatingText(
            this.px + (Math.random() - 0.5) * 26,
            this.py - this.pRadius - 14,
            `+${Math.round(gained)}`,
            '#fde047'
          );
        }
        if (this.pClockSelfHealTimer <= 0) break;
      }
    }
    if (this.pTitanRushTimer > 0) {
      this.pTitanRushTimer = Math.max(0, this.pTitanRushTimer - dt);
      currentSpeed *= 1.7;
      if (Math.random() < 0.45) {
        this.afterimages.push({
          kind: 'hero',
          x: this.px,
          y: this.py,
          angle: this.pAngle,
          life: 0.15,
          maxLife: 0.15,
        });
      }
      if (Math.random() < 0.55) {
        this.addParticle({
          x: this.px - Math.cos(this.pAngle) * 18 + (Math.random() - 0.5) * 16,
          y: this.py + (Math.random() - 0.5) * 16,
          vx: -Math.cos(this.pAngle) * 110 + (Math.random() - 0.5) * 40,
          vy: -Math.sin(this.pAngle) * 110 + (Math.random() - 0.5) * 40,
          size: 5.5,
          color: '#38bdf8',
          life: 0.24,
          maxLife: 0.24,
        });
      }
    }
    if (this.pTitanHammerSpinTimer > 0) {
      this.pTitanHammerSpinTimer = Math.max(0, this.pTitanHammerSpinTimer - dt);
      this.pTitanHammerSpinTick -= dt;
      this.pTitanHammerSpinSfxTimer -= dt;
      currentSpeed *= 1.35;
      if (this.pTitanHammerSpinSfxTimer <= 0) {
        this.pTitanHammerSpinSfxTimer = 0.24;
        this.sfx.hammerSpin();
      }
      if (Math.random() < 0.6) {
        const sparkAng = this.time * 17 + (Math.random() - 0.5) * 0.5;
        this.addParticle({
          x: this.px + Math.cos(sparkAng) * (this.pRadius * 1.45),
          y: this.py + Math.sin(sparkAng) * (this.pRadius * 1.15),
          vx: Math.cos(sparkAng + Math.PI / 2) * 140,
          vy: Math.sin(sparkAng + Math.PI / 2) * 140,
          size: 5,
          color: Math.random() > 0.4 ? '#38bdf8' : '#e0f2fe',
          life: 0.22,
          maxLife: 0.22,
        });
      }
      if (this.pTitanHammerSpinTick <= 0) {
        this.pTitanHammerSpinTick = 0.2;
        for (const t of this.getLivingTargets()) {
          const dist = Math.hypot(t.x - this.px, t.y - this.py);
          if (dist <= 165 + t.radius) {
            const ang = Math.atan2(t.y - this.py, t.x - this.px);
            this.damageTarget(t.key, 15, Math.cos(ang) * 90, Math.sin(ang) * 90, '#38bdf8');
          }
        }
      }
    }
    if (this.pRtxTimer > 0) {
      this.pRtxTimer = Math.max(0, this.pRtxTimer - dt);
      currentSpeed *= 2.0;
      this.afterimages.push({
        kind: 'hero',
        x: this.px,
        y: this.py,
        angle: this.pAngle,
        life: 0.16,
        maxLife: 0.16,
      });
      if (Math.random() < 0.45) {
        this.addParticle({
          x: this.px + (Math.random() - 0.5) * 20,
          y: this.py + (Math.random() - 0.5) * 20,
          vx: (Math.random() - 0.5) * 60,
          vy: (Math.random() - 0.5) * 60,
          size: 6,
          color: '#10b981',
          life: 0.25,
          maxLife: 0.25,
        });
      }
    }
    if (this.pCoreLaserSlowTimer > 0) {
      this.pCoreLaserSlowTimer = Math.max(0, this.pCoreLaserSlowTimer - dt);
      currentSpeed *= 0.4;
    }

    // Semi-Titan Executioner timers: Astro Speed (1.5x for 7s), Scythe Laser windup & 10s beam, Spinning Scythe on target
    if (this.pExecAstroSpeedTimer > 0) {
      this.pExecAstroSpeedTimer = Math.max(0, this.pExecAstroSpeedTimer - dt);
      currentSpeed *= 1.5;
      if (Math.random() < 0.45) {
        this.afterimages.push({
          kind: 'hero',
          x: this.px,
          y: this.py,
          angle: this.pAngle,
          life: 0.16,
          maxLife: 0.16,
        });
      }
      if (Math.random() < 0.45) {
        this.addParticle({
          x: this.px + (Math.random() - 0.5) * 20,
          y: this.py + (Math.random() - 0.5) * 20,
          vx: (Math.random() - 0.5) * 65,
          vy: (Math.random() - 0.5) * 65,
          size: 5.5,
          color: '#ef4444',
          life: 0.24,
          maxLife: 0.24,
        });
      }
    }

    if (this.charId === 'executioner' && this.pExecEnergyBlockActive) {
      if (
        this.pExecScytheBroken ||
        this.pExecScytheFlightState !== 'held' ||
        this.pExecScytheLaserWindup > 0 ||
        this.pExecScytheLaserTimer > 0
      ) {
        this.pExecEnergyBlockActive = false;
        this.emitHud();
      } else {
        currentSpeed *= 0.5;
        if (Math.random() < 0.45) {
          const shieldPt = this.getLaserAbsorbPoint();
          const sparkAng = Math.random() * Math.PI * 2;
          const r = this.pRadius * (0.72 + Math.random() * 0.48);
          this.addParticle({
            x: shieldPt.x + Math.cos(sparkAng) * r,
            y: shieldPt.y + Math.sin(sparkAng) * r,
            vx: -Math.sin(sparkAng) * 145 + Math.cos(sparkAng) * 26,
            vy: Math.cos(sparkAng) * 145 + Math.sin(sparkAng) * 26,
            size: 3 + Math.random() * 3,
            color: Math.random() > 0.35 ? '#ef4444' : '#fecaca',
            life: 0.2,
            maxLife: 0.2,
          });
        }
      }
    }

    if (this.pExecScytheLaserWindup > 0) {
      this.pExecScytheLaserWindup -= dt;
      currentSpeed *= 0.35;
      if (Math.random() < 0.55) {
        const crossPos = getExecutionerCrossWorldPos(this.px, this.py, this.pRadius, this.getPlayerSpriteOpts());
        const ang = Math.random() * Math.PI * 2;
        const distSpark = 34 + Math.random() * 24;
        this.addParticle({
          x: crossPos.x + Math.cos(ang) * distSpark,
          y: crossPos.y + Math.sin(ang) * distSpark,
          vx: -Math.cos(ang) * 95,
          vy: -Math.sin(ang) * 95,
          size: 4.5,
          color: Math.random() > 0.35 ? '#ef4444' : '#fecaca',
          life: 0.25,
          maxLife: 0.25,
        });
      }
      if (this.pExecScytheLaserWindup <= 0) {
        this.pExecScytheLaserWindup = 0;
        this.pExecScytheLaserTimer = 10.0;
        this.pExecSoundBlastAnim = 1.0;
        this.sfx.speakerWave();
        this.sfx.laser(1.4);
        this.screenShake = 20;
        this.spawnFloatingText(this.px, this.py - 68, '🔊 КРИК И ЛАЗЕР КРЕСТА!', '#ef4444', true);
        this.shockwaves.push({
          x: this.px,
          y: this.py,
          radius: 30,
          maxRadius: 520,
          color: '#ef4444',
          life: 0.5,
          maxLife: 0.5,
        });
        this.shockwaves.push({
          x: this.px,
          y: this.py,
          radius: 20,
          maxRadius: 420,
          color: '#ffffff',
          life: 0.42,
          maxLife: 0.42,
        });

        // Push ALL living enemies toward the edge of the map
        this.eDashTimer = 0;
        this.eAstroComboDashTimer = 0;
        for (const t of this.getLivingTargets()) {
          const ang = Math.atan2(t.y - this.py, t.x - this.px);
          const cosA = Math.cos(ang);
          const sinA = Math.sin(ang);
          const pad = t.radius + 32;
          const tx = cosA > 0.01 ? (ARENA_W - pad - t.x) / cosA : cosA < -0.01 ? (pad - t.x) / cosA : Infinity;
          const ty = sinA > 0.01 ? (ARENA_H - pad - t.y) / sinA : sinA < -0.01 ? (pad - t.y) / sinA : Infinity;
          const distToEdge = Math.max(180, Math.min(2000, Math.min(tx, ty)));
          const kbSpeed = distToEdge * 6.2;
          if (t.key === 'ally') {
            this.allyVx += cosA * kbSpeed;
            this.allyVy += sinA * kbSpeed;
          } else {
            this.evx += cosA * kbSpeed;
            this.evy += sinA * kbSpeed;
          }
          this.spawnBurst(t.x, t.y, '#ef4444', 12);
        }

        this.spawnSustainedBeam({
          fromPlayer: true,
          emitterIndex: 0,
          getOrigin: () =>
            getExecutionerCrossWorldPos(this.px, this.py, this.pRadius * this.pScaleMultiplier, this.getPlayerSpriteOpts()),
          angle: this.pAngle,
          length: 1450,
          width: 42,
          color: '#ef4444',
          followOwnerAim: true,
          trackRate: 0,
          duration: 10.0,
          ticks: 50,
          damagePerTick: 20, // 20 dmg every 0.2s = 100 DPS (1000 total over 10s)
          knockbackPerTick: 16,
          uncatchableByDetainer: true,
          slowAmount: 0.6,
        });
      }
    }

    if (this.pExecScytheLaserTimer > 0) {
      this.pExecScytheLaserTimer -= dt;
      currentSpeed *= 0.6;
      if (this.pExecScytheLaserTimer <= 0) {
        this.pExecScytheLaserTimer = 0;
        this.pExecScytheBroken = true;
        this.pExecEnergyBlockActive = false;
        this.pExecScytheFlightState = 'held';
        this.cooldowns[1] = Infinity;
        this.cooldowns[2] = Infinity;
        this.cooldowns[5] = Infinity;
        this.cooldowns[0] = Math.min(this.cooldowns[0], 0.15);
        this.sfx.explosion(0.35);
        this.screenShake = Math.min(14, this.screenShake + 7);
        this.spawnBurst(this.px, this.py - 28, '#ef4444', 24);
        this.spawnFloatingText(this.px, this.py - 64, '💔 КОСА СЛОМАНА!', '#f87171', true);
      }
    }

    if (this.pExecScytheFlightState === 'spinning') {
      const tInfo = this.getTargetWorldInfo(this.pExecScytheSpinTarget);
      if (!tInfo.alive || this.pExecScytheSpinTimer <= 0) {
        this.pExecScytheFlightState = 'held';
        this.pExecScytheSpinTimer = 0;
        this.spawnBurst(this.px, this.py, '#ef4444', 10);
      } else {
        this.pExecScytheSpinTimer -= dt;
        this.pExecScytheSpinTick -= dt;
        this.pExecScytheSpinAngle += dt * 24;
        const tx = tInfo.x;
        const ty = tInfo.y;
        this.pExecScytheSpinX = tx;
        this.pExecScytheSpinY = ty;

        if (Math.random() < 0.45) {
          const ang = Math.random() * Math.PI * 2;
          this.addParticle({
            x: tx + Math.cos(ang) * 28,
            y: ty + Math.sin(ang) * 28,
            vx: Math.cos(ang) * 90,
            vy: Math.sin(ang) * 90,
            size: 4.5,
            color: '#ef4444',
            life: 0.22,
            maxLife: 0.22,
          });
        }

        if (this.pExecScytheSpinTick <= 0) {
          this.pExecScytheSpinTick = 0.2;
          this.damageTarget(this.pExecScytheSpinTarget, 6, 0, 0, '#ef4444'); // 6 dmg * 5 ticks/s = 30/s
        }
      }
    }
    if (this.pStompTimer > 0) {
      this.pStompTimer -= dt;
      const elapsed = 1.6 - this.pStompTimer;
      if (elapsed < 0.45) {
        this.pScaleMultiplier = 1 + (elapsed / 0.45) * 4;
      } else if (elapsed < 0.95) {
        this.pScaleMultiplier = 5;
        if (!this.pStompExecuted && elapsed >= 0.6) {
          this.pStompExecuted = true;
          this.sfx.explosion(0.65);
          this.screenShake = 26;
          const stompRadius = 450;
          this.shockwaves.push({
            x: this.px,
            y: this.py,
            radius: 35,
            maxRadius: stompRadius,
            color: '#a855f7',
            life: 0.55,
            maxLife: 0.55,
          });
          this.shockwaves.push({
            x: this.px,
            y: this.py,
            radius: 20,
            maxRadius: stompRadius * 0.72,
            color: '#00f5d4',
            life: 0.45,
            maxLife: 0.45,
          });
          for (let i = 0; i < 35; i++) {
            const ang = Math.random() * Math.PI * 2;
            const spd = 120 + Math.random() * 480;
            this.addParticle({
              x: this.px,
              y: this.py + this.pRadius * 1.2,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              size: 6 + Math.random() * 9,
              color: Math.random() > 0.5 ? '#a855f7' : '#00f5d4',
              life: 0.45,
              maxLife: 0.45,
            });
          }
          for (const t of this.getLivingTargets()) {
            const dist = Math.hypot(t.x - this.px, t.y - this.py);
            if (dist <= stompRadius + t.radius) {
              const ang = Math.atan2(t.y - this.py, t.x - this.px);
              this.damageTarget(t.key, 400, Math.cos(ang) * 750, Math.sin(ang) * 750, '#a855f7');
              this.spawnFloatingText(t.x, t.y - 65, '400 💥 MEGA STOMP!', '#c084fc', true);
            }
          }
        }
      } else {
        const shrinkProg = (elapsed - 0.95) / 0.65;
        this.pScaleMultiplier = Math.max(1, 5 - shrinkProg * 4);
      }
      currentSpeed *= 0.15;
    } else {
      this.pScaleMultiplier = getEffectiveHeroScale(this.charId, this.charMastery);
    }

    if (this.pSoundScreenTimer > 0) {
      this.pSoundScreenTimer -= dt;
      this.pSoundScreenTick -= dt;
      currentSpeed = 0;

      if (Math.random() < 0.3) {
        this.shockwaves.push({
          x: this.px,
          y: this.py,
          radius: 20,
          maxRadius: 400,
          color: Math.random() > 0.5 ? '#ffffff' : '#38bdf8',
          life: 0.45,
          maxLife: 0.45,
        });
      }

      if (this.pSoundScreenTick <= 0) {
        this.pSoundScreenTick = 0.5;
        for (const t of this.getLivingTargets()) {
          const dist = Math.hypot(t.x - this.px, t.y - this.py);
          if (dist <= 400 + t.radius) {
            this.damageTarget(t.key, 10, 0, 0, '#ffffff', false, { isScreen: true });
            this.spawnFloatingText(t.x, t.y - 35, '20/s SOUND', '#ffffff');
          }
        }
      }
    }

    // Upgrade Titan TV Man timers: Spin, Slam, Hand Teleport, TV Screen (red/orange/white), Core Laser
    if (this.pTvmanSpinTimer > 0) {
      this.pTvmanSpinTimer = Math.max(0, this.pTvmanSpinTimer - dt);
      this.pTvmanSpinTick -= dt;
      this.pTvmanSpinSfxTimer -= dt;
      currentSpeed *= 1.35;
      if (this.pTvmanSpinSfxTimer <= 0) {
        this.pTvmanSpinSfxTimer = 0.24;
        this.sfx.hammerSpin();
      }
      if (Math.random() < 0.65) {
        const sparkAng = this.time * 18 + (Math.random() - 0.5) * 0.5;
        this.addParticle({
          x: this.px + Math.cos(sparkAng) * (this.pRadius * 1.45),
          y: this.py + Math.sin(sparkAng) * (this.pRadius * 1.15),
          vx: Math.cos(sparkAng + Math.PI / 2) * 145,
          vy: Math.sin(sparkAng + Math.PI / 2) * 145,
          size: 5,
          color: Math.random() > 0.35 ? '#a855f7' : '#f3e8ff',
          life: 0.22,
          maxLife: 0.22,
        });
      }
      if (this.pTvmanSpinTick <= 0) {
        this.pTvmanSpinTick = 0.2;
        const tickDmg = this.pTvmanSwordLost ? 10 : 20; // 50/sec or 100/sec
        for (const t of this.getLivingTargets()) {
          const dist = Math.hypot(t.x - this.px, t.y - this.py);
          if (dist <= 178 + t.radius) {
            const ang = Math.atan2(t.y - this.py, t.x - this.px);
            this.damageTarget(t.key, tickDmg, Math.cos(ang) * 90, Math.sin(ang) * 90, '#c084fc');
          }
        }
      }
    }

    if (this.pTvmanSlamTimer > 0) {
      this.pTvmanSlamTimer = Math.max(0, this.pTvmanSlamTimer - dt);
      currentSpeed *= 0.45;
      if (!this.pTvmanSlamExecuted && this.pTvmanSlamTimer <= 0.05) {
        this.pTvmanSlamExecuted = true;
        const ix = this.px + Math.cos(this.pTvmanSlamAngle) * 68;
        const iy = this.py + Math.sin(this.pTvmanSlamAngle) * 68;
        this.pTvmanSlamCrackX = ix;
        this.pTvmanSlamCrackY = iy;
        this.pTvmanSlamCrackTimer = 1.05;
        this.sfx.hammerHit();
        this.sfx.explosion(0.38);
        this.screenShake = Math.min(18, this.screenShake + 12);
        this.shockwaves.push({
          x: ix,
          y: iy,
          radius: 22,
          maxRadius: 235,
          color: '#a855f7',
          life: 0.4,
          maxLife: 0.4,
        });
        this.shockwaves.push({
          x: ix,
          y: iy,
          radius: 16,
          maxRadius: 165,
          color: '#f3e8ff',
          life: 0.3,
          maxLife: 0.3,
        });
        this.spawnBurst(ix, iy, '#c084fc', 22);
        for (const t of this.getLivingTargets()) {
          const dImpact = Math.hypot(t.x - ix, t.y - iy);
          const dSelf = Math.hypot(t.x - this.px, t.y - this.py);
          if (dImpact <= 215 + t.radius || dSelf <= 225 + t.radius) {
            const ang = Math.atan2(t.y - this.py, t.x - this.px);
            this.damageTarget(t.key, this.pTvmanSlamDamage, Math.cos(ang) * 520, Math.sin(ang) * 520, '#a855f7');
          }
        }
      }
    }

    if (this.pTvmanPortalTimer > 0) {
      this.pTvmanPortalTimer = Math.max(0, this.pTvmanPortalTimer - dt);
      const elapsed = this.pTvmanPortalMax - this.pTvmanPortalTimer;
      if (!this.pTvmanPortalDealt && elapsed >= 0.16) {
        this.pTvmanPortalDealt = true;
        const targets = this.getLivingTargets();
        const target = targets.find((t) => t.key === this.pTvmanPortalTargetKey) ?? targets[0];
        if (target) {
          const strikeDmg = this.pTvmanSwordLost ? 55 : 100;
          this.sfx.hammerHit();
          this.slashes.push({
            x: target.x - Math.cos(this.pTvmanPortalAngle) * (target.radius * 0.55),
            y: target.y - Math.sin(this.pTvmanPortalAngle) * (target.radius * 0.55),
            angle: this.pTvmanPortalAngle,
            radius: 105,
            color: '#c084fc',
            isSmash: !this.pTvmanSwordLost,
            life: 0.24,
            maxLife: 0.24,
          });
          this.damageTarget(
            target.key,
            strikeDmg,
            Math.cos(this.pTvmanPortalAngle) * 320,
            Math.sin(this.pTvmanPortalAngle) * 320,
            '#c084fc'
          );
          if (!this.pTvmanSwordLost && target.enemyId === 'detainer') {
            this.pTvmanSwordLost = true;
            if (target.key === 'ally') {
              this.allyCastAnim = 1;
              this.allyPunchAnim = 1;
            } else {
              this.eCastAnim = 1;
              this.eDetainerPunchAnim = 1;
            }
            this.sfx.explosion(0.36);
            this.screenShake = Math.min(18, this.screenShake + 10);
            this.spawnBurst(target.x, target.y, '#fb923c', 22);
            this.spawnFloatingText(
              target.x,
              target.y - target.radius - 26,
              '⚔️ ДЕТЕЙНЕР ОТОРВАЛ МЕЧ!',
              '#fb923c',
              true
            );
            this.emitHud();
          }
        }
      }
    }

    if (this.pTvmanScreenTimer > 0) {
      this.pTvmanScreenTimer = Math.max(0, this.pTvmanScreenTimer - dt);
      this.pTvmanScreenTick -= dt;
      const mode = this.pTvmanActiveScreenMode;
      if (mode === 'red') {
        currentSpeed = 0;
      } else if (mode === 'orange') {
        currentSpeed *= 0.3;
      }

      const modeCol = mode === 'red' ? '#ef4444' : mode === 'orange' ? '#f97316' : '#ffffff';
      const screenRange = 520;

      if (Math.random() < 0.32) {
        this.shockwaves.push({
          x: this.px,
          y: this.py,
          radius: 24,
          maxRadius: screenRange,
          color: modeCol,
          life: 0.42,
          maxLife: 0.42,
        });
      }

      if (this.pTvmanScreenTick <= 0) {
        this.pTvmanScreenTick = 0.2;
        const tickDmg = mode === 'red' ? 7.5 : mode === 'orange' ? 3 : 1; // 37.5/s, 15/s, 5/s
        for (const t of this.getLivingTargets()) {
          const dist = Math.hypot(t.x - this.px, t.y - this.py);
          if (dist <= screenRange + t.radius) {
            this.damageTarget(t.key, tickDmg, 0, 0, modeCol, false, { isScreen: true });
            if (mode === 'red') {
              if (t.key === 'ally') this.pTvmanScreenFreezeAllyTimer = Math.max(this.pTvmanScreenFreezeAllyTimer, 0.32);
              else this.pTvmanScreenFreezeMainTimer = Math.max(this.pTvmanScreenFreezeMainTimer, 0.32);
            } else if (mode === 'orange') {
              if (t.key === 'ally') {
                this.pTvmanScreenSlowAllyTimer = Math.max(this.pTvmanScreenSlowAllyTimer, 0.32);
                this.pTvmanFireAllyTimer = 10.0;
              } else {
                this.pTvmanScreenSlowMainTimer = Math.max(this.pTvmanScreenSlowMainTimer, 0.32);
                this.pTvmanFireMainTimer = 10.0;
              }
            } else {
              // White screen: enemy frozen during screen AND for 3s after screen ends!
              if (t.key === 'ally') this.pTvmanScreenFreezeAllyTimer = Math.max(this.pTvmanScreenFreezeAllyTimer, 3.15);
              else this.pTvmanScreenFreezeMainTimer = Math.max(this.pTvmanScreenFreezeMainTimer, 3.15);
            }
          }
        }
      }
    }

    if (
      (this.charId === 'tvman' || this.charId === 'watchman_tvman') &&
      this.pTvmanAbsorbTimer > 0 &&
      Math.random() < 0.45
    ) {
      const corePt = this.getPlayerCorePos();
      const ang = Math.random() * Math.PI * 2;
      const d = 24 + Math.random() * 20;
      this.addParticle({
        x: corePt.x + Math.cos(ang) * d,
        y: corePt.y + Math.sin(ang) * d,
        vx: -Math.cos(ang) * 85,
        vy: -Math.sin(ang) * 85,
        size: 3.5,
        color: Math.random() > 0.35 ? '#4ade80' : '#bbf7d0',
        life: 0.22,
        maxLife: 0.22,
      });
    }

    if (this.pTvmanCoreLaserTimer > 0) {
      this.pTvmanCoreLaserTimer = Math.max(0, this.pTvmanCoreLaserTimer - dt);
      currentSpeed = 0;
    }

    if ((this.charId === 'injured_tvman' || this.charId === 'injured_titan') && this.pInjuredAbsorbActive) {
      this.pInjuredAbsorbTime += dt;
      currentSpeed *= Math.pow(0.65, this.pInjuredAbsorbTime);
      if (Math.random() < 0.42) {
        const clawPos = getHeroHeadClawWorldPos(
          this.charId,
          this.px,
          this.py,
          this.pRadius * this.pScaleMultiplier,
          this.getPlayerSpriteOpts()
        );
        const ang = Math.random() * Math.PI * 2;
        const d = 22 + Math.random() * 18;
        const pCol =
          this.charId === 'injured_titan'
            ? Math.random() > 0.4
              ? '#22d3ee'
              : '#bae6fd'
            : Math.random() > 0.4
              ? '#c084fc'
              : '#e9d5ff';
        this.addParticle({
          x: clawPos.x + Math.cos(ang) * d,
          y: clawPos.y + Math.sin(ang) * d,
          vx: -Math.cos(ang) * 75,
          vy: -Math.sin(ang) * 75,
          size: 4,
          color: pCol,
          life: 0.24,
          maxLife: 0.24,
        });
      }
    }

    if (this.charId === 'injured_titan' && this.pInjuredTitanDualLaserActive) {
      currentSpeed *= 0.5;
      this.pInjuredTitanDualLaserSfxTimer -= dt;
      if (this.pInjuredTitanDualLaserSfxTimer <= 0) {
        this.pInjuredTitanDualLaserSfxTimer = 0.85;
        this.sfx.laser(0.95);
      }
      if (Math.random() < 0.35) {
        const clawPos = getHeroHeadClawWorldPos(
          this.charId,
          this.px,
          this.py,
          this.pRadius * this.pScaleMultiplier,
          this.getPlayerSpriteOpts()
        );
        this.addParticle({
          x: clawPos.x + (Math.random() - 0.5) * 16,
          y: clawPos.y + (Math.random() - 0.5) * 16,
          vx: Math.cos(this.pAngle) * 90 + (Math.random() - 0.5) * 35,
          vy: Math.sin(this.pAngle) * 90 + (Math.random() - 0.5) * 35,
          size: 3.5,
          color: Math.random() > 0.4 ? '#38bdf8' : '#e0f2fe',
          life: 0.18,
          maxLife: 0.18,
        });
      }
    }

    if (this.charId === 'injured_titan' && this.pInjuredTitanYouAreMineTimer > 0) {
      const targetKey = this.pInjuredTitanYouAreMineTargetKey ?? 'main';
      const tInfo = this.getTargetWorldInfo(targetKey);
      if (!tInfo.alive) {
        this.pInjuredTitanYouAreMineTimer = 0;
        this.pInjuredTitanYouAreMineTargetKey = null;
        this.pInjuredTitanYouAreMineSlammed = false;
        this.pInjuredTitanYouAreMineLaserTick = 0;
        this.pInjuredTitanYouAreMineLaserSfx = 0;
        this.pAttackKind = 'none';
      } else {
        const prevTimer = this.pInjuredTitanYouAreMineTimer;
        this.pInjuredTitanYouAreMineTimer = Math.max(0, this.pInjuredTitanYouAreMineTimer - dt);
        currentSpeed = 0;
        this.pvx = 0;
        this.pvy = 0;
        this.pAngle = this.pInjuredTitanYouAreMineAngle;

        const elapsed = 8.0 - this.pInjuredTitanYouAreMineTimer;
        const fx = Math.cos(this.pInjuredTitanYouAreMineAngle);
        const fy = Math.sin(this.pInjuredTitanYouAreMineAngle);
        const tRadius = tInfo.radius;
        const pad = tRadius + 24;
        const pinX = Math.max(pad, Math.min(ARENA_W - pad, this.px + fx * (this.pRadius + tRadius + 28)));
        const pinY = Math.max(pad, Math.min(ARENA_H - pad, this.py + fy * (this.pRadius + tRadius + 28)));

        let holdX = pinX;
        let holdY = pinY;

        if (elapsed < 1.5) {
          // Lift enemy high in Detainer claw
          const liftT = Math.min(1, elapsed / 1.15);
          const ease = 1 - Math.pow(1 - liftT, 3);
          holdX = Math.max(pad, Math.min(ARENA_W - pad, this.px + fx * (this.pRadius + tRadius + 18)));
          holdY = Math.max(pad, Math.min(ARENA_H - pad, pinY - 40 * ease + Math.sin(this.time * 18) * 2.5));
          if (Math.random() < 0.38) {
            this.addParticle({
              x: holdX + (Math.random() - 0.5) * 32,
              y: holdY + (Math.random() - 0.5) * 26,
              vx: (Math.random() - 0.5) * 65,
              vy: (Math.random() - 0.5) * 65,
              size: 3.5,
              color: '#38bdf8',
              life: 0.2,
              maxLife: 0.2,
            });
          }
        } else if (elapsed < 2.1) {
          // Violent slam down into the floor
          const slamT = Math.min(1, (elapsed - 1.5) / 0.55);
          const easeIn = slamT * slamT * slamT;
          holdY = Math.max(pad, Math.min(ARENA_H - pad, pinY - 40 * (1 - easeIn) + 14 * easeIn));
          if (elapsed >= 2.02 && !this.pInjuredTitanYouAreMineSlammed) {
            this.pInjuredTitanYouAreMineSlammed = true;
            this.sfx.hammerHit();
            this.screenShake = 20;
            this.pInjuredTitanYouAreMineCrackTimer = 6.5;
            this.pInjuredTitanYouAreMineCrackX = pinX;
            this.pInjuredTitanYouAreMineCrackY = pinY + 14;
            this.shockwaves.push({
              x: pinX,
              y: pinY + 14,
              radius: 20,
              maxRadius: 195,
              color: '#38bdf8',
              life: 0.45,
              maxLife: 0.45,
            });
            this.shockwaves.push({
              x: pinX,
              y: pinY + 14,
              radius: 12,
              maxRadius: 120,
              color: '#e0f2fe',
              life: 0.3,
              maxLife: 0.3,
            });
            this.spawnBurst(pinX, pinY + 14, '#38bdf8', 26);
            this.spawnBurst(pinX, pinY + 14, '#cbd5e1', 16);
          }
        } else {
          // Pinned flat on the ground, claw gripping head
          if (!this.pInjuredTitanYouAreMineSlammed) {
            this.pInjuredTitanYouAreMineSlammed = true;
            this.sfx.hammerHit();
            this.screenShake = 20;
            this.pInjuredTitanYouAreMineCrackTimer = 6.5;
            this.pInjuredTitanYouAreMineCrackX = pinX;
            this.pInjuredTitanYouAreMineCrackY = pinY + 14;
          }
          const jitter = this.pInjuredTitanYouAreMineTimer <= 4.0 ? (Math.random() - 0.5) * 4.5 : 0;
          holdX = pinX + jitter;
          holdY = Math.max(pad, Math.min(ARENA_H - pad, pinY + 14 + jitter * 0.5));
        }

        if (targetKey === 'main') {
          this.ex = holdX;
          this.ey = holdY;
          this.evx = 0;
          this.evy = 0;
        } else if (targetKey === 'ally') {
          this.allyEx = holdX;
          this.allyEy = holdY;
          this.allyVx = 0;
          this.allyVy = 0;
        } else {
          const sc = this.eDoomScreens.find((s) => s.key === targetKey);
          if (sc) {
            sc.x = holdX;
            sc.y = holdY;
          }
        }

        // Phase 2 (last 4.0s): regular laser sound + two shoulder lasers roasting pinned head at 150 DPS (15 / 0.1s)
        if (this.pInjuredTitanYouAreMineTimer <= 4.0) {
          this.pAttackKind = 'injured_titan_you_are_mine';
          this.pCastAnim = 1;
          if (prevTimer > 4.0) {
            this.sfx.laser(1.05);
            this.pInjuredTitanYouAreMineLaserSfx = 0.95;
            this.pInjuredTitanYouAreMineLaserTick = 0;
            this.spawnFloatingText(holdX, holdY - tRadius - 24, '🔥 150 DPS!', '#38bdf8', true);
          } else {
            this.pInjuredTitanYouAreMineLaserSfx -= dt;
            if (this.pInjuredTitanYouAreMineLaserSfx <= 0 && this.pInjuredTitanYouAreMineTimer > 0.15) {
              this.pInjuredTitanYouAreMineLaserSfx = 0.95;
              this.sfx.laser(1.05);
            }
          }
          this.screenShake = Math.max(this.screenShake, 3.8);
          this.pInjuredTitanYouAreMineLaserTick += dt;
          while (this.pInjuredTitanYouAreMineLaserTick >= 0.1) {
            this.pInjuredTitanYouAreMineLaserTick -= 0.1;
            const stillAlive = this.getTargetWorldInfo(targetKey).alive;
            if (!stillAlive) break;
            this.damageTarget(targetKey, 15, 0, 0, '#38bdf8', false, { bypassTimeStop: true });
          }
          const headY = holdY - tRadius * 0.25;
          if (Math.random() < 0.78) {
            this.addParticle({
              x: holdX + (Math.random() - 0.5) * 28,
              y: headY + (Math.random() - 0.5) * 22,
              vx: (Math.random() - 0.5) * 140,
              vy: -40 - Math.random() * 90,
              size: 4 + Math.random() * 3.5,
              color: Math.random() > 0.35 ? '#38bdf8' : '#e0f2fe',
              life: 0.22,
              maxLife: 0.22,
            });
          }
        }

        // End of 8s grab: throw enemy FAR AWAY forward along pInjuredTitanYouAreMineAngle
        if (this.pInjuredTitanYouAreMineTimer <= 0) {
          const stillAlive = this.getTargetWorldInfo(targetKey).alive;
          if (stillAlive) {
            const isStaticDummy =
              this.isSandboxMode && (this.sandboxEnemyKind === 'dummy' || this.sandboxEnemyKind === 'hero_dummy');
            const instantPush = isStaticDummy ? 280 : 120;
            if (targetKey === 'main') {
              this.ex = Math.max(pad, Math.min(ARENA_W - pad, this.ex + fx * instantPush));
              this.ey = Math.max(pad, Math.min(ARENA_H - pad, this.ey + fy * instantPush));
              this.evx = fx * 1250;
              this.evy = fy * 1250;
            } else if (targetKey === 'ally') {
              this.allyEx = Math.max(pad, Math.min(ARENA_W - pad, this.allyEx + fx * instantPush));
              this.allyEy = Math.max(pad, Math.min(ARENA_H - pad, this.allyEy + fy * instantPush));
              this.allyVx = fx * 1250;
              this.allyVy = fy * 1250;
            }
            this.sfx.explosion(0.28);
            this.screenShake = Math.max(this.screenShake, 12);
            this.shockwaves.push({
              x: holdX,
              y: holdY,
              radius: 18,
              maxRadius: 160,
              color: '#38bdf8',
              life: 0.35,
              maxLife: 0.35,
            });
            this.spawnBurst(holdX, holdY, '#38bdf8', 22);
            this.spawnFloatingText(this.px, this.py - 68, '💥 БРОСОК!', '#7dd3fc', true);
          }
          this.pInjuredTitanYouAreMineTargetKey = null;
          this.pInjuredTitanYouAreMineSlammed = false;
          this.pInjuredTitanYouAreMineLaserTick = 0;
          this.pInjuredTitanYouAreMineLaserSfx = 0;
          this.pAttackKind = 'none';
        }
      }
    }

    // Upgrade Titan Speaker Man timers: Jetpack, Spin, Core Laser, Sound Blast, Embedded Knife bleed
    if (this.pSpeakerJetpackTimer > 0) {
      this.pSpeakerJetpackTimer = Math.max(0, this.pSpeakerJetpackTimer - dt);
      currentSpeed *= 1.7;
      if (Math.random() < 0.45) {
        this.afterimages.push({
          kind: 'hero',
          x: this.px,
          y: this.py,
          angle: this.pAngle,
          life: 0.15,
          maxLife: 0.15,
        });
      }
      if (Math.random() < 0.55) {
        this.addParticle({
          x: this.px - Math.cos(this.pAngle) * 18 + (Math.random() - 0.5) * 16,
          y: this.py + (Math.random() - 0.5) * 16,
          vx: -Math.cos(this.pAngle) * 120 + (Math.random() - 0.5) * 40,
          vy: -Math.sin(this.pAngle) * 120 + (Math.random() - 0.5) * 40,
          size: 5.5,
          color: Math.random() > 0.35 ? '#ef4444' : '#fb923c',
          life: 0.24,
          maxLife: 0.24,
        });
      }
    }

    if (this.pSpeakerCoreLaserActive) {
      currentSpeed *= 0.5;
      this.pSpeakerCoreLaserSfxTimer -= dt;
      if (this.pSpeakerCoreLaserSfxTimer <= 0) {
        this.pSpeakerCoreLaserSfxTimer = 0.85;
        this.sfx.laser(0.95);
      }
    }

    if (this.pSpeakerSpinTimer > 0) {
      this.pSpeakerSpinTimer = Math.max(0, this.pSpeakerSpinTimer - dt);
      this.pSpeakerSpinTick -= dt;
      currentSpeed *= 1.35;
      if (Math.random() < 0.6) {
        const sparkAng = this.time * 20 + (Math.random() - 0.5) * 0.5;
        this.addParticle({
          x: this.px + Math.cos(sparkAng) * (this.pRadius * 1.45),
          y: this.py + Math.sin(sparkAng) * (this.pRadius * 1.15),
          vx: Math.cos(sparkAng + Math.PI / 2) * 140,
          vy: Math.sin(sparkAng + Math.PI / 2) * 140,
          size: 5,
          color: Math.random() > 0.35 ? '#ef4444' : '#fecaca',
          life: 0.22,
          maxLife: 0.22,
        });
      }
      if (this.pSpeakerSpinTick <= 0) {
        this.pSpeakerSpinTick = 0.28;
        const shots = 8;
        for (let k = 0; k < shots; k++) {
          const shotAng = this.pSpeakerSpinVolleyAngle + (k * Math.PI * 2) / shots;
          this.pushPlayerProjectile({
            fromPlayer: true,
            x: this.px + Math.cos(shotAng) * (this.pRadius * 0.8),
            y: this.py + Math.sin(shotAng) * (this.pRadius * 0.8),
            vx: Math.cos(shotAng) * 690,
            vy: Math.sin(shotAng) * 690,
            radius: 13,
            damage: 25,
            knockback: 130,
            color: '#ef4444',
            coreColor: '#fecaca',
            life: 1.85,
            splashRadius: 45,
            kind: 'orb',
          });
        }
        this.pSpeakerSpinVolleyAngle += 0.39;
        this.sfx.orb();
      }
    }

    // Semi-Titan Mafia: staggered Acid Spam volley (remaining 2 pairs -> 6 orbs total)
    if (this.charId === 'mafia' && this.pMafiaSpamPairsLeft > 0) {
      this.pMafiaSpamTimer -= dt;
      if (this.pMafiaSpamTimer <= 0) {
        this.pMafiaSpamPairsLeft--;
        this.pMafiaSpamTimer = 0.12;
        const nearestT = this.getNearestLivingTarget();
        const hands = getHeroHandWorldPositions(
          this.charId,
          this.px,
          this.py,
          this.pRadius * this.pScaleMultiplier,
          this.getPlayerSpriteOpts()
        );
        const spamAng =
          this.autoAim || !this.mouseArena.active
            ? Math.atan2(nearestT.y - this.py, nearestT.x - this.px)
            : Math.atan2(this.mouseArena.y - this.py, this.mouseArena.x - this.px);
        this.pMafiaSpamAngle = spamAng;
        this.pCastAnim = 1;
        this.sfx.orb();
        this.fireMafiaAcidOrbPair(hands, this.pMafiaSpamAngle, nearestT);
      }
    }

    // Semi-Titan Mafia: toggleable yellow claw lasers SFX hum
    if (this.charId === 'mafia' && this.pMafiaLasersActive) {
      this.pMafiaLasersSfxTimer -= dt;
      if (this.pMafiaLasersSfxTimer <= 0) {
        this.pMafiaLasersSfxTimer = 0.85;
        this.sfx.laser(0.8);
      }
    }

    // Semi-Titan Mafia: Spin (exact same pattern as Upgrade Titan Speaker Man, firing green acid orbs)
    if (this.charId === 'mafia' && this.pMafiaSpinTimer > 0) {
      this.pMafiaSpinTimer = Math.max(0, this.pMafiaSpinTimer - dt);
      this.pMafiaSpinTick -= dt;
      currentSpeed *= 1.35;
      if (Math.random() < 0.65) {
        const sparkAng = this.time * 20 + (Math.random() - 0.5) * 0.5;
        this.addParticle({
          x: this.px + Math.cos(sparkAng) * (this.pRadius * 1.45),
          y: this.py + Math.sin(sparkAng) * (this.pRadius * 1.15),
          vx: Math.cos(sparkAng + Math.PI / 2) * 145,
          vy: Math.sin(sparkAng + Math.PI / 2) * 145,
          size: 5,
          color: Math.random() > 0.35 ? '#84cc16' : '#dcfce7',
          life: 0.24,
          maxLife: 0.24,
        });
      }
      if (this.pMafiaSpinTick <= 0) {
        this.pMafiaSpinTick = 0.28;
        const shots = 8;
        for (let k = 0; k < shots; k++) {
          const shotAng = this.pMafiaSpinVolleyAngle + (k * Math.PI * 2) / shots;
          this.pushPlayerProjectile({
            fromPlayer: true,
            x: this.px + Math.cos(shotAng) * (this.pRadius * 0.8),
            y: this.py + Math.sin(shotAng) * (this.pRadius * 0.8),
            vx: Math.cos(shotAng) * 690,
            vy: Math.sin(shotAng) * 690,
            radius: 13,
            damage: 12.5,
            knockback: 130,
            color: '#22c55e',
            coreColor: '#dcfce7',
            life: 1.85,
            splashRadius: 45,
            kind: 'orb',
            applyAcidDot: true,
          });
        }
        this.pMafiaSpinVolleyAngle += 0.39;
        this.sfx.orb();
      }
    }

    if (this.pSpeakerSoundBlastTimer > 0) {
      this.pSpeakerSoundBlastTimer = Math.max(0, this.pSpeakerSoundBlastTimer - dt);
      currentSpeed *= 0.25; // 75% self slow
      if (!this.pSpeakerSoundBlastTriggered && this.pSpeakerSoundBlastTimer <= 2.0) {
        this.pSpeakerSoundBlastTriggered = true;
        this.pSpeakerSoundBlastTick = 0;
        this.sfx.utsmSoundWave();
        this.screenShake = Math.min(18, this.screenShake + 12);
        this.shockwaves.push({
          x: this.px,
          y: this.py,
          radius: 26,
          maxRadius: 460,
          color: '#ef4444',
          life: 0.48,
          maxLife: 0.48,
        });
        this.shockwaves.push({
          x: this.px,
          y: this.py,
          radius: 18,
          maxRadius: 340,
          color: '#fecaca',
          life: 0.36,
          maxLife: 0.36,
        });
        this.spawnFloatingText(this.px, this.py - 64, '🔊 ЗВУКОВОЙ ВЗРЫВ!', '#ef4444', true);
        if (this.isPvpMode) {
          this.onPvpEvent?.({
            kind: 'visual_shockwave',
            sfx: 'utsmSoundWave',
            x: this.px,
            y: this.py,
            radius: 26,
            maxRadius: 460,
            color: '#ef4444',
            life: 0.48,
          });
        }
      }
      if (this.pSpeakerSoundBlastTriggered) {
        this.pSpeakerSoundBlastTick -= dt;
        if (Math.random() < 0.32) {
          this.shockwaves.push({
            x: this.px,
            y: this.py,
            radius: 22,
            maxRadius: 460,
            color: Math.random() > 0.4 ? '#ef4444' : '#fecaca',
            life: 0.38,
            maxLife: 0.38,
          });
        }
        if (this.pSpeakerSoundBlastTick <= 0) {
          this.pSpeakerSoundBlastTick = 0.2;
          for (const t of this.getLivingTargets()) {
            const dist = Math.hypot(t.x - this.px, t.y - this.py);
            if (dist <= 460 + t.radius) {
              this.damageTarget(t.key, 10, 0, 0, '#ef4444');
              if (t.key === 'ally') {
                this.pSpeakerSoundBlastEnemySlowAlly = Math.max(this.pSpeakerSoundBlastEnemySlowAlly, 0.32);
              } else {
                this.pSpeakerSoundBlastEnemySlowMain = Math.max(this.pSpeakerSoundBlastEnemySlowMain, 0.32);
                if (this.isPvpMode) {
                  this.onPvpEvent?.({
                    kind: 'pvp_slow',
                    factor: 0.25,
                    duration: 0.32,
                  });
                }
              }
            }
          }
        }
      }
    }

    if (this.pSpeakerKnifeTimer > 0 && this.pSpeakerKnifeTargetKey) {
      const tInfo = this.getTargetWorldInfo(this.pSpeakerKnifeTargetKey);
      if (!tInfo.alive) {
        this.pSpeakerKnifeTimer = 0;
        this.pSpeakerKnifeTargetKey = null;
      } else {
        this.pSpeakerKnifeTimer = Math.max(0, this.pSpeakerKnifeTimer - dt);
        this.pSpeakerKnifeTick -= dt;
        const tx = tInfo.x;
        const ty = tInfo.y;
        if (Math.random() < 0.38) {
          this.addParticle({
            x: tx + (Math.random() - 0.5) * 20,
            y: ty + (Math.random() - 0.5) * 20,
            vx: (Math.random() - 0.5) * 55,
            vy: 30 + Math.random() * 55,
            size: 4.5,
            color: '#dc2626',
            life: 0.26,
            maxLife: 0.26,
          });
        }
        if (this.pSpeakerKnifeTick <= 0) {
          this.pSpeakerKnifeTick = 0.2;
          this.damageTarget(this.pSpeakerKnifeTargetKey, 3, 0, 0, '#dc2626'); // 3 / 0.2s = 15 DPS
        }
        if (this.pSpeakerKnifeTimer <= 0) {
          this.pSpeakerKnifeTargetKey = null;
        }
      }
    }

    // Injured Overloaded Upgrade Titan Speaker Man timers & mechanics
    if (this.pInjuredSpeakerDivertWindow > 0) {
      this.pInjuredSpeakerDivertWindow = Math.max(0, this.pInjuredSpeakerDivertWindow - dt);
    }
    if (this.pInjuredSpeakerDivertTextCd > 0) {
      this.pInjuredSpeakerDivertTextCd = Math.max(0, this.pInjuredSpeakerDivertTextCd - dt);
    }

    if (this.charId === 'injured_speakerman') {
      // Shoulder teleport eye-knife stab animation
      if (this.pInjuredSpeakerStabLeapTimer > 0) {
        this.pInjuredSpeakerStabLeapTimer = Math.max(0, this.pInjuredSpeakerStabLeapTimer - dt);
        currentSpeed = 0;
        const stabInfo = this.pInjuredSpeakerStabTargetKey
          ? this.getTargetWorldInfo(this.pInjuredSpeakerStabTargetKey)
          : { alive: false, x: this.ex, y: this.ey, radius: this.eRadius };
        if (stabInfo.alive && this.pInjuredSpeakerStabTargetKey) {
          const tx = stabInfo.x;
          const ty = stabInfo.y;
          const tr = stabInfo.radius;
          this.px = Math.max(this.pRadius + 20, Math.min(ARENA_W - this.pRadius - 20, tx));
          this.py = Math.max(this.pRadius + 20, Math.min(ARENA_H - this.pRadius - 20, ty - tr - 14));
          this.pAngle = Math.atan2(ty - this.py, tx - this.px);
          if (!this.pInjuredSpeakerStabDidHit && this.pInjuredSpeakerStabLeapTimer <= 0.28) {
            this.pInjuredSpeakerStabDidHit = true;
            this.sfx.hammerHit();
            this.screenShake = Math.min(18, this.screenShake + 11);
            this.slashes.push({
              x: tx,
              y: ty - tr * 0.45,
              angle: Math.PI / 2,
              radius: 115,
              color: '#dc2626',
              isSmash: true,
              life: 0.28,
              maxLife: 0.28,
            });
            this.shockwaves.push({
              x: tx,
              y: ty - tr * 0.45,
              radius: 16,
              maxRadius: 155,
              color: '#ef4444',
              life: 0.3,
              maxLife: 0.3,
            });
            this.damageTarget(this.pInjuredSpeakerStabTargetKey, 288, 0, 90, '#dc2626');
            if (this.pInjuredSpeakerStabTargetKey === 'ally') {
              this.pInjuredSpeakerEyeKnifeAlly = true;
            } else if (this.pInjuredSpeakerStabTargetKey === 'main') {
              this.pInjuredSpeakerEyeKnifeMain = true;
            }
            this.pInjuredSpeakerEyeKnifeTick = 0.2;
            this.spawnBurst(tx, ty - tr * 0.45, '#dc2626', 24);
            this.spawnFloatingText(
              tx,
              ty - tr - 32,
              '🔪 НОЖ В ГЛАЗУ! 16 DPS + 25% ПРОМАХ',
              '#ef4444',
              true
            );
          }
        }
        if (this.pInjuredSpeakerStabLeapTimer <= 0) {
          // Hop back off enemy shoulders to a safe spacing
          const backAng = Math.atan2(
            this.pInjuredSpeakerStabReturnY - this.py,
            this.pInjuredSpeakerStabReturnX - this.px
          );
          const hopDist = 135;
          this.px = Math.max(this.pRadius + 24, Math.min(ARENA_W - this.pRadius - 24, this.px + Math.cos(backAng) * hopDist));
          this.py = Math.max(this.pRadius + 24, Math.min(ARENA_H - this.pRadius - 24, this.py + Math.sin(backAng) * hopDist));
          this.afterimages.push({
            kind: 'hero',
            x: this.px,
            y: this.py,
            angle: this.pAngle,
            life: 0.22,
            maxLife: 0.22,
          });
          this.pInjuredSpeakerStabTargetKey = null;
        }
      }

      // Permanent eye-knife 7 DPS bleed for the entire match
      if (this.pInjuredSpeakerEyeKnifeMain || this.pInjuredSpeakerEyeKnifeAlly) {
        if (this.eHp <= 0) this.pInjuredSpeakerEyeKnifeMain = false;
        if (!this.allyActive || this.allyHp <= 0) this.pInjuredSpeakerEyeKnifeAlly = false;
        if (this.pInjuredSpeakerEyeKnifeMain || this.pInjuredSpeakerEyeKnifeAlly) {
          this.pInjuredSpeakerEyeKnifeTick -= dt;
          if (this.pInjuredSpeakerEyeKnifeMain && Math.random() < 0.25) {
            this.addParticle({
              x: this.ex + (Math.random() - 0.5) * 18,
              y: this.ey - this.eRadius * 0.52 + (Math.random() - 0.5) * 12,
              vx: (Math.random() - 0.5) * 50,
              vy: 28 + Math.random() * 50,
              size: 4,
              color: Math.random() > 0.35 ? '#dc2626' : '#fecaca',
              life: 0.26,
              maxLife: 0.26,
            });
          }
          if (this.pInjuredSpeakerEyeKnifeAlly && Math.random() < 0.25) {
            this.addParticle({
              x: this.allyEx + (Math.random() - 0.5) * 16,
              y: this.allyEy - this.allyRadius * 0.52 + (Math.random() - 0.5) * 12,
              vx: (Math.random() - 0.5) * 50,
              vy: 28 + Math.random() * 50,
              size: 4,
              color: Math.random() > 0.35 ? '#dc2626' : '#fecaca',
              life: 0.26,
              maxLife: 0.26,
            });
          }
          if (this.pInjuredSpeakerEyeKnifeTick <= 0) {
            this.pInjuredSpeakerEyeKnifeTick = 1.0;
            if (
              this.pInjuredSpeakerEyeKnifeMain &&
              this.eHp > 0 &&
              !(this.enemyId === 'astroufo' && this.eAstroPhase === 'cutscene') &&
              !(this.enemyId === 'infected_speakerman' && this.eInfectedPhase === 'cutscene') &&
              !(this.enemyId === 'astroduchess' && this.eDuchessPhase === 'cutscene')
            ) {
              this.damageTarget('main', 16, 0, 0, '#dc2626'); // 16 DPS continuously (7 × 2.3)
            }
            if (this.pInjuredSpeakerEyeKnifeAlly && this.allyActive && this.allyHp > 0) {
              this.damageTarget('ally', 16, 0, 0, '#dc2626');
            }
          }
        }
      }

      // Clean up thrown knives on defeated targets
      if (this.pInjuredSpeakerThrownKnives.length > 0) {
        this.pInjuredSpeakerThrownKnives = this.pInjuredSpeakerThrownKnives.filter((k) =>
          this.getTargetWorldInfo(k.targetKey).alive
        );
      }

      // Core Laser: 150 DPS, max 5s, toggle off anytime, -40% speed
      if (this.pInjuredSpeakerCoreActive) {
        currentSpeed *= 0.6;
        this.pInjuredSpeakerCoreTimer = Math.max(0, this.pInjuredSpeakerCoreTimer - dt);
        this.pInjuredSpeakerCoreSfxTimer -= dt;
        if (this.pInjuredSpeakerCoreSfxTimer <= 0) {
          this.pInjuredSpeakerCoreSfxTimer = 0.85;
          this.sfx.laser(1.05);
        }
        if (this.pInjuredSpeakerCoreTimer <= 0) {
          this.stopInjuredSpeakermanCoreLaser(true);
        }
      }

      // Blasters 10-orb burst (5 pairs = 5 from each arm cannon, 35 dmg each)
      if (this.pInjuredSpeakerBlasterBurstLeft > 0) {
        this.pInjuredSpeakerBlasterBurstTick -= dt;
        if (this.pInjuredSpeakerBlasterBurstTick <= 0) {
          this.pInjuredSpeakerBlasterBurstTick = 0.085;
          this.pInjuredSpeakerBlasterBurstLeft -= 1;
          this.pAttackKind = 'injured_speakerman_blasters';
          this.pCastAnim = 1;
          this.sfx.orb();
          const hands = getHeroHandWorldPositions(
            this.charId,
            this.px,
            this.py,
            this.pRadius,
            this.getPlayerSpriteOpts()
          );
          const jitter = (this.pInjuredSpeakerBlasterBurstLeft - 2) * 0.025;
          for (const muzzle of hands) {
            const shotAng =
              this.autoAim && this.pInjuredSpeakerRushTimer <= 0
                ? Math.atan2(nearest.y - muzzle.y, nearest.x - muzzle.x) + jitter * 0.45
                : this.pAngle + jitter;
            this.pushPlayerProjectile({
              fromPlayer: true,
              x: muzzle.x + Math.cos(shotAng) * 14,
              y: muzzle.y + Math.sin(shotAng) * 14,
              vx: Math.cos(shotAng) * 840,
              vy: Math.sin(shotAng) * 840,
              radius: 15,
              damage: 81,
              knockback: 185,
              color: '#ef4444',
              coreColor: '#fecaca',
              life: 2.1,
              splashRadius: 60,
              kind: 'orb',
            });
            this.spawnBurst(muzzle.x, muzzle.y, '#ef4444', 6);
          }
        }
      }

      // Sound Blast: cross arms on head -> sharp drop + straight directional scream (20/0.2s for 2.5s, 100% slow on both, slight pushback)
      if (this.pInjuredSpeakerSoundBlastTimer > 0) {
        this.pInjuredSpeakerSoundBlastTimer = Math.max(0, this.pInjuredSpeakerSoundBlastTimer - dt);
        currentSpeed = 0; // 100% self slow
        this.pvx = 0;
        this.pvy = 0;
        this.pAngle = this.pInjuredSpeakerSoundBlastAngle;
        if (!this.pInjuredSpeakerSoundBlastTriggered && this.pInjuredSpeakerSoundBlastTimer <= 2.5) {
          this.pInjuredSpeakerSoundBlastTriggered = true;
          this.pInjuredSpeakerSoundBlastTick = 0;
          this.sfx.utsmSoundWave();
          this.screenShake = Math.min(20, this.screenShake + 13);
          this.shockwaves.push({
            x: this.px + Math.cos(this.pInjuredSpeakerSoundBlastAngle) * 32,
            y: this.py + Math.sin(this.pInjuredSpeakerSoundBlastAngle) * 32,
            radius: 20,
            maxRadius: 240,
            color: '#ef4444',
            life: 0.4,
            maxLife: 0.4,
          });
          this.spawnFloatingText(this.px, this.py - 68, '🔊 ЗВУКОВОЙ ВЗРЫВ!', '#ef4444', true);
          if (this.isPvpMode) {
            this.onPvpEvent?.({
              kind: 'pvp_slow',
              factor: 0,
              duration: 2.5,
            });
          }
        }
        if (this.pInjuredSpeakerSoundBlastTriggered) {
          const dirX = Math.cos(this.pInjuredSpeakerSoundBlastAngle);
          const dirY = Math.sin(this.pInjuredSpeakerSoundBlastAngle);
          const blastLength = 640;
          const blastHalfWidth = 115;
          if (Math.random() < 0.55) {
            const distP = 35 + Math.random() * 140;
            const perp = (Math.random() - 0.5) * blastHalfWidth * 1.1;
            this.addParticle({
              x: this.px + dirX * distP - dirY * perp,
              y: this.py + dirY * distP + dirX * perp,
              vx: dirX * 520,
              vy: dirY * 520,
              size: 5.5,
              color: Math.random() > 0.35 ? '#ef4444' : '#fecaca',
              life: 0.34,
              maxLife: 0.34,
            });
          }
          // Gentle continuous pushback for targets inside the straight hitbox
          for (const t of this.getLivingTargets()) {
            const rx = t.x - this.px;
            const ry = t.y - this.py;
            const along = rx * dirX + ry * dirY;
            const perpDist = Math.abs(-rx * dirY + ry * dirX);
            if (along >= -t.radius * 0.4 && along <= blastLength + t.radius && perpDist <= blastHalfWidth + t.radius) {
              const push = 62 * dt;
              if (t.key === 'ally') {
                const apad = this.allyRadius + 24;
                this.allyEx = Math.max(apad, Math.min(ARENA_W - apad, this.allyEx + dirX * push));
                this.allyEy = Math.max(apad, Math.min(ARENA_H - apad, this.allyEy + dirY * push));
              } else {
                const bpad = this.eRadius + 24;
                this.ex = Math.max(bpad, Math.min(ARENA_W - bpad, this.ex + dirX * push));
                this.ey = Math.max(bpad, Math.min(ARENA_H - bpad, this.ey + dirY * push));
              }
            }
          }
          this.pInjuredSpeakerSoundBlastTick -= dt;
          if (this.pInjuredSpeakerSoundBlastTick <= 0) {
            this.pInjuredSpeakerSoundBlastTick = 0.2;
            for (const t of this.getLivingTargets()) {
              const rx = t.x - this.px;
              const ry = t.y - this.py;
              const along = rx * dirX + ry * dirY;
              const perpDist = Math.abs(-rx * dirY + ry * dirX);
              if (along >= -t.radius * 0.4 && along <= blastLength + t.radius && perpDist <= blastHalfWidth + t.radius) {
                this.damageTarget(t.key, 46, dirX * 55, dirY * 55, '#fb7185');
              }
            }
          }
        }
      }

      // Spin: flies up, spins 360 firing core laser everywhere — 65 dmg / 0.5s map-wide, neither player nor enemy can move
      if (this.pInjuredSpeakerSpinTimer > 0) {
        this.pInjuredSpeakerSpinTimer = Math.max(0, this.pInjuredSpeakerSpinTimer - dt);
        currentSpeed = 0;
        this.pvx = 0;
        this.pvy = 0;
        this.pInjuredSpeakerSpinTick -= dt;
        this.pInjuredSpeakerSpinSfxTimer -= dt;
        this.screenShake = Math.max(this.screenShake, 4.5);
        if (this.pInjuredSpeakerSpinSfxTimer <= 0) {
          this.pInjuredSpeakerSpinSfxTimer = 0.6;
          this.sfx.laser(0.95);
        }
        if (Math.random() < 0.72) {
          const sparkAng = Math.random() * Math.PI * 2;
          this.addParticle({
            x: this.px + Math.cos(sparkAng) * (this.pRadius * 1.4),
            y: this.py + Math.sin(sparkAng) * (this.pRadius * 1.2),
            vx: Math.cos(sparkAng) * 320,
            vy: Math.sin(sparkAng) * 320,
            size: 6,
            color: Math.random() > 0.35 ? '#ef4444' : '#fecaca',
            life: 0.28,
            maxLife: 0.28,
          });
        }
        if (this.pInjuredSpeakerSpinTick <= 0) {
          this.pInjuredSpeakerSpinTick = 0.5;
          this.shockwaves.push({
            x: this.px,
            y: this.py,
            radius: 30,
            maxRadius: 920,
            color: '#f43f5e',
            life: 0.42,
            maxLife: 0.42,
          });
          for (const t of this.getLivingTargets()) {
            this.damageTarget(t.key, 150, 0, 0, '#f43f5e');
            this.spawnBurst(t.x, t.y, '#ef4444', 12);
          }
          if (this.isPvpMode) {
            this.onPvpEvent?.({
              kind: 'pvp_slow',
              factor: 0,
              duration: 0.55,
            });
          }
        }
      }

      // Rush: 7s forward flight + 35 straight orbs (25 dmg each, NO auto-aim)
      if (this.pInjuredSpeakerRushTimer > 0) {
        this.pInjuredSpeakerRushTimer = Math.max(0, this.pInjuredSpeakerRushTimer - dt);
        this.pInjuredSpeakerRushOrbTick -= dt;
        const flySpeed = hero.speed * 1.45;
        this.px += Math.cos(this.pInjuredSpeakerRushAngle) * flySpeed * dt;
        this.py += Math.sin(this.pInjuredSpeakerRushAngle) * flySpeed * dt;
        currentSpeed = 0; // movement driven strictly forward along facing direction
        if (Math.random() < 0.55) {
          this.afterimages.push({
            kind: 'hero',
            x: this.px,
            y: this.py,
            angle: this.pInjuredSpeakerRushAngle,
            life: 0.16,
            maxLife: 0.16,
          });
        }
        if (Math.random() < 0.65) {
          this.addParticle({
            x: this.px - Math.cos(this.pInjuredSpeakerRushAngle) * 24 + (Math.random() - 0.5) * 18,
            y: this.py - Math.sin(this.pInjuredSpeakerRushAngle) * 24 + (Math.random() - 0.5) * 18,
            vx: -Math.cos(this.pInjuredSpeakerRushAngle) * 170 + (Math.random() - 0.5) * 45,
            vy: -Math.sin(this.pInjuredSpeakerRushAngle) * 170 + (Math.random() - 0.5) * 45,
            size: 6,
            color: Math.random() > 0.35 ? '#ef4444' : '#fb923c',
            life: 0.25,
            maxLife: 0.25,
          });
        }
        while (this.pInjuredSpeakerRushOrbTick <= 0 && this.pInjuredSpeakerRushOrbsLeft > 0) {
          this.pInjuredSpeakerRushOrbTick += 0.2; // 35 orbs over 7.0s
          const shotIdx = 35 - this.pInjuredSpeakerRushOrbsLeft;
          this.pInjuredSpeakerRushOrbsLeft -= 1;
          const hands = getHeroHandWorldPositions(
            this.charId,
            this.px,
            this.py,
            this.pRadius,
            this.getPlayerSpriteOpts()
          );
          const muzzle = hands[shotIdx % 2] ?? { x: this.px, y: this.py };
          const straightAng = this.pInjuredSpeakerRushAngle; // NO auto-aim!
          this.pushPlayerProjectile({
            fromPlayer: true,
            x: muzzle.x + Math.cos(straightAng) * 16,
            y: muzzle.y + Math.sin(straightAng) * 16,
            vx: Math.cos(straightAng) * 900,
            vy: Math.sin(straightAng) * 900,
            radius: 13,
            damage: 58,
            knockback: 110,
            color: '#f97316',
            coreColor: '#fef08a',
            life: 2.0,
            splashRadius: 42,
            kind: 'orb',
          });
          this.spawnBurst(muzzle.x, muzzle.y, '#ef4444', 4);
          if (shotIdx % 2 === 0) this.sfx.orb();
          this.pCastAnim = Math.max(this.pCastAnim, 0.55);
          if (this.pInjuredSpeakerRushOrbsLeft <= 0) break;
        }
      }
    }

    // Upgrade Skibidi Scientis timers: Отбитие (-45% speed), 3-Laser (5s), Sound Blast (2.86s), Teleport Grab (1.05s) + Push flight
    if (this.charId === 'upgrade_scientist') {
      if (this.pUscReflectActive) {
        currentSpeed *= 0.55; // -45% movement speed during Отбитие
      }
      if (this.pUscLaserActive) {
        this.pUscLaserTimer = Math.max(0, this.pUscLaserTimer - dt);
        this.pUscLaserSfxTimer -= dt;
        if (this.pUscLaserSfxTimer <= 0) {
          this.pUscLaserSfxTimer = 0.65;
          this.sfx.laser(0.8);
        }
        if (this.pUscLaserTimer <= 0) {
          this.stopUscLaser(true);
        }
      }

      if (this.pUscSoundBlastTimer > 0) {
        this.pUscSoundBlastTimer = Math.max(0, this.pUscSoundBlastTimer - dt);
        currentSpeed = 0;
        this.pvx = 0;
        this.pvy = 0;
        this.pAngle = this.pUscSoundBlastAngle;
        if (!this.pUscSoundBlastTriggered && this.pUscSoundBlastTimer <= 2.5) {
          this.pUscSoundBlastTriggered = true;
          this.pUscSoundBlastTick = 0;
          this.sfx.utsmSoundWave();
          this.screenShake = Math.min(20, this.screenShake + 13);
          this.shockwaves.push({
            x: this.px + Math.cos(this.pUscSoundBlastAngle) * 32,
            y: this.py + Math.sin(this.pUscSoundBlastAngle) * 32,
            radius: 20,
            maxRadius: 240,
            color: '#ef4444',
            life: 0.4,
            maxLife: 0.4,
          });
          this.spawnFloatingText(this.px, this.py - 72, '🔊 ЗВУКОВОЙ ВЗРЫВ!', '#ef4444', true);
          if (this.isPvpMode) {
            this.onPvpEvent?.({
              kind: 'pvp_slow',
              factor: 0,
              duration: 2.5,
            });
          }
        }
        if (this.pUscSoundBlastTriggered) {
          const dirX = Math.cos(this.pUscSoundBlastAngle);
          const dirY = Math.sin(this.pUscSoundBlastAngle);
          const blastLength = 640;
          const blastHalfWidth = 115;
          if (Math.random() < 0.55) {
            const distP = 35 + Math.random() * 140;
            const perp = (Math.random() - 0.5) * blastHalfWidth * 1.1;
            this.addParticle({
              x: this.px + dirX * distP - dirY * perp,
              y: this.py + dirY * distP + dirX * perp,
              vx: dirX * 520,
              vy: dirY * 520,
              size: 5.5,
              color: Math.random() > 0.35 ? '#ef4444' : '#fecaca',
              life: 0.34,
              maxLife: 0.34,
            });
          }
          for (const t of this.getLivingTargets()) {
            const rx = t.x - this.px;
            const ry = t.y - this.py;
            const along = rx * dirX + ry * dirY;
            const perpDist = Math.abs(-rx * dirY + ry * dirX);
            if (along >= -t.radius * 0.4 && along <= blastLength + t.radius && perpDist <= blastHalfWidth + t.radius) {
              const push = 62 * dt;
              if (t.key === 'ally') {
                const apad = this.allyRadius + 24;
                this.allyEx = Math.max(apad, Math.min(ARENA_W - apad, this.allyEx + dirX * push));
                this.allyEy = Math.max(apad, Math.min(ARENA_H - apad, this.allyEy + dirY * push));
              } else {
                const bpad = this.eRadius + 24;
                this.ex = Math.max(bpad, Math.min(ARENA_W - bpad, this.ex + dirX * push));
                this.ey = Math.max(bpad, Math.min(ARENA_H - bpad, this.ey + dirY * push));
              }
            }
          }
          this.pUscSoundBlastTick -= dt;
          if (this.pUscSoundBlastTick <= 0) {
            this.pUscSoundBlastTick = 0.2;
            for (const t of this.getLivingTargets()) {
              const rx = t.x - this.px;
              const ry = t.y - this.py;
              const along = rx * dirX + ry * dirY;
              const perpDist = Math.abs(-rx * dirY + ry * dirX);
              if (along >= -t.radius * 0.4 && along <= blastLength + t.radius && perpDist <= blastHalfWidth + t.radius) {
                this.damageTarget(t.key, 69, dirX * 55, dirY * 55, '#fb7185');
              }
            }
          }
        }
      }

      if (this.pUscGrabTimer > 0) {
        this.pUscGrabTimer = Math.max(0, this.pUscGrabTimer - dt);
        currentSpeed = 0;
        this.pvx = 0;
        this.pvy = 0;
        const tKey = this.pUscGrabTargetKey ?? 'main';
        const target = this.getLivingTargets().find((t) => t.key === tKey) ?? this.getLivingTargets()[0];
        if (!this.pUscGrabTeleported && target) {
          this.pUscGrabAngle = Math.atan2(target.y - this.py, target.x - this.px);
          const behindDist = target.radius + 78;
          this.pUscGrabPortalX = Math.max(40, Math.min(ARENA_W - 40, target.x + Math.cos(this.pUscGrabAngle) * behindDist));
          this.pUscGrabPortalY = Math.max(40, Math.min(ARENA_H - 40, target.y + Math.sin(this.pUscGrabAngle) * behindDist));
          this.pAngle = this.pUscGrabAngle;
        }
        if (!this.pUscGrabTeleported && this.pUscGrabTimer <= 0.55) {
          this.pUscGrabTeleported = true;
          if (target) {
            this.spawnBurst(target.x, target.y, '#fb923c', 16);
            const frontDist = this.getPlayerHitRadius() + target.radius + 32;
            const nx = Math.max(target.radius + 32, Math.min(ARENA_W - target.radius - 32, this.px + Math.cos(this.pUscGrabAngle) * frontDist));
            const ny = Math.max(target.radius + 32, Math.min(ARENA_H - target.radius - 32, this.py + Math.sin(this.pUscGrabAngle) * frontDist));
            if (target.key === 'ally') {
              this.allyEx = nx;
              this.allyEy = ny;
              this.allyVx = 0;
              this.allyVy = 0;
            } else if (target.key === 'main' && !this.isPvpMode) {
              this.ex = nx;
              this.ey = ny;
              this.evx = 0;
              this.evy = 0;
            }
            this.pAngle = this.pUscGrabAngle;
            this.sfx.teleport();
            this.spawnBurst(nx, ny, '#fb923c', 20);
            this.shockwaves.push({
              x: nx,
              y: ny,
              radius: 18,
              maxRadius: 120,
              color: '#fb923c',
              life: 0.28,
              maxLife: 0.28,
            });
          }
        }
        if (!this.pUscGrabBlasted && this.pUscGrabTimer <= 0.3) {
          this.pUscGrabBlasted = true;
          const blastAng = this.pUscGrabAngle;
          this.sfx.utsmSoundWave();
          this.sfx.explosion(0.35);
          this.screenShake = Math.min(20, this.screenShake + 14);
          this.shockwaves.push({
            x: this.px + Math.cos(blastAng) * 44,
            y: this.py + Math.sin(blastAng) * 44,
            radius: 26,
            maxRadius: 420,
            color: '#fb923c',
            life: 0.45,
            maxLife: 0.45,
          });
          if (target) {
            const kbMag = 900;
            this.damageTarget(target.key, 675, Math.cos(blastAng) * kbMag, Math.sin(blastAng) * kbMag, '#fb923c');
            if (!this.isPvpMode && (target.key === 'main' || target.key === 'ally')) {
              this.pUscPushTimer = 0.58;
              this.pUscPushTargetKey = target.key;
              this.pUscPushVx = Math.cos(blastAng) * 2800;
              this.pUscPushVy = Math.sin(blastAng) * 2800;
            }
            this.spawnFloatingText(this.px, this.py - 72, '🔊 ОТБРОС КОЛОНКАМИ -675!', '#fb923c', true);
          }
        }
      }

      if (this.pUscPushTimer > 0) {
        this.pUscPushTimer = Math.max(0, this.pUscPushTimer - dt);
        const ease = 0.2 + 0.8 * (this.pUscPushTimer / 0.58);
        const stepX = this.pUscPushVx * dt * ease;
        const stepY = this.pUscPushVy * dt * ease;
        if (this.pUscPushTargetKey === 'ally' && this.allyActive && this.allyHp > 0) {
          const apad = this.allyRadius + 32;
          this.allyEx = Math.max(apad, Math.min(ARENA_W - apad, this.allyEx + stepX));
          this.allyEy = Math.max(apad, Math.min(ARENA_H - apad, this.allyEy + stepY));
          if (Math.random() < 0.7) {
            this.spawnBurst(this.allyEx, this.allyEy, '#fb923c', 3);
          }
        } else if (this.pUscPushTargetKey === 'main' && this.eHp > 0 && !this.isPvpMode) {
          const epad = this.eRadius + 32;
          this.ex = Math.max(epad, Math.min(ARENA_W - epad, this.ex + stepX));
          this.ey = Math.max(epad, Math.min(ARENA_H - epad, this.ey + stepY));
          if (Math.random() < 0.7) {
            this.spawnBurst(this.ex, this.ey, '#fb923c', 3);
          }
        }
        if (this.pUscPushTimer <= 0) {
          this.pUscPushTargetKey = null;
        }
      }
    }

    if (this.charId === 'gt5') {
      this.pGt5MissMeBannerTimer = Math.max(0, this.pGt5MissMeBannerTimer - dt);
      this.pGt5MissMeShoulderLaserTimer = Math.max(0, this.pGt5MissMeShoulderLaserTimer - dt);
      this.pGt5MissMeArmLaserTimer = Math.max(0, this.pGt5MissMeArmLaserTimer - dt);

      // Head Blasters burst (10 pairs × 2 = 20 orange orbs)
      if (this.pGt5HeadBlasterBurstLeft > 0) {
        this.pGt5HeadBlasterBurstTick -= dt;
        while (this.pGt5HeadBlasterBurstLeft > 0 && this.pGt5HeadBlasterBurstTick <= 0) {
          this.pGt5HeadBlasterBurstTick += 0.045;
          this.pGt5HeadBlasterBurstLeft--;
          this.fireGt5HeadBlasterPair(this.pGt5HeadBlasterAngle, nearest);
        }
      }

      // Sustained Lasers (-45% Normal / -25% Battle)
      if (this.pGt5LaserActive) {
        this.pGt5LaserTimer -= dt;
        this.pGt5LaserSfxTimer -= dt;
        currentSpeed *= this.pGt5LaserMode === 'normal' ? 0.55 : 0.75;
        if (this.pGt5LaserSfxTimer <= 0) {
          this.pGt5LaserSfxTimer = 0.65;
          this.sfx.laser(0.95);
        }
        if (this.pGt5LaserTimer <= 0) {
          this.stopGt5Lasers(true);
        }
      }

      // Invisibility timer & subtle ghostly shimmer particles
      if (this.pGt5InvisibleTimer > 0) {
        this.pGt5InvisibleTimer -= dt;
        if (Math.random() < 0.25) {
          this.addParticle({
            x: this.px + (Math.random() - 0.5) * this.getPlayerHitRadius() * 1.1,
            y: this.py + (Math.random() - 0.5) * this.getPlayerHitRadius() * 1.1,
            vx: (Math.random() - 0.5) * 28,
            vy: -18 - Math.random() * 24,
            size: 3.5,
            color: 'rgba(226, 232, 240, 0.55)',
            life: 0.26,
            maxLife: 0.26,
          });
        }
        if (this.pGt5InvisibleTimer <= 0) {
          this.stopGt5Invisibility(true);
        }
      }

      // Battle Mode Shield Rush (980 px/s, 100 damage)
      if (this.pGt5ShieldRushTimer > 0) {
        this.pGt5ShieldRushTimer = Math.max(0, this.pGt5ShieldRushTimer - dt);
        this.pAngle = this.pGt5ShieldRushAngle;
        this.px += Math.cos(this.pGt5ShieldRushAngle) * 980 * dt;
        this.py += Math.sin(this.pGt5ShieldRushAngle) * 980 * dt;
        mx = 0;
        my = 0;
        currentSpeed = 0;
        if (Math.random() < 0.8) {
          this.afterimages.push({
            kind: 'hero',
            x: this.px,
            y: this.py,
            angle: this.pAngle,
            life: 0.16,
            maxLife: 0.16,
          });
        }
        if (Math.random() < 0.75) {
          this.addParticle({
            x: this.px + (Math.random() - 0.5) * 32,
            y: this.py + (Math.random() - 0.5) * 32,
            vx: -Math.cos(this.pGt5ShieldRushAngle) * 140 + (Math.random() - 0.5) * 45,
            vy: -Math.sin(this.pGt5ShieldRushAngle) * 140 + (Math.random() - 0.5) * 45,
            size: 5.5,
            color: Math.random() > 0.35 ? '#fbbf24' : '#fde047',
            life: 0.22,
            maxLife: 0.22,
          });
        }
        for (const t of this.getLivingTargets()) {
          if (
            !this.pGt5ShieldRushHitKeys.has(t.key) &&
            Math.hypot(t.x - this.px, t.y - this.py) <= this.getPlayerHitRadius() + t.radius + 36
          ) {
            this.pGt5ShieldRushHitKeys.add(t.key);
            this.sfx.hammerHit();
            this.screenShake = Math.min(16, this.screenShake + 8);
            this.shockwaves.push({
              x: t.x,
              y: t.y,
              radius: 18,
              maxRadius: 145,
              color: '#fbbf24',
              life: 0.28,
              maxLife: 0.28,
            });
            this.spawnBurst(t.x, t.y, '#fbbf24', 16);
            this.damageTarget(
              t.key,
              200,
              Math.cos(this.pGt5ShieldRushAngle) * 520,
              Math.sin(this.pGt5ShieldRushAngle) * 520,
              '#fbbf24'
            );
            this.spawnFloatingText(t.x, t.y - t.radius - 20, '🛡️ ЩИТ РАШ -200!', '#fbbf24', true);
          }
        }
      }

      // Battle Mode Ground Slam (200 grab + 400 finisher)
      if (this.pGt5SlamTimer > 0) {
        this.pGt5SlamTimer = Math.max(0, this.pGt5SlamTimer - dt);
        const elapsed = 1.6 - this.pGt5SlamTimer;
        mx = 0;
        my = 0;
        currentSpeed = 0;
        this.pvx = 0;
        this.pvy = 0;
        this.pAttackKind = 'gt5_slam';
        this.pCastAnim = 0.8;

        const targets = this.getLivingTargets();
        const target =
          (this.pGt5SlamTargetKey ? targets.find((t) => t.key === this.pGt5SlamTargetKey) : undefined) ?? targets[0];
        if (target) {
          const grabDist = target.radius + this.getPlayerHitRadius() + 26;
          const tx = Math.max(
            target.radius + 28,
            Math.min(ARENA_W - target.radius - 28, this.px + Math.cos(this.pGt5SlamAngle) * grabDist)
          );
          const ty = Math.max(
            target.radius + 28,
            Math.min(ARENA_H - target.radius - 28, this.py + Math.sin(this.pGt5SlamAngle) * grabDist)
          );
          if (!this.isPvpMode) {
            if (target.key === 'ally') {
              this.allyEx = tx;
              this.allyEy = ty;
              this.allyVx = 0;
              this.allyVy = 0;
              this.allyGeneralStunTimer = Math.max(this.allyGeneralStunTimer, 0.25);
            } else if (target.key === 'main') {
              this.ex = tx;
              this.ey = ty;
              this.evx = 0;
              this.evy = 0;
              this.eGeneralStunTimer = Math.max(this.eGeneralStunTimer, 0.25);
            }
          }
          this.pAngle = Math.atan2(target.y - this.py, target.x - this.px);

          if (elapsed >= 0.55 && !this.pGt5SlamHit1) {
            this.pGt5SlamHit1 = true;
            this.sfx.hammerHit();
            this.screenShake = Math.min(18, this.screenShake + 10);
            this.shockwaves.push({
              x: target.x,
              y: target.y,
              radius: 18,
              maxRadius: 175,
              color: '#f97316',
              life: 0.34,
              maxLife: 0.34,
            });
            this.spawnBurst(target.x, target.y, '#f97316', 18);
            this.damageTarget(target.key, 200, 0, 0, '#f97316');
            this.spawnFloatingText(target.x, target.y - target.radius - 24, '💥 ВБИТ В ЗЕМЛЮ -200!', '#fb923c', true);
          }

          if (elapsed >= 1.32 && !this.pGt5SlamHit2) {
            this.pGt5SlamHit2 = true;
            this.sfx.hammerHit();
            this.sfx.explosion(0.38);
            this.screenShake = Math.min(20, this.screenShake + 14);
            this.shockwaves.push({
              x: target.x,
              y: target.y,
              radius: 22,
              maxRadius: 245,
              color: '#ef4444',
              life: 0.42,
              maxLife: 0.42,
            });
            this.shockwaves.push({
              x: target.x,
              y: target.y,
              radius: 16,
              maxRadius: 165,
              color: '#fde047',
              life: 0.32,
              maxLife: 0.32,
            });
            this.spawnBurst(target.x, target.y, '#ef4444', 24);
            this.damageTarget(
              target.key,
              400,
              Math.cos(this.pGt5SlamAngle) * 580,
              Math.sin(this.pGt5SlamAngle) * 580,
              '#ef4444'
            );
            this.spawnFloatingText(target.x, target.y - target.radius - 32, '💥 ДОБИВАНИЕ -400!', '#ef4444', true);
          }
        }
        if (this.pGt5SlamTimer <= 0) {
          this.pGt5SlamTargetKey = null;
        }
      }

      // 6-stage behind-the-back finisher (4.2s)
      if (this.pGt5MissMeTimer > 0) {
        this.pGt5MissMeTimer = Math.max(0, this.pGt5MissMeTimer - dt);
        const elapsed = 4.2 - this.pGt5MissMeTimer;
        mx = 0;
        my = 0;
        currentSpeed = 0;
        this.pvx = 0;
        this.pvy = 0;
        this.pDashTimer = 0;

        const targets = this.getLivingTargets();
        const target =
          (this.pGt5MissMeTargetKey ? targets.find((t) => t.key === this.pGt5MissMeTargetKey) : undefined) ?? targets[0];
        if (target) {
          this.pAngle = Math.atan2(target.y - this.py, target.x - this.px);
          if (!this.isPvpMode) {
            if (target.key === 'ally') this.allyGeneralStunTimer = Math.max(this.allyGeneralStunTimer, 0.25);
            else if (target.key === 'main') this.eGeneralStunTimer = Math.max(this.eGeneralStunTimer, 0.25);
          }
        }

        if (elapsed >= 0.75 && this.pGt5MissMeStage === 1) {
          this.pGt5MissMeStage = 2;
          this.pGt5MissMeShoulderLaserTimer = 0.55;
          this.pAttackKind = 'gt5_battle_lasers';
          this.pCastAnim = 1;
          this.sfx.laser(0.65);
          if (target) {
            this.damageTarget(target.key, 200, 0, 0, '#fde047', true);
            this.spawnBurst(target.x, target.y, '#fde047', 16);
            this.spawnFloatingText(target.x, target.y - target.radius - 22, '⚡ -200', '#fde047', true);
          }
        } else if (elapsed >= 1.45 && this.pGt5MissMeStage === 2) {
          this.pGt5MissMeStage = 3;
          if (target && !this.isPvpMode) {
            const faceAng = Math.atan2(this.py - target.y, this.px - target.x);
            if (target.key === 'ally') this.allyAngle = faceAng;
            else this.eAngle = faceAng;
          }
        } else if (elapsed >= 2.15 && this.pGt5MissMeStage === 3) {
          this.pGt5MissMeStage = 4;
          this.pGt5MissMeArmLaserTimer = 0.55;
          this.sfx.laser(0.65);
          if (target) {
            if (this.gt5ArmDrones.length === 0) {
              this.pGt5ArmsDetached = true;
              this.gt5ArmDrones = (['left', 'right'] as const).map((side) => ({
                id: this.nextGt5ArmDroneId++,
                side,
                x: this.px,
                y: this.py,
                vx: 0,
                vy: 0,
                hp: 70,
                maxHp: 70,
                radius: 46,
                angle: this.pAngle,
                hitFlash: 0,
                laserTick: 0,
                laserSfx: 0,
                firing: true,
                aimX: target.x,
                aimY: target.y,
              }));
            }
            const awayFromPlayer = Math.atan2(target.y - this.py, target.x - this.px);
            const armDist = target.radius + 110;
            this.gt5ArmDrones.forEach((d, idx) => {
              const sideSpread = idx === 0 ? -0.45 : 0.45;
              d.x = Math.max(40, Math.min(ARENA_W - 40, target.x + Math.cos(awayFromPlayer + sideSpread) * armDist));
              d.y = Math.max(40, Math.min(ARENA_H - 40, target.y + Math.sin(awayFromPlayer + sideSpread) * armDist));
              d.angle = Math.atan2(target.y - d.y, target.x - d.x);
              d.firing = true;
              d.aimX = target.x;
              d.aimY = target.y;
            });
            this.damageTarget(target.key, 200, 0, 0, '#fb923c', true);
            this.spawnBurst(target.x, target.y, '#fde047', 16);
            this.spawnFloatingText(target.x, target.y - target.radius - 22, '🦾 РУКИ СЗАДИ -200!', '#fb923c', true);
          }
        } else if (elapsed >= 3.05 && this.pGt5MissMeStage === 4) {
          this.pGt5MissMeStage = 5;
          this.pGt5ArmsDetached = false;
          this.gt5ArmDrones = [];
          this.pGt5ArmTimer = 0;
          this.activeBossArmDroneTarget = null;
          this.gt5NormalCooldowns[5] = 20.0;
          if (!this.pGt5BattleMode) this.cooldowns = [...this.gt5NormalCooldowns];
          this.sfx.shield();
          this.spawnBurst(this.px, this.py, '#fbbf24', 14);
        } else if (elapsed >= 3.65 && this.pGt5MissMeStage === 5) {
          this.pGt5MissMeStage = 6;
          this.pAttackKind = 'gt5_punch';
          this.pSwing = 1;
          this.sfx.hammerHit();
          this.sfx.explosion(0.45);
          this.screenShake = Math.min(20, this.screenShake + 15);
          if (target) {
            const punchAng = Math.atan2(target.y - this.py, target.x - this.px);
            this.slashes.push({
              x: target.x - Math.cos(punchAng) * 28,
              y: target.y - Math.sin(punchAng) * 28,
              angle: punchAng,
              radius: 135,
              color: '#ef4444',
              isSmash: true,
              life: 0.28,
              maxLife: 0.28,
            });
            this.shockwaves.push({
              x: target.x,
              y: target.y,
              radius: 24,
              maxRadius: 280,
              color: '#ef4444',
              life: 0.45,
              maxLife: 0.45,
            });
            this.spawnBurst(target.x, target.y, '#ef4444', 28);
            this.damageTarget(
              target.key,
              700,
              Math.cos(punchAng) * 820,
              Math.sin(punchAng) * 820,
              '#ef4444'
            );
            this.spawnFloatingText(target.x, target.y - target.radius - 28, '💥 -700!', '#ef4444', true);
          }
        }

        if (this.pGt5MissMeTimer <= 0) {
          this.pGt5MissMeTargetKey = null;
          this.pGt5MissMeStage = 0;
          this.pGt5ArmsDetached = false;
          this.gt5ArmDrones = [];
          this.pGt5ArmTimer = 0;
          this.activeBossArmDroneTarget = null;
          this.gt5NormalCooldowns[5] = Math.max(this.gt5NormalCooldowns[5], 20.0);
          if (!this.pGt5BattleMode) this.cooldowns = [...this.gt5NormalCooldowns];
        }
      }
    }

    if (this.drillFissures.length > 0) {
      for (let i = this.drillFissures.length - 1; i >= 0; i--) {
        const f = this.drillFissures[i];
        f.life -= dt;
        f.tickTimer -= dt;
        if (Math.random() < 0.45) {
          const t = Math.random();
          const ex = f.x1 + (f.x2 - f.x1) * t + (Math.random() - 0.5) * 26;
          const ey = f.y1 + (f.y2 - f.y1) * t + (Math.random() - 0.5) * 26;
          this.addParticle({
            x: ex,
            y: ey,
            vx: (Math.random() - 0.5) * 24,
            vy: -28 - Math.random() * 32,
            size: 3 + Math.random() * 2.5,
            color: Math.random() > 0.4 ? '#fb923c' : '#fde047',
            life: 0.25,
            maxLife: 0.25,
          });
        }
        if (f.tickTimer <= 0) {
          f.tickTimer += 0.5;
          for (const target of this.getLivingTargets()) {
            const dist = this.pointToSegmentDist(target.x, target.y, f.x1, f.y1, f.x2, f.y2);
            if (dist <= 46 + target.radius * 0.7) {
              this.damageTarget(target.key, 5, 0, 0, '#fb923c');
            }
          }
          if (this.isInfiniteMode) {
            for (const b of this.infiniteBuildings) {
              if (!b.alive) continue;
              const dist = this.pointToSegmentDist(b.x, b.y, f.x1, f.y1, f.x2, f.y2);
              if (dist <= 46 + Math.max(b.width, b.height) * 0.42) {
                this.damageBuilding(b, 5, b.x, b.y);
              }
            }
          }
        }
        if (f.life <= 0) {
          this.drillFissures.splice(i, 1);
        }
      }
    }

    if (this.charId === 'drillman') {
      if (this.pDrillCoreBeamTimer > 0) {
        this.pDrillCoreBeamTimer = Math.max(0, this.pDrillCoreBeamTimer - dt);
        this.pCastAnim = Math.max(this.pCastAnim, 0.75);
        this.pAttackKind = 'drill_core_beam';
      }
      if (this.pDrillPunchTimer > 0) {
        this.pDrillPunchTimer = Math.max(0, this.pDrillPunchTimer - dt);
        this.pDrillPunchAngle = this.pAngle;
        if (Math.random() < 0.7) {
          const punchAng = this.pDrillPunchAngle + (Math.random() - 0.5) * 0.7;
          this.addParticle({
            x: this.px + Math.cos(punchAng) * (this.pRadius + 24),
            y: this.py + Math.sin(punchAng) * (this.pRadius + 24),
            vx: Math.cos(punchAng) * (180 + Math.random() * 140),
            vy: Math.sin(punchAng) * (180 + Math.random() * 140),
            size: 4 + Math.random() * 3,
            color: Math.random() > 0.4 ? '#fb923c' : '#fde047',
            life: 0.22,
            maxLife: 0.22,
          });
        }
        this.pDrillPunchTick -= dt;
        while (this.pDrillPunchTick <= 0 && this.pDrillPunchTicksLeft > 0) {
          this.pDrillPunchTick += 0.1;
          this.pDrillPunchTicksLeft--;
          this.pSwing = 1;
          this.pAttackKind = 'drill_punch';
          this.sfx.punch();
          this.spawnMeleeSlash(this.pDrillPunchAngle, 134, '#f97316', 20, 85, false);
        }
      }
      if (this.pDrillBurrowTimer > 0) {
        this.pDrillBurrowTimer = Math.max(0, this.pDrillBurrowTimer - dt);
        this.pCastAnim = Math.max(this.pCastAnim, 0.45);
        this.pAttackKind = 'drill_burrow';
        if (Math.random() < 0.75) {
          const a = Math.random() * Math.PI * 2;
          const r = 10 + Math.random() * (this.pRadius * 0.8);
          this.addParticle({
            x: this.px + Math.cos(a) * r,
            y: this.py + Math.sin(a) * r,
            vx: Math.cos(a) * 65,
            vy: -35 - Math.random() * 45,
            size: 4.5 + Math.random() * 3,
            color: Math.random() > 0.45 ? '#92400e' : '#fb923c',
            life: 0.26,
            maxLife: 0.26,
          });
        }
        this.pDrillBurrowTick -= dt;
        if (this.pDrillBurrowTick <= 0) {
          this.pDrillBurrowTick += 0.25;
          const hitR = this.getPlayerHitRadius() + 26;
          for (const target of this.getLivingTargets()) {
            const dist = Math.hypot(target.x - this.px, target.y - this.py);
            if (dist <= hitR + target.radius) {
              const pushAng = Math.atan2(target.y - this.py, target.x - this.px);
              this.damageTarget(
                target.key,
                5,
                Math.cos(pushAng) * 45,
                Math.sin(pushAng) * 45,
                '#f97316'
              );
            }
          }
          this.damageBuildingsInRadius(this.px, this.py, hitR, 5);
        }
        if (this.pDrillBurrowTimer <= 0) {
          this.sfx.dash();
          this.spawnBurst(this.px, this.py, '#fb923c', 16);
          this.shockwaves.push({
            x: this.px,
            y: this.py,
            radius: 16,
            maxRadius: 115,
            color: '#fb923c',
            life: 0.28,
            maxLife: 0.28,
          });
          this.spawnFloatingText(this.px, this.py - 64, '⛏️ НА ПОВЕРХНОСТИ!', '#fb923c');
        }
      }
    }

    if (this.charId === 'watchman_tvman') {
      if (this.pWmTvBlasterAnim > 0) {
        this.pWmTvBlasterAnim = Math.max(0, this.pWmTvBlasterAnim - dt * 2.8);
      }
      if (this.pWmTvCoreBeamTimer > 0) {
        this.pWmTvCoreBeamTimer = Math.max(0, this.pWmTvCoreBeamTimer - dt);
        this.pCastAnim = Math.max(this.pCastAnim, 0.72);
        this.pAttackKind = 'wm_tv_core_beam';
        this.pWmTvCoreBeamSfx -= dt;
        if (this.pWmTvCoreBeamSfx <= 0 && this.pWmTvCoreBeamTimer > 0.25) {
          this.pWmTvCoreBeamSfx = 0.85;
          this.sfx.laser(0.95);
        }
      }
      if (this.pWmTvSlamTimer > 0) {
        this.pWmTvSlamTimer = Math.max(0, this.pWmTvSlamTimer - dt);
        this.pAttackKind = 'wm_tv_sweep';
        this.pSwing = Math.max(this.pSwing, 0.35);
        currentSpeed *= 0.65;
        if (Math.random() < 0.7) {
          const ang = Math.random() * Math.PI * 2;
          const r = 18 + Math.random() * 44;
          this.addParticle({
            x: this.px + Math.cos(this.pWmTvSlamAngle) * (this.getPlayerHitRadius() * 0.95) + Math.cos(ang) * r,
            y: this.py + Math.sin(this.pWmTvSlamAngle) * (this.getPlayerHitRadius() * 0.95) + Math.sin(ang) * r,
            vx: Math.cos(ang) * 40,
            vy: -45 - Math.random() * 40,
            size: 4 + Math.random() * 3,
            color: Math.random() > 0.4 ? '#a855f7' : '#e879f9',
            life: 0.24,
            maxLife: 0.24,
          });
        }
        if (this.pWmTvSlamTimer <= 0 && !this.pWmTvSlamTriggered) {
          this.pWmTvSlamTriggered = true;
          const hitDist = this.getPlayerHitRadius() * 1.1;
          const ix = Math.max(40, Math.min(ARENA_W - 40, this.px + Math.cos(this.pWmTvSlamAngle) * hitDist));
          const iy = Math.max(40, Math.min(ARENA_H - 40, this.py + Math.sin(this.pWmTvSlamAngle) * hitDist));
          const blastRadius = 235;
          this.sfx.hammerHit();
          this.sfx.explosion(0.45);
          this.screenShake = Math.min(20, this.screenShake + 14);
          this.shockwaves.push({
            x: ix,
            y: iy,
            radius: 26,
            maxRadius: blastRadius + 30,
            color: '#a855f7',
            life: 0.45,
            maxLife: 0.45,
          });
          this.shockwaves.push({
            x: ix,
            y: iy,
            radius: 16,
            maxRadius: blastRadius * 0.72,
            color: '#f3e8ff',
            life: 0.32,
            maxLife: 0.32,
          });
          this.spawnBurst(ix, iy, '#c084fc', 28);
          this.spawnFloatingText(ix, iy - 54, '💥 ВЗРЫВ МЕЧА 900!', '#e879f9', true);
          for (const t of this.getLivingTargets()) {
            const dist = Math.hypot(t.x - ix, t.y - iy);
            const distSelf = Math.hypot(t.x - this.px, t.y - this.py);
            if (dist <= blastRadius + t.radius || distSelf <= blastRadius * 0.8 + t.radius) {
              const ang = Math.atan2(t.y - iy, t.x - ix);
              this.damageTarget(t.key, 900, Math.cos(ang) * 620, Math.sin(ang) * 620, '#a855f7');
            }
          }
          this.damageBuildingsInRadius(ix, iy, blastRadius, 900);
        }
      }
      if (this.pWmTvRedScreenTimer > 0) {
        this.pWmTvRedScreenTimer = Math.max(0, this.pWmTvRedScreenTimer - dt);
        this.pWmTvRedScreenTick -= dt;
        if (this.pWmTvRedScreenTick <= 0) {
          this.pWmTvRedScreenTick += 0.5;
          for (const t of this.getLivingTargets()) {
            this.damageTarget(t.key, 37.5, 0, 0, '#ef4444', false, { isScreen: true });
            this.spawnFloatingText(t.x, t.y - t.radius - 18, '75/с RED', '#ef4444');
          }
          this.damageBuildingsInRadius(this.px, this.py, 1500, 37.5);
          if (this.isPvpMode) {
            this.onPvpEvent?.({
              kind: 'pvp_slow',
              factor: 0,
              duration: 0.6,
            });
          }
        }
      }
    }

    if (this.charId === 'jeffrey') {
      if (this.pJeffreyStompTimer > 0) {
        this.pJeffreyStompTimer = Math.max(0, this.pJeffreyStompTimer - dt);
        this.pAttackKind = 'jeffrey_stomp';
        this.pCastAnim = Math.max(this.pCastAnim, 0.55);
        currentSpeed *= 0.65;
        if (Math.random() < 0.72) {
          const ang = Math.random() * Math.PI * 2;
          const r = 18 + Math.random() * 48;
          this.addParticle({
            x: this.px + Math.cos(ang) * r,
            y: this.py + this.pRadius * 0.55 + Math.sin(ang) * 18,
            vx: Math.cos(ang) * 45,
            vy: -35 - Math.random() * 45,
            size: 4.5 + Math.random() * 3,
            color: Math.random() > 0.35 ? '#a855f7' : '#e879f9',
            life: 0.24,
            maxLife: 0.24,
          });
        }
        if (this.pJeffreyStompTimer <= 0 && !this.pJeffreyStompHit) {
          this.pJeffreyStompHit = true;
          this.pSwing = 1;
          const stompR = 360;
          this.sfx.hammerHit();
          this.sfx.explosion(0.45);
          this.screenShake = Math.min(22, this.screenShake + 16);
          this.shockwaves.push({
            x: this.px,
            y: this.py,
            radius: 28,
            maxRadius: stompR + 40,
            color: '#a855f7',
            life: 0.45,
            maxLife: 0.45,
          });
          this.shockwaves.push({
            x: this.px,
            y: this.py,
            radius: 18,
            maxRadius: stompR * 0.72,
            color: '#f3e8ff',
            life: 0.32,
            maxLife: 0.32,
          });
          this.spawnBurst(this.px, this.py, '#c084fc', 32);
          this.spawnFloatingText(this.px, this.py - 84, '🦶 СТОМП 700!', '#d8b4fe', true);
          for (const t of this.getLivingTargets()) {
            const dist = Math.hypot(t.x - this.px, t.y - this.py);
            if (dist <= stompR + t.radius) {
              const ang = Math.atan2(t.y - this.py, t.x - this.px);
              this.damageTarget(t.key, 700, Math.cos(ang) * 620, Math.sin(ang) * 620, '#a855f7');
            }
          }
          this.damageBuildingsInRadius(this.px, this.py, stompR, 700);
        }
      }
      if (this.pJeffreyClawLasersTimer > 0) {
        this.pJeffreyClawLasersTimer = Math.max(0, this.pJeffreyClawLasersTimer - dt);
        this.pCastAnim = Math.max(this.pCastAnim, 0.72);
        this.pAttackKind = 'jeffrey_claw_lasers';
        this.pJeffreyClawLasersSfx -= dt;
        if (this.pJeffreyClawLasersSfx <= 0 && this.pJeffreyClawLasersTimer > 0.25) {
          this.pJeffreyClawLasersSfx = 0.85;
          this.sfx.laser(0.95);
        }
      }
      if (this.pJeffreyInterfTimer > 0) {
        this.pJeffreyInterfTimer = Math.max(0, this.pJeffreyInterfTimer - dt);
        this.pAttackKind = 'jeffrey_interference';
        this.pCastAnim = Math.max(this.pCastAnim, 0.9);
        currentSpeed *= 0.4;
        const elapsed = 2.8 - this.pJeffreyInterfTimer;
        if (elapsed >= 0.45 && !this.pJeffreyInterfFlickerDone) {
          this.pJeffreyInterfFlickerDone = true;
          this.pJeffreyVoidTimer = 15.0;
          const targets = this.getLivingTargets();
          const lock = targets.length > 0 ? this.getNearestLivingTarget() : null;
          if (lock) {
            const angToLock = Math.atan2(lock.y - this.py, lock.x - this.px);
            const stopDist = lock.radius + this.getPlayerHitRadius() + 26;
            const pad = this.pRadius + 28;
            this.px = Math.max(pad, Math.min(ARENA_W - pad, lock.x - Math.cos(angToLock) * stopDist));
            this.py = Math.max(pad, Math.min(ARENA_H - pad, lock.y - Math.sin(angToLock) * stopDist));
            this.pAngle = Math.atan2(lock.y - this.py, lock.x - this.px);
          }
          this.sfx.teleport();
          this.spawnBurst(this.px, this.py, '#a855f7', 28);
          this.shockwaves.push({
            x: this.px,
            y: this.py,
            radius: 24,
            maxRadius: 280,
            color: '#9333ea',
            life: 0.42,
            maxLife: 0.42,
          });
          this.spawnFloatingText(this.px, this.py - 88, '🌌 ЧЁРНОЕ ИЗМЕРЕНИЕ (15с)!', '#c084fc', true);
        }
        if (elapsed >= 1.65 && !this.pJeffreyInterfStrikeDone) {
          this.pJeffreyInterfStrikeDone = true;
          this.pSwing = 1.0;
          this.sfx.hammerHit();
          this.sfx.explosion(0.75);
          this.screenShake = Math.min(26, this.screenShake + 22);
          const strikeX = this.px + Math.cos(this.pAngle) * (this.getPlayerHitRadius() * 0.9);
          const strikeY = this.py + Math.sin(this.pAngle) * (this.getPlayerHitRadius() * 0.9);
          this.shockwaves.push({
            x: strikeX,
            y: strikeY,
            radius: 30,
            maxRadius: 480,
            color: '#a855f7',
            life: 0.58,
            maxLife: 0.58,
          });
          this.shockwaves.push({
            x: strikeX,
            y: strikeY,
            radius: 22,
            maxRadius: 340,
            color: '#ef4444',
            life: 0.45,
            maxLife: 0.45,
          });
          this.shockwaves.push({
            x: strikeX,
            y: strikeY,
            radius: 16,
            maxRadius: 210,
            color: '#ffffff',
            life: 0.34,
            maxLife: 0.34,
          });
          this.spawnBurst(strikeX, strikeY, '#a855f7', 42);
          this.spawnBurst(strikeX, strikeY, '#f43f5e', 26);
          this.spawnBurst(strikeX, strikeY, '#ffffff', 22);
          this.spawnFloatingText(strikeX, strikeY - 76, '💥 УДАР ДВУМЯ РУКАМИ! -2000', '#e879f9', true);
          for (const t of this.getLivingTargets()) {
            const dist = Math.hypot(t.x - strikeX, t.y - strikeY);
            const distSelf = Math.hypot(t.x - this.px, t.y - this.py);
            if (dist <= 320 + t.radius || distSelf <= 280 + t.radius) {
              const ang = Math.atan2(t.y - this.py, t.x - this.px);
              this.damageTarget(
                t.key,
                2000,
                Math.cos(ang) * 860,
                Math.sin(ang) * 860,
                '#c084fc',
                false,
                { bypassJeffreyVoidMult: true }
              );
            }
          }
          this.damageBuildingsInRadius(strikeX, strikeY, 340, 2000);
        }
      }
    }

    if (this.charId === 'astro_speakerman') {
      if (this.pAstroBlasterAnim > 0) {
        this.pAstroBlasterAnim = Math.max(0, this.pAstroBlasterAnim - dt * 2.8);
      }
      if (this.pAstroSpearMissingTimer > 0) {
        this.pAstroSpearMissingTimer = Math.max(0, this.pAstroSpearMissingTimer - dt);
        if (this.pAstroSpearMissingTimer <= 0) {
          this.spawnFloatingText(this.px, this.py - 70, '🔱 КОПЬЁ ВЕРНУЛОСЬ!', '#f87171');
        }
      }
      if (this.pAstroCoreBeamTimer > 0) {
        this.pAstroCoreBeamTimer = Math.max(0, this.pAstroCoreBeamTimer - dt);
        this.pCastAnim = Math.max(this.pCastAnim, 0.72);
        this.pAttackKind = 'astro_core';
        this.pAstroCoreBeamSfx -= dt;
        if (this.pAstroCoreBeamSfx <= 0 && this.pAstroCoreBeamTimer > 0.25) {
          this.pAstroCoreBeamSfx = 0.85;
          this.sfx.laser(0.8);
        }
        if (this.pAstroCoreBeamTimer <= 0) {
          this.stopAstroCoreBeam(true);
        }
      }
      if (this.pAstroAirShotTimer > 0) {
        this.pAstroAirShotTimer = Math.max(0, this.pAstroAirShotTimer - dt);
        this.pAttackKind = 'astro_air_shot';
        this.pCastAnim = Math.max(this.pCastAnim, 0.85);
        currentSpeed *= 0.42;
        const elapsed = 1.65 - this.pAstroAirShotTimer;
        if (Math.random() < 0.7) {
          const spAng = Math.random() * Math.PI * 2;
          this.addParticle({
            x: this.px + Math.cos(spAng) * 28,
            y: this.py + Math.sin(spAng) * 22,
            vx: Math.cos(spAng) * 70,
            vy: Math.sin(spAng) * 70 - 30,
            size: 4.5,
            color: Math.random() > 0.4 ? '#ef4444' : '#fca5a5',
            life: 0.22,
            maxLife: 0.22,
          });
        }
        if (elapsed >= 0.75 && !this.pAstroAirShotFired) {
          this.pAstroAirShotFired = true;
          this.pAstroBlasterAnim = 1;
          const opts = this.getPlayerSpriteOpts();
          const origins = getHeroLaserWorldOrigins(
            'astro_speakerman',
            this.px,
            this.py,
            this.pRadius * this.pScaleMultiplier,
            opts
          );
          const muzzle = origins[0] ?? this.getPlayerCorePos();
          const shotAng = this.autoAim ? Math.atan2(nearest.y - muzzle.y, nearest.x - muzzle.x) : this.pAngle;
          const xp = getCharacterMasteryXp('astro_speakerman', this.charMastery);
          const orbDmg = hasMasteryPerk('astro_speakerman', xp, 500) ? 950 : 750;
          this.sfx.orb();
          this.sfx.explosion(0.32);
          this.screenShake = Math.min(18, this.screenShake + 10);
          this.pushPlayerProjectile({
            fromPlayer: true,
            x: muzzle.x + Math.cos(shotAng) * 18,
            y: muzzle.y + Math.sin(shotAng) * 18,
            vx: Math.cos(shotAng) * 440,
            vy: Math.sin(shotAng) * 440,
            radius: 26,
            damage: orbDmg,
            knockback: 460,
            color: '#ef4444',
            coreColor: '#fee2e2',
            life: 3.4,
            splashRadius: 120,
            kind: 'orb',
            astroRedScreenOnHit: true,
          });
          this.pvx = -Math.cos(shotAng) * 760;
          this.pvy = -Math.sin(shotAng) * 760;
          this.spawnBurst(muzzle.x, muzzle.y, '#ef4444', 18);
          this.shockwaves.push({
            x: muzzle.x,
            y: muzzle.y,
            radius: 18,
            maxRadius: 165,
            color: '#ef4444',
            life: 0.34,
            maxLife: 0.34,
          });
          this.spawnFloatingText(this.px, this.py - 84, `🌀 ВЫСТРЕЛ В ВОЗДУХЕ (${orbDmg})!`, '#f87171', true);
        }
      }
      if (this.pAstroSoundBlastTimer > 0) {
        this.pAstroSoundBlastTimer = Math.max(0, this.pAstroSoundBlastTimer - dt);
        currentSpeed = 0;
        this.pvx = 0;
        this.pvy = 0;
        this.pAngle = this.pAstroSoundBlastAngle;
        this.pAttackKind = 'astro_speakers';
        this.pCastAnim = 1;
        if (!this.pAstroSoundBlastTriggered && this.pAstroSoundBlastTimer <= 2.5) {
          this.pAstroSoundBlastTriggered = true;
          this.pAstroSoundBlastTick = 0;
          this.sfx.utsmSoundWave();
          this.screenShake = Math.min(20, this.screenShake + 13);
          this.shockwaves.push({
            x: this.px + Math.cos(this.pAstroSoundBlastAngle) * 32,
            y: this.py + Math.sin(this.pAstroSoundBlastAngle) * 32,
            radius: 20,
            maxRadius: 240,
            color: '#ef4444',
            life: 0.4,
            maxLife: 0.4,
          });
          this.spawnFloatingText(this.px, this.py - 68, '🔊 АСТРО КРИК (×1.5)!', '#ef4444', true);
          if (this.isPvpMode) {
            this.onPvpEvent?.({
              kind: 'pvp_slow',
              factor: 0,
              duration: 2.5,
            });
          }
        }
        if (this.pAstroSoundBlastTriggered) {
          const dirX = Math.cos(this.pAstroSoundBlastAngle);
          const dirY = Math.sin(this.pAstroSoundBlastAngle);
          const blastLength = 640;
          const blastHalfWidth = 115;
          if (Math.random() < 0.55) {
            const distP = 35 + Math.random() * 140;
            const perp = (Math.random() - 0.5) * blastHalfWidth * 1.1;
            this.addParticle({
              x: this.px + dirX * distP - dirY * perp,
              y: this.py + dirY * distP + dirX * perp,
              vx: dirX * 520,
              vy: dirY * 520,
              size: 5.5,
              color: Math.random() > 0.35 ? '#ef4444' : '#fecaca',
              life: 0.34,
              maxLife: 0.34,
            });
          }
          for (const t of this.getLivingTargets()) {
            const rx = t.x - this.px;
            const ry = t.y - this.py;
            const along = rx * dirX + ry * dirY;
            const perpDist = Math.abs(-rx * dirY + ry * dirX);
            if (along >= -t.radius * 0.4 && along <= blastLength + t.radius && perpDist <= blastHalfWidth + t.radius) {
              const push = 62 * dt;
              if (t.key === 'ally') {
                const apad = this.allyRadius + 24;
                this.allyEx = Math.max(apad, Math.min(ARENA_W - apad, this.allyEx + dirX * push));
                this.allyEy = Math.max(apad, Math.min(ARENA_H - apad, this.allyEy + dirY * push));
              } else if (t.key === 'main') {
                const bpad = this.eRadius + 24;
                this.ex = Math.max(bpad, Math.min(ARENA_W - bpad, this.ex + dirX * push));
                this.ey = Math.max(bpad, Math.min(ARENA_H - bpad, this.ey + dirY * push));
              }
            }
          }
          this.pAstroSoundBlastTick -= dt;
          if (this.pAstroSoundBlastTick <= 0) {
            this.pAstroSoundBlastTick = 0.2;
            for (const t of this.getLivingTargets()) {
              const rx = t.x - this.px;
              const ry = t.y - this.py;
              const along = rx * dirX + ry * dirY;
              const perpDist = Math.abs(-rx * dirY + ry * dirX);
              if (along >= -t.radius * 0.4 && along <= blastLength + t.radius && perpDist <= blastHalfWidth + t.radius) {
                this.damageTarget(t.key, 69, dirX * 55, dirY * 55, '#fb7185');
              }
            }
          }
        }
      }
      if (this.pAstroDropKickTimer > 0) {
        this.pAstroDropKickTimer = Math.max(0, this.pAstroDropKickTimer - dt);
        this.pAttackKind = 'astro_drop_kick';
        this.pSwing = 1;
        currentSpeed = 0;
        const elapsed = 0.72 - this.pAstroDropKickTimer;
        if (elapsed < 0.28) {
          this.px -= Math.cos(this.pAstroDropKickAngle) * 520 * dt;
          this.py -= Math.sin(this.pAstroDropKickAngle) * 520 * dt;
        } else {
          this.px += Math.cos(this.pAstroDropKickAngle) * 1180 * dt;
          this.py += Math.sin(this.pAstroDropKickAngle) * 1180 * dt;
          this.afterimages.push({
            kind: 'hero',
            x: this.px,
            y: this.py,
            angle: this.pAngle,
            life: 0.16,
            maxLife: 0.16,
          });
          if (!this.pAstroDropKickHitDone) {
            const kickRange = this.getPlayerHitRadius() + 58;
            let hitAny = false;
            for (const t of this.getLivingTargets()) {
              if (Math.hypot(t.x - this.px, t.y - this.py) <= kickRange + t.radius) {
                hitAny = true;
                const ang = Math.atan2(t.y - this.py, t.x - this.px);
                this.damageTarget(t.key, 150, Math.cos(ang) * 780, Math.sin(ang) * 780, '#f97316');
                if (!this.isPvpMode) {
                  if (t.key === 'ally') {
                    this.allyGeneralStunTimer = Math.max(this.allyGeneralStunTimer, 2.0);
                  } else if (t.key === 'main') {
                    this.eGeneralStunTimer = Math.max(this.eGeneralStunTimer, 2.0);
                  } else if (t.key.startsWith('inf:')) {
                    const infId = t.key.slice(4);
                    const en = this.infiniteEnemies.find((e) => e.id === infId);
                    if (en) en.stunTimer = Math.max(en.stunTimer ?? 0, 2.0);
                  }
                } else {
                  this.onPvpEvent?.({
                    kind: 'pvp_slow',
                    factor: 0,
                    duration: 2.0,
                  });
                }
              }
            }
            if (hitAny || this.pAstroDropKickTimer <= 0.04) {
              this.pAstroDropKickHitDone = true;
              if (hitAny) {
                this.sfx.hammerHit();
                this.sfx.explosion(0.32);
                this.screenShake = Math.min(18, this.screenShake + 12);
                this.shockwaves.push({
                  x: this.px + Math.cos(this.pAstroDropKickAngle) * 32,
                  y: this.py + Math.sin(this.pAstroDropKickAngle) * 32,
                  radius: 18,
                  maxRadius: 175,
                  color: '#f97316',
                  life: 0.34,
                  maxLife: 0.34,
                });
                this.spawnBurst(this.px, this.py, '#f97316', 20);
                this.spawnFloatingText(this.px, this.py - 76, '🦵 ДРОП КИК! (150 + СТАН 2с)', '#fb923c', true);
                this.pAstroDropKickTimer = 0;
              }
            }
          }
        }
      }
      if (this.pAstroReflectActive) {
        currentSpeed *= 0.65;
        this.pAttackKind = 'astro_reflect';
        this.pCastAnim = Math.max(this.pCastAnim, 0.55);
        this.pAstroReflectTimer -= dt;
        if (Math.random() < 0.42) {
          const ang = Math.random() * Math.PI * 2;
          const r = this.getPlayerHitRadius() * 1.9;
          this.addParticle({
            x: this.px + Math.cos(ang) * r,
            y: this.py + Math.sin(ang) * r,
            vx: -Math.sin(ang) * 75,
            vy: Math.cos(ang) * 75,
            size: 4,
            color: Math.random() > 0.4 ? '#ef4444' : '#fecaca',
            life: 0.22,
            maxLife: 0.22,
          });
        }
        if (this.pAstroReflectTimer <= 0) {
          this.releaseAstroReflect(true);
        }
      }
    }

    if (this.charId === 'jeffrey') {
      if (this.pJeffreyStompTimer > 0) {
        this.pJeffreyStompTimer = Math.max(0, this.pJeffreyStompTimer - dt);
        this.pAttackKind = 'jeffrey_stomp';
        this.pCastAnim = Math.max(this.pCastAnim, 0.55);
        currentSpeed *= 0.65;
        if (Math.random() < 0.72) {
          const ang = Math.random() * Math.PI * 2;
          const r = 18 + Math.random() * 48;
          this.addParticle({
            x: this.px + Math.cos(ang) * r,
            y: this.py + this.pRadius * 0.55 + Math.sin(ang) * 18,
            vx: Math.cos(ang) * 45,
            vy: -35 - Math.random() * 45,
            size: 4.5 + Math.random() * 3,
            color: Math.random() > 0.35 ? '#a855f7' : '#e879f9',
            life: 0.24,
            maxLife: 0.24,
          });
        }
        if (this.pJeffreyStompTimer <= 0 && !this.pJeffreyStompHit) {
          this.pJeffreyStompHit = true;
          this.pSwing = 1;
          const stompR = 360;
          this.sfx.hammerHit();
          this.sfx.explosion(0.45);
          this.screenShake = Math.min(22, this.screenShake + 16);
          this.shockwaves.push({
            x: this.px,
            y: this.py,
            radius: 28,
            maxRadius: stompR + 40,
            color: '#a855f7',
            life: 0.45,
            maxLife: 0.45,
          });
          this.shockwaves.push({
            x: this.px,
            y: this.py,
            radius: 18,
            maxRadius: stompR * 0.72,
            color: '#f3e8ff',
            life: 0.32,
            maxLife: 0.32,
          });
          this.spawnBurst(this.px, this.py, '#c084fc', 32);
          this.spawnFloatingText(this.px, this.py - 84, '🦶 СТОМП 700!', '#d8b4fe', true);
          for (const t of this.getLivingTargets()) {
            const dist = Math.hypot(t.x - this.px, t.y - this.py);
            if (dist <= stompR + t.radius) {
              const ang = Math.atan2(t.y - this.py, t.x - this.px);
              this.damageTarget(t.key, 700, Math.cos(ang) * 620, Math.sin(ang) * 620, '#a855f7');
            }
          }
          this.damageBuildingsInRadius(this.px, this.py, stompR, 700);
        }
      }
      if (this.pJeffreyClawLasersTimer > 0) {
        this.pJeffreyClawLasersTimer = Math.max(0, this.pJeffreyClawLasersTimer - dt);
        this.pCastAnim = Math.max(this.pCastAnim, 0.72);
        this.pAttackKind = 'jeffrey_claw_lasers';
        this.pJeffreyClawLasersSfx -= dt;
        if (this.pJeffreyClawLasersSfx <= 0 && this.pJeffreyClawLasersTimer > 0.25) {
          this.pJeffreyClawLasersSfx = 0.85;
          this.sfx.laser(0.95);
        }
      }
      if (this.pJeffreyInterfTimer > 0) {
        this.pJeffreyInterfTimer = Math.max(0, this.pJeffreyInterfTimer - dt);
        this.pAttackKind = 'jeffrey_interference';
        this.pCastAnim = Math.max(this.pCastAnim, 0.9);
        currentSpeed *= 0.4;
        const elapsed = 2.8 - this.pJeffreyInterfTimer;
        if (elapsed >= 0.45 && !this.pJeffreyInterfFlickerDone) {
          this.pJeffreyInterfFlickerDone = true;
          this.pJeffreyVoidTimer = 15.0;
          const targets = this.getLivingTargets();
          const lock = targets.length > 0 ? this.getNearestLivingTarget() : null;
          if (lock) {
            const angToLock = Math.atan2(lock.y - this.py, lock.x - this.px);
            const stopDist = lock.radius + this.getPlayerHitRadius() + 26;
            const pad = this.pRadius + 28;
            this.px = Math.max(pad, Math.min(ARENA_W - pad, lock.x - Math.cos(angToLock) * stopDist));
            this.py = Math.max(pad, Math.min(ARENA_H - pad, lock.y - Math.sin(angToLock) * stopDist));
            this.pAngle = Math.atan2(lock.y - this.py, lock.x - this.px);
          }
          this.sfx.teleport();
          this.spawnBurst(this.px, this.py, '#a855f7', 28);
          this.shockwaves.push({
            x: this.px,
            y: this.py,
            radius: 24,
            maxRadius: 280,
            color: '#9333ea',
            life: 0.42,
            maxLife: 0.42,
          });
          this.spawnFloatingText(this.px, this.py - 88, '🌌 ЧЁРНОЕ ИЗМЕРЕНИЕ (15с)!', '#c084fc', true);
        }
        if (elapsed >= 1.65 && !this.pJeffreyInterfStrikeDone) {
          this.pJeffreyInterfStrikeDone = true;
          this.pSwing = 1.0;
          this.sfx.hammerHit();
          this.sfx.explosion(0.75);
          this.screenShake = Math.min(26, this.screenShake + 22);
          const strikeX = this.px + Math.cos(this.pAngle) * (this.getPlayerHitRadius() * 0.9);
          const strikeY = this.py + Math.sin(this.pAngle) * (this.getPlayerHitRadius() * 0.9);
          this.shockwaves.push({
            x: strikeX,
            y: strikeY,
            radius: 30,
            maxRadius: 480,
            color: '#a855f7',
            life: 0.58,
            maxLife: 0.58,
          });
          this.shockwaves.push({
            x: strikeX,
            y: strikeY,
            radius: 22,
            maxRadius: 340,
            color: '#ef4444',
            life: 0.45,
            maxLife: 0.45,
          });
          this.shockwaves.push({
            x: strikeX,
            y: strikeY,
            radius: 16,
            maxRadius: 210,
            color: '#ffffff',
            life: 0.34,
            maxLife: 0.34,
          });
          this.spawnBurst(strikeX, strikeY, '#a855f7', 42);
          this.spawnBurst(strikeX, strikeY, '#f43f5e', 26);
          this.spawnBurst(strikeX, strikeY, '#ffffff', 22);
          this.spawnFloatingText(strikeX, strikeY - 76, '💥 УДАР ДВУМЯ РУКАМИ! -2000', '#e879f9', true);
          for (const t of this.getLivingTargets()) {
            const dist = Math.hypot(t.x - strikeX, t.y - strikeY);
            const distSelf = Math.hypot(t.x - this.px, t.y - this.py);
            if (dist <= 320 + t.radius || distSelf <= 280 + t.radius) {
              const ang = Math.atan2(t.y - this.py, t.x - this.px);
              this.damageTarget(
                t.key,
                2000,
                Math.cos(ang) * 860,
                Math.sin(ang) * 860,
                '#c084fc',
                false,
                { bypassJeffreyVoidMult: true }
              );
            }
          }
          this.damageBuildingsInRadius(strikeX, strikeY, 340, 2000);
        }
      }
    }

    if (this.charId === 'astro_speakerman') {
      if (this.pAstroBlasterAnim > 0) {
        this.pAstroBlasterAnim = Math.max(0, this.pAstroBlasterAnim - dt * 2.8);
      }
      if (this.pAstroSpearMissingTimer > 0) {
        this.pAstroSpearMissingTimer = Math.max(0, this.pAstroSpearMissingTimer - dt);
        if (this.pAstroSpearMissingTimer <= 0) {
          this.spawnFloatingText(this.px, this.py - 70, '🔱 КОПЬЁ ВЕРНУЛОСЬ!', '#f87171');
        }
      }
      if (this.pAstroCoreBeamTimer > 0) {
        this.pAstroCoreBeamTimer = Math.max(0, this.pAstroCoreBeamTimer - dt);
        this.pCastAnim = Math.max(this.pCastAnim, 0.72);
        this.pAttackKind = 'astro_core';
        this.pAstroCoreBeamSfx -= dt;
        if (this.pAstroCoreBeamSfx <= 0 && this.pAstroCoreBeamTimer > 0.25) {
          this.pAstroCoreBeamSfx = 0.85;
          this.sfx.laser(0.8);
        }
        if (this.pAstroCoreBeamTimer <= 0) {
          this.stopAstroCoreBeam(true);
        }
      }
      if (this.pAstroAirShotTimer > 0) {
        this.pAstroAirShotTimer = Math.max(0, this.pAstroAirShotTimer - dt);
        this.pAttackKind = 'astro_air_shot';
        this.pCastAnim = Math.max(this.pCastAnim, 0.85);
        currentSpeed *= 0.42;
        const elapsed = 1.65 - this.pAstroAirShotTimer;
        if (Math.random() < 0.7) {
          const spAng = Math.random() * Math.PI * 2;
          this.addParticle({
            x: this.px + Math.cos(spAng) * 28,
            y: this.py + Math.sin(spAng) * 22,
            vx: Math.cos(spAng) * 70,
            vy: Math.sin(spAng) * 70 - 30,
            size: 4.5,
            color: Math.random() > 0.4 ? '#ef4444' : '#fca5a5',
            life: 0.22,
            maxLife: 0.22,
          });
        }
        if (elapsed >= 0.75 && !this.pAstroAirShotFired) {
          this.pAstroAirShotFired = true;
          this.pAstroBlasterAnim = 1;
          const opts = this.getPlayerSpriteOpts();
          const origins = getHeroLaserWorldOrigins(
            'astro_speakerman',
            this.px,
            this.py,
            this.pRadius * this.pScaleMultiplier,
            opts
          );
          const muzzle = origins[0] ?? this.getPlayerCorePos();
          const shotAng = this.autoAim ? Math.atan2(nearest.y - muzzle.y, nearest.x - muzzle.x) : this.pAngle;
          const xp = getCharacterMasteryXp('astro_speakerman', this.charMastery);
          const orbDmg = hasMasteryPerk('astro_speakerman', xp, 500) ? 950 : 750;
          this.sfx.orb();
          this.sfx.explosion(0.32);
          this.screenShake = Math.min(18, this.screenShake + 10);
          this.pushPlayerProjectile({
            fromPlayer: true,
            x: muzzle.x + Math.cos(shotAng) * 18,
            y: muzzle.y + Math.sin(shotAng) * 18,
            vx: Math.cos(shotAng) * 440,
            vy: Math.sin(shotAng) * 440,
            radius: 26,
            damage: orbDmg,
            knockback: 460,
            color: '#ef4444',
            coreColor: '#fee2e2',
            life: 3.4,
            splashRadius: 120,
            kind: 'orb',
            astroRedScreenOnHit: true,
          });
          this.pvx = -Math.cos(shotAng) * 760;
          this.pvy = -Math.sin(shotAng) * 760;
          this.spawnBurst(muzzle.x, muzzle.y, '#ef4444', 18);
          this.shockwaves.push({
            x: muzzle.x,
            y: muzzle.y,
            radius: 18,
            maxRadius: 165,
            color: '#ef4444',
            life: 0.34,
            maxLife: 0.34,
          });
          this.spawnFloatingText(this.px, this.py - 84, `🌀 ВЫСТРЕЛ В ВОЗДУХЕ (${orbDmg})!`, '#f87171', true);
        }
      }
      if (this.pAstroSoundBlastTimer > 0) {
        this.pAstroSoundBlastTimer = Math.max(0, this.pAstroSoundBlastTimer - dt);
        currentSpeed = 0;
        this.pvx = 0;
        this.pvy = 0;
        this.pAngle = this.pAstroSoundBlastAngle;
        this.pAttackKind = 'astro_speakers';
        this.pCastAnim = 1;
        if (!this.pAstroSoundBlastTriggered && this.pAstroSoundBlastTimer <= 2.5) {
          this.pAstroSoundBlastTriggered = true;
          this.pAstroSoundBlastTick = 0;
          this.sfx.utsmSoundWave();
          this.screenShake = Math.min(20, this.screenShake + 13);
          this.shockwaves.push({
            x: this.px + Math.cos(this.pAstroSoundBlastAngle) * 32,
            y: this.py + Math.sin(this.pAstroSoundBlastAngle) * 32,
            radius: 20,
            maxRadius: 240,
            color: '#ef4444',
            life: 0.4,
            maxLife: 0.4,
          });
          this.spawnFloatingText(this.px, this.py - 68, '🔊 АСТРО КРИК (×1.5)!', '#ef4444', true);
          if (this.isPvpMode) {
            this.onPvpEvent?.({
              kind: 'pvp_slow',
              factor: 0,
              duration: 2.5,
            });
          }
        }
        if (this.pAstroSoundBlastTriggered) {
          const dirX = Math.cos(this.pAstroSoundBlastAngle);
          const dirY = Math.sin(this.pAstroSoundBlastAngle);
          const blastLength = 640;
          const blastHalfWidth = 115;
          if (Math.random() < 0.55) {
            const distP = 35 + Math.random() * 140;
            const perp = (Math.random() - 0.5) * blastHalfWidth * 1.1;
            this.addParticle({
              x: this.px + dirX * distP - dirY * perp,
              y: this.py + dirY * distP + dirX * perp,
              vx: dirX * 520,
              vy: dirY * 520,
              size: 5.5,
              color: Math.random() > 0.35 ? '#ef4444' : '#fecaca',
              life: 0.34,
              maxLife: 0.34,
            });
          }
          for (const t of this.getLivingTargets()) {
            const rx = t.x - this.px;
            const ry = t.y - this.py;
            const along = rx * dirX + ry * dirY;
            const perpDist = Math.abs(-rx * dirY + ry * dirX);
            if (along >= -t.radius * 0.4 && along <= blastLength + t.radius && perpDist <= blastHalfWidth + t.radius) {
              const push = 62 * dt;
              if (t.key === 'ally') {
                const apad = this.allyRadius + 24;
                this.allyEx = Math.max(apad, Math.min(ARENA_W - apad, this.allyEx + dirX * push));
                this.allyEy = Math.max(apad, Math.min(ARENA_H - apad, this.allyEy + dirY * push));
              } else if (t.key === 'main') {
                const bpad = this.eRadius + 24;
                this.ex = Math.max(bpad, Math.min(ARENA_W - bpad, this.ex + dirX * push));
                this.ey = Math.max(bpad, Math.min(ARENA_H - bpad, this.ey + dirY * push));
              }
            }
          }
          this.pAstroSoundBlastTick -= dt;
          if (this.pAstroSoundBlastTick <= 0) {
            this.pAstroSoundBlastTick = 0.2;
            for (const t of this.getLivingTargets()) {
              const rx = t.x - this.px;
              const ry = t.y - this.py;
              const along = rx * dirX + ry * dirY;
              const perpDist = Math.abs(-rx * dirY + ry * dirX);
              if (along >= -t.radius * 0.4 && along <= blastLength + t.radius && perpDist <= blastHalfWidth + t.radius) {
                this.damageTarget(t.key, 69, dirX * 55, dirY * 55, '#fb7185');
              }
            }
          }
        }
      }
      if (this.pAstroDropKickTimer > 0) {
        this.pAstroDropKickTimer = Math.max(0, this.pAstroDropKickTimer - dt);
        this.pAttackKind = 'astro_drop_kick';
        this.pSwing = 1;
        currentSpeed = 0;
        const elapsed = 0.72 - this.pAstroDropKickTimer;
        if (elapsed < 0.28) {
          this.px -= Math.cos(this.pAstroDropKickAngle) * 520 * dt;
          this.py -= Math.sin(this.pAstroDropKickAngle) * 520 * dt;
        } else {
          this.px += Math.cos(this.pAstroDropKickAngle) * 1180 * dt;
          this.py += Math.sin(this.pAstroDropKickAngle) * 1180 * dt;
          this.afterimages.push({
            kind: 'hero',
            x: this.px,
            y: this.py,
            angle: this.pAngle,
            life: 0.16,
            maxLife: 0.16,
          });
          if (!this.pAstroDropKickHitDone) {
            const kickRange = this.getPlayerHitRadius() + 58;
            let hitAny = false;
            for (const t of this.getLivingTargets()) {
              if (Math.hypot(t.x - this.px, t.y - this.py) <= kickRange + t.radius) {
                hitAny = true;
                const ang = Math.atan2(t.y - this.py, t.x - this.px);
                this.damageTarget(t.key, 150, Math.cos(ang) * 780, Math.sin(ang) * 780, '#f97316');
                if (!this.isPvpMode) {
                  if (t.key === 'ally') {
                    this.allyGeneralStunTimer = Math.max(this.allyGeneralStunTimer, 2.0);
                  } else if (t.key === 'main') {
                    this.eGeneralStunTimer = Math.max(this.eGeneralStunTimer, 2.0);
                  } else if (t.key.startsWith('inf:')) {
                    const infId = t.key.slice(4);
                    const en = this.infiniteEnemies.find((e) => e.id === infId);
                    if (en) en.stunTimer = Math.max(en.stunTimer ?? 0, 2.0);
                  }
                } else {
                  this.onPvpEvent?.({
                    kind: 'pvp_slow',
                    factor: 0,
                    duration: 2.0,
                  });
                }
              }
            }
            if (hitAny || this.pAstroDropKickTimer <= 0.04) {
              this.pAstroDropKickHitDone = true;
              if (hitAny) {
                this.sfx.hammerHit();
                this.sfx.explosion(0.32);
                this.screenShake = Math.min(18, this.screenShake + 12);
                this.shockwaves.push({
                  x: this.px + Math.cos(this.pAstroDropKickAngle) * 32,
                  y: this.py + Math.sin(this.pAstroDropKickAngle) * 32,
                  radius: 18,
                  maxRadius: 175,
                  color: '#f97316',
                  life: 0.34,
                  maxLife: 0.34,
                });
                this.spawnBurst(this.px, this.py, '#f97316', 20);
                this.spawnFloatingText(this.px, this.py - 76, '🦵 ДРОП КИК! (150 + СТАН 2с)', '#fb923c', true);
                this.pAstroDropKickTimer = 0;
              }
            }
          }
        }
      }
      if (this.pAstroReflectActive) {
        currentSpeed *= 0.65;
        this.pAttackKind = 'astro_reflect';
        this.pCastAnim = Math.max(this.pCastAnim, 0.55);
        this.pAstroReflectTimer -= dt;
        if (Math.random() < 0.42) {
          const ang = Math.random() * Math.PI * 2;
          const r = this.getPlayerHitRadius() * 1.9;
          this.addParticle({
            x: this.px + Math.cos(ang) * r,
            y: this.py + Math.sin(ang) * r,
            vx: -Math.sin(ang) * 75,
            vy: Math.cos(ang) * 75,
            size: 4,
            color: Math.random() > 0.4 ? '#ef4444' : '#fecaca',
            life: 0.22,
            maxLife: 0.22,
          });
        }
        if (this.pAstroReflectTimer <= 0) {
          this.releaseAstroReflect(true);
        }
      }
    }

    if (this.isDoomPlayerLocked() || (this.charId === 'watchman_tvman' && this.pWmTvRedScreenTimer > 0)) {
      mx = 0;
      my = 0;
      currentSpeed = 0;
      this.pDashTimer = 0;
      this.pExecSlashLungeTimer = 0;
      this.pvx = 0;
      this.pvy = 0;
    }

    if (this.pDashTimer > 0) {
      this.pDashTimer -= dt;
      this.px += this.pDashVx * dt;
      this.py += this.pDashVy * dt;
      this.afterimages.push({
        kind: 'hero',
        x: this.px,
        y: this.py,
        angle: this.pAngle,
        life: 0.18,
        maxLife: 0.18,
      });
      if (Math.random() < 0.75) {
        this.addParticle({
          x: this.px,
          y: this.py,
          vx: (Math.random() - 0.5) * 50,
          vy: (Math.random() - 0.5) * 50,
          size: 7,
          color: hero.accentHex,
          life: 0.24,
          maxLife: 0.24,
        });
      }
    } else {
      if (this.pExecSlashLungeTimer > 0) {
        this.pExecSlashLungeTimer = Math.max(0, this.pExecSlashLungeTimer - dt);
        this.px += this.pExecSlashLungeVx * dt;
        this.py += this.pExecSlashLungeVy * dt;
      }
      this.px += (mx * currentSpeed + this.pvx) * dt;
      this.py += (my * currentSpeed + this.pvy) * dt;
      if (mag > 0.1) {
        if (this.charId === 'executioner') {
          const prevStep = Math.floor(this.pWalkPhase / Math.PI);
          const strideRate = this.pExecAstroSpeedTimer > 0 ? 18.5 : 14.5;
          this.pWalkPhase += dt * strideRate * Math.min(1, mag);
          const nextStep = Math.floor(this.pWalkPhase / Math.PI);
          if (prevStep !== nextStep) {
            this.shockwaves.push({
              x: this.px,
              y: this.py + this.pRadius * 0.96,
              radius: 10,
              maxRadius: this.pExecAstroSpeedTimer > 0 ? 58 : 44,
              color: this.pExecAstroSpeedTimer > 0 ? 'rgba(239, 68, 68, 0.72)' : 'rgba(220, 38, 38, 0.45)',
              life: 0.22,
              maxLife: 0.22,
            });
            for (let s = 0; s < (this.pExecAstroSpeedTimer > 0 ? 6 : 4); s++) {
              this.addParticle({
                x: this.px + (Math.random() - 0.5) * 24,
                y: this.py + this.pRadius * 0.98,
                vx: -mx * (60 + Math.random() * 55) + (Math.random() - 0.5) * 45,
                vy: -my * (60 + Math.random() * 55) - 18 - Math.random() * 20,
                size: 4 + Math.random() * 2.5,
                color: Math.random() > 0.45 ? '#ef4444' : 'rgba(148, 163, 184, 0.65)',
                life: 0.28,
                maxLife: 0.28,
              });
            }
          }
        } else {
          this.pWalkPhase += dt * 13 * Math.min(1, mag);
          this.pFootstepTimer -= dt;
          if (this.pFootstepTimer <= 0) {
            this.pFootstepTimer = 0.22;
            this.addParticle({
              x: this.px + (Math.random() - 0.5) * 18,
              y: this.py + this.pRadius * 0.95,
              vx: -mx * 35 + (Math.random() - 0.5) * 20,
              vy: -my * 35 - 10,
              size: 4.5,
              color: 'rgba(148, 163, 184, 0.45)',
              life: 0.28,
              maxLife: 0.28,
            });
          }
        }
      }
    }

    const damp = Math.pow(0.002, dt);
    this.pvx *= damp;
    this.pvy *= damp;

    if (this.pFlameTimer > 0) {
      this.pFlameTimer -= dt;
      this.pFlameTick -= dt;
      const flameAngle = this.pAngle;
      const core = this.getPlayerCorePos();
      for (let i = 0; i < 5; i++) {
        const spread = (Math.random() - 0.5) * 0.46;
        const spd = 360 + Math.random() * 190;
        this.addParticle({
          x: core.x + (Math.random() - 0.5) * 5,
          y: core.y + (Math.random() - 0.5) * 5,
          vx: Math.cos(flameAngle + spread) * spd,
          vy: Math.sin(flameAngle + spread) * spd,
          size: 8 + Math.random() * 6,
          color: Math.random() > 0.35 ? this.pFlameColor : '#e0f2fe',
          life: 0.38,
          maxLife: 0.38,
        });
      }
      if (this.pFlameTick <= 0) {
        this.pFlameTick = 0.16;
        for (const t of this.getLivingTargets()) {
          const dx = t.x - core.x;
          const dy = t.y - core.y;
          const dist = Math.hypot(dx, dy);
          if (dist <= 275 + t.radius) {
            const ang = Math.atan2(dy, dx);
            const diff = Math.abs(Math.atan2(Math.sin(ang - flameAngle), Math.cos(ang - flameAngle)));
            if (diff <= 0.62) {
              this.damageTarget(t.key, this.pFlameDmg, Math.cos(ang) * 55, Math.sin(ang) * 55, this.pFlameColor);
            }
          }
        }
      }
    }

    // Semi-Titan Mafia: toggleable Acid Spray (sprayer stream from both cannons, 70/sec = 7 per 0.1s)
    if (this.charId === 'mafia' && this.pMafiaAcidSprayActive && !(this.isCoopMode && this.coopDowned)) {
      this.pMafiaAcidSprayTick -= dt;
      this.pMafiaAcidSpraySfxTimer -= dt;
      const sprayAngle = this.pAngle;
      const hands = getHeroHandWorldPositions(
        this.charId,
        this.px,
        this.py,
        this.pRadius * this.pScaleMultiplier,
        this.getPlayerSpriteOpts()
      );
      for (let h = 0; h < 2; h++) {
        const muzzle = hands[h];
        for (let k = 0; k < 3; k++) {
          const spread = (Math.random() - 0.5) * 0.52;
          const spd = 440 + Math.random() * 290;
          const r = Math.random();
          this.addParticle({
            x: muzzle.x + (Math.random() - 0.5) * 4,
            y: muzzle.y + (Math.random() - 0.5) * 4,
            vx: Math.cos(sprayAngle + spread) * spd,
            vy: Math.sin(sprayAngle + spread) * spd,
            size: r > 0.6 ? 8 + Math.random() * 6 : 3.5 + Math.random() * 3.5,
            color: r > 0.65 ? '#bef264' : r > 0.25 ? '#84cc16' : '#22c55e',
            life: 0.32 + Math.random() * 0.18,
            maxLife: 0.48,
          });
        }
      }
      if (this.pMafiaAcidSpraySfxTimer <= 0) {
        this.pMafiaAcidSpraySfxTimer = 0.28;
        this.sfx.flame?.();
      }
      if (this.pMafiaAcidSprayTick <= 0) {
        this.pMafiaAcidSprayTick = 0.1;
        const originX = (hands[0].x + hands[1].x) * 0.5;
        const originY = (hands[0].y + hands[1].y) * 0.5;
        for (const t of this.getLivingTargets()) {
          const dx = t.x - originX;
          const dy = t.y - originY;
          const dist = Math.hypot(dx, dy);
          if (dist <= 340 + t.radius) {
            const ang = Math.atan2(dy, dx);
            const diff = Math.abs(Math.atan2(Math.sin(ang - sprayAngle), Math.cos(ang - sprayAngle)));
            if (diff <= 0.55 || dist <= t.radius + 36) {
              this.damageTarget(t.key, 7, Math.cos(ang) * 18, Math.sin(ang) * 18, '#84cc16');
              if (Math.random() < 0.45) {
                this.spawnBurst(
                  t.x + (Math.random() - 0.5) * t.radius * 0.6,
                  t.y + (Math.random() - 0.5) * t.radius * 0.6,
                  '#a3e635',
                  2
                );
              }
            }
          }
        }
      }
    }

    if (this.isInfiniteMode) {
      const resolved = this.resolveBuildingCollisions(this.px, this.py, this.getPlayerHitRadius());
      this.px = resolved.x;
      this.py = resolved.y;
    }

    const pad = this.pRadius + 24;
    this.px = Math.max(pad, Math.min(ARENA_W - pad, this.px));
    this.py = Math.max(pad, Math.min(ARENA_H - pad, this.py));
  }

  private updateBoss(dt: number) {
    if (this.isPvpMode) return;
    if (this.isSandboxMode && (this.sandboxEnemyKind === 'none' || this.sandboxEnemyKind === 'infinite_enemy')) return;
    if (this.isSandboxMode && (this.sandboxEnemyKind === 'dummy' || this.sandboxEnemyKind === 'hero_dummy')) {
      this.evx = 0;
      this.evy = 0;
      if (this.sandboxTimeStopped || this.pClockTimeStopTimer > 0 || this.eClockFreezeTimer > 0) {
        if (Math.random() < 0.2) {
          this.addParticle({
            x: this.ex + (Math.random() - 0.5) * this.eRadius * 1.4,
            y: this.ey + (Math.random() - 0.5) * this.eRadius * 1.4,
            vx: (Math.random() - 0.5) * 28,
            vy: (Math.random() - 0.5) * 28,
            size: 4,
            color: '#facc15',
            life: 0.2,
            maxLife: 0.2,
          });
        }
      }
      return;
    }
    const rawDt = dt;
    // Watch Man Of Doom cutscenes & finale phases always progress unblocked by time-stop/screens
    if (this.enemyId === 'watchman' && this.eDoomPhase !== 'combat') {
      this.updateWatchmanOfDoom(rawDt, 0);
      return;
    }
    if (
      this.enemyId === 'watchman' &&
      this.eDoomPhase === 'combat' &&
      this.eDoomSecretFight &&
      this.allyActive &&
      this.allyHp > 0
    ) {
      this.updateAllyDuchess(rawDt);
    }
    if (this.enemyId === 'infected_speakerman' && this.eInfectedPhase === 'cutscene') {
      this.evx = 0;
      this.evy = 0;
      this.eGeneralStunTimer = 0;
      this.eInfectedCutsceneTimer += rawDt;
      const t = this.eInfectedCutsceneTimer;
      if (t < 0.65) {
        if (Math.random() < 0.45) {
          this.addParticle({
            x: this.ex + (Math.random() - 0.5) * 44,
            y: this.ey + (Math.random() - 0.5) * 38,
            vx: (Math.random() - 0.5) * 90,
            vy: -40 - Math.random() * 60,
            size: 4.5,
            color: Math.random() > 0.35 ? '#eab308' : '#fef08a',
            life: 0.28,
            maxLife: 0.28,
          });
        }
      } else if (t < 2.25) {
        const flySpeed = 780;
        this.eAngle = this.eInfectedFlyAngle;
        this.ex += Math.cos(this.eInfectedFlyAngle) * flySpeed * rawDt;
        this.ey += Math.sin(this.eInfectedFlyAngle) * flySpeed * rawDt;
        this.eInfectedTrailTimer -= rawDt;
        if (this.eInfectedTrailTimer <= 0) {
          this.eInfectedTrailTimer = 0.045;
          this.afterimages.push({
            kind: 'enemy',
            x: this.ex,
            y: this.ey,
            angle: this.eAngle,
            life: 0.22,
            maxLife: 0.22,
            infectedGt3Phase: false,
          });
        }
        if (Math.random() < 0.75) {
          const backAng = this.eInfectedFlyAngle + Math.PI + (Math.random() - 0.5) * 0.45;
          this.addParticle({
            x: this.ex - Math.cos(this.eInfectedFlyAngle) * 26,
            y: this.ey - Math.sin(this.eInfectedFlyAngle) * 26,
            vx: Math.cos(backAng) * (140 + Math.random() * 110),
            vy: Math.sin(backAng) * (140 + Math.random() * 110),
            size: 5 + Math.random() * 3,
            color: Math.random() > 0.4 ? '#facc15' : '#f97316',
            life: 0.26,
            maxLife: 0.26,
          });
        }
      } else if (t < 4.7) {
        const arriveFromRight = this.px < ARENA_W / 2;
        if (!this.eInfectedGt3Spawned) {
          this.eInfectedGt3Spawned = true;
          this.eRadius = 54;
          const gt3Hp = Math.round(1000 * this.coopBossHpMult);
          this.eHp = gt3Hp;
          this.eMaxHp = gt3Hp;
          this.ex = arriveFromRight ? this.px + 1080 : this.px - 1080;
          this.ey = Math.max(160, Math.min(ARENA_H - 160, this.py - 120));
          this.eAngle = Math.atan2(this.py - this.ey, this.px - this.ex);
          this.eInfectedTrailTimer = 0;
          this.sfx.teleport();
        }
        const destX = Math.max(150, Math.min(ARENA_W - 150, this.px + (arriveFromRight ? 260 : -260)));
        const destY = Math.max(150, Math.min(ARENA_H - 150, this.py));
        if (t < 4.1) {
          const dx = destX - this.ex;
          const dy = destY - this.ey;
          const dist = Math.hypot(dx, dy);
          if (dist > 10) {
            const ang = Math.atan2(dy, dx);
            const step = Math.min(dist, 820 * rawDt);
            this.ex += Math.cos(ang) * step;
            this.ey += Math.sin(ang) * step;
            this.eAngle = ang;
            this.eInfectedTrailTimer -= rawDt;
            if (this.eInfectedTrailTimer <= 0) {
              this.eInfectedTrailTimer = 0.04;
              this.afterimages.push({
                kind: 'enemy',
                x: this.ex,
                y: this.ey,
                angle: this.eAngle,
                life: 0.22,
                maxLife: 0.22,
                infectedGt3Phase: true,
              });
            }
            if (Math.random() < 0.7) {
              this.addParticle({
                x: this.ex - Math.cos(ang) * 28,
                y: this.ey - Math.sin(ang) * 28,
                vx: -Math.cos(ang) * 180 + (Math.random() - 0.5) * 70,
                vy: -Math.sin(ang) * 180 + (Math.random() - 0.5) * 70,
                size: 5 + Math.random() * 2.5,
                color: Math.random() > 0.35 ? '#fb923c' : '#fde047',
                life: 0.26,
                maxLife: 0.26,
              });
            }
          } else {
            this.eAngle = Math.atan2(this.py - this.ey, this.px - this.ex);
          }
        } else {
          this.eAngle = Math.atan2(this.py - this.ey, this.px - this.ex);
          if (Math.random() < 0.45) {
            this.addParticle({
              x: this.ex + (Math.random() - 0.5) * 48,
              y: this.ey + (Math.random() - 0.5) * 48,
              vx: (Math.random() - 0.5) * 60,
              vy: -55 - Math.random() * 45,
              size: 4.5,
              color: Math.random() > 0.4 ? '#fb923c' : '#facc15',
              life: 0.28,
              maxLife: 0.28,
            });
          }
        }
      } else {
        const gt3Hp = Math.round(1000 * this.coopBossHpMult);
        this.eInfectedPhase = 'phase2';
        this.eRadius = 54;
        this.eHp = gt3Hp;
        this.eMaxHp = gt3Hp;
        this.eInfectedMeleeCd = 0.8;
        this.eInfectedLaserCd = 3.2;
        this.eInfectedRamCd = 4.8;
        this.eInfectedLaserWindup = 0;
        this.eInfectedLaserTimer = 0;
        this.eInfectedRamWindup = 0;
        this.eInfectedRamTimer = 0;
        this.eInfectedPunchAnim = 0;
        this.sfx.explosion(0.36);
        this.screenShake = 14;
        this.spawnBurst(this.ex, this.ey, '#fb923c', 26);
        this.shockwaves.push({
          x: this.ex,
          y: this.ey,
          radius: 26,
          maxRadius: 240,
          color: '#fb923c',
          life: 0.45,
          maxLife: 0.45,
        });
        this.spawnFloatingText(this.ex, this.ey - 70, 'G-T 3.0 ВСТУПАЕТ В БОЙ!', '#fb923c', true);
        this.emitHud();
      }
      return;
    }
    if (this.enemyId === 'astroduchess' && this.eDuchessPhase === 'cutscene') {
      this.eDuchessCutsceneTimer += rawDt;
      const t = this.eDuchessCutsceneTimer;
      this.eDuchessCutsceneLaserTimer = Math.max(0, this.eDuchessCutsceneLaserTimer - rawDt);
      this.eDuchessRingSpin += rawDt * (t >= 2.55 ? 16 : t < 1.3 ? 2 : 6.5);
      const angToPl = Math.atan2(this.py - this.ey, this.px - this.ex);
      this.eAngle = angToPl;

      if (t < 1.3) {
        this.eDuchessFallProgress = Math.min(1, t / 0.85);
        if (Math.random() < 0.35) {
          this.addParticle({
            x: this.ex + (Math.random() - 0.5) * 40,
            y: this.ey + (Math.random() - 0.5) * 24,
            vx: (Math.random() - 0.5) * 80,
            vy: -30 - Math.random() * 55,
            size: 4.5,
            color: Math.random() > 0.35 ? '#ef4444' : '#94a3b8',
            life: 0.3,
            maxLife: 0.3,
          });
        }
      } else if (t < 2.6) {
        this.eDuchessFallProgress = 1;
        if (Math.random() < 0.55) {
          this.addParticle({
            x: this.ex + (Math.random() - 0.5) * 56,
            y: this.ey + (Math.random() - 0.5) * 40,
            vx: (Math.random() - 0.5) * 90,
            vy: -45 - Math.random() * 70,
            size: 5,
            color: Math.random() > 0.4 ? '#ef4444' : '#fecaca',
            life: 0.32,
            maxLife: 0.32,
          });
        }
      } else if (t < 4.35) {
        const riseU = Math.min(1, (t - 2.6) / 0.25);
        this.eDuchessFallProgress = Math.max(0, 1 - riseU);
        if (t >= 2.8 && !this.eDuchessCutsceneBlastDone) {
          this.eDuchessCutsceneBlastDone = true;
          this.eDuchessCutsceneLaserTimer = 1.25;
          this.eCastAnim = 1.0;
          this.sfx.laser(1.25);
          this.screenShake = Math.min(20, this.screenShake + 16);
          const blastAng = Math.atan2(this.py - this.ey, this.px - this.ex);
          this.shockwaves.push({
            x: this.px,
            y: this.py,
            radius: 18,
            maxRadius: 210,
            color: '#ef4444',
            life: 0.38,
            maxLife: 0.38,
          });
          this.spawnBurst(this.px, this.py, '#ef4444', 28);
          this.damagePlayer(
            325,
            Math.cos(blastAng) * 980,
            Math.sin(blastAng) * 980,
            this.ex,
            this.ey,
            false
          );
          if (this.isCoopMode && this.isCoopHost) {
            for (const peer of this.coopPeers.values()) {
              if (!peer.alive || peer.hp <= 0 || peer.id === this.coopActiveAiTargetId) continue;
              const pAng = Math.atan2(peer.y - this.ey, peer.x - this.ex);
              this.onCoopEvent?.({
                kind: 'coop_boss_hit',
                targetId: peer.id,
                amount: 325,
                kbx: Math.cos(pAng) * 980,
                kby: Math.sin(pAng) * 980,
                srcX: this.ex,
                srcY: this.ey,
                isLaser: false,
              });
            }
          }
        }
      } else {
        const p2Hp = Math.round(800 * this.coopBossHpMult);
        const p2Shield = Math.round(200 * this.coopBossHpMult);
        this.eDuchessPhase = 'phase2';
        this.eDuchessFallProgress = 0;
        this.eDuchessCutsceneLaserTimer = 0;
        this.eHp = p2Hp;
        this.eMaxHp = p2Hp;
        this.eShieldHp = p2Shield;
        this.eDuchessShieldCd = 5.0;
        this.eDuchessMeleeCd = 0.8;
        this.eDuchessLaserCd = 2.6;
        this.eDuchessRingCd = 5.0;
        this.eDuchessDashCd = 2.4;
        this.sfx.shield();
        this.sfx.explosion(0.34);
        this.screenShake = Math.min(18, this.screenShake + 12);
        this.spawnBurst(this.ex, this.ey, '#ef4444', 28);
        this.shockwaves.push({
          x: this.ex,
          y: this.ey,
          radius: 26,
          maxRadius: 240,
          color: '#ef4444',
          life: 0.45,
          maxLife: 0.45,
        });
        this.spawnFloatingText(this.ex, this.ey - this.eRadius - 24, 'ФАЗА 2 · ЯРОСТЬ!', '#ef4444', true);
        this.emitHud();
      }

      // Integrate knockback on player smoothly during letterbox cutscene
      const pDamp = Math.pow(0.008, rawDt);
      this.px += this.pvx * rawDt;
      this.py += this.pvy * rawDt;
      this.pvx *= pDamp;
      this.pvy *= pDamp;
      const ppad = this.pRadius * this.pScaleMultiplier + 18;
      this.px = Math.max(ppad, Math.min(ARENA_W - ppad, this.px));
      this.py = Math.max(ppad, Math.min(ARENA_H - ppad, this.py));
      return;
    }
    if (this.pSoundScreenTimer > 0) {
      const distToPlayer = Math.hypot(this.px - this.ex, this.py - this.ey);
      if (distToPlayer <= 400 + this.eRadius) {
        if (Math.random() < 0.35) {
          this.addParticle({
            x: this.ex + (Math.random() - 0.5) * this.eRadius * 1.5,
            y: this.ey + (Math.random() - 0.5) * this.eRadius * 1.5,
            vx: (Math.random() - 0.5) * 40,
            vy: (Math.random() - 0.5) * 40,
            size: 5,
            color: '#ffffff',
            life: 0.2,
            maxLife: 0.2,
          });
        }
        dt = 0;
      }
    }

    if (
      this.sandboxTimeStopped ||
      this.pTvmanCoreLaserTimer > 0 ||
      this.pTvmanScreenFreezeMainTimer > 0 ||
      this.pClockTimeStopTimer > 0 ||
      this.eClockFreezeTimer > 0 ||
      (this.charId === 'watchman_tvman' && this.pWmTvRedScreenTimer > 0) ||
      (this.charId === 'astro_speakerman' && this.pAstroAirShotTimer > 0) ||
      (this.charId === 'injured_speakerman' && this.pInjuredSpeakerSpinTimer > 0) ||
      (this.charId === 'injured_titan' &&
        this.pInjuredTitanYouAreMineTimer > 0 &&
        this.pInjuredTitanYouAreMineTargetKey === 'main')
    ) {
      const grabbedByTitan =
        this.charId === 'injured_titan' &&
        this.pInjuredTitanYouAreMineTimer > 0 &&
        this.pInjuredTitanYouAreMineTargetKey === 'main';
      if (!grabbedByTitan && Math.random() < 0.35) {
        this.addParticle({
          x: this.ex + (Math.random() - 0.5) * this.eRadius * 1.5,
          y: this.ey + (Math.random() - 0.5) * this.eRadius * 1.5,
          vx: (Math.random() - 0.5) * 35,
          vy: (Math.random() - 0.5) * 35,
          size: 5,
          color:
            this.sandboxTimeStopped || this.pClockTimeStopTimer > 0 || this.eClockFreezeTimer > 0
              ? '#facc15'
              : this.pTvmanCoreLaserTimer > 0
                ? '#a855f7'
                : this.pTvmanActiveScreenMode === 'red' ||
                    (this.charId === 'watchman_tvman' && this.pWmTvRedScreenTimer > 0) ||
                    (this.charId === 'astro_speakerman' && this.pAstroAirShotTimer > 0)
                  ? '#ef4444'
                  : '#ffffff',
          life: 0.2,
          maxLife: 0.2,
        });
      }
      dt = 0;
    }

    // Astro Deteiner armless cutscene (after G-T 5.0 Core Shot)
    if (this.enemyId === 'detainer' && this.eDetainerCutsceneTimer > 0) {
      this.eDetainerCutsceneTimer = Math.max(0, this.eDetainerCutsceneTimer - rawDt);
      this.evx = 0;
      this.evy = 0;
      this.eDetainerLaserTimer = 0;
      this.eDetainerLaserWindup = 0;
      this.eHeldOrbs = [];

      if (Math.random() < 0.72) {
        const claws = getDetainerClawWorldPositions(this.ex, this.ey, this.eRadius, this.getEnemySpriteOpts());
        const c = claws[Math.floor(Math.random() * claws.length)] ?? { x: this.ex, y: this.ey };
        this.addParticle({
          x: c.x + (Math.random() - 0.5) * 18,
          y: c.y + (Math.random() - 0.5) * 18,
          vx: (Math.random() - 0.5) * 110,
          vy: (Math.random() - 0.5) * 110,
          size: 4.5 + Math.random() * 2.5,
          color: Math.random() > 0.45 ? '#c084fc' : '#facc15',
          life: 0.24,
          maxLife: 0.24,
        });
      }

      if (this.eDetainerCutsceneTimer > 0.8 && this.eDetainerCutsceneTimer <= 2.4) {
        this.eDetainerSelfPunchTick -= rawDt;
        if (this.eDetainerSelfPunchTick <= 0) {
          this.eDetainerSelfPunchTick = 0.36;
          this.eDetainerPunchAnim = 1.0;
          this.eHitFlash = 0.14;
          this.sfx.punch();
          this.screenShake = Math.min(14, this.screenShake + 5);
          this.spawnBurst(this.ex, this.ey - this.eRadius * 0.25, '#c084fc', 10);
          this.spawnBurst(this.ex, this.ey - this.eRadius * 0.25, '#facc15', 8);
        }
      }

      if (this.eDetainerCutsceneTimer <= 0.8 && !this.eDetainerArmless) {
        this.sfx.explosion(0.55);
        this.screenShake = Math.min(20, this.screenShake + 15);
        this.shockwaves.push({
          x: this.ex,
          y: this.ey,
          radius: 24,
          maxRadius: 230,
          color: '#c084fc',
          life: 0.45,
          maxLife: 0.45,
        });
        this.shockwaves.push({
          x: this.ex,
          y: this.ey,
          radius: 18,
          maxRadius: 170,
          color: '#facc15',
          life: 0.35,
          maxLife: 0.35,
        });
        this.spawnBurst(this.ex, this.ey, '#c084fc', 26);
        this.spawnBurst(this.ex, this.ey, '#fb923c', 22);
        this.eDetainerArmless = true;
        this.eHp = Math.min(this.eHp, Math.round(400 * this.coopBossHpMult));
        this.eDetainerRedEyeLaserCd = 1.5;
        this.eDetainerCutsceneTimer = 0;
        this.spawnFloatingText(this.ex, this.ey - this.eRadius - 24, '💥 РУКИ УНИЧТОЖЕНЫ! (400 ХП)', '#f87171', true);
      }
      return;
    }

    if (this.eGeneralStunTimer > 0 && dt > 0) {
      this.eGeneralStunTimer = Math.max(0, this.eGeneralStunTimer - dt);
      const damp = Math.pow(0.002, dt);
      this.evx *= damp;
      this.evy *= damp;
      this.ex += this.evx * dt;
      this.ey += this.evy * dt;
      const bpad = this.eRadius + 24;
      this.ex = Math.max(bpad, Math.min(ARENA_W - bpad, this.ex));
      this.ey = Math.max(bpad, Math.min(ARENA_H - bpad, this.ey));
      if (Math.random() < 0.35) {
        this.addParticle({
          x: this.ex + (Math.random() - 0.5) * this.eRadius,
          y: this.ey - this.eRadius * 0.7 + (Math.random() - 0.5) * 16,
          vx: (Math.random() - 0.5) * 50,
          vy: -30 - Math.random() * 35,
          size: 4.5,
          color: Math.random() > 0.4 ? '#facc15' : '#c084fc',
          life: 0.24,
          maxLife: 0.24,
        });
      }
      return;
    }

    if (
      dt > 0 &&
      !this.isPvpMode &&
      !this.isCoopMode &&
      !this.activeBossSummonTarget &&
      !this.activeBossArmDroneTarget &&
      ((this.charId === 'gt5' && this.pGt5InvisibleTimer > 0) ||
        (this.charId === 'drillman' && this.pDrillBurrowTimer > 0)) &&
      this.eCharmedTimer <= 0
    ) {
      this.eDetainerLaserTimer = 0;
      this.eDetainerLaserWindup = 0;
      this.eDetainerRedEyeLaserTimer = 0;
      this.eJuggLaserTimer = 0;
      this.eJuggMegaDashWindup = 0;
      this.eJuggMegaDashActive = false;
      this.eJuggRamWindup = 0;
      this.eJuggRamTimer = 0;
      this.eAstroLaserTimer = 0;
      this.eAstroRedLaserWindup = 0;
      this.eAstroComboWindup = 0;
      this.eAstroComboDashTimer = 0;
      this.eChargeWindup = 0;
      this.eVomitWindup = 0;
      this.eVomitSprayTimer = 0;
      const damp = Math.pow(0.002, dt);
      this.evx *= damp;
      this.evy *= damp;
      this.ex += this.evx * dt;
      this.ey += this.evy * dt;
      const bpad = this.eRadius + 24;
      this.ex = Math.max(bpad, Math.min(ARENA_W - bpad, this.ex));
      this.ey = Math.max(bpad, Math.min(ARENA_H - bpad, this.ey));
      return;
    }

    // Charmed enemy (Green Blaster 10s ally): attacks opposing non-charmed enemy, never damages player
    if (this.eCharmedTimer > 0 && dt > 0) {
      this.eCharmAttackCd = Math.max(0, this.eCharmAttackCd - dt);
      const boss = ENEMIES[this.enemyId];
      if (this.allyActive && this.allyHp > 0 && this.allyCharmedTimer <= 0) {
        const dxAlly = this.allyEx - this.ex;
        const dyAlly = this.allyEy - this.ey;
        const distAlly = Math.max(1, Math.hypot(dxAlly, dyAlly));
        const angToAlly = Math.atan2(dyAlly, dxAlly);
        this.eAngle = angToAlly;
        if (distAlly > this.eRadius + this.allyRadius + 28) {
          this.ex += (Math.cos(angToAlly) * boss.speed * 1.1 + this.evx) * dt;
          this.ey += (Math.sin(angToAlly) * boss.speed * 1.1 + this.evy) * dt;
        }
        if (this.eCharmAttackCd <= 0) {
          if (distAlly <= this.eRadius + this.allyRadius + 65) {
            this.eCharmAttackCd = 0.85;
            this.eCastAnim = 0.8;
            this.sfx.punch();
            this.slashes.push({
              x: this.ex + Math.cos(angToAlly) * 36,
              y: this.ey + Math.sin(angToAlly) * 36,
              angle: angToAlly,
              radius: 90,
              color: '#4ade80',
              isSmash: false,
              life: 0.2,
              maxLife: 0.2,
            });
            this.damageTarget(
              'ally',
              36,
              Math.cos(angToAlly) * 280,
              Math.sin(angToAlly) * 280,
              '#4ade80',
              false,
              { bypassTimeStop: true, bypassCharm: true }
            );
          } else {
            this.eCharmAttackCd = 1.05;
            this.eCastAnim = 0.7;
            this.sfx.orb();
            this.spawnBurst(this.ex + Math.cos(angToAlly) * 20, this.ey + Math.sin(angToAlly) * 20, '#4ade80', 8);
            this.damageTarget(
              'ally',
              24,
              Math.cos(angToAlly) * 140,
              Math.sin(angToAlly) * 140,
              '#4ade80',
              false,
              { bypassTimeStop: true, bypassCharm: true }
            );
          }
        }
      } else {
        // Orbit safely away from player without attacking player
        const angToPlayer = Math.atan2(this.py - this.ey, this.px - this.ex);
        this.eAngle = angToPlayer;
        const dPlayer = Math.hypot(this.px - this.ex, this.py - this.ey);
        if (dPlayer > 280) {
          this.ex += (Math.cos(angToPlayer) * boss.speed * 0.55 + this.evx) * dt;
          this.ey += (Math.sin(angToPlayer) * boss.speed * 0.55 + this.evy) * dt;
        }
      }
      const damp = Math.pow(0.002, dt);
      this.evx *= damp;
      this.evy *= damp;
      const bpad = this.eRadius + 24;
      this.ex = Math.max(bpad, Math.min(ARENA_W - bpad, this.ex));
      this.ey = Math.max(bpad, Math.min(ARENA_H - bpad, this.ey));
      return;
    }

    let bossSlowMult = this.pExecSlowMainTimer > 0 ? 0.4 : 1;
    if (this.pTvmanScreenSlowMainTimer > 0) {
      bossSlowMult = Math.min(bossSlowMult, 0.3);
    } else if (this.pTvmanFireMainTimer > 0) {
      bossSlowMult = Math.min(bossSlowMult, 0.9);
    }
    if (this.pSpeakerSoundBlastEnemySlowMain > 0) {
      bossSlowMult = Math.min(bossSlowMult, 0.25);
    }
    if (
      (this.charId === 'injured_speakerman' && this.pInjuredSpeakerSoundBlastTimer > 0) ||
      (this.charId === 'upgrade_scientist' && this.pUscSoundBlastTimer > 0) ||
      (this.charId === 'astro_speakerman' && this.pAstroSoundBlastTimer > 0)
    ) {
      bossSlowMult = 0; // 100% slowed during Sound Blast
    }
    if (this.pInjuredTitanSlowMain > 0) {
      bossSlowMult = Math.min(bossSlowMult, 0.7);
    }
    const boss = ENEMIES[this.enemyId];
    const bossMoveSpeed = boss.speed * bossSlowMult;
    const dx = this.px - this.ex;
    const dy = this.py - this.ey;
    const dist = Math.max(1, Math.hypot(dx, dy));
    const angleToPlayer = Math.atan2(dy, dx);

    if (this.pExecSlowMainTimer > 0 && Math.random() < 0.28) {
      this.addParticle({
        x: this.ex + (Math.random() - 0.5) * this.eRadius * 1.4,
        y: this.ey + (Math.random() - 0.5) * this.eRadius * 1.2,
        vx: 0,
        vy: -24,
        size: 4,
        color: '#ef4444',
        life: 0.25,
        maxLife: 0.25,
      });
    }

    if (this.enemyId === 'watchman') {
      this.updateWatchmanOfDoom(dt, bossMoveSpeed);
      return;
    }

    if (this.enemyId === 'gman4') {
      if (this.eDashTimer > 0) {
        this.eDashTimer -= dt;
        this.ex += this.eDashVx * bossSlowMult * dt;
        this.ey += this.eDashVy * bossSlowMult * dt;
        this.afterimages.push({
          kind: 'enemy',
          x: this.ex,
          y: this.ey,
          angle: this.eAngle,
          life: 0.18,
          maxLife: 0.18,
        });
        if (dist < this.pRadius + this.eRadius + 10) {
          this.damagePlayer(38, Math.cos(angleToPlayer) * 480, Math.sin(angleToPlayer) * 480);
          this.eDashTimer = 0;
        }
      } else if (this.eChargeWindup > 0) {
        this.eChargeWindup -= dt;
        if (this.eChargeWindup <= 0) {
          this.sfx.dash();
          this.eDashTimer = 0.44;
          this.eDashVx = Math.cos(this.eAngle) * 740;
          this.eDashVy = Math.sin(this.eAngle) * 740;
        }
      } else {
        this.eAngle = angleToPlayer;
        const moveScale = dist > 250 ? 1 : 0.35;
        this.ex += (Math.cos(angleToPlayer) * bossMoveSpeed * moveScale + this.evx) * dt;
        this.ey += (Math.sin(angleToPlayer) * bossMoveSpeed * moveScale + this.evy) * dt;

        this.eLaserCd -= dt;
        if (this.eLaserCd <= 0) {
          this.eLaserCd = 2.8;
          const lockAngle = angleToPlayer;
          const focusDist = Math.max(340, dist);
          const focusX = this.ex + Math.cos(lockAngle) * focusDist;
          const focusY = this.ey + Math.sin(lockAngle) * focusDist;
          const emitterCount = 7;

          for (let idx = 0; idx < emitterCount; idx++) {
            const emInit = getGman4EmitterWorldPositions(this.ex, this.ey, this.eRadius, this.getEnemySpriteOpts())[idx];
            const aimFromPod = Math.atan2(focusY - emInit.y, focusX - emInit.x);
            this.telegraphs.push({
              x1: emInit.x,
              y1: emInit.y,
              x2: emInit.x + Math.cos(aimFromPod) * 1050,
              y2: emInit.y + Math.sin(aimFromPod) * 1050,
              color: emInit.isCore ? '#fde047' : '#facc15',
              life: 0.48,
              maxLife: 0.48,
              getEndpoints: () => {
                const em = getGman4EmitterWorldPositions(this.ex, this.ey, this.eRadius, this.getEnemySpriteOpts())[idx];
                const curFocusX = this.ex + Math.cos(lockAngle) * focusDist;
                const curFocusY = this.ey + Math.sin(lockAngle) * focusDist;
                const a = Math.atan2(curFocusY - em.y, curFocusX - em.x);
                return {
                  x1: em.x,
                  y1: em.y,
                  x2: em.x + Math.cos(a) * 1050,
                  y2: em.y + Math.sin(a) * 1050,
                };
              },
              onFire: () => {
                this.eCastAnim = 1;
                if (idx === 0) {
                  this.sfx.laser(1.06);
                }
                const emFire = getGman4EmitterWorldPositions(this.ex, this.ey, this.eRadius, this.getEnemySpriteOpts())[idx];
                const fireAngle = Math.atan2(focusY - emFire.y, focusX - emFire.x);
                // 7 длительных ДПС-лазеров G-T 4.0: 6 пушек * 5.0 + ядро * 6.0 = ровно 36 суммарного урона
                this.spawnSustainedBeam({
                  fromPlayer: false,
                  emitterIndex: idx,
                  getOrigin: () =>
                    getGman4EmitterWorldPositions(this.ex, this.ey, this.eRadius, this.getEnemySpriteOpts())[idx],
                  angle: fireAngle,
                  length: 1080,
                  width: emFire.isCore ? 14 : 9.5,
                  color: emFire.isCore ? '#fde047' : '#facc15',
                  followOwnerAim: false,
                  trackRate: 0.9,
                  duration: 1.04,
                  ticks: 8,
                  damagePerTick: emFire.isCore ? 0.75 : 0.625,
                  knockbackPerTick: emFire.isCore ? 9 : 6,
                });
              },
            });
          }
        }

        this.eVolleyCd -= dt;
        if (this.eVolleyCd <= 0) {
          this.eVolleyCd = 2.1;
          this.eCastAnim = 1;
          this.sfx.orb();
          for (const spread of [-0.2, 0, 0.2]) {
            const a = angleToPlayer + spread;
            this.projectiles.push({
              fromPlayer: false,
              x: this.ex + Math.cos(a) * 40,
              y: this.ey + Math.sin(a) * 40,
              vx: Math.cos(a) * 510,
              vy: Math.sin(a) * 510,
              radius: 13,
              damage: 16,
              knockback: 140,
              color: '#fbbf24',
              coreColor: '#fef9c3',
              life: 2.6,
              kind: 'bolt',
            });
          }
        }

        this.eDashCd -= dt;
        if (this.eDashCd <= 0 && dist < 560) {
          this.eDashCd = 4.5;
          this.eChargeWindup = 0.62;
        }
      }
    } else if (this.enemyId === 'scientist') {
      this.eAngle = angleToPlayer;
      const desired = 310;
      const dir = dist > desired ? 1 : -0.45;
      this.ex += (Math.cos(angleToPlayer) * bossMoveSpeed * dir + this.evx) * dt;
      this.ey += (Math.sin(angleToPlayer) * bossMoveSpeed * dir + this.evy) * dt;

      this.eTeleportCd -= dt;
      if (this.eTeleportCd <= 0) {
        this.eTeleportCd = 6.2;
        this.sfx.teleport();
        this.spawnBurst(this.ex, this.ey, '#94a3b8', 26);
        const targetAng = Math.random() * Math.PI * 2;
        this.ex = Math.max(120, Math.min(ARENA_W - 120, this.px + Math.cos(targetAng) * 380));
        this.ey = Math.max(120, Math.min(ARENA_H - 120, this.py + Math.sin(targetAng) * 290));
        this.eTeleportAlpha = 0.2;
        this.spawnBurst(this.ex, this.ey, '#a3e635', 22);
      }

      // Acid from green acid claw
      this.eAcidCd -= dt;
      if (this.eAcidCd <= 0) {
        this.eAcidCd = 2.0;
        this.eCastAnim = 0.8;
        this.eScientistAcidAnim = 1.0;
        this.sfx.acid();
        const { acid } = getScientistEmitterWorldPositions(this.ex, this.ey, this.eRadius, this.getEnemySpriteOpts());
        const aimAcid = Math.atan2(this.py - acid.y, this.px - acid.x);
        for (const sp of [-0.14, 0.14]) {
          const a = aimAcid + sp;
          this.projectiles.push({
            fromPlayer: false,
            x: acid.x,
            y: acid.y,
            vx: Math.cos(a) * 460,
            vy: Math.sin(a) * 460,
            radius: 14,
            damage: 20,
            knockback: 90,
            color: '#84cc16',
            coreColor: '#ecfccb',
            life: 2.2,
            splashRadius: 65,
            kind: 'acid',
          });
        }
      }

      // Yellow laser from exact laser cannon
      this.eLaserCd -= dt;
      if (this.eLaserCd <= 0) {
        this.eLaserCd = 2.7;
        const { laser } = getScientistEmitterWorldPositions(this.ex, this.ey, this.eRadius, this.getEnemySpriteOpts());
        const aimLaser = Math.atan2(this.py - laser.y, this.px - laser.x);
        this.telegraphs.push({
          x1: laser.x,
          y1: laser.y,
          x2: laser.x + Math.cos(aimLaser) * 1020,
          y2: laser.y + Math.sin(aimLaser) * 1020,
          color: '#facc15',
          life: 0.45,
          maxLife: 0.45,
          getEndpoints: () => {
            const pos = getScientistEmitterWorldPositions(this.ex, this.ey, this.eRadius, this.getEnemySpriteOpts()).laser;
            return {
              x1: pos.x,
              y1: pos.y,
              x2: pos.x + Math.cos(aimLaser) * 1020,
              y2: pos.y + Math.sin(aimLaser) * 1020,
            };
          },
          onFire: () => {
            this.eCastAnim = 1;
            this.sfx.laser(1.22);
            const firePos = getScientistEmitterWorldPositions(this.ex, this.ey, this.eRadius, this.getEnemySpriteOpts()).laser;
            const fireAngle = Math.atan2(this.py - firePos.y, this.px - firePos.x);
            // Длительный ДПС-лазер из жёлтой пушки: 8 тиков по 3.25 = ровно 26 урона
            this.spawnSustainedBeam({
              fromPlayer: false,
              emitterIndex: 0,
              getOrigin: () =>
                getScientistEmitterWorldPositions(this.ex, this.ey, this.eRadius, this.getEnemySpriteOpts()).laser,
              angle: fireAngle,
              length: 1050,
              width: 17,
              color: '#facc15',
              followOwnerAim: false,
              trackRate: 0.95,
              duration: 1.2,
              ticks: 8,
              damagePerTick: 3.25,
              knockbackPerTick: 22.5,
            });
          },
        });
      }

      // Speaker knockback
      this.eSpeakerCd -= dt;
      if (this.eSpeakerCd <= 0 && dist < 260) {
        this.eSpeakerCd = 3.6;
        this.eCastAnim = 1;
        this.eScientistSpeakerAnim = 1.0;
        this.sfx.speakerWave();
        this.shockwaves.push({
          x: this.ex,
          y: this.ey,
          radius: 35,
          maxRadius: 270,
          color: '#38bdf8',
          life: 0.42,
          maxLife: 0.42,
        });
        this.damagePlayer(20, Math.cos(angleToPlayer) * 680, Math.sin(angleToPlayer) * 680);
      }

      // Saw blades up close
      this.eSawCd -= dt;
      if (this.eSawCd <= 0 && dist < this.pRadius + this.eRadius + 24) {
        this.eSawCd = 0.55;
        this.damagePlayer(18, Math.cos(angleToPlayer) * 200, Math.sin(angleToPlayer) * 200);
      }
    } else if (this.enemyId === 'skull') {
      // Skibidi Scull
      this.eVomitCd -= dt;
      if (this.eVomitWindup > 0) {
        this.eVomitWindup -= dt;
        this.eAngle = angleToPlayer;
        if (this.eVomitWindup <= 0) {
          this.sfx.acid();
          this.eVomitCd = 3.4;
          this.eVomitSprayTimer = 0.26;
          const mouth = getInfiniteEnemyEmitterOrigins(
            'skull',
            this.ex,
            this.ey,
            this.eRadius,
            this.getEnemySpriteOpts()
          ).mouth;
          for (let i = 0; i < 24; i++) {
            const sp = (Math.random() - 0.5) * 1.05;
            const spd = 290 + Math.random() * 230;
            this.addParticle({
              x: mouth.x + Math.cos(this.eAngle) * 6,
              y: mouth.y + Math.sin(this.eAngle) * 6,
              vx: Math.cos(this.eAngle + sp) * spd,
              vy: Math.sin(this.eAngle + sp) * spd,
              size: 8 + Math.random() * 6,
              color: Math.random() > 0.3 ? '#a3e635' : '#d9f99d',
              life: 0.42,
              maxLife: 0.42,
            });
          }
          if (dist <= 205 + this.pRadius) {
            const diff = Math.abs(
              Math.atan2(Math.sin(angleToPlayer - this.eAngle), Math.cos(angleToPlayer - this.eAngle))
            );
            if (diff <= 0.62) {
              this.damagePlayer(150, Math.cos(this.eAngle) * 420, Math.sin(this.eAngle) * 420);
            }
          }
        }
      } else {
        if (this.eVomitCd <= 0 && dist < 185) {
          this.eVomitWindup = 0.78;
          this.eAngle = angleToPlayer;
          this.spawnFloatingText(this.ex, this.ey - 64, 'КИСЛОТА!', '#bef264', true);
        } else {
          const diff = Math.atan2(
            Math.sin(angleToPlayer - this.eRamAngle),
            Math.cos(angleToPlayer - this.eRamAngle)
          );
          this.eRamAngle += diff * Math.min(1, dt * 2.3);
          this.eAngle = this.eRamAngle;
          this.ex += (Math.cos(this.eRamAngle) * this.eRamSpeed * bossSlowMult + this.evx) * dt;
          this.ey += (Math.sin(this.eRamAngle) * this.eRamSpeed * bossSlowMult + this.evy) * dt;

          const pad = this.eRadius + 24;
          if (this.ex <= pad || this.ex >= ARENA_W - pad) {
            this.eRamAngle = Math.PI - this.eRamAngle;
          }
          if (this.ey <= pad || this.ey >= ARENA_H - pad) {
            this.eRamAngle = -this.eRamAngle;
          }

          if (dist < this.pRadius + this.eRadius + 6 && this.eSawCd <= 0) {
            this.eSawCd = 0.7;
            this.damagePlayer(28, Math.cos(this.eRamAngle) * 400, Math.sin(this.eRamAngle) * 400);
          }
        }
      }
      this.eSawCd = Math.max(0, this.eSawCd - dt);
    } else if (this.enemyId === 'detainer') {
      if (this.eDetainerArmless) {
        this.eAngle = angleToPlayer;
        this.eDetainerLaserTimer = 0;
        this.eDetainerLaserWindup = 0;
        this.eHeldOrbs = [];
        const moveScale = dist > this.pRadius + this.eRadius + 26 ? 0.85 : 0.2;
        this.ex += (Math.cos(angleToPlayer) * bossMoveSpeed * moveScale + this.evx) * dt;
        this.ey += (Math.sin(angleToPlayer) * bossMoveSpeed * moveScale + this.evy) * dt;

        this.eDetainerRedEyeLaserCd = Math.max(0, this.eDetainerRedEyeLaserCd - dt);
        if (this.eDetainerRedEyeLaserTimer > 0) {
          this.eDetainerRedEyeLaserTimer = Math.max(0, this.eDetainerRedEyeLaserTimer - dt);
          this.eDetainerRedEyeLaserTick -= dt;
          const angDiff = Math.atan2(
            Math.sin(angleToPlayer - this.eDetainerRedEyeLaserAngle),
            Math.cos(angleToPlayer - this.eDetainerRedEyeLaserAngle)
          );
          this.eDetainerRedEyeLaserAngle += Math.sign(angDiff) * Math.min(Math.abs(angDiff), dt * 1.6);

          if (this.eDetainerRedEyeLaserTick <= 0) {
            this.eDetainerRedEyeLaserTick = 0.1; // 2 dmg / 0.1s
            const eyes = getDetainerEyeWorldPositions(this.ex, this.ey, this.eRadius, this.getEnemySpriteOpts());
            let hit = false;
            for (const eye of eyes) {
              const lx2 = eye.x + Math.cos(this.eDetainerRedEyeLaserAngle) * 1050;
              const ly2 = eye.y + Math.sin(this.eDetainerRedEyeLaserAngle) * 1050;
              if (this.segmentCircleHit(eye.x, eye.y, lx2, ly2, this.px, this.py, this.getPlayerHitRadius() + 10)) {
                hit = true;
                break;
              }
            }
            if (hit) {
              if (this.isPlayerAbsorbingLasers()) {
                this.healTvmanFromLaser(2);
              } else {
                this.damagePlayer(2, 0, 0, this.ex, this.ey, true);
              }
            }
          }
        } else if (this.eDetainerRedEyeLaserCd <= 0) {
          this.eDetainerRedEyeLaserCd = 25.0;
          this.eDetainerRedEyeLaserTimer = 4.5;
          this.eDetainerRedEyeLaserTick = 0;
          this.eDetainerRedEyeLaserAngle = angleToPlayer;
          this.sfx.laser(4.5);
          this.spawnFloatingText(this.ex, this.ey - this.eRadius - 20, '🔴 КРАСНЫЕ ЛАЗЕРЫ ГЛАЗ!', '#ef4444', true);
        }
      } else {
        // Astro Deteiner: ultra-fast pursuer, 40-dmg melee claw (1.5s CD), 5s 30-DPS laser (10s CD), catches 3 orbs & heals on lasers
        this.eAngle = angleToPlayer;
        this.eDetainerLaserCd -= dt;

        if (this.eDetainerLaserWindup > 0) {
          this.eDetainerLaserWindup -= dt;
          const speedScale = 0.5;
          this.ex += (Math.cos(angleToPlayer) * bossMoveSpeed * speedScale + this.evx) * dt;
          this.ey += (Math.sin(angleToPlayer) * bossMoveSpeed * speedScale + this.evy) * dt;
          if (this.eDetainerLaserWindup <= 0) {
            this.eDetainerLaserTimer = 5.0;
            this.eDetainerLaserTick = 0;
            this.eDetainerLaserCd = 10.0;
            this.eCastAnim = 1;
            this.sfx.laser(5.0);
          }
        } else if (this.eDetainerLaserTimer > 0) {
          this.eDetainerLaserTimer -= dt;
          this.eDetainerLaserTick -= dt;

          // Smoothly track player during the 5s laser sweep
          const angDiff = Math.atan2(
            Math.sin(angleToPlayer - this.eDetainerLaserAngle),
            Math.cos(angleToPlayer - this.eDetainerLaserAngle)
          );
          this.eDetainerLaserAngle += Math.sign(angDiff) * Math.min(Math.abs(angDiff), dt * 1.3);

          const speedScale = 0.48;
          this.ex += (Math.cos(angleToPlayer) * bossMoveSpeed * speedScale + this.evx) * dt;
          this.ey += (Math.sin(angleToPlayer) * bossMoveSpeed * speedScale + this.evy) * dt;

          if (this.eDetainerLaserTick <= 0) {
            this.eDetainerLaserTick = 0.2; // 6 dmg * 5 ticks/sec = exact 30 DPS
            const claws = getDetainerClawWorldPositions(this.ex, this.ey, this.eRadius, this.getEnemySpriteOpts());
            const lx1 = (claws[0].x + claws[1].x) * 0.5;
            const ly1 = (claws[0].y + claws[1].y) * 0.5;
            const lx2 = lx1 + Math.cos(this.eDetainerLaserAngle) * 1050;
            const ly2 = ly1 + Math.sin(this.eDetainerLaserAngle) * 1050;
            if (this.segmentCircleHit(lx1, ly1, lx2, ly2, this.px, this.py, this.pRadius + 10)) {
              if (this.isPlayerAbsorbingLasers()) {
                this.healTvmanFromLaser(5);
              } else {
                this.damagePlayer(6, 0, 0, this.ex, this.ey, true);
              }
            }
          }
        } else {
          const moveScale = dist > this.pRadius + this.eRadius + 16 ? 1 : 0.25;
          this.ex += (Math.cos(angleToPlayer) * bossMoveSpeed * moveScale + this.evx) * dt;
          this.ey += (Math.sin(angleToPlayer) * bossMoveSpeed * moveScale + this.evy) * dt;

          this.eDetainerTrailTimer -= dt;
          if (moveScale > 0.5 && this.eDetainerTrailTimer <= 0) {
            this.eDetainerTrailTimer = 0.11;
            this.afterimages.push({
              kind: 'enemy',
              x: this.ex,
              y: this.ey,
              angle: this.eAngle,
              life: 0.14,
              maxLife: 0.14,
            });
          }

          if (this.eDetainerLaserCd <= 0) {
            this.eDetainerLaserWindup = 0.55;
            this.eDetainerLaserAngle = angleToPlayer;
            this.spawnFloatingText(this.ex, this.ey - this.eRadius - 18, 'АСТРО ЛАЗЕР!', '#facc15', true);
          }
        }

        // Close-range 40-dmg claw strike (max once per 1.5s)
        if (this.eDetainerPunchCd <= 0 && dist <= this.pRadius + this.eRadius + 52) {
          this.eDetainerPunchCd = 1.5;
          this.eDetainerPunchAnim = 1.0;
          this.sfx.punch();
          this.slashes.push({
            x: this.ex + Math.cos(angleToPlayer) * 40,
            y: this.ey + Math.sin(angleToPlayer) * 40,
            angle: angleToPlayer,
            radius: 96,
            color: '#fb923c',
            isSmash: false,
            life: 0.2,
            maxLife: 0.2,
          });
          this.damagePlayer(40, Math.cos(angleToPlayer) * 440, Math.sin(angleToPlayer) * 440);
        }

        // Caught orbs: if no new orb received for 2 seconds, throw all held orbs back!
        if (this.eHeldOrbs.length > 0) {
          this.eOrbHoldTimer -= dt;
          if (this.eOrbHoldTimer <= 0) {
            this.eCastAnim = 1;
            this.sfx.orb();
            const count = this.eHeldOrbs.length;
            const claws = getDetainerClawWorldPositions(this.ex, this.ey, this.eRadius, this.getEnemySpriteOpts());
            for (let i = 0; i < count; i++) {
              const held = this.eHeldOrbs[i];
              const spread = (i - (count - 1) / 2) * 0.16;
              const throwAngle = angleToPlayer + spread;
              const origin = claws[held.slot] ?? claws[0];
              this.projectiles.push({
                fromPlayer: false,
                x: origin.x,
                y: origin.y,
                vx: Math.cos(throwAngle) * 640,
                vy: Math.sin(throwAngle) * 640,
                radius: Math.max(13, held.radius),
                damage: held.damage,
                knockback: 180,
                color: '#fb923c',
                coreColor: '#fef08a',
                life: 2.5,
                kind: 'orb',
              });
            }
            this.spawnFloatingText(this.ex, this.ey - this.eRadius - 18, 'ВОЗВРАТ ОРБОВ!', '#fb923c', true);
            this.eHeldOrbs = [];
          }
        }
      }
    } else if (this.enemyId === 'astrojuggernaut') {
      // Astro Juggernaut: HP 2700, Punch 54 (1.5s cd), Ram 68 (5s cd), Mega Dash 35 (100% homing hit + 2s self-stun, 16s cd), Mega Shot 365 (25s cd), Eye Laser 13.5 dps for 5s (15s cd), Shield 100 hp (14s cd), Spin 40.5 dps for 2s (+50% speed).
      this.eJuggPunchCd = Math.max(0, this.eJuggPunchCd - dt);
      this.eJuggRamCd = Math.max(0, this.eJuggRamCd - dt);
      this.eJuggMegaDashCd = Math.max(0, this.eJuggMegaDashCd - dt);
      this.eJuggMegaShotCd = Math.max(0, this.eJuggMegaShotCd - dt);
      this.eJuggLaserCd = Math.max(0, this.eJuggLaserCd - dt);
      this.eJuggShieldCd = Math.max(0, this.eJuggShieldCd - dt);
      this.eJuggSpinCd = Math.max(0, this.eJuggSpinCd - dt);

      if (this.eJuggStunTimer > 0) {
        this.eJuggStunTimer = Math.max(0, this.eJuggStunTimer - dt);
        this.ex += this.evx * dt;
        this.ey += this.evy * dt;
        if (Math.random() < 0.35) {
          this.addParticle({
            x: this.ex + (Math.random() - 0.5) * this.eRadius,
            y: this.ey - this.eRadius * 0.75 + (Math.random() - 0.5) * 18,
            vx: (Math.random() - 0.5) * 60,
            vy: -30 - Math.random() * 40,
            size: 4.5,
            color: '#facc15',
            life: 0.25,
            maxLife: 0.25,
          });
        }
      } else {
        this.eAngle = angleToPlayer;

        if (this.eJuggMegaDashWindup > 0) {
          this.eJuggMegaDashWindup -= dt;
          this.telegraphs.push({
            x1: this.ex,
            y1: this.ey,
            x2: this.px,
            y2: this.py,
            color: '#f59e0b',
            life: 0.05,
            maxLife: 0.05,
          });
          if (Math.random() < 0.65) {
            this.addParticle({
              x: this.ex + (Math.random() - 0.5) * this.eRadius * 1.1,
              y: this.ey + (Math.random() - 0.5) * this.eRadius * 1.1,
              vx: (Math.random() - 0.5) * 90,
              vy: (Math.random() - 0.5) * 90,
              size: 5,
              color: Math.random() > 0.4 ? '#f59e0b' : '#ef4444',
              life: 0.22,
              maxLife: 0.22,
            });
          }
          if (this.eJuggMegaDashWindup <= 0) {
            this.eJuggMegaDashActive = true;
            this.eJuggMegaDashTimer = 4.0;
            this.sfx.dash();
          }
        } else if (this.eJuggMegaDashActive) {
          this.eJuggMegaDashTimer = Math.max(0, this.eJuggMegaDashTimer - dt);
          const megaSpeed = Math.max(1060, bossMoveSpeed * 4.2);
          const step = Math.min(dist, megaSpeed * dt);
          this.ex += Math.cos(angleToPlayer) * step;
          this.ey += Math.sin(angleToPlayer) * step;
          if (Math.random() < 0.85) {
            this.afterimages.push({
              kind: 'enemy',
              x: this.ex,
              y: this.ey,
              angle: this.eAngle,
              life: 0.18,
              maxLife: 0.18,
            });
          }
          const playerLaserInvuln =
            this.charId === 'executioner' && (this.pExecScytheLaserTimer > 0 || this.pExecScytheLaserWindup > 0);
          if (dist <= this.pRadius + this.eRadius + 18 && this.pDashTimer <= 0 && !playerLaserInvuln) {
            this.damagePlayer(35, Math.cos(angleToPlayer) * 560, Math.sin(angleToPlayer) * 560, this.ex, this.ey);
            this.eJuggMegaDashActive = false;
            this.eJuggMegaDashTimer = 0;
            this.eJuggStunTimer = 2.0;
            this.screenShake = Math.min(18, this.screenShake + 11);
            this.shockwaves.push({
              x: this.ex,
              y: this.ey,
              radius: 26,
              maxRadius: 175,
              color: '#facc15',
              life: 0.36,
              maxLife: 0.36,
            });
            this.spawnBurst(this.px, this.py, '#f59e0b', 18);
            this.spawnFloatingText(this.ex, this.ey - this.eRadius - 26, '💫 ОГЛУШЁН (2с)!', '#facc15', true);
          } else if (this.eJuggMegaDashTimer <= 0) {
            this.eJuggMegaDashActive = false;
          }
        } else if (this.eJuggSpinTimer > 0) {
        this.eJuggSpinTimer = Math.max(0, this.eJuggSpinTimer - dt);
        this.eJuggSpinTick -= dt;
        const spinSpeed = bossMoveSpeed * 1.5;
        this.ex += (Math.cos(angleToPlayer) * spinSpeed + this.evx) * dt;
        this.ey += (Math.sin(angleToPlayer) * spinSpeed + this.evy) * dt;
        if (Math.random() < 0.65) {
          const sparkAng = this.time * 22 + (Math.random() - 0.5) * 0.5;
          this.addParticle({
            x: this.ex + Math.cos(sparkAng) * (this.eRadius * 1.35),
            y: this.ey + Math.sin(sparkAng) * (this.eRadius * 1.15),
            vx: Math.cos(sparkAng + Math.PI / 2) * 150,
            vy: Math.sin(sparkAng + Math.PI / 2) * 150,
            size: 5,
            color: Math.random() > 0.35 ? '#ef4444' : '#fca5a5',
            life: 0.22,
            maxLife: 0.22,
          });
        }
        if (this.eJuggSpinTick <= 0) {
          this.eJuggSpinTick = 0.2;
          if (dist <= this.pRadius + this.eRadius + 36) {
            this.damagePlayer(8.1, Math.cos(angleToPlayer) * 120, Math.sin(angleToPlayer) * 120, this.ex, this.ey);
          }
        }
      } else if (this.eJuggRamWindup > 0) {
        this.eJuggRamWindup -= dt;
        this.telegraphs.push({
          x1: this.ex,
          y1: this.ey,
          x2: this.ex + Math.cos(this.eJuggRamAngle) * 900,
          y2: this.ey + Math.sin(this.eJuggRamAngle) * 900,
          color: '#ef4444',
          life: 0.05,
          maxLife: 0.05,
        });
        if (this.eJuggRamWindup <= 0) {
          this.eJuggRamTimer = 0.55;
          this.sfx.dash();
        }
      } else if (this.eJuggRamTimer > 0) {
        this.eJuggRamTimer = Math.max(0, this.eJuggRamTimer - dt);
        const ramSpeed = bossMoveSpeed * 2.4;
        this.ex += Math.cos(this.eJuggRamAngle) * ramSpeed * dt;
        this.ey += Math.sin(this.eJuggRamAngle) * ramSpeed * dt;
        if (Math.random() < 0.65) {
          this.afterimages.push({
            kind: 'enemy',
            x: this.ex,
            y: this.ey,
            angle: this.eAngle,
            life: 0.16,
            maxLife: 0.16,
          });
        }
        if (dist <= this.pRadius + this.eRadius + 16) {
          this.damagePlayer(68, Math.cos(this.eJuggRamAngle) * 520, Math.sin(this.eJuggRamAngle) * 520, this.ex, this.ey);
          this.eJuggRamTimer = 0;
          this.screenShake = Math.min(16, this.screenShake + 8);
          this.spawnBurst(this.px, this.py, '#ef4444', 16);
        }
      } else if (this.eJuggLaserTimer > 0) {
        this.eJuggLaserTimer = Math.max(0, this.eJuggLaserTimer - dt);
        this.eJuggLaserTick -= dt;
        const angDiff = Math.atan2(
          Math.sin(angleToPlayer - this.eJuggEyeLaserAngle),
          Math.cos(angleToPlayer - this.eJuggEyeLaserAngle)
        );
        this.eJuggEyeLaserAngle += Math.sign(angDiff) * Math.min(Math.abs(angDiff), dt * 2.2);
        this.ex += (Math.cos(angleToPlayer) * bossMoveSpeed * 0.4 + this.evx) * dt;
        this.ey += (Math.sin(angleToPlayer) * bossMoveSpeed * 0.4 + this.evy) * dt;
        if (this.eJuggLaserTick <= 0) {
          this.eJuggLaserTick = 0.2;
          const emitters = getJuggernautEmitterWorldPositions(this.ex, this.ey, this.eRadius, this.getEnemySpriteOpts());
          const lx1 = emitters.eyes.x;
          const ly1 = emitters.eyes.y;
          const lx2 = lx1 + Math.cos(this.eJuggEyeLaserAngle) * 1050;
          const ly2 = ly1 + Math.sin(this.eJuggEyeLaserAngle) * 1050;
          if (this.segmentCircleHit(lx1, ly1, lx2, ly2, this.px, this.py, this.pRadius + 12)) {
            if (this.isPlayerAbsorbingLasers()) {
              this.healTvmanFromLaser(2.7);
            } else {
              this.damagePlayer(2.7, 0, 0, lx1, ly1, true);
            }
          }
        }
      } else {
        const moveScale = dist > 180 ? 1 : 0.3;
        this.ex += (Math.cos(angleToPlayer) * bossMoveSpeed * moveScale + this.evx) * dt;
        this.ey += (Math.sin(angleToPlayer) * bossMoveSpeed * moveScale + this.evy) * dt;

        if (this.eJuggSpinCd <= 0 && dist < 210) {
          this.eJuggSpinCd = 10.0;
          this.eJuggSpinTimer = 2.0;
          this.eJuggSpinTick = 0;
          this.sfx.hammerSpin();
          this.spawnFloatingText(this.ex, this.ey - this.eRadius - 20, '🌀 СПИН ВИХРЬ (40.5/с)!', '#ef4444', true);
        } else if (this.eJuggShieldCd <= 0 && this.eShieldHp <= 0) {
          this.eJuggShieldCd = 14.0;
          this.eShieldHp = Math.round(100 * this.coopBossHpMult);
          this.eCastAnim = 1;
          this.sfx.shield();
          this.shockwaves.push({
            x: this.ex,
            y: this.ey,
            radius: 26,
            maxRadius: 135,
            color: '#22d3ee',
            life: 0.32,
            maxLife: 0.32,
          });
          this.spawnFloatingText(this.ex, this.ey - this.eRadius - 20, '🛡️ ЩИТ 100 HP!', '#38bdf8', true);
        } else if (this.eJuggMegaShotCd <= 0) {
          this.eJuggMegaShotCd = 25.0;
          this.eJuggMegaShotAnim = 1;
          this.eCastAnim = 1;
          this.sfx.orb();
          const { cannon } = getJuggernautEmitterWorldPositions(this.ex, this.ey, this.eRadius, this.getEnemySpriteOpts());
          const aimCannon = Math.atan2(this.py - cannon.y, this.px - cannon.x);
          this.projectiles.push({
            fromPlayer: false,
            x: cannon.x + Math.cos(aimCannon) * 12,
            y: cannon.y + Math.sin(aimCannon) * 12,
            vx: Math.cos(aimCannon) * 740,
            vy: Math.sin(aimCannon) * 740,
            radius: 28,
            damage: 365,
            knockback: 460,
            color: '#ef4444',
            coreColor: '#fecaca',
            life: 2.6,
            splashRadius: 95,
            kind: 'orb',
          });
          this.spawnBurst(cannon.x, cannon.y, '#ef4444', 16);
          this.spawnFloatingText(this.ex, this.ey - this.eRadius - 20, '🔴 МЕГА ВЫСТРЕЛ (365)!', '#ef4444', true);
        } else if (this.eJuggLaserCd <= 0) {
          this.eJuggLaserCd = 15.0;
          this.eJuggLaserTimer = 5.0;
          this.eJuggLaserTick = 0;
          this.eJuggEyeLaserAngle = angleToPlayer;
          this.sfx.laser(5.0);
          this.spawnFloatingText(this.ex, this.ey - this.eRadius - 20, '👁️ ЛАЗЕР ИЗ ГЛАЗ (13.5/с)!', '#ef4444', true);
        } else if (this.eJuggMegaDashCd <= 0) {
          this.eJuggMegaDashCd = 16.0;
          this.eJuggMegaDashWindup = 0.45;
          this.spawnFloatingText(this.ex, this.ey - this.eRadius - 20, '🚀 МЕГА ДЭШ!', '#f59e0b', true);
        } else if (this.eJuggRamCd <= 0 && dist > 190) {
          this.eJuggRamCd = 5.0;
          this.eJuggRamWindup = 0.6;
          this.eJuggRamAngle = angleToPlayer;
          this.spawnFloatingText(this.ex, this.ey - this.eRadius - 20, '⚡ ТАРАН!', '#facc15', true);
        }
      }

      if (
        !this.eJuggMegaDashActive &&
        this.eJuggMegaDashWindup <= 0 &&
        this.eJuggPunchCd <= 0 &&
        dist <= this.pRadius + this.eRadius + 56
      ) {
        this.eJuggPunchCd = 1.5;
        this.eJuggPunchAnim = 1.0;
        this.sfx.punch();
        this.slashes.push({
          x: this.ex + Math.cos(angleToPlayer) * 44,
          y: this.ey + Math.sin(angleToPlayer) * 44,
          angle: angleToPlayer,
          radius: 102,
          color: '#ef4444',
          isSmash: false,
          life: 0.2,
          maxLife: 0.2,
        });
        this.damagePlayer(54, Math.cos(angleToPlayer) * 380, Math.sin(angleToPlayer) * 380, this.ex, this.ey);
      }
      }
    } else if (this.enemyId === 'astroufo') {
      if (this.eAstroPhase === 'cutscene') {
        this.eAstroCutsceneTimer += dt;
        const t = this.eAstroCutsceneTimer;

        if (t < 1.2) {
          // Fallen broken Astro UFO collapses to the ground
          this.eAstroFallProgress = Math.min(1, t / 0.9);
          if (Math.random() < 0.35) {
            this.addParticle({
              x: this.ex + (Math.random() - 0.5) * 38,
              y: this.ey + (Math.random() - 0.5) * 24,
              vx: (Math.random() - 0.5) * 70,
              vy: -30 - Math.random() * 50,
              size: 4.5,
              color: Math.random() > 0.4 ? '#ef4444' : '#94a3b8',
              life: 0.3,
              maxLife: 0.3,
            });
          }
        } else if (t < 3.0) {
          this.eAstroFallProgress = 1;
          if (!this.allyActive) {
            this.allyActive = true;
            this.sfx.teleport();
            this.spawnBurst(this.allyEx, this.allyEy, '#fb923c', 22);
          }
          const destX = Math.max(110, Math.min(ARENA_W - 110, this.ex + (this.ex > ARENA_W / 2 ? -96 : 96)));
          const destY = this.ey + 6;
          const lerpU = Math.min(1, (t - 1.2) / 1.5);
          this.allyEx += (destX - this.allyEx) * Math.min(1, dt * 4.5);
          this.allyEy += (destY - this.allyEy) * Math.min(1, dt * 4.5);
          this.allyAngle = Math.atan2(this.ey - this.allyEy, this.ex - this.allyEx);
          if (lerpU < 0.85 && Math.random() < 0.5) {
            this.afterimages.push({
              kind: 'ally',
              x: this.allyEx,
              y: this.allyEy,
              angle: this.allyAngle,
              life: 0.16,
              maxLife: 0.16,
            });
          }
        } else if (t < 4.7) {
          // Astro Deteiner reaches out claw & helps Broken Astro UFO stand back up!
          const liftU = Math.min(1, (t - 3.0) / 1.45);
          this.eAstroFallProgress = Math.max(0, 1 - liftU);
          this.allyAngle = Math.atan2(this.ey - this.allyEy, this.ex - this.allyEx);
          this.allyPunchAnim = 0.55;
          this.allyCastAnim = 0.7;
          if (Math.random() < 0.45) {
            this.addParticle({
              x: this.ex + (Math.random() - 0.5) * 32,
              y: this.ey + (Math.random() - 0.5) * 32,
              vx: (Math.random() - 0.5) * 40,
              vy: -55 - Math.random() * 45,
              size: 4.5,
              color: Math.random() > 0.5 ? '#fb923c' : '#ef4444',
              life: 0.3,
              maxLife: 0.3,
            });
          }
          const brokenHp = Math.round(150 * this.coopBossHpMult);
          if (t >= 4.5 && this.eHp < brokenHp) {
            this.eHp = brokenHp;
            this.eMaxHp = brokenHp;
            this.sfx.shield();
          }
        } else {
          const brokenHp = Math.round(150 * this.coopBossHpMult);
          this.eAstroFallProgress = 0;
          this.eHp = brokenHp;
          this.eMaxHp = brokenHp;
          this.eAngle = angleToPlayer;
          this.allyAngle = Math.atan2(this.py - this.allyEy, this.px - this.allyEx);
        }

        if (t >= 5.2) {
          const brokenHp = Math.round(150 * this.coopBossHpMult);
          this.eAstroPhase = 'phase2';
          this.eAstroFallProgress = 0;
          this.eHp = brokenHp;
          this.eMaxHp = brokenHp;
          this.eDashCd = 2.2;
          this.eAstroComboCd = 5.5;
          this.eAstroRedLaserCd = 2.8;
          this.allyPunchCd = 1.0;
          this.allyLaserCd = 4.2;
          this.shockwaves.push({
            x: this.ex,
            y: this.ey,
            radius: 25,
            maxRadius: 230,
            color: '#ef4444',
            life: 0.42,
            maxLife: 0.42,
          });
          this.shockwaves.push({
            x: this.allyEx,
            y: this.allyEy,
            radius: 25,
            maxRadius: 230,
            color: '#fb923c',
            life: 0.42,
            maxLife: 0.42,
          });
          this.emitHud();
        }
        return;
      }

      if (this.eAstroPhase === 'phase1') {
        // Phase 1 Astro UFO (800 HP): Punch, 100-dmg Blaster Shot (5s CD), Half-Map Dash + 30 dmg (3s CD), Eye Lasers 25/s 3s (8s CD)
        this.eAngle = angleToPlayer;
        this.eAstroPunchCd = Math.max(0, this.eAstroPunchCd - dt);
        this.eAstroBlasterCd = Math.max(0, this.eAstroBlasterCd - dt);
        this.eAstroDashCd = Math.max(0, this.eAstroDashCd - dt);
        this.eAstroLaserCd = Math.max(0, this.eAstroLaserCd - dt);
        this.eAstroLaserTimer = Math.max(0, this.eAstroLaserTimer - dt);

        if (this.eDashTimer > 0) {
          this.eDashTimer -= dt;
          this.ex += this.eDashVx * bossSlowMult * dt;
          this.ey += this.eDashVy * bossSlowMult * dt;
          this.eAstroTrailTimer -= dt;
          if (this.eAstroTrailTimer <= 0) {
            this.eAstroTrailTimer = 0.045;
            this.afterimages.push({
              kind: 'enemy',
              x: this.ex,
              y: this.ey,
              angle: this.eAngle,
              life: 0.2,
              maxLife: 0.2,
            });
          }
          if (dist < this.pRadius + this.eRadius + 16) {
            this.damagePlayer(30, Math.cos(this.eAngle) * 440, Math.sin(this.eAngle) * 440, this.ex, this.ey);
            this.eDashTimer = 0;
          }
        } else {
          const moveScale = this.eAstroLaserTimer > 0 ? 0.42 : dist > 230 ? 1 : 0.35;
          this.ex += (Math.cos(angleToPlayer) * bossMoveSpeed * moveScale + this.evx) * dt;
          this.ey += (Math.sin(angleToPlayer) * bossMoveSpeed * moveScale + this.evy) * dt;

          // 1. Close-range melee punch
          if (this.eAstroPunchCd <= 0 && dist <= this.pRadius + this.eRadius + 50) {
            this.eAstroPunchCd = 1.5;
            this.eAstroPunchAnim = 1.0;
            this.sfx.punch();
            this.slashes.push({
              x: this.ex + Math.cos(angleToPlayer) * 40,
              y: this.ey + Math.sin(angleToPlayer) * 40,
              angle: angleToPlayer,
              radius: 96,
              color: '#ef4444',
              isSmash: false,
              life: 0.2,
              maxLife: 0.2,
            });
            this.damagePlayer(28, Math.cos(angleToPlayer) * 380, Math.sin(angleToPlayer) * 380, this.ex, this.ey);
          }

          // 2. Blaster Shot - 100 dmg (max once per 5s)
          if (this.eAstroBlasterCd <= 0) {
            this.eAstroBlasterCd = 5.0;
            this.eAstroBlasterAnim = 1.0;
            this.eCastAnim = 1.0;
            this.sfx.orb();
            const emitters = getAstroUfoEmitterWorldPositions(this.ex, this.ey, this.eRadius, this.getEnemySpriteOpts());
            const bAngle = Math.atan2(this.py - emitters.blaster.y, this.px - emitters.blaster.x);
            this.projectiles.push({
              fromPlayer: false,
              x: emitters.blaster.x + Math.cos(bAngle) * 12,
              y: emitters.blaster.y + Math.sin(bAngle) * 12,
              vx: Math.cos(bAngle) * 760,
              vy: Math.sin(bAngle) * 760,
              radius: 18,
              damage: 100,
              knockback: 360,
              color: '#ef4444',
              coreColor: '#fee2e2',
              life: 2.6,
              kind: 'orb',
            });
            this.spawnBurst(emitters.blaster.x, emitters.blaster.y, '#ef4444', 10);
          }

          // 3. Eye Lasers - 25/sec for 3s (max once per 8s)
          if (this.eAstroLaserCd <= 0) {
            this.eAstroLaserCd = 8.0;
            this.eAstroLaserTimer = 3.0;
            this.eCastAnim = 1.0;
            this.sfx.laser(3.0);
            const emitters = getAstroUfoEmitterWorldPositions(this.ex, this.ey, this.eRadius, this.getEnemySpriteOpts());
            const eyeAng = Math.atan2(this.py - emitters.eyes.y, this.px - emitters.eyes.x);
            this.spawnSustainedBeam({
              fromPlayer: false,
              emitterIndex: 0,
              getOrigin: () =>
                getAstroUfoEmitterWorldPositions(this.ex, this.ey, this.eRadius, this.getEnemySpriteOpts()).eyes,
              angle: eyeAng,
              length: 1080,
              width: 15,
              color: '#ef4444',
              followOwnerAim: false,
              trackRate: 1.25,
              duration: 3.0,
              ticks: 15,
              damagePerTick: 5, // 5 * 5 ticks/s = 25 DPS
              knockbackPerTick: 10,
            });
            this.spawnFloatingText(this.ex, this.ey - this.eRadius - 18, 'ЛАЗЕР ИЗ ГЛАЗ!', '#ef4444', true);
          }

          // 4. Half-Map Dash + 30 dmg (max once per 3s)
          if (this.eAstroDashCd <= 0 && dist > 150) {
            this.eAstroDashCd = 3.0;
            this.sfx.dash();
            this.eDashTimer = 0.55; // ~1045 px (half of 2100px map!)
            this.eDashVx = Math.cos(angleToPlayer) * 1900;
            this.eDashVy = Math.sin(angleToPlayer) * 1900;
            this.shockwaves.push({
              x: this.ex,
              y: this.ey,
              radius: 20,
              maxRadius: 150,
              color: '#ef4444',
              life: 0.3,
              maxLife: 0.3,
            });
          }
        }
      } else {
        // Phase 2: Broken Astro UFO (150 HP, no arms/blaster) + Astro Deteiner Ally (1200 HP)
        if (this.eHp > 0) {
          this.eAstroDashCd = Math.max(0, this.eAstroDashCd - dt);
          this.eAstroComboCd = Math.max(0, this.eAstroComboCd - dt);
          this.eAstroRedLaserCd = Math.max(0, this.eAstroRedLaserCd - dt);

          if (this.eAstroComboDashTimer > 0) {
            // Full-speed red-layered Dash Combo ram (40 dmg)
            this.eAstroComboDashTimer -= dt;
            const angDiff = Math.atan2(
              Math.sin(angleToPlayer - this.eAstroComboAngle),
              Math.cos(angleToPlayer - this.eAstroComboAngle)
            );
            this.eAstroComboAngle += Math.sign(angDiff) * Math.min(Math.abs(angDiff), dt * 2.8);
            this.eAngle = this.eAstroComboAngle;
            this.ex += Math.cos(this.eAstroComboAngle) * 1160 * bossSlowMult * dt;
            this.ey += Math.sin(this.eAstroComboAngle) * 1160 * bossSlowMult * dt;
            this.eAstroTrailTimer -= dt;
            if (this.eAstroTrailTimer <= 0) {
              this.eAstroTrailTimer = 0.04;
              this.afterimages.push({
                kind: 'enemy',
                x: this.ex,
                y: this.ey,
                angle: this.eAngle,
                life: 0.22,
                maxLife: 0.22,
                astroBroken: true,
                astroRedCombo: true,
              });
            }
            if (dist < this.pRadius + this.eRadius + 16) {
              this.damagePlayer(40, Math.cos(this.eAstroComboAngle) * 580, Math.sin(this.eAstroComboAngle) * 580, this.ex, this.ey);
              this.eAstroComboDashTimer = 0;
              this.screenShake = Math.min(16, this.screenShake + 8);
            }
          } else if (this.eAstroComboWindup > 0) {
            this.eAstroComboWindup -= dt;
            this.eAngle = angleToPlayer;
            this.eAstroComboAngle = angleToPlayer;
            if (this.eAstroComboWindup <= 0) {
              this.sfx.dash();
              this.eAstroComboDashTimer = 0.85;
              this.spawnFloatingText(this.ex, this.ey - this.eRadius - 20, 'ДЕШ КОМБО!', '#dc2626', true);
            }
          } else if (this.eDashTimer > 0) {
            // 1/4 Map Dash + 25 dmg
            this.eDashTimer -= dt;
            this.ex += this.eDashVx * bossSlowMult * dt;
            this.ey += this.eDashVy * bossSlowMult * dt;
            this.eAstroTrailTimer -= dt;
            if (this.eAstroTrailTimer <= 0) {
              this.eAstroTrailTimer = 0.045;
              this.afterimages.push({
                kind: 'enemy',
                x: this.ex,
                y: this.ey,
                angle: this.eAngle,
                life: 0.18,
                maxLife: 0.18,
                astroBroken: true,
              });
            }
            if (dist < this.pRadius + this.eRadius + 14) {
              this.damagePlayer(25, Math.cos(this.eAngle) * 420, Math.sin(this.eAngle) * 420, this.ex, this.ey);
              this.eDashTimer = 0;
            }
          } else {
            this.eAngle = angleToPlayer;
            const moveScale = this.eAstroRedLaserWindup > 0 ? 0.25 : dist > 190 ? 0.85 : 0.35;
            this.ex += (Math.cos(angleToPlayer) * 230 * bossSlowMult * moveScale + this.evx) * dt;
            this.ey += (Math.sin(angleToPlayer) * 230 * bossSlowMult * moveScale + this.evy) * dt;

            // 1. 1/4 Map Dash + 25 dmg (CD 4s)
            if (this.eAstroDashCd <= 0 && this.eAstroRedLaserWindup <= 0 && dist > 120) {
              this.eAstroDashCd = 4.0;
              this.sfx.dash();
              this.eDashTimer = 0.34; // ~527 px = 1/4 of 2100px map!
              this.eDashVx = Math.cos(angleToPlayer) * 1550;
              this.eDashVy = Math.sin(angleToPlayer) * 1550;
            }

            // 2. Red-layered Dash Combo + 40 dmg (CD 15s)
            if (this.eAstroComboCd <= 0 && this.eAstroRedLaserWindup <= 0 && this.eDashTimer <= 0) {
              this.eAstroComboCd = 15.0;
              this.eAstroComboWindup = 0.65;
              this.eAstroComboAngle = angleToPlayer;
              this.spawnFloatingText(this.ex, this.ey - this.eRadius - 18, 'КРАСНЫЙ ЗАРЯД!', '#ef4444', true);
            }

            // 3. Laser - 75 dmg with 1.7s red telegraph line (CD 7s)
            if (this.eAstroRedLaserCd <= 0 && this.eAstroRedLaserWindup <= 0) {
              this.eAstroRedLaserCd = 7.0;
              this.eAstroRedLaserWindup = 1.7;
              const eyesInit = getAstroUfoEmitterWorldPositions(this.ex, this.ey, this.eRadius, this.getEnemySpriteOpts()).eyes;
              const lockAng = Math.atan2(this.py - eyesInit.y, this.px - eyesInit.x);
              this.telegraphs.push({
                x1: eyesInit.x,
                y1: eyesInit.y,
                x2: eyesInit.x + Math.cos(lockAng) * 1150,
                y2: eyesInit.y + Math.sin(lockAng) * 1150,
                color: '#ef4444',
                life: 1.7,
                maxLife: 1.7,
                getEndpoints: () => {
                  const ePos = getAstroUfoEmitterWorldPositions(this.ex, this.ey, this.eRadius, this.getEnemySpriteOpts()).eyes;
                  return {
                    x1: ePos.x,
                    y1: ePos.y,
                    x2: ePos.x + Math.cos(lockAng) * 1150,
                    y2: ePos.y + Math.sin(lockAng) * 1150,
                  };
                },
                onFire: () => {
                  this.eAstroRedLaserWindup = 0;
                  if (this.eHp <= 0 || !this.running) return;
                  this.eCastAnim = 1.0;
                  this.sfx.laser(0.65);
                  this.spawnSustainedBeam({
                    fromPlayer: false,
                    emitterIndex: 0,
                    getOrigin: () =>
                      getAstroUfoEmitterWorldPositions(this.ex, this.ey, this.eRadius, this.getEnemySpriteOpts()).eyes,
                    angle: lockAng,
                    length: 1150,
                    width: 24,
                    color: '#ef4444',
                    followOwnerAim: false,
                    trackRate: 0,
                    duration: 0.28,
                    ticks: 1,
                    damagePerTick: 75,
                    knockbackPerTick: 420,
                  });
                },
              });
            }
          }
        }

        // Update Ally Astro Deteiner in Phase 2
        if (this.allyActive && this.allyHp > 0) {
          this.updateAllyDetainer(dt);
        }
      }
    } else if (this.enemyId === 'infected_speakerman') {
      if (this.eHp > 0 && dt > 0) {
        const playerRadius = this.pRadius * this.pScaleMultiplier;
        this.eInfectedMeleeCd = Math.max(0, this.eInfectedMeleeCd - dt);
        this.eInfectedBlasterCd = Math.max(0, this.eInfectedBlasterCd - dt);
        this.eInfectedLaserCd = Math.max(0, this.eInfectedLaserCd - dt);
        this.eInfectedScreamCd = Math.max(0, this.eInfectedScreamCd - dt);
        this.eInfectedRamCd = Math.max(0, this.eInfectedRamCd - dt);

        if (this.eInfectedPhase === 'phase1') {
          // Phase 1: Infected Upgrade Titan Speaker Man (1350 HP)
          if (this.eInfectedScreamTimer > 0) {
            this.eInfectedScreamTimer = Math.max(0, this.eInfectedScreamTimer - dt);
            this.eInfectedScreamTick -= dt;
            this.eCastAnim = 0.85;
            if (this.eInfectedScreamTick <= 0) {
              this.eInfectedScreamTick = 0.2;
              this.shockwaves.push({
                x: this.ex,
                y: this.ey,
                radius: this.eRadius * 0.7,
                maxRadius: 340,
                color: '#eab308',
                life: 0.26,
                maxLife: 0.26,
              });
              if (dist <= 340 + playerRadius) {
                this.damagePlayer(13, Math.cos(angleToPlayer) * 140, Math.sin(angleToPlayer) * 140, this.ex, this.ey);
              }
            }
          }

          if (this.eInfectedLaserWindup > 0) {
            this.eInfectedLaserWindup = Math.max(0, this.eInfectedLaserWindup - dt);
            this.eAngle = angleToPlayer;
            if (this.eInfectedLaserWindup <= 0) {
              this.eInfectedLaserTimer = 5.0;
              this.sfx.laser(5.0);
              this.spawnSustainedBeam({
                fromPlayer: false,
                emitterIndex: 0,
                getOrigin: () =>
                  getInfiniteEnemyEmitterOrigins(
                    'infected_speakerman',
                    this.ex,
                    this.ey,
                    this.eRadius,
                    this.getEnemySpriteOpts()
                  ).core,
                angle: angleToPlayer,
                length: 980,
                width: 24,
                color: '#facc15',
                followOwnerAim: false,
                trackRate: 1.55,
                duration: 5.0,
                ticks: 25,
                damagePerTick: 6, // 30 DPS
                knockbackPerTick: 12,
              });
            }
          } else {
            if (this.eInfectedLaserTimer > 0) {
              this.eInfectedLaserTimer = Math.max(0, this.eInfectedLaserTimer - dt);
              const diff = Math.atan2(Math.sin(angleToPlayer - this.eAngle), Math.cos(angleToPlayer - this.eAngle));
              this.eAngle += Math.sign(diff) * Math.min(Math.abs(diff), dt * 2.2);
              this.eCastAnim = 0.85;
            } else {
              this.eAngle = angleToPlayer;
            }

            if (dist > this.eRadius + playerRadius + 14) {
              const moveMult = this.eInfectedLaserTimer > 0 ? 0.35 : 1;
              this.ex += Math.cos(angleToPlayer) * bossMoveSpeed * moveMult * dt;
              this.ey += Math.sin(angleToPlayer) * bossMoveSpeed * moveMult * dt;
            }

            if (dist <= this.eRadius + playerRadius + 24 && this.eInfectedMeleeCd <= 0) {
              this.eInfectedMeleeCd = 1.0;
              this.eInfectedPunchAnim = 1.0;
              this.sfx.punch();
              this.slashes.push({
                x: this.ex + Math.cos(angleToPlayer) * 34,
                y: this.ey + Math.sin(angleToPlayer) * 34,
                angle: angleToPlayer,
                radius: 102,
                color: '#eab308',
                isSmash: false,
                life: 0.2,
                maxLife: 0.2,
              });
              this.damagePlayer(20, Math.cos(angleToPlayer) * 210, Math.sin(angleToPlayer) * 210, this.ex, this.ey);
            }

            if (this.eInfectedBlasterCd <= 0 && dist <= 820) {
              this.eInfectedBlasterCd = 3.5;
              this.eCastAnim = 1.0;
              this.sfx.orb();
              const hands = getInfiniteEnemyEmitterOrigins(
                'infected_speakerman',
                this.ex,
                this.ey,
                this.eRadius,
                this.getEnemySpriteOpts()
              ).hands;
              for (const muzzle of hands) {
                for (const spread of [-0.08, 0.08] as const) {
                  const sAng = Math.atan2(this.py - muzzle.y, this.px - muzzle.x) + spread;
                  this.projectiles.push({
                    fromPlayer: false,
                    x: muzzle.x + Math.cos(sAng) * 10,
                    y: muzzle.y + Math.sin(sAng) * 10,
                    vx: Math.cos(sAng) * 690,
                    vy: Math.sin(sAng) * 690,
                    radius: 13,
                    damage: 15,
                    knockback: 130,
                    color: '#eab308',
                    coreColor: '#fef08a',
                    life: 2.2,
                    splashRadius: 42,
                    kind: 'orb',
                  });
                }
              }
            } else if (this.eInfectedLaserCd <= 0 && dist <= 850 && this.eInfectedLaserTimer <= 0) {
              this.eInfectedLaserCd = 12.0;
              this.eInfectedLaserWindup = 0.55;
              this.telegraphs.push({
                x1: this.ex,
                y1: this.ey,
                x2: this.ex + Math.cos(angleToPlayer) * 860,
                y2: this.ey + Math.sin(angleToPlayer) * 860,
                color: '#eab308',
                life: 0.55,
                maxLife: 0.55,
              });
            } else if (this.eInfectedScreamCd <= 0 && dist <= 350 && this.eInfectedScreamTimer <= 0 && this.eInfectedLaserTimer <= 0) {
              this.eInfectedScreamCd = 8.0;
              this.eInfectedScreamTimer = 2.0;
              this.eInfectedScreamTick = 0;
              this.eCastAnim = 1.0;
              this.sfx.speakerWave();
            }
          }
        } else if (this.eInfectedPhase === 'phase2') {
          // Phase 2: G-T 3.0 (1000 HP, 35 melee, 6 orange lasers 5s 35dps / 10s cd, ram 75 dmg / 10s cd)
          const gt3Speed = 200 * bossSlowMult;
          if (this.eInfectedRamWindup > 0) {
            this.eInfectedRamWindup = Math.max(0, this.eInfectedRamWindup - dt);
            this.eInfectedRamAngle = angleToPlayer;
            this.eAngle = angleToPlayer;
            if (this.eInfectedRamWindup <= 0) {
              this.eInfectedRamTimer = 0.62;
              this.eInfectedRamHitDone = false;
              this.eInfectedTrailTimer = 0;
              this.sfx.dash();
            }
          } else if (this.eInfectedRamTimer > 0) {
            this.eInfectedRamTimer = Math.max(0, this.eInfectedRamTimer - dt);
            this.eAngle = this.eInfectedRamAngle;
            const ramSpd = 760 * bossSlowMult;
            this.ex += Math.cos(this.eInfectedRamAngle) * ramSpd * dt;
            this.ey += Math.sin(this.eInfectedRamAngle) * ramSpd * dt;
            this.eInfectedTrailTimer -= dt;
            if (this.eInfectedTrailTimer <= 0) {
              this.eInfectedTrailTimer = 0.045;
              this.afterimages.push({
                kind: 'enemy',
                x: this.ex,
                y: this.ey,
                angle: this.eAngle,
                life: 0.2,
                maxLife: 0.2,
                infectedGt3Phase: true,
              });
            }
            if (!this.eInfectedRamHitDone && Math.hypot(this.px - this.ex, this.py - this.ey) <= this.eRadius + playerRadius + 26) {
              this.eInfectedRamHitDone = true;
              this.damagePlayer(
                75,
                Math.cos(this.eInfectedRamAngle) * 380,
                Math.sin(this.eInfectedRamAngle) * 380,
                this.ex,
                this.ey
              );
              this.sfx.explosion(0.32);
              this.screenShake = Math.max(this.screenShake, 11);
            }
          } else if (this.eInfectedLaserWindup > 0) {
            this.eInfectedLaserWindup = Math.max(0, this.eInfectedLaserWindup - dt);
            this.eAngle = angleToPlayer;
            if (this.eInfectedLaserWindup <= 0) {
              this.eInfectedLaserTimer = 5.0;
              this.sfx.laser(5.0);
              const beamCount = 6;
              const dmgPerTickPerBeam = (35 * 0.2) / beamCount;
              for (let bi = 0; bi < beamCount; bi++) {
                const spreadOff = (bi - 2.5) * 0.14;
                this.spawnSustainedBeam({
                  fromPlayer: false,
                  emitterIndex: bi,
                  getOrigin: () => {
                    const em = getInfiniteEnemyEmitterOrigins(
                      'g_t_3',
                      this.ex,
                      this.ey,
                      this.eRadius,
                      this.getEnemySpriteOpts()
                    );
                    return em.pods[bi] ?? em.core;
                  },
                  angle: angleToPlayer + spreadOff * 0.25,
                  length: 980,
                  width: 11,
                  color: '#fb923c',
                  followOwnerAim: false,
                  trackRate: 1.55,
                  duration: 5.0,
                  ticks: 25,
                  damagePerTick: dmgPerTickPerBeam,
                  knockbackPerTick: 12,
                });
              }
            }
          } else {
            if (this.eInfectedLaserTimer > 0) {
              this.eInfectedLaserTimer = Math.max(0, this.eInfectedLaserTimer - dt);
              const diff = Math.atan2(Math.sin(angleToPlayer - this.eAngle), Math.cos(angleToPlayer - this.eAngle));
              this.eAngle += Math.sign(diff) * Math.min(Math.abs(diff), dt * 2.2);
              this.eCastAnim = 0.85;
            } else {
              this.eAngle = angleToPlayer;
            }

            if (dist > this.eRadius + playerRadius + 14) {
              const moveMult = this.eInfectedLaserTimer > 0 ? 0.35 : 1;
              this.ex += Math.cos(angleToPlayer) * gt3Speed * moveMult * dt;
              this.ey += Math.sin(angleToPlayer) * gt3Speed * moveMult * dt;
            }

            if (dist <= this.eRadius + playerRadius + 24 && this.eInfectedMeleeCd <= 0) {
              this.eInfectedMeleeCd = 1.2;
              this.eInfectedPunchAnim = 1.0;
              this.sfx.punch();
              this.slashes.push({
                x: this.ex + Math.cos(angleToPlayer) * 34,
                y: this.ey + Math.sin(angleToPlayer) * 34,
                angle: angleToPlayer,
                radius: 100,
                color: '#fb923c',
                isSmash: false,
                life: 0.2,
                maxLife: 0.2,
              });
              this.damagePlayer(35, Math.cos(angleToPlayer) * 280, Math.sin(angleToPlayer) * 280, this.ex, this.ey);
            }

            if (this.eInfectedLaserCd <= 0 && dist <= 820 && this.eInfectedLaserTimer <= 0) {
              this.eInfectedLaserCd = 10.0;
              this.eInfectedLaserWindup = 0.6;
              this.telegraphs.push({
                x1: this.ex,
                y1: this.ey,
                x2: this.ex + Math.cos(angleToPlayer) * 860,
                y2: this.ey + Math.sin(angleToPlayer) * 860,
                color: '#fb923c',
                life: 0.6,
                maxLife: 0.6,
              });
            } else if (this.eInfectedRamCd <= 0 && dist <= 680 && this.eInfectedLaserTimer <= 0) {
              this.eInfectedRamCd = 10.0;
              this.eInfectedRamWindup = 0.55;
              this.telegraphs.push({
                x1: this.ex,
                y1: this.ey,
                x2: this.ex + Math.cos(angleToPlayer) * 460,
                y2: this.ey + Math.sin(angleToPlayer) * 460,
                color: '#fb923c',
                life: 0.55,
                maxLife: 0.55,
              });
            }
          }
        }
      }
    } else if (this.enemyId === 'astroduchess') {
      if (this.eHp > 0 && dt > 0) {
        const isPhase2 = this.eDuchessPhase === 'phase2';
        const dmgMult = isPhase2 ? 2 : 1;
        const playerRadius = this.pRadius * this.pScaleMultiplier;

        this.eDuchessPunchAnim = Math.max(0, this.eDuchessPunchAnim - dt * 3.8);
        this.eDuchessMeleeCd = Math.max(0, this.eDuchessMeleeCd - dt);
        this.eDuchessLaserCd = Math.max(0, this.eDuchessLaserCd - dt);
        this.eDuchessRingCd = Math.max(0, this.eDuchessRingCd - dt);
        this.eDuchessRingLaserBurstTimer = Math.max(0, this.eDuchessRingLaserBurstTimer - dt);
        if (isPhase2) {
          this.eDuchessDashCd = Math.max(0, this.eDuchessDashCd - dt);
          this.eDuchessShieldCd = Math.max(0, this.eDuchessShieldCd - dt);
          if (this.eShieldHp <= 0 && this.eDuchessShieldCd <= 0 && this.eDuchessRingState === 'idle') {
            this.eShieldHp = Math.round(200 * this.coopBossHpMult);
            this.eDuchessShieldCd = 5.0;
            this.sfx.shield();
            this.spawnBurst(this.ex, this.ey, '#fb7185', 16);
            this.spawnFloatingText(this.ex, this.ey - this.eRadius - 22, '🛡 ЩИТ (200 HP)', '#fb7185', true);
          }
        }

        const ringSpinRate =
          this.eDuchessRingState === 'windup'
            ? 6 + Math.max(0, 1 - this.eDuchessRingTimer / 3.0) * 26
            : this.eDuchessRingState === 'charge'
              ? 34
              : isPhase2
                ? 5.5
                : 2.6;
        this.eDuchessRingSpin += dt * ringSpinRate;

        // Active 3s Rear Claw Lasers (3 dmg/0.2s in P1, 6 dmg/0.2s in P2)
        if (this.eDuchessLaserTimer > 0) {
          this.eDuchessLaserTimer = Math.max(0, this.eDuchessLaserTimer - dt);
          const lDiff = Math.atan2(
            Math.sin(angleToPlayer - this.eDuchessLaserAngle),
            Math.cos(angleToPlayer - this.eDuchessLaserAngle)
          );
          this.eDuchessLaserAngle += Math.sign(lDiff) * Math.min(Math.abs(lDiff), dt * 1.75);
          this.eCastAnim = 0.85;
          this.eDuchessLaserTick -= dt;
          if (this.eDuchessLaserTick <= 0) {
            this.eDuchessLaserTick = 0.2;
            const emitters = getAstroDuchessEmitterWorldPositions(
              this.ex,
              this.ey,
              this.eRadius,
              this.getEnemySpriteOpts()
            );
            const focusDist = Math.min(920, Math.max(220, dist));
            const aimX = this.ex + Math.cos(this.eDuchessLaserAngle) * focusDist;
            const aimY = this.ey + Math.sin(this.eDuchessLaserAngle) * focusDist;
            let hitClaw: { x: number; y: number } | null = null;
            for (const cl of emitters.claws) {
              const cAng = Math.atan2(aimY - cl.y, aimX - cl.x);
              const lx2 = cl.x + Math.cos(cAng) * 1020;
              const ly2 = cl.y + Math.sin(cAng) * 1020;
              if (this.segmentCircleHit(cl.x, cl.y, lx2, ly2, this.px, this.py, playerRadius + 10)) {
                hitClaw = cl;
                break;
              }
            }
            if (hitClaw) {
              const tickDmg = 3 * dmgMult;
              if (!this.coopActiveAiTargetId || this.coopActiveAiTargetId === this.coopMyId) {
                if (this.isPlayerAbsorbingLasers()) {
                  this.healTvmanFromLaser(tickDmg);
                } else {
                  this.damagePlayer(tickDmg, 0, 0, hitClaw.x, hitClaw.y, true);
                }
              } else {
                this.damagePlayer(tickDmg, 0, 0, hitClaw.x, hitClaw.y, true);
              }
            }
          }
        }

        // Ring Spin Attack: 3s spin-up -> high-speed flight -> pre-collision laser knockback (40 / 80 dmg)
        if (this.eDuchessRingState === 'windup') {
          this.eDuchessRingTimer = Math.max(0, this.eDuchessRingTimer - dt);
          this.eAngle = angleToPlayer;
          const driftSpd = bossMoveSpeed * 0.25;
          this.ex += (Math.cos(angleToPlayer) * driftSpd + this.evx) * dt;
          this.ey += (Math.sin(angleToPlayer) * driftSpd + this.evy) * dt;
          if (Math.random() < 0.45) {
            this.addParticle({
              x: this.ex + (Math.random() - 0.5) * this.eRadius * 1.4,
              y: this.ey + (Math.random() - 0.5) * this.eRadius * 1.4,
              vx: (Math.random() - 0.5) * 60,
              vy: (Math.random() - 0.5) * 60,
              size: 4.5,
              color: Math.random() > 0.35 ? '#ef4444' : '#fecaca',
              life: 0.24,
              maxLife: 0.24,
            });
          }
          if (this.eDuchessRingTimer <= 0) {
            this.eDuchessRingState = 'charge';
            this.eDuchessRingTimer = 1.15;
            this.eDuchessRingAngle = angleToPlayer;
            this.eDuchessTrailTimer = 0;
            this.sfx.dash();
          }
        } else if (this.eDuchessRingState === 'charge') {
          this.eDuchessRingTimer = Math.max(0, this.eDuchessRingTimer - dt);
          const angDiff = Math.atan2(
            Math.sin(angleToPlayer - this.eDuchessRingAngle),
            Math.cos(angleToPlayer - this.eDuchessRingAngle)
          );
          this.eDuchessRingAngle += Math.sign(angDiff) * Math.min(Math.abs(angDiff), dt * 1.45);
          this.eAngle = this.eDuchessRingAngle;
          const flySpeed = (isPhase2 ? 930 : 850) * bossSlowMult;
          this.ex += Math.cos(this.eDuchessRingAngle) * flySpeed * dt;
          this.ey += Math.sin(this.eDuchessRingAngle) * flySpeed * dt;
          this.eDuchessTrailTimer -= dt;
          if (this.eDuchessTrailTimer <= 0) {
            this.eDuchessTrailTimer = 0.04;
            this.afterimages.push({
              kind: 'enemy',
              x: this.ex,
              y: this.ey,
              angle: this.eAngle,
              life: 0.2,
              maxLife: 0.2,
              duchessPhase2: isPhase2,
            });
          }
          // Right before collision: stop and blast player away with lasers (40 dmg P1 / 80 dmg P2)
          if (dist <= this.eRadius + playerRadius + 78) {
            this.eDuchessRingState = 'idle';
            this.eDuchessRingCd = 7.5;
            this.eDuchessRingTimer = 0;
            this.eDuchessRingLaserBurstTimer = 0.34;
            this.eDuchessRingAngle = angleToPlayer;
            this.evx = 0;
            this.evy = 0;
            this.eCastAnim = 1.0;
            this.sfx.laser(0.45);
            this.screenShake = Math.min(18, this.screenShake + 11);
            const ringDmg = 40 * dmgMult;
            this.shockwaves.push({
              x: this.px,
              y: this.py,
              radius: 16,
              maxRadius: 155,
              color: '#ef4444',
              life: 0.3,
              maxLife: 0.3,
            });
            this.spawnBurst(this.px, this.py, '#ef4444', 18);
            if (!this.coopActiveAiTargetId || this.coopActiveAiTargetId === this.coopMyId) {
              if (this.isPlayerAbsorbingLasers()) {
                this.healTvmanFromLaser(ringDmg);
              } else {
                this.damagePlayer(
                  ringDmg,
                  Math.cos(angleToPlayer) * 780,
                  Math.sin(angleToPlayer) * 780,
                  this.ex,
                  this.ey,
                  true
                );
              }
            } else {
              this.damagePlayer(
                ringDmg,
                Math.cos(angleToPlayer) * 780,
                Math.sin(angleToPlayer) * 780,
                this.ex,
                this.ey,
                true
              );
            }
          } else if (this.eDuchessRingTimer <= 0) {
            this.eDuchessRingState = 'idle';
            this.eDuchessRingCd = 7.5;
          }
        } else if (this.eDuchessDashTimer > 0) {
          // Phase 2 Dash
          this.eDuchessDashTimer = Math.max(0, this.eDuchessDashTimer - dt);
          this.eAngle = angleToPlayer;
          this.ex += this.eDuchessDashVx * bossSlowMult * dt;
          this.ey += this.eDuchessDashVy * bossSlowMult * dt;
          this.eDuchessTrailTimer -= dt;
          if (this.eDuchessTrailTimer <= 0) {
            this.eDuchessTrailTimer = 0.045;
            this.afterimages.push({
              kind: 'enemy',
              x: this.ex,
              y: this.ey,
              angle: this.eAngle,
              life: 0.2,
              maxLife: 0.2,
              duchessPhase2: true,
            });
          }
        } else {
          this.eAngle = angleToPlayer;
          const moveScale = this.eDuchessLaserTimer > 0 ? 0.52 : 1;
          if (!isPhase2) {
            // Phase 1 Signature: constantly backs away if player gets too close
            if (dist < 330) {
              this.ex += (-Math.cos(angleToPlayer) * bossMoveSpeed * 1.05 * moveScale + this.evx) * dt;
              this.ey += (-Math.sin(angleToPlayer) * bossMoveSpeed * 1.05 * moveScale + this.evy) * dt;
            } else if (dist <= 470) {
              const strafeAng = angleToPlayer + Math.PI / 2;
              const strafeDir = Math.sin(this.time * 1.35) >= 0 ? 1 : -1;
              this.ex += (Math.cos(strafeAng) * strafeDir * bossMoveSpeed * 0.65 * moveScale + this.evx) * dt;
              this.ey += (Math.sin(strafeAng) * strafeDir * bossMoveSpeed * 0.65 * moveScale + this.evy) * dt;
            } else {
              this.ex += (Math.cos(angleToPlayer) * bossMoveSpeed * 0.78 * moveScale + this.evx) * dt;
              this.ey += (Math.sin(angleToPlayer) * bossMoveSpeed * 0.78 * moveScale + this.evy) * dt;
            }
          } else {
            // Phase 2: relentless pursuit (never backs away)
            if (dist > this.eRadius + playerRadius + 16) {
              this.ex += (Math.cos(angleToPlayer) * bossMoveSpeed * 1.12 * moveScale + this.evx) * dt;
              this.ey += (Math.sin(angleToPlayer) * bossMoveSpeed * 1.12 * moveScale + this.evy) * dt;
            } else {
              this.ex += this.evx * dt;
              this.ey += this.evy * dt;
            }
          }

          // 1. Melee Strike (15 dmg P1 / 30 dmg P2, max once per 1.2s)
          if (this.eDuchessMeleeCd <= 0 && dist <= this.eRadius + playerRadius + 40) {
            this.eDuchessMeleeCd = 1.2;
            this.eDuchessPunchAnim = 1.0;
            this.sfx.punch();
            this.slashes.push({
              x: this.ex + Math.cos(angleToPlayer) * 38,
              y: this.ey + Math.sin(angleToPlayer) * 38,
              angle: angleToPlayer,
              radius: 96,
              color: '#ef4444',
              isSmash: false,
              life: 0.2,
              maxLife: 0.2,
            });
            this.damagePlayer(
              15 * dmgMult,
              Math.cos(angleToPlayer) * 260,
              Math.sin(angleToPlayer) * 260,
              this.ex,
              this.ey
            );
          }

          // 2. Ring Spin Windup -> Fly -> Laser Knockback (max once per ~7.5s, 3s spin)
          if (this.eDuchessRingCd <= 0 && this.eDuchessLaserTimer <= 0 && dist <= 920) {
            this.eDuchessRingCd = 7.5;
            this.eDuchessRingState = 'windup';
            this.eDuchessRingTimer = 3.0;
            this.sfx.hammerSpin();
            this.spawnFloatingText(
              this.ex,
              this.ey - this.eRadius - 20,
              '⭕ РАСКРУТКА КОЛЬЦА!',
              '#ef4444',
              true
            );
          } else if (this.eDuchessLaserCd <= 0 && this.eDuchessLaserTimer <= 0 && dist <= 920) {
            // 3. Rear Claw Lasers (3 dmg/0.2s P1, 6 dmg/0.2s P2, 3s duration, max once per 5s)
            this.eDuchessLaserCd = 5.0;
            this.eDuchessLaserTimer = 3.0;
            this.eDuchessLaserTick = 0;
            this.eDuchessLaserAngle = angleToPlayer;
            this.eCastAnim = 1.0;
            this.sfx.laser(3.0);
            this.spawnFloatingText(
              this.ex,
              this.ey - this.eRadius - 20,
              '⚡ ЛАЗЕРЫ КЛЕШЕН!',
              '#ef4444',
              true
            );
          } else if (isPhase2 && this.eDuchessDashCd <= 0 && this.eDuchessLaserTimer <= 0 && dist > 160) {
            // 4. Phase 2 Dash
            this.eDuchessDashCd = 3.2;
            this.eDuchessDashTimer = 0.36;
            this.eDuchessDashVx = Math.cos(angleToPlayer) * 900;
            this.eDuchessDashVy = Math.sin(angleToPlayer) * 900;
            this.eDuchessTrailTimer = 0;
            this.sfx.dash();
            this.shockwaves.push({
              x: this.ex,
              y: this.ey,
              radius: 18,
              maxRadius: 135,
              color: '#ef4444',
              life: 0.28,
              maxLife: 0.28,
            });
          }
        }
      }
    }

    const damp = Math.pow(0.002, dt);
    this.evx *= damp;
    this.evy *= damp;
    const epad = this.eRadius + 24;
    this.ex = Math.max(epad, Math.min(ARENA_W - epad, this.ex));
    this.ey = Math.max(epad, Math.min(ARENA_H - epad, this.ey));
  }

  private updateAllyDetainer(dt: number) {
    if (
      this.sandboxTimeStopped ||
      this.pTvmanCoreLaserTimer > 0 ||
      this.pTvmanScreenFreezeAllyTimer > 0 ||
      this.pClockTimeStopTimer > 0 ||
      this.allyClockFreezeTimer > 0 ||
      (this.charId === 'watchman_tvman' && this.pWmTvRedScreenTimer > 0) ||
      (this.charId === 'astro_speakerman' && this.pAstroAirShotTimer > 0) ||
      (this.charId === 'injured_speakerman' && this.pInjuredSpeakerSpinTimer > 0) ||
      (this.charId === 'injured_titan' &&
        this.pInjuredTitanYouAreMineTimer > 0 &&
        this.pInjuredTitanYouAreMineTargetKey === 'ally')
    ) {
      const grabbedByTitan =
        this.charId === 'injured_titan' &&
        this.pInjuredTitanYouAreMineTimer > 0 &&
        this.pInjuredTitanYouAreMineTargetKey === 'ally';
      if (!grabbedByTitan && Math.random() < 0.35) {
        this.addParticle({
          x: this.allyEx + (Math.random() - 0.5) * this.allyRadius * 1.5,
          y: this.allyEy + (Math.random() - 0.5) * this.allyRadius * 1.5,
          vx: (Math.random() - 0.5) * 35,
          vy: (Math.random() - 0.5) * 35,
          size: 5,
          color:
            this.sandboxTimeStopped || this.pClockTimeStopTimer > 0 || this.allyClockFreezeTimer > 0
              ? '#facc15'
              : this.pTvmanCoreLaserTimer > 0
                ? '#a855f7'
                : this.pTvmanActiveScreenMode === 'red' || (this.charId === 'watchman_tvman' && this.pWmTvRedScreenTimer > 0)
                  ? '#ef4444'
                  : '#ffffff',
          life: 0.2,
          maxLife: 0.2,
        });
      }
      dt = 0;
    }

    if (this.allyGeneralStunTimer > 0 && dt > 0) {
      this.allyGeneralStunTimer = Math.max(0, this.allyGeneralStunTimer - dt);
      const damp = Math.pow(0.002, dt);
      this.allyVx *= damp;
      this.allyVy *= damp;
      this.allyEx += this.allyVx * dt;
      this.allyEy += this.allyVy * dt;
      const apad = this.allyRadius + 24;
      this.allyEx = Math.max(apad, Math.min(ARENA_W - apad, this.allyEx));
      this.allyEy = Math.max(apad, Math.min(ARENA_H - apad, this.allyEy));
      if (Math.random() < 0.35) {
        this.addParticle({
          x: this.allyEx + (Math.random() - 0.5) * this.allyRadius,
          y: this.allyEy - this.allyRadius * 0.7 + (Math.random() - 0.5) * 16,
          vx: (Math.random() - 0.5) * 50,
          vy: -30 - Math.random() * 35,
          size: 4.5,
          color: Math.random() > 0.4 ? '#facc15' : '#c084fc',
          life: 0.24,
          maxLife: 0.24,
        });
      }
      return;
    }

    if (
      dt > 0 &&
      !this.isPvpMode &&
      !this.isCoopMode &&
      !this.activeBossSummonTarget &&
      !this.activeBossArmDroneTarget &&
      ((this.charId === 'gt5' && this.pGt5InvisibleTimer > 0) ||
        (this.charId === 'drillman' && this.pDrillBurrowTimer > 0)) &&
      this.allyCharmedTimer <= 0
    ) {
      this.allyLaserTimer = 0;
      this.allyLaserWindup = 0;
      const damp = Math.pow(0.002, dt);
      this.allyVx *= damp;
      this.allyVy *= damp;
      this.allyEx += this.allyVx * dt;
      this.allyEy += this.allyVy * dt;
      const apad = this.allyRadius + 24;
      this.allyEx = Math.max(apad, Math.min(ARENA_W - apad, this.allyEx));
      this.allyEy = Math.max(apad, Math.min(ARENA_H - apad, this.allyEy));
      return;
    }

    if (this.allyCharmedTimer > 0 && dt > 0) {
      this.allyCharmAttackCd = Math.max(0, this.allyCharmAttackCd - dt);
      const detSpeed = ENEMIES.detainer.speed;
      if (this.eHp > 0 && this.eCharmedTimer <= 0) {
        const dxMain = this.ex - this.allyEx;
        const dyMain = this.ey - this.allyEy;
        const distMain = Math.max(1, Math.hypot(dxMain, dyMain));
        const angToMain = Math.atan2(dyMain, dxMain);
        this.allyAngle = angToMain;
        if (distMain > this.allyRadius + this.eRadius + 26) {
          this.allyEx += (Math.cos(angToMain) * detSpeed * 1.05 + this.allyVx) * dt;
          this.allyEy += (Math.sin(angToMain) * detSpeed * 1.05 + this.allyVy) * dt;
        }
        if (this.allyCharmAttackCd <= 0 && distMain <= this.allyRadius + this.eRadius + 64) {
          this.allyCharmAttackCd = 0.85;
          this.allyPunchAnim = 1.0;
          this.sfx.punch();
          this.slashes.push({
            x: this.allyEx + Math.cos(angToMain) * 38,
            y: this.allyEy + Math.sin(angToMain) * 38,
            angle: angToMain,
            radius: 92,
            color: '#4ade80',
            isSmash: false,
            life: 0.2,
            maxLife: 0.2,
          });
          this.damageTarget(
            'main',
            36,
            Math.cos(angToMain) * 260,
            Math.sin(angToMain) * 260,
            '#4ade80',
            false,
            { bypassTimeStop: true, bypassCharm: true }
          );
        }
      } else {
        const angToPlayer = Math.atan2(this.py - this.allyEy, this.px - this.allyEx);
        this.allyAngle = angToPlayer;
      }
      const damp = Math.pow(0.002, dt);
      this.allyVx *= damp;
      this.allyVy *= damp;
      const apad = this.allyRadius + 24;
      this.allyEx = Math.max(apad, Math.min(ARENA_W - apad, this.allyEx));
      this.allyEy = Math.max(apad, Math.min(ARENA_H - apad, this.allyEy));
      return;
    }

    let allySlowMult = this.pExecSlowAllyTimer > 0 ? 0.4 : 1;
    if (this.pTvmanScreenSlowAllyTimer > 0) {
      allySlowMult = Math.min(allySlowMult, 0.3);
    } else if (this.pTvmanFireAllyTimer > 0) {
      allySlowMult = Math.min(allySlowMult, 0.9);
    }
    if (this.pSpeakerSoundBlastEnemySlowAlly > 0) {
      allySlowMult = Math.min(allySlowMult, 0.25);
    }
    if (
      (this.charId === 'injured_speakerman' && this.pInjuredSpeakerSoundBlastTimer > 0) ||
      (this.charId === 'upgrade_scientist' && this.pUscSoundBlastTimer > 0) ||
      (this.charId === 'astro_speakerman' && this.pAstroSoundBlastTimer > 0)
    ) {
      allySlowMult = 0; // 100% slowed during Sound Blast
    }
    if (this.pInjuredTitanSlowAlly > 0) {
      allySlowMult = Math.min(allySlowMult, 0.7);
    }
    const detSpeed = ENEMIES.detainer.speed * allySlowMult;
    const dx = this.px - this.allyEx;
    const dy = this.py - this.allyEy;
    const dist = Math.max(1, Math.hypot(dx, dy));
    const angleToPlayer = Math.atan2(dy, dx);

    if (this.pExecSlowAllyTimer > 0 && Math.random() < 0.28) {
      this.addParticle({
        x: this.allyEx + (Math.random() - 0.5) * this.allyRadius * 1.4,
        y: this.allyEy + (Math.random() - 0.5) * this.allyRadius * 1.2,
        vx: 0,
        vy: -24,
        size: 4,
        color: '#ef4444',
        life: 0.25,
        maxLife: 0.25,
      });
    }

    this.allyAngle = angleToPlayer;
    this.allyLaserCd -= dt;

    if (this.allyLaserWindup > 0) {
      this.allyLaserWindup -= dt;
      this.allyEx += (Math.cos(angleToPlayer) * detSpeed * 0.5 + this.allyVx) * dt;
      this.allyEy += (Math.sin(angleToPlayer) * detSpeed * 0.5 + this.allyVy) * dt;
      if (this.allyLaserWindup <= 0) {
        this.allyLaserTimer = 5.0;
        this.allyLaserTick = 0;
        this.allyLaserCd = 10.0;
        this.allyCastAnim = 1;
        this.sfx.laser(5.0);
      }
    } else if (this.allyLaserTimer > 0) {
      this.allyLaserTimer -= dt;
      this.allyLaserTick -= dt;

      const angDiff = Math.atan2(
        Math.sin(angleToPlayer - this.allyLaserAngle),
        Math.cos(angleToPlayer - this.allyLaserAngle)
      );
      this.allyLaserAngle += Math.sign(angDiff) * Math.min(Math.abs(angDiff), dt * 1.3);

      this.allyEx += (Math.cos(angleToPlayer) * detSpeed * 0.48 + this.allyVx) * dt;
      this.allyEy += (Math.sin(angleToPlayer) * detSpeed * 0.48 + this.allyVy) * dt;

      if (this.allyLaserTick <= 0) {
        this.allyLaserTick = 0.2;
        const claws = getDetainerClawWorldPositions(this.allyEx, this.allyEy, this.allyRadius, this.getAllySpriteOpts());
        const lx1 = (claws[0].x + claws[1].x) * 0.5;
        const ly1 = (claws[0].y + claws[1].y) * 0.5;
        const lx2 = lx1 + Math.cos(this.allyLaserAngle) * 1050;
        const ly2 = ly1 + Math.sin(this.allyLaserAngle) * 1050;
        if (this.segmentCircleHit(lx1, ly1, lx2, ly2, this.px, this.py, this.pRadius + 10)) {
          if (this.isPlayerAbsorbingLasers()) {
            this.healTvmanFromLaser(5);
          } else {
            this.damagePlayer(6, 0, 0, this.allyEx, this.allyEy, true);
          }
        }
      }
    } else {
      const moveScale = dist > this.pRadius + this.allyRadius + 16 ? 1 : 0.25;
      this.allyEx += (Math.cos(angleToPlayer) * detSpeed * moveScale + this.allyVx) * dt;
      this.allyEy += (Math.sin(angleToPlayer) * detSpeed * moveScale + this.allyVy) * dt;

      this.allyTrailTimer -= dt;
      if (moveScale > 0.5 && this.allyTrailTimer <= 0) {
        this.allyTrailTimer = 0.11;
        this.afterimages.push({
          kind: 'ally',
          x: this.allyEx,
          y: this.allyEy,
          angle: this.allyAngle,
          life: 0.14,
          maxLife: 0.14,
        });
      }

      if (this.allyLaserCd <= 0) {
        this.allyLaserWindup = 0.55;
        this.allyLaserAngle = angleToPlayer;
        this.spawnFloatingText(this.allyEx, this.allyEy - this.allyRadius - 18, 'АСТРО ЛАЗЕР!', '#facc15', true);
      }
    }

    if (this.allyPunchCd <= 0 && dist <= this.pRadius + this.allyRadius + 52) {
      this.allyPunchCd = 1.5;
      this.allyPunchAnim = 1.0;
      this.sfx.punch();
      this.slashes.push({
        x: this.allyEx + Math.cos(angleToPlayer) * 40,
        y: this.allyEy + Math.sin(angleToPlayer) * 40,
        angle: angleToPlayer,
        radius: 96,
        color: '#fb923c',
        isSmash: false,
        life: 0.2,
        maxLife: 0.2,
      });
      this.damagePlayer(40, Math.cos(angleToPlayer) * 440, Math.sin(angleToPlayer) * 440, this.allyEx, this.allyEy);
    }

    if (this.allyHeldOrbs.length > 0) {
      this.allyOrbHoldTimer -= dt;
      if (this.allyOrbHoldTimer <= 0) {
        this.allyCastAnim = 1;
        this.sfx.orb();
        const count = this.allyHeldOrbs.length;
        const claws = getDetainerClawWorldPositions(this.allyEx, this.allyEy, this.allyRadius, this.getAllySpriteOpts());
        for (let i = 0; i < count; i++) {
          const held = this.allyHeldOrbs[i];
          const spread = (i - (count - 1) / 2) * 0.16;
          const throwAngle = angleToPlayer + spread;
          const origin = claws[held.slot] ?? claws[0];
          this.projectiles.push({
            fromPlayer: false,
            x: origin.x,
            y: origin.y,
            vx: Math.cos(throwAngle) * 640,
            vy: Math.sin(throwAngle) * 640,
            radius: Math.max(13, held.radius),
            damage: held.damage,
            knockback: 180,
            color: '#fb923c',
            coreColor: '#fef08a',
            life: 2.5,
            kind: 'orb',
          });
        }
        this.spawnFloatingText(this.allyEx, this.allyEy - this.allyRadius - 18, 'ВОЗВРАТ ОРБОВ!', '#fb923c', true);
        this.allyHeldOrbs = [];
      }
    }

    const damp = Math.pow(0.002, dt);
    this.allyVx *= damp;
    this.allyVy *= damp;
    const apad = this.allyRadius + 24;
    this.allyEx = Math.max(apad, Math.min(ARENA_W - apad, this.allyEx));
    this.allyEy = Math.max(apad, Math.min(ARENA_H - apad, this.allyEy));
  }

  private updateAllyDuchess(rawDt: number) {
    if (!this.allyActive || this.allyHp <= 0 || this.allyEnemyId !== 'astroduchess') return;

    this.allyDuchessRingLaserBurstTimer = Math.max(0, this.allyDuchessRingLaserBurstTimer - rawDt);
    this.allyPunchAnim = Math.max(0, this.allyPunchAnim - rawDt * 3.8);
    let dt = rawDt;

    if (this.pSoundScreenTimer > 0) {
      const distToPlayer = Math.hypot(this.px - this.allyEx, this.py - this.allyEy);
      if (distToPlayer <= 400 + this.allyRadius) {
        if (Math.random() < 0.35) {
          this.addParticle({
            x: this.allyEx + (Math.random() - 0.5) * this.allyRadius * 1.5,
            y: this.allyEy + (Math.random() - 0.5) * this.allyRadius * 1.5,
            vx: (Math.random() - 0.5) * 40,
            vy: (Math.random() - 0.5) * 40,
            size: 5,
            color: '#ffffff',
            life: 0.2,
            maxLife: 0.2,
          });
        }
        dt = 0;
      }
    }

    if (
      this.sandboxTimeStopped ||
      this.pTvmanCoreLaserTimer > 0 ||
      this.pTvmanScreenFreezeAllyTimer > 0 ||
      this.pClockTimeStopTimer > 0 ||
      this.eClockFreezeTimer > 0 ||
      (this.charId === 'watchman_tvman' && this.pWmTvRedScreenTimer > 0) ||
      (this.charId === 'astro_speakerman' && this.pAstroAirShotTimer > 0) ||
      (this.charId === 'injured_speakerman' && this.pInjuredSpeakerSpinTimer > 0) ||
      (this.charId === 'injured_titan' &&
        this.pInjuredTitanYouAreMineTimer > 0 &&
        this.pInjuredTitanYouAreMineTargetKey === 'ally')
    ) {
      dt = 0;
    }

    if (this.allyGeneralStunTimer > 0 && dt > 0) {
      this.allyGeneralStunTimer = Math.max(0, this.allyGeneralStunTimer - dt);
      const damp = Math.pow(0.002, dt);
      this.allyVx *= damp;
      this.allyVy *= damp;
      this.allyEx += this.allyVx * dt;
      this.allyEy += this.allyVy * dt;
      const apad = this.allyRadius + 24;
      this.allyEx = Math.max(apad, Math.min(ARENA_W - apad, this.allyEx));
      this.allyEy = Math.max(apad, Math.min(ARENA_H - apad, this.allyEy));
      return;
    }

    if (
      dt > 0 &&
      !this.isPvpMode &&
      !this.isCoopMode &&
      ((this.charId === 'gt5' && this.pGt5InvisibleTimer > 0) ||
        (this.charId === 'drillman' && this.pDrillBurrowTimer > 0)) &&
      this.allyCharmedTimer <= 0
    ) {
      this.allyDuchessLaserTimer = 0;
      this.allyDuchessRingState = 'idle';
      const damp = Math.pow(0.002, dt);
      this.allyVx *= damp;
      this.allyVy *= damp;
      this.allyEx += this.allyVx * dt;
      this.allyEy += this.allyVy * dt;
      const apad = this.allyRadius + 24;
      this.allyEx = Math.max(apad, Math.min(ARENA_W - apad, this.allyEx));
      this.allyEy = Math.max(apad, Math.min(ARENA_H - apad, this.allyEy));
      return;
    }

    if (this.allyCharmedTimer > 0 && dt > 0) {
      this.allyCharmAttackCd = Math.max(0, this.allyCharmAttackCd - dt);
      const dSpeed = ENEMIES.astroduchess.speed;
      if (this.eHp > 0 && this.eCharmedTimer <= 0) {
        const dxMain = this.ex - this.allyEx;
        const dyMain = this.ey - this.allyEy;
        const distMain = Math.max(1, Math.hypot(dxMain, dyMain));
        const angToMain = Math.atan2(dyMain, dxMain);
        this.allyAngle = angToMain;
        if (distMain > this.allyRadius + this.eRadius + 26) {
          this.allyEx += (Math.cos(angToMain) * dSpeed + this.allyVx) * dt;
          this.allyEy += (Math.sin(angToMain) * dSpeed + this.allyVy) * dt;
        }
        if (this.allyCharmAttackCd <= 0 && distMain <= this.allyRadius + this.eRadius + 64) {
          this.allyCharmAttackCd = 0.85;
          this.allyPunchAnim = 1.0;
          this.sfx.punch();
          this.slashes.push({
            x: this.allyEx + Math.cos(angToMain) * 38,
            y: this.allyEy + Math.sin(angToMain) * 38,
            angle: angToMain,
            radius: 92,
            color: '#4ade80',
            isSmash: false,
            life: 0.2,
            maxLife: 0.2,
          });
          this.damageTarget(
            'main',
            36,
            Math.cos(angToMain) * 260,
            Math.sin(angToMain) * 260,
            '#4ade80',
            false,
            { bypassTimeStop: true, bypassCharm: true }
          );
        }
      } else {
        this.allyAngle = Math.atan2(this.py - this.allyEy, this.px - this.allyEx);
      }
      const damp = Math.pow(0.002, dt);
      this.allyVx *= damp;
      this.allyVy *= damp;
      const apad = this.allyRadius + 24;
      this.allyEx = Math.max(apad, Math.min(ARENA_W - apad, this.allyEx));
      this.allyEy = Math.max(apad, Math.min(ARENA_H - apad, this.allyEy));
      return;
    }

    if (dt <= 0) return;

    let allySlowMult = this.pExecSlowAllyTimer > 0 ? 0.4 : 1;
    if (this.pTvmanScreenSlowAllyTimer > 0) {
      allySlowMult = Math.min(allySlowMult, 0.3);
    } else if (this.pTvmanFireAllyTimer > 0) {
      allySlowMult = Math.min(allySlowMult, 0.9);
    }
    if (this.pSpeakerSoundBlastEnemySlowAlly > 0) {
      allySlowMult = Math.min(allySlowMult, 0.25);
    }
    if (
      (this.charId === 'injured_speakerman' && this.pInjuredSpeakerSoundBlastTimer > 0) ||
      (this.charId === 'upgrade_scientist' && this.pUscSoundBlastTimer > 0) ||
      (this.charId === 'astro_speakerman' && this.pAstroSoundBlastTimer > 0)
    ) {
      allySlowMult = 0;
    }
    if (this.pInjuredTitanSlowAlly > 0) {
      allySlowMult = Math.min(allySlowMult, 0.7);
    }

    const duchessSpeed = ENEMIES.astroduchess.speed * allySlowMult;
    const playerRadius = this.pRadius * this.pScaleMultiplier;
    const dx = this.px - this.allyEx;
    const dy = this.py - this.allyEy;
    const dist = Math.max(1, Math.hypot(dx, dy));
    const angleToPlayer = Math.atan2(dy, dx);

    this.allyDuchessMeleeCd = Math.max(0, this.allyDuchessMeleeCd - dt);
    this.allyDuchessLaserCd = Math.max(0, this.allyDuchessLaserCd - dt);
    this.allyDuchessRingCd = Math.max(0, this.allyDuchessRingCd - dt);

    const ringSpinRate =
      this.allyDuchessRingState === 'windup'
        ? 6 + Math.max(0, 1 - this.allyDuchessRingTimer / 3.0) * 26
        : this.allyDuchessRingState === 'charge'
          ? 34
          : 2.6;
    this.allyDuchessRingSpin += dt * ringSpinRate;

    // 3s Rear Claw Lasers (3 dmg / 0.2s, max once per 5s)
    if (this.allyDuchessLaserTimer > 0) {
      this.allyDuchessLaserTimer = Math.max(0, this.allyDuchessLaserTimer - dt);
      const lDiff = Math.atan2(
        Math.sin(angleToPlayer - this.allyDuchessLaserAngle),
        Math.cos(angleToPlayer - this.allyDuchessLaserAngle)
      );
      this.allyDuchessLaserAngle += Math.sign(lDiff) * Math.min(Math.abs(lDiff), dt * 1.75);
      this.allyCastAnim = 0.85;
      this.allyDuchessLaserTick -= dt;
      if (this.allyDuchessLaserTick <= 0) {
        this.allyDuchessLaserTick = 0.2;
        const emitters = getAstroDuchessEmitterWorldPositions(
          this.allyEx,
          this.allyEy,
          this.allyRadius,
          this.getAllySpriteOpts()
        );
        const focusDist = Math.min(920, Math.max(220, dist));
        const aimX = this.allyEx + Math.cos(this.allyDuchessLaserAngle) * focusDist;
        const aimY = this.allyEy + Math.sin(this.allyDuchessLaserAngle) * focusDist;
        let hitClaw: { x: number; y: number } | null = null;
        for (const cl of emitters.claws) {
          const cAng = Math.atan2(aimY - cl.y, aimX - cl.x);
          const lx2 = cl.x + Math.cos(cAng) * 1020;
          const ly2 = cl.y + Math.sin(cAng) * 1020;
          if (this.segmentCircleHit(cl.x, cl.y, lx2, ly2, this.px, this.py, playerRadius + 10)) {
            hitClaw = cl;
            break;
          }
        }
        if (hitClaw) {
          if (!this.coopActiveAiTargetId || this.coopActiveAiTargetId === this.coopMyId) {
            if (this.isPlayerAbsorbingLasers()) {
              this.healTvmanFromLaser(3);
            } else {
              this.damagePlayer(3, 0, 0, hitClaw.x, hitClaw.y, true);
            }
          } else {
            this.damagePlayer(3, 0, 0, hitClaw.x, hitClaw.y, true);
          }
        }
      }
    }

    // Ring Spin -> Charge -> Laser Pushback (40 dmg)
    if (this.allyDuchessRingState === 'windup') {
      this.allyDuchessRingTimer = Math.max(0, this.allyDuchessRingTimer - dt);
      this.allyAngle = angleToPlayer;
      const driftSpd = duchessSpeed * 0.25;
      this.allyEx += (Math.cos(angleToPlayer) * driftSpd + this.allyVx) * dt;
      this.allyEy += (Math.sin(angleToPlayer) * driftSpd + this.allyVy) * dt;
      if (Math.random() < 0.45) {
        this.addParticle({
          x: this.allyEx + (Math.random() - 0.5) * this.allyRadius * 1.4,
          y: this.allyEy + (Math.random() - 0.5) * this.allyRadius * 1.4,
          vx: (Math.random() - 0.5) * 60,
          vy: (Math.random() - 0.5) * 60,
          size: 4.5,
          color: Math.random() > 0.35 ? '#ef4444' : '#fecaca',
          life: 0.24,
          maxLife: 0.24,
        });
      }
      if (this.allyDuchessRingTimer <= 0) {
        this.allyDuchessRingState = 'charge';
        this.allyDuchessRingTimer = 1.15;
        this.allyDuchessRingAngle = angleToPlayer;
        this.allyDuchessTrailTimer = 0;
        this.sfx.dash();
      }
    } else if (this.allyDuchessRingState === 'charge') {
      this.allyDuchessRingTimer = Math.max(0, this.allyDuchessRingTimer - dt);
      const angDiff = Math.atan2(
        Math.sin(angleToPlayer - this.allyDuchessRingAngle),
        Math.cos(angleToPlayer - this.allyDuchessRingAngle)
      );
      this.allyDuchessRingAngle += Math.sign(angDiff) * Math.min(Math.abs(angDiff), dt * 1.45);
      this.allyAngle = this.allyDuchessRingAngle;
      const flySpeed = 850 * allySlowMult;
      this.allyEx += Math.cos(this.allyDuchessRingAngle) * flySpeed * dt;
      this.allyEy += Math.sin(this.allyDuchessRingAngle) * flySpeed * dt;
      this.allyDuchessTrailTimer -= dt;
      if (this.allyDuchessTrailTimer <= 0) {
        this.allyDuchessTrailTimer = 0.04;
        this.afterimages.push({
          kind: 'ally',
          allyEnemyId: 'astroduchess',
          x: this.allyEx,
          y: this.allyEy,
          angle: this.allyAngle,
          life: 0.2,
          maxLife: 0.2,
        });
      }
      if (dist <= this.allyRadius + playerRadius + 78) {
        this.allyDuchessRingState = 'idle';
        this.allyDuchessRingCd = 7.5;
        this.allyDuchessRingTimer = 0;
        this.allyDuchessRingLaserBurstTimer = 0.34;
        this.allyDuchessRingAngle = angleToPlayer;
        this.allyVx = 0;
        this.allyVy = 0;
        this.allyCastAnim = 1.0;
        this.sfx.laser(0.45);
        this.screenShake = Math.min(18, this.screenShake + 11);
        this.shockwaves.push({
          x: this.px,
          y: this.py,
          radius: 16,
          maxRadius: 155,
          color: '#ef4444',
          life: 0.3,
          maxLife: 0.3,
        });
        this.spawnBurst(this.px, this.py, '#ef4444', 18);
        if (!this.coopActiveAiTargetId || this.coopActiveAiTargetId === this.coopMyId) {
          if (this.isPlayerAbsorbingLasers()) {
            this.healTvmanFromLaser(40);
          } else {
            this.damagePlayer(
              40,
              Math.cos(angleToPlayer) * 780,
              Math.sin(angleToPlayer) * 780,
              this.allyEx,
              this.allyEy,
              true
            );
          }
        } else {
          this.damagePlayer(
            40,
            Math.cos(angleToPlayer) * 780,
            Math.sin(angleToPlayer) * 780,
            this.allyEx,
            this.allyEy,
            true
          );
        }
      } else if (this.allyDuchessRingTimer <= 0) {
        this.allyDuchessRingState = 'idle';
        this.allyDuchessRingCd = 7.5;
      }
    } else {
      this.allyAngle = angleToPlayer;
      const moveScale = this.allyDuchessLaserTimer > 0 ? 0.52 : 1;
      if (dist < 330) {
        this.allyEx += (-Math.cos(angleToPlayer) * duchessSpeed * 1.05 * moveScale + this.allyVx) * dt;
        this.allyEy += (-Math.sin(angleToPlayer) * duchessSpeed * 1.05 * moveScale + this.allyVy) * dt;
      } else if (dist <= 470) {
        const strafeAng = angleToPlayer + Math.PI / 2;
        const strafeDir = Math.sin(this.time * 1.35) >= 0 ? 1 : -1;
        this.allyEx += (Math.cos(strafeAng) * strafeDir * duchessSpeed * 0.65 * moveScale + this.allyVx) * dt;
        this.allyEy += (Math.sin(strafeAng) * strafeDir * duchessSpeed * 0.65 * moveScale + this.allyVy) * dt;
      } else {
        this.allyEx += (Math.cos(angleToPlayer) * duchessSpeed * 0.78 * moveScale + this.allyVx) * dt;
        this.allyEy += (Math.sin(angleToPlayer) * duchessSpeed * 0.78 * moveScale + this.allyVy) * dt;
      }

      if (this.allyDuchessMeleeCd <= 0 && dist <= this.allyRadius + playerRadius + 40) {
        this.allyDuchessMeleeCd = 1.2;
        this.allyPunchAnim = 1.0;
        this.sfx.punch();
        this.slashes.push({
          x: this.allyEx + Math.cos(angleToPlayer) * 38,
          y: this.allyEy + Math.sin(angleToPlayer) * 38,
          angle: angleToPlayer,
          radius: 96,
          color: '#ef4444',
          isSmash: false,
          life: 0.2,
          maxLife: 0.2,
        });
        this.damagePlayer(
          15,
          Math.cos(angleToPlayer) * 260,
          Math.sin(angleToPlayer) * 260,
          this.allyEx,
          this.allyEy
        );
      }

      if (this.allyDuchessRingCd <= 0 && this.allyDuchessLaserTimer <= 0 && dist <= 920) {
        this.allyDuchessRingCd = 7.5;
        this.allyDuchessRingState = 'windup';
        this.allyDuchessRingTimer = 3.0;
        this.sfx.hammerSpin();
        this.spawnFloatingText(
          this.allyEx,
          this.allyEy - this.allyRadius - 20,
          '⭕ РАСКРУТКА КОЛЬЦА!',
          '#ef4444',
          true
        );
      } else if (this.allyDuchessLaserCd <= 0 && this.allyDuchessLaserTimer <= 0 && dist <= 920) {
        this.allyDuchessLaserCd = 5.0;
        this.allyDuchessLaserTimer = 3.0;
        this.allyDuchessLaserTick = 0;
        this.allyDuchessLaserAngle = angleToPlayer;
        this.allyCastAnim = 1.0;
        this.sfx.laser(3.0);
        this.spawnFloatingText(
          this.allyEx,
          this.allyEy - this.allyRadius - 20,
          '⚡ ЛАЗЕРЫ КЛЕШЕН!',
          '#ef4444',
          true
        );
      }
    }

    const damp = Math.pow(0.002, dt);
    this.allyVx *= damp;
    this.allyVy *= damp;
    const apad = this.allyRadius + 24;
    this.allyEx = Math.max(apad, Math.min(ARENA_W - apad, this.allyEx));
    this.allyEy = Math.max(apad, Math.min(ARENA_H - apad, this.allyEy));
  }

  private updateWatchmanOfDoom(dt: number, bossMoveSpeed: number) {
    const enemyOpts = this.getEnemySpriteOpts();
    const emitters = getWatchmanEmitterWorldPositions(this.ex, this.ey, this.eRadius, enemyOpts);

    // 1. INTRO CUTSCENE: emerges from dark smoke, says subtitle, fires blaster off to the side
    if (this.eDoomPhase === 'intro') {
      this.eDoomPhaseTimer += dt;
      const t = this.eDoomPhaseTimer;
      this.eDoomIntroSmoke = Math.max(0, 1 - t / 1.9);
      this.eDoomBlasterAnim = Math.max(0, this.eDoomBlasterAnim - dt * 2.2);
      const angToPlayer = Math.atan2(this.py - this.ey, this.px - this.ex);
      const sideAng = angToPlayer + (this.ey > ARENA_H * 0.5 ? -1.08 : 1.08);
      if (t >= 1.85 && t < 3.4) {
        this.eAngle = sideAng;
      } else {
        this.eAngle = angToPlayer;
      }

      if (t < 2.2) {
        const count = t < 1.1 ? 3 : 1;
        for (let i = 0; i < count; i++) {
          const a = Math.random() * Math.PI * 2;
          const r = Math.random() * this.eRadius * 1.45;
          this.addParticle({
            x: this.ex + Math.cos(a) * r,
            y: this.ey + Math.sin(a) * r,
            vx: Math.cos(a) * (25 + Math.random() * 55),
            vy: -22 - Math.random() * 48,
            size: 14 + Math.random() * 18,
            color: Math.random() > 0.2 ? 'rgba(15, 18, 28, 0.88)' : 'rgba(249, 115, 22, 0.45)',
            life: 0.72,
            maxLife: 0.72,
          });
        }
      }

      if (!this.eDoomIntroShotFired && t >= 2.25) {
        this.eDoomIntroShotFired = true;
        this.eDoomBlasterAnim = 1.0;
        this.eCastAnim = 0.9;
        this.sfx.orb();
        this.sfx.explosion(0.28);
        this.screenShake = 10;
        const shotOpts = this.getEnemySpriteOpts();
        const muzzle = getWatchmanEmitterWorldPositions(this.ex, this.ey, this.eRadius, shotOpts).blaster;
        this.eDoomIntroOrb = {
          active: true,
          x: muzzle.x,
          y: muzzle.y,
          vx: Math.cos(sideAng) * 860,
          vy: Math.sin(sideAng) * 860,
          dist: 0,
          maxDist: 380,
        };
        this.spawnBurst(muzzle.x, muzzle.y, '#f97316', 14);
      }

      if (this.eDoomIntroOrb.active) {
        const stepX = this.eDoomIntroOrb.vx * dt;
        const stepY = this.eDoomIntroOrb.vy * dt;
        this.eDoomIntroOrb.x += stepX;
        this.eDoomIntroOrb.y += stepY;
        this.eDoomIntroOrb.dist += Math.hypot(stepX, stepY);
        if (Math.random() < 0.85) {
          this.addParticle({
            x: this.eDoomIntroOrb.x + (Math.random() - 0.5) * 12,
            y: this.eDoomIntroOrb.y + (Math.random() - 0.5) * 12,
            vx: (Math.random() - 0.5) * 60,
            vy: (Math.random() - 0.5) * 60,
            size: 7 + Math.random() * 5,
            color: Math.random() > 0.35 ? '#f97316' : '#fef08a',
            life: 0.32,
            maxLife: 0.32,
          });
        }
        if (this.eDoomIntroOrb.dist >= this.eDoomIntroOrb.maxDist) {
          const bx = this.eDoomIntroOrb.x;
          const by = this.eDoomIntroOrb.y;
          this.eDoomIntroOrb.active = false;
          this.sfx.explosion(0.5);
          this.screenShake = 18;
          this.spawnBurst(bx, by, '#f97316', 32);
          this.spawnBurst(bx, by, '#fef08a', 16);
          this.shockwaves.push({
            x: bx,
            y: by,
            radius: 22,
            maxRadius: 210,
            color: '#f97316',
            life: 0.45,
            maxLife: 0.45,
          });
        }
      }

      if (t >= 4.4) {
        this.eDoomPhase = 'combat';
        this.eDoomPhaseTimer = 0;
        this.eDoomIntroSmoke = 0;
        this.eDoomIntroOrb.active = false;
        this.eAngle = angToPlayer;
        this.emitHud();
      }
      return;
    }

    // 2. PHASE 2 FINALE SPEECH (<= 2500 HP): subtitle + 4 screens fly in from behind Doom
    if (this.eDoomPhase === 'finale_speech') {
      const prevT = this.eDoomPhaseTimer;
      this.eDoomPhaseTimer += dt;
      const t = this.eDoomPhaseTimer;
      this.eAngle = Math.atan2(this.py - this.ey, this.px - this.ex);
      this.eDoomSwordGlow = Math.max(0, this.eDoomSwordGlow - dt * 1.5);

      if (prevT < 0.9 && t >= 0.9) {
        this.sfx.dash();
        this.screenShake = 10;
      }
      const flyT = Math.max(0, Math.min(1, (t - 0.9) / 1.55));
      const ease = 1 - Math.pow(1 - flyT, 3);
      for (const sc of this.eDoomScreens) {
        sc.x = sc.startX + (sc.targetX - sc.startX) * ease;
        sc.y = sc.startY + (sc.targetY - sc.startY) * ease;
      }
      if (t >= 0.9 && t < 2.5 && Math.random() < 0.45) {
        const sc = this.eDoomScreens[Math.floor(Math.random() * this.eDoomScreens.length)];
        if (sc) {
          this.addParticle({
            x: sc.x + (Math.random() - 0.5) * 32,
            y: sc.y + (Math.random() - 0.5) * 24,
            vx: (Math.random() - 0.5) * 50,
            vy: (Math.random() - 0.5) * 50,
            size: 5,
            color: '#ef4444',
            life: 0.28,
            maxLife: 0.28,
          });
        }
      }

      if (t >= 3.2) {
        for (const sc of this.eDoomScreens) {
          sc.x = sc.targetX;
          sc.y = sc.targetY;
        }
        this.eDoomPhase = 'red_lock';
        this.eDoomPhaseTimer = 0;
        this.eDoomRedTick = 0;
        this.eDoomRedElapsed = 0;
        this.screenShake = 14;
        this.sfx.playTvScreen({ duration: 7.4, loop: true, gain: 0.65 });
        this.shockwaves.push({
          x: this.ex,
          y: this.ey,
          radius: 30,
          maxRadius: 560,
          color: '#ef4444',
          life: 0.6,
          maxLife: 0.6,
        });
        this.emitHud();
      }
      return;
    }

    // 3. RED SCREEN LOCK (7.0s): player locked, takes 2 dmg / 0.1s
    if (this.eDoomPhase === 'red_lock') {
      this.eDoomPhaseTimer += dt;
      this.eDoomRedElapsed += dt;
      this.eAngle = Math.atan2(this.py - this.ey, this.px - this.ex);
      this.eDoomRedTick += dt;
      while (this.eDoomRedTick >= 0.1 && this.running && this.eDoomPhase === 'red_lock') {
        this.eDoomRedTick -= 0.1;
        this.applyDoomRedScreenDamage(2);
      }
      if (!this.running || this.eDoomPhase !== 'red_lock') return;

      if (this.eDoomPhaseTimer >= 7.0) {
        this.eDoomPhase = 'cyan_stun';
        this.eDoomPhaseTimer = 0;
        this.sfx.stopTvScreen(0.25);
        this.sfx.laser(0.65);
        this.sfx.explosion(0.42);
        this.screenShake = 22;

        // Fire cyan beam from off-screen straight into Doom's chest core
        const fromLeft = this.ex >= ARENA_W * 0.5;
        this.eDoomCyanOriginX = fromLeft ? -360 : ARENA_W + 360;
        this.eDoomCyanOriginY = Math.max(-180, Math.min(ARENA_H + 180, this.ey - 220));
        this.spawnBurst(emitters.core.x, emitters.core.y, '#38bdf8', 36);
        this.spawnBurst(emitters.core.x, emitters.core.y, '#e0f2fe', 18);
        this.shockwaves.push({
          x: emitters.core.x,
          y: emitters.core.y,
          radius: 20,
          maxRadius: 290,
          color: '#38bdf8',
          life: 0.55,
          maxLife: 0.55,
        });
        this.spawnFloatingText(
          this.ex,
          this.ey - this.eRadius - 32,
          '💠 ОГЛУШЁН (15с) — ЛОМАЙ ЭКРАНЫ!',
          '#38bdf8',
          true
        );
        this.emitHud();
      }
      return;
    }

    // 4. CYAN BEAM STUN (15.0s): off-screen cyan beam pins Doom's core; break all 4 screens (175 HP each)
    if (this.eDoomPhase === 'cyan_stun') {
      this.eDoomPhaseTimer += dt;
      this.evx = 0;
      this.evy = 0;
      this.eDoomSwordGlow = Math.max(0, this.eDoomSwordGlow - dt * 2.0);
      if (Math.random() < 0.72) {
        const a = Math.random() * Math.PI * 2;
        const spd = 70 + Math.random() * 190;
        this.addParticle({
          x: emitters.core.x + (Math.random() - 0.5) * 18,
          y: emitters.core.y + (Math.random() - 0.5) * 18,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          size: 4 + Math.random() * 4.5,
          color: Math.random() > 0.35 ? '#38bdf8' : '#e0f2fe',
          life: 0.28,
          maxLife: 0.28,
        });
      }
      const aliveCount = this.eDoomScreens.filter((s) => s.alive).length;
      if (aliveCount === 0) {
        this.triggerDoomOutroChoice();
        return;
      }
      if (this.eDoomPhaseTimer >= 15.0) {
        // Failed to destroy all 4 screens in time -> infinite red screen until player dies!
        this.eDoomPhase = 'red_doom';
        this.eDoomPhaseTimer = 0;
        this.eDoomRedTick = 0;
        this.eDoomRedElapsed = 0;
        this.pDashTimer = 0;
        this.projectiles = [];
        this.beams = [];
        this.sfx.playTvScreen({ loop: true, gain: 0.72 });
        this.screenShake = 18;
        this.spawnFloatingText(
          this.px,
          this.py - this.pRadius - 32,
          '🟥 НЕ УСПЕЛ! КРАСНЫЙ ЭКРАН!',
          '#ef4444',
          true
        );
        this.emitHud();
      }
      return;
    }

    // 4B. CHOICE PAUSE (Victory vs Continue)
    if (this.eDoomPhase === 'outro_choice') {
      this.evx = 0;
      this.evy = 0;
      this.pvx = 0;
      this.pvy = 0;
      return;
    }

    // 4C. SECRET CUTSCENE: Mafia punches core -> Cyan beam returns -> Astro Duchess intercepts with 4 claw lasers -> Dark smoke -> Black Void Map -> Doom speech -> God Entity strikes Doom to 2000 HP -> 2v1 Fight
    if (this.eDoomPhase === 'secret_cutscene') {
      this.eDoomPhaseTimer += dt;
      const t = this.eDoomPhaseTimer;
      this.evx = 0;
      this.evy = 0;
      this.pvx = 0;
      this.pvy = 0;
      this.eDoomSecretMafiaSwing = Math.max(0, this.eDoomSecretMafiaSwing - dt * 3.8);
      this.eDoomSecretGodSwing = Math.max(0, this.eDoomSecretGodSwing - dt * 3.2);
      this.eDoomSecretDuchessLaserTimer = Math.max(0, this.eDoomSecretDuchessLaserTimer - dt);

      const cyanFromLeft = this.eDoomCyanOriginX < this.ex;
      const mafiaSide = cyanFromLeft ? 1 : -1;
      const duchessSide = cyanFromLeft ? -1 : 1;
      const interceptX = emitters.core.x + (this.eDoomCyanOriginX - emitters.core.x) * 0.34;
      const interceptY = emitters.core.y + (this.eDoomCyanOriginY - emitters.core.y) * 0.34;

      if (t < 3.85) {
        // Beat A1: Semi-Titan Mafia rushes in & hammers Doom's chest core
        if (t < 2.45) {
          this.eDoomSecretMafiaAlpha = Math.min(1, t / 0.32);
          const mafiaTargetX = this.ex + mafiaSide * (this.eRadius + 44);
          const mafiaTargetY = this.ey + 8;
          const lerpM = 1 - Math.pow(0.002, dt);
          this.eDoomSecretMafiaX += (mafiaTargetX - this.eDoomSecretMafiaX) * lerpM;
          this.eDoomSecretMafiaY += (mafiaTargetY - this.eDoomSecretMafiaY) * lerpM;
          this.eDoomSecretMafiaAngle = Math.atan2(
            emitters.core.y - this.eDoomSecretMafiaY,
            emitters.core.x - this.eDoomSecretMafiaX
          );
          if (t >= 0.35 && t < 2.35) {
            this.eDoomSecretMafiaPunchTick -= dt;
            if (this.eDoomSecretMafiaPunchTick <= 0) {
              this.eDoomSecretMafiaPunchTick = 0.38;
              this.eDoomSecretMafiaSwing = 1.0;
              this.eHitFlash = 0.12;
              this.sfx.punch();
              this.screenShake = Math.max(this.screenShake, 7);
              this.spawnBurst(emitters.core.x, emitters.core.y, '#a3e635', 10);
              this.spawnBurst(emitters.core.x, emitters.core.y, '#f97316', 10);
            }
          }
        } else {
          this.eDoomSecretMafiaAlpha = Math.max(0, 1 - (t - 2.45) / 0.6);
        }

        // Off-screen cyan beam returns at 0.75s until Astro Duchess shatters it at 2.35s
        this.eDoomSecretCyanActive = t >= 0.75 && !this.eDoomSecretCyanBroken;
        if (t >= 0.75 && !this.eDoomSecretBeamLaserPlayed) {
          this.eDoomSecretBeamLaserPlayed = true;
          this.sfx.laser(0.8);
          this.sfx.explosion(0.32);
          this.screenShake = Math.max(this.screenShake, 12);
          this.spawnBurst(emitters.core.x, emitters.core.y, '#38bdf8', 24);
        }

        // Astro Duchess flies in at 1.55s and blasts 4 rear claw lasers straight into the cyan beam
        if (t >= 1.55) {
          this.eDoomSecretDuchessAlpha = Math.min(1, (t - 1.55) / 0.35);
          const duchTargetX = Math.max(120, Math.min(ARENA_W - 120, this.ex + duchessSide * 265));
          const duchTargetY = Math.max(120, Math.min(ARENA_H - 120, this.ey - 135));
          const lerpD = 1 - Math.pow(0.002, dt);
          this.eDoomSecretDuchessX += (duchTargetX - this.eDoomSecretDuchessX) * lerpD;
          this.eDoomSecretDuchessY += (duchTargetY - this.eDoomSecretDuchessY) * lerpD;
          this.eDoomSecretDuchessAngle = Math.atan2(
            interceptY - this.eDoomSecretDuchessY,
            interceptX - this.eDoomSecretDuchessX
          );
          if (t >= 2.18 && !this.eDoomSecretInterceptPlayed) {
            this.eDoomSecretInterceptPlayed = true;
            this.eDoomSecretDuchessLaserTimer = 1.25;
            this.sfx.laser(0.9);
            this.sfx.explosion(0.45);
            this.screenShake = 18;
          }
          if (t >= 2.4 && !this.eDoomSecretCyanBroken) {
            this.eDoomSecretCyanBroken = true;
            this.eDoomSecretCyanActive = false;
            this.spawnBurst(interceptX, interceptY, '#38bdf8', 28);
            this.spawnBurst(interceptX, interceptY, '#ef4444', 28);
            this.shockwaves.push({
              x: interceptX,
              y: interceptY,
              radius: 20,
              maxRadius: 270,
              color: '#ef4444',
              life: 0.48,
              maxLife: 0.48,
            });
          }
        }
      } else if (t < 5.75) {
        // Beat B: Dark smoke blankets the whole map -> transitions cleanly to pitch-black Void Map
        this.eDoomSecretCyanActive = false;
        this.eDoomSecretMafiaAlpha = 0;
        if (!this.eDoomSecretSmokePlayed) {
          this.eDoomSecretSmokePlayed = true;
          this.sfx.explosion(0.28);
        }
        if (t < 4.75) {
          this.eDoomSecretSmokeAlpha = Math.min(1, (t - 3.85) / 0.85);
        } else if (t < 5.08) {
          this.eDoomSecretSmokeAlpha = 1;
        } else {
          this.eDoomSecretSmokeAlpha = Math.max(0, 1 - (t - 5.08) / 0.67);
        }

        if (t >= 4.82 && !this.eDoomSecretVoidSwapped) {
          this.eDoomSecretVoidSwapped = true;
          this.eDoomVoidMap = true;
          this.ex = Math.max(380, Math.min(ARENA_W - 380, this.ex));
          this.ey = Math.max(260, Math.min(ARENA_H - 260, this.ey));
          this.eDoomSecretDuchessX = this.ex + duchessSide * 195;
          this.eDoomSecretDuchessY = this.ey - 105;
          this.eDoomSecretDuchessAlpha = 1;
          this.px = Math.max(200, Math.min(ARENA_W - 200, this.ex - duchessSide * 270));
          this.py = Math.max(200, Math.min(ARENA_H - 200, this.ey + 95));
          this.pAngle = Math.atan2(this.ey - this.py, this.ex - this.px);
          this.eAngle = Math.atan2(this.py - this.ey, this.px - this.ex);
          this.eDoomSecretDuchessAngle = Math.atan2(
            this.py - this.eDoomSecretDuchessY,
            this.px - this.eDoomSecretDuchessX
          );
          for (let i = 0; i < 24; i++) {
            const ang = Math.random() * Math.PI * 2;
            const spd = 40 + Math.random() * 140;
            this.addParticle({
              x: this.ex + (Math.random() - 0.5) * 380,
              y: this.ey + (Math.random() - 0.5) * 280,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              size: 16 + Math.random() * 20,
              color: 'rgba(15, 15, 22, 0.85)',
              life: 0.9,
              maxLife: 0.9,
            });
          }
        }
      } else if (t < 7.85) {
        // Beat C: Black Void stand-off — Watch Man Of Doom says "Now, we own this place!"
        this.eDoomSecretSmokeAlpha = 0;
        this.eDoomSecretDuchessAlpha = 1;
        this.eAngle = Math.atan2(this.py - this.ey, this.px - this.ex);
        this.eDoomSecretDuchessAngle = Math.atan2(
          this.py - this.eDoomSecretDuchessY,
          this.px - this.eDoomSecretDuchessX
        );
      } else if (t < 13.0) {
        // Beat D: Out of dark purple smoke emerges the God Entity -> speaks -> strikes Watchman down to 2000 HP
        const godSide = -duchessSide;
        this.eDoomSecretGodX = this.ex + godSide * 145;
        this.eDoomSecretGodY = this.ey - 12;
        this.eDoomSecretGodAngle = Math.atan2(this.ey - this.eDoomSecretGodY, this.ex - this.eDoomSecretGodX);

        if (!this.eDoomSecretGodAppearPlayed) {
          this.eDoomSecretGodAppearPlayed = true;
          this.sfx.teleport();
          this.screenShake = 14;
          this.spawnBurst(this.eDoomSecretGodX, this.eDoomSecretGodY, '#a855f7', 28);
        }

        if (t < 8.55) {
          this.eDoomSecretGodAlpha = Math.min(1, (t - 7.85) / 0.7);
          if (Math.random() < 0.75) {
            const a = Math.random() * Math.PI * 2;
            const r = Math.random() * 90;
            this.addParticle({
              x: this.eDoomSecretGodX + Math.cos(a) * r,
              y: this.eDoomSecretGodY + Math.sin(a) * r,
              vx: Math.cos(a) * 60,
              vy: -30 - Math.random() * 55,
              size: 12 + Math.random() * 14,
              color: Math.random() > 0.3 ? 'rgba(20, 10, 34, 0.9)' : 'rgba(168, 85, 247, 0.55)',
              life: 0.65,
              maxLife: 0.65,
            });
          }
        } else if (t < 12.15) {
          this.eDoomSecretGodAlpha = 1;
          this.eAngle = Math.atan2(
            this.eDoomSecretGodY - this.ey,
            this.eDoomSecretGodX - this.ex
          );
        } else {
          this.eDoomSecretGodAlpha = Math.max(0, 1 - (t - 12.15) / 0.8);
        }

        if (t >= 11.55 && !this.eDoomSecretStrikeDone) {
          this.eDoomSecretStrikeDone = true;
          this.eDoomSecretGodSwing = 1.0;
          const secretHp = Math.round(2000 * this.coopBossHpMult);
          this.eHp = secretHp;
          this.eHitFlash = 0.38;
          this.sfx.hammerHit();
          this.sfx.explosion(0.68);
          this.screenShake = 28;
          this.shockwaves.push({
            x: this.ex,
            y: this.ey,
            radius: 26,
            maxRadius: 310,
            color: '#c084fc',
            life: 0.55,
            maxLife: 0.55,
          });
          this.spawnBurst(this.ex, this.ey, '#c084fc', 36);
          this.spawnBurst(this.ex, this.ey, '#f8fafc', 16);
          this.spawnFloatingText(
            this.ex,
            this.ey - this.eRadius - 32,
            `💥 ОСТАЛОСЬ ${secretHp} ХП!`,
            '#c084fc',
            true
          );
          this.emitHud();
        }
      } else {
        // Beat E: Begin 2v1 battle: Player vs Watch Man Of Doom (2000 HP) + Astro Duchess (1750 HP) on black Void map!
        this.eDoomPhase = 'combat';
        this.eDoomPhaseTimer = 0;
        this.eDoomSecretFight = true;
        this.eDoomFinaleTriggered = true;
        this.eDoomVoidMap = true;
        this.eDoomSecretGodAlpha = 0;
        this.eDoomSecretDuchessAlpha = 0;
        this.eDoomSecretMafiaAlpha = 0;
        this.eDoomSecretSmokeAlpha = 0;
        this.eDoomSecretCyanActive = false;

        this.eHp = Math.round(2000 * this.coopBossHpMult);
        this.eDoomSlashCd = 1.0;
        this.eDoomThrowCd = 3.2;
        this.eDoomSlamCd = 6.2;
        this.eDoomBlasterCd = 2.6;
        this.eDoomCoreCd = 4.6;

        const duchessHp = Math.round(1750 * this.coopBossHpMult);
        this.allyActive = true;
        this.allyEnemyId = 'astroduchess';
        this.allyRadius = ENEMIES.astroduchess.radius;
        this.allyEx = this.eDoomSecretDuchessX;
        this.allyEy = this.eDoomSecretDuchessY;
        this.allyVx = 0;
        this.allyVy = 0;
        this.allyAngle = Math.atan2(this.py - this.allyEy, this.px - this.allyEx);
        this.allyHp = duchessHp;
        this.allyMaxHp = duchessHp;
        this.allyHitFlash = 0;
        this.allyCastAnim = 0;
        this.allyPunchAnim = 0;
        this.allyGeneralStunTimer = 0;
        this.allyCharmedTimer = 0;
        this.allyDuchessMeleeCd = 0.9;
        this.allyDuchessLaserCd = 2.6;
        this.allyDuchessLaserTimer = 0;
        this.allyDuchessRingCd = 5.2;
        this.allyDuchessRingState = 'idle';
        this.allyDuchessRingTimer = 0;
        this.allyDuchessRingLaserBurstTimer = 0;

        this.sfx.explosion(0.42);
        this.screenShake = 16;
        this.spawnFloatingText(
          (this.ex + this.allyEx) * 0.5,
          Math.min(this.ey, this.allyEy) - 85,
          '⚔️ БОЙ: DOOM & ASTRO DUCHESS!',
          '#c084fc',
          true
        );
        this.emitHud();
      }
      return;
    }

    // 5. RED DOOM (failed 15s check): screens glow red endlessly until player dies
    if (this.eDoomPhase === 'red_doom') {
      this.eDoomPhaseTimer += dt;
      this.eDoomRedElapsed += dt;
      this.eAngle = Math.atan2(this.py - this.ey, this.px - this.ex);
      this.eDoomRedTick += dt;
      while (this.eDoomRedTick >= 0.1 && this.running && this.eDoomPhase === 'red_doom') {
        this.eDoomRedTick -= 0.1;
        const tickDmg =
          this.eDoomRedElapsed < 2.5
            ? 2
            : Math.min(55, 2 + Math.floor((this.eDoomRedElapsed - 2.5) * 4.2));
        this.applyDoomRedScreenDamage(tickDmg);
      }
      return;
    }

    // 6. OUTRO CUTSCENE: Astro UFO & Astro Detainer fly in, Detainer blasts player with lasers
    if (this.eDoomPhase === 'outro_flyin') {
      this.eDoomPhaseTimer += dt;
      const t = this.eDoomPhaseTimer;
      const side = this.eDoomOutroDetX >= this.px ? 1 : -1;
      const targetUfoX = Math.max(90, Math.min(ARENA_W - 90, this.px + side * 290));
      const targetUfoY = Math.max(110, Math.min(ARENA_H - 110, this.py - 125));
      const targetDetX = Math.max(90, Math.min(ARENA_W - 90, this.px + side * 255));
      const targetDetY = Math.max(110, Math.min(ARENA_H - 110, this.py + 55));

      const lerp = 1 - Math.pow(0.004, dt);
      this.eDoomOutroUfoX += (targetUfoX - this.eDoomOutroUfoX) * lerp;
      this.eDoomOutroUfoY += (targetUfoY - this.eDoomOutroUfoY) * lerp;
      this.eDoomOutroDetX += (targetDetX - this.eDoomOutroDetX) * lerp;
      this.eDoomOutroDetY += (targetDetY - this.eDoomOutroDetY) * lerp;
      this.eDoomOutroUfoAngle = Math.atan2(this.py - this.eDoomOutroUfoY, this.px - this.eDoomOutroUfoX);
      this.eDoomOutroDetAngle = Math.atan2(this.py - this.eDoomOutroDetY, this.px - this.eDoomOutroDetX);

      if (t < 1.25 && Math.random() < 0.45) {
        this.addParticle({
          x: this.eDoomOutroUfoX + side * 30,
          y: this.eDoomOutroUfoY,
          vx: side * 120,
          vy: (Math.random() - 0.5) * 40,
          size: 6,
          color: '#ef4444',
          life: 0.24,
          maxLife: 0.24,
        });
        this.addParticle({
          x: this.eDoomOutroDetX + side * 30,
          y: this.eDoomOutroDetY,
          vx: side * 120,
          vy: (Math.random() - 0.5) * 40,
          size: 6,
          color: '#fb923c',
          life: 0.24,
          maxLife: 0.24,
        });
      }

      if (t >= 1.35) {
        this.eDoomOutroLaserActive = true;
        if (!this.eDoomOutroLaserSfxPlayed) {
          this.eDoomOutroLaserSfxPlayed = true;
          this.sfx.laser(0.85);
          this.sfx.explosion(0.32);
        }
        this.pHitFlash = 0.14;
        this.screenShake = Math.max(this.screenShake, 12 + (t - 1.35) * 9);
        if (Math.random() < 0.85) {
          const a = Math.random() * Math.PI * 2;
          const spd = 90 + Math.random() * 210;
          this.addParticle({
            x: this.px + (Math.random() - 0.5) * 20,
            y: this.py + (Math.random() - 0.5) * 20,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd,
            size: 5 + Math.random() * 4,
            color: Math.random() > 0.35 ? '#facc15' : '#fb923c',
            life: 0.26,
            maxLife: 0.26,
          });
        }
      }

      if (t >= 2.85) {
        this.eDoomPhase = 'camera_offline';
        this.eDoomPhaseTimer = 0;
        this.eDoomOutroLaserActive = false;
        this.screenShake = 0;
        if (!this.eDoomOfflineSfxPlayed) {
          this.eDoomOfflineSfxPlayed = true;
          this.sfx.cameraOffline();
        }
        this.emitHud();
      }
      return;
    }

    // 7. CAMERA OFFLINE (3.0s solid black screen -> VICTORY + 3000 coins)
    if (this.eDoomPhase === 'camera_offline') {
      this.eDoomPhaseTimer += dt;
      if (this.eDoomPhaseTimer >= 3.0) {
        this.finishBattle('VICTORY');
      }
      return;
    }

    // === COMBAT PHASE ===
    this.eDoomSlashAnim = Math.max(0, this.eDoomSlashAnim - dt * 2.4);
    this.eDoomBlasterAnim = Math.max(0, this.eDoomBlasterAnim - dt * 2.6);
    this.eDoomCoreAnim = Math.max(0, this.eDoomCoreAnim - dt * 2.8);

    // Smooth sword orange transition during slash, slam, or thrown sword
    const slamProg =
      this.eDoomSlamTimer > 0 ? Math.max(0, Math.min(1, 1 - this.eDoomSlamTimer / 2.0)) : 0;
    const targetGlow =
      this.eDoomSwordState !== 'held'
        ? 1.0
        : this.eDoomSlamTimer > 0
          ? Math.min(1, slamProg * 1.18)
          : this.eDoomSlashAnim > 0.04
            ? Math.min(1, this.eDoomSlashAnim * 1.4)
            : 0;
    const glowRate = targetGlow > this.eDoomSwordGlow ? 5.2 : 2.1;
    this.eDoomSwordGlow += (targetGlow - this.eDoomSwordGlow) * Math.min(1, dt * glowRate);

    if (dt <= 0 || this.eHp <= 0) return;

    this.eDoomSlashCd = Math.max(0, this.eDoomSlashCd - dt);
    this.eDoomThrowCd = Math.max(0, this.eDoomThrowCd - dt);
    this.eDoomSlamCd = Math.max(0, this.eDoomSlamCd - dt);
    this.eDoomBlasterCd = Math.max(0, this.eDoomBlasterCd - dt);
    this.eDoomCoreCd = Math.max(0, this.eDoomCoreCd - dt);

    const dx = this.px - this.ex;
    const dy = this.py - this.ey;
    const dist = Math.max(1, Math.hypot(dx, dy));
    const angleToPlayer = Math.atan2(dy, dx);

    // Thrown sword homing projectile (100% guaranteed hit -> 200 dmg -> returns to hand)
    if (this.eDoomSwordState === 'flying_out') {
      this.eDoomSwordAngle += dt * 22;
      const sdx = this.px - this.eDoomSwordX;
      const sdy = this.py - this.eDoomSwordY;
      const sdist = Math.max(1, Math.hypot(sdx, sdy));
      const speed = 1040;
      const step = Math.min(sdist, speed * dt);
      this.eDoomSwordX += (sdx / sdist) * step;
      this.eDoomSwordY += (sdy / sdist) * step;
      if (Math.random() < 0.85) {
        this.addParticle({
          x: this.eDoomSwordX + (Math.random() - 0.5) * 20,
          y: this.eDoomSwordY + (Math.random() - 0.5) * 20,
          vx: (Math.random() - 0.5) * 90,
          vy: (Math.random() - 0.5) * 90,
          size: 5 + Math.random() * 4,
          color: Math.random() > 0.35 ? '#f97316' : '#fef08a',
          life: 0.25,
          maxLife: 0.25,
        });
      }
      if (!this.eDoomSwordHitDone && sdist <= this.pRadius + 38) {
        this.eDoomSwordHitDone = true;
        const hitAng = Math.atan2(sdy, sdx);
        this.damagePlayerGuaranteed(
          120,
          Math.cos(hitAng) * 460,
          Math.sin(hitAng) * 460,
          this.eDoomSwordX,
          this.eDoomSwordY,
          '#f97316'
        );
        this.eDoomSwordState = 'returning';
      }
    } else if (this.eDoomSwordState === 'returning') {
      this.eDoomSwordAngle -= dt * 20;
      const hand = emitters.swordHand;
      const rdx = hand.x - this.eDoomSwordX;
      const rdy = hand.y - this.eDoomSwordY;
      const rdist = Math.max(1, Math.hypot(rdx, rdy));
      const speed = 1220;
      if (rdist <= speed * dt + 26) {
        this.eDoomSwordState = 'held';
        this.eDoomSwordHitDone = false;
      } else {
        this.eDoomSwordX += (rdx / rdist) * speed * dt;
        this.eDoomSwordY += (rdy / rdist) * speed * dt;
      }
    }

    // 2.0-second heavy Sword Slam (slow sweep over full 2s, huge 360px explosion on completion)
    if (this.eDoomSlamTimer > 0) {
      this.eDoomSlamTimer = Math.max(0, this.eDoomSlamTimer - dt);
      this.eAngle = Math.atan2(this.eDoomSlamY - this.ey, this.eDoomSlamX - this.ex);
      const prog = 1 - this.eDoomSlamTimer / 2.0;
      if (Math.random() < 0.35 + prog * 0.5) {
        const a = Math.random() * Math.PI * 2;
        const r = Math.random() * this.eDoomSlamRadius * 0.92;
        this.addParticle({
          x: this.eDoomSlamX + Math.cos(a) * r,
          y: this.eDoomSlamY + Math.sin(a) * r,
          vx: (Math.random() - 0.5) * 40,
          vy: -35 - prog * 65,
          size: 4 + Math.random() * 4.5,
          color: Math.random() > 0.3 ? '#f97316' : '#fef08a',
          life: 0.3,
          maxLife: 0.3,
        });
      }
      if (this.eDoomSlamTimer <= 0) {
        this.eDoomSwordGlow = 1.0;
        this.eDoomSlamCraterX = this.eDoomSlamX;
        this.eDoomSlamCraterY = this.eDoomSlamY;
        this.eDoomSlamCraterTimer = 2.6;
        this.sfx.hammerHit();
        this.sfx.explosion(0.75);
        this.screenShake = 28;
        this.shockwaves.push({
          x: this.eDoomSlamX,
          y: this.eDoomSlamY,
          radius: 30,
          maxRadius: this.eDoomSlamRadius,
          color: '#f97316',
          life: 0.58,
          maxLife: 0.58,
        });
        this.shockwaves.push({
          x: this.eDoomSlamX,
          y: this.eDoomSlamY,
          radius: 18,
          maxRadius: this.eDoomSlamRadius * 0.74,
          color: '#fde047',
          life: 0.45,
          maxLife: 0.45,
        });
        for (let i = 0; i < 42; i++) {
          const a = Math.random() * Math.PI * 2;
          const spd = 120 + Math.random() * 460;
          this.addParticle({
            x: this.eDoomSlamX + Math.cos(a) * (Math.random() * 40),
            y: this.eDoomSlamY + Math.sin(a) * (Math.random() * 40),
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd,
            size: 6 + Math.random() * 8,
            color: i % 3 === 0 ? '#fef08a' : i % 3 === 1 ? '#f97316' : '#ef4444',
            life: 0.48,
            maxLife: 0.48,
          });
        }
        const distFromSlam = Math.hypot(this.px - this.eDoomSlamX, this.py - this.eDoomSlamY);
        if (distFromSlam <= this.eDoomSlamRadius + this.pRadius) {
          const pushAng = Math.atan2(this.py - this.eDoomSlamY, this.px - this.eDoomSlamX);
          this.damagePlayer(
            260,
            Math.cos(pushAng) * 680,
            Math.sin(pushAng) * 680,
            this.eDoomSlamX,
            this.eDoomSlamY
          );
        }
      }
    } else {
      // Standard stalking movement
      this.eAngle = angleToPlayer;
      const desiredDist = this.eRadius + this.pRadius + 62;
      if (dist > desiredDist) {
        this.ex += (Math.cos(angleToPlayer) * bossMoveSpeed + this.evx) * dt;
        this.ey += (Math.sin(angleToPlayer) * bossMoveSpeed + this.evy) * dt;
      } else {
        this.ex += this.evx * dt;
        this.ey += this.evy * dt;
      }

      // Attack 1: Sword Slam (2.0s full slow sweep + giant 360px explosion hitbox)
      if (this.eDoomSwordState === 'held' && this.eDoomSlamCd <= 0 && dist <= 520) {
        this.eDoomSlamCd = 11.5;
        this.eDoomSlamTimer = 2.0;
        const reach = Math.min(185, dist * 0.65);
        this.eDoomSlamX = Math.max(90, Math.min(ARENA_W - 90, this.ex + Math.cos(angleToPlayer) * reach));
        this.eDoomSlamY = Math.max(90, Math.min(ARENA_H - 90, this.ey + Math.sin(angleToPlayer) * reach));
        this.sfx.modeSwitch(true);
        this.spawnFloatingText(this.ex, this.ey - this.eRadius - 26, '⚔️ РАЗМАХ МЕЧА (2с)!', '#f97316', true);
      }
      // Attack 2: Sword Throw (100% hit, 120 dmg, once per match)
      else if (!this.eDoomSwordThrowUsed && this.eDoomSwordState === 'held' && this.eDoomThrowCd <= 0 && dist >= 165) {
        this.eDoomSwordThrowUsed = true;
        this.eDoomThrowCd = Infinity;
        this.eDoomSwordState = 'flying_out';
        this.eDoomSwordHitDone = false;
        this.eDoomSwordX = emitters.swordHand.x;
        this.eDoomSwordY = emitters.swordHand.y;
        this.eDoomSwordAngle = angleToPlayer;
        this.eCastAnim = 0.85;
        this.sfx.hammerSpin();
        this.spawnFloatingText(this.ex, this.ey - this.eRadius - 26, '🗡️ БРОСОК МЕЧА!', '#fb923c', true);
      }
      // Attack 3: Sword Slash (melee 100 dmg, sword smoothly turns orange)
      else if (
        this.eDoomSwordState === 'held' &&
        this.eDoomSlashCd <= 0 &&
        dist <= this.pRadius + this.eRadius + 112
      ) {
        this.eDoomSlashCd = 2.0;
        this.eDoomSlashAnim = 1.0;
        this.eDoomSwordGlow = Math.max(this.eDoomSwordGlow, 0.35);
        this.sfx.hammerHit();
        const slashAng = this.shouldDivertEnemyAttack('main')
          ? angleToPlayer + (Math.random() > 0.5 ? 1.15 : -1.15)
          : angleToPlayer;
        this.slashes.push({
          x: this.ex + Math.cos(slashAng) * 58,
          y: this.ey + Math.sin(slashAng) * 58,
          angle: slashAng,
          radius: 172,
          color: '#f97316',
          isSmash: true,
          life: 0.28,
          maxLife: 0.28,
        });
        const angDiff = Math.abs(Math.atan2(Math.sin(angleToPlayer - slashAng), Math.cos(angleToPlayer - slashAng)));
        if (angDiff <= 0.72) {
          this.damagePlayer(100, Math.cos(slashAng) * 440, Math.sin(slashAng) * 440, this.ex, this.ey);
        }
      }

      // Attack 4: Blaster Shot (orange orb, 225 dmg, max once every 10s)
      if (this.eDoomBlasterCd <= 0 && this.eDoomSlamTimer <= 0) {
        this.eDoomBlasterCd = 10.0;
        this.eDoomBlasterAnim = 1.0;
        this.eCastAnim = 0.85;
        this.sfx.orb();
        this.sfx.explosion(0.18);
        const origin = emitters.blaster;
        let shotAng = Math.atan2(this.py - origin.y, this.px - origin.x);
        if (this.shouldDivertEnemyAttack('main')) {
          shotAng += (Math.random() > 0.5 ? 1 : -1) * 0.58;
        }
        this.projectiles.push({
          fromPlayer: false,
          x: origin.x + Math.cos(shotAng) * 18,
          y: origin.y + Math.sin(shotAng) * 18,
          vx: Math.cos(shotAng) * 740,
          vy: Math.sin(shotAng) * 740,
          radius: 26,
          damage: 225,
          knockback: 420,
          color: '#f97316',
          coreColor: '#fef08a',
          life: 2.9,
          kind: 'orb',
        });
        this.spawnBurst(origin.x, origin.y, '#f97316', 12);
      }

      // Attack 5: Core Shot (orange orb, 70 dmg, max once every 4s)
      if (this.eDoomCoreCd <= 0 && this.eDoomSlamTimer <= 0) {
        this.eDoomCoreCd = 4.0;
        this.eDoomCoreAnim = 1.0;
        this.eCastAnim = Math.max(this.eCastAnim, 0.55);
        this.sfx.orb();
        const origin = emitters.core;
        let shotAng = Math.atan2(this.py - origin.y, this.px - origin.x);
        if (this.shouldDivertEnemyAttack('main')) {
          shotAng += (Math.random() > 0.5 ? 1 : -1) * 0.58;
        }
        this.projectiles.push({
          fromPlayer: false,
          x: origin.x + Math.cos(shotAng) * 16,
          y: origin.y + Math.sin(shotAng) * 16,
          vx: Math.cos(shotAng) * 820,
          vy: Math.sin(shotAng) * 820,
          radius: 17,
          damage: 70,
          knockback: 210,
          color: '#fb923c',
          coreColor: '#ffffff',
          life: 2.7,
          kind: 'orb',
        });
        this.spawnBurst(origin.x, origin.y, '#fb923c', 8);
      }
    }

    const damp = Math.pow(0.002, dt);
    this.evx *= damp;
    this.evy *= damp;
    const bpad = this.eRadius + 24;
    this.ex = Math.max(bpad, Math.min(ARENA_W - bpad, this.ex));
    this.ey = Math.max(bpad, Math.min(ARENA_H - bpad, this.ey));
  }

  private updateEffects(dt: number) {
    for (let i = this.telegraphs.length - 1; i >= 0; i--) {
      const t = this.telegraphs[i];
      if (!t) continue;
      t.life -= dt;
      if (t.life <= 0) {
        this.telegraphs.splice(i, 1);
        t.onFire?.();
      }
    }

    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      if (!p) continue;
      if (this.isInfiniteMode && !p.uscFrozen && !p.astroFrozen && p.kind !== 'spear') {
        let hitBldg: InfiniteBuildingState | null = null;
        let hitX = p.x;
        let hitY = p.y;
        for (const b of this.infiniteBuildings) {
          if (!b.alive) continue;
          const cx = Math.max(b.x - b.width * 0.5, Math.min(b.x + b.width * 0.5, p.x));
          const cy = Math.max(b.y - b.height * 0.5, Math.min(b.y + b.height * 0.5, p.y));
          if (Math.hypot(p.x - cx, p.y - cy) <= p.radius) {
            hitBldg = b;
            hitX = cx;
            hitY = cy;
            break;
          }
        }
        if (hitBldg) {
          const bDmg = Math.max(8, p.damage || 25);
          this.damageBuilding(hitBldg, bDmg, hitX, hitY);
          if (p.splashRadius) {
            this.damageBuildingsInRadius(p.x, p.y, p.splashRadius, bDmg * 0.45);
            this.shockwaves.push({
              x: hitX,
              y: hitY,
              radius: 12,
              maxRadius: p.splashRadius,
              color: p.color,
              life: 0.22,
              maxLife: 0.22,
            });
          }
          if (p.kind === 'acid' || p.spawnAcidPool) {
            this.acidPools.push({ x: hitX, y: hitY, radius: 56, life: 3.0, tickTimer: 0.3, fromPlayer: p.fromPlayer });
          }
          if (p.kind === 'hammer') {
            this.pTitanHammerThrownTimer = Math.min(this.pTitanHammerThrownTimer, 0.15);
          }
          if (p.kind === 'scythe' && this.pExecScytheFlightState === 'flying') {
            this.pExecScytheFlightState = 'held';
          }
          if (p.kind === 'wm_claws' && p.fromPlayer && !p.visualOnly) {
            this.pWmTvClawsOut = false;
          }
          this.projectiles.splice(i, 1);
          continue;
        }
      }
      if (!p.fromPlayer && !p.eyeKnifeChecked) {
        p.eyeKnifeChecked = true;
        if (!this.isPvpMode && this.charId === 'injured_speakerman') {
          const distMain = Math.hypot(p.x - this.ex, p.y - this.ey);
          const distAlly = this.allyActive && this.allyHp > 0 ? Math.hypot(p.x - this.allyEx, p.y - this.allyEy) : Infinity;
          const srcKey: 'main' | 'ally' = distAlly < distMain ? 'ally' : 'main';
          if (this.shouldDivertEnemyAttack(srcKey)) {
            const spd = Math.hypot(p.vx, p.vy);
            const revAng = Math.atan2(-p.vy, -p.vx) + (Math.random() - 0.5) * 0.4;
            p.vx = Math.cos(revAng) * spd;
            p.vy = Math.sin(revAng) * spd;
          }
        }
      }
      if ((p.kind === 'scythe' || p.kind === 'spear' || (p.kind === 'wm_claws' && p.homing)) && p.fromPlayer) {
        const targets = this.getLivingTargets();
        const lock =
          targets.find((t) => t.key === p.targetKey) ??
          targets[0];
        if (lock) {
          const desired = Math.atan2(lock.y - p.y, lock.x - p.x);
          const spd = Math.hypot(p.vx, p.vy) || (p.kind === 'spear' ? 1150 : p.kind === 'wm_claws' ? 720 : 940);
          const cur = Math.atan2(p.vy, p.vx);
          const diff = Math.atan2(Math.sin(desired - cur), Math.cos(desired - cur));
          const turnRate = p.kind === 'spear' ? 24 : p.kind === 'wm_claws' ? 7.2 : 5.2;
          const nextAng = cur + Math.sign(diff) * Math.min(Math.abs(diff), dt * turnRate);
          p.vx = Math.cos(nextAng) * spd;
          p.vy = Math.sin(nextAng) * spd;
        }
      }
      if (
        !p.fromPlayer &&
        !p.visualOnly &&
        !p.uscFrozen &&
        !p.astroFrozen &&
        this.charId === 'upgrade_scientist' &&
        this.pUscReflectActive
      ) {
        const reflectZoneR = this.getPlayerHitRadius() * 2.15;
        const distP = Math.hypot(this.px - p.x, this.py - p.y);
        if (distP <= reflectZoneR + p.radius) {
          p.uscFrozen = true;
          p.uscOrigSpeed = Math.hypot(p.vx, p.vy) || 520;
          p.uscHoldAngle = Math.atan2(p.y - this.py, p.x - this.px);
          p.uscHoldDist = Math.max(this.getPlayerHitRadius() + 14, Math.min(reflectZoneR - 8, distP));
          const keepAng = Math.atan2(p.vy, p.vx);
          p.vx = Math.cos(keepAng) * 0.001;
          p.vy = Math.sin(keepAng) * 0.001;
          p.color = '#38bdf8';
          this.spawnBurst(p.x, p.y, '#38bdf8', 6);
        }
      }
      if (
        !p.fromPlayer &&
        !p.visualOnly &&
        !p.astroFrozen &&
        !p.uscFrozen &&
        this.charId === 'astro_speakerman' &&
        this.pAstroReflectActive
      ) {
        const reflectZoneR = this.getPlayerHitRadius() * 2.25;
        const distP = Math.hypot(this.px - p.x, this.py - p.y);
        if (distP <= reflectZoneR + p.radius) {
          p.astroFrozen = true;
          p.uscOrigSpeed = Math.hypot(p.vx, p.vy) || 520;
          p.uscHoldAngle = Math.atan2(p.y - this.py, p.x - this.px);
          p.uscHoldDist = Math.max(this.getPlayerHitRadius() + 14, Math.min(reflectZoneR - 8, distP));
          const keepAng = Math.atan2(p.vy, p.vx);
          p.vx = Math.cos(keepAng) * 0.001;
          p.vy = Math.sin(keepAng) * 0.001;
          p.color = '#ef4444';
          this.spawnBurst(p.x, p.y, '#ef4444', 6);
        }
      }
      if (p.uscFrozen) {
        if (!(this.charId === 'upgrade_scientist' && this.pUscReflectActive)) {
          const ang = Math.atan2(p.vy, p.vx) || 0;
          const spd = p.uscOrigSpeed ?? 520;
          p.vx = Math.cos(ang) * spd;
          p.vy = Math.sin(ang) * spd;
          p.uscFrozen = false;
        } else {
          p.uscHoldAngle = (p.uscHoldAngle ?? Math.atan2(p.y - this.py, p.x - this.px)) + dt * 1.9;
          const holdDist = p.uscHoldDist ?? this.getPlayerHitRadius() + 26;
          p.x = this.px + Math.cos(p.uscHoldAngle) * holdDist;
          p.y = this.py + Math.sin(p.uscHoldAngle) * holdDist;
          p.life = Math.max(p.life, 2.2);
          continue;
        }
      }
      if (p.astroFrozen) {
        if (!(this.charId === 'astro_speakerman' && this.pAstroReflectActive)) {
          const ang = Math.atan2(p.vy, p.vx) || 0;
          const spd = p.uscOrigSpeed ?? 520;
          p.vx = Math.cos(ang) * spd;
          p.vy = Math.sin(ang) * spd;
          p.astroFrozen = false;
        } else {
          p.uscHoldAngle = (p.uscHoldAngle ?? Math.atan2(p.y - this.py, p.x - this.px)) + dt * 2.1;
          const holdDist = p.uscHoldDist ?? this.getPlayerHitRadius() + 26;
          p.x = this.px + Math.cos(p.uscHoldAngle) * holdDist;
          p.y = this.py + Math.sin(p.uscHoldAngle) * holdDist;
          p.life = Math.max(p.life, 2.2);
          continue;
        }
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.kind === 'hammer' || p.kind === 'scythe') {
        p.spinAngle = (p.spinAngle ?? 0) + dt * 22;
      }

      if (p.life <= 0 || p.x < 0 || p.x > ARENA_W || p.y < 0 || p.y > ARENA_H) {
        if (p.kind === 'acid') {
          this.acidPools.push({ x: p.x, y: p.y, radius: 56, life: 3.0, tickTimer: 0.3 });
        } else if (p.spawnAcidPool && p.fromPlayer && !p.visualOnly && p.x >= 0 && p.x <= ARENA_W && p.y >= 0 && p.y <= ARENA_H) {
          this.acidPools.push({ x: p.x, y: p.y, radius: 56, life: 3.0, tickTimer: 0.3, fromPlayer: true });
        }
        if (p.kind === 'hammer') {
          this.pTitanHammerThrownTimer = Math.min(this.pTitanHammerThrownTimer, 0.15);
        }
        if (p.kind === 'scythe' && this.pExecScytheFlightState === 'flying') {
          this.pExecScytheFlightState = 'held';
        }
        if (p.kind === 'wm_claws' && p.fromPlayer && !p.visualOnly) {
          this.pWmTvClawsOut = false;
        }
        this.projectiles.splice(i, 1);
        continue;
      }

      if (p.fromPlayer) {
        if (p.visualOnly) {
          for (const target of this.getLivingTargets()) {
            if (Math.hypot(p.x - target.x, p.y - target.y) <= p.radius + target.radius + 6) {
              this.spawnBurst(p.x, p.y, p.color, 5);
              this.projectiles.splice(i, 1);
              break;
            }
          }
          continue;
        }
        let hitHandled = false;
        for (const target of this.getLivingTargets()) {
          if (
            p.kind === 'scythe' &&
            Math.hypot(p.x - target.x, p.y - target.y) <= p.radius + target.radius + 14
          ) {
            this.pExecScytheFlightState = 'spinning';
            this.pExecScytheSpinTarget = target.key;
            this.pExecScytheSpinTimer = 10.0;
            this.pExecScytheSpinTick = 0;
            this.pExecScytheSpinX = target.x;
            this.pExecScytheSpinY = target.y;
            this.sfx.hammerHit();
            this.spawnBurst(target.x, target.y, '#ef4444', 12);
            this.projectiles.splice(i, 1);
            hitHandled = true;
            break;
          }

          if (
            target.enemyId === 'detainer' &&
            !(target.key === 'main' && this.eDetainerArmless) &&
            p.kind === 'orb' &&
            !p.uncatchableByDetainer &&
            Math.hypot(p.x - target.x, p.y - target.y) <= p.radius + target.radius + 18
          ) {
            const heldList = target.key === 'ally' ? this.allyHeldOrbs : this.eHeldOrbs;
            if (heldList.length < 3) {
              const used = new Set(heldList.map((o) => o.slot));
              const slot: 0 | 1 | 2 = !used.has(0) ? 0 : !used.has(1) ? 1 : 2;
              heldList.push({
                slot,
                color: p.color,
                coreColor: p.coreColor,
                damage: Math.max(20, p.damage),
                radius: p.radius,
              });
              if (target.key === 'ally') {
                this.allyOrbHoldTimer = 2.0;
                this.allyCastAnim = 0.85;
              } else {
                this.eOrbHoldTimer = 2.0;
                this.eCastAnim = 0.85;
              }
              this.sfx.shield();
              this.spawnBurst(target.x, target.y, p.color, 8);
              this.spawnFloatingText(
                target.x,
                target.y - target.radius - 14,
                `ЗАХВАТ (${heldList.length}/3)`,
                '#fb923c'
              );
              this.projectiles.splice(i, 1);
              hitHandled = true;
              break;
            }
          }

          if (p.kind !== 'scythe' && Math.hypot(p.x - target.x, p.y - target.y) <= p.radius + target.radius) {
            if (
              p.gt5CoreDetainerEffect &&
              target.key === 'main' &&
              target.enemyId === 'detainer' &&
              !this.eDetainerArmless &&
              this.eDetainerCutsceneTimer <= 0
            ) {
              this.eDetainerCutsceneTimer = 3.6;
              this.eDetainerSelfPunchTick = 0;
              this.eDetainerLaserTimer = 0;
              this.eDetainerLaserWindup = 0;
              this.eHeldOrbs = [];
              this.sfx.shield();
              this.spawnBurst(target.x, target.y, '#c084fc', 22);
              this.spawnFloatingText(
                target.x,
                target.y - target.radius - 24,
                '⚡ ЯДРО ЗАХВАЧЕНО! ЧТО ПРОИСХОДИТ?!',
                '#c084fc',
                true
              );
              const pIdx = this.projectiles.indexOf(p);
              if (pIdx !== -1) this.projectiles.splice(pIdx, 1);
              hitHandled = true;
              break;
            }
            const ang = Math.atan2(p.vy, p.vx);
            if (p.clockEffect === 'charm10') {
              if (target.key === 'ally') {
                this.allyCharmedTimer = 10.0;
              } else {
                this.eCharmedTimer = 10.0;
              }
              this.sfx.shield();
              this.spawnBurst(target.x, target.y, '#4ade80', 18);
              this.spawnFloatingText(target.x, target.y - target.radius - 22, '💚 СОЮЗНИК (10с)', '#4ade80', true);
            } else {
              this.damageTarget(
                target.key,
                p.damage,
                Math.cos(ang) * p.knockback,
                Math.sin(ang) * p.knockback,
                p.color,
                false,
                { isOrb: p.kind === 'orb' || p.kind === 'bolt', isProj: true }
              );
              if (p.gt5StunSec && p.gt5StunSec > 0) {
                if (target.key === 'ally') {
                  this.allyGeneralStunTimer = Math.max(this.allyGeneralStunTimer, p.gt5StunSec);
                } else if (target.key === 'main') {
                  this.eGeneralStunTimer = Math.max(this.eGeneralStunTimer, p.gt5StunSec);
                }
                this.spawnBurst(target.x, target.y, '#c084fc', 14);
                this.spawnFloatingText(target.x, target.y - target.radius - 22, '⚡ СТАН (2с)!', '#facc15', true);
                if (this.isPvpMode) {
                  this.onPvpEvent?.({
                    kind: 'pvp_slow',
                    factor: 0,
                    duration: p.gt5StunSec,
                  });
                }
              }
              if (p.clockEffect === 'freeze3') {
                if (target.key === 'ally') {
                  this.allyClockFreezeTimer = 3.0;
                } else {
                  this.eClockFreezeTimer = 3.0;
                }
                this.spawnBurst(target.x, target.y, '#fde047', 16);
                this.spawnFloatingText(target.x, target.y - target.radius - 22, '⏱️ ЗАМОРОЖЕН (3с)', '#fde047', true);
                if (this.isPvpMode) {
                  this.onPvpEvent?.({
                    kind: 'pvp_slow',
                    factor: 0,
                    duration: 3.0,
                  });
                }
              }
            }
            if (p.kind === 'hammer') {
              this.sfx.hammerHit();
              this.sfx.explosion(0.36);
              this.screenShake = Math.min(18, this.screenShake + 10);
              this.pTitanHammerThrownTimer = Math.min(this.pTitanHammerThrownTimer, 0.18);
            } else if (p.kind === 'knife') {
              this.sfx.hammerHit();
              this.screenShake = Math.min(16, this.screenShake + 7);
              this.spawnBurst(p.x, p.y, '#dc2626', 16);
              if (this.charId === 'injured_speakerman') {
                const hitOffsetX = Math.max(-target.radius * 0.55, Math.min(target.radius * 0.55, p.x - target.x));
                const hitOffsetY = Math.max(-target.radius * 0.55, Math.min(target.radius * 0.55, p.y - target.y));
                this.pInjuredSpeakerThrownKnives.push({
                  targetKey: target.key,
                  offsetX: hitOffsetX,
                  offsetY: hitOffsetY,
                  angle: ang + Math.PI,
                });
                if (this.pInjuredSpeakerThrownKnives.length > 8) {
                  this.pInjuredSpeakerThrownKnives.shift();
                }
                this.spawnFloatingText(target.x, target.y - target.radius - 20, '🗡️ НОЖ ЗАСТРЯЛ! -288', '#fb7185', true);
              }
            } else if (p.kind === 'wm_claws') {
              this.pWmTvClawsOut = false;
              this.sfx.hammerHit();
              this.screenShake = Math.min(16, this.screenShake + 8);
              this.spawnBurst(p.x, p.y, '#c084fc', 18);
              this.spawnFloatingText(target.x, target.y - target.radius - 22, '🦾 КЛЕШНИ! -450', '#d8b4fe', true);
            } else if (p.kind === 'spear') {
              this.sfx.hammerHit();
              this.screenShake = Math.min(16, this.screenShake + 8);
              this.spawnBurst(p.x, p.y, '#ef4444', 18);
              this.spawnFloatingText(target.x, target.y - target.radius - 22, '🔱 КОПЬЁ! -300', '#f87171', true);
            } else if (p.splashRadius || p.kind === 'orb') {
              this.sfx.explosion(p.splashRadius ? 0.3 : 0.24);
            }
            if (p.astroRedScreenOnHit) {
              this.pAstroRedScreenTimer = 2.0;
              this.screenShake = Math.min(24, this.screenShake + 18);
              this.spawnFloatingText(target.x, target.y - target.radius - 34, '🔴 ОСЛЕПЛЕНИЕ (2с)!', '#ef4444', true);
              this.emitHud();
            }
            if (p.applyAcidDot) {
              this.applyAcidDotStack(target.key);
              this.spawnBurst(p.x, p.y, '#84cc16', 5);
            }
            if (p.spawnAcidPool) {
              this.acidPools.push({
                x: p.x,
                y: p.y,
                radius: 58,
                life: 3.2,
                tickTimer: 0.45,
                fromPlayer: true,
              });
            }
            if (p.splashRadius) {
              this.shockwaves.push({
                x: p.x,
                y: p.y,
                radius: 14,
                maxRadius: p.splashRadius,
                color: p.color,
                life: 0.22,
                maxLife: 0.22,
              });
            }
            const pIdx = this.projectiles.indexOf(p);
            if (pIdx !== -1) this.projectiles.splice(pIdx, 1);
            hitHandled = true;
            break;
          }
        }
        if (hitHandled) continue;
      } else {
        // Enemy projectile colliding with Titan Clock Man spinning shurikens (35 HP each)
        let hitShuriken = false;
        for (let sIdx = this.clockShurikens.length - 1; sIdx >= 0; sIdx--) {
          const sh = this.clockShurikens[sIdx];
          if (Math.hypot(p.x - sh.x, p.y - sh.y) <= p.radius + sh.radius + 6) {
            sh.hp -= Math.max(8, Math.round(p.damage));
            this.spawnBurst(sh.x, sh.y, '#fbbf24', 6);
            if (sh.hp <= 0) {
              this.clockShurikens.splice(sIdx, 1);
              this.spawnFloatingText(sh.x, sh.y - 20, '✴️ СЮРИКЕН СЛОМАН!', '#f87171');
            }
            this.projectiles.splice(i, 1);
            hitShuriken = true;
            break;
          }
        }
        if (hitShuriken) continue;
        if (
          (p.kind === 'orb' || p.kind === 'bolt') &&
          this.charId === 'executioner' &&
          this.pExecEnergyBlockActive &&
          Math.hypot(p.x - this.px, p.y - this.py) <= p.radius + this.pRadius + 34
        ) {
          const target = this.getNearestLivingTarget();
          const hasTarget = this.getLivingTargets().length > 0;
          const retAng = hasTarget
            ? Math.atan2(target.y - p.y, target.x - p.x)
            : Math.atan2(-p.vy, -p.vx);
          const curSpd = Math.hypot(p.vx, p.vy);
          const retSpd = Math.max(780, curSpd * 1.4);
          const reflectDmg = Math.max(30, p.reflectDamage ?? p.damage);
          p.fromPlayer = true;
          p.damage = reflectDmg;
          p.knockback = Math.max(240, p.knockback);
          p.vx = Math.cos(retAng) * retSpd;
          p.vy = Math.sin(retAng) * retSpd;
          p.x += Math.cos(retAng) * 14;
          p.y += Math.sin(retAng) * 14;
          p.life = Math.max(p.life, 2.4);
          p.uncatchableByDetainer = true;
          p.color = '#ef4444';
          p.coreColor = '#fecaca';
          p.kind = 'orb';
          this.sfx.shield();
          this.sfx.orb();
          this.screenShake = Math.min(10, this.screenShake + 3);
          this.shockwaves.push({
            x: p.x,
            y: p.y,
            radius: 10,
            maxRadius: 68,
            color: '#ef4444',
            life: 0.24,
            maxLife: 0.24,
          });
          this.spawnBurst(p.x, p.y, '#ef4444', 12);
          this.spawnFloatingText(
            this.px,
            this.py - this.pRadius - 22,
            '🛡️ ОТРАЖЕНО!',
            '#fca5a5',
            true
          );
          if (this.isPvpMode) {
            this.onPvpEvent?.({
              kind: 'visual_projectile',
              x: p.x,
              y: p.y,
              vx: p.vx,
              vy: p.vy,
              radius: p.radius,
              damage: p.damage,
              color: p.color,
              coreColor: p.coreColor,
              life: p.life,
              splashRadius: p.splashRadius,
              projKind: p.kind,
              spinAngle: p.spinAngle,
            });
          }
          continue;
        }
        if (
          p.kind === 'orb' &&
          (this.charId === 'injured_tvman' || this.charId === 'injured_titan') &&
          this.pInjuredAbsorbActive &&
          !this.pInjuredHeldOrb &&
          Math.hypot(p.x - this.px, p.y - this.py) <= p.radius + this.pRadius + 24
        ) {
          const clawPos = getHeroHeadClawWorldPos(
            this.charId,
            this.px,
            this.py,
            this.pRadius * this.pScaleMultiplier,
            this.getPlayerSpriteOpts()
          );
          this.pInjuredHeldOrb = {
            damage: Math.max(40, p.damage),
            radius: p.radius,
            color: p.color,
            coreColor: p.coreColor,
            knockback: Math.max(280, p.knockback),
          };
          this.pTvmanClawAbsorbTimer = 0.45;
          this.sfx.shield();
          this.shockwaves.push({
            x: clawPos.x,
            y: clawPos.y,
            radius: 10,
            maxRadius: 68,
            color: this.charId === 'injured_titan' ? '#22d3ee' : p.color,
            life: 0.24,
            maxLife: 0.24,
          });
          this.spawnBurst(clawPos.x, clawPos.y, this.charId === 'injured_titan' ? '#22d3ee' : p.color, 12);
          this.spawnFloatingText(
            this.px,
            this.py - this.pRadius - 22,
            this.charId === 'injured_titan' ? '💠 ОРБ ПОЙМАН В КЛЕШНЮ! (F/5)' : '🌀 ОРБ ПОЙМАН!',
            this.charId === 'injured_titan' ? '#22d3ee' : '#c084fc',
            true
          );
          this.projectiles.splice(i, 1);
          this.emitHud();
          continue;
        }
        // Enemy projectile colliding with Upgrade Skibidi Scientis Mafia Summons
        if (!this.isPvpMode && this.mafiaSummons.length > 0 && !p.visualOnly) {
          let hitMafia = false;
          for (const sm of this.mafiaSummons) {
            if (sm.hp > 0 && Math.hypot(p.x - sm.x, p.y - sm.y) <= p.radius + sm.radius) {
              const ang = Math.atan2(p.vy, p.vx);
              this.damageMafiaSummon(
                sm,
                p.damage,
                Math.cos(ang) * p.knockback,
                Math.sin(ang) * p.knockback,
                p.x - p.vx * 0.08,
                p.y - p.vy * 0.08
              );
              if (p.kind === 'orb') this.sfx.explosion(0.24);
              if (p.kind === 'acid') {
                this.acidPools.push({ x: p.x, y: p.y, radius: 58, life: 3.2, tickTimer: 0.45 });
              }
              const pIdx = this.projectiles.indexOf(p);
              if (pIdx !== -1) this.projectiles.splice(pIdx, 1);
              hitMafia = true;
              break;
            }
          }
          if (hitMafia) continue;
        }
        // Enemy projectile colliding with G-T 5.0 detached arm drones
        if (!this.isPvpMode && this.gt5ArmDrones.length > 0 && !p.visualOnly) {
          let hitDrone = false;
          for (const d of this.gt5ArmDrones) {
            if (d.hp > 0 && Math.hypot(p.x - d.x, p.y - d.y) <= p.radius + d.radius) {
              const ang = Math.atan2(p.vy, p.vx);
              this.damageGt5ArmDrone(d, p.damage, Math.cos(ang) * p.knockback, Math.sin(ang) * p.knockback);
              if (p.kind === 'orb') this.sfx.explosion(0.24);
              const pIdx = this.projectiles.indexOf(p);
              if (pIdx !== -1) this.projectiles.splice(pIdx, 1);
              hitDrone = true;
              break;
            }
          }
          if (hitDrone) continue;
        }
        // Enemy projectile colliding with Astro Titan Speaker Man detached speaker drones
        if (!this.isPvpMode && this.astroSpeakerDrones.length > 0 && !p.visualOnly) {
          let hitAstroDrone = false;
          for (const d of this.astroSpeakerDrones) {
            if (d.hp > 0 && Math.hypot(p.x - d.x, p.y - d.y) <= p.radius + d.radius) {
              const ang = Math.atan2(p.vy, p.vx);
              this.damageAstroSpeakerDrone(d, p.damage, Math.cos(ang) * p.knockback, Math.sin(ang) * p.knockback);
              if (p.kind === 'orb') this.sfx.explosion(0.24);
              const pIdx = this.projectiles.indexOf(p);
              if (pIdx !== -1) this.projectiles.splice(pIdx, 1);
              hitAstroDrone = true;
              break;
            }
          }
          if (hitAstroDrone) continue;
        }
        // Enemy projectile colliding with Astro Titan Speaker Man summoned Executioner allies
        if (!this.isPvpMode && this.astroExecAllies.length > 0 && !p.visualOnly) {
          let hitExec = false;
          for (const exAlly of this.astroExecAllies) {
            if (exAlly.hp > 0 && exAlly.phase !== 'leaving' && Math.hypot(p.x - exAlly.x, p.y - exAlly.y) <= p.radius + exAlly.radius) {
              const ang = Math.atan2(p.vy, p.vx);
              this.damageAstroExecAlly(exAlly, p.damage, Math.cos(ang) * p.knockback, Math.sin(ang) * p.knockback);
              if (p.kind === 'orb') this.sfx.explosion(0.24);
              const pIdx = this.projectiles.indexOf(p);
              if (pIdx !== -1) this.projectiles.splice(pIdx, 1);
              hitExec = true;
              break;
            }
          }
          if (hitExec) continue;
        }
        // Enemy projectile colliding with Astro Titan Speaker Man detached speaker drones
        if (!this.isPvpMode && this.astroSpeakerDrones.length > 0 && !p.visualOnly) {
          let hitAstroDrone = false;
          for (const d of this.astroSpeakerDrones) {
            if (d.hp > 0 && Math.hypot(p.x - d.x, p.y - d.y) <= p.radius + d.radius) {
              const ang = Math.atan2(p.vy, p.vx);
              this.damageAstroSpeakerDrone(d, p.damage, Math.cos(ang) * p.knockback, Math.sin(ang) * p.knockback);
              if (p.kind === 'orb') this.sfx.explosion(0.24);
              const pIdx = this.projectiles.indexOf(p);
              if (pIdx !== -1) this.projectiles.splice(pIdx, 1);
              hitAstroDrone = true;
              break;
            }
          }
          if (hitAstroDrone) continue;
        }
        // Enemy projectile colliding with Astro Titan Speaker Man summoned Executioner allies
        if (!this.isPvpMode && this.astroExecAllies.length > 0 && !p.visualOnly) {
          let hitExec = false;
          for (const exAlly of this.astroExecAllies) {
            if (exAlly.hp > 0 && exAlly.phase !== 'leaving' && Math.hypot(p.x - exAlly.x, p.y - exAlly.y) <= p.radius + exAlly.radius) {
              const ang = Math.atan2(p.vy, p.vx);
              this.damageAstroExecAlly(exAlly, p.damage, Math.cos(ang) * p.knockback, Math.sin(ang) * p.knockback);
              if (p.kind === 'orb') this.sfx.explosion(0.24);
              const pIdx = this.projectiles.indexOf(p);
              if (pIdx !== -1) this.projectiles.splice(pIdx, 1);
              hitExec = true;
              break;
            }
          }
          if (hitExec) continue;
        }
        if (Math.hypot(p.x - this.px, p.y - this.py) <= p.radius + this.getPlayerHitRadius()) {
          const ang = Math.atan2(p.vy, p.vx);
          const isDrillHalfProj =
            this.charId === 'drillman' && !(this.isCoopMode && this.coopDowned) && p.damage > 0;
          const effectiveProjDmg = isDrillHalfProj ? p.damage * 0.5 : p.damage;
          // Pass slightly back-projected source position so front shield detects incoming vector cleanly
          this.damagePlayer(
            effectiveProjDmg,
            Math.cos(ang) * p.knockback,
            Math.sin(ang) * p.knockback,
            p.x - p.vx * 0.08,
            p.y - p.vy * 0.08
          );
          if (isDrillHalfProj) {
            this.spawnFloatingText(this.px, this.py - this.pRadius - 20, '🛡️ -50% (СНАРЯД)', '#fb923c');
          }
          if (p.kind === 'orb') {
            this.sfx.explosion(0.26);
          }
          if (p.kind === 'acid') {
            this.acidPools.push({ x: p.x, y: p.y, radius: 58, life: 3.2, tickTimer: 0.45 });
          }
          const pIdx = this.projectiles.indexOf(p);
          if (pIdx !== -1) this.projectiles.splice(pIdx, 1);
        }
      }
    }

    for (let i = this.acidPools.length - 1; i >= 0; i--) {
      const pool = this.acidPools[i];
      if (!pool) continue;
      pool.life -= dt;
      pool.tickTimer -= dt;
      if (pool.tickTimer <= 0) {
        pool.tickTimer = 0.5;
        if (pool.fromPlayer) {
          for (const t of this.getLivingTargets()) {
            if (Math.hypot(t.x - pool.x, t.y - pool.y) <= pool.radius + t.radius * 0.6) {
              this.damageTarget(t.key, 8, 0, 0, '#84cc16');
            }
          }
        } else {
          if (!this.isPvpMode && this.mafiaSummons.length > 0) {
            for (const sm of this.mafiaSummons) {
              if (sm.hp > 0 && Math.hypot(sm.x - pool.x, sm.y - pool.y) <= pool.radius + sm.radius * 0.6) {
                this.damageMafiaSummon(sm, 8, 0, 0, pool.x, pool.y);
              }
            }
          }
          if (!this.isPvpMode && this.gt5ArmDrones.length > 0) {
            for (const d of this.gt5ArmDrones) {
              if (d.hp > 0 && Math.hypot(d.x - pool.x, d.y - pool.y) <= pool.radius + d.radius * 0.6) {
                this.damageGt5ArmDrone(d, 8, 0, 0);
              }
            }
          }
          if (!this.isPvpMode && this.astroSpeakerDrones.length > 0) {
            for (const d of this.astroSpeakerDrones) {
              if (d.hp > 0 && Math.hypot(d.x - pool.x, d.y - pool.y) <= pool.radius + d.radius * 0.6) {
                this.damageAstroSpeakerDrone(d, 8, 0, 0);
              }
            }
          }
          if (!this.isPvpMode && this.astroExecAllies.length > 0) {
            for (const exAlly of this.astroExecAllies) {
              if (exAlly.hp > 0 && exAlly.phase !== 'leaving' && Math.hypot(exAlly.x - pool.x, exAlly.y - pool.y) <= pool.radius + exAlly.radius * 0.6) {
                this.damageAstroExecAlly(exAlly, 8, 0, 0);
              }
            }
          }
          if (Math.hypot(this.px - pool.x, this.py - pool.y) <= pool.radius + this.getPlayerHitRadius() * 0.6) {
            this.damagePlayer(8, 0, 0, pool.x, pool.y);
          }
        }
      }
      if (pool.life <= 0) {
        const poolIdx = this.acidPools.indexOf(pool);
        if (poolIdx !== -1) this.acidPools.splice(poolIdx, 1);
      }
    }

    // Update stacking acid DoT passive (green orbs: 1/sec per stack for 3s, up to 10/sec)
    if (this.acidDotStacks.size > 0) {
      const livingByKey = new Map(this.getLivingTargets().map((t) => [t.key, t]));
      for (const [tKey, timers] of Array.from(this.acidDotStacks.entries())) {
        const target = livingByKey.get(tKey);
        if (!target) {
          this.acidDotStacks.delete(tKey);
          this.acidDotAccum.delete(tKey);
          this.acidDotTextTimer.delete(tKey);
          continue;
        }
        const stackCount = Math.min(10, timers.length);
        let accum = (this.acidDotAccum.get(tKey) ?? 0) + stackCount * dt;
        let tTimer = (this.acidDotTextTimer.get(tKey) ?? 0.95) - dt;

        for (let sIdx = timers.length - 1; sIdx >= 0; sIdx--) {
          timers[sIdx] -= dt;
          if (timers[sIdx] <= 0) timers.splice(sIdx, 1);
        }

        // Bubbling green acid particles while poisoned
        if (timers.length > 0 && Math.random() < Math.min(0.65, 0.14 + stackCount * 0.05)) {
          this.addParticle({
            x: target.x + (Math.random() - 0.5) * target.radius * 1.1,
            y: target.y + (Math.random() - 0.5) * target.radius * 0.9,
            vx: (Math.random() - 0.5) * 24,
            vy: -38 - Math.random() * 34,
            size: 3 + Math.random() * 3.5,
            color: Math.random() > 0.4 ? '#84cc16' : '#bef264',
            life: 0.45,
            maxLife: 0.45,
          });
        }

        // Deal accumulated acid DoT cleanly every ~0.5s or flush remaining integer on expiry
        if (tTimer <= 0 || timers.length === 0) {
          const dmgToDeal = timers.length === 0 ? Math.round(accum) : Math.floor(accum + 1e-6);
          if (dmgToDeal >= 1) {
            accum = Math.max(0, accum - dmgToDeal);
            this.damageTarget(tKey, dmgToDeal, 0, 0, '#a3e635');
          }
          tTimer = 0.5;
        }

        if (timers.length === 0) {
          this.acidDotStacks.delete(tKey);
          this.acidDotAccum.delete(tKey);
          this.acidDotTextTimer.delete(tKey);
        } else {
          this.acidDotAccum.set(tKey, accum);
          this.acidDotTextTimer.set(tKey, tTimer);
        }
      }
    }

    let beamMainDmg = 0;
    let beamMainKbx = 0;
    let beamMainKby = 0;
    let beamMainColor = '#38bdf8';
    let beamAllyDmg = 0;
    let beamAllyKbx = 0;
    let beamAllyKby = 0;
    let beamAllyColor = '#38bdf8';
    const beamScreenDmg = new Map<TargetKey, { dmg: number; color: string }>();
    const beamInfDmg = new Map<TargetKey, { dmg: number; kbx: number; kby: number; color: string }>();
    const beamBldgDmg = new Map<string, { dmg: number; x: number; y: number }>();
    let beamDetainerHealMain = 0;
    let beamDetainerHealAlly = 0;
    let beamTvmanHeal = 0;

    let beamPlayerDmg = 0;
    let beamPlayerKbx = 0;
    let beamPlayerKby = 0;
    let beamSrcX: number | undefined;
    let beamSrcY: number | undefined;

    for (let i = this.beams.length - 1; i >= 0; i--) {
      const b = this.beams[i];
      if (!b) continue;
      if (b.fromPlayer && b.followOwnerAim) {
        if (this.autoAim) {
          const origin = b.getOrigin();
          const nearest = this.getNearestLivingTarget();
          b.angle = Math.atan2(nearest.y - origin.y, nearest.x - origin.x);
        } else {
          b.angle = this.pAngle;
        }
      } else if (!b.fromPlayer && b.trackRate > 0) {
        const livingArm =
          !this.isPvpMode && this.pGt5MissMeTimer <= 0
            ? this.gt5ArmDrones.find((d) => d.hp > 0)
            : undefined;
        const livingAstroDrone =
          !this.isPvpMode && !livingArm
            ? this.astroSpeakerDrones.find((d) => d.hp > 0)
            : undefined;
        const livingAstroExec =
          !this.isPvpMode && !livingArm && !livingAstroDrone
            ? this.astroExecAllies.find((e) => e.hp > 0 && e.phase !== 'leaving')
            : undefined;
        const trackTarget = livingArm
          ? livingArm
          : livingAstroDrone
            ? livingAstroDrone
            : livingAstroExec
              ? livingAstroExec
              : !this.isPvpMode && this.mafiaSummons.length > 0
                ? this.mafiaSummons[0]
                : { x: this.px, y: this.py };
        const targetAngle = Math.atan2(trackTarget.y - b.y1, trackTarget.x - b.x1);
        const diff = Math.atan2(Math.sin(targetAngle - b.angle), Math.cos(targetAngle - b.angle));
        b.angle += Math.sign(diff) * Math.min(Math.abs(diff), b.trackRate * dt);
      }

      this.computeBeamEndpoints(b);

      b.remainingTime -= dt;
      b.tickTimer -= dt;

      while (b.ticksRemaining > 0 && (b.tickTimer <= 0 || b.remainingTime <= 0)) {
        b.tickTimer += b.tickInterval;
        b.ticksRemaining--;
        if (b.hitting) {
          if (b.hitBuildingId) {
            const prev = beamBldgDmg.get(b.hitBuildingId);
            if (prev) {
              prev.dmg += b.damagePerTick;
              prev.x = b.x2;
              prev.y = b.y2;
            } else {
              beamBldgDmg.set(b.hitBuildingId, { dmg: b.damagePerTick, x: b.x2, y: b.y2 });
            }
          } else if (b.fromPlayer) {
            if (b.tag === 'jeffrey_claw_laser') {
              this.spawnBurst(b.x2, b.y2, '#d946ef', 8);
              this.spawnBurst(b.x2, b.y2, '#f3e8ff', 4);
              this.shockwaves.push({
                x: b.x2,
                y: b.y2,
                radius: 10,
                maxRadius: 68,
                color: '#c084fc',
                life: 0.22,
                maxLife: 0.22,
              });
              if (b.emitterIndex === 0 && this.pJeffreyClawExplosionSfx <= 0) {
                this.pJeffreyClawExplosionSfx = 0.24;
                this.sfx.explosion(0.18);
              }
            }
            // Find which living target was hit at (b.x2, b.y2)
            let hitTarget: EnemyTarget | null = null;
            let bestDist = Infinity;
            for (const target of this.getLivingTargets()) {
              const d = Math.hypot(b.x2 - target.x, b.y2 - target.y);
              if (d < bestDist) {
                bestDist = d;
                hitTarget = target;
              }
            }
            if (hitTarget) {
              if (b.tag === 'injured_titan_dual') {
                if (hitTarget.key === 'ally') this.pInjuredTitanSlowAlly = 0.35;
                else this.pInjuredTitanSlowMain = 0.35;
              } else if (b.slowAmount && b.slowAmount > 0) {
                if (hitTarget.key === 'ally') this.pExecSlowAllyTimer = 0.45;
                else this.pExecSlowMainTimer = 0.45;
              }
              if (hitTarget.key.startsWith('inf:')) {
                const prev = beamInfDmg.get(hitTarget.key);
                const kbx = Math.cos(b.angle) * b.knockbackPerTick;
                const kby = Math.sin(b.angle) * b.knockbackPerTick;
                if (prev) {
                  prev.dmg += b.damagePerTick;
                  prev.kbx += kbx;
                  prev.kby += kby;
                  prev.color = b.color;
                } else {
                  beamInfDmg.set(hitTarget.key, { dmg: b.damagePerTick, kbx, kby, color: b.color });
                }
              } else if (hitTarget.enemyId === 'detainer' && !b.uncatchableByDetainer) {
                const healAmt = Math.max(1, Math.round(b.damagePerTick * 0.85));
                if (hitTarget.key === 'ally') beamDetainerHealAlly += healAmt;
                else beamDetainerHealMain += healAmt;
              } else if (hitTarget.key === 'ally') {
                beamAllyDmg += b.damagePerTick;
                beamAllyKbx += Math.cos(b.angle) * b.knockbackPerTick;
                beamAllyKby += Math.sin(b.angle) * b.knockbackPerTick;
                beamAllyColor = b.color;
              } else if (hitTarget.key.startsWith('screen')) {
                const prev = beamScreenDmg.get(hitTarget.key);
                if (prev) {
                  prev.dmg += b.damagePerTick;
                  prev.color = b.color;
                } else {
                  beamScreenDmg.set(hitTarget.key, { dmg: b.damagePerTick, color: b.color });
                }
              } else {
                beamMainDmg += b.damagePerTick;
                beamMainKbx += Math.cos(b.angle) * b.knockbackPerTick;
                beamMainKby += Math.sin(b.angle) * b.knockbackPerTick;
                beamMainColor = b.color;
              }
            }
          } else if (b.hitArmDroneId !== undefined) {
            const d = this.gt5ArmDrones.find((arm) => arm.id === b.hitArmDroneId);
            if (d && d.hp > 0) {
              this.damageGt5ArmDrone(
                d,
                b.damagePerTick,
                Math.cos(b.angle) * b.knockbackPerTick,
                Math.sin(b.angle) * b.knockbackPerTick
              );
            }
          } else if (b.hitAstroDroneId !== undefined) {
            const ad = this.astroSpeakerDrones.find((arm) => arm.id === b.hitAstroDroneId);
            if (ad && ad.hp > 0) {
              this.damageAstroSpeakerDrone(
                ad,
                b.damagePerTick,
                Math.cos(b.angle) * b.knockbackPerTick,
                Math.sin(b.angle) * b.knockbackPerTick
              );
            }
          } else if (b.hitAstroExecId !== undefined) {
            const exAlly = this.astroExecAllies.find((m) => m.id === b.hitAstroExecId);
            if (exAlly && exAlly.hp > 0) {
              this.damageAstroExecAlly(
                exAlly,
                b.damagePerTick,
                Math.cos(b.angle) * b.knockbackPerTick,
                Math.sin(b.angle) * b.knockbackPerTick
              );
            }
          } else if (b.hitSummonId !== undefined) {
            const sm = this.mafiaSummons.find((m) => m.id === b.hitSummonId);
            if (sm && sm.hp > 0) {
              this.damageMafiaSummon(
                sm,
                b.damagePerTick,
                Math.cos(b.angle) * b.knockbackPerTick,
                Math.sin(b.angle) * b.knockbackPerTick,
                b.x1,
                b.y1
              );
            }
          } else if (this.isPlayerAbsorbingLasers()) {
            beamTvmanHeal += Math.max(1, Math.round(b.damagePerTick * 0.85));
          } else {
            beamPlayerDmg += b.damagePerTick;
            beamPlayerKbx += Math.cos(b.angle) * b.knockbackPerTick;
            beamPlayerKby += Math.sin(b.angle) * b.knockbackPerTick;
            beamSrcX = b.x1;
            beamSrcY = b.y1;
          }
        }
        if (!b.fromPlayer && !this.isPvpMode && this.gt5ArmDrones.length > 0) {
          for (const d of this.gt5ArmDrones) {
            if (
              d.hp > 0 &&
              d.id !== b.hitArmDroneId &&
              this.segmentCircleHit(b.x1, b.y1, b.x2, b.y2, d.x, d.y, d.radius + 6)
            ) {
              this.damageGt5ArmDrone(d, b.damagePerTick, 0, 0);
            }
          }
        }
        if (!b.fromPlayer && !this.isPvpMode && this.astroSpeakerDrones.length > 0) {
          for (const d of this.astroSpeakerDrones) {
            if (
              d.hp > 0 &&
              d.id !== b.hitAstroDroneId &&
              this.segmentCircleHit(b.x1, b.y1, b.x2, b.y2, d.x, d.y, d.radius + 6)
            ) {
              this.damageAstroSpeakerDrone(d, b.damagePerTick, 0, 0);
            }
          }
        }
        if (!b.fromPlayer && !this.isPvpMode && this.astroExecAllies.length > 0) {
          for (const exAlly of this.astroExecAllies) {
            if (
              exAlly.hp > 0 &&
              exAlly.phase !== 'leaving' &&
              exAlly.id !== b.hitAstroExecId &&
              this.segmentCircleHit(b.x1, b.y1, b.x2, b.y2, exAlly.x, exAlly.y, exAlly.radius + 6)
            ) {
              this.damageAstroExecAlly(exAlly, b.damagePerTick, 0, 0);
            }
          }
        }
      }

      if (b.infinite) {
        if (b.remainingTime <= 0.2) b.remainingTime = 1.0;
        if (b.ticksRemaining <= 0) b.ticksRemaining = 2;
      } else if (b.remainingTime <= 0 && b.ticksRemaining <= 0) {
        this.beams.splice(i, 1);
      }
    }

    if (beamDetainerHealMain > 0) {
      this.eHp = Math.min(this.eMaxHp, this.eHp + beamDetainerHealMain);
      this.eCastAnim = 1;
      this.sfx.shield();
      this.shockwaves.push({
        x: this.ex,
        y: this.ey,
        radius: 16,
        maxRadius: 78,
        color: '#4ade80',
        life: 0.2,
        maxLife: 0.2,
      });
      this.spawnBurst(this.ex, this.ey, '#4ade80', 8);
      this.spawnFloatingText(
        this.ex + (Math.random() - 0.5) * 28,
        this.ey - this.eRadius - 14,
        `+${beamDetainerHealMain} ХИЛ`,
        '#4ade80'
      );
    }

    if (beamDetainerHealAlly > 0) {
      this.allyHp = Math.min(this.allyMaxHp, this.allyHp + beamDetainerHealAlly);
      this.allyCastAnim = 1;
      this.sfx.shield();
      this.shockwaves.push({
        x: this.allyEx,
        y: this.allyEy,
        radius: 16,
        maxRadius: 78,
        color: '#4ade80',
        life: 0.2,
        maxLife: 0.2,
      });
      this.spawnBurst(this.allyEx, this.allyEy, '#4ade80', 8);
      this.spawnFloatingText(
        this.allyEx + (Math.random() - 0.5) * 28,
        this.allyEy - this.allyRadius - 14,
        `+${beamDetainerHealAlly} ХИЛ`,
        '#4ade80'
      );
    }

    if (beamTvmanHeal > 0) {
      this.healTvmanFromLaser(beamTvmanHeal);
    }

    if (beamMainDmg > 0) {
      this.damageTarget('main', beamMainDmg, beamMainKbx, beamMainKby, beamMainColor, true);
    }
    if (beamAllyDmg > 0) {
      this.damageTarget('ally', beamAllyDmg, beamAllyKbx, beamAllyKby, beamAllyColor);
    }
    for (const [sKey, entry] of beamScreenDmg.entries()) {
      if (entry.dmg > 0) {
        this.damageTarget(sKey, entry.dmg, 0, 0, entry.color, true);
      }
    }
    for (const [infKey, entry] of beamInfDmg.entries()) {
      if (entry.dmg > 0) {
        this.damageTarget(infKey, entry.dmg, entry.kbx, entry.kby, entry.color, true);
      }
    }
    for (const [bId, entry] of beamBldgDmg.entries()) {
      const bldg = this.infiniteBuildings.find((b) => b.id === bId);
      if (bldg && entry.dmg > 0) {
        this.damageBuilding(bldg, entry.dmg, entry.x, entry.y);
      }
    }

    if (beamPlayerDmg > 0) {
      this.damagePlayer(beamPlayerDmg, beamPlayerKbx, beamPlayerKby, beamSrcX, beamSrcY, true);
    }

    // Update Titan Clock Man spinning shurikens (35 HP each, 7/s damage inside target, destructible)
    if (this.clockShurikens.length > 0) {
      const targets = this.getLivingTargets();
      for (let i = this.clockShurikens.length - 1; i >= 0; i--) {
        const sh = this.clockShurikens[i];
        if (!sh) continue;
        sh.angle += dt * 18;
        sh.orbitAngle += dt * 5.2;

        // Check if active enemy beams sweep across this shuriken
        for (const b of this.beams) {
          if (!b.fromPlayer && this.segmentCircleHit(b.x1, b.y1, b.x2, b.y2, sh.x, sh.y, sh.radius + 8)) {
            sh.hp -= Math.max(4, b.damagePerTick) * dt * 2.4;
          }
        }

        const isTargetCharmed = (k: TargetKey) =>
          k === 'main' ? this.eCharmedTimer > 0 : k === 'ally' ? this.allyCharmedTimer > 0 : false;
        let target = targets.find((t) => t.key === sh.targetKey);
        if (!target || isTargetCharmed(target.key)) {
          target = targets.find((t) => !isTargetCharmed(t.key)) ?? undefined;
          if (target) {
            sh.targetKey = target.key;
            sh.attached = false;
          }
        }

        if (target) {
          const dist = Math.hypot(target.x - sh.x, target.y - sh.y);
          if (!sh.attached && dist <= target.radius * 0.72 + sh.radius) {
            sh.attached = true;
            this.sfx.hammerHit();
            this.spawnBurst(sh.x, sh.y, '#fbbf24', 8);
          }

          if (sh.attached) {
            sh.x = target.x + Math.cos(sh.orbitAngle) * Math.min(20, target.radius * 0.38);
            sh.y = target.y + Math.sin(sh.orbitAngle) * Math.min(20, target.radius * 0.38);
            sh.tickTimer -= dt;
            if (sh.tickTimer <= 0) {
              sh.tickTimer = 0.25; // 4.375 * 4 = 17.5 dmg/sec per shuriken
              this.damageTarget(target.key, 4.375, 0, 0, '#fbbf24');
            }
            const isPassiveDummy =
              this.isSandboxMode && (this.sandboxEnemyKind === 'dummy' || this.sandboxEnemyKind === 'hero_dummy');
            const targetFrozen =
              this.sandboxTimeStopped ||
              this.pClockTimeStopTimer > 0 ||
              (target.key === 'ally' ? this.allyClockFreezeTimer > 0 : this.eClockFreezeTimer > 0);
            const targetCharmed = target.key === 'ally' ? this.allyCharmedTimer > 0 : this.eCharmedTimer > 0;
            if (!isPassiveDummy && !targetFrozen && !targetCharmed) {
              sh.swatTimer -= dt;
              if (sh.swatTimer <= 0) {
                sh.swatTimer = 1.25;
                sh.hp -= 12;
                this.spawnBurst(sh.x, sh.y, '#f87171', 5);
              }
            }
          } else {
            const desired = Math.atan2(target.y - sh.y, target.x - sh.x);
            const spd = 680;
            sh.vx = Math.cos(desired) * spd;
            sh.vy = Math.sin(desired) * spd;
            sh.x += sh.vx * dt;
            sh.y += sh.vy * dt;
          }
        } else {
          sh.x += sh.vx * dt;
          sh.y += sh.vy * dt;
          sh.vx *= Math.pow(0.25, dt);
          sh.vy *= Math.pow(0.25, dt);
        }

        sh.x = Math.max(24, Math.min(ARENA_W - 24, sh.x));
        sh.y = Math.max(24, Math.min(ARENA_H - 24, sh.y));

        if (sh.hp <= 0) {
          this.spawnBurst(sh.x, sh.y, '#facc15', 10);
          this.spawnFloatingText(sh.x, sh.y - 20, '✴️ СЮРИКЕН СЛОМАН!', '#f87171');
          this.clockShurikens.splice(i, 1);
        }
      }
    }

    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const s = this.shockwaves[i];
      s.life -= dt;
      const prog = 1 - s.life / s.maxLife;
      s.radius = s.maxRadius * prog;
      if (s.life <= 0) this.shockwaves.splice(i, 1);
    }

    for (let i = this.slashes.length - 1; i >= 0; i--) {
      this.slashes[i].life -= dt;
      if (this.slashes[i].life <= 0) this.slashes.splice(i, 1);
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      if (pt.life <= 0) this.particles.splice(i, 1);
    }

    for (let i = this.texts.length - 1; i >= 0; i--) {
      const ft = this.texts[i];
      ft.y += ft.vy * dt;
      ft.life -= dt;
      if (ft.life <= 0) this.texts.splice(i, 1);
    }

    for (let i = this.afterimages.length - 1; i >= 0; i--) {
      const a = this.afterimages[i];
      a.life -= dt;
      if (a.life <= 0) this.afterimages.splice(i, 1);
    }
  }

  private getViewportTransform() {
    const w = this.canvas.width;
    const h = this.canvas.height;
    // Zoomed-in camera scale so heroes & bosses look huge and crisp on both desktop and mobile
    const targetMinDim = Math.min(w, h) < 520 ? 460 : 540;
    const scale = Math.min(w, h) / targetMinDim;

    const viewW = w / scale;
    const viewH = h / scale;

    let clampedCamX = this.camX;
    let clampedCamY = this.camY;

    if (viewW >= ARENA_W) {
      clampedCamX = ARENA_W / 2;
    } else {
      clampedCamX = Math.max(viewW / 2, Math.min(ARENA_W - viewW / 2, this.camX));
    }

    if (viewH >= ARENA_H) {
      clampedCamY = ARENA_H / 2;
    } else {
      clampedCamY = Math.max(viewH / 2, Math.min(ARENA_H - viewH / 2, this.camY));
    }

    const offsetX = w / 2 - clampedCamX * scale;
    const offsetY = h / 2 - clampedCamY * scale;

    return { scale, offsetX, offsetY, viewW, viewH, camX: clampedCamX, camY: clampedCamY };
  }

  private render() {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;

    const isVoidBg = this.eDoomVoidMap || (this.charId === 'jeffrey' && this.pJeffreyVoidTimer > 0);
    ctx.fillStyle = isVoidBg ? '#000000' : '#020617';
    ctx.fillRect(0, 0, w, h);

    const { scale, offsetX, offsetY, viewW, viewH, camX, camY } = this.getViewportTransform();
    const shakeX = (Math.random() - 0.5) * this.screenShake * 1.5;
    const shakeY = (Math.random() - 0.5) * this.screenShake * 1.5;

    ctx.save();
    ctx.translate(offsetX + shakeX * scale, offsetY + shakeY * scale);
    ctx.scale(scale, scale);

    this.drawArenaFloor(ctx);

    // Semi-Titan Drill Man ground fissures across the entire arena
    for (const f of this.drillFissures) {
      const alpha = Math.min(1, f.life / 1.2);
      const pulse = 0.65 + 0.35 * Math.sin(this.time * 9 + f.x1 * 0.02);
      ctx.save();
      ctx.lineCap = 'round';
      ctx.globalAlpha = alpha * 0.85;
      ctx.strokeStyle = 'rgba(28, 14, 8, 0.92)';
      ctx.lineWidth = 52;
      ctx.beginPath();
      ctx.moveTo(f.x1, f.y1);
      ctx.lineTo(f.x2, f.y2);
      ctx.stroke();

      ctx.globalAlpha = alpha * (0.45 + 0.25 * pulse);
      ctx.strokeStyle = '#ea580c';
      ctx.lineWidth = 30;
      ctx.beginPath();
      ctx.moveTo(f.x1, f.y1);
      ctx.lineTo(f.x2, f.y2);
      ctx.stroke();

      ctx.globalAlpha = alpha * 0.92;
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 6;
      ctx.setLineDash([28, 12, 10, 14]);
      ctx.beginPath();
      ctx.moveTo(f.x1, f.y1);
      ctx.lineTo(f.x2, f.y2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    if (this.isInfiniteMode || this.isSandboxInfiniteActive()) {
      // Polished 2.5D Buildings & Trees
      for (const b of this.infiniteBuildings) {
        if (!b.alive) continue;
        ctx.save();
        ctx.translate(b.x, b.y);
        if (b.kind === 'tree') {
          ctx.fillStyle = 'rgba(0,0,0,0.28)';
          ctx.beginPath();
          ctx.ellipse(3, 16, b.width * 0.48, 10, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#78350f';
          ctx.fillRect(-5, -2, 10, 20);
          const leafCol = b.hitFlash > 0 ? '#ffffff' : '#16a34a';
          const leafDark = b.hitFlash > 0 ? '#fef08a' : '#15803d';
          ctx.fillStyle = leafDark;
          ctx.beginPath();
          ctx.arc(-8, -8, b.width * 0.36, 0, Math.PI * 2);
          ctx.arc(8, -8, b.width * 0.36, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = leafCol;
          ctx.beginPath();
          ctx.arc(0, -14, b.width * 0.44, 0, Math.PI * 2);
          ctx.fill();
          if (b.hp < b.maxHp) {
            const bw = b.width;
            const pct = Math.max(0, b.hp / b.maxHp);
            ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
            ctx.fillRect(-bw / 2, -b.height / 2 - 20, bw, 4);
            ctx.fillStyle = '#4ade80';
            ctx.fillRect(-bw / 2, -b.height / 2 - 20, bw * pct, 4);
          }
        } else {
          const hw = b.width * 0.5;
          const hh = b.height * 0.5;
          const dmgRatio = 1 - b.hp / b.maxHp;

          // Ground shadow
          ctx.fillStyle = 'rgba(2, 6, 23, 0.42)';
          ctx.fillRect(-hw + 8, -hh + 10, b.width, b.height);

          // Main facade
          const bodyCol =
            b.hitFlash > 0
              ? '#e2e8f0'
              : b.kind === 'b_giant'
                ? '#334155'
                : b.kind === 'b20'
                  ? '#1e293b'
                  : b.kind === 'b15'
                    ? '#273549'
                    : '#172033';
          ctx.fillStyle = bodyCol;
          ctx.strokeStyle = '#64748b';
          ctx.lineWidth = 2.5;
          ctx.fillRect(-hw, -hh, b.width, b.height);
          ctx.strokeRect(-hw, -hh, b.width, b.height);

          // Rooftop rim & AC units
          ctx.fillStyle = b.hitFlash > 0 ? '#ffffff' : '#475569';
          ctx.fillRect(-hw + 3, -hh + 3, b.width - 6, 14);
          ctx.fillStyle = '#94a3b8';
          ctx.fillRect(-hw + 10, -hh + 6, 14, 8);
          ctx.fillRect(hw - 26, -hh + 6, 16, 8);

          // Windows grid (darkened if damaged)
          const rows = b.kind === 'b_giant' ? 6 : b.kind === 'b20' ? 7 : b.kind === 'b15' ? 5 : 4;
          const cols = b.kind === 'b_giant' ? 6 : b.kind === 'b20' ? 4 : 3;
          const usableH = b.height - 26;
          const padX = b.width / (cols + 1);
          const padY = usableH / (rows + 0.6);
          for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
              const wx = -hw + (c + 1) * padX - 5;
              const wy = -hh + 22 + r * padY;
              const lit = ((r * 7 + c * 13) % 5) !== 0 && dmgRatio < 0.72;
              ctx.fillStyle = b.hitFlash > 0 ? '#fef08a' : lit ? '#fde047' : '#0f172a';
              ctx.fillRect(wx, wy, 10, 12);
            }
          }

          // Damage cracks when below 75% HP
          if (dmgRatio > 0.25) {
            ctx.strokeStyle = dmgRatio > 0.65 ? '#ef4444' : '#020617';
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(-hw * 0.5, -hh + 18);
            ctx.lineTo(-hw * 0.1, -hh + 44);
            ctx.lineTo(-hw * 0.3, -hh + 72);
            if (dmgRatio > 0.55) {
              ctx.moveTo(hw * 0.45, hh - 16);
              ctx.lineTo(hw * 0.12, hh - 46);
              ctx.lineTo(hw * 0.28, hh - 74);
            }
            ctx.stroke();
          }

          if (b.hp < b.maxHp) {
            const bw = b.width * 0.92;
            const bh = 6;
            const pct = Math.max(0, b.hp / b.maxHp);
            ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
            ctx.fillRect(-bw / 2 - 1, -hh - 14, bw + 2, bh + 2);
            ctx.fillStyle = pct > 0.4 ? '#f59e0b' : '#ef4444';
            ctx.fillRect(-bw / 2, -hh - 13, bw * pct, bh);
          }
        }
        ctx.restore();
      }

      // Render articulated Infinite Enemies with full sprites, telegraphs & HP bars
      for (const en of this.infiniteEnemies) {
        if (en.hp <= 0) continue;
        // Ram telegraph
        if (en.ramWindup > 0) {
          ctx.save();
          ctx.strokeStyle = en.accentHex;
          ctx.globalAlpha = 0.65;
          ctx.lineWidth = 4;
          ctx.setLineDash([12, 8]);
          ctx.beginPath();
          ctx.moveTo(en.x, en.y);
          ctx.lineTo(en.x + Math.cos(en.angle) * 320, en.y + Math.sin(en.angle) * 320);
          ctx.stroke();
          ctx.restore();
        }
        // Scream sonic rings
        if (en.screamTimer > 0) {
          ctx.save();
          ctx.strokeStyle = '#eab308';
          ctx.globalAlpha = 0.45;
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(en.x, en.y, en.radius + ((this.time * 420) % 280), 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        drawInfiniteEnemySprite(
          ctx,
          {
            type: en.type,
            x: en.x,
            y: en.y,
            radius: en.radius,
            angle: en.angle,
            walkPhase: en.walkPhase,
            isMoving: en.isMoving,
            hitFlash: en.hitFlash,
            attackSwing: en.attackSwing,
            castAnim: en.castAnim,
            phase: en.phase,
            isCharging: en.ramTimer > 0,
            ramWindup: en.ramWindup,
            laserActive: en.laserTimer > 0,
            laserWindup: en.laserWindup,
            screamProgress: en.screamTimer > 0 ? Math.max(0.2, 1 - en.screamTimer / 2.0) : 0,
          },
          this.time
        );

        // Clean overhead nameplate + HP bar
        ctx.save();
        ctx.translate(en.x, en.y);
        const bw = Math.max(54, en.radius * 1.9);
        const bh = 6;
        const pct = Math.max(0, Math.min(1, en.hp / Math.max(1, en.maxHp)));
        const barY = -en.radius - 26;
        ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
        ctx.fillRect(-bw / 2 - 1.5, barY - 1.5, bw + 3, bh + 3);
        ctx.fillStyle = en.accentHex;
        ctx.fillRect(-bw / 2, barY, bw * pct, bh);
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#f8fafc';
        const label =
          en.type === 'triple_skibidi'
            ? `${en.name} [Ф${en.phase}] (${Math.ceil(en.hp)})`
            : `${en.name} (${Math.ceil(en.hp)})`;
        ctx.fillText(label, 0, barY - 6);
        ctx.restore();
      }
    }

    // Acid pools
    for (const pool of this.acidPools) {
      const alpha = Math.min(1, pool.life / 1.0) * (pool.fromPlayer ? 0.5 : 0.45);
      ctx.fillStyle = pool.fromPlayer
        ? `rgba(101, 163, 13, ${alpha})`
        : `rgba(132, 204, 22, ${alpha})`;
      ctx.strokeStyle = pool.fromPlayer
        ? `rgba(163, 230, 53, ${alpha * 1.55})`
        : `rgba(190, 242, 100, ${alpha * 1.4})`;
      ctx.lineWidth = pool.fromPlayer ? 3 : 2.5;
      ctx.beginPath();
      ctx.arc(pool.x, pool.y, pool.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Subtle animated inner acid ripples/bubbles
      const bPhase = (this.time * 2.4 + pool.x * 0.03) % 1;
      ctx.fillStyle = `rgba(217, 249, 157, ${alpha * (1 - bPhase) * 0.9})`;
      ctx.beginPath();
      ctx.arc(
        pool.x + Math.cos(pool.y + this.time) * pool.radius * 0.35,
        pool.y + Math.sin(pool.x + this.time * 1.2) * pool.radius * 0.35,
        3 + bPhase * 5,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }

    // TV Man floor slam cracks
    if (this.pTvmanSlamCrackTimer > 0) {
      const alpha = Math.min(1, this.pTvmanSlamCrackTimer / 0.45);
      ctx.save();
      ctx.translate(this.pTvmanSlamCrackX, this.pTvmanSlamCrackY);
      ctx.globalAlpha = alpha * 0.8;
      ctx.strokeStyle = '#a855f7';
      ctx.lineWidth = 3.5;
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + 0.2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(ang) * 75, Math.sin(ang) * 48);
        ctx.lineTo(Math.cos(ang + 0.14) * 145, Math.sin(ang + 0.14) * 95);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(168, 85, 247, 0.22)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 120, 74, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Injured Titan Camera Man YOU'RE MY slam crater cracks
    if (this.pInjuredTitanYouAreMineCrackTimer > 0) {
      const alpha = Math.min(1, this.pInjuredTitanYouAreMineCrackTimer / 0.85);
      ctx.save();
      ctx.translate(this.pInjuredTitanYouAreMineCrackX, this.pInjuredTitanYouAreMineCrackY);
      ctx.globalAlpha = alpha * 0.72;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 118, 72, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3.2;
      for (let i = 0; i < 9; i++) {
        const ang = (i / 9) * Math.PI * 2 + 0.15;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(ang) * 62, Math.sin(ang) * 40);
        ctx.lineTo(Math.cos(ang + 0.16) * 130, Math.sin(ang + 0.16) * 82);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 92, 54, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Watch Man Of Doom floor slam crater
    if (this.eDoomSlamCraterTimer > 0) {
      const alpha = Math.min(1, this.eDoomSlamCraterTimer / 0.9);
      ctx.save();
      ctx.translate(this.eDoomSlamCraterX, this.eDoomSlamCraterY);
      ctx.globalAlpha = alpha * 0.72;
      ctx.fillStyle = 'rgba(20, 10, 4, 0.58)';
      ctx.beginPath();
      ctx.arc(0, 0, this.eDoomSlamRadius * 0.56, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 4;
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2 + 0.14;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(ang) * (this.eDoomSlamRadius * 0.42), Math.sin(ang) * (this.eDoomSlamRadius * 0.42));
        ctx.lineTo(Math.cos(ang + 0.12) * (this.eDoomSlamRadius * 0.85), Math.sin(ang + 0.12) * (this.eDoomSlamRadius * 0.85));
        ctx.stroke();
      }
      ctx.restore();
    }

    // Watch Man Of Doom HUGE 2.0-second Sword Slam explosion hitbox telegraph
    if (this.isWatchmanActiveBoss() && this.eDoomPhase === 'combat' && this.eDoomSlamTimer > 0) {
      const prog = Math.max(0, Math.min(1, 1 - this.eDoomSlamTimer / 2.0));
      const r = this.eDoomSlamRadius;
      const pulse = 0.5 + 0.5 * Math.sin(this.time * (12 + prog * 18));
      ctx.save();
      ctx.translate(this.eDoomSlamX, this.eDoomSlamY);

      const grad = ctx.createRadialGradient(0, 0, r * 0.08, 0, 0, r);
      grad.addColorStop(0, `rgba(251, 146, 60, ${0.18 + prog * 0.28})`);
      grad.addColorStop(0.72, `rgba(239, 68, 68, ${0.12 + prog * 0.22})`);
      grad.addColorStop(1, `rgba(249, 115, 22, ${0.28 + pulse * 0.24})`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();

      // Filling inner charge circle reaching outer edge right when 2.0s completes
      ctx.fillStyle = `rgba(255, 122, 0, ${0.16 + prog * 0.24})`;
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(12, r * prog), 0, Math.PI * 2);
      ctx.fill();

      // Outer dashed danger border
      ctx.strokeStyle = prog > 0.78 ? '#fef08a' : '#f97316';
      ctx.lineWidth = 5 + pulse * 3.5;
      ctx.setLineDash([24, 14]);
      ctx.lineDashOffset = -this.time * 90;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Inner progress ring
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3.5;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(12, r * prog), 0, Math.PI * 2);
      ctx.stroke();

      // Center timer readout
      ctx.globalAlpha = 0.96;
      ctx.font = '900 24px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 5;
      const lbl = `${this.eDoomSlamTimer.toFixed(1)}с`;
      ctx.strokeText(lbl, 0, 0);
      ctx.fillStyle = prog > 0.78 ? '#fef08a' : '#fb923c';
      ctx.fillText(lbl, 0, 0);

      ctx.restore();
    }

    // TV Man hypno screen aura field (red / orange / white)
    if (this.charId === 'tvman' && this.pTvmanScreenTimer > 0) {
      const mode = this.pTvmanActiveScreenMode;
      const modeCol = mode === 'red' ? '#ef4444' : mode === 'orange' ? '#f97316' : '#ffffff';
      const pulse = 0.5 + 0.5 * Math.sin(this.time * 16);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = modeCol;
      ctx.globalAlpha = 0.08 + pulse * 0.05;
      ctx.beginPath();
      ctx.arc(this.px, this.py, 520, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = modeCol;
      ctx.globalAlpha = 0.45 + pulse * 0.25;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(this.px, this.py, 520, 0, Math.PI * 2);
      ctx.stroke();
      for (let ring = 1; ring <= 3; ring++) {
        const rr = ((this.time * 360 + ring * 170) % 520);
        ctx.globalAlpha = (1 - rr / 520) * 0.42;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(this.px, this.py, rr, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Telegraphs
    for (const t of this.telegraphs) {
      const ratio = 1 - t.life / t.maxLife;
      const pts = t.getEndpoints ? t.getEndpoints() : { x1: t.x1, y1: t.y1, x2: t.x2, y2: t.y2 };
      ctx.save();
      ctx.strokeStyle = t.color;
      ctx.globalAlpha = 0.25 + ratio * 0.65;
      ctx.lineWidth = 2.5 + ratio * 2.5;
      ctx.setLineDash([14, 9]);
      ctx.beginPath();
      ctx.moveTo(pts.x1, pts.y1);
      ctx.lineTo(pts.x2, pts.y2);
      ctx.stroke();
      ctx.restore();
    }

    // Shockwaves
    for (const s of this.shockwaves) {
      const alpha = Math.max(0, s.life / s.maxLife);
      ctx.save();
      ctx.strokeStyle = s.color;
      ctx.globalAlpha = alpha * 0.85;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Dash afterimages
    for (const img of this.afterimages) {
      const alpha = Math.max(0, img.life / img.maxLife) * 0.36;
      if (img.kind === 'hero') {
        if (
          !(this.charId === 'gt5' && this.pGt5InvisibleTimer > 0) &&
          !(this.charId === 'drillman' && this.pDrillBurrowTimer > 0)
        ) {
          drawHeroSprite(ctx, this.charId, img.x, img.y, this.pRadius, {
            angle: img.angle,
            time: this.time,
            isDashing: true,
            scaleMultiplier: this.pScaleMultiplier,
            rtxActive: this.pRtxTimer > 0,
            titanBattleMode: this.charId === 'titan' && this.pTitanBattleMode,
            titanRushActive: this.charId === 'titan' && this.pTitanRushTimer > 0,
            execScytheThrown: this.charId === 'executioner' && this.pExecScytheFlightState !== 'held',
            execScytheBroken: this.charId === 'executioner' && this.pExecScytheBroken,
            execAstroSpeedActive: this.charId === 'executioner' && this.pExecAstroSpeedTimer > 0,
            execEnergyBlockActive: this.charId === 'executioner' && this.pExecEnergyBlockActive,
            tvmanSwordLost: this.charId === 'tvman' && this.pTvmanSwordLost,
            tvmanScreenMode: this.charId === 'tvman' ? this.pTvmanScreenMode : 'red',
            tvmanSpinActive: this.charId === 'tvman' && this.pTvmanSpinTimer > 0,
            gt5BattleMode: this.charId === 'gt5' && this.pGt5BattleMode,
            gt5ShieldRushActive: this.charId === 'gt5' && this.pGt5ShieldRushTimer > 0,
            alphaOverride: alpha,
          });
        }
      } else if (img.kind === 'videotaper') {
        drawHeroSprite(ctx, 'videotaper', img.x, img.y, 38, {
          angle: img.angle,
          time: this.time,
          isDashing: true,
          alphaOverride: alpha,
        });
      } else if (img.kind === 'ally') {
        const allyKind = img.allyEnemyId ?? 'detainer';
        drawEnemySprite(ctx, allyKind, img.x, img.y, this.allyRadius, {
          angle: img.angle,
          time: this.time,
          isDashing: true,
          duchessPhase2: false,
          duchessRingSpin: allyKind === 'astroduchess' ? this.allyDuchessRingSpin : 0,
          alphaOverride: alpha,
        });
      } else if (this.isPvpMode) {
        drawHeroSprite(ctx, this.pvpOpponentCharId, img.x, img.y, this.eRadius, {
          angle: img.angle,
          time: this.time,
          isDashing: true,
          alphaOverride: alpha,
        });
      } else {
        drawEnemySprite(ctx, this.enemyId, img.x, img.y, this.eRadius, {
          angle: img.angle,
          time: this.time,
          isDashing: true,
          oldGt4Model: this.oldGt4Model,
          astroBroken: img.astroBroken,
          astroRedCombo: img.astroRedCombo,
          infectedGt3Phase: img.infectedGt3Phase,
          duchessPhase2: img.duchessPhase2,
          alphaOverride: alpha,
        });
      }
    }

    // Enemy Boss(es) or PvP Opponent Hero
    const enemyOpts = this.getEnemySpriteOpts();
    if (this.isPvpMode) {
      if (this.eHp > 0) {
        const oppHeroOpts = this.getOpponentHeroSpriteOpts();
        drawHeroSprite(
          ctx,
          this.pvpOpponentCharId,
          this.ex,
          this.ey,
          this.pvpOpponentCharId === 'upgrade_scientist' || this.pvpOpponentCharId === 'gt5'
            ? this.eRadius
            : this.eRadius * this.oppScaleMultiplier,
          oppHeroOpts
        );
        if (
          !(this.pvpOpponentCharId === 'gt5' && this.oppGt5Invisible) &&
          !(this.pvpOpponentCharId === 'drillman' && this.oppDrillBurrowed)
        ) {
          // Overhead PvP Nameplate & HP bar
          const bw = 128;
          const bh = 8;
          const pct = Math.max(0, Math.min(1, this.eHp / Math.max(1, this.eMaxHp)));
          const barY = this.ey - this.eRadius * this.oppScaleMultiplier - 26;
          ctx.save();
          ctx.fillStyle = 'rgba(2, 6, 23, 0.84)';
          ctx.fillRect(this.ex - bw / 2 - 2, barY - 2, bw + 4, bh + 4);
          ctx.fillStyle = CHARACTERS[this.pvpOpponentCharId].accentHex;
          ctx.fillRect(this.ex - bw / 2, barY, bw * pct, bh);
          ctx.font = 'bold 12px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#fef2f2';
          ctx.fillText(`${this.pvpOpponentName} (${Math.ceil(this.eHp)})`, this.ex, barY - 7);
          ctx.restore();
        }
      }
    } else if (this.isSandboxMode && this.sandboxEnemyKind === 'none') {
      // Empty sandbox arena — wait for /spawn or /dummy command
    } else if (this.isSandboxMode && (this.sandboxEnemyKind === 'dummy' || this.sandboxEnemyKind === 'hero_dummy')) {
      if (this.eHp > 0) {
        const isFrozen = this.sandboxTimeStopped || this.pClockTimeStopTimer > 0 || this.eClockFreezeTimer > 0;
        if (this.sandboxEnemyKind === 'dummy') {
          drawSandboxDummySprite(ctx, this.ex, this.ey, this.eRadius, {
            hitFlash: this.eHitFlash,
            time: this.time,
            frozen: isFrozen,
          });
        } else {
          drawHeroSprite(ctx, this.sandboxDummyCharId, this.ex, this.ey, this.eRadius, {
            angle: Math.PI,
            hitFlash: this.eHitFlash,
            time: this.time,
            isMoving: false,
            articulatedKnees: this.articulatedKnees,
          });
          if (isFrozen) {
            ctx.save();
            ctx.strokeStyle = '#fde047';
            ctx.lineWidth = 3;
            ctx.globalAlpha = 0.65 + Math.sin(this.time * 8) * 0.15;
            ctx.setLineDash([8, 6]);
            ctx.beginPath();
            ctx.arc(this.ex, this.ey, this.eRadius + 14, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
        }
        // Overhead Dummy nameplate & HP bar
        const bw = 124;
        const bh = 7;
        const pct = Math.max(0, Math.min(1, this.eHp / Math.max(1, this.eMaxHp)));
        const barY = this.ey - this.eRadius - 26;
        const dummyLabel =
          this.sandboxEnemyKind === 'dummy'
            ? `DUMMY (${Math.ceil(this.eHp)}/${this.eMaxHp})`
            : `DUMMY: ${CHARACTERS[this.sandboxDummyCharId].name} (${Math.ceil(this.eHp)})`;
        const barCol =
          this.sandboxEnemyKind === 'dummy'
            ? '#cbd5e1'
            : CHARACTERS[this.sandboxDummyCharId].accentHex;
        ctx.save();
        ctx.fillStyle = 'rgba(2, 6, 23, 0.84)';
        ctx.fillRect(this.ex - bw / 2 - 2, barY - 2, bw + 4, bh + 4);
        ctx.fillStyle = barCol;
        ctx.fillRect(this.ex - bw / 2, barY, bw * pct, bh);
        ctx.font = 'bold 11px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#f8fafc';
        ctx.fillText(dummyLabel, this.ex, barY - 6);
        ctx.restore();
      }
    } else if (
      !this.isInfiniteMode &&
      !this.isSandboxInfiniteActive() &&
      (this.eHp > 0 ||
        (this.enemyId === 'astroufo' && this.eAstroPhase === 'cutscene') ||
        (this.enemyId === 'infected_speakerman' && this.eInfectedPhase === 'cutscene') ||
        (this.enemyId === 'astroduchess' && this.eDuchessPhase === 'cutscene'))
    ) {
      // Watch Man Of Doom dark smoke cloud behind/around him during intro emergence
      if (this.isWatchmanActiveBoss() && this.eDoomPhase === 'intro' && this.eDoomIntroSmoke > 0.02) {
        const sa = this.eDoomIntroSmoke;
        ctx.save();
        for (let i = 0; i < 7; i++) {
          const ang = (i / 7) * Math.PI * 2 + this.time * 0.6;
          const distS = (1 - sa) * 45 + (i % 2) * 26;
          ctx.globalAlpha = sa * 0.68;
          ctx.fillStyle = i % 3 === 0 ? '#0f172a' : '#05070d';
          ctx.beginPath();
          ctx.arc(
            this.ex + Math.cos(ang) * distS,
            this.ey + Math.sin(ang) * distS,
            this.eRadius * (0.95 + (i % 3) * 0.25),
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
        ctx.restore();
      }
      drawEnemySprite(ctx, this.enemyId, this.ex, this.ey, this.eRadius, enemyOpts);
      // Dark veil fading off Doom during the first second of intro
      if (this.isWatchmanActiveBoss() && this.eDoomPhase === 'intro' && this.eDoomIntroSmoke > 0.15) {
        ctx.save();
        ctx.globalAlpha = Math.min(0.88, (this.eDoomIntroSmoke - 0.15) * 1.15);
        const sg = ctx.createRadialGradient(this.ex, this.ey, 12, this.ex, this.ey, this.eRadius * 1.9);
        sg.addColorStop(0, 'rgba(5, 7, 13, 0.96)');
        sg.addColorStop(0.65, 'rgba(12, 16, 26, 0.78)');
        sg.addColorStop(1, 'rgba(12, 16, 26, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(this.ex, this.ey, this.eRadius * 1.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      if (this.eCharmedTimer > 0) {
        ctx.save();
        ctx.strokeStyle = '#4ade80';
        ctx.lineWidth = 4;
        ctx.globalAlpha = 0.72 + Math.sin(this.time * 10) * 0.2;
        ctx.setLineDash([10, 7]);
        ctx.beginPath();
        ctx.arc(this.ex, this.ey, this.eRadius + 16, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Watch Man Of Doom intro side-blaster orb
    if (this.isWatchmanActiveBoss() && this.eDoomIntroOrb.active) {
      const orb = this.eDoomIntroOrb;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(249, 115, 22, 0.35)';
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, 44, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Watch Man Of Doom 4 floating screens (finale_speech, red_lock, cyan_stun, red_doom)
    if (
      this.isWatchmanActiveBoss() &&
      this.eDoomScreens.length > 0 &&
      (this.eDoomPhase === 'finale_speech' ||
        this.eDoomPhase === 'red_lock' ||
        this.eDoomPhase === 'cyan_stun' ||
        this.eDoomPhase === 'red_doom')
    ) {
      const redActive = this.eDoomPhase === 'red_lock' || this.eDoomPhase === 'red_doom';
      const appearScale =
        this.eDoomPhase === 'finale_speech'
          ? Math.max(0.01, Math.min(1, (this.eDoomPhaseTimer - 0.85) / 0.55))
          : 1;
      // Red screen light cones beaming toward the player
      if (redActive) {
        const pulse = 0.5 + 0.5 * Math.sin(this.time * 22);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (const sc of this.eDoomScreens) {
          if (!sc.alive) continue;
          const ang = Math.atan2(this.py - sc.y, this.px - sc.x);
          const distP = Math.max(180, Math.hypot(this.px - sc.x, this.py - sc.y) + 180);
          const spread = 0.24;
          const g = ctx.createLinearGradient(sc.x, sc.y, this.px, this.py);
          g.addColorStop(0, `rgba(239, 68, 68, ${0.44 + pulse * 0.2})`);
          g.addColorStop(1, `rgba(220, 38, 38, ${0.08 + pulse * 0.08})`);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(sc.x, sc.y);
          ctx.lineTo(sc.x + Math.cos(ang - spread) * distP, sc.y + Math.sin(ang - spread) * distP);
          ctx.lineTo(sc.x + Math.cos(ang + spread) * distP, sc.y + Math.sin(ang + spread) * distP);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }
      if (appearScale > 0.02) {
        for (const sc of this.eDoomScreens) {
          if (!sc.alive) continue;
          drawDoomFloatingScreen(ctx, sc.x, sc.y, sc.radius, {
            activeRed: redActive,
            hp: sc.hp,
            maxHp: sc.maxHp,
            hitFlash: sc.hitFlash,
            time: this.time,
            vulnerable: this.eDoomPhase === 'cyan_stun',
            appearScale,
          });
        }
      }
    }

    // Watch Man Of Doom off-screen CYAN BEAM pinning his chest core during 15s stun
    if (this.isWatchmanActiveBoss() && this.eDoomPhase === 'cyan_stun') {
      const corePt = getWatchmanEmitterWorldPositions(this.ex, this.ey, this.eRadius, enemyOpts).core;
      const pulse = 28 + Math.sin(this.time * 34) * 5;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.28;
      ctx.strokeStyle = '#0ea5e9';
      ctx.lineWidth = pulse * 2.5;
      ctx.beginPath();
      ctx.moveTo(this.eDoomCyanOriginX, this.eDoomCyanOriginY);
      ctx.lineTo(corePt.x, corePt.y);
      ctx.stroke();

      ctx.globalAlpha = 0.88;
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = pulse;
      ctx.beginPath();
      ctx.moveTo(this.eDoomCyanOriginX, this.eDoomCyanOriginY);
      ctx.lineTo(corePt.x, corePt.y);
      ctx.stroke();

      ctx.globalAlpha = 1;
      ctx.strokeStyle = '#f0f9ff';
      ctx.lineWidth = pulse * 0.42;
      ctx.beginPath();
      ctx.moveTo(this.eDoomCyanOriginX, this.eDoomCyanOriginY);
      ctx.lineTo(corePt.x, corePt.y);
      ctx.stroke();

      // Core impact flare
      ctx.globalAlpha = 0.78;
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(corePt.x, corePt.y, pulse * 1.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(corePt.x, corePt.y, pulse * 0.65, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Watch Man Of Doom thrown glowing orange greatsword
    if (this.isWatchmanActiveBoss() && this.eDoomSwordState !== 'held') {
      drawWatchmanSwordProjectile(
        ctx,
        this.eDoomSwordX,
        this.eDoomSwordY,
        this.eRadius * 2.45,
        this.eDoomSwordAngle,
        Math.max(0.75, this.eDoomSwordGlow),
        this.time
      );
    }

    // Watch Man Of Doom OUTRO: Astro UFO & Astro Detainer fly in and Detainer blasts player with lasers
    if (this.isWatchmanActiveBoss() && this.eDoomPhase === 'outro_flyin') {
      const ufoOpts: SpriteRenderOptions = {
        angle: this.eDoomOutroUfoAngle,
        time: this.time,
        walkPhase: this.time * 12,
        isMoving: true,
        isDashing: this.eDoomPhaseTimer < 1.1,
      };
      const detOpts: SpriteRenderOptions = {
        angle: this.eDoomOutroDetAngle,
        time: this.time,
        walkPhase: this.time * 14,
        isMoving: !this.eDoomOutroLaserActive,
        isDashing: this.eDoomPhaseTimer < 1.1,
        detainerLaserActive: this.eDoomOutroLaserActive,
        castAnim: this.eDoomOutroLaserActive ? 0.9 : 0,
      };
      drawEnemySprite(ctx, 'astroufo', this.eDoomOutroUfoX, this.eDoomOutroUfoY, ENEMIES.astroufo.radius, ufoOpts);
      drawEnemySprite(ctx, 'detainer', this.eDoomOutroDetX, this.eDoomOutroDetY, ENEMIES.detainer.radius, detOpts);

      if (this.eDoomOutroLaserActive) {
        const claws = getDetainerClawWorldPositions(
          this.eDoomOutroDetX,
          this.eDoomOutroDetY,
          ENEMIES.detainer.radius,
          detOpts
        );
        const pulse = 16 + Math.sin(this.time * 42) * 4;
        ctx.save();
        ctx.lineCap = 'round';
        ctx.globalCompositeOperation = 'lighter';
        for (const cIdx of [0, 1, 2] as const) {
          const c = claws[cIdx];
          if (!c) continue;
          ctx.globalAlpha = 0.3;
          ctx.strokeStyle = '#f97316';
          ctx.lineWidth = pulse * 2.3;
          ctx.beginPath();
          ctx.moveTo(c.x, c.y);
          ctx.lineTo(this.px, this.py);
          ctx.stroke();
          ctx.globalAlpha = 0.9;
          ctx.strokeStyle = '#facc15';
          ctx.lineWidth = pulse;
          ctx.beginPath();
          ctx.moveTo(c.x, c.y);
          ctx.lineTo(this.px, this.py);
          ctx.stroke();
          ctx.globalAlpha = 1;
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = pulse * 0.4;
          ctx.beginPath();
          ctx.moveTo(c.x, c.y);
          ctx.lineTo(this.px, this.py);
          ctx.stroke();
        }
        ctx.globalAlpha = 0.85;
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(this.px, this.py, pulse * 1.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(this.px, this.py, pulse * 0.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Embedded knife from Upgrade Titan Speaker Man stuck in main enemy
    if (this.charId === 'speakerman' && this.pSpeakerKnifeTimer > 0 && this.pSpeakerKnifeTargetKey === 'main' && this.eHp > 0) {
      drawSpeakerKnifeEmbedded(ctx, this.ex, this.ey, this.eRadius, this.time);
    }
    // Embedded eye-knife & thrown knives from Injured Overloaded Upgrade Titan Speaker Man (main enemy)
    if (this.charId === 'injured_speakerman' && this.eHp > 0) {
      for (const k of this.pInjuredSpeakerThrownKnives) {
        if (k.targetKey === 'main') {
          drawSpeakerKnifeEmbedded(ctx, this.ex, this.ey, this.eRadius, this.time, {
            offsetX: k.offsetX,
            offsetY: k.offsetY,
            angle: k.angle,
          });
        }
      }
      if (this.pInjuredSpeakerEyeKnifeMain) {
        drawSpeakerKnifeEmbedded(ctx, this.ex, this.ey, this.eRadius, this.time, { isEye: true });
      }
    }

    // PvP Opponent Speaker Man infinite Core Laser beam visual
    if (this.isPvpMode && (this.pvpOpponentCharId === 'speakerman' || this.pvpOpponentCharId === 'injured_speakerman') && this.oppSpeakerCoreLaserActive && this.eHp > 0) {
      const oppCore = getHeroCoreWorldPos(this.pvpOpponentCharId, this.ex, this.ey, this.eRadius * this.oppScaleMultiplier, this.getOpponentHeroSpriteOpts());
      const endX = oppCore.x + Math.cos(this.eAngle) * 1350;
      const endY = oppCore.y + Math.sin(this.eAngle) * 1350;
      const pulse = 28 * (1 + Math.sin(this.time * 44) * 0.14);
      ctx.save();
      ctx.lineCap = 'round';
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.28;
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = pulse * 2.4;
      ctx.beginPath();
      ctx.moveTo(oppCore.x, oppCore.y);
      ctx.lineTo(endX, endY);
      ctx.stroke();
      ctx.globalAlpha = 0.88;
      ctx.lineWidth = pulse * 1.1;
      ctx.beginPath();
      ctx.moveTo(oppCore.x, oppCore.y);
      ctx.lineTo(endX, endY);
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = pulse * 0.4;
      ctx.beginPath();
      ctx.moveTo(oppCore.x, oppCore.y);
      ctx.lineTo(endX, endY);
      ctx.stroke();
      ctx.restore();
    }

    // Cutscene rescue tether beam when Astro Deteiner helps Broken Astro UFO stand up
    if (
      this.enemyId === 'astroufo' &&
      this.eAstroPhase === 'cutscene' &&
      this.allyActive &&
      this.eAstroCutsceneTimer >= 3.0 &&
      this.eAstroCutsceneTimer <= 4.7
    ) {
      const allyOpts = this.getAllySpriteOpts();
      const claws = getDetainerClawWorldPositions(this.allyEx, this.allyEy, this.allyRadius, allyOpts);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = '#fb923c';
      ctx.globalAlpha = 0.72;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(claws[1].x, claws[1].y);
      ctx.lineTo(this.ex, this.ey - 8);
      ctx.stroke();
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();
    }

    if (this.allyActive && (this.allyHp > 0 || this.eAstroPhase === 'cutscene')) {
      const allyOpts = this.getAllySpriteOpts();
      drawEnemySprite(ctx, this.allyEnemyId, this.allyEx, this.allyEy, this.allyRadius, allyOpts);
      if (this.charId === 'speakerman' && this.pSpeakerKnifeTimer > 0 && this.pSpeakerKnifeTargetKey === 'ally' && this.allyHp > 0) {
        drawSpeakerKnifeEmbedded(ctx, this.allyEx, this.allyEy, this.allyRadius, this.time);
      }
      if (this.charId === 'injured_speakerman' && this.allyHp > 0) {
        for (const k of this.pInjuredSpeakerThrownKnives) {
          if (k.targetKey === 'ally') {
            drawSpeakerKnifeEmbedded(ctx, this.allyEx, this.allyEy, this.allyRadius, this.time, {
              offsetX: k.offsetX,
              offsetY: k.offsetY,
              angle: k.angle,
            });
          }
        }
        if (this.pInjuredSpeakerEyeKnifeAlly) {
          drawSpeakerKnifeEmbedded(ctx, this.allyEx, this.allyEy, this.allyRadius, this.time, { isEye: true });
        }
      }

      if (this.allyEnemyId === 'astroduchess' && (this.allyDuchessLaserTimer > 0 || this.allyDuchessRingLaserBurstTimer > 0) && this.allyHp > 0) {
        const emitters = getAstroDuchessEmitterWorldPositions(this.allyEx, this.allyEy, this.allyRadius, allyOpts);
        const playerR = this.pRadius * this.pScaleMultiplier + 10;
        ctx.save();
        ctx.lineCap = 'round';
        ctx.globalCompositeOperation = 'lighter';
        const drawDuchessAllyBeam = (sx: number, sy: number, ang: number, len: number, width: number) => {
          const rawLx2 = sx + Math.cos(ang) * len;
          const rawLy2 = sy + Math.sin(ang) * len;
          const hitPt = this.segmentCircleHitPoint(sx, sy, rawLx2, rawLy2, this.px, this.py, playerR);
          const absorbPt = hitPt && this.isPlayerAbsorbingLasers() ? this.getLaserAbsorbPoint() : null;
          const endPtX = absorbPt ? absorbPt.x : hitPt ? hitPt.x : rawLx2;
          const endPtY = absorbPt ? absorbPt.y : hitPt ? hitPt.y : rawLy2;
          ctx.globalAlpha = 0.28;
          ctx.strokeStyle = '#dc2626';
          ctx.lineWidth = width * 2.3;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(endPtX, endPtY);
          ctx.stroke();
          ctx.globalAlpha = 0.92;
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = width;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(endPtX, endPtY);
          ctx.stroke();
          ctx.globalAlpha = 1;
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = Math.max(2, width * 0.36);
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(endPtX, endPtY);
          ctx.stroke();
          if (absorbPt || hitPt) {
            ctx.globalAlpha = 0.85;
            ctx.fillStyle = absorbPt ? '#4ade80' : '#ef4444';
            ctx.beginPath();
            ctx.arc(endPtX, endPtY, width * 1.15, 0, Math.PI * 2);
            ctx.fill();
          }
        };
        if (this.allyDuchessRingLaserBurstTimer > 0) {
          const fade = Math.min(1, this.allyDuchessRingLaserBurstTimer / 0.16);
          const pulse = (14 + Math.sin(this.time * 40) * 3) * fade;
          for (const cl of emitters.claws) {
            const ang = Math.atan2(this.py - cl.y, this.px - cl.x);
            drawDuchessAllyBeam(cl.x, cl.y, ang, Math.hypot(this.px - cl.x, this.py - cl.y) + 60, pulse);
          }
        } else if (this.allyDuchessLaserTimer > 0) {
          const pulse = 8.5 + Math.sin(this.time * 36) * 2.2;
          const focusDist = Math.min(920, Math.max(220, Math.hypot(this.px - this.allyEx, this.py - this.allyEy)));
          const aimX = this.allyEx + Math.cos(this.allyDuchessLaserAngle) * focusDist;
          const aimY = this.allyEy + Math.sin(this.allyDuchessLaserAngle) * focusDist;
          for (const cl of emitters.claws) {
            const cAng = Math.atan2(aimY - cl.y, aimX - cl.x);
            drawDuchessAllyBeam(cl.x, cl.y, cAng, 1020, pulse);
          }
        }
        ctx.restore();
      }

      if (this.allyEnemyId === 'detainer' && this.allyLaserWindup > 0) {
        const ratio = 1 - this.allyLaserWindup / 0.55;
        const claws = getDetainerClawWorldPositions(this.allyEx, this.allyEy, this.allyRadius, allyOpts);
        const endX = this.allyEx + Math.cos(this.allyLaserAngle) * 1050;
        const endY = this.allyEy + Math.sin(this.allyLaserAngle) * 1050;
        ctx.save();
        ctx.strokeStyle = '#facc15';
        ctx.globalAlpha = 0.3 + ratio * 0.65;
        ctx.lineWidth = 2.8 + ratio * 2.5;
        ctx.setLineDash([14, 9]);
        for (const cIdx of [0, 1] as const) {
          const c = claws[cIdx];
          ctx.beginPath();
          ctx.moveTo(c.x, c.y);
          ctx.lineTo(endX, endY);
          ctx.stroke();
        }
        ctx.restore();
      }

      if (this.allyEnemyId === 'detainer' && this.allyLaserTimer > 0) {
        const claws = getDetainerClawWorldPositions(this.allyEx, this.allyEy, this.allyRadius, allyOpts);
        const lx0 = (claws[0].x + claws[1].x) * 0.5;
        const ly0 = (claws[0].y + claws[1].y) * 0.5;
        const rawLx2 = lx0 + Math.cos(this.allyLaserAngle) * 1050;
        const rawLy2 = ly0 + Math.sin(this.allyLaserAngle) * 1050;
        const hitPt = this.segmentCircleHitPoint(lx0, ly0, rawLx2, rawLy2, this.px, this.py, this.pRadius + 10);
        const tvCore = hitPt && this.isPlayerAbsorbingLasers() ? this.getLaserAbsorbPoint() : null;
        const pulse = 13 + Math.sin(this.time * 36) * 3;
        ctx.save();
        ctx.lineCap = 'round';
        ctx.globalCompositeOperation = 'lighter';
        for (const cIdx of [0, 1] as const) {
          const c = claws[cIdx];
          const endPtX = tvCore ? tvCore.x : hitPt ? hitPt.x : rawLx2;
          const endPtY = tvCore ? tvCore.y : hitPt ? hitPt.y : rawLy2;
          ctx.globalAlpha = 0.26;
          ctx.strokeStyle = '#fb923c';
          ctx.lineWidth = pulse * 2.2;
          ctx.beginPath();
          ctx.moveTo(c.x, c.y);
          ctx.lineTo(endPtX, endPtY);
          ctx.stroke();
          ctx.globalAlpha = 0.86;
          ctx.strokeStyle = '#facc15';
          ctx.lineWidth = pulse;
          ctx.beginPath();
          ctx.moveTo(c.x, c.y);
          ctx.lineTo(endPtX, endPtY);
          ctx.stroke();
          ctx.globalAlpha = 1;
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = pulse * 0.38;
          ctx.beginPath();
          ctx.moveTo(c.x, c.y);
          ctx.lineTo(endPtX, endPtY);
          ctx.stroke();
        }
        if (tvCore) {
          ctx.globalAlpha = 0.82;
          ctx.fillStyle = '#4ade80';
          ctx.beginPath();
          ctx.arc(tvCore.x, tvCore.y, pulse * 1.25, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(tvCore.x, tvCore.y, pulse * 0.55, 0, Math.PI * 2);
          ctx.fill();
        } else if (hitPt) {
          ctx.globalAlpha = 0.78;
          ctx.fillStyle = '#facc15';
          ctx.beginPath();
          ctx.arc(hitPt.x, hitPt.y, pulse * 1.15, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(hitPt.x, hitPt.y, pulse * 0.55, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    // Secret Cutscene World Actors (Semi-Titan Mafia, Astro Duchess, returning Cyan Beam, 4 Red Claw Lasers, God Entity)
    if (this.isWatchmanActiveBoss() && this.eDoomPhase === 'secret_cutscene') {
      const corePt = getWatchmanEmitterWorldPositions(this.ex, this.ey, this.eRadius, enemyOpts).core;
      const interceptX = corePt.x + (this.eDoomCyanOriginX - corePt.x) * 0.34;
      const interceptY = corePt.y + (this.eDoomCyanOriginY - corePt.y) * 0.34;

      if (this.eDoomSecretMafiaAlpha > 0.02) {
        drawHeroSprite(ctx, 'mafia', this.eDoomSecretMafiaX, this.eDoomSecretMafiaY, CHARACTERS.mafia.radius, {
          angle: this.eDoomSecretMafiaAngle,
          time: this.time,
          attackSwing: this.eDoomSecretMafiaSwing,
          attackKind: 'mafia_punch',
          walkPhase: this.time * 14,
          isMoving: this.eDoomPhaseTimer < 0.6,
          alphaOverride: this.eDoomSecretMafiaAlpha,
        });
      }

      if (this.eDoomSecretCyanActive && !this.eDoomSecretCyanBroken) {
        const pulse = 26 + Math.sin(this.time * 36) * 5;
        ctx.save();
        ctx.lineCap = 'round';
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.3;
        ctx.strokeStyle = '#0ea5e9';
        ctx.lineWidth = pulse * 2.5;
        ctx.beginPath();
        ctx.moveTo(this.eDoomCyanOriginX, this.eDoomCyanOriginY);
        ctx.lineTo(corePt.x, corePt.y);
        ctx.stroke();
        ctx.globalAlpha = 0.9;
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = pulse;
        ctx.beginPath();
        ctx.moveTo(this.eDoomCyanOriginX, this.eDoomCyanOriginY);
        ctx.lineTo(corePt.x, corePt.y);
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = '#f0f9ff';
        ctx.lineWidth = pulse * 0.42;
        ctx.beginPath();
        ctx.moveTo(this.eDoomCyanOriginX, this.eDoomCyanOriginY);
        ctx.lineTo(corePt.x, corePt.y);
        ctx.stroke();
        ctx.restore();
      }

      if (this.eDoomSecretDuchessAlpha > 0.02) {
        const sDuchOpts: SpriteRenderOptions = {
          angle: this.eDoomSecretDuchessAngle,
          time: this.time,
          walkPhase: this.time * 13,
          isMoving: this.eDoomPhaseTimer < 2.2,
          isDashing: this.eDoomPhaseTimer < 2.1,
          duchessPhase2: false,
          duchessRingSpin: this.time * 3.8,
          duchessLasersActive: this.eDoomSecretDuchessLaserTimer > 0,
          castAnim: this.eDoomSecretDuchessLaserTimer > 0 ? 0.9 : 0,
          alphaOverride: this.eDoomSecretDuchessAlpha,
        };
        drawEnemySprite(
          ctx,
          'astroduchess',
          this.eDoomSecretDuchessX,
          this.eDoomSecretDuchessY,
          ENEMIES.astroduchess.radius,
          sDuchOpts
        );
        if (this.eDoomSecretDuchessLaserTimer > 0) {
          const dEmit = getAstroDuchessEmitterWorldPositions(
            this.eDoomSecretDuchessX,
            this.eDoomSecretDuchessY,
            ENEMIES.astroduchess.radius,
            sDuchOpts
          );
          const lPulse = 14 + Math.sin(this.time * 42) * 3;
          ctx.save();
          ctx.lineCap = 'round';
          ctx.globalCompositeOperation = 'lighter';
          for (const cl of dEmit.claws) {
            ctx.globalAlpha = 0.3;
            ctx.strokeStyle = '#dc2626';
            ctx.lineWidth = lPulse * 2.2;
            ctx.beginPath();
            ctx.moveTo(cl.x, cl.y);
            ctx.lineTo(interceptX, interceptY);
            ctx.stroke();
            ctx.globalAlpha = 0.94;
            ctx.strokeStyle = '#ef4444';
            ctx.lineWidth = lPulse;
            ctx.beginPath();
            ctx.moveTo(cl.x, cl.y);
            ctx.lineTo(interceptX, interceptY);
            ctx.stroke();
            ctx.globalAlpha = 1;
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = lPulse * 0.36;
            ctx.beginPath();
            ctx.moveTo(cl.x, cl.y);
            ctx.lineTo(interceptX, interceptY);
            ctx.stroke();
          }
          ctx.globalAlpha = 0.9;
          ctx.fillStyle = '#ef4444';
          ctx.beginPath();
          ctx.arc(interceptX, interceptY, lPulse * 1.9, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(interceptX, interceptY, lPulse * 0.9, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      if (this.eDoomSecretGodAlpha > 0.02) {
        drawDoomGodSprite(ctx, this.eDoomSecretGodX, this.eDoomSecretGodY, 92, {
          angle: this.eDoomSecretGodAngle,
          time: this.time,
          swing: this.eDoomSecretGodSwing,
          alpha: this.eDoomSecretGodAlpha,
        });
      }
    }

    // Individual world HP bars during Phase 2 duo fight or Watchman Secret 2v1 fight
    if (
      (this.enemyId === 'astroufo' && this.eAstroPhase === 'phase2') ||
      (this.enemyId === 'watchman' && this.eDoomSecretFight && this.eDoomPhase === 'combat')
    ) {
      const drawBossBar = (bx: number, by: number, br: number, label: string, hp: number, maxHp: number, color: string) => {
        const bw = 96;
        const bh = 8;
        const pct = Math.max(0, Math.min(1, hp / Math.max(1, maxHp)));
        ctx.save();
        ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
        ctx.fillRect(bx - bw / 2 - 2, by - br - 30, bw + 4, bh + 4);
        ctx.fillStyle = color;
        ctx.fillRect(bx - bw / 2, by - br - 28, bw * pct, bh);
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#f8fafc';
        ctx.fillText(`${label} ${Math.ceil(hp)}`, bx, by - br - 34);
        ctx.restore();
      };
      const isDoomSecret = this.enemyId === 'watchman';
      if (this.eHp > 0) {
        drawBossBar(
          this.ex,
          this.ey,
          this.eRadius,
          isDoomSecret ? 'Watch Man Of Doom' : 'Сломанный UFO',
          this.eHp,
          this.eMaxHp,
          isDoomSecret ? '#f97316' : '#ef4444'
        );
      }
      if (this.allyActive && this.allyHp > 0) {
        drawBossBar(
          this.allyEx,
          this.allyEy,
          this.allyRadius,
          this.allyEnemyId === 'astroduchess' ? 'Astro Duchess' : 'Astro Deteiner',
          this.allyHp,
          this.allyMaxHp,
          this.allyEnemyId === 'astroduchess' ? '#ef4444' : '#fb923c'
        );
      }
    }

    if (this.enemyId === 'detainer' && this.eDetainerLaserWindup > 0) {
      const ratio = 1 - this.eDetainerLaserWindup / 0.55;
      const claws = getDetainerClawWorldPositions(this.ex, this.ey, this.eRadius, enemyOpts);
      const endX = this.ex + Math.cos(this.eDetainerLaserAngle) * 1050;
      const endY = this.ey + Math.sin(this.eDetainerLaserAngle) * 1050;
      ctx.save();
      ctx.strokeStyle = '#facc15';
      ctx.globalAlpha = 0.3 + ratio * 0.65;
      ctx.lineWidth = 2.8 + ratio * 2.5;
      ctx.setLineDash([14, 9]);
      for (const cIdx of [0, 1] as const) {
        const c = claws[cIdx];
        ctx.beginPath();
        ctx.moveTo(c.x, c.y);
        ctx.lineTo(endX, endY);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (this.enemyId === 'detainer' && this.eDetainerLaserTimer > 0) {
      const claws = getDetainerClawWorldPositions(this.ex, this.ey, this.eRadius, enemyOpts);
      const lx0 = (claws[0].x + claws[1].x) * 0.5;
      const ly0 = (claws[0].y + claws[1].y) * 0.5;
      const rawLx2 = lx0 + Math.cos(this.eDetainerLaserAngle) * 1050;
      const rawLy2 = ly0 + Math.sin(this.eDetainerLaserAngle) * 1050;
      const hitPt = this.segmentCircleHitPoint(lx0, ly0, rawLx2, rawLy2, this.px, this.py, this.pRadius + 10);
      const tvCore = hitPt && this.isPlayerAbsorbingLasers() ? this.getLaserAbsorbPoint() : null;
      const pulse = 13 + Math.sin(this.time * 36) * 3;

      ctx.save();
      ctx.lineCap = 'round';
      ctx.globalCompositeOperation = 'lighter';

      for (const cIdx of [0, 1] as const) {
        const c = claws[cIdx];
        const endPtX = tvCore ? tvCore.x : hitPt ? hitPt.x : rawLx2;
        const endPtY = tvCore ? tvCore.y : hitPt ? hitPt.y : rawLy2;

        ctx.globalAlpha = 0.26;
        ctx.strokeStyle = '#fb923c';
        ctx.lineWidth = pulse * 2.2;
        ctx.beginPath();
        ctx.moveTo(c.x, c.y);
        ctx.lineTo(endPtX, endPtY);
        ctx.stroke();

        ctx.globalAlpha = 0.86;
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = pulse;
        ctx.beginPath();
        ctx.moveTo(c.x, c.y);
        ctx.lineTo(endPtX, endPtY);
        ctx.stroke();

        ctx.globalAlpha = 1;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = pulse * 0.38;
        ctx.beginPath();
        ctx.moveTo(c.x, c.y);
        ctx.lineTo(endPtX, endPtY);
        ctx.stroke();
      }

      if (tvCore) {
        ctx.globalAlpha = 0.82;
        ctx.fillStyle = '#4ade80';
        ctx.beginPath();
        ctx.arc(tvCore.x, tvCore.y, pulse * 1.25, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = 1;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(tvCore.x, tvCore.y, pulse * 0.55, 0, Math.PI * 2);
        ctx.fill();
      } else if (hitPt) {
        ctx.globalAlpha = 0.78;
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(hitPt.x, hitPt.y, pulse * 1.15, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = 1;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(hitPt.x, hitPt.y, pulse * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    // Astro Deteiner Armless Red Eye Lasers (2/0.1s, 25s CD)
    if (this.enemyId === 'detainer' && this.eDetainerRedEyeLaserTimer > 0 && this.eHp > 0) {
      const eyes = getDetainerEyeWorldPositions(this.ex, this.ey, this.eRadius, enemyOpts);
      const pulse = 8.5 + Math.sin(this.time * 42) * 2.2;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.globalCompositeOperation = 'lighter';
      for (const eye of eyes) {
        const rawLx2 = eye.x + Math.cos(this.eDetainerRedEyeLaserAngle) * 1050;
        const rawLy2 = eye.y + Math.sin(this.eDetainerRedEyeLaserAngle) * 1050;
        const hitPt = this.segmentCircleHitPoint(
          eye.x,
          eye.y,
          rawLx2,
          rawLy2,
          this.px,
          this.py,
          this.getPlayerHitRadius() + 10
        );
        const absorbPt = hitPt && this.isPlayerAbsorbingLasers() ? this.getLaserAbsorbPoint() : null;
        const endPtX = absorbPt ? absorbPt.x : hitPt ? hitPt.x : rawLx2;
        const endPtY = absorbPt ? absorbPt.y : hitPt ? hitPt.y : rawLy2;

        ctx.globalAlpha = 0.3;
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = pulse * 2.2;
        ctx.beginPath();
        ctx.moveTo(eye.x, eye.y);
        ctx.lineTo(endPtX, endPtY);
        ctx.stroke();

        ctx.globalAlpha = 0.92;
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = pulse;
        ctx.beginPath();
        ctx.moveTo(eye.x, eye.y);
        ctx.lineTo(endPtX, endPtY);
        ctx.stroke();

        ctx.globalAlpha = 1;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = pulse * 0.36;
        ctx.beginPath();
        ctx.moveTo(eye.x, eye.y);
        ctx.lineTo(endPtX, endPtY);
        ctx.stroke();

        if (absorbPt || hitPt) {
          ctx.globalAlpha = 0.85;
          ctx.fillStyle = absorbPt ? '#4ade80' : '#ef4444';
          ctx.beginPath();
          ctx.arc(endPtX, endPtY, pulse * 1.15, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    if (this.enemyId === 'astrojuggernaut' && this.eHp > 0 && this.eJuggLaserTimer > 0) {
      const { eyes } = getJuggernautEmitterWorldPositions(this.ex, this.ey, this.eRadius, enemyOpts);
      const rawLx2 = eyes.x + Math.cos(this.eJuggEyeLaserAngle) * 1050;
      const rawLy2 = eyes.y + Math.sin(this.eJuggEyeLaserAngle) * 1050;
      const hitPt = this.segmentCircleHitPoint(eyes.x, eyes.y, rawLx2, rawLy2, this.px, this.py, this.pRadius + 12);
      const absorbPt = hitPt && this.isPlayerAbsorbingLasers() ? this.getLaserAbsorbPoint() : null;
      const endPtX = absorbPt ? absorbPt.x : hitPt ? hitPt.x : rawLx2;
      const endPtY = absorbPt ? absorbPt.y : hitPt ? hitPt.y : rawLy2;
      const pulse = 12 + Math.sin(this.time * 38) * 3;

      ctx.save();
      ctx.lineCap = 'round';
      ctx.globalCompositeOperation = 'lighter';

      ctx.globalAlpha = 0.28;
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = pulse * 2.3;
      ctx.beginPath();
      ctx.moveTo(eyes.x, eyes.y);
      ctx.lineTo(endPtX, endPtY);
      ctx.stroke();

      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = pulse;
      ctx.beginPath();
      ctx.moveTo(eyes.x, eyes.y);
      ctx.lineTo(endPtX, endPtY);
      ctx.stroke();

      ctx.globalAlpha = 1;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = pulse * 0.36;
      ctx.beginPath();
      ctx.moveTo(eyes.x, eyes.y);
      ctx.lineTo(endPtX, endPtY);
      ctx.stroke();

      if (absorbPt || hitPt) {
        ctx.globalAlpha = 0.84;
        ctx.fillStyle = absorbPt ? '#4ade80' : '#ef4444';
        ctx.beginPath();
        ctx.arc(endPtX, endPtY, pulse * 1.25, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = 1;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(endPtX, endPtY, pulse * 0.52, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    if (
      this.enemyId === 'astroduchess' &&
      (this.eDuchessLaserTimer > 0 ||
        this.eDuchessRingLaserBurstTimer > 0 ||
        (this.eDuchessPhase === 'cutscene' && this.eDuchessCutsceneLaserTimer > 0))
    ) {
      const emitters = getAstroDuchessEmitterWorldPositions(this.ex, this.ey, this.eRadius, enemyOpts);
      const playerR = this.pRadius * this.pScaleMultiplier + 10;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.globalCompositeOperation = 'lighter';

      const drawDuchessBeam = (sx: number, sy: number, ang: number, len: number, width: number, canAbsorb: boolean) => {
        const rawLx2 = sx + Math.cos(ang) * len;
        const rawLy2 = sy + Math.sin(ang) * len;
        const hitPt = this.segmentCircleHitPoint(sx, sy, rawLx2, rawLy2, this.px, this.py, playerR);
        const absorbPt = canAbsorb && hitPt && this.isPlayerAbsorbingLasers() ? this.getLaserAbsorbPoint() : null;
        const endPtX = absorbPt ? absorbPt.x : hitPt ? hitPt.x : rawLx2;
        const endPtY = absorbPt ? absorbPt.y : hitPt ? hitPt.y : rawLy2;

        ctx.globalAlpha = 0.28;
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = width * 2.3;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(endPtX, endPtY);
        ctx.stroke();

        ctx.globalAlpha = 0.92;
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(endPtX, endPtY);
        ctx.stroke();

        ctx.globalAlpha = 1;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = Math.max(2, width * 0.36);
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(endPtX, endPtY);
        ctx.stroke();

        if (absorbPt || hitPt) {
          ctx.globalAlpha = 0.85;
          ctx.fillStyle = absorbPt ? '#4ade80' : '#ef4444';
          ctx.beginPath();
          ctx.arc(endPtX, endPtY, width * 1.15, 0, Math.PI * 2);
          ctx.fill();
        }
      };

      if (this.eDuchessPhase === 'cutscene' && this.eDuchessCutsceneLaserTimer > 0) {
        const pulse = 13 + Math.sin(this.time * 42) * 3;
        const toPlDist = Math.max(260, Math.hypot(this.px - this.ex, this.py - this.ey));
        for (const eye of emitters.eyes) {
          const ang = Math.atan2(this.py - eye.y, this.px - eye.x);
          drawDuchessBeam(eye.x, eye.y, ang, toPlDist + 80, pulse * 0.85, false);
        }
        for (const cl of emitters.claws) {
          const ang = Math.atan2(this.py - cl.y, this.px - cl.x);
          drawDuchessBeam(cl.x, cl.y, ang, toPlDist + 90, pulse * 1.05, false);
        }
      } else if (this.eDuchessRingLaserBurstTimer > 0) {
        const fade = Math.min(1, this.eDuchessRingLaserBurstTimer / 0.16);
        const pulse = (14 + Math.sin(this.time * 40) * 3) * fade;
        const tx = this.px;
        const ty = this.py;
        for (const cl of emitters.claws) {
          const ang = Math.atan2(ty - cl.y, tx - cl.x);
          drawDuchessBeam(cl.x, cl.y, ang, Math.hypot(tx - cl.x, ty - cl.y) + 60, pulse, true);
        }
      } else if (this.eDuchessLaserTimer > 0 && this.eHp > 0) {
        const pulse = 8.5 + Math.sin(this.time * 36) * 2.2;
        const focusDist = Math.min(920, Math.max(220, Math.hypot(this.px - this.ex, this.py - this.ey)));
        const aimX = this.ex + Math.cos(this.eDuchessLaserAngle) * focusDist;
        const aimY = this.ey + Math.sin(this.eDuchessLaserAngle) * focusDist;
        for (const cl of emitters.claws) {
          const cAng = Math.atan2(aimY - cl.y, aimX - cl.x);
          drawDuchessBeam(cl.x, cl.y, cAng, 1020, pulse, true);
        }
      }
      ctx.restore();
    }

    if (this.eVomitSprayTimer > 0) {
      const skullMouth = getInfiniteEnemyEmitterOrigins(
        'skull',
        this.ex,
        this.ey,
        this.eRadius,
        enemyOpts
      ).mouth;
      this.drawFlameCone(
        ctx,
        skullMouth.x,
        skullMouth.y,
        this.eAngle,
        210,
        0.58,
        '#84cc16',
        '#ecfccb',
        Math.min(1, this.eVomitSprayTimer / 0.14)
      );
    }

    // Co-op Remote Teammates
    if (this.isCoopMode) {
      for (const peer of this.coopPeers.values()) {
        const peerDef = CHARACTERS[peer.character] ?? CHARACTERS.videotaper;
        const peerR = peerDef.radius * (peer.scaleMultiplier || 1);
        if (peer.alive && peer.hp > 0) {
          drawHeroSprite(
            ctx,
            peer.character,
            peer.x,
            peer.y,
            peerDef.radius,
            this.getCoopPeerSpriteOpts(peer)
          );
          const bw = 96;
          const bh = 6;
          const pct = Math.max(0, Math.min(1, peer.hp / Math.max(1, peer.maxHp)));
          const barY = peer.y - peerR - 22;
          ctx.save();
          ctx.fillStyle = 'rgba(2, 6, 23, 0.82)';
          ctx.fillRect(peer.x - bw / 2 - 2, barY - 2, bw + 4, bh + 4);
          ctx.fillStyle = peerDef.accentHex;
          ctx.fillRect(peer.x - bw / 2, barY, bw * pct, bh);
          ctx.font = 'bold 11px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#e0f2fe';
          ctx.fillText(
            `${peer.isHost ? '👑 ' : ''}${peer.name} (${Math.ceil(peer.hp)})`,
            peer.x,
            barY - 5
          );
          ctx.restore();
        } else {
          ctx.save();
          ctx.globalAlpha = 0.45;
          ctx.fillStyle = '#0f172a';
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(peer.x, peer.y, 22, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.font = 'bold 16px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = '#fca5a5';
          ctx.fillText('💀', peer.x, peer.y);
          ctx.font = 'bold 10px "JetBrains Mono", monospace';
          ctx.fillText(peer.name, peer.x, peer.y - 30);
          ctx.restore();
        }
      }
    }

    // Player Hero
    if (!(this.isCoopMode && this.coopDowned)) {
      drawHeroSprite(ctx, this.charId, this.px, this.py, this.pRadius, this.getPlayerSpriteOpts());
      if (this.isCoopMode && this.coopPeers.size > 0) {
        ctx.save();
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#5eead4';
        ctx.fillText('▼ ВЫ', this.px, this.py - this.pRadius * this.pScaleMultiplier - 16);
        ctx.restore();
      }
    } else {
      ctx.save();
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(this.px, this.py, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.font = 'bold 18px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fca5a5';
      ctx.fillText('💀', this.px, this.py);
      ctx.restore();
    }

    // Semi-Titan Mafia pressurized acid spray mist cones (local, PvP opponent, Co-op teammates)
    const drawMafiaSprayCones = (
      hx: number,
      hy: number,
      hRadius: number,
      hAngle: number,
      hOpts: SpriteRenderOptions
    ) => {
      const hands = getHeroHandWorldPositions('mafia', hx, hy, hRadius, hOpts);
      const len = 325;
      const halfSpread = 0.34;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const m of hands) {
        const grad = ctx.createRadialGradient(m.x, m.y, 4, m.x, m.y, len);
        grad.addColorStop(0, 'rgba(217, 249, 157, 0.52)');
        grad.addColorStop(0.35, 'rgba(132, 204, 22, 0.32)');
        grad.addColorStop(0.75, 'rgba(34, 197, 94, 0.14)');
        grad.addColorStop(1, 'rgba(34, 197, 94, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.arc(m.x, m.y, len, hAngle - halfSpread, hAngle + halfSpread);
        ctx.closePath();
        ctx.fill();

        // Pressurized liquid spray streaks inside cone
        ctx.strokeStyle = 'rgba(190, 242, 100, 0.48)';
        ctx.lineWidth = 2.2;
        for (let sIdx = 0; sIdx < 4; sIdx++) {
          const jitter = Math.sin(this.time * 38 + sIdx * 2.1 + m.x * 0.05) * (halfSpread * 0.78);
          const sLen = len * (0.45 + ((this.time * 3.8 + sIdx * 0.27) % 0.55));
          ctx.beginPath();
          ctx.moveTo(m.x + Math.cos(hAngle + jitter) * 8, m.y + Math.sin(hAngle + jitter) * 8);
          ctx.lineTo(m.x + Math.cos(hAngle + jitter) * sLen, m.y + Math.sin(hAngle + jitter) * sLen);
          ctx.stroke();
        }
      }
      ctx.restore();
    };

    if (this.charId === 'mafia' && this.pMafiaAcidSprayActive && !(this.isCoopMode && this.coopDowned)) {
      drawMafiaSprayCones(this.px, this.py, this.pRadius * this.pScaleMultiplier, this.pAngle, this.getPlayerSpriteOpts());
    }
    if (this.isPvpMode && this.pvpOpponentCharId === 'mafia' && this.oppMafiaAcidSprayActive && this.eHp > 0) {
      drawMafiaSprayCones(this.ex, this.ey, this.eRadius * this.oppScaleMultiplier, this.eAngle, this.getOpponentHeroSpriteOpts());
    }
    if (this.isCoopMode) {
      for (const peer of this.coopPeers.values()) {
        if (peer.alive && peer.character === 'mafia' && peer.mafiaAcidSprayActive) {
          const peerRadius = (CHARACTERS[peer.character]?.radius ?? 46) * (peer.scaleMultiplier || 1);
          drawMafiaSprayCones(peer.x, peer.y, peerRadius, peer.angle, this.getCoopPeerSpriteOpts(peer));
        }
      }
    }

    // Upgrade Skibidi Scientis summoned Semi-Titan Mafia allies (250 HP, twin yellow lasers)
    if (this.mafiaSummons.length > 0) {
      for (const sm of this.mafiaSummons) {
        if (sm.hp <= 0) continue;
        const smOpts: SpriteRenderOptions = {
          angle: sm.angle,
          time: this.time,
          walkPhase: sm.walkPhase,
          isMoving: sm.walkPhase > 0 && !sm.firing,
          hitFlash: sm.hitFlash,
          mafiaLasersActive: sm.firing,
          castAnim: sm.firing ? 0.65 : 0,
        };
        drawHeroSprite(ctx, 'mafia', sm.x, sm.y, sm.radius, smOpts);
        if (sm.firing) {
          const origins = getHeroLaserWorldOrigins('mafia', sm.x, sm.y, sm.radius, smOpts);
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.lineCap = 'round';
          for (const org of origins) {
            ctx.globalAlpha = 0.3;
            ctx.strokeStyle = '#eab308';
            ctx.lineWidth = 14;
            ctx.beginPath();
            ctx.moveTo(org.x, org.y);
            ctx.lineTo(sm.aimX, sm.aimY);
            ctx.stroke();

            ctx.globalAlpha = 0.9;
            ctx.strokeStyle = '#fde047';
            ctx.lineWidth = 7;
            ctx.beginPath();
            ctx.moveTo(org.x, org.y);
            ctx.lineTo(sm.aimX, sm.aimY);
            ctx.stroke();

            ctx.globalAlpha = 1;
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2.6;
            ctx.beginPath();
            ctx.moveTo(org.x, org.y);
            ctx.lineTo(sm.aimX, sm.aimY);
            ctx.stroke();
          }
          ctx.restore();
        }
        // Overhead HP bar
        const bw = 78;
        const bh = 6;
        const pct = Math.max(0, Math.min(1, sm.hp / Math.max(1, sm.maxHp)));
        const barY = sm.y - sm.radius - 20;
        ctx.save();
        ctx.fillStyle = 'rgba(2, 6, 23, 0.84)';
        ctx.fillRect(sm.x - bw / 2 - 2, barY - 2, bw + 4, bh + 4);
        ctx.fillStyle = '#84cc16';
        ctx.fillRect(sm.x - bw / 2, barY, bw * pct, bh);
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ecfccb';
        ctx.fillText(`МАФИЯ ${Math.ceil(sm.hp)}`, sm.x, barY - 5);
        ctx.restore();
      }
    }

    // Astro Titan Speaker Man Detached Shoulder Speaker Drones (100 HP each, 80 DPS sonic scream)
    if (this.astroSpeakerDrones.length > 0) {
      const heroR = this.pRadius * this.pScaleMultiplier;
      for (const d of this.astroSpeakerDrones) {
        if (d.hp <= 0) continue;
        drawAstroDetachedSpeakerSprite(
          ctx,
          d.x,
          d.y,
          d.radius,
          d.side,
          d.angle,
          d.hp / Math.max(1, d.maxHp),
          this.time,
          d.firing,
          d.hitFlash,
          heroR
        );
        if (d.firing) {
          const ang = Math.atan2(d.aimY - d.y, d.aimX - d.x);
          const distAim = Math.min(260, Math.hypot(d.aimX - d.x, d.aimY - d.y));
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          for (let s = 0; s < 3; s++) {
            const p = ((this.time * 4.2 + s / 3) % 1);
            ctx.globalAlpha = (1 - p) * 0.78;
            ctx.strokeStyle = s % 2 === 0 ? '#ef4444' : '#fca5a5';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(d.x, d.y, 18 + p * distAim, ang - 0.55, ang + 0.55);
            ctx.stroke();
          }
          ctx.restore();
        }
      }
    }

    // Astro Titan Speaker Man Summoned Executioner Allies (250/350 HP, planted cross + upward laser + 10 HP/s heal)
    if (this.astroExecAllies.length > 0) {
      for (const exAlly of this.astroExecAllies) {
        if (exAlly.hp <= 0) continue;
        drawAstroExecutionerAllySprite(
          ctx,
          exAlly.x,
          exAlly.y,
          exAlly.radius,
          {
            phase: exAlly.phase,
            hp: exAlly.hp,
            maxHp: exAlly.maxHp,
            hitFlash: exAlly.hitFlash,
            angle: exAlly.angle,
            walkPhase: exAlly.walkPhase,
            crossX: exAlly.crossX,
            crossY: exAlly.crossY,
            healingActive: exAlly.phase === 'planted',
          },
          this.time
        );
      }
    }

    // Astro Titan Speaker Man Detached Shoulder Speaker Drones (100 HP each, 80 DPS sonic scream)
    if (this.astroSpeakerDrones.length > 0) {
      const heroR = this.pRadius * this.pScaleMultiplier;
      for (const d of this.astroSpeakerDrones) {
        if (d.hp <= 0) continue;
        drawAstroDetachedSpeakerSprite(
          ctx,
          d.x,
          d.y,
          d.radius,
          d.side,
          d.angle,
          d.hp / Math.max(1, d.maxHp),
          this.time,
          d.firing,
          d.hitFlash,
          heroR
        );
        if (d.firing) {
          const ang = Math.atan2(d.aimY - d.y, d.aimX - d.x);
          const distAim = Math.min(260, Math.hypot(d.aimX - d.x, d.aimY - d.y));
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          for (let s = 0; s < 3; s++) {
            const p = ((this.time * 4.2 + s / 3) % 1);
            ctx.globalAlpha = (1 - p) * 0.78;
            ctx.strokeStyle = s % 2 === 0 ? '#ef4444' : '#fca5a5';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(d.x, d.y, 18 + p * distAim, ang - 0.55, ang + 0.55);
            ctx.stroke();
          }
          ctx.restore();
        }
      }
    }

    // Astro Titan Speaker Man Summoned Executioner Allies (250/350 HP, planted cross + upward laser + 10 HP/s heal)
    if (this.astroExecAllies.length > 0) {
      for (const exAlly of this.astroExecAllies) {
        if (exAlly.hp <= 0) continue;
        drawAstroExecutionerAllySprite(
          ctx,
          exAlly.x,
          exAlly.y,
          exAlly.radius,
          {
            phase: exAlly.phase,
            hp: exAlly.hp,
            maxHp: exAlly.maxHp,
            hitFlash: exAlly.hitFlash,
            angle: exAlly.angle,
            walkPhase: exAlly.walkPhase,
            crossX: exAlly.crossX,
            crossY: exAlly.crossY,
            healingActive: exAlly.phase === 'planted',
          },
          this.time
        );
      }
    }

    // G-T 5.0 Detached Arm Drones (70 HP each, 100 DPS yellow lasers) & Miss Me shoulder lasers
    if (this.gt5ArmDrones.length > 0) {
      const armHeroRadius = this.pRadius * this.pScaleMultiplier;
      for (const d of this.gt5ArmDrones) {
        if (d.hp <= 0) continue;
        const showLaser = d.firing && (this.pGt5MissMeTimer <= 0 || this.pGt5MissMeArmLaserTimer > 0);
        drawGt5DetachedArmSprite(
          ctx,
          d.x,
          d.y,
          d.radius,
          d.side,
          d.angle,
          d.hp / Math.max(1, d.maxHp),
          this.time,
          showLaser,
          d.hitFlash,
          armHeroRadius,
          this.pGt5BattleMode
        );
        if (showLaser) {
          const armBobY = Math.sin(this.time * 5 + (d.side === 'left' ? 0 : 1.5)) * 3;
          const muzzleDist = getGt5DetachedArmMuzzleDist(armHeroRadius, d.side, this.pGt5BattleMode);
          const muzzleX = d.x + Math.cos(d.angle) * muzzleDist;
          const muzzleY = d.y + armBobY + Math.sin(d.angle) * muzzleDist;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.lineCap = 'round';
          ctx.globalAlpha = 0.28;
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 16;
          ctx.beginPath();
          ctx.moveTo(muzzleX, muzzleY);
          ctx.lineTo(d.aimX, d.aimY);
          ctx.stroke();

          ctx.globalAlpha = 0.92;
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 8;
          ctx.beginPath();
          ctx.moveTo(muzzleX, muzzleY);
          ctx.lineTo(d.aimX, d.aimY);
          ctx.stroke();

          ctx.globalAlpha = 1;
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(muzzleX, muzzleY);
          ctx.lineTo(d.aimX, d.aimY);
          ctx.stroke();
          ctx.restore();
        }
        if (this.pGt5MissMeTimer <= 0) {
          const bw = 54;
          const bh = 5;
          const pct = Math.max(0, Math.min(1, d.hp / Math.max(1, d.maxHp)));
          const barY = d.y - Math.max(d.radius, armHeroRadius * 0.72) - 14;
          ctx.save();
          ctx.fillStyle = 'rgba(2, 6, 23, 0.84)';
          ctx.fillRect(d.x - bw / 2 - 2, barY - 2, bw + 4, bh + 4);
          ctx.fillStyle = '#fb923c';
          ctx.fillRect(d.x - bw / 2, barY, bw * pct, bh);
          ctx.font = 'bold 9px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#fef3c7';
          ctx.fillText(`РУКА ${Math.ceil(d.hp)}`, d.x, barY - 4);
          ctx.restore();
        }
      }
    }

    if (this.charId === 'gt5' && this.pGt5MissMeShoulderLaserTimer > 0) {
      const targets = this.getLivingTargets();
      const target =
        (this.pGt5MissMeTargetKey ? targets.find((t) => t.key === this.pGt5MissMeTargetKey) : undefined) ?? targets[0];
      if (target) {
        const origins = getGt5LaserOrigins(this.px, this.py, this.pRadius, this.getPlayerSpriteOpts());
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = 'round';
        for (const podIdx of [2, 3] as const) {
          const org = origins[podIdx];
          ctx.globalAlpha = 0.3;
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 22;
          ctx.beginPath();
          ctx.moveTo(org.x, org.y);
          ctx.lineTo(target.x, target.y);
          ctx.stroke();

          ctx.globalAlpha = 0.94;
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 11;
          ctx.beginPath();
          ctx.moveTo(org.x, org.y);
          ctx.lineTo(target.x, target.y);
          ctx.stroke();

          ctx.globalAlpha = 1;
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(org.x, org.y);
          ctx.lineTo(target.x, target.y);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    // Stacking Acid DoT overhead badge on poisoned targets
    if (this.acidDotStacks.size > 0) {
      for (const t of this.getLivingTargets()) {
        const stacks = this.acidDotStacks.get(t.key)?.length ?? 0;
        if (stacks <= 0) continue;
        ctx.save();
        const badgeY = t.y - t.radius - 28;
        ctx.font = 'bold 11px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        const label = `🧪 ×${stacks} (-${stacks}/с)`;
        const tw = ctx.measureText(label).width;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
        ctx.strokeStyle = '#84cc16';
        ctx.lineWidth = 1.4;
        ctx.fillRect(t.x - tw / 2 - 6, badgeY - 11, tw + 12, 16);
        ctx.strokeRect(t.x - tw / 2 - 6, badgeY - 11, tw + 12, 16);
        ctx.fillStyle = '#bef264';
        ctx.fillText(label, t.x, badgeY + 1);
        ctx.restore();
      }
    }

    // Injured Titan Camera Man YOU'RE MY claw grab & phase-2 dual shoulder laser roast visuals
    if (this.charId === 'injured_titan' && this.pInjuredTitanYouAreMineTimer > 0) {
      const targetKey = this.pInjuredTitanYouAreMineTargetKey ?? 'main';
      const tInfo = this.getTargetWorldInfo(targetKey);
      if (tInfo.alive) {
        const tx = tInfo.x;
        const ty = tInfo.y;
        const tr = tInfo.radius;
        const headX = tx;
        const headY = ty - tr * 0.26;
        const pOpts = this.getPlayerSpriteOpts();
        const clawOrigin = getHeroHeadClawWorldPos(
          this.charId,
          this.px,
          this.py,
          this.pRadius * this.pScaleMultiplier,
          pOpts
        );
        const ang = Math.atan2(headY - clawOrigin.y, headX - clawOrigin.x);
        const perpX = -Math.sin(ang);
        const perpY = Math.cos(ang);
        const elapsed = 8.0 - this.pInjuredTitanYouAreMineTimer;
        const isBurning = this.pInjuredTitanYouAreMineTimer <= 4.0;

        ctx.save();
        // Ground pin ring once slammed down
        if (elapsed >= 2.02) {
          ctx.strokeStyle = isBurning ? '#38bdf8' : '#7dd3fc';
          ctx.globalAlpha = 0.65 + Math.sin(this.time * 22) * 0.2;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.ellipse(tx, ty + tr * 0.22, tr * 1.18, tr * 0.56, 0, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Mechanical Detainer arm cable reaching to clamp target's head
        ctx.globalAlpha = 0.95;
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 11;
        ctx.beginPath();
        ctx.moveTo(clawOrigin.x, clawOrigin.y);
        ctx.lineTo(headX, headY);
        ctx.stroke();

        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(clawOrigin.x, clawOrigin.y);
        ctx.lineTo(headX, headY);
        ctx.stroke();

        // Glowing blue energy conduit inside arm
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(clawOrigin.x, clawOrigin.y);
        ctx.lineTo(headX, headY);
        ctx.stroke();

        // Twin Detainer pincers clamped tight around enemy's head
        ctx.globalCompositeOperation = 'source-over';
        const grip = tr * 0.42;
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 8;
        for (const side of [-1, 1] as const) {
          ctx.beginPath();
          ctx.moveTo(headX - Math.cos(ang) * 14 + perpX * side * 10, headY - Math.sin(ang) * 14 + perpY * side * 10);
          ctx.lineTo(headX + perpX * side * grip, headY + perpY * side * grip);
          ctx.lineTo(headX + Math.cos(ang) * 14 + perpX * side * (grip * 0.48), headY + Math.sin(ang) * 14 + perpY * side * (grip * 0.48));
          ctx.stroke();
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 2.5;
          ctx.stroke();
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 8;
        }

        // Phase 2 (last 4.0s): TWO intense sky-blue shoulder laser beams roasting the pinned head
        if (isBurning) {
          const pods = getHeroLaserWorldOrigins(
            this.charId,
            this.px,
            this.py,
            this.pRadius * this.pScaleMultiplier,
            pOpts
          );
          const pulse = 15 + Math.sin(this.time * 48) * 3.5;
          ctx.globalCompositeOperation = 'lighter';
          for (const pod of pods) {
            ctx.globalAlpha = 0.28;
            ctx.strokeStyle = '#0ea5e9';
            ctx.lineWidth = pulse * 2.5;
            ctx.beginPath();
            ctx.moveTo(pod.x, pod.y);
            ctx.lineTo(headX, headY);
            ctx.stroke();

            ctx.globalAlpha = 0.9;
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = pulse * 1.15;
            ctx.beginPath();
            ctx.moveTo(pod.x, pod.y);
            ctx.lineTo(headX, headY);
            ctx.stroke();

            ctx.globalAlpha = 1;
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = pulse * 0.42;
            ctx.beginPath();
            ctx.moveTo(pod.x, pod.y);
            ctx.lineTo(headX, headY);
            ctx.stroke();

            // Shoulder muzzle flare
            ctx.globalAlpha = 0.9;
            ctx.fillStyle = '#38bdf8';
            ctx.beginPath();
            ctx.arc(pod.x, pod.y, pulse * 0.95, 0, Math.PI * 2);
            ctx.fill();
          }

          // Blazing head impact flare
          ctx.globalAlpha = 0.45;
          ctx.fillStyle = '#0ea5e9';
          ctx.beginPath();
          ctx.arc(headX, headY, pulse * 2.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 0.9;
          ctx.fillStyle = '#7dd3fc';
          ctx.beginPath();
          ctx.arc(headX, headY, pulse * 1.35, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(headX, headY, pulse * 0.65, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    // Prototype Videotaper Assist during Brute cutscene
    if (this.pBruteCutsceneActive) {
      drawHeroSprite(ctx, 'videotaper', this.pBruteVtX, this.pBruteVtY, 38, this.getBruteVideotaperOpts());
    }

    // TV Man Hand Teleport portals + emerging sword-arm behind enemy
    if (this.charId === 'tvman' && this.pTvmanPortalTimer > 0) {
      const dir = Math.cos(this.pAngle) < 0 ? -1 : 1;
      const sourceX = this.px - dir * this.pRadius * 0.45;
      const sourceY = this.py - this.pRadius * 0.2;
      const prog = Math.max(0, Math.min(1, 1 - this.pTvmanPortalTimer / Math.max(0.1, this.pTvmanPortalMax)));
      drawTvmanTeleportPortalAndArm(ctx, {
        sourceX,
        sourceY,
        portalX: this.pTvmanPortalX,
        portalY: this.pTvmanPortalY,
        strikeAngle: this.pTvmanPortalAngle,
        progress: prog,
        swordLost: this.pTvmanSwordLost,
        time: this.time,
      });
    }

    // Spinning Thrown Scythe latched on top of enemy (10s duration)
    if (this.charId === 'executioner' && this.pExecScytheFlightState === 'spinning' && this.pExecScytheSpinTimer > 0) {
      drawScytheProjectile(ctx, this.pExecScytheSpinX, this.pExecScytheSpinY, 36, this.pExecScytheSpinAngle, this.time);
    }

    // Injured Overloaded Upgrade Titan Speaker Man / Upgrade Skibidi Scientis / Astro Titan Speaker Man: Straight Directional Sound Blast Wave Corridor
    if (
      (this.charId === 'injured_speakerman' && this.pInjuredSpeakerSoundBlastTimer > 0 && this.pInjuredSpeakerSoundBlastTriggered) ||
      (this.charId === 'upgrade_scientist' && this.pUscSoundBlastTimer > 0 && this.pUscSoundBlastTriggered) ||
      (this.charId === 'astro_speakerman' && this.pAstroSoundBlastTimer > 0 && this.pAstroSoundBlastTriggered)
    ) {
      const blastAng =
        this.charId === 'upgrade_scientist'
          ? this.pUscSoundBlastAngle
          : this.charId === 'astro_speakerman'
            ? this.pAstroSoundBlastAngle
            : this.pInjuredSpeakerSoundBlastAngle;
      const blastLen = 640;
      const blastHalfW = 115;
      const pulse = 0.8 + Math.abs(Math.sin(this.time * 26)) * 0.2;
      ctx.save();
      ctx.translate(this.px, this.py);
      ctx.rotate(blastAng);
      ctx.globalCompositeOperation = 'lighter';
      const grad = ctx.createLinearGradient(0, 0, blastLen, 0);
      grad.addColorStop(0, `rgba(239, 68, 68, ${0.46 * pulse})`);
      grad.addColorStop(0.65, `rgba(244, 63, 94, ${0.28 * pulse})`);
      grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(10, -blastHalfW, blastLen, blastHalfW * 2);
      ctx.strokeStyle = `rgba(254, 202, 202, ${0.45 * pulse})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(12, -blastHalfW);
      ctx.lineTo(blastLen, -blastHalfW);
      ctx.moveTo(12, blastHalfW);
      ctx.lineTo(blastLen, blastHalfW);
      ctx.stroke();
      // Traveling curved sonic shock arcs moving straight forward
      for (let w = 0; w < 6; w++) {
        const prog = ((this.time * 3.4) + w / 6) % 1;
        const wx = 26 + prog * (blastLen - 26);
        const alpha = (1 - prog * 0.85) * 0.9 * pulse;
        ctx.strokeStyle = w % 2 === 0 ? `rgba(239, 68, 68, ${alpha})` : `rgba(254, 202, 202, ${alpha})`;
        ctx.lineWidth = w % 2 === 0 ? 7 : 3.5;
        ctx.beginPath();
        ctx.arc(wx - 42, 0, blastHalfW * 0.86, -0.78, 0.78);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Upgrade Skibidi Scientis Teleport Grab: entry portal in front of hands + exit portal behind enemy, then speaker blast wave
    if (this.charId === 'upgrade_scientist' && this.pUscGrabTimer > 0) {
      if (!this.pUscGrabTeleported) {
        const grabProg = Math.max(0, Math.min(1, (1.05 - this.pUscGrabTimer) / 0.5));
        const frontDist = this.getPlayerHitRadius() * 0.85;
        drawUpgradeScientistTeleportGrab(ctx, {
          sourceX: this.px + Math.cos(this.pUscGrabAngle) * frontDist,
          sourceY: this.py + Math.sin(this.pUscGrabAngle) * frontDist,
          portalX: this.pUscGrabPortalX,
          portalY: this.pUscGrabPortalY,
          strikeAngle: this.pUscGrabAngle + Math.PI,
          grabProgress: grabProg,
          time: this.time,
        });
      } else if (this.pUscGrabBlasted) {
        const blastProg = Math.max(0, Math.min(1, (0.3 - this.pUscGrabTimer) / 0.3));
        ctx.save();
        ctx.translate(this.px, this.py);
        ctx.rotate(this.pUscGrabAngle);
        ctx.globalCompositeOperation = 'lighter';
        for (let w = 0; w < 4; w++) {
          const rWave = 44 + (blastProg * 360) + w * 46;
          const alpha = Math.max(0, (1 - blastProg) * (0.85 - w * 0.16));
          ctx.strokeStyle = w % 2 === 0 ? `rgba(251, 146, 60, ${alpha})` : `rgba(254, 240, 138, ${alpha})`;
          ctx.lineWidth = Math.max(2, (1 - blastProg) * (10 - w * 1.5));
          ctx.beginPath();
          ctx.arc(0, 0, rWave, -0.68, 0.68);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    // Injured Overloaded Upgrade Titan Speaker Man: 360° Overloaded Core Laser Spin across entire arena
    if (this.charId === 'injured_speakerman' && this.pInjuredSpeakerSpinTimer > 0) {
      const corePos = this.getPlayerCorePos();
      const baseAng = this.time * 14.5;
      const rays = 6;
      const rayLen = 1900;
      const wPulse = 24 + Math.sin(this.time * 42) * 6;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      for (let r = 0; r < rays; r++) {
        const a = baseAng + (r * Math.PI * 2) / rays;
        const ex = corePos.x + Math.cos(a) * rayLen;
        const ey = corePos.y + Math.sin(a) * rayLen;
        ctx.globalAlpha = 0.25;
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = wPulse * 2.5;
        ctx.beginPath();
        ctx.moveTo(corePos.x, corePos.y);
        ctx.lineTo(ex, ey);
        ctx.stroke();

        ctx.globalAlpha = 0.85;
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = wPulse * 1.1;
        ctx.beginPath();
        ctx.moveTo(corePos.x, corePos.y);
        ctx.lineTo(ex, ey);
        ctx.stroke();

        ctx.globalAlpha = 0.96;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = wPulse * 0.36;
        ctx.beginPath();
        ctx.moveTo(corePos.x, corePos.y);
        ctx.lineTo(ex, ey);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Melee punch & smash kinetic slash arcs
    if (this.slashes.length > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      for (const sl of this.slashes) {
        const t = Math.max(0, sl.life / sl.maxLife);
        const expand = 1 + (1 - t) * (sl.style === 'scythe_crescent' ? 0.36 : 0.28);
        const r = sl.radius * expand;
        const arcSpan = sl.style === 'scythe_crescent' ? 2.15 : sl.isSmash ? 1.55 : 1.15;

        ctx.save();
        ctx.translate(sl.x, sl.y);
        ctx.rotate(sl.angle);

        if (sl.style === 'scythe_crescent') {
          // Outer blood-red reaper halo
          ctx.globalAlpha = t * 0.44;
          ctx.strokeStyle = '#991b1b';
          ctx.lineWidth = 34 * t;
          ctx.beginPath();
          ctx.arc(0, 0, r * 1.02, -arcSpan * 0.5, arcSpan * 0.5);
          ctx.stroke();

          // Primary blazing crimson crescent arc
          ctx.globalAlpha = t * 0.95;
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 15 * t;
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.98, -arcSpan * 0.47, arcSpan * 0.47);
          ctx.stroke();

          // Secondary inner trailing slash ribbon
          ctx.globalAlpha = t * 0.65;
          ctx.strokeStyle = '#f87171';
          ctx.lineWidth = 6 * t;
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.8, -arcSpan * 0.42, arcSpan * 0.42);
          ctx.stroke();

          // Razor white-hot leading edge
          ctx.globalAlpha = t;
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 5 * t;
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.96, -arcSpan * 0.36, arcSpan * 0.36);
          ctx.stroke();

          // Sweeping kinetic cleave spikes
          ctx.globalAlpha = t * 0.82;
          ctx.strokeStyle = '#fecaca';
          ctx.lineWidth = 3;
          for (const rayAng of [-0.82, -0.45, 0, 0.45, 0.82]) {
            ctx.beginPath();
            ctx.moveTo(Math.cos(rayAng) * r * 0.62, Math.sin(rayAng) * r * 0.62);
            ctx.lineTo(Math.cos(rayAng) * r * 1.24, Math.sin(rayAng) * r * 1.24);
            ctx.stroke();
          }
        } else {
          ctx.globalAlpha = t * 0.38;
          ctx.strokeStyle = sl.color;
          ctx.lineWidth = (sl.isSmash ? 24 : 16) * t;
          ctx.beginPath();
          ctx.arc(0, 0, r, -arcSpan * 0.5, arcSpan * 0.5);
          ctx.stroke();

          ctx.globalAlpha = t * 0.9;
          ctx.lineWidth = (sl.isSmash ? 10 : 7) * t;
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.96, -arcSpan * 0.45, arcSpan * 0.45);
          ctx.stroke();

          ctx.globalAlpha = t;
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = (sl.isSmash ? 4 : 2.5) * t;
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.94, -arcSpan * 0.35, arcSpan * 0.35);
          ctx.stroke();

          if (sl.isSmash) {
            ctx.globalAlpha = t * 0.75;
            ctx.strokeStyle = sl.color;
            ctx.lineWidth = 3.5;
            for (const rayAng of [-0.55, -0.2, 0.2, 0.55]) {
              ctx.beginPath();
              ctx.moveTo(Math.cos(rayAng) * r * 0.55, Math.sin(rayAng) * r * 0.55);
              ctx.lineTo(Math.cos(rayAng) * r * 1.15, Math.sin(rayAng) * r * 1.15);
              ctx.stroke();
            }
          }
        }

        ctx.restore();
      }
      ctx.restore();
    }

    // Beams (zero-shadowBlur 3-pass additive glow for silky 60fps)
    if (this.beams.length > 0) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.globalCompositeOperation = 'lighter';
      for (const b of this.beams) {
        const fadeIn = Math.min(1, (b.maxTime - b.remainingTime) / 0.08);
        const fadeOut = Math.min(1, Math.max(0, b.remainingTime) / 0.14);
        const alpha = Math.max(0.08, Math.min(fadeIn, fadeOut));
        const pulse = 1 + Math.sin(this.time * 44 + b.emitterIndex * 0.9) * 0.14;
        const baseW = b.width * pulse * (0.76 + alpha * 0.34);

        // Outer halo
        ctx.globalAlpha = alpha * 0.28;
        ctx.strokeStyle = b.color;
        ctx.lineWidth = baseW * 2.4;
        ctx.beginPath();
        ctx.moveTo(b.x1, b.y1);
        ctx.lineTo(b.x2, b.y2);
        ctx.stroke();

        // Main laser beam
        ctx.globalAlpha = alpha * 0.88;
        ctx.lineWidth = baseW * 1.1;
        ctx.beginPath();
        ctx.moveTo(b.x1, b.y1);
        ctx.lineTo(b.x2, b.y2);
        ctx.stroke();

        // Crisp white inner core
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = baseW * 0.4;
        ctx.beginPath();
        ctx.moveTo(b.x1, b.y1);
        ctx.lineTo(b.x2, b.y2);
        ctx.stroke();

        // Impact flare on hit point
        if (b.hitting) {
          const hitColor =
            (b.fromPlayer && this.enemyId === 'detainer' && !b.uncatchableByDetainer) ||
            (!b.fromPlayer && this.isPlayerAbsorbingLasers())
              ? '#4ade80'
              : b.color;
          ctx.globalAlpha = alpha * 0.72;
          ctx.fillStyle = hitColor;
          ctx.beginPath();
          ctx.arc(b.x2, b.y2, baseW * 1.15, 0, Math.PI * 2);
          ctx.fill();

          ctx.globalAlpha = alpha;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(b.x2, b.y2, baseW * 0.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    const cullMinX = camX - viewW / 2 - 80;
    const cullMaxX = camX + viewW / 2 + 80;
    const cullMinY = camY - viewH / 2 - 80;
    const cullMaxY = camY + viewH / 2 + 80;

    // Projectiles (zero-shadowBlur fast concentric glow + spinning thrown hammer/scythe)
    if (this.projectiles.length > 0) {
      for (const p of this.projectiles) {
        if (p.x < cullMinX || p.x > cullMaxX || p.y < cullMinY || p.y > cullMaxY) continue;

        if (p.kind === 'hammer') {
          drawHammerProjectile(ctx, p.x, p.y, p.radius, p.spinAngle ?? this.time * 20, this.time);
          continue;
        }
        if (p.kind === 'scythe') {
          drawScytheProjectile(ctx, p.x, p.y, p.radius, p.spinAngle ?? this.time * 22, this.time);
          continue;
        }
        if (p.kind === 'knife') {
          drawSpeakerKnifeProjectile(ctx, p.x, p.y, p.radius, Math.atan2(p.vy, p.vx), this.time);
          continue;
        }
        if (p.kind === 'wm_claws') {
          const heroEffR =
            p.fromPlayer && this.charId === 'watchman_tvman'
              ? this.pRadius * this.pScaleMultiplier
              : 62 * 1.4;
          drawWatchmanClawsProjectile(ctx, p.x, p.y, p.radius, Math.atan2(p.vy, p.vx), this.time, heroEffR);
          continue;
        }
        if (p.kind === 'spear') {
          drawAstroSpearProjectile(ctx, p.x, p.y, p.radius, Math.atan2(p.vy, p.vx), this.time);
          continue;
        }

        ctx.globalAlpha = 0.26;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * 1.7, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = 0.95;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = 1;
        ctx.fillStyle = p.coreColor;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * 0.48, 0, Math.PI * 2);
        ctx.fill();

        if (p.uscFrozen || p.astroFrozen) {
          ctx.save();
          ctx.strokeStyle = p.astroFrozen ? '#ef4444' : '#38bdf8';
          ctx.lineWidth = 2.5;
          ctx.globalAlpha = 0.85;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius * 1.55 + Math.sin(this.time * 16) * 2.5, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }
      ctx.globalAlpha = 1;
    }

    // Titan Clock Man Spinning Shurikens (35 HP each, 7/s DPS)
    if (this.clockShurikens.length > 0) {
      for (const sh of this.clockShurikens) {
        if (sh.x < cullMinX || sh.x > cullMaxX || sh.y < cullMinY || sh.y > cullMaxY) continue;
        drawClockShuriken(ctx, sh.x, sh.y, sh.radius, sh.angle, sh.hp / sh.maxHp, this.time);
      }
    }

    // Watch Man Of TV Man 4 floating red screens (active 7s, freezes + 50/sec map-wide)
    if (
      (this.charId === 'watchman_tvman' && this.pWmTvRedScreenTimer > 0) ||
      (this.isPvpMode && this.pvpOpponentCharId === 'watchman_tvman' && this.oppWmTvRedScreenActive)
    ) {
      const isLocalCast = this.charId === 'watchman_tvman' && this.pWmTvRedScreenTimer > 0;
      const cx = isLocalCast ? this.px : this.ex;
      const cy = isLocalCast ? this.py : this.ey;
      const remain = isLocalCast ? this.pWmTvRedScreenTimer : 5.0;
      const elapsedRed = isLocalCast ? 7.0 - remain : 1.0;
      const flyProg = Math.max(0.05, Math.min(1, elapsedRed / 0.45));
      const pulse = 0.5 + 0.5 * Math.sin(this.time * 22);
      const targetsRed = isLocalCast ? this.getLivingTargets() : [{ x: this.px, y: this.py }];
      const scOffsets = [
        { ox: -165, oy: -120 },
        { ox: 165, oy: -120 },
        { ox: -190, oy: 95 },
        { ox: 190, oy: 95 },
      ];
      for (let idxS = 0; idxS < 4; idxS++) {
        const off = scOffsets[idxS];
        const sx = cx + off.ox * flyProg + Math.sin(this.time * 2.6 + idxS * 1.4) * 14;
        const sy = cy + off.oy * flyProg + Math.cos(this.time * 2.2 + idxS * 1.9) * 12;
        if (targetsRed.length > 0) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          for (const tgt of targetsRed) {
            const ang = Math.atan2(tgt.y - sy, tgt.x - sx);
            const distP = Math.max(160, Math.hypot(tgt.x - sx, tgt.y - sy) + 120);
            const spread = 0.19;
            const g = ctx.createLinearGradient(sx, sy, tgt.x, tgt.y);
            g.addColorStop(0, `rgba(239, 68, 68, ${0.4 + pulse * 0.18})`);
            g.addColorStop(1, `rgba(220, 38, 38, ${0.06 + pulse * 0.06})`);
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.lineTo(sx + Math.cos(ang - spread) * distP, sy + Math.sin(ang - spread) * distP);
            ctx.lineTo(sx + Math.cos(ang + spread) * distP, sy + Math.sin(ang + spread) * distP);
            ctx.closePath();
            ctx.fill();
          }
          ctx.restore();
        }
        drawDoomFloatingScreen(ctx, sx, sy, 32, {
          activeRed: true,
          hp: 100,
          maxHp: 100,
          hitFlash: 0,
          time: this.time + idxS * 0.4,
          vulnerable: false,
          appearScale: flyProg,
        });
      }
    }

    // Particles (culled + batched without per-particle save/restore)
    if (this.particles.length > 0) {
      for (const pt of this.particles) {
        if (pt.x < cullMinX || pt.x > cullMaxX || pt.y < cullMinY || pt.y > cullMaxY) continue;
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // Floating damage numbers
    for (const ft of this.texts) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      ctx.font = ft.big
        ? '900 28px "JetBrains Mono", monospace'
        : '800 19px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 4.5;
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }

    ctx.restore();

    if (this.pClockTimeStopTimer > 0 || this.sandboxTimeStopped) {
      ctx.save();
      ctx.fillStyle = 'rgba(148, 163, 184, 0.12)';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)';
      ctx.lineWidth = 5;
      ctx.strokeRect(4, 4, w - 8, h - 8);
      ctx.restore();
    }

    if (
      (this.charId === 'watchman_tvman' && this.pWmTvRedScreenTimer > 0) ||
      (this.isPvpMode && this.pvpOpponentCharId === 'watchman_tvman' && this.oppWmTvRedScreenActive)
    ) {
      const pulse = 0.5 + 0.5 * Math.sin(this.time * 22);
      ctx.save();
      const vg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.24, w / 2, h / 2, Math.max(w, h) * 0.72);
      vg.addColorStop(0, `rgba(220, 38, 38, ${0.06 + pulse * 0.05})`);
      vg.addColorStop(1, `rgba(153, 27, 27, ${0.34 + pulse * 0.14})`);
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = `rgba(239, 68, 68, ${0.52 + pulse * 0.22})`;
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, w - 6, h - 6);
      ctx.restore();
    }

    if (this.charId === 'astro_speakerman' && this.pAstroRedScreenTimer > 0) {
      const pulse = 0.5 + 0.5 * Math.sin(this.time * 28);
      const fade = Math.min(1, this.pAstroRedScreenTimer / 0.4);
      ctx.save();
      const vg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.12, w / 2, h / 2, Math.max(w, h) * 0.72);
      vg.addColorStop(0, `rgba(220, 38, 38, ${(0.18 + pulse * 0.1) * fade})`);
      vg.addColorStop(1, `rgba(153, 27, 27, ${(0.55 + pulse * 0.18) * fade})`);
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = `rgba(239, 68, 68, ${(0.72 + pulse * 0.24) * fade})`;
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, w - 8, h - 8);
      ctx.restore();
    }

    if (this.charId === 'jeffrey' && this.pJeffreyGlitchTimer > 0) {
      const flicker = Math.sin(this.time * 75) > 0 ? 0.32 : 0.12;
      ctx.save();
      ctx.fillStyle = `rgba(168, 85, 247, ${flicker * 0.55})`;
      ctx.fillRect(0, 0, w, h);
      for (let b = 0; b < 8; b++) {
        const gy = ((Math.sin(this.time * 90 + b * 17.3) * 0.5 + 0.5) * h) | 0;
        const gh = 6 + ((b * 13) % 24);
        ctx.fillStyle = b % 2 === 0 ? 'rgba(216, 180, 254, 0.32)' : 'rgba(0, 0, 0, 0.52)';
        ctx.fillRect(0, gy, w, gh);
      }
      ctx.restore();
    }

    if (this.charId === 'astro_speakerman' && this.pAstroRedScreenTimer > 0) {
      const pulse = 0.5 + 0.5 * Math.sin(this.time * 28);
      const fade = Math.min(1, this.pAstroRedScreenTimer / 0.4);
      ctx.save();
      const vg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.12, w / 2, h / 2, Math.max(w, h) * 0.72);
      vg.addColorStop(0, `rgba(220, 38, 38, ${(0.18 + pulse * 0.1) * fade})`);
      vg.addColorStop(1, `rgba(153, 27, 27, ${(0.55 + pulse * 0.18) * fade})`);
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = `rgba(239, 68, 68, ${(0.72 + pulse * 0.24) * fade})`;
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, w - 8, h - 8);
      ctx.restore();
    }

    if (this.charId === 'jeffrey' && this.pJeffreyGlitchTimer > 0) {
      const flicker = Math.sin(this.time * 75) > 0 ? 0.32 : 0.12;
      ctx.save();
      ctx.fillStyle = `rgba(168, 85, 247, ${flicker * 0.55})`;
      ctx.fillRect(0, 0, w, h);
      for (let b = 0; b < 8; b++) {
        const gy = ((Math.sin(this.time * 90 + b * 17.3) * 0.5 + 0.5) * h) | 0;
        const gh = 6 + ((b * 13) % 24);
        ctx.fillStyle = b % 2 === 0 ? 'rgba(216, 180, 254, 0.32)' : 'rgba(0, 0, 0, 0.52)';
        ctx.fillRect(0, gy, w, gh);
      }
      ctx.restore();
    }

    // Watch Man Of Doom screen-space overlays (red screen lock, cyan stun timer, intro/finale subtitles, camera offline)
    if (this.isWatchmanActiveBoss()) {
      if (this.eDoomPhase === 'red_lock' || this.eDoomPhase === 'red_doom') {
        const pulse = 0.5 + 0.5 * Math.sin(this.time * 24);
        ctx.save();
        const vg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.14, w / 2, h / 2, Math.max(w, h) * 0.68);
        vg.addColorStop(0, `rgba(220, 38, 38, ${0.18 + pulse * 0.12})`);
        vg.addColorStop(1, `rgba(153, 27, 27, ${0.58 + pulse * 0.2})`);
        ctx.fillStyle = vg;
        ctx.fillRect(0, 0, w, h);
        // Subtle red CRT scanlines
        ctx.fillStyle = `rgba(255, 60, 60, ${0.06 + pulse * 0.04})`;
        for (let sy = (Math.floor(this.time * 120) % 8); sy < h; sy += 8) {
          ctx.fillRect(0, sy, w, 2);
        }
        ctx.strokeStyle = `rgba(239, 68, 68, ${0.7 + pulse * 0.28})`;
        ctx.lineWidth = 8;
        ctx.strokeRect(4, 4, w - 8, h - 8);
        ctx.restore();
      } else if (this.eDoomPhase === 'cyan_stun') {
        const remTime = Math.max(0, 15.0 - this.eDoomPhaseTimer);
        const aliveScreens = this.eDoomScreens.filter((s) => s.alive).length;
        const pct = remTime / 15.0;
        const bannerW = Math.min(w - 32, Math.max(290, Math.round(w * 0.36)));
        const bannerH = 54;
        const bx = (w - bannerW) / 2;
        const by = Math.max(82, Math.round(h * 0.125));
        ctx.save();
        ctx.fillStyle = 'rgba(2, 6, 23, 0.86)';
        ctx.fillRect(bx, by, bannerW, bannerH);
        ctx.strokeStyle = remTime <= 4 ? '#ef4444' : '#38bdf8';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(bx, by, bannerW, bannerH);

        ctx.font = `900 ${Math.max(13, Math.round(bannerW * 0.043))}px "JetBrains Mono", monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = remTime <= 4 ? '#fca5a5' : '#e0f2fe';
        ctx.fillText(
          `СЛОМАЙ ЭКРАНЫ: ${aliveScreens}/4  •  ${remTime.toFixed(1)}с`,
          w / 2,
          by + 20
        );

        const padX = 14;
        const barW = bannerW - padX * 2;
        const barY = by + 37;
        ctx.fillStyle = 'rgba(30, 41, 59, 0.95)';
        ctx.fillRect(bx + padX, barY, barW, 9);
        ctx.fillStyle = remTime <= 4 ? '#ef4444' : '#38bdf8';
        ctx.fillRect(bx + padX, barY, barW * pct, 9);
        ctx.restore();
      } else if (
        this.eDoomPhase === 'intro' ||
        this.eDoomPhase === 'finale_speech' ||
        this.eDoomPhase === 'outro_flyin' ||
        this.eDoomPhase === 'secret_cutscene'
      ) {
        if (this.eDoomPhase === 'secret_cutscene' && this.eDoomSecretSmokeAlpha > 0.01) {
          ctx.save();
          ctx.fillStyle = `rgba(3, 4, 8, ${this.eDoomSecretSmokeAlpha * 0.96})`;
          ctx.fillRect(0, 0, w, h);
          const drift = this.time * 42;
          for (let i = 0; i < 12; i++) {
            const cx = ((i * 211 + drift * (i % 2 === 0 ? 1 : -1)) % (w + 260)) - 130;
            const cy = ((i * 137) % (h + 180)) - 90;
            const rr = 120 + (i % 4) * 55;
            const sg = ctx.createRadialGradient(cx, cy, rr * 0.15, cx, cy, rr);
            sg.addColorStop(0, `rgba(12, 12, 18, ${this.eDoomSecretSmokeAlpha * 0.88})`);
            sg.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.fillStyle = sg;
            ctx.beginPath();
            ctx.arc(cx, cy, rr, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
        const barH = Math.round(h * 0.14);
        ctx.save();
        ctx.fillStyle = '#020617';
        ctx.fillRect(0, 0, w, barH);
        ctx.fillRect(0, h - barH, w, barH);

        if (this.eDoomPhase === 'intro' || this.eDoomPhase === 'finale_speech') {
          const subtitle =
            this.eDoomPhase === 'intro'
              ? 'FORGIVE ME... I HAVE BECOME... YOUR DOOM'
              : 'NO PLACE LEFT TO ESCAPE YOUR DOOM';
          const fontSize = Math.max(14, Math.min(30, Math.round(w * 0.023)));
          ctx.font = `900 ${fontSize}px "JetBrains Mono", monospace`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = this.eDoomPhase === 'intro' ? '#fb923c' : '#ef4444';
          ctx.fillText(subtitle, w / 2, h - barH / 2);
        } else if (this.eDoomPhase === 'secret_cutscene') {
          const st = this.eDoomPhaseTimer;
          if (st >= 5.65 && st < 7.85) {
            const fontSize = Math.max(15, Math.min(30, Math.round(w * 0.024)));
            ctx.font = `900 ${fontSize}px "JetBrains Mono", monospace`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = '#fb923c';
            ctx.fillText('Now, we own this place!', w / 2, h - barH / 2);
          } else if (st >= 8.0 && st < 12.35) {
            const fontSize = Math.max(12, Math.min(23, Math.round(w * 0.0175)));
            ctx.font = `900 ${fontSize}px "JetBrains Mono", monospace`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = '#d8b4fe';
            ctx.fillText("WHO'S MAD DOG IS OFF THE LEASH?", w / 2, h - barH * 0.64);
            ctx.fillText('THIS IS MY RESIDENCE. MY UNIVERSE. I AM GOD HERE!', w / 2, h - barH * 0.34);
          }
        }
        ctx.restore();
        return;
      } else if (this.eDoomPhase === 'camera_offline') {
        ctx.save();
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, w, h);

        // Brief static glitch flash right as camera cuts out
        if (this.eDoomPhaseTimer < 0.22) {
          const ga = 1 - this.eDoomPhaseTimer / 0.22;
          ctx.fillStyle = `rgba(255, 255, 255, ${ga * 0.22})`;
          for (let i = 0; i < 14; i++) {
            const ry = Math.random() * h;
            const rh = 2 + Math.random() * 14;
            ctx.fillRect(0, ry, w, rh);
          }
        }

        // Subtle CRT scanlines
        ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
        for (let sy = 0; sy < h; sy += 6) {
          ctx.fillRect(0, sy, w, 2);
        }

        const flicker = 0.86 + 0.14 * Math.sin(this.time * 18);
        ctx.globalAlpha = flicker;
        ctx.font = `800 ${Math.max(22, Math.min(54, Math.round(w * 0.042)))}px "JetBrains Mono", monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#f8fafc';
        ctx.fillText('camera offline', w / 2, h / 2);
        ctx.restore();
        return;
      }
    }

    // Cinematic letterbox bars & captions during Brute Videotaper Assist cutscene
    if (this.pBruteCutsceneActive) {
      const barH = Math.round(h * 0.13);
      ctx.save();
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, w, barH);
      ctx.fillRect(0, h - barH, w, barH);

      const t = this.pBruteCutsceneTimer;
      const caption =
        t < 0.85
          ? '📹 НА ПОМОЩЬ ПРИЛЕТАЕТ PROTOTYPE VIDEOTAPER!'
          : t < 2.2
            ? '⚡ VIDEOTAPER АТАКУЕТ ЛАЗЕРАМИ РУК!'
            : t < 3.45
              ? '💠 VIDEOTAPER ВЫПУСКАЕТ БИРЮЗОВЫЕ ОРБЫ!'
              : '💨 PROTOTYPE VIDEOTAPER УЛЕТАЕТ!';
      ctx.font = `900 ${Math.max(14, Math.round(w * 0.022))}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#2dd4bf';
      ctx.fillText(caption, w / 2, h - barH / 2);
      ctx.restore();
      return;
    }

    // Cinematic letterbox bars & captions during Astro UFO cutscene
    if (this.enemyId === 'astroufo' && this.eAstroPhase === 'cutscene') {
      const barH = Math.round(h * 0.13);
      ctx.save();
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, w, barH);
      ctx.fillRect(0, h - barH, w, barH);

      const t = this.eAstroCutsceneTimer;
      const caption =
        t < 1.3
          ? 'АСТРО УФО ПОВЕРЖЕН...'
          : t < 3.0
            ? 'АСТРО ДЕТЕЙНЕР ПРИБЫЛ НА ПОМОЩЬ!'
            : t < 4.7
              ? 'ДЕТЕЙНЕР ПОДНИМАЕТ СЛОМАННОГО АСТРО УФО...'
              : 'ВТОРАЯ ФАЗА: ДВОЙНОЙ БОЙ!';
      ctx.font = `900 ${Math.max(14, Math.round(w * 0.022))}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = t >= 4.7 ? '#facc15' : '#f87171';
      ctx.fillText(caption, w / 2, h - barH / 2);
      ctx.restore();
      return;
    }

    // Cinematic letterbox bars & captions during Infected Titan Speaker Man -> G-T 3.0 cutscene
    if (this.enemyId === 'infected_speakerman' && this.eInfectedPhase === 'cutscene') {
      const barH = Math.round(h * 0.13);
      ctx.save();
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, w, barH);
      ctx.fillRect(0, h - barH, w, barH);

      const t = this.eInfectedCutsceneTimer;
      const caption =
        t < 0.65
          ? 'INFECTED TITAN SPEAKER MAN ПОВЕРЖЕН...'
          : t < 2.25
            ? 'ЗАРАЖЁННЫЙ СПИКЕРМЕН УЛЕТАЕТ!'
            : t < 4.1
              ? 'ПРИБЫВАЕТ G-T 3.0!'
              : 'ФАЗА 2: БОЙ С G-T 3.0!';
      ctx.font = `900 ${Math.max(14, Math.round(w * 0.022))}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = t >= 2.25 ? '#fb923c' : '#eab308';
      ctx.fillText(caption, w / 2, h - barH / 2);
      ctx.restore();
      return;
    }

    // Cinematic letterbox bars & Watchman-style subtitles during Astro Duchess Phase 2 transition
    if (this.enemyId === 'astroduchess' && this.eDuchessPhase === 'cutscene') {
      const barH = Math.round(h * 0.14);
      ctx.save();
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, w, barH);
      ctx.fillRect(0, h - barH, w, barH);

      const t = this.eDuchessCutsceneTimer;
      const subtitle = t < 1.3 ? 'STOP' : t < 2.6 ? 'TORMENTING' : 'ME!';
      const fontSize = Math.max(18, Math.min(34, Math.round(w * 0.026)));
      ctx.font = `900 ${fontSize}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ef4444';
      ctx.fillText(subtitle, w / 2, h - barH / 2);
      ctx.restore();
      return;
    }

    // Off-screen Boss Direction Indicator so player always sees where boss(es) are on the huge arena
    this.drawOffscreenBossIndicator(ctx, w, h, camX, camY, viewW, viewH);

    if (this.isCoopMode && this.coopDowned && this.running) {
      let aliveCount = 0;
      for (const peer of this.coopPeers.values()) {
        if (peer.alive && peer.hp > 0) aliveCount++;
      }
      ctx.save();
      const boxW = Math.min(w - 32, 420);
      const boxH = 54;
      const bx = (w - boxW) / 2;
      const by = Math.max(58, h * 0.14);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 2;
      ctx.fillRect(bx, by, boxW, boxH);
      ctx.strokeRect(bx, by, boxW, boxH);
      ctx.textAlign = 'center';
      ctx.font = '900 13px "JetBrains Mono", monospace';
      ctx.fillStyle = '#fda4af';
      ctx.fillText('💀 ВЫ ПОВЕРЖЕНЫ · НАБЛЮДЕНИЕ', w / 2, by + 22);
      ctx.font = 'bold 11px "JetBrains Mono", monospace';
      ctx.fillStyle = '#cbd5e1';
      ctx.fillText(
        `Живых союзников: ${aliveCount} / ${this.coopPeers.size + 1}`,
        w / 2,
        by + 41
      );
      ctx.restore();
    }
  }

  private drawFlameCone(
    ctx: CanvasRenderingContext2D,
    originX: number,
    originY: number,
    angle: number,
    length: number,
    halfSpread: number,
    outerColor: string,
    innerColor: string,
    alpha: number
  ) {
    ctx.save();
    ctx.translate(originX, originY);
    ctx.rotate(angle);
    ctx.globalCompositeOperation = 'lighter';

    const wave1 = Math.sin(this.time * 34) * 14;
    const wave2 = Math.cos(this.time * 42) * 10;
    const tipX = length + wave1;
    const spreadY = Math.tan(halfSpread) * length;

    // Layer 1: Outer plasma cone rooted right at (0, 0) chest core
    ctx.globalAlpha = alpha * 0.34;
    ctx.fillStyle = outerColor;
    ctx.beginPath();
    ctx.moveTo(0, -5);
    ctx.quadraticCurveTo(length * 0.45, -spreadY * 0.55 + wave2, tipX, -spreadY * 0.78);
    ctx.quadraticCurveTo(length * 1.06, wave1 * 0.5, tipX, spreadY * 0.78);
    ctx.quadraticCurveTo(length * 0.45, spreadY * 0.55 - wave2, 0, 5);
    ctx.closePath();
    ctx.fill();

    // Layer 2: Mid bright energy stream
    ctx.globalAlpha = alpha * 0.58;
    ctx.fillStyle = innerColor;
    ctx.beginPath();
    ctx.moveTo(0, -3.5);
    ctx.quadraticCurveTo(length * 0.42, -spreadY * 0.32 - wave2 * 0.6, length * 0.86 + wave2, -spreadY * 0.42);
    ctx.lineTo(length * 0.94 + wave1 * 0.5, 0);
    ctx.lineTo(length * 0.86 + wave2, spreadY * 0.42);
    ctx.quadraticCurveTo(length * 0.42, spreadY * 0.32 + wave2 * 0.6, 0, 3.5);
    ctx.closePath();
    ctx.fill();

    // Layer 3: White-hot core spear directly from center (0, 0)
    ctx.globalAlpha = alpha * 0.9;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(0, -2.5);
    ctx.lineTo(length * 0.58 + wave2 * 0.5, -spreadY * 0.14);
    ctx.lineTo(length * 0.68 + wave1 * 0.4, 0);
    ctx.lineTo(length * 0.58 + wave2 * 0.5, spreadY * 0.14);
    ctx.lineTo(0, 2.5);
    ctx.closePath();
    ctx.fill();

    // Core origin ignition orb right on the chest reactor
    ctx.globalAlpha = alpha * 0.95;
    ctx.fillStyle = outerColor;
    ctx.beginPath();
    ctx.arc(0, 0, 14 + Math.sin(this.time * 40) * 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  private drawOffscreenBossIndicator(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    camX: number,
    camY: number,
    viewW: number,
    viewH: number
  ) {
    for (const target of this.getLivingTargets()) {
      const dx = target.x - camX;
      const dy = target.y - camY;
      const halfW = viewW / 2 - 40;
      const halfH = viewH / 2 - 40;

      if (Math.abs(dx) <= halfW && Math.abs(dy) <= halfH) {
        continue;
      }

      const ang = Math.atan2(dy, dx);
      const padX = Math.min(w * 0.4, w / 2 - 46);
      const padY = Math.min(h * 0.36, h / 2 - 64);

      const cos = Math.cos(ang);
      const sin = Math.sin(ang);
      const tX = cos !== 0 ? padX / Math.abs(cos) : Infinity;
      const tY = sin !== 0 ? padY / Math.abs(sin) : Infinity;
      const t = Math.min(tX, tY);

      const ix = w / 2 + cos * t;
      const iy = h / 2 + sin * t;
      const color = target.color ?? ENEMIES[target.enemyId]?.accentHex ?? '#f87171';

      ctx.save();
      ctx.translate(ix, iy);
      ctx.rotate(ang);
      ctx.fillStyle = color;
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(16, 0);
      ctx.lineTo(-10, -11);
      ctx.lineTo(-5, 0);
      ctx.lineTo(-10, 11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  private buildFloorCache() {
    const off = document.createElement('canvas');
    off.width = ARENA_W;
    off.height = ARENA_H;
    const ctx = off.getContext('2d');
    if (!ctx) return;

    const drawOverlay = () => {
      // Subtle edge vignette so bright lasers & projectiles stand out clearly
      const vignette = ctx.createRadialGradient(
        ARENA_W / 2,
        ARENA_H / 2,
        ARENA_H * 0.34,
        ARENA_W / 2,
        ARENA_H / 2,
        ARENA_W * 0.68
      );
      vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vignette.addColorStop(1, 'rgba(0, 0, 0, 0.34)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, ARENA_W, ARENA_H);

      // Subtle arena collision wall border
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.28)';
      ctx.lineWidth = 4;
      ctx.strokeRect(14, 14, ARENA_W - 28, ARENA_H - 28);

      ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
      ctx.setLineDash([22, 18]);
      ctx.lineWidth = 2;
      ctx.strokeRect(26, 26, ARENA_W - 52, ARENA_H - 52);
      ctx.setLineDash([]);
    };

    // Immediate fallback matching the map palette before image loads
    ctx.fillStyle = '#3d3d3d';
    ctx.fillRect(0, 0, ARENA_W, ARENA_H);
    drawOverlay();
    this.floorCanvas = off;

    const mapImg = new Image();
    mapImg.onload = () => {
      const targetCtx = off.getContext('2d');
      if (!targetCtx || mapImg.naturalWidth <= 0 || mapImg.naturalHeight <= 0) return;

      const scale = Math.max(ARENA_W / mapImg.naturalWidth, ARENA_H / mapImg.naturalHeight);
      const drawW = mapImg.naturalWidth * scale;
      const drawH = mapImg.naturalHeight * scale;
      const dx = (ARENA_W - drawW) / 2;
      const dy = (ARENA_H - drawH) / 2;

      targetCtx.fillStyle = '#3d3d3d';
      targetCtx.fillRect(0, 0, ARENA_W, ARENA_H);
      targetCtx.imageSmoothingEnabled = true;
      targetCtx.imageSmoothingQuality = 'high';
      targetCtx.drawImage(mapImg, dx, dy, drawW, drawH);

      // Draw overlay after map image
      const vignette = targetCtx.createRadialGradient(
        ARENA_W / 2,
        ARENA_H / 2,
        ARENA_H * 0.34,
        ARENA_W / 2,
        ARENA_H / 2,
        ARENA_W * 0.68
      );
      vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vignette.addColorStop(1, 'rgba(0, 0, 0, 0.34)');
      targetCtx.fillStyle = vignette;
      targetCtx.fillRect(0, 0, ARENA_W, ARENA_H);

      targetCtx.strokeStyle = 'rgba(226, 232, 240, 0.28)';
      targetCtx.lineWidth = 4;
      targetCtx.strokeRect(14, 14, ARENA_W - 28, ARENA_H - 28);

      targetCtx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
      targetCtx.setLineDash([22, 18]);
      targetCtx.lineWidth = 2;
      targetCtx.strokeRect(26, 26, ARENA_W - 52, ARENA_H - 52);
      targetCtx.setLineDash([]);

      if (!this.running) {
        this.render();
      }
    };
    mapImg.src = './assets/aistudio/____________320_20261202155151_f8a7dcb6.png';
  }

  private drawArenaFloor(ctx: CanvasRenderingContext2D) {
    if (this.eDoomVoidMap || (this.charId === 'jeffrey' && this.pJeffreyVoidTimer > 0)) {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, ARENA_W, ARENA_H);
      return;
    }
    if (this.floorCanvas) {
      ctx.drawImage(this.floorCanvas, 0, 0);
    }
  }

  private emitHud(force = false) {
    if (!force && this.running) {
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      if (now - this.lastHudEmitTime < 80) {
        return;
      }
      this.lastHudEmitTime = now;
    }
    const hero = CHARACTERS[this.charId];
    const boss = ENEMIES[this.enemyId];
    const activeSkills = this.getActiveSkillsForPlayer();
    const activeCooldowns =
      this.charId === 'titan'
        ? this.pTitanBattleMode
          ? this.titanBattleCooldowns
          : this.titanNormalCooldowns
        : this.charId === 'gt5'
          ? this.pGt5BattleMode
            ? this.gt5BattleCooldowns
            : this.gt5NormalCooldowns
          : this.cooldowns;

    const isSandboxBoss = this.isSandboxMode && this.sandboxEnemyKind === 'boss';
    const isSandboxInf = this.isSandboxInfiniteActive();
    const isPhase2 =
      !this.isPvpMode &&
      !this.isInfiniteMode &&
      (!this.isSandboxMode || isSandboxBoss) &&
      this.enemyId === 'astroufo' &&
      this.eAstroPhase === 'phase2';
    const isDoomSecretFight =
      !this.isPvpMode &&
      !this.isInfiniteMode &&
      (!this.isSandboxMode || isSandboxBoss) &&
      this.enemyId === 'watchman' &&
      this.eDoomSecretFight;
    const isInfectedPhase2 =
      !this.isPvpMode &&
      !this.isInfiniteMode &&
      (!this.isSandboxMode || isSandboxBoss) &&
      this.enemyId === 'infected_speakerman' &&
      (this.eInfectedPhase === 'phase2' ||
        (this.eInfectedPhase === 'cutscene' && this.eInfectedCutsceneTimer >= 2.25));
    const oppHero = CHARACTERS[this.pvpOpponentCharId];
    const dummyHero = CHARACTERS[this.sandboxDummyCharId];
    const aliveInfEnemies = this.isInfiniteMode || isSandboxInf
      ? this.infiniteEnemies.filter((e) => e.hp > 0)
      : [];
    const infTotalHp = this.isInfiniteMode || isSandboxInf
      ? Math.ceil(this.infiniteEnemies.reduce((sum, e) => sum + Math.max(0, e.hp), 0))
      : 0;
    const infTotalMaxHp = this.isInfiniteMode || isSandboxInf
      ? Math.max(1, Math.ceil(this.infiniteEnemies.reduce((sum, e) => sum + Math.max(1, e.maxHp), 0)))
      : 1;
    const infAliveCount = aliveInfEnemies.length;

    const bossName = this.isInfiniteMode
      ? `ВОЛНА ${this.infiniteWave}${this.infiniteWave >= 31 ? ' · ENDLESS' : ''} (${infAliveCount})`
      : isSandboxInf
        ? infAliveCount === 1
          ? `${aliveInfEnemies[0].name} (${aliveInfEnemies[0].maxHp})`
          : `SANDBOX (∞) · ВРАГОВ: ${infAliveCount}`
        : this.isPvpMode
          ? `${this.pvpOpponentName} (${oppHero.name})`
          : this.isSandboxMode && this.sandboxEnemyKind === 'none'
            ? 'SANDBOX · ПУСТО'
            : this.isSandboxMode && this.sandboxEnemyKind === 'dummy'
              ? 'Dummy'
              : this.isSandboxMode && this.sandboxEnemyKind === 'hero_dummy'
                ? `Dummy: ${dummyHero.name}`
                : isPhase2
                  ? 'Deteiner + Сломанный UFO'
                  : isDoomSecretFight
                    ? 'Watch Man Of Doom + Astro Duchess'
                    : isInfectedPhase2
                      ? 'G-T 3.0'
                      : !this.isPvpMode &&
                          !this.isInfiniteMode &&
                          (!this.isSandboxMode || isSandboxBoss) &&
                          this.enemyId === 'astroduchess' &&
                          this.eDuchessPhase === 'phase2'
                        ? 'Astro Duchess (Фаза 2)'
                        : boss.name;
    const bossHp = this.isInfiniteMode || isSandboxInf
      ? infTotalHp
      : this.isSandboxMode && this.sandboxEnemyKind === 'none'
        ? 0
        : isPhase2 || isDoomSecretFight
          ? Math.ceil(this.eHp + this.allyHp)
          : Math.ceil(this.eHp);
    const bossMaxHp = this.isInfiniteMode || isSandboxInf
      ? infTotalMaxHp
      : this.isSandboxMode && this.sandboxEnemyKind === 'none'
        ? 1
        : isPhase2
          ? Math.round(150 * this.coopBossHpMult) + this.allyMaxHp
          : isDoomSecretFight
            ? Math.max(1, this.eMaxHp + this.allyMaxHp)
            : Math.max(1, this.eMaxHp);
    const bossColor = this.isInfiniteMode || isSandboxInf
      ? '#f59e0b'
      : this.isPvpMode
        ? oppHero.accentHex
        : this.isSandboxMode && this.sandboxEnemyKind === 'none'
          ? '#64748b'
          : this.isSandboxMode && this.sandboxEnemyKind === 'dummy'
            ? '#cbd5e1'
            : this.isSandboxMode && this.sandboxEnemyKind === 'hero_dummy'
              ? dummyHero.accentHex
              : isDoomSecretFight
                ? '#c084fc'
                : isInfectedPhase2
                  ? '#fb923c'
                  : boss.accentHex;

    this.onHudUpdate({
      playerName: hero.name,
      playerHp: Math.ceil(this.pHp),
      playerMaxHp: this.pMaxHp,
      playerShield: Math.ceil(this.pShield),
      playerMaxShield: this.pMaxShield,
      playerColor: hero.accentHex,
      bossName,
      bossHp,
      bossMaxHp,
      bossColor,
      bossShield:
        !this.isPvpMode &&
        !this.isInfiniteMode &&
        (!this.isSandboxMode || isSandboxBoss) &&
        (this.enemyId === 'astrojuggernaut' || this.enemyId === 'astroduchess') &&
        this.eShieldHp > 0
          ? Math.ceil(this.eShieldHp)
          : undefined,
      bossMaxShield:
        !this.isPvpMode &&
        !this.isInfiniteMode &&
        (!this.isSandboxMode || isSandboxBoss) &&
        this.eShieldHp > 0
          ? this.enemyId === 'astrojuggernaut'
            ? Math.round(100 * Math.max(1, this.coopBossHpMult))
            : this.enemyId === 'astroduchess'
              ? Math.round(200 * Math.max(1, this.coopBossHpMult))
              : undefined
          : undefined,
      isInfinite: this.isInfiniteMode || undefined,
      infiniteWave: this.isInfiniteMode ? this.infiniteWave : undefined,
      infiniteEnemyCount: this.isInfiniteMode ? infAliveCount : undefined,
      cooldowns: [...activeCooldowns],
      maxCooldowns: activeSkills.map((s, idx) => {
        if (this.charId === 'tvman' && idx === 5 && activeCooldowns[5] > 0) return this.pTvmanLastCoreCd;
        if (
          this.charId === 'watchman_tvman' &&
          idx === 2 &&
          hasMasteryPerk('watchman_tvman', getCharacterMasteryXp('watchman_tvman', this.charMastery), 100)
        ) {
          return 5.0;
        }
        return s.cooldown;
      }),
      activeSkills,
      titanBattleMode: this.charId === 'titan' && this.pTitanBattleMode,
      execEnergyBlockActive: this.charId === 'executioner' && this.pExecEnergyBlockActive,
      tvmanScreenMode: this.charId === 'tvman' ? this.pTvmanScreenMode : undefined,
      tvmanSwordLost: this.charId === 'tvman' && this.pTvmanSwordLost,
      tvmanAbsorbActive:
        (this.charId === 'tvman' || this.charId === 'watchman_tvman') && this.pTvmanAbsorbTimer > 0,
      tvmanCoreChargedRemaining: this.charId === 'tvman' ? this.pTvmanCoreChargedTimer : 0,
      speakermanCoreLaserActive: this.charId === 'speakerman' && this.pSpeakerCoreLaserActive,
      speakermanJetpackActive: this.charId === 'speakerman' && this.pSpeakerJetpackTimer > 0,
      injuredAbsorbActive: (this.charId === 'injured_tvman' || this.charId === 'injured_titan') && this.pInjuredAbsorbActive,
      injuredHasOrb: (this.charId === 'injured_tvman' || this.charId === 'injured_titan') && this.pInjuredHeldOrb !== null,
      injuredTitanDualLaserActive: this.charId === 'injured_titan' && this.pInjuredTitanDualLaserActive,
      injuredTitanYouAreMineRemaining: this.charId === 'injured_titan' ? this.pInjuredTitanYouAreMineTimer : 0,
      injuredSpeakermanCoreLaserActive: this.charId === 'injured_speakerman' && this.pInjuredSpeakerCoreActive,
      injuredSpeakermanRushRemaining: this.charId === 'injured_speakerman' ? this.pInjuredSpeakerRushTimer : 0,
      injuredSpeakermanSpinRemaining: this.charId === 'injured_speakerman' ? this.pInjuredSpeakerSpinTimer : 0,
      injuredSpeakermanSoundBlastRemaining: this.charId === 'injured_speakerman' ? this.pInjuredSpeakerSoundBlastTimer : 0,
      injuredSpeakermanEyeKnifeStuck:
        this.charId === 'injured_speakerman' && (this.pInjuredSpeakerEyeKnifeMain || this.pInjuredSpeakerEyeKnifeAlly),
      bruteAssistUsed: this.charId === 'brute' && this.pBruteAssistUsed,
      clockmanTimeStopRemaining: this.charId === 'clockman' ? this.pClockTimeStopTimer : 0,
      clockmanShurikenCount: this.charId === 'clockman' ? this.clockShurikens.length : 0,
      mafiaAcidSprayActive: this.charId === 'mafia' && this.pMafiaAcidSprayActive,
      mafiaLasersActive: this.charId === 'mafia' && this.pMafiaLasersActive,
      mafiaSpinRemaining: this.charId === 'mafia' ? this.pMafiaSpinTimer : 0,
      upgradeScientistReflectActive: this.charId === 'upgrade_scientist' && this.pUscReflectActive,
      upgradeScientistReflectCount:
        this.charId === 'upgrade_scientist' && this.pUscReflectActive
          ? this.projectiles.filter((p) => p.uscFrozen).length
          : 0,
      upgradeScientistLaserActive: this.charId === 'upgrade_scientist' && this.pUscLaserActive,
      upgradeScientistMafiaCount: this.charId === 'upgrade_scientist' ? this.mafiaSummons.length : 0,
      upgradeScientistSoundBlastRemaining: this.charId === 'upgrade_scientist' ? this.pUscSoundBlastTimer : 0,
      gt5BattleMode: this.charId === 'gt5' && this.pGt5BattleMode,
      gt5LaserActive: this.charId === 'gt5' && this.pGt5LaserActive,
      gt5InvisibleRemaining: this.charId === 'gt5' ? this.pGt5InvisibleTimer : 0,
      gt5ArmsDetached: this.charId === 'gt5' && this.pGt5ArmsDetached,
      gt5ArmHpLeft:
        this.charId === 'gt5'
          ? Math.ceil(this.gt5ArmDrones.find((d) => d.side === 'left')?.hp ?? 0)
          : 0,
      gt5ArmHpRight:
        this.charId === 'gt5'
          ? Math.ceil(this.gt5ArmDrones.find((d) => d.side === 'right')?.hp ?? 0)
          : 0,
      gt5DetachedRemaining: this.charId === 'gt5' ? this.pGt5ArmTimer : 0,
      gt5CutsceneActive: this.charId === 'gt5' && this.pGt5MissMeTimer > 0,
      drillBurrowRemaining: this.charId === 'drillman' ? this.pDrillBurrowTimer : 0,
      drillFissureCount: this.charId === 'drillman' ? this.drillFissures.length : 0,
      wmTvRedScreenRemaining: this.charId === 'watchman_tvman' ? this.pWmTvRedScreenTimer : 0,
      wmTvCoreBeamRemaining: this.charId === 'watchman_tvman' ? this.pWmTvCoreBeamTimer : 0,
      wmTvSlamRemaining: this.charId === 'watchman_tvman' ? this.pWmTvSlamTimer : 0,
      wmTvClawsOut: this.charId === 'watchman_tvman' && this.pWmTvClawsOut,
      jeffreyVoidRemaining: this.charId === 'jeffrey' ? this.pJeffreyVoidTimer : 0,
      jeffreyGlitchScreenTimer: this.charId === 'jeffrey' ? this.pJeffreyGlitchTimer : 0,
      jeffreySubtitles: this.charId === 'jeffrey' && this.pJeffreySubtitlesTimer > 0 ? this.pJeffreySubtitles : '',
      jeffreySubtitlesTimer: this.charId === 'jeffrey' ? this.pJeffreySubtitlesTimer : 0,
      jeffreyClawLasersActive: this.charId === 'jeffrey' && this.pJeffreyClawLasersTimer > 0,
      astroSpeakerAirShotActive: this.charId === 'astro_speakerman' && this.pAstroAirShotTimer > 0,
      astroSpeakerSpeakersDetached: this.charId === 'astro_speakerman' && this.pAstroSpeakersDetached,
      astroSpeakerSpeakerHpLeft:
        this.charId === 'astro_speakerman'
          ? Math.ceil(this.astroSpeakerDrones.find((d) => d.side === 'left')?.hp ?? 0)
          : 0,
      astroSpeakerSpeakerHpRight:
        this.charId === 'astro_speakerman'
          ? Math.ceil(this.astroSpeakerDrones.find((d) => d.side === 'right')?.hp ?? 0)
          : 0,
      astroSpeakerCoreBeamActive: this.charId === 'astro_speakerman' && this.pAstroCoreBeamTimer > 0,
      astroSpeakerSpearMissingRemaining: this.charId === 'astro_speakerman' ? this.pAstroSpearMissingTimer : 0,
      astroSpeakerReflectActive: this.charId === 'astro_speakerman' && this.pAstroReflectActive,
      astroSpeakerReflectCount:
        this.charId === 'astro_speakerman' && this.pAstroReflectActive
          ? this.projectiles.filter((p) => p.astroFrozen).length
          : 0,
      astroSpeakerExecCount: this.charId === 'astro_speakerman' ? this.astroExecAllies.length : 0,
      astroSpeakerExecSubtitles:
        this.charId === 'astro_speakerman' && this.pAstroExecSubtitlesTimer > 0 ? this.pAstroExecSubtitles : '',
      astroSpeakerExecSubtitlesTimer: this.charId === 'astro_speakerman' ? this.pAstroExecSubtitlesTimer : 0,
      astroSpeakerRedScreenTimer: this.charId === 'astro_speakerman' ? this.pAstroRedScreenTimer : 0,
      enemyAcidStacks: this.acidDotStacks.get('main')?.length ?? 0,
      isSandbox: this.isSandboxMode,
      sandboxTimeStopped: this.isSandboxMode && this.sandboxTimeStopped,
      sandboxHasEnemy:
        this.isSandboxMode &&
        this.sandboxEnemyKind !== 'none' &&
        (this.sandboxEnemyKind === 'infinite_enemy'
          ? this.infiniteEnemies.some((e) => e.hp > 0)
          : this.eHp > 0 || (this.allyActive && this.allyHp > 0)),
      doomChoicePending:
        this.isWatchmanActiveBoss() && this.eDoomPhase === 'outro_choice' ? true : undefined,
      cutsceneActive:
        (!this.isPvpMode && (!this.isSandboxMode || isSandboxBoss) && this.enemyId === 'astroufo' && this.eAstroPhase === 'cutscene') ||
        (!this.isPvpMode && (!this.isSandboxMode || isSandboxBoss) && this.enemyId === 'infected_speakerman' && this.eInfectedPhase === 'cutscene') ||
        (!this.isPvpMode && (!this.isSandboxMode || isSandboxBoss) && this.enemyId === 'astroduchess' && this.eDuchessPhase === 'cutscene') ||
        this.isDoomFullCutscene() ||
        this.pBruteCutsceneActive ||
        (this.charId === 'gt5' && this.pGt5MissMeTimer > 0) ||
        (!this.isPvpMode && this.enemyId === 'detainer' && this.eDetainerCutsceneTimer > 0),
      ...(this.isCoopMode
        ? {
            isCoop: true,
            coopAliveCount:
              (!this.coopDowned && this.pHp > 0 ? 1 : 0) +
              Array.from(this.coopPeers.values()).filter((p) => p.alive && p.hp > 0).length,
            coopTotalCount: this.coopPeers.size + 1,
            coopBossMult: this.coopBossHpMult,
            coopDowned: this.coopDowned,
            coopTeammates: Array.from(this.coopPeers.values()).map((p) => ({
              id: p.id,
              name: p.name,
              character: p.character,
              hp: Math.ceil(p.hp),
              maxHp: p.maxHp,
              alive: p.alive && p.hp > 0,
              isHost: p.isHost,
            })),
          }
        : {}),
      damageDealt: Math.round(this.damageDealt),
      elapsedSeconds: this.elapsedSeconds,
    });
  }
}
