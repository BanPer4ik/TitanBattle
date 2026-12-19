import { InfiniteEnemyRenderType } from '../canvas/renderSprites';
import { CHARACTERS, ENEMIES } from '../data/roster';
import { CharacterId, EnemyId } from '../types/game';

export type ParsedSandboxCommand =
  | { kind: 'game'; charId: CharacterId }
  | { kind: 'spawn_enemy'; enemyId: EnemyId }
  | { kind: 'spawn_infinite_enemy'; enemyType: InfiniteEnemyRenderType }
  | { kind: 'spawn_dummy' }
  | { kind: 'spawn_hero_dummy'; charId: CharacterId }
  | { kind: 'time'; stopped: boolean }
  | { kind: 'clear' }
  | { kind: 'heal' }
  | { kind: 'help' }
  | { kind: 'error'; message: string };

const CHARACTER_ALIASES: Record<string, CharacterId> = {
  videotaper: 'videotaper',
  'prototype videotaper': 'videotaper',
  taper: 'videotaper',
  'видеотапер': 'videotaper',
  'тапер': 'videotaper',
  'прототип видеотапер': 'videotaper',

  brute: 'brute',
  'prototype brute': 'brute',
  'брут': 'brute',
  'прототип брут': 'brute',

  titan: 'titan',
  'upgrade titan camera man': 'titan',
  'upgrade titan cameraman': 'titan',
  'titan camera man': 'titan',
  'titan cameraman': 'titan',
  cameraman: 'titan',
  'camera man': 'titan',
  utc: 'titan',
  utcm: 'titan',
  'титан камерамен': 'titan',
  'титан камера мен': 'titan',
  'апгрейд титан камерамен': 'titan',
  'апгрейд титан камера мен': 'titan',
  'камерамен': 'titan',

  injured_titan: 'injured_titan',
  'injured titan': 'injured_titan',
  'injured titan camera man': 'injured_titan',
  'injured titan cameraman': 'injured_titan',
  'injured cameraman': 'injured_titan',
  'injured camera man': 'injured_titan',
  'injured utcm': 'injured_titan',
  'injured utc': 'injured_titan',
  itcm: 'injured_titan',
  'раненый титан камерамен': 'injured_titan',
  'раненый титан камера мен': 'injured_titan',
  'раненый камерамен': 'injured_titan',
  'раненый камера мен': 'injured_titan',
  'раненый титан': 'injured_titan',
  'поврежденный титан камерамен': 'injured_titan',
  'поврежденный камерамен': 'injured_titan',

  pcman: 'pcman',
  'pc man': 'pcman',
  'pc man titan': 'pcman',
  pc: 'pcman',
  'пк мен': 'pcman',
  'пкмен': 'pcman',
  'пк мен титан': 'pcman',
  'титан пк': 'pcman',

  executioner: 'executioner',
  'semi titan executioner': 'executioner',
  'полутитан палач': 'executioner',
  'палач': 'executioner',
  'экзекуционер': 'executioner',
  'экзекутор': 'executioner',

  tvman: 'tvman',
  'tv man': 'tvman',
  'upgrade titan tv man': 'tvman',
  'upgrade titan tvman': 'tvman',
  'titan tv man': 'tvman',
  'titan tvman': 'tvman',
  uttv: 'tvman',
  uttvm: 'tvman',
  'тв мен': 'tvman',
  'твмен': 'tvman',
  'титан тв мен': 'tvman',
  'титан твмен': 'tvman',
  'апгрейд титан тв мен': 'tvman',

  speakerman: 'speakerman',
  'speaker man': 'speakerman',
  'upgrade titan speaker man': 'speakerman',
  'upgrade titan speakerman': 'speakerman',
  'titan speaker man': 'speakerman',
  'titan speakerman': 'speakerman',
  utsm: 'speakerman',
  'спикермен': 'speakerman',
  'спикер мен': 'speakerman',
  'титан спикермен': 'speakerman',
  'титан спикер мен': 'speakerman',
  'апгрейд титан спикермен': 'speakerman',

  injured_speakerman: 'injured_speakerman',
  'injured speakerman': 'injured_speakerman',
  'injured speaker man': 'injured_speakerman',
  'injured overloaded': 'injured_speakerman',
  'injured overloaded speakerman': 'injured_speakerman',
  'injured overloaded speaker man': 'injured_speakerman',
  'injured overloaded upgrade titan speaker man': 'injured_speakerman',
  'injured overloaded upgrade titan speakerman': 'injured_speakerman',
  'overloaded speakerman': 'injured_speakerman',
  'overloaded speaker man': 'injured_speakerman',
  'overloaded titan speaker man': 'injured_speakerman',
  'overloaded utsm': 'injured_speakerman',
  'injured utsm': 'injured_speakerman',
  ioutsm: 'injured_speakerman',
  'раненый спикермен': 'injured_speakerman',
  'раненый спикер мен': 'injured_speakerman',
  'перегруженный спикермен': 'injured_speakerman',
  'перегруженный спикер мен': 'injured_speakerman',
  'раненый перегруженный спикермен': 'injured_speakerman',
  'раненый титан спикермен': 'injured_speakerman',
  'перегруженный титан спикермен': 'injured_speakerman',

  injured_tvman: 'injured_tvman',
  'injured tvman': 'injured_tvman',
  'injured tv man': 'injured_tvman',
  'injured upgrade titan tv man': 'injured_tvman',
  'injured upgrade titan tvman': 'injured_tvman',
  injured: 'injured_tvman',
  'раненый тв мен': 'injured_tvman',
  'раненый твмен': 'injured_tvman',
  'раненый титан тв мен': 'injured_tvman',
  'поврежденный тв мен': 'injured_tvman',

  clockman: 'clockman',
  'clock man': 'clockman',
  'titan clock man': 'clockman',
  'titan clockman': 'clockman',
  clock: 'clockman',
  'клок': 'clockman',
  'клокмен': 'clockman',
  'клок мен': 'clockman',
  'титан клокмен': 'clockman',
  'титан клок мен': 'clockman',
  'клок титан': 'clockman',
  'часовщик': 'clockman',

  mafia: 'mafia',
  'semi titan mafia': 'mafia',
  'mafia toilet': 'mafia',
  'mafia mutant': 'mafia',
  'мафия': 'mafia',
  'полутитан мафия': 'mafia',
  'семи титан мафия': 'mafia',

  upgrade_scientist: 'upgrade_scientist',
  'upgrade skibidi scientis': 'upgrade_scientist',
  'upgrade skibidi scientist': 'upgrade_scientist',
  'upgrade scientist': 'upgrade_scientist',
  'skibidi scientis': 'upgrade_scientist',
  'skibidi scientist': 'upgrade_scientist',
  'улучшенный скибиди ученый': 'upgrade_scientist',
  'улучшенный скибиди учёный': 'upgrade_scientist',
  'апгрейд скибиди ученый': 'upgrade_scientist',
  'апгрейд скибиди учёный': 'upgrade_scientist',
  'скибиди ученый': 'upgrade_scientist',
  'скибиди учёный': 'upgrade_scientist',
  'ученый титан': 'upgrade_scientist',
  usc: 'upgrade_scientist',

  gt5: 'gt5',
  'g t 5': 'gt5',
  'g t 5 0': 'gt5',
  'g 5': 'gt5',
  'g 5 0': 'gt5',
  gman5: 'gt5',
  'g man 5': 'gt5',
  'g man 5 0': 'gt5',
  'g toilet 5': 'gt5',
  'g toilet 5 0': 'gt5',
  'джимен 5': 'gt5',
  'джимен 5 0': 'gt5',
  'джи мен 5': 'gt5',
  'дж 5': 'gt5',
  'дж 5 0': 'gt5',

  drillman: 'drillman',
  'semi titan drill man': 'drillman',
  'semi titan drillman': 'drillman',
  'titan drill man': 'drillman',
  'titan drillman': 'drillman',
  'drill man': 'drillman',
  drill: 'drillman',
  'семи титан дрилл мен': 'drillman',
  'полутитан дрилл мен': 'drillman',
  'полутитан дриллмен': 'drillman',
  'титан дрилл мен': 'drillman',
  'титан дриллмен': 'drillman',
  'титан дрилл': 'drillman',
  'дрилл мен': 'drillman',
  'дриллмен': 'drillman',
  'дрилл': 'drillman',
  'сверло': 'drillman',

  watchman_tvman: 'watchman_tvman',
  'watch man of tv man': 'watchman_tvman',
  'watchman of tv man': 'watchman_tvman',
  'watchman of tvman': 'watchman_tvman',
  'watch man tv man': 'watchman_tvman',
  'watchman tv man': 'watchman_tvman',
  'watchman tvman': 'watchman_tvman',
  wmtv: 'watchman_tvman',
  'вочмен тв мен': 'watchman_tvman',
  'вотчмен тв мен': 'watchman_tvman',
  'вотчмен твмен': 'watchman_tvman',
  'вотчмен оф тв мен': 'watchman_tvman',
  'страж тв': 'watchman_tvman',

  jeffrey: 'jeffrey',
  jeff: 'jeffrey',
  'джеффри': 'jeffrey',
  'джефф': 'jeffrey',

  astro_speakerman: 'astro_speakerman',
  'astro speakerman': 'astro_speakerman',
  'astro speaker man': 'astro_speakerman',
  'astro titan speakerman': 'astro_speakerman',
  'astro titan speaker man': 'astro_speakerman',
  atsm: 'astro_speakerman',
  'астро спикермен': 'astro_speakerman',
  'астро спикер мен': 'astro_speakerman',
  'астро титан спикермен': 'astro_speakerman',
  'астро титан спикер мен': 'astro_speakerman',

  gt_x18: 'gt_x18',
  'gt x18': 'gt_x18',
  'g t x18': 'gt_x18',
  'g t x 18': 'gt_x18',
  x18: 'gt_x18',
  'х18': 'gt_x18',
  'гт х18': 'gt_x18',
  'джимен х18': 'gt_x18',

  siren_titan: 'siren_titan',
  'siren titan': 'siren_titan',
  siren: 'siren_titan',
  'сирен титан': 'siren_titan',
  'сирен': 'siren_titan',
  'титан сирен': 'siren_titan',

  diego: 'diego',
  'диего': 'diego',

  speaker_carrier: 'speaker_carrier',
  'speaker carrier': 'speaker_carrier',
  carrier: 'speaker_carrier',
  'спикер кэрриер': 'speaker_carrier',
  'спикер кэриер': 'speaker_carrier',
  'носитель спикеров': 'speaker_carrier',

  magnet_titan: 'magnet_titan',
  'magnet man titan': 'magnet_titan',
  'magnet titan': 'magnet_titan',
  magnet: 'magnet_titan',
  'магнит': 'magnet_titan',
  'магнит мен': 'magnet_titan',
  'магнит титан': 'magnet_titan',
  'магнет мен титан': 'magnet_titan',

  armored_speakerman: 'armored_speakerman',
  'armored upgrade titan speaker man': 'armored_speakerman',
  'armored upgrade titan speakerman': 'armored_speakerman',
  'armored titan speaker man': 'armored_speakerman',
  'armored titan speakerman': 'armored_speakerman',
  'armored speakerman': 'armored_speakerman',
  'armored utsm': 'armored_speakerman',
  autsm: 'armored_speakerman',
  'бронированный спикермен': 'armored_speakerman',
  'бронированный титан спикермен': 'armored_speakerman',
  'бронированный апгрейд титан спикермен': 'armored_speakerman',
  'арморед спикермен': 'armored_speakerman',
  'арморед': 'armored_speakerman',
};

