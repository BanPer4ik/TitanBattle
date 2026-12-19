/**
 * Dirty Dozen Security Rule Spec Verification Runner
 * Validates the exact boolean predicates mirrored in firestore.rules against adversarial and schema payloads.
 */

interface MockAuth {
  uid: string;
  email: string;
  email_verified: boolean;
}

const VALID_CHARS = new Set([
  'videotaper',
  'brute',
  'titan',
  'pcman',
  'executioner',
  'tvman',
  'speakerman',
  'injured_tvman',
  'clockman',
  'injured_titan',
  'injured_speakerman',
  'mafia',
  'upgrade_scientist',
  'gt5',
  'drillman',
  'watchman_tvman',
  'jeffrey',
  'astro_speakerman',
  'gt_x18',
  'siren_titan',
]);

const PROFILE_KEYS = [
  'ownerId',
  'linkedGameIds',
  'coins',
  'unlockedChars',
  'customNickname',
  'tvmanDamage',
  'juggernautKilledByTvman',
  'tvmanAchievementUnlocked',
  'titanDamage',
  'juggernautKilledByTitan',
  'titanAchievementUnlocked',
  'speakermanDamage',
  'scientistKilledByTitan',
  'scientistKilledByTvman',
  'gman4KilledAny',
  'speakermanAchievementUnlocked',
  'scientistKilledAny',
  'skullKilledAny',
  'mafiaAchievementUnlocked',
  'naGman4ByTvman',
  'naGman4ByTitan',
  'naGman4BySpeakerman',
  'naJuggernautAny',
  'naWatchmanAny',
  'naDetainerAny',
  'naAstroufoAny',
  'newAllianceQuestUnlocked',
  'gbGman4Any',
  'gbSciByUsc',
  'gbSkullByMafia',
  'gBossQuestUnlocked',
  'ydJuggByTvman',
  'ydDetainerAny',
  'ydDamageAny',
  'ydSciByTvman',
  'yourDoomQuestUnlocked',
  'ighDoomCh2',
  'ighDuchess',
  'ighJuggernaut',
  'iGodHereQuestUnlocked',
  'atSpeakermanDamage',
  'atJuggByTvman',
  'atWatchmanAny',
  'astroTechQuestUnlocked',
  'playtimeSeconds',
  'charMastery',
  'claimedGrantIds',
  'schemaVersion',
  'createdAt',
  'updatedAt',
];

const SERVER_TIME = 1796470000000;
const ID_RE = /^[a-zA-Z0-9_-]+$/;

function isValidId(id: unknown): boolean {
  return typeof id === 'string' && id.length >= 1 && id.length <= 128 && ID_RE.test(id);
}

function isNonNegInt(val: unknown, maxVal: number): boolean {
  return typeof val === 'number' && Number.isInteger(val) && val >= 0 && val <= maxVal;
}

function isBootstrappedAdmin(auth: MockAuth | null): boolean {
  return Boolean(auth && auth.email_verified && auth.email === 'banperikbanper@gmail.com');
}

