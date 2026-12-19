export type CharacterId = 'videotaper' | 'brute' | 'titan' | 'pcman' | 'executioner' | 'tvman' | 'speakerman' | 'injured_tvman' | 'clockman' | 'injured_titan' | 'injured_speakerman' | 'mafia' | 'upgrade_scientist' | 'gt5' | 'drillman' | 'watchman_tvman' | 'jeffrey' | 'astro_speakerman' | 'gt_x18' | 'siren_titan' | 'diego' | 'speaker_carrier' | 'magnet_titan' | 'armored_speakerman';
export type EnemyId = 'gman4' | 'scientist' | 'skull' | 'detainer' | 'astroufo' | 'infected_speakerman' | 'astrojuggernaut' | 'astroduchess' | 'watchman' | 'zombie_utsm' | 'zombie_utvman' | 'astro_carrier' | 'astro_trio';
export type GamePhase = 'MENU' | 'PLAYING' | 'VICTORY' | 'DEFEAT';

export interface SkillDef {
  id: string;
  slot: number;
  name: string;
  shortLabel: string;
  keyHint: string;
  icon: string;
  cooldown: number; // seconds
  color: string;
  englishName?: string;
  damage?: string;
}

export interface CharacterDef {
  id: CharacterId;
  name: string;
  maxHp: number;
  maxShield: number;
  speed: number;
  radius: number;
  accentHex: string;
  accentTailwind: string;
  cardBorderActive: string;
  buttonBg: string;
  coinPrice?: number;
  defaultUnlocked?: boolean;
  promoOnly?: boolean;
  summaryLines: { icon: string; text: string }[];
  skills: SkillDef[];
}

export interface EnemyDef {
  id: EnemyId;
  name: string;
  maxHp: number;
  speed: number;
  radius: number;
  accentHex: string;
  cardBorderActive: string;
  description: string;
  coinReward: number;
  requiresCharId?: CharacterId;
}

export interface HudSnapshot {
  playerName: string;
  playerHp: number;
  playerMaxHp: number;
  playerShield: number;
  playerMaxShield: number;
  playerColor: string;
  bossName: string;
  bossHp: number;
  bossMaxHp: number;
  bossShield?: number;
  bossMaxShield?: number;
  bossColor: string;
  astroCarrierIntroOrangeAlpha?: number;
  cooldowns: number[];
  maxCooldowns: number[];
  activeSkills?: SkillDef[];
  titanBattleMode?: boolean;
  execEnergyBlockActive?: boolean;
  tvmanScreenMode?: 'red' | 'orange' | 'white';
  tvmanSwordLost?: boolean;
  tvmanAbsorbActive?: boolean;
  speakermanCoreLaserActive?: boolean;
  speakermanJetpackActive?: boolean;
  speakermanJetpackInfinite?: boolean;
  injuredAbsorbActive?: boolean;
  injuredHasOrb?: boolean;
  injuredTitanDualLaserActive?: boolean;
  injuredTitanYouAreMineRemaining?: number;
  injuredSpeakermanCoreLaserActive?: boolean;
  injuredSpeakermanRushRemaining?: number;
  injuredSpeakermanSpinRemaining?: number;
  injuredSpeakermanSoundBlastRemaining?: number;
  injuredSpeakermanEyeKnifeStuck?: boolean;
  bruteAssistUsed?: boolean;
  clockmanTimeStopRemaining?: number;
  clockmanShurikenCount?: number;
  mafiaAcidSprayActive?: boolean;
  mafiaLasersActive?: boolean;
  mafiaSpinRemaining?: number;
  upgradeScientistReflectActive?: boolean;
  upgradeScientistReflectCount?: number;
  upgradeScientistLaserActive?: boolean;
  upgradeScientistMafiaCount?: number;
  upgradeScientistSoundBlastRemaining?: number;
  gt5BattleMode?: boolean;
  gt5LaserActive?: boolean;
  gt5InvisibleRemaining?: number;
  gt5ArmsDetached?: boolean;
  gt5ArmHpLeft?: number;
  gt5ArmHpRight?: number;
  gt5DetachedRemaining?: number;
  gt5CutsceneActive?: boolean;
  tvmanCoreChargedRemaining?: number;
  drillBurrowRemaining?: number;
  drillFissureCount?: number;
  wmTvRedScreenRemaining?: number;
  wmTvCoreBeamRemaining?: number;
  wmTvSlamRemaining?: number;
  wmTvClawsOut?: boolean;
  jeffreyVoidRemaining?: number;
  jeffreyGlitchScreenTimer?: number;
  jeffreySubtitles?: string;
  jeffreySubtitlesTimer?: number;
  jeffreyClawLasersActive?: boolean;
  jeffreyCloneCount?: number;
  astroSpeakerAirShotActive?: boolean;
  astroSpeakerSpeakersDetached?: boolean;
  astroSpeakerSpeakerHpLeft?: number;
  astroSpeakerSpeakerHpRight?: number;
  astroSpeakerCoreBeamActive?: boolean;
  astroSpeakerSpearMissingRemaining?: number;
  astroSpeakerReflectActive?: boolean;
  astroSpeakerReflectCount?: number;
  astroSpeakerExecCount?: number;
  astroSpeakerExecSubtitles?: string;
  astroSpeakerExecSubtitlesTimer?: number;
  astroSpeakerRedScreenTimer?: number;
  speakerCarrierLaserActive?: boolean;
  speakerCarrierRedScreenTimer?: number;
  speakerCarrierHealRemaining?: number;
  speakerCarrierWarpUnlocked?: boolean;
  babyJuggSubtitles?: string;
  babyJuggSubtitlesTimer?: number;
  magnetLaserActive?: boolean;
  magnetCoreLaserActive?: boolean;
  armoredCoreLaserActive?: boolean;
  armoredJetpackActive?: boolean;
  armoredJetpackRemaining?: number;
  armoredJetpackInfinite?: boolean;
  armoredSpinRemaining?: number;
  armoredSoundRemaining?: number;
  armoredSpeakersActive?: boolean;
  armoredSpeakersCount?: number;
  armoredSpeakersRemaining?: number;
  armoredCharging?: boolean;
  armoredChargeDamage?: number;
  armoredChargeUncapped?: boolean;
  armoredAllAttacksInFlight?: boolean;
  activeCharId?: CharacterId;
  gtX18MechMode?: boolean;
  gtX18LasersActive?: boolean;
  gtX18EyeLasersActive?: boolean;
  gtX18SprintActive?: boolean;
  gtX18ImGManActive?: boolean;
  canUseGtX18ImGMan?: boolean;
  gtX18Subtitles?: string;
  gtX18SubtitlesTimer?: number;
  gtX18BlackFlickerTimer?: number;
  zombieUtvmanFlickerTimer?: number;
  sirenAbsorbActive?: boolean;
  sirenBlasterActive?: boolean;
  sirenPowerDrainActive?: boolean;
  sirenCoreLaserActive?: boolean;
  sirenArmsDetached?: boolean;
  sirenArmHpLeft?: number;
  sirenArmHpRight?: number;
  sirenGt5DetachedRemaining?: number;
  sirenVoidRemaining?: number;
  sirenGenesisSlots?: Array<string | null>;
  sirenBlasterBoosted?: boolean;
  sirenCopyCooldownMax?: number;
  sirenPendingSteal?: {
    skillId: string;
    skillName: string;
    shortLabel: string;
    accentHex: string;
    description: string;
    sourceName?: string;
    slotOptions: Array<{
      slotIndex: number;
      hudSlotNum: number;
      currentSkillId: string | null;
      currentSkillName: string;
    }>;
  } | null;
  diegoFinisherRedScreenTimer?: number;
  enemyAcidStacks?: number;
  isSandbox?: boolean;
  sandboxTimeStopped?: boolean;
  sandboxHasEnemy?: boolean;
  isInfinite?: boolean;
  infiniteWave?: number;
  infiniteEnemyCount?: number;
  cutsceneActive?: boolean;
  doomChoicePending?: boolean;
  isCoop?: boolean;
  coopAliveCount?: number;
  coopTotalCount?: number;
  coopBossMult?: number;
  coopDowned?: boolean;
  coopTeammates?: Array<{
    id: string;
    name: string;
    character: CharacterId;
    hp: number;
    maxHp: number;
    alive: boolean;
    isHost: boolean;
  }>;
  damageDealt: number;
  elapsedSeconds: number;
}