const ENEMY_ALIASES: Record<string, EnemyId> = {
  gman4: 'gman4',
  gman: 'gman4',
  'g man': 'gman4',
  'g man 4': 'gman4',
  'g man 4 0': 'gman4',
  'g toilet': 'gman4',
  'g toilet 4': 'gman4',
  'g toilet 4 0': 'gman4',
  gt4: 'gman4',
  'джимен': 'gman4',
  'джи мен': 'gman4',
  'гмен': 'gman4',

  scientist: 'scientist',
  'scientist toilet': 'scientist',
  'chief scientist': 'scientist',
  'ученый': 'scientist',
  'учёный': 'scientist',
  'саентист': 'scientist',

  skull: 'skull',
  'skull toilet': 'skull',
  'череп': 'skull',
  'скулл': 'skull',

  detainer: 'detainer',
  deteiner: 'detainer',
  'astro detainer': 'detainer',
  'astro deteiner': 'detainer',
  'детейнер': 'detainer',
  'астро детейнер': 'detainer',

  astroufo: 'astroufo',
  'astro ufo': 'astroufo',
  ufo: 'astroufo',
  overseer: 'astroufo',
  assailant: 'astroufo',
  'уфо': 'astroufo',
  'астро уфо': 'astroufo',
  'нло': 'astroufo',

  astrojuggernaut: 'astrojuggernaut',
  'astro juggernaut': 'astrojuggernaut',
  juggernaut: 'astrojuggernaut',
  jugg: 'astrojuggernaut',
  'джаггернаут': 'astrojuggernaut',
  'астро джаггернаут': 'astrojuggernaut',
  'джага': 'astrojuggernaut',

  astroduchess: 'astroduchess',
  'astro duchess': 'astroduchess',
  duchess: 'astroduchess',
  'астро дюшес': 'astroduchess',
  'дюшес': 'astroduchess',
  'герцогиня': 'astroduchess',
  'астро герцогиня': 'astroduchess',

  watchman: 'watchman',
  'watch man': 'watchman',
  'watch man of doom': 'watchman',
  'watchman of doom': 'watchman',
  doom: 'watchman',
  wod: 'watchman',
  'дум': 'watchman',
  'вотчмен': 'watchman',
  'вотчмен оф дум': 'watchman',
  'страж рока': 'watchman',

  infected_speakerman: 'infected_speakerman',
  'infected speakerman': 'infected_speakerman',
  'infected titan speakerman': 'infected_speakerman',
  'infected upgrade titan speaker man': 'infected_speakerman',
  'injected titan speakerman': 'infected_speakerman',
  'injected speakerman': 'infected_speakerman',
  infected: 'infected_speakerman',
  'зараженный спикермен': 'infected_speakerman',
  'заражённый спикермен': 'infected_speakerman',
  'инфектед': 'infected_speakerman',

  zombie_utsm: 'zombie_utsm',
  'zombie utsm': 'zombie_utsm',
  'zombie speakerman': 'zombie_utsm',
  'зомби спикермен': 'zombie_utsm',

  zombie_utvman: 'zombie_utvman',
  'zombie utvman': 'zombie_utvman',
  'zombie upgrade titan tv man': 'zombie_utvman',
  'zombie tv': 'zombie_utvman',
  'zombie tvman': 'zombie_utvman',
  'зомби тв': 'zombie_utvman',
  'зомби твмен': 'zombie_utvman',
  'зомби титан тв': 'zombie_utvman',

  astro_carrier: 'astro_carrier',
  'astro carrier': 'astro_carrier',
  astrocarrier: 'astro_carrier',
  'астро карриер': 'astro_carrier',
  'астро кэриер': 'astro_carrier',

  astro_trio: 'astro_trio',
  'astro trio': 'astro_trio',
  astrotrio: 'astro_trio',
  'астро трио': 'astro_trio',
};