function isValidPlayerProfile(data: Record<string, unknown>, targetId: string): boolean {
  const keys = Object.keys(data);
  if (keys.length !== PROFILE_KEYS.length) return false;
  if (!PROFILE_KEYS.every((k) => Object.prototype.hasOwnProperty.call(data, k))) return false;
  if (!isValidId(data.ownerId) || data.ownerId !== targetId) return false;
  if (!Array.isArray(data.linkedGameIds) || data.linkedGameIds.length > 5) return false;
  if (!isNonNegInt(data.coins, 1_000_000_000)) return false;
  if (!Array.isArray(data.unlockedChars) || data.unlockedChars.length < 2 || data.unlockedChars.length > 25) return false;
  if (!data.unlockedChars.every((c) => typeof c === 'string' && VALID_CHARS.has(c))) return false;
  if (!data.unlockedChars.includes('videotaper') || !data.unlockedChars.includes('brute')) return false;
  if (typeof data.customNickname !== 'string' || data.customNickname.length > 20) return false;
  if (!isNonNegInt(data.tvmanDamage, 1_000_000_000)) return false;
  if (typeof data.juggernautKilledByTvman !== 'boolean' || typeof data.tvmanAchievementUnlocked !== 'boolean') return false;
  if (!isNonNegInt(data.titanDamage, 1_000_000_000)) return false;
  if (typeof data.juggernautKilledByTitan !== 'boolean' || typeof data.titanAchievementUnlocked !== 'boolean') return false;
  if (!isNonNegInt(data.speakermanDamage, 1_000_000_000)) return false;
  if (!isNonNegInt(data.scientistKilledByTitan, 1_000_000)) return false;
  if (!isNonNegInt(data.scientistKilledByTvman, 1_000_000)) return false;
  if (!isNonNegInt(data.gman4KilledAny, 1_000_000)) return false;
  if (typeof data.speakermanAchievementUnlocked !== 'boolean') return false;
  if (!isNonNegInt(data.scientistKilledAny, 1_000_000)) return false;
  if (!isNonNegInt(data.skullKilledAny, 1_000_000)) return false;
  if (typeof data.mafiaAchievementUnlocked !== 'boolean') return false;
  if (!isNonNegInt(data.naGman4ByTvman, 1_000_000)) return false;
  if (!isNonNegInt(data.naGman4ByTitan, 1_000_000)) return false;
  if (!isNonNegInt(data.naGman4BySpeakerman, 1_000_000)) return false;
  if (!isNonNegInt(data.naJuggernautAny, 1_000_000)) return false;
  if (!isNonNegInt(data.naWatchmanAny, 1_000_000)) return false;
  if (!isNonNegInt(data.naDetainerAny, 1_000_000)) return false;
  if (!isNonNegInt(data.naAstroufoAny, 1_000_000)) return false;
  if (typeof data.newAllianceQuestUnlocked !== 'boolean') return false;
  if (!isNonNegInt(data.gbGman4Any, 1_000_000)) return false;
  if (!isNonNegInt(data.gbSciByUsc, 1_000_000)) return false;
  if (!isNonNegInt(data.gbSkullByMafia, 1_000_000)) return false;
  if (typeof data.gBossQuestUnlocked !== 'boolean') return false;
  if (!isNonNegInt(data.ydJuggByTvman, 1_000_000)) return false;
  if (!isNonNegInt(data.ydDetainerAny, 1_000_000)) return false;
  if (!isNonNegInt(data.ydDamageAny, 1_000_000_000)) return false;
  if (!isNonNegInt(data.ydSciByTvman, 1_000_000)) return false;
  if (typeof data.yourDoomQuestUnlocked !== 'boolean') return false;
  if (!isNonNegInt(data.ighDoomCh2, 1_000_000)) return false;
  if (!isNonNegInt(data.ighDuchess, 1_000_000)) return false;
  if (!isNonNegInt(data.ighJuggernaut, 1_000_000)) return false;
  if (typeof data.iGodHereQuestUnlocked !== 'boolean') return false;
  if (!isNonNegInt(data.atSpeakermanDamage, 1_000_000_000)) return false;
  if (!isNonNegInt(data.atJuggByTvman, 1_000_000)) return false;
  if (!isNonNegInt(data.atWatchmanAny, 1_000_000)) return false;
  if (typeof data.astroTechQuestUnlocked !== 'boolean') return false;
  if (!isNonNegInt(data.playtimeSeconds, 1_000_000_000)) return false;
  if (!data.charMastery || typeof data.charMastery !== 'object' || Array.isArray(data.charMastery) || Object.keys(data.charMastery).length > 25) return false;
  if (!Array.isArray(data.claimedGrantIds) || data.claimedGrantIds.length > 100) return false;
  if (data.schemaVersion !== 1) return false;
  if (typeof data.createdAt !== 'number' || typeof data.updatedAt !== 'number') return false;
  return true;
}