export interface CoopScoreEntry {
  id: string;
  name: string;
  character: CharacterId;
  damageDealt: number;
  alive: boolean;
  isHost: boolean;
}

export interface BattleResult {
  outcome: 'VICTORY' | 'DEFEAT';
  charId: CharacterId;
  enemyId?: EnemyId;
  pvpOpponentName?: string;
  pvpOpponentCharId?: CharacterId;
  isCoop?: boolean;
  isInfinite?: boolean;
  infiniteWaveReached?: number;
  coopPlayerCount?: number;
  coopBossMult?: number;
  coopScoreboard?: CoopScoreEntry[];
  damageDealt: number;
  elapsedSeconds: number;
  remainingHp: number;
  masteryEarned?: number;
  x18FragmentsWon?: number;
  genesisCoreWon?: boolean;
  doomSecretVictory?: boolean;
}

export interface PvpPlayerInfo {
  id: string;
  name: string;
  character: CharacterId;
  isHost: boolean;
}

export interface PvpRoomSummary {
  code: string;
  hasPassword: boolean;
  host: PvpPlayerInfo;
  guest?: PvpPlayerInfo;
  matchActive: boolean;
}

export type CoopRoomPhase = 'lobby' | 'playing' | 'postmatch';
export type CoopPostChoice = 'rematch' | 'change' | null;
export type CoopGameMode = 'boss' | 'infinite';

export interface CoopPlayerInfo {
  id: string;
  name: string;
  character: CharacterId;
  isHost: boolean;
  postChoice?: CoopPostChoice;
}

export interface CoopRoomSummary {
  code: string;
  hasPassword: boolean;
  bossId: EnemyId;
  mode?: CoopGameMode;
  phase: CoopRoomPhase;
  maxPlayers: number;
  matchSeq: number;
  players: CoopPlayerInfo[];
}

export const COOP_MAX_PLAYERS = 5;

export function getCoopBossMultiplier(playerCount: number): number {
  const clamped = Math.max(1, Math.min(COOP_MAX_PLAYERS, Math.floor(playerCount) || 1));
  return 1 + 0.5 * (clamped - 1);
}