export interface InfiniteSandboxEnemyEntry {
  cmdId: string;
  enemyType: InfiniteEnemyRenderType;
  label: string;
}

export const INFINITE_SANDBOX_ENEMIES: InfiniteSandboxEnemyEntry[] = [
  { cmdId: 'skibidi_human', enemyType: 'skibidi_human', label: 'Skibidi Human (50 HP)' },
  { cmdId: 'giant_skibidi', enemyType: 'giant_skibidi', label: 'Giant Skibidi Human (400 HP)' },
  { cmdId: 'large_rocket', enemyType: 'large_rocket', label: 'Large Rocket Skibidi (375 HP)' },
  { cmdId: 'triple_skibidi', enemyType: 'triple_skibidi', label: 'Triple Skibidi Human (900 HP)' },
  { cmdId: 'g_t_1', enemyType: 'g_t_1', label: 'G-T 1.0 (750 HP)' },
  { cmdId: 'g_t_3', enemyType: 'g_t_3', label: 'G-T 3.0 (1000 HP)' },
  { cmdId: 'inf_infected', enemyType: 'infected_speakerman', label: 'Infected Speaker (Inf, 1350 HP)' },
  { cmdId: 'inf_skull', enemyType: 'skull', label: 'Skibidi Scull (Inf, 675 HP)' },
  { cmdId: 'inf_gt4', enemyType: 'gman4', label: 'G-T 4.0 (Inf, 1475 HP)' },
  { cmdId: 'inf_scientist', enemyType: 'scientist', label: 'Skibidi Scientis (Inf, 1750 HP)' },
  { cmdId: 'inf_juggernaut', enemyType: 'astrojuggernaut', label: 'Astro Juggernaut (Inf, 2700 HP)' },
  { cmdId: 'inf_duchess', enemyType: 'astroduchess', label: 'Astro Duchess (Inf, 1750 HP)' },
  { cmdId: 'inf_detainer', enemyType: 'detainer', label: 'Astro Detainer (Inf, 1050 HP)' },
  { cmdId: 'inf_astroufo', enemyType: 'astroufo', label: 'Astro UFO (Inf, 800 HP)' },
  { cmdId: 'inf_watchman', enemyType: 'watchman', label: 'Watch Man Of Doom (Inf, 8000 HP)' },
];