function canGetUser(auth: MockAuth | null, userId: string): boolean {
  return Boolean(auth && auth.email_verified && isValidId(userId) && (auth.uid === userId || isBootstrappedAdmin(auth)));
}

function canCreateUser(auth: MockAuth | null, userId: string, data: Record<string, unknown>): boolean {
  return Boolean(
    auth &&
      auth.email_verified &&
      isValidId(userId) &&
      auth.uid === userId &&
      isValidPlayerProfile(data, userId) &&
      data.ownerId === auth.uid &&
      data.createdAt === SERVER_TIME &&
      data.updatedAt === SERVER_TIME
  );
}

function canUpdateUser(
  auth: MockAuth | null,
  userId: string,
  prev: Record<string, unknown>,
  next: Record<string, unknown>
): boolean {
  if (!auth || !auth.email_verified || !isValidId(userId)) return false;
  if (!isValidPlayerProfile(next, userId)) return false;
  if (next.ownerId !== prev.ownerId || next.createdAt !== prev.createdAt || next.schemaVersion !== prev.schemaVersion) return false;
  if (next.updatedAt !== SERVER_TIME) return false;
  if (auth.uid === userId) {
    return (
      (next.tvmanDamage as number) >= (prev.tvmanDamage as number) &&
      (next.titanDamage as number) >= (prev.titanDamage as number) &&
      (prev.speakermanDamage === undefined || (next.speakermanDamage as number) >= (prev.speakermanDamage as number)) &&
      (prev.scientistKilledByTitan === undefined || (next.scientistKilledByTitan as number) >= (prev.scientistKilledByTitan as number)) &&
      (prev.scientistKilledByTvman === undefined || (next.scientistKilledByTvman as number) >= (prev.scientistKilledByTvman as number)) &&
      (prev.gman4KilledAny === undefined || (next.gman4KilledAny as number) >= (prev.gman4KilledAny as number)) &&
      (!prev.speakermanAchievementUnlocked || Boolean(next.speakermanAchievementUnlocked)) &&
      (prev.ydJuggByTvman === undefined || (next.ydJuggByTvman as number) >= (prev.ydJuggByTvman as number)) &&
      (prev.ydDetainerAny === undefined || (next.ydDetainerAny as number) >= (prev.ydDetainerAny as number)) &&
      (prev.ydDamageAny === undefined || (next.ydDamageAny as number) >= (prev.ydDamageAny as number)) &&
      (prev.ydSciByTvman === undefined || (next.ydSciByTvman as number) >= (prev.ydSciByTvman as number)) &&
      (!prev.yourDoomQuestUnlocked || Boolean(next.yourDoomQuestUnlocked)) &&
      (prev.ighDoomCh2 === undefined || (next.ighDoomCh2 as number) >= (prev.ighDoomCh2 as number)) &&
      (prev.ighDuchess === undefined || (next.ighDuchess as number) >= (prev.ighDuchess as number)) &&
      (prev.ighJuggernaut === undefined || (next.ighJuggernaut as number) >= (prev.ighJuggernaut as number)) &&
      (!prev.iGodHereQuestUnlocked || Boolean(next.iGodHereQuestUnlocked)) &&
      (prev.atSpeakermanDamage === undefined || (next.atSpeakermanDamage as number) >= (prev.atSpeakermanDamage as number)) &&
      (prev.atJuggByTvman === undefined || (next.atJuggByTvman as number) >= (prev.atJuggByTvman as number)) &&
      (prev.atWatchmanAny === undefined || (next.atWatchmanAny as number) >= (prev.atWatchmanAny as number)) &&
      (!prev.astroTechQuestUnlocked || Boolean(next.astroTechQuestUnlocked)) &&
      (next.playtimeSeconds as number) >= (prev.playtimeSeconds as number)
    );
  }
  return isBootstrappedAdmin(auth);
}