export const INFINITE_ENEMY_LABELS: Record<InfiniteEnemyRenderType, string> = {
  skibidi_human: 'Skibidi Human',
  giant_skibidi: 'Giant Skibidi Human',
  large_rocket: 'Large Rocket Skibidi',
  triple_skibidi: 'Triple Skibidi Human',
  g_t_1: 'G-T 1.0',
  g_t_3: 'G-T 3.0',
  infected_speakerman: 'Infected Titan Speaker Man (Infinite)',
  skull: 'Skibidi Scull (Infinite)',
  gman4: 'G-T 4.0 (Infinite)',
  scientist: 'Skibidi Scientis (Infinite)',
  astrojuggernaut: 'Astro Juggernaut (Infinite)',
  astroduchess: 'Astro Duchess (Infinite)',
  astroufo: 'Astro UFO (Infinite)',
  detainer: 'Astro Detainer (Infinite)',
  watchman: 'Watch Man Of Doom (Infinite)',
  zombie_utsm: 'Zombie UTSM (Infinite)',
};

const INFINITE_ENEMY_ALIASES: Record<string, InfiniteEnemyRenderType> = {
  zombie_utsm: 'zombie_utsm',
  zombie: 'zombie_utsm',
  'зомби': 'zombie_utsm',
  'зомби спикермен': 'zombie_utsm',
  astroduchess: 'astroduchess',
  duchess: 'astroduchess',
  'герцогиня': 'astroduchess',
  'астро герцогиня': 'astroduchess',
  astroufo: 'astroufo',
  ufo: 'astroufo',
  'нло': 'astroufo',
  'астро нло': 'astroufo',
  detainer: 'detainer',
  'дитейнер': 'detainer',
  'детэйнер': 'detainer',
  watchman: 'watchman',
  'ватчман': 'watchman',
  'вотчман': 'watchman',
  'watch man': 'watchman',
  'skibidi human': 'skibidi_human',
  skibidihuman: 'skibidi_human',
  human: 'skibidi_human',
  skibidi: 'skibidi_human',
  'скибиди хуман': 'skibidi_human',
  'обычный скибиди': 'skibidi_human',
  'хуман': 'skibidi_human',

  'giant skibidi': 'giant_skibidi',
  'giant skibidi human': 'giant_skibidi',
  giantskibidi: 'giant_skibidi',
  giant: 'giant_skibidi',
  'гигант скибиди': 'giant_skibidi',
  'гигантский скибиди': 'giant_skibidi',
  'гигант': 'giant_skibidi',

  'large rocket': 'large_rocket',
  'large rocket skibidi': 'large_rocket',
  'rocket skibidi': 'large_rocket',
  largerocket: 'large_rocket',
  rocket: 'large_rocket',
  'ракетчик': 'large_rocket',
  'большой ракетчик': 'large_rocket',
  'ракетный скибиди': 'large_rocket',

  'triple skibidi': 'triple_skibidi',
  'triple skibidi human': 'triple_skibidi',
  tripleskibidi: 'triple_skibidi',
  triple: 'triple_skibidi',
  'тройной скибиди': 'triple_skibidi',
  'трипл скибиди': 'triple_skibidi',
  'трипл': 'triple_skibidi',

  'g t 1': 'g_t_1',
  'g t 1 0': 'g_t_1',
  gt1: 'g_t_1',
  'gt 1': 'g_t_1',
  'gt 1 0': 'g_t_1',
  gman1: 'g_t_1',
  'g man 1': 'g_t_1',
  'g man 1 0': 'g_t_1',
  'g toilet 1': 'g_t_1',
  'g toilet 1 0': 'g_t_1',
  'джимен 1': 'g_t_1',
  'джимен 1 0': 'g_t_1',

  'g t 3': 'g_t_3',
  'g t 3 0': 'g_t_3',
  gt3: 'g_t_3',
  'gt 3': 'g_t_3',
  'gt 3 0': 'g_t_3',
  gman3: 'g_t_3',
  'g man 3': 'g_t_3',
  'g man 3 0': 'g_t_3',
  'g toilet 3': 'g_t_3',
  'g toilet 3 0': 'g_t_3',
  'джимен 3': 'g_t_3',
  'джимен 3 0': 'g_t_3',

  'inf infected': 'infected_speakerman',
  'infinite infected': 'infected_speakerman',
  'infinite infected speakerman': 'infected_speakerman',
  'inf infected speakerman': 'infected_speakerman',

  'inf skull': 'skull',
  'infinite skull': 'skull',
  'inf scull': 'skull',
  'infinite scull': 'skull',

  'inf gt4': 'gman4',
  'inf gman4': 'gman4',
  'inf gman': 'gman4',
  'infinite gt4': 'gman4',
  'infinite gman': 'gman4',
  'infinite g t 4': 'gman4',

  'inf scientist': 'scientist',
  'infinite scientist': 'scientist',
  'infinite scientis': 'scientist',
  'inf scientis': 'scientist',

  'inf juggernaut': 'astrojuggernaut',
  'inf astrojuggernaut': 'astrojuggernaut',
  'infinite juggernaut': 'astrojuggernaut',
  'infinite astro juggernaut': 'astrojuggernaut',
};

const DUMMY_ALIASES = new Set([
  'dummy',
  'думи',
  'дамми',
  'думми',
  'манекен',
  'болванка',
  'кукла',
]);

function normalizeArg(raw: string): string {
  return raw
    .trim()
    .replace(/^['"«»„“”`()]+|['"«»„“”`()]+$/g, '')
    .toLowerCase()
    .replace(/[._-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function resolveCharacterArg(raw: string): CharacterId | null {
  const clean = normalizeArg(raw);
  if (!clean) return null;
  if (CHARACTER_ALIASES[clean]) return CHARACTER_ALIASES[clean];
  const under = clean.replace(/\s+/g, '_');
  if (under in CHARACTERS) return under as CharacterId;

  // Partial name match across roster (prefer more specific names like injured_tvman first)
  const ids = Object.keys(CHARACTERS) as CharacterId[];
  const ordered = [...ids].sort((a, b) => CHARACTERS[b].name.length - CHARACTERS[a].name.length);
  for (const id of ordered) {
    const full = normalizeArg(CHARACTERS[id].name);
    if (full === clean) return id;
  }
  if (clean.length >= 3) {
    const matches = ordered.filter(
      (id) => id.includes(under) || normalizeArg(CHARACTERS[id].name).includes(clean)
    );
    if (matches.length === 1) return matches[0];
  }
  return null;
}

export type ResolvedSpawnTarget =
  | { type: 'dummy' }
  | { type: 'boss'; enemyId: EnemyId }
  | { type: 'infinite'; enemyType: InfiniteEnemyRenderType };

export function resolveEnemyArg(raw: string): ResolvedSpawnTarget | null {
  const clean = normalizeArg(raw);
  if (!clean) return null;
  if (DUMMY_ALIASES.has(clean)) return { type: 'dummy' };
  if (INFINITE_ENEMY_ALIASES[clean]) {
    return { type: 'infinite', enemyType: INFINITE_ENEMY_ALIASES[clean] };
  }
  const under = clean.replace(/\s+/g, '_');
  const infMatch = INFINITE_SANDBOX_ENEMIES.find((item) => item.cmdId === under);
  if (infMatch) {
    return { type: 'infinite', enemyType: infMatch.enemyType };
  }
  if (ENEMY_ALIASES[clean]) return { type: 'boss', enemyId: ENEMY_ALIASES[clean] };
  const compact = clean.replace(/\s+/g, '');
  if (compact in ENEMIES) return { type: 'boss', enemyId: compact as EnemyId };

  const ids = Object.keys(ENEMIES) as EnemyId[];
  for (const id of ids) {
    if (normalizeArg(ENEMIES[id].name) === clean) return { type: 'boss', enemyId: id };
  }
  if (clean.length >= 3) {
    const bossMatches = ids.filter(
      (id) => id.includes(compact) || normalizeArg(ENEMIES[id].name).includes(clean)
    );
    const infMatches = INFINITE_SANDBOX_ENEMIES.filter(
      (item) => item.cmdId.includes(under) || normalizeArg(item.label).includes(clean)
    );
    if (bossMatches.length === 1 && infMatches.length === 0) {
      return { type: 'boss', enemyId: bossMatches[0] };
    }
    if (infMatches.length === 1 && bossMatches.length === 0) {
      return { type: 'infinite', enemyType: infMatches[0].enemyType };
    }
  }
  return null;
}

export function parseSandboxCommand(input: string): ParsedSandboxCommand {
  const trimmed = String(input || '').trim();
  if (!trimmed) {
    return { kind: 'error', message: 'Введите команду (например: /spawn dummy)' };
  }

  const normalizedStart = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  const match = normalizedStart.match(/^\/([a-zA-Zа-яА-ЯёЁ]+)(?:\s+([\s\S]*))?$/);
  if (!match) {
    return { kind: 'error', message: 'Неизвестный формат. Нажмите «?» чтобы увидеть все команды.' };
  }

  const cmd = match[1].toLowerCase();
  const arg = (match[2] || '').trim();

  if (cmd === 'game' || cmd === 'char' || cmd === 'hero') {
    if (!arg) {
      return { kind: 'error', message: 'Укажите персонажа: /game "Titan Clock Man" (или /game clockman)' };
    }
    const charId = resolveCharacterArg(arg);
    if (!charId) {
      return { kind: 'error', message: `Персонаж «${arg}» не найден. Нажмите «?» для списка.` };
    }
    return { kind: 'game', charId };
  }

  if (cmd === 'spawn') {
    if (!arg) {
      return { kind: 'error', message: 'Укажите врага: /spawn dummy, /spawn "G-Toilet 4.0" или /spawn gt3' };
    }
    const target = resolveEnemyArg(arg);
    if (!target) {
      return { kind: 'error', message: `Враг «${arg}» не найден. Нажмите «?» чтобы увидеть всех врагов.` };
    }
    if (target.type === 'dummy') {
      return { kind: 'spawn_dummy' };
    }
    if (target.type === 'infinite') {
      return { kind: 'spawn_infinite_enemy', enemyType: target.enemyType };
    }
    return { kind: 'spawn_enemy', enemyId: target.enemyId };
  }

  if (cmd === 'dummy') {
    if (!arg) {
      return { kind: 'spawn_dummy' };
    }
    const clean = normalizeArg(arg);
    if (DUMMY_ALIASES.has(clean)) {
      return { kind: 'spawn_dummy' };
    }
    const charId = resolveCharacterArg(arg);
    if (!charId) {
      return { kind: 'error', message: `Персонаж «${arg}» не найден. Пример: /dummy titan` };
    }
    return { kind: 'spawn_hero_dummy', charId };
  }

  if (cmd === 'time') {
    const mode = normalizeArg(arg);
    if (mode === 'stop' || mode === 'freeze' || mode === 'off' || mode === 'стоп') {
      return { kind: 'time', stopped: true };
    }
    if (
      mode === 'restore' ||
      mode === 'resume' ||
      mode === 'start' ||
      mode === 'on' ||
      mode === 'unstop' ||
      mode === 'вернуть' ||
      mode === 'возобновить'
    ) {
      return { kind: 'time', stopped: false };
    }
    return { kind: 'error', message: 'Используйте: /time stop или /time restore' };
  }

  if (cmd === 'clear' || cmd === 'kill' || cmd === 'clean') {
    return { kind: 'clear' };
  }

  if (cmd === 'heal' || cmd === 'hp' || cmd === 'cd') {
    return { kind: 'heal' };
  }

  if (cmd === 'help' || cmd === 'commands' || cmd === 'cmd') {
    return { kind: 'help' };
  }

  return { kind: 'error', message: `Неизвестная команда /${cmd}. Нажмите «?» для списка.` };
}

export interface SandboxCommandDoc {
  syntax: string;
  description: string;
  example: string;
  colorClass: string;
}

export const SANDBOX_COMMAND_DOCS: SandboxCommandDoc[] = [
  {
    syntax: '/game "название персонажа"',
    description: 'Превратиться в любого персонажа (можно без кавычек и даже закрытых героев).',
    example: '/game "Titan Clock Man"',
    colorClass: 'text-amber-300 border-amber-500/40',
  },
  {
    syntax: '/spawn "название врага"',
    description: 'Заспавнить любого босса, врага из бесконечного режима (можно несколько подряд) или dummy.',
    example: '/spawn gt3',
    colorClass: 'text-rose-300 border-rose-500/40',
  },
  {
    syntax: '/time stop  |  /time restore',
    description: 'Остановить или вернуть время для врагов (как Тайм стоп у Titan Clock Man).',
    example: '/time stop',
    colorClass: 'text-slate-200 border-slate-400/50',
  },
  {
    syntax: '/dummy "название персонажа"',
    description: 'Заспавнить манекен со скином и HP выбранного персонажа (не атакует и не двигается).',
    example: '/dummy tvman',
    colorClass: 'text-teal-300 border-teal-500/40',
  },
  {
    syntax: '/clear  |  /heal',
    description: 'Убрать врага с арены (/clear) или восстановить себе HP, щит и КД (/heal).',
    example: '/clear',
    colorClass: 'text-emerald-300 border-emerald-500/40',
  },
];