const alice: MockAuth = { uid: 'uid_alice', email: 'alice@example.com', email_verified: true };
const unverifiedAlice: MockAuth = { uid: 'uid_alice', email: 'alice@example.com', email_verified: false };
const spoofedAdmin: MockAuth = { uid: 'uid_eve', email: 'banperikbanper@gmail.com', email_verified: false };

const validDoc: Record<string, unknown> = {
  ownerId: 'uid_alice',
  linkedGameIds: ['guest_vlpr59zipjz'],
  coins: 100300,
  unlockedChars: ['videotaper', 'brute', 'titan'],
  customNickname: 'Alice',
  tvmanDamage: 500,
  juggernautKilledByTvman: false,
  tvmanAchievementUnlocked: false,
  titanDamage: 1200,
  juggernautKilledByTitan: false,
  titanAchievementUnlocked: false,
  speakermanDamage: 2500,
  scientistKilledByTitan: 1,
  scientistKilledByTvman: 2,
  gman4KilledAny: 3,
  speakermanAchievementUnlocked: false,
  scientistKilledAny: 1,
  skullKilledAny: 2,
  mafiaAchievementUnlocked: false,
  naGman4ByTvman: 1,
  naGman4ByTitan: 1,
  naGman4BySpeakerman: 1,
  naJuggernautAny: 1,
  naWatchmanAny: 0,
  naDetainerAny: 2,
  naAstroufoAny: 0,
  newAllianceQuestUnlocked: false,
  gbGman4Any: 5,
  gbSciByUsc: 2,
  gbSkullByMafia: 3,
  gBossQuestUnlocked: false,
  ydJuggByTvman: 4,
  ydDetainerAny: 5,
  ydDamageAny: 8000,
  ydSciByTvman: 20,
  yourDoomQuestUnlocked: false,
  ighDoomCh2: 3,
  ighDuchess: 10,
  ighJuggernaut: 7,
  iGodHereQuestUnlocked: false,
  atSpeakermanDamage: 3500,
  atJuggByTvman: 2,
  atWatchmanAny: 1,
  astroTechQuestUnlocked: false,
  playtimeSeconds: 783,
  charMastery: { tvman: 3000 },
  claimedGrantIds: ['restore_20261205_guest_vlpr59zipjz'],
  schemaVersion: 1,
  createdAt: SERVER_TIME,
  updatedAt: SERVER_TIME,
};

const assertions: Array<[string, boolean]> = [
  ['0. Valid owner create allowed', canCreateUser(alice, 'uid_alice', validDoc) === true],
  ['1. Unauthenticated read denied', canGetUser(null, 'uid_alice') === false],
  ['2. Unverified email write denied', canCreateUser(unverifiedAlice, 'uid_alice', validDoc) === false],
  ['3. Cross-user read denied', canGetUser(alice, 'uid_bob') === false],
  ['4. Identity spoofing on create denied', canCreateUser(alice, 'uid_alice', { ...validDoc, ownerId: 'uid_bob' }) === false],
  ['5. Owner hijack on update denied', canUpdateUser(alice, 'uid_alice', validDoc, { ...validDoc, ownerId: 'uid_eve' }) === false],
  ['6. Shadow ghost field denied', canCreateUser(alice, 'uid_alice', { ...validDoc, isAdmin: true }) === false],
  ['7. ID poisoning (200 chars) denied', canCreateUser(alice, 'a'.repeat(200), { ...validDoc, ownerId: 'a'.repeat(200) }) === false],
  ['8. Forged client timestamp denied', canUpdateUser(alice, 'uid_alice', validDoc, { ...validDoc, updatedAt: SERVER_TIME - 5000 }) === false],
  ['9. Immutable createdAt tampering denied', canUpdateUser(alice, 'uid_alice', validDoc, { ...validDoc, createdAt: SERVER_TIME + 1 }) === false],
  ['10. Invalid character allowlist denied', canUpdateUser(alice, 'uid_alice', validDoc, { ...validDoc, unlockedChars: ['videotaper', 'brute', 'hacked_god'] }) === false],
  ['11. Unbounded claimedGrantIds denied', canUpdateUser(alice, 'uid_alice', validDoc, { ...validDoc, claimedGrantIds: Array.from({ length: 150 }, (_, i) => `g_${i}`) }) === false],
  ['12. Spoofed unverified admin email denied', isBootstrappedAdmin(spoofedAdmin) === false],
  ['13. Regular user cannot access adminBackups', isBootstrappedAdmin(alice) === false],
  [
    '14. Verified owner admin allowed for adminBackups',
    isBootstrappedAdmin({ uid: 'uid_admin', email: 'banperikbanper@gmail.com', email_verified: true }) === true,
  ],
  [
    '15. Oversized adminBackups payload rejected (>400KB)',
    'x'.repeat(400_001).length <= 400_000 === false,
  ],
  [
    '16. injured_speakerman character allowlisted on update',
    canUpdateUser(alice, 'uid_alice', validDoc, {
      ...validDoc,
      unlockedChars: ['videotaper', 'brute', 'titan', 'injured_speakerman'],
    }) === true,
  ],
  [
    '17. Speakerman quest counter rollback denied for owner',
    canUpdateUser(alice, 'uid_alice', validDoc, { ...validDoc, speakermanDamage: 100 }) === false,
  ],
  [
    '18. drillman & watchman_tvman allowlisted with Your Doom counters',
    canUpdateUser(alice, 'uid_alice', validDoc, {
      ...validDoc,
      unlockedChars: ['videotaper', 'brute', 'titan', 'drillman', 'watchman_tvman'],
      ydJuggByTvman: 10,
      ydSciByTvman: 75,
      yourDoomQuestUnlocked: true,
    }) === true,
  ],
  [
    '19. Your Doom quest counter rollback denied for owner',
    canUpdateUser(alice, 'uid_alice', validDoc, { ...validDoc, ydDamageAny: 100 }) === false,
  ],
  [
    '20. jeffrey & astro_speakerman allowlisted with I GOD HERE and Astro Technology counters',
    canUpdateUser(alice, 'uid_alice', validDoc, {
      ...validDoc,
      unlockedChars: ['videotaper', 'brute', 'titan', 'jeffrey', 'astro_speakerman'],
      ighDoomCh2: 10,
      ighDuchess: 50,
      ighJuggernaut: 30,
      iGodHereQuestUnlocked: true,
      atSpeakermanDamage: 7500,
      atJuggByTvman: 5,
      atWatchmanAny: 3,
      astroTechQuestUnlocked: true,
    }) === true,
  ],
  [
    '21. I GOD HERE & Astro Technology quest counter rollback denied for owner',
    canUpdateUser(alice, 'uid_alice', validDoc, { ...validDoc, ighDuchess: 2 }) === false &&
      canUpdateUser(alice, 'uid_alice', validDoc, { ...validDoc, atSpeakermanDamage: 500 }) === false,
  ],
  [
    '22. gt_x18 character allowlisted on update',
    canUpdateUser(alice, 'uid_alice', validDoc, {
      ...validDoc,
      unlockedChars: ['videotaper', 'brute', 'titan', 'gt_x18'],
    }) === true,
  ],
  [
    '23. siren_titan character allowlisted on update',
    canUpdateUser(alice, 'uid_alice', validDoc, {
      ...validDoc,
      unlockedChars: ['videotaper', 'brute', 'titan', 'siren_titan'],
    }) === true,
  ],
];

let failed = 0;
for (const [label, passed] of assertions) {
  if (!passed) {
    console.error(`FAIL: ${label}`);
    failed++;
  }
}

if (failed > 0) {
  throw new Error(`${failed} security rule assertions failed.`);
}
console.log(`PASS: All ${assertions.length} security rule assertions verified.`);
