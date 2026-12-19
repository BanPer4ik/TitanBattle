// server.ts
import express from "express";
import dotenv from "dotenv";
import path from "path";
import fs from "fs";
import http from "http";
import crypto from "crypto";
import { WebSocketServer, WebSocket } from "ws";
import { fileURLToPath } from "url";
import { initializeApp as initFirebaseAdminApp, getApps as getFirebaseAdminApps } from "firebase-admin/app";
import { getAuth as getFirebaseAdminAuth } from "firebase-admin/auth";

// firebase-applet-config.json
var firebase_applet_config_default = {
  projectId: "conductive-bindery-ppqwl",
  appId: "1:17413456934:web:70bf29e149ecbb9a2b52e7",
  apiKey: "AIzaSyAvJKIyZKSmPecRa5huaVaVsMSi5S_JRyA",
  authDomain: "conductive-bindery-ppqwl.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-titanbattle-9806e52d-2269-4268-835e-1cfb2ef7ffd9",
  storageBucket: "conductive-bindery-ppqwl.firebasestorage.app",
  messagingSenderId: "17413456934",
  measurementId: "",
  oAuthClientId: "17413456934-so3s98c060tlr3vcqutj7rhl4cf77mls.apps.googleusercontent.com",
  recaptchaSiteKey: ""
};

// server.ts
dotenv.config();
var ADMIN_FIREBASE_EMAILS = /* @__PURE__ */ new Set([
  "banperikbanper@gmail.com",
  "stanislavmirosnikov81@gmail.com"
]);
var MAX_BACKUP_PAYLOAD_CHARS = 395e3;
var FORBIDDEN_KEYS = /* @__PURE__ */ new Set(["__proto__", "constructor", "prototype"]);
if (!getFirebaseAdminApps().length) {
  initFirebaseAdminApp({ projectId: firebase_applet_config_default.projectId });
}
var firebaseAdminAuth = getFirebaseAdminAuth();
var __filename = fileURLToPath(import.meta.url);
var __dirname = path.dirname(__filename);
var GITHUB_APP_URL = "https://banper4ik.github.io/TitanBattle/";
var BOT_TOKEN = (process.env.TELEGRAM_BOT_TOKEN || "").trim();
var rawBotUrl = (process.env.BOT_WEBAPP_URL || GITHUB_APP_URL).trim();
var APP_URL = rawBotUrl.startsWith("http") ? rawBotUrl : GITHUB_APP_URL;
var lastUpdateId = 0;
var isPollingRunning = false;
var cachedBotUsername = "";
async function ensureBotUsername() {
  if (cachedBotUsername) return cachedBotUsername;
  if (!BOT_TOKEN) return "";
  try {
    const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/getMe`, {
      signal: AbortSignal.timeout(8e3)
    });
    const data = await res.json();
    const raw = typeof data?.result?.username === "string" ? data.result.username.trim() : "";
    if (data?.ok && /^[a-zA-Z0-9_]{3,64}$/.test(raw)) {
      cachedBotUsername = raw;
      console.log(`[Telegram Bot] Resolved bot username: @${cachedBotUsername}`);
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.warn("[Telegram Bot] getMe failed:", msg);
  }
  return cachedBotUsername;
}
async function getBotDmUrl(startParam = "play") {
  const uname = await ensureBotUsername();
  if (!uname) return null;
  const safeParam = /^[a-zA-Z0-9_-]{1,64}$/.test(startParam) ? startParam : "play";
  return `https://t.me/${uname}?start=${safeParam}`;
}
var ADMIN_TG_USERNAME = "perezc4el";
var BASE_PAGE_SIZE = 3;
var AUTO_REPORT_INTERVAL_MS = 30 * 60 * 1e3;
var dataDir = path.join(__dirname, ".data");
var coinsFile = path.join(dataDir, "user_coins.json");
var profilesFile = path.join(dataDir, "user_profiles.json");
var usernameMapFile = path.join(dataDir, "username_map.json");
var pendingGrantsFile = path.join(dataDir, "pending_grants.json");
var adminStateFile = path.join(dataDir, "admin_state.json");
var userChatsFile = path.join(dataDir, "user_chats.json");
var UNIT_DISPLAY_NAMES = {
  videotaper: "Prototype Videotaper",
  brute: "Prototype Brute",
  titan: "Upgrade Titan Camera Man",
  pcman: "PC Man Titan",
  executioner: "Semi-Titan Executioner",
  tvman: "Upgrade Titan TV Man",
  speakerman: "Upgrade Titan Speaker Man",
  injured_tvman: "Injured Upgrade Titan TV Man",
  injured_titan: "Injured Titan Camera Man",
  injured_speakerman: "Injured Overloaded Upgrade Titan Speaker Man",
  clockman: "Titan Clock Man",
  mafia: "Semi-Titan Mafia",
  upgrade_scientist: "Upgrade Skibidi Scientis",
  gt5: "G-T 5.0",
  drillman: "Semi-Titan Drill Man",
  watchman_tvman: "Watch Man Of TV Man",
  jeffrey: "Jeffrey",
  astro_speakerman: "Astro Titan Speaker Man",
  gt_x18: "G-T X18",
  siren_titan: "Siren Titan",
  diego: "Diego",
  speaker_carrier: "Speaker Carrier"
};
var UNIT_ALIASES = {
  videotaper: "videotaper",
  "prototype videotaper": "videotaper",
  "\u0432\u0438\u0434\u0435\u043E\u0442\u0430\u043F\u0435\u0440": "videotaper",
  "\u0442\u0430\u043F\u0435\u0440": "videotaper",
  "\u043F\u0440\u043E\u0442\u043E\u0442\u0438\u043F \u0432\u0438\u0434\u0435\u043E\u0442\u0430\u043F\u0435\u0440": "videotaper",
  brute: "brute",
  "prototype brute": "brute",
  "\u0431\u0440\u0443\u0442": "brute",
  "\u043F\u0440\u043E\u0442\u043E\u0442\u0438\u043F \u0431\u0440\u0443\u0442": "brute",
  titan: "titan",
  "upgrade titan camera man": "titan",
  "upgrade titan cameraman": "titan",
  "titan camera man": "titan",
  "titan cameraman": "titan",
  cameraman: "titan",
  utc: "titan",
  utcm: "titan",
  "\u0442\u0438\u0442\u0430\u043D \u043A\u0430\u043C\u0435\u0440\u0430\u043C\u0435\u043D": "titan",
  "\u0442\u0438\u0442\u0430\u043D \u043A\u0430\u043C\u0435\u0440\u0430 \u043C\u0435\u043D": "titan",
  "\u0430\u043F\u0433\u0440\u0435\u0439\u0434 \u0442\u0438\u0442\u0430\u043D \u043A\u0430\u043C\u0435\u0440\u0430\u043C\u0435\u043D": "titan",
  "\u0430\u043F\u0433\u0440\u0435\u0439\u0434 \u0442\u0438\u0442\u0430\u043D \u043A\u0430\u043C\u0435\u0440\u0430 \u043C\u0435\u043D": "titan",
  "\u043A\u0430\u043C\u0435\u0440\u0430\u043C\u0435\u043D": "titan",
  pcman: "pcman",
  "pc man": "pcman",
  "pc man titan": "pcman",
  pc: "pcman",
  "\u043F\u043A \u043C\u0435\u043D": "pcman",
  "\u043F\u043A\u043C\u0435\u043D": "pcman",
  "\u043F\u043A \u043C\u0435\u043D \u0442\u0438\u0442\u0430\u043D": "pcman",
  "\u0442\u0438\u0442\u0430\u043D \u043F\u043A": "pcman",
  executioner: "executioner",
  "semi titan executioner": "executioner",
  "\u043F\u043E\u043B\u0443\u0442\u0438\u0442\u0430\u043D \u043F\u0430\u043B\u0430\u0447": "executioner",
  "\u043F\u0430\u043B\u0430\u0447": "executioner",
  "\u044D\u043A\u0437\u0435\u043A\u0443\u0446\u0438\u043E\u043D\u0435\u0440": "executioner",
  "\u044D\u043A\u0437\u0435\u043A\u0443\u0442\u043E\u0440": "executioner",
  tvman: "tvman",
  "tv man": "tvman",
  "upgrade titan tv man": "tvman",
  "upgrade titan tvman": "tvman",
  "titan tv man": "tvman",
  "titan tvman": "tvman",
  uttv: "tvman",
  uttvm: "tvman",
  "\u0442\u0432 \u043C\u0435\u043D": "tvman",
  "\u0442\u0432\u043C\u0435\u043D": "tvman",
  "\u0442\u0438\u0442\u0430\u043D \u0442\u0432 \u043C\u0435\u043D": "tvman",
  "\u0442\u0438\u0442\u0430\u043D \u0442\u0432\u043C\u0435\u043D": "tvman",
  "\u0430\u043F\u0433\u0440\u0435\u0439\u0434 \u0442\u0438\u0442\u0430\u043D \u0442\u0432 \u043C\u0435\u043D": "tvman",
  speakerman: "speakerman",
  "speaker man": "speakerman",
  "upgrade titan speaker man": "speakerman",
  "upgrade titan speakerman": "speakerman",
  "titan speaker man": "speakerman",
  "titan speakerman": "speakerman",
  utsm: "speakerman",
  "\u0441\u043F\u0438\u043A\u0435\u0440\u043C\u0435\u043D": "speakerman",
  "\u0441\u043F\u0438\u043A\u0435\u0440 \u043C\u0435\u043D": "speakerman",
  "\u0442\u0438\u0442\u0430\u043D \u0441\u043F\u0438\u043A\u0435\u0440\u043C\u0435\u043D": "speakerman",
  "\u0442\u0438\u0442\u0430\u043D \u0441\u043F\u0438\u043A\u0435\u0440 \u043C\u0435\u043D": "speakerman",
  "\u0430\u043F\u0433\u0440\u0435\u0439\u0434 \u0442\u0438\u0442\u0430\u043D \u0441\u043F\u0438\u043A\u0435\u0440\u043C\u0435\u043D": "speakerman",
  injured_tvman: "injured_tvman",
  "injured tvman": "injured_tvman",
  "injured tv man": "injured_tvman",
  "injured upgrade titan tv man": "injured_tvman",
  "injured upgrade titan tvman": "injured_tvman",
  injured: "injured_tvman",
  "\u0440\u0430\u043D\u0435\u043D\u044B\u0439 \u0442\u0432 \u043C\u0435\u043D": "injured_tvman",
  "\u0440\u0430\u043D\u0435\u043D\u044B\u0439 \u0442\u0432\u043C\u0435\u043D": "injured_tvman",
  "\u0440\u0430\u043D\u0435\u043D\u044B\u0439 \u0442\u0438\u0442\u0430\u043D \u0442\u0432 \u043C\u0435\u043D": "injured_tvman",
  "\u043F\u043E\u0432\u0440\u0435\u0436\u0434\u0435\u043D\u043D\u044B\u0439 \u0442\u0432 \u043C\u0435\u043D": "injured_tvman",
  injured_titan: "injured_titan",
  "injured titan": "injured_titan",
  "injured titan camera man": "injured_titan",
  "injured titan cameraman": "injured_titan",
  "injured utcm": "injured_titan",
  "injured cameraman": "injured_titan",
  "\u0440\u0430\u043D\u0435\u043D\u044B\u0439 \u0442\u0438\u0442\u0430\u043D \u043A\u0430\u043C\u0435\u0440\u0430\u043C\u0435\u043D": "injured_titan",
  "\u0440\u0430\u043D\u0435\u043D\u044B\u0439 \u0442\u0438\u0442\u0430\u043D \u043A\u0430\u043C\u0435\u0440\u0430 \u043C\u0435\u043D": "injured_titan",
  "\u0440\u0430\u043D\u0435\u043D\u044B\u0439 \u043A\u0430\u043C\u0435\u0440\u0430\u043C\u0435\u043D": "injured_titan",
  "\u0440\u0430\u043D\u0435\u043D\u044B\u0439 \u043A\u0430\u043C\u0435\u0440\u0430 \u043C\u0435\u043D": "injured_titan",
  "\u043F\u043E\u0432\u0440\u0435\u0436\u0434\u0435\u043D\u043D\u044B\u0439 \u0442\u0438\u0442\u0430\u043D \u043A\u0430\u043C\u0435\u0440\u0430\u043C\u0435\u043D": "injured_titan",
  injured_speakerman: "injured_speakerman",
  "injured speakerman": "injured_speakerman",
  "injured speaker man": "injured_speakerman",
  "injured overloaded": "injured_speakerman",
  "injured overloaded speakerman": "injured_speakerman",
  "injured overloaded speaker man": "injured_speakerman",
  "injured overloaded upgrade titan speaker man": "injured_speakerman",
  "injured overloaded upgrade titan speakerman": "injured_speakerman",
  "overloaded speakerman": "injured_speakerman",
  "overloaded utsm": "injured_speakerman",
  "injured utsm": "injured_speakerman",
  ioutsm: "injured_speakerman",
  "\u0440\u0430\u043D\u0435\u043D\u044B\u0439 \u0441\u043F\u0438\u043A\u0435\u0440\u043C\u0435\u043D": "injured_speakerman",
  "\u043F\u0435\u0440\u0435\u0433\u0440\u0443\u0436\u0435\u043D\u043D\u044B\u0439 \u0441\u043F\u0438\u043A\u0435\u0440\u043C\u0435\u043D": "injured_speakerman",
  "\u0440\u0430\u043D\u0435\u043D\u044B\u0439 \u043F\u0435\u0440\u0435\u0433\u0440\u0443\u0436\u0435\u043D\u043D\u044B\u0439 \u0441\u043F\u0438\u043A\u0435\u0440\u043C\u0435\u043D": "injured_speakerman",
  "\u0440\u0430\u043D\u0435\u043D\u044B\u0439 \u0442\u0438\u0442\u0430\u043D \u0441\u043F\u0438\u043A\u0435\u0440\u043C\u0435\u043D": "injured_speakerman",
  clockman: "clockman",
  "clock man": "clockman",
  "titan clock man": "clockman",
  "titan clockman": "clockman",
  clock: "clockman",
  "\u043A\u043B\u043E\u043A": "clockman",
  "\u043A\u043B\u043E\u043A\u043C\u0435\u043D": "clockman",
  "\u043A\u043B\u043E\u043A \u043C\u0435\u043D": "clockman",
  "\u0442\u0438\u0442\u0430\u043D \u043A\u043B\u043E\u043A\u043C\u0435\u043D": "clockman",
  "\u0442\u0438\u0442\u0430\u043D \u043A\u043B\u043E\u043A \u043C\u0435\u043D": "clockman",
  "\u043A\u043B\u043E\u043A \u0442\u0438\u0442\u0430\u043D": "clockman",
  "\u0447\u0430\u0441\u043E\u0432\u0449\u0438\u043A": "clockman",
  mafia: "mafia",
  "semi titan mafia": "mafia",
  "mafia toilet": "mafia",
  "mafia mutant": "mafia",
  "semi-titan mafia": "mafia",
  "\u043C\u0430\u0444\u0438\u044F": "mafia",
  "\u043F\u043E\u043B\u0443\u0442\u0438\u0442\u0430\u043D \u043C\u0430\u0444\u0438\u044F": "mafia",
  "\u0441\u0435\u043C\u0438 \u0442\u0438\u0442\u0430\u043D \u043C\u0430\u0444\u0438\u044F": "mafia",
  upgrade_scientist: "upgrade_scientist",
  "upgrade skibidi scientis": "upgrade_scientist",
  "upgrade skibidi scientist": "upgrade_scientist",
  "upgrade scientist": "upgrade_scientist",
  "skibidi scientis": "upgrade_scientist",
  "skibidi scientist": "upgrade_scientist",
  "\u0443\u043B\u0443\u0447\u0448\u0435\u043D\u043D\u044B\u0439 \u0441\u043A\u0438\u0431\u0438\u0434\u0438 \u0443\u0447\u0435\u043D\u044B\u0439": "upgrade_scientist",
  "\u0443\u043B\u0443\u0447\u0448\u0435\u043D\u043D\u044B\u0439 \u0441\u043A\u0438\u0431\u0438\u0434\u0438 \u0443\u0447\u0451\u043D\u044B\u0439": "upgrade_scientist",
  "\u0430\u043F\u0433\u0440\u0435\u0439\u0434 \u0441\u043A\u0438\u0431\u0438\u0434\u0438 \u0443\u0447\u0435\u043D\u044B\u0439": "upgrade_scientist",
  "\u0430\u043F\u0433\u0440\u0435\u0439\u0434 \u0441\u043A\u0438\u0431\u0438\u0434\u0438 \u0443\u0447\u0451\u043D\u044B\u0439": "upgrade_scientist",
  "\u0441\u043A\u0438\u0431\u0438\u0434\u0438 \u0443\u0447\u0435\u043D\u044B\u0439": "upgrade_scientist",
  "\u0441\u043A\u0438\u0431\u0438\u0434\u0438 \u0443\u0447\u0451\u043D\u044B\u0439": "upgrade_scientist",
  "\u0443\u0447\u0435\u043D\u044B\u0439 \u0442\u0438\u0442\u0430\u043D": "upgrade_scientist",
  usc: "upgrade_scientist",
  gt5: "gt5",
  "g t 5": "gt5",
  "g t 5 0": "gt5",
  "g 5": "gt5",
  "g 5 0": "gt5",
  gman5: "gt5",
  "g man 5": "gt5",
  "g man 5 0": "gt5",
  "g toilet 5": "gt5",
  "g toilet 5 0": "gt5",
  "\u0434\u0436\u0438\u043C\u0435\u043D 5": "gt5",
  "\u0434\u0436\u0438\u043C\u0435\u043D 5 0": "gt5",
  "\u0434\u0436 5": "gt5",
  "\u0434\u0436 5 0": "gt5",
  drillman: "drillman",
  "semi titan drill man": "drillman",
  "semi titan drillman": "drillman",
  "titan drill man": "drillman",
  "titan drillman": "drillman",
  "drill man": "drillman",
  drill: "drillman",
  "\u0441\u0435\u043C\u0438 \u0442\u0438\u0442\u0430\u043D \u0434\u0440\u0438\u043B\u043B \u043C\u0435\u043D": "drillman",
  "\u043F\u043E\u043B\u0443\u0442\u0438\u0442\u0430\u043D \u0434\u0440\u0438\u043B\u043B \u043C\u0435\u043D": "drillman",
  "\u043F\u043E\u043B\u0443\u0442\u0438\u0442\u0430\u043D \u0434\u0440\u0438\u043B\u043B\u043C\u0435\u043D": "drillman",
  "\u0442\u0438\u0442\u0430\u043D \u0434\u0440\u0438\u043B\u043B \u043C\u0435\u043D": "drillman",
  "\u0442\u0438\u0442\u0430\u043D \u0434\u0440\u0438\u043B\u043B\u043C\u0435\u043D": "drillman",
  "\u0442\u0438\u0442\u0430\u043D \u0434\u0440\u0438\u043B\u043B": "drillman",
  "\u0434\u0440\u0438\u043B\u043B \u043C\u0435\u043D": "drillman",
  "\u0434\u0440\u0438\u043B\u043B\u043C\u0435\u043D": "drillman",
  "\u0434\u0440\u0438\u043B\u043B": "drillman",
  "\u0441\u0432\u0435\u0440\u043B\u043E": "drillman",
  watchman_tvman: "watchman_tvman",
  "watch man of tv man": "watchman_tvman",
  "watchman of tv man": "watchman_tvman",
  "watch man tv man": "watchman_tvman",
  "watchman tv man": "watchman_tvman",
  "watchman tvman": "watchman_tvman",
  wmtv: "watchman_tvman",
  "\u0432\u043E\u0442\u0447 \u043C\u0435\u043D \u043E\u0444 \u0442\u0432 \u043C\u0435\u043D": "watchman_tvman",
  "\u0432\u043E\u0442\u0447\u043C\u0435\u043D \u043E\u0444 \u0442\u0432 \u043C\u0435\u043D": "watchman_tvman",
  jeffrey: "jeffrey",
  jeff: "jeffrey",
  "\u0434\u0436\u0435\u0444\u0444\u0440\u0438": "jeffrey",
  "\u0434\u0436\u0435\u0444\u0444": "jeffrey",
  astro_speakerman: "astro_speakerman",
  "astro speakerman": "astro_speakerman",
  "astro speaker man": "astro_speakerman",
  "astro titan speakerman": "astro_speakerman",
  "astro titan speaker man": "astro_speakerman",
  atsm: "astro_speakerman",
  "\u0430\u0441\u0442\u0440\u043E \u0441\u043F\u0438\u043A\u0435\u0440\u043C\u0435\u043D": "astro_speakerman",
  "\u0430\u0441\u0442\u0440\u043E \u0441\u043F\u0438\u043A\u0435\u0440 \u043C\u0435\u043D": "astro_speakerman",
  "\u0430\u0441\u0442\u0440\u043E \u0442\u0438\u0442\u0430\u043D \u0441\u043F\u0438\u043A\u0435\u0440\u043C\u0435\u043D": "astro_speakerman",
  "\u0430\u0441\u0442\u0440\u043E \u0442\u0438\u0442\u0430\u043D \u0441\u043F\u0438\u043A\u0435\u0440 \u043C\u0435\u043D": "astro_speakerman",
  gt_x18: "gt_x18",
  "gt x18": "gt_x18",
  "g t x18": "gt_x18",
  "g t x 18": "gt_x18",
  x18: "gt_x18",
  "\u044518": "gt_x18",
  "\u0433\u0442 \u044518": "gt_x18",
  "\u0434\u0436\u0438\u043C\u0435\u043D \u044518": "gt_x18",
  siren_titan: "siren_titan",
  "siren titan": "siren_titan",
  "siren": "siren_titan",
  "\u0441\u0438\u0440\u0435\u043D \u0442\u0438\u0442\u0430\u043D": "siren_titan",
  "\u0442\u0438\u0442\u0430\u043D \u0441\u0438\u0440\u0435\u043D": "siren_titan",
  "\u0441\u0438\u0440\u0435\u043D": "siren_titan",
  diego: "diego",
  "\u0434\u0438\u0435\u0433\u043E": "diego",
  speaker_carrier: "speaker_carrier",
  "speaker carrier": "speaker_carrier",
  carrier: "speaker_carrier",
  "\u0441\u043F\u0438\u043A\u0435\u0440 \u043A\u044D\u0440\u0440\u0438\u0435\u0440": "speaker_carrier",
  "\u0441\u043F\u0438\u043A\u0435\u0440 \u043A\u044D\u0440\u0438\u0435\u0440": "speaker_carrier",
  "\u043D\u043E\u0441\u0438\u0442\u0435\u043B\u044C \u0441\u043F\u0438\u043A\u0435\u0440\u043E\u0432": "speaker_carrier"
};
function resolveUnitId(rawName) {
  const cleaned = rawName.toLowerCase().replace(/[\s_-]+/g, " ").trim();
  if (!cleaned) return null;
  if (UNIT_ALIASES[cleaned]) return UNIT_ALIASES[cleaned];
  const underscores = cleaned.replace(/\s+/g, "_");
  if (UNIT_DISPLAY_NAMES[underscores]) return underscores;
  return null;
}
function normalizeTgUsername(raw) {
  const cleaned = String(raw || "").replace(/^@+/, "").trim().toLowerCase();
  return /^[a-z0-9_]{3,32}$/.test(cleaned) ? cleaned : "";
}
function isSafeUserId(raw) {
  return /^[a-zA-Z0-9_-]{1,64}$/.test(raw);
}
function sanitizeGrantIds(raw) {
  if (!Array.isArray(raw)) return [];
  const seen = /* @__PURE__ */ new Set();
  const out = [];
  for (const item of raw) {
    if (typeof item === "string" && /^[a-zA-Z0-9_-]{3,48}$/.test(item) && !seen.has(item)) {
      seen.add(item);
      out.push(item);
    }
  }
  return out.slice(-100);
}
function readJsonFile(filePath, fallback) {
  try {
    if (fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, "utf-8"));
    }
  } catch {
  }
  return fallback;
}
function writeJsonFile(filePath, data) {
  try {
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.warn(`[Server] Failed to write ${path.basename(filePath)}:`, err);
  }
}
function getCoinsData() {
  return readJsonFile(coinsFile, {});
}
function saveCoinsData(data) {
  writeJsonFile(coinsFile, data);
}
function getProfilesData() {
  return readJsonFile(profilesFile, {});
}
function saveProfilesData(data) {
  writeJsonFile(profilesFile, data);
}
function getUsernameMap() {
  return readJsonFile(usernameMapFile, {});
}
function saveUsernameMapping(username, userId) {
  const norm = normalizeTgUsername(username);
  if (!norm || !userId || userId.startsWith("guest_") || !isSafeUserId(userId)) return;
  const map = getUsernameMap();
  if (map[norm] !== userId) {
    map[norm] = userId;
    writeJsonFile(usernameMapFile, map);
  }
}
function findUsernameByUserId(userId) {
  if (!userId || userId.startsWith("guest_")) return "";
  const map = getUsernameMap();
  for (const [uname, uid] of Object.entries(map)) {
    if (uid === userId) return normalizeTgUsername(uname);
  }
  return "";
}
function getUserChats() {
  return readJsonFile(userChatsFile, {});
}
function saveUserChatId(username, chatId) {
  const norm = normalizeTgUsername(username);
  if (!norm || (chatId === void 0 || chatId === null)) return;
  const chats = getUserChats();
  if (chats[norm] !== chatId) {
    chats[norm] = chatId;
    writeJsonFile(userChatsFile, chats);
  }
}
function makeGrantId() {
  return `g_${Date.now().toString(36)}_${crypto.randomBytes(3).toString("hex")}`;
}
function normalizeGrantItems(entry) {
  if (!entry) return [];
  if (Array.isArray(entry.items) && entry.items.length > 0) {
    const clean = [];
    for (const rawItem of entry.items) {
      if (!rawItem || typeof rawItem !== "object") continue;
      const id = typeof rawItem.id === "string" && /^[a-zA-Z0-9_-]{3,48}$/.test(rawItem.id) ? rawItem.id : `g_${Math.max(1, Math.floor(rawItem.createdAt || entry.updatedAt || 1)).toString(36)}`;
      const coins = typeof rawItem.coins === "number" && isFinite(rawItem.coins) ? Math.min(1e8, Math.max(0, Math.floor(rawItem.coins))) : 0;
      const units = Array.isArray(rawItem.units) ? Array.from(new Set(rawItem.units.filter((u) => typeof u === "string" && Boolean(UNIT_DISPLAY_NAMES[u])))) : [];
      if (coins > 0 || units.length > 0) {
        clean.push({ id, coins, units, createdAt: typeof rawItem.createdAt === "number" ? rawItem.createdAt : entry.updatedAt || Date.now() });
      }
    }
    return clean;
  }
  const legacyCoins = typeof entry.coins === "number" && isFinite(entry.coins) ? Math.min(1e8, Math.max(0, Math.floor(entry.coins))) : 0;
  const legacyUnits = Array.isArray(entry.units) ? Array.from(new Set(entry.units.filter((u) => typeof u === "string" && Boolean(UNIT_DISPLAY_NAMES[u])))) : [];
  if (legacyCoins > 0 || legacyUnits.length > 0) {
    const stamp = Math.max(1, Math.floor(entry.updatedAt || 1));
    return [
      {
        id: `g_${stamp.toString(36)}`,
        coins: legacyCoins,
        units: legacyUnits,
        createdAt: entry.updatedAt || Date.now()
      }
    ];
  }
  return [];
}
function summarizeGrantItems(items) {
  let coins = 0;
  const unitSet = /* @__PURE__ */ new Set();
  for (const item of items) {
    coins = Math.min(1e8, coins + Math.max(0, Math.floor(item.coins)));
    for (const u of item.units) {
      if (UNIT_DISPLAY_NAMES[u]) unitSet.add(u);
    }
  }
  return { coins, units: Array.from(unitSet) };
}
function encodeGrantToken(username, items) {
  const norm = normalizeTgUsername(username);
  const safeItems = items.slice(-20);
  if (safeItems.length === 0) return "";
  const payload = safeItems.length === 1 ? {
    v: 1,
    id: safeItems[0].id,
    ...norm ? { u: norm } : {},
    c: safeItems[0].coins,
    h: safeItems[0].units
  } : {
    v: 2,
    ...norm ? { u: norm } : {},
    g: safeItems.map((it) => ({ id: it.id, c: it.coins, h: it.units }))
  };
  const b64url = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  return `GIFT1-${b64url}`;
}
function buildAppUrlWithGrant(token) {
  try {
    const parsed = new URL(APP_URL);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return GITHUB_APP_URL;
    }
    if (token) {
      parsed.searchParams.set("grant", token);
    }
    return parsed.toString();
  } catch {
    return GITHUB_APP_URL;
  }
}
function getPendingGrants() {
  return readJsonFile(pendingGrantsFile, {});
}
function getPendingGrantItemsForUser(username) {
  const norm = normalizeTgUsername(username);
  if (!norm) return [];
  const grants = getPendingGrants();
  return normalizeGrantItems(grants[norm]);
}
function queuePendingGrant(username, coins, unitIds) {
  const norm = normalizeTgUsername(username);
  const grants = getPendingGrants();
  const existingItems = normalizeGrantItems(grants[norm]);
  const newItem = {
    id: makeGrantId(),
    coins: Math.min(1e8, Math.max(0, Math.floor(coins))),
    units: Array.from(new Set(unitIds.filter((u) => Boolean(UNIT_DISPLAY_NAMES[u])))),
    createdAt: Date.now()
  };
  const allItems = [...existingItems, newItem].slice(-25);
  const summary = summarizeGrantItems(allItems);
  const next = {
    coins: summary.coins,
    units: summary.units,
    items: allItems,
    updatedAt: Date.now()
  };
  grants[norm] = next;
  writeJsonFile(pendingGrantsFile, grants);
  return { item: newItem, record: next, allItems };
}
function pruneClaimedGrants(username, claimedIds) {
  const norm = normalizeTgUsername(username);
  if (!norm || claimedIds.length === 0) return;
  const grants = getPendingGrants();
  const existing = grants[norm];
  if (!existing) return;
  const items = normalizeGrantItems(existing);
  const claimedSet = new Set(claimedIds);
  const remaining = items.filter((it) => !claimedSet.has(it.id));
  if (remaining.length === items.length) return;
  if (remaining.length === 0) {
    delete grants[norm];
  } else {
    const summary = summarizeGrantItems(remaining);
    grants[norm] = {
      coins: summary.coins,
      units: summary.units,
      items: remaining,
      updatedAt: existing.updatedAt || Date.now()
    };
  }
  writeJsonFile(pendingGrantsFile, grants);
}
function claimPendingGrant(username, alreadyClaimedIds = /* @__PURE__ */ new Set()) {
  const norm = normalizeTgUsername(username);
  if (!norm) return null;
  const grants = getPendingGrants();
  const entry = grants[norm];
  const allItems = normalizeGrantItems(entry);
  if (allItems.length === 0) return null;
  delete grants[norm];
  writeJsonFile(pendingGrantsFile, grants);
  const unclaimed = allItems.filter((it) => !alreadyClaimedIds.has(it.id));
  if (unclaimed.length === 0) return null;
  const summary = summarizeGrantItems(unclaimed);
  if (summary.coins <= 0 && summary.units.length === 0) return null;
  return {
    coins: summary.coins,
    units: summary.units,
    ids: unclaimed.map((it) => it.id)
  };
}
function formatGrantParts(coins, unitIds) {
  const parts = [];
  if (coins > 0) {
    parts.push(`\u{1FA99} \u041C\u043E\u043D\u0435\u0442\u044B: +${coins}`);
  }
  if (unitIds.length > 0) {
    parts.push(`\u{1F916} \u042E\u043D\u0438\u0442\u044B: ${unitIds.map((id) => UNIT_DISPLAY_NAMES[id] || id).join(", ")}`);
  }
  return parts;
}
function getAdminChatId() {
  const state = readJsonFile(adminStateFile, {});
  return state.chatId !== void 0 && state.chatId !== null ? state.chatId : null;
}
function saveAdminChatId(chatId) {
  const existing = getAdminChatId();
  if (existing !== chatId) {
    writeJsonFile(adminStateFile, { chatId, updatedAt: Date.now() });
  }
}
function buildBaseReportPage(requestedPage, isAuto) {
  const profiles = getProfilesData();
  const coinsData = getCoinsData();
  const usernameMap = getUsernameMap();
  const pendingGrants = getPendingGrants();
  const reverseUserMap = {};
  for (const [uname, uid] of Object.entries(usernameMap)) {
    if (uid && !reverseUserMap[uid]) {
      reverseUserMap[uid] = uname;
    }
  }
  const allUserIds = /* @__PURE__ */ new Set([...Object.keys(profiles), ...Object.keys(coinsData)]);
  const entries = [];
  const seenUsernames = /* @__PURE__ */ new Set();
  for (const userId of allUserIds) {
    const p = profiles[userId] || {};
    const uname = normalizeTgUsername(p.username || reverseUserMap[userId] || "");
    if (uname) seenUsernames.add(uname);
    const coins = typeof p.coins === "number" ? p.coins : coinsData[userId] || 0;
    const unlockedObj = {
      videotaper: true,
      brute: true,
      ...p.unlockedChars || {}
    };
    const unitNames = Object.keys(unlockedObj).filter((k) => Boolean(unlockedObj[k])).map((k) => UNIT_DISPLAY_NAMES[k] || k);
    const pending = uname ? pendingGrants[uname] : void 0;
    const customNick = typeof p.customNickname === "string" && p.customNickname.trim() ? p.customNickname.trim() : "";
    const title = uname ? `@${uname}` : customNick ? customNick : `ID ${userId}`;
    const subParts = [];
    if (uname && customNick) subParts.push(`\u041D\u0438\u043A: ${customNick}`);
    if (uname || customNick) subParts.push(`ID: ${userId}`);
    entries.push({
      key: userId,
      title,
      subline: subParts.length > 0 ? subParts.join(" \xB7 ") : void 0,
      coins,
      unitNames,
      tvmanDamage: typeof p.tvmanDamage === "number" ? p.tvmanDamage : 0,
      tvmanAchievementUnlocked: Boolean(p.tvmanAchievementUnlocked),
      pendingCoins: pending?.coins || 0,
      pendingUnits: (pending?.units || []).map((id) => UNIT_DISPLAY_NAMES[id] || id),
      updatedAt: typeof p.updatedAt === "number" ? p.updatedAt : 0
    });
  }
  for (const [uname, grant] of Object.entries(pendingGrants)) {
    if (seenUsernames.has(uname)) continue;
    if (grant.coins <= 0 && (!grant.units || grant.units.length === 0)) continue;
    entries.push({
      key: `pending:${uname}`,
      title: `@${uname}`,
      subline: "\u043E\u0436\u0438\u0434\u0430\u0435\u0442 \u043F\u0435\u0440\u0432\u043E\u0433\u043E \u0432\u0445\u043E\u0434\u0430",
      coins: 0,
      unitNames: [UNIT_DISPLAY_NAMES.videotaper, UNIT_DISPLAY_NAMES.brute],
      tvmanDamage: 0,
      tvmanAchievementUnlocked: false,
      pendingCoins: grant.coins || 0,
      pendingUnits: (grant.units || []).map((id) => UNIT_DISPLAY_NAMES[id] || id),
      updatedAt: grant.updatedAt || 0
    });
  }
  entries.sort((a, b) => {
    if (b.coins !== a.coins) return b.coins - a.coins;
    if (b.unitNames.length !== a.unitNames.length) return b.unitNames.length - a.unitNames.length;
    return b.updatedAt - a.updatedAt;
  });
  if (entries.length === 0) {
    return {
      text: `${isAuto ? "\u23F0 \u0410\u0432\u0442\u043E\u043E\u0442\u0447\u0451\u0442 (\u0440\u0430\u0437 \u0432 30 \u043C\u0438\u043D)" : "\u{1F4CA} \u0411\u0430\u0437\u0430 \u0438\u0433\u0440\u043E\u043A\u043E\u0432"}

\u{1F4ED} \u0412 \u0431\u0430\u0437\u0435 \u043F\u043E\u043A\u0430 \u043D\u0435\u0442 \u0441\u043E\u0445\u0440\u0430\u043D\u0451\u043D\u043D\u044B\u0445 \u0438\u0433\u0440\u043E\u043A\u043E\u0432.`
    };
  }
  const totalPages = Math.max(1, Math.ceil(entries.length / BASE_PAGE_SIZE));
  const page = Math.max(0, Math.min(totalPages - 1, Math.floor(requestedPage)));
  const startIdx = page * BASE_PAGE_SIZE;
  const slice = entries.slice(startIdx, startIdx + BASE_PAGE_SIZE);
  const lines = [
    `${isAuto ? "\u23F0 \u0410\u0432\u0442\u043E\u043E\u0442\u0447\u0451\u0442 (\u0440\u0430\u0437 \u0432 30 \u043C\u0438\u043D)" : "\u{1F4CA} \u0411\u0430\u0437\u0430 \u0438\u0433\u0440\u043E\u043A\u043E\u0432"}`,
    `\u0412\u0441\u0435\u0433\u043E \u0438\u0433\u0440\u043E\u043A\u043E\u0432: ${entries.length} \xB7 \u0421\u0442\u0440. ${page + 1}/${totalPages}`,
    ""
  ];
  slice.forEach((entry, idx) => {
    const num = startIdx + idx + 1;
    lines.push(`${num}. ${entry.title}${entry.subline ? ` (${entry.subline})` : ""}`);
    lines.push(`   \u{1FA99} \u041C\u043E\u043D\u0435\u0442\u044B: ${entry.coins}`);
    lines.push(`   \u{1F916} \u042E\u043D\u0438\u0442\u044B (${entry.unitNames.length}): ${entry.unitNames.join(", ")}`);
    if (entry.tvmanAchievementUnlocked || entry.tvmanDamage > 0) {
      lines.push(
        `   \u{1F3C6} \u0422\u0412 \u041C\u0430\u0441\u0442\u0435\u0440: ${entry.tvmanAchievementUnlocked ? "\u2705 \u041F\u043E\u043B\u0443\u0447\u0435\u043D\u043E" : `${entry.tvmanDamage}/6500 \u0443\u0440.`}`
      );
    }
    if (entry.pendingCoins > 0 || entry.pendingUnits.length > 0) {
      const pParts = [];
      if (entry.pendingCoins > 0) pParts.push(`+${entry.pendingCoins}\u{1FA99}`);
      if (entry.pendingUnits.length > 0) pParts.push(entry.pendingUnits.join(", "));
      lines.push(`   \u23F3 \u0412 \u043E\u0447\u0435\u0440\u0435\u0434\u0438 (/give): ${pParts.join(" \xB7 ")}`);
    }
    lines.push("");
  });
  const text = lines.join("\n").trim().slice(0, 4e3);
  if (totalPages <= 1) {
    return { text };
  }
  const navRow = [];
  if (page > 0) {
    navRow.push({ text: "\u2B05\uFE0F \u041D\u0430\u0437\u0430\u0434", callback_data: `base_page:${page - 1}` });
  }
  navRow.push({ text: `\u{1F4C4} ${page + 1}/${totalPages}`, callback_data: "base_noop" });
  if (page < totalPages - 1) {
    navRow.push({ text: "\u0412\u043F\u0435\u0440\u0451\u0434 \u27A1\uFE0F", callback_data: `base_page:${page + 1}` });
  }
  return {
    text,
    replyMarkup: {
      inline_keyboard: [
        navRow,
        [{ text: "\u{1F504} \u041E\u0431\u043D\u043E\u0432\u0438\u0442\u044C", callback_data: `base_page:${page}` }]
      ]
    }
  };
}
async function sendTelegramText(chatId, text, replyMarkup) {
  try {
    const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(12e3),
      body: JSON.stringify({
        chat_id: chatId,
        text,
        ...replyMarkup ? { reply_markup: replyMarkup } : {}
      })
    });
    const data = await res.json();
    if (!data?.ok) {
      console.warn("[Telegram Bot] sendTelegramText skipped:", data?.error_code, data?.description || "unknown error");
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.warn("[Telegram Bot] Failed to send text:", msg);
  }
}
async function editTelegramMessage(chatId, messageId, text, replyMarkup) {
  try {
    const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/editMessageText`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(12e3),
      body: JSON.stringify({
        chat_id: chatId,
        message_id: messageId,
        text,
        ...replyMarkup ? { reply_markup: replyMarkup } : { reply_markup: { inline_keyboard: [] } }
      })
    });
    const data = await res.json();
    if (!data?.ok) {
      const desc = String(data?.description || "");
      if (desc.includes("message is not modified")) {
        return true;
      }
      console.warn("[Telegram Bot] editTelegramMessage skipped:", data?.error_code, desc);
      return false;
    }
    return true;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.warn("[Telegram Bot] Failed to edit message:", msg);
    return false;
  }
}
async function sendTelegramReply(chatId, text, isPrivateChat, targetUrl = APP_URL, primaryButtonText = "\u{1F3AE} \u0418\u0433\u0440\u0430\u0442\u044C \u0432 Skibidi Universe Battle", groupStartParam = "play") {
  const groupDmUrl = !isPrivateChat ? await getBotDmUrl(groupStartParam) : null;
  const canUseWebApp = isPrivateChat && targetUrl.startsWith("https://");
  const buildKeyboard = (includeWebApp) => {
    if (!isPrivateChat && groupDmUrl) {
      return {
        inline_keyboard: [
          [
            {
              text: primaryButtonText,
              url: groupDmUrl
            }
          ]
        ]
      };
    }
    return {
      inline_keyboard: [
        ...includeWebApp ? [
          [
            {
              text: primaryButtonText,
              web_app: { url: targetUrl }
            }
          ]
        ] : [],
        [
          {
            text: includeWebApp ? "\u{1F310} \u041E\u0442\u043A\u0440\u044B\u0442\u044C \u0432 \u0431\u0440\u0430\u0443\u0437\u0435\u0440\u0435" : primaryButtonText,
            url: targetUrl
          }
        ]
      ]
    };
  };
  const postMessage = async (includeWebApp) => {
    const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(12e3),
      body: JSON.stringify({
        chat_id: chatId,
        text,
        reply_markup: buildKeyboard(includeWebApp)
      })
    });
    return res.json();
  };
  try {
    let data = await postMessage(canUseWebApp);
    if (!data?.ok && data?.error_code === 400 && canUseWebApp) {
      data = await postMessage(false);
    }
    if (!data?.ok) {
      console.warn("[Telegram Bot] sendMessage skipped:", data?.error_code, data?.description || "unknown error");
      return false;
    } else {
      console.log("[Telegram Bot] Response successfully sent to chat", chatId);
      return true;
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.warn("[Telegram Bot] Failed to send message:", msg);
    return false;
  }
}
async function handleTelegramMessage(message) {
  if (!message || !message.chat) return;
  const chatId = message.chat.id;
  const isPrivateChat = message.chat.type === "private";
  const text = (message.text || "").trim();
  const senderUsername = (message.from?.username || "").trim().toLowerCase();
  if (!text) return;
  console.log(`[Telegram Bot] Message from ${chatId} (${message.from?.username || "unknown"}): "${text}"`);
  if (senderUsername && message.from?.id) {
    saveUsernameMapping(senderUsername, String(message.from.id));
  }
  if (senderUsername && isPrivateChat) {
    saveUserChatId(senderUsername, chatId);
  }
  if (senderUsername === ADMIN_TG_USERNAME && isPrivateChat) {
    saveAdminChatId(chatId);
  }
  if (/^\/(start|play|game)(?:@\S+)?(?:\s|$)/i.test(text)) {
    const pendingItems = senderUsername ? getPendingGrantItemsForUser(senderUsername) : [];
    if (!isPrivateChat) {
      await sendTelegramReply(
        chatId,
        pendingItems.length > 0 ? "\u{1F3AE} \u0427\u0442\u043E\u0431\u044B \u0438\u0433\u0440\u0430\u0442\u044C \u0441\u043E \u0441\u0432\u043E\u0435\u0433\u043E Telegram-\u0430\u043A\u043A\u0430\u0443\u043D\u0442\u0430 \u0438 \u0437\u0430\u0431\u0440\u0430\u0442\u044C \u043D\u0430\u0433\u0440\u0430\u0434\u0443, \u043F\u0435\u0440\u0435\u0439\u0434\u0438 \u0432 \u043B\u0438\u0447\u043D\u044B\u0435 \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u044F \u0431\u043E\u0442\u0430 \u043F\u043E \u043A\u043D\u043E\u043F\u043A\u0435 \u043D\u0438\u0436\u0435 \u{1F447}" : "\u{1F3AE} \u0427\u0442\u043E\u0431\u044B \u0438\u0433\u0440\u0430\u0442\u044C \u0441\u043E \u0441\u0432\u043E\u0435\u0433\u043E Telegram-\u0430\u043A\u043A\u0430\u0443\u043D\u0442\u0430 \u0438 \u0441\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C \u043F\u0440\u043E\u0433\u0440\u0435\u0441\u0441, \u043F\u0435\u0440\u0435\u0439\u0434\u0438 \u0432 \u043B\u0438\u0447\u043D\u044B\u0435 \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u044F \u0431\u043E\u0442\u0430 \u043F\u043E \u043A\u043D\u043E\u043F\u043A\u0435 \u043D\u0438\u0436\u0435 \u{1F447}",
        false,
        APP_URL,
        pendingItems.length > 0 ? "\u{1F381} \u0417\u0430\u0431\u0440\u0430\u0442\u044C \u043D\u0430\u0433\u0440\u0430\u0434\u0443 \u0438 \u0438\u0433\u0440\u0430\u0442\u044C \u0432 \u041B\u0421" : "\u{1F4E9} \u041E\u0442\u043A\u0440\u044B\u0442\u044C \u0431\u043E\u0442\u0430 \u0432 \u041B\u0421 \u0438 \u0438\u0433\u0440\u0430\u0442\u044C",
        pendingItems.length > 0 ? "claim" : "play"
      );
      return;
    }
    if (pendingItems.length > 0) {
      const summary = summarizeGrantItems(pendingItems);
      const token = encodeGrantToken(senderUsername, pendingItems);
      const grantUrl = buildAppUrlWithGrant(token);
      const parts = formatGrantParts(summary.coins, summary.units);
      await sendTelegramReply(
        chatId,
        `\u0417\u0434\u0440\u0430\u0432\u0441\u0442\u0432\u0443\u0439, \u044D\u0442\u043E \u043C\u0435\u043D\u044E Skibidi Universe Battle!

\u{1F381} \u0423 \u0442\u0435\u0431\u044F \u0435\u0441\u0442\u044C \u043D\u0430\u0433\u0440\u0430\u0434\u0430 \u043E\u0442 @perezC4el:
${parts.join("\n")}

\u041D\u0430\u0436\u043C\u0438 \u043A\u043D\u043E\u043F\u043A\u0443 \u043D\u0438\u0436\u0435, \u0447\u0442\u043E\u0431\u044B \u0437\u0430\u0431\u0440\u0430\u0442\u044C \u0435\u0451 \u0432 \u0438\u0433\u0440\u0435 (\u0438\u043B\u0438 \u0432\u0441\u0442\u0430\u0432\u044C \u043A\u043E\u0434 \u0432 \u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 \u2192 \u0412\u043E\u0441\u0441\u0442. / \u0421\u0435\u043A\u0440\u0435\u0442\u043D\u044B\u0439 \u043A\u043E\u0434):
${token}`,
        true,
        grantUrl,
        "\u{1F381} \u0417\u0430\u0431\u0440\u0430\u0442\u044C \u043D\u0430\u0433\u0440\u0430\u0434\u0443 \u0438 \u0438\u0433\u0440\u0430\u0442\u044C"
      );
      return;
    }
    await sendTelegramReply(
      chatId,
      "\u0417\u0434\u0440\u0430\u0432\u0441\u0442\u0432\u0443\u0439, \u044D\u0442\u043E \u043C\u0435\u043D\u044E Skibidi Universe Battle, \u0434\u043B\u044F \u043D\u0430\u0447\u0430\u043B\u0430 \u0438\u0433\u0440\u044B \u043D\u0430\u0436\u043C\u0438 \u043D\u0430 \u043A\u043D\u043E\u043F\u043A\u0443",
      true
    );
    return;
  }
  if (/^\/claim(?:@\S+)?(?:\s|$)/i.test(text)) {
    if (!senderUsername) {
      await sendTelegramText(chatId, "\u274C \u0423 \u0432\u0430\u0441 \u043D\u0435 \u0443\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D @username \u0432 Telegram. \u0417\u0430\u0434\u0430\u0439\u0442\u0435 \u0435\u0433\u043E \u0432 \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0430\u0445 Telegram.");
      return;
    }
    const pendingItems = getPendingGrantItemsForUser(senderUsername);
    if (pendingItems.length === 0) {
      await sendTelegramReply(
        chatId,
        "\u{1F4ED} \u0423 \u0432\u0430\u0441 \u0441\u0435\u0439\u0447\u0430\u0441 \u043D\u0435\u0442 \u043E\u0436\u0438\u0434\u0430\u044E\u0449\u0438\u0445 \u043D\u0430\u0433\u0440\u0430\u0434.",
        isPrivateChat,
        APP_URL,
        isPrivateChat ? "\u{1F3AE} \u0418\u0433\u0440\u0430\u0442\u044C \u0432 Skibidi Universe Battle" : "\u{1F4E9} \u041E\u0442\u043A\u0440\u044B\u0442\u044C \u0431\u043E\u0442\u0430 \u0432 \u041B\u0421 \u0438 \u0438\u0433\u0440\u0430\u0442\u044C",
        "play"
      );
      return;
    }
    if (!isPrivateChat) {
      await sendTelegramReply(
        chatId,
        "\u{1F381} \u0423 \u0432\u0430\u0441 \u0435\u0441\u0442\u044C \u043E\u0436\u0438\u0434\u0430\u044E\u0449\u0430\u044F \u043D\u0430\u0433\u0440\u0430\u0434\u0430! \u041D\u0430\u0436\u043C\u0438\u0442\u0435 \u043A\u043D\u043E\u043F\u043A\u0443 \u043D\u0438\u0436\u0435, \u0447\u0442\u043E\u0431\u044B \u043F\u0435\u0440\u0435\u0439\u0442\u0438 \u0432 \u043B\u0438\u0447\u043D\u044B\u0435 \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u044F \u0431\u043E\u0442\u0430 \u0438 \u0437\u0430\u0431\u0440\u0430\u0442\u044C \u0435\u0451 \u{1F447}",
        false,
        APP_URL,
        "\u{1F381} \u0417\u0430\u0431\u0440\u0430\u0442\u044C \u043D\u0430\u0433\u0440\u0430\u0434\u0443 \u0432 \u041B\u0421",
        "claim"
      );
      return;
    }
    const summary = summarizeGrantItems(pendingItems);
    const token = encodeGrantToken(senderUsername, pendingItems);
    const grantUrl = buildAppUrlWithGrant(token);
    const parts = formatGrantParts(summary.coins, summary.units);
    await sendTelegramReply(
      chatId,
      `\u{1F381} \u0412\u0430\u0448\u0430 \u043D\u0430\u0433\u0440\u0430\u0434\u0430 \u043E\u0442 @perezC4el:
${parts.join("\n")}

\u041D\u0430\u0436\u043C\u0438\u0442\u0435 \u043A\u043D\u043E\u043F\u043A\u0443 \u043D\u0438\u0436\u0435, \u0447\u0442\u043E\u0431\u044B \u0437\u0430\u0431\u0440\u0430\u0442\u044C, \u0438\u043B\u0438 \u0432\u0432\u0435\u0434\u0438\u0442\u0435 \u043A\u043E\u0434 \u0432 \u0438\u0433\u0440\u0435 (\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 \u2192 \u0412\u043E\u0441\u0441\u0442. / \u0421\u0435\u043A\u0440\u0435\u0442\u043D\u044B\u0439 \u043A\u043E\u0434):
${token}`,
      true,
      grantUrl,
      "\u{1F381} \u0417\u0430\u0431\u0440\u0430\u0442\u044C \u043D\u0430\u0433\u0440\u0430\u0434\u0443"
    );
    return;
  }
  if (/^\/base(?:@\S+)?(?:\s|$)/i.test(text)) {
    if (senderUsername !== ADMIN_TG_USERNAME) {
      await sendTelegramText(chatId, "\u26D4 \u041A\u043E\u043C\u0430\u043D\u0434\u0430 /base \u0434\u043E\u0441\u0442\u0443\u043F\u043D\u0430 \u0442\u043E\u043B\u044C\u043A\u043E \u0430\u0434\u043C\u0438\u043D\u0438\u0441\u0442\u0440\u0430\u0442\u043E\u0440\u0443 @perezC4el.");
      return;
    }
    const report = buildBaseReportPage(0, false);
    await sendTelegramText(chatId, report.text, report.replyMarkup);
    return;
  }
  if (/^\/give(?:@\S+)?(?:\s|$)/i.test(text)) {
    if (senderUsername !== ADMIN_TG_USERNAME) {
      await sendTelegramText(chatId, "\u26D4 \u041A\u043E\u043C\u0430\u043D\u0434\u0430 /give \u0434\u043E\u0441\u0442\u0443\u043F\u043D\u0430 \u0442\u043E\u043B\u044C\u043A\u043E \u0430\u0434\u043C\u0438\u043D\u0438\u0441\u0442\u0440\u0430\u0442\u043E\u0440\u0443 @perezC4el.");
      return;
    }
    const match = text.match(/^\/give(?:@\S+)?(?:\s+([\s\S]*))?$/i);
    const args = (match?.[1] || "").trim();
    const unitsListText = Object.entries(UNIT_DISPLAY_NAMES).map(([id, name]) => `\u2022 ${id} (${name})`).join("\n");
    if (!args || args.toLowerCase() === "help") {
      await sendTelegramText(
        chatId,
        `\u{1F4D6} \u0424\u043E\u0440\u043C\u0430\u0442 \u043A\u043E\u043C\u0430\u043D\u0434\u044B:
/give @username <\u043C\u043E\u043D\u0435\u0442\u044B> <\u044E\u043D\u0438\u04421>, <\u044E\u043D\u0438\u04422>, ...

\u041F\u0440\u0438\u043C\u0435\u0440\u044B:
/give @user 500 titan, tvman
/give @user 1000
/give @user 0 Upgrade Titan TV Man, Injured Upgrade Titan TV Man

\u0414\u043E\u0441\u0442\u0443\u043F\u043D\u044B\u0435 \u044E\u043D\u0438\u0442\u044B:
${unitsListText}`
      );
      return;
    }
    const userMatch = args.match(/^\(?@?([a-zA-Z0-9_]{3,32})\)?(?:\s+([\s\S]*))?$/);
    if (!userMatch) {
      await sendTelegramText(
        chatId,
        "\u274C \u0423\u043A\u0430\u0436\u0438\u0442\u0435 \u043A\u043E\u0440\u0440\u0435\u043A\u0442\u043D\u044B\u0439 @username \u0438\u0433\u0440\u043E\u043A\u0430.\n\u041F\u0440\u0438\u043C\u0435\u0440: /give @username 500 titan, tvman"
      );
      return;
    }
    const targetUsername = normalizeTgUsername(userMatch[1]);
    const rest = (userMatch[2] || "").trim();
    if (!targetUsername || !rest) {
      await sendTelegramText(
        chatId,
        "\u274C \u0423\u043A\u0430\u0436\u0438\u0442\u0435 \u043A\u043E\u043B\u0438\u0447\u0435\u0441\u0442\u0432\u043E \u043C\u043E\u043D\u0435\u0442 \u0438/\u0438\u043B\u0438 \u044E\u043D\u0438\u0442\u043E\u0432.\n\u041F\u0440\u0438\u043C\u0435\u0440: /give @username 500 titan, tvman"
      );
      return;
    }
    let grantCoins = 0;
    let unitsRaw = rest;
    const coinsMatch = rest.match(/^\(?(\d+)\)?(?:[\s,]+([\s\S]*))?$/);
    if (coinsMatch) {
      grantCoins = Math.min(1e8, Math.max(0, parseInt(coinsMatch[1], 10) || 0));
      unitsRaw = (coinsMatch[2] || "").trim();
    }
    const rawUnitTokens = unitsRaw ? unitsRaw.split(",").map((s) => s.replace(/^[\s()]+|[\s()]+$/g, "").trim()).filter(Boolean) : [];
    const resolvedUnits = [];
    const unknownUnits = [];
    for (const token of rawUnitTokens) {
      const unitId = resolveUnitId(token);
      if (unitId) {
        if (!resolvedUnits.includes(unitId)) {
          resolvedUnits.push(unitId);
        }
      } else {
        unknownUnits.push(token);
      }
    }
    if (unknownUnits.length > 0) {
      await sendTelegramText(
        chatId,
        `\u274C \u041D\u0435\u0438\u0437\u0432\u0435\u0441\u0442\u043D\u044B\u0439 \u044E\u043D\u0438\u0442: ${unknownUnits.join(", ")}

\u0414\u043E\u0441\u0442\u0443\u043F\u043D\u044B\u0435 \u044E\u043D\u0438\u0442\u044B:
${unitsListText}`
      );
      return;
    }
    if (grantCoins === 0 && resolvedUnits.length === 0) {
      await sendTelegramText(
        chatId,
        "\u274C \u041D\u0443\u0436\u043D\u043E \u0443\u043A\u0430\u0437\u0430\u0442\u044C \u0445\u043E\u0442\u044F \u0431\u044B \u043C\u043E\u043D\u0435\u0442\u044B (>0) \u0438\u043B\u0438 \u0445\u043E\u0442\u044F \u0431\u044B \u043E\u0434\u043D\u043E\u0433\u043E \u044E\u043D\u0438\u0442\u0430."
      );
      return;
    }
    const { item, allItems } = queuePendingGrant(targetUsername, grantCoins, resolvedUnits);
    const singleToken = encodeGrantToken(targetUsername, [item]);
    const allToken = encodeGrantToken(targetUsername, allItems);
    const parts = formatGrantParts(grantCoins, resolvedUnits);
    let dmSent = false;
    const targetChatId = getUserChats()[targetUsername];
    if (targetChatId !== void 0 && targetChatId !== null) {
      const dmUrl = buildAppUrlWithGrant(allToken);
      dmSent = await sendTelegramReply(
        targetChatId,
        `\u{1F381} \u0412\u0430\u043C \u0432\u044B\u0434\u0430\u043D\u0430 \u043D\u0430\u0433\u0440\u0430\u0434\u0430 \u043E\u0442 @perezC4el!
${parts.join("\n")}

\u041D\u0430\u0436\u043C\u0438\u0442\u0435 \u043A\u043D\u043E\u043F\u043A\u0443 \u043D\u0438\u0436\u0435, \u0447\u0442\u043E\u0431\u044B \u0437\u0430\u0431\u0440\u0430\u0442\u044C \u0432 \u0438\u0433\u0440\u0435 (\u0438\u043B\u0438 \u0432\u0432\u0435\u0434\u0438\u0442\u0435 \u043A\u043E\u0434 \u0432 \u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 \u2192 \u0412\u043E\u0441\u0441\u0442. / \u0421\u0435\u043A\u0440\u0435\u0442\u043D\u044B\u0439 \u043A\u043E\u0434):
${singleToken}`,
        true,
        dmUrl,
        "\u{1F381} \u0417\u0430\u0431\u0440\u0430\u0442\u044C \u043D\u0430\u0433\u0440\u0430\u0434\u0443"
      );
    }
    await sendTelegramText(
      chatId,
      `\u2705 \u0412\u044B\u0434\u0430\u043D\u043E \u0438\u0433\u0440\u043E\u043A\u0443 @${targetUsername}:
${parts.join("\n")}

${dmSent ? "\u{1F4E9} \u0418\u0433\u0440\u043E\u043A\u0443 \u043E\u0442\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u0430 \u043A\u043D\u043E\u043F\u043A\u0430 \xAB\u0417\u0430\u0431\u0440\u0430\u0442\u044C \u043D\u0430\u0433\u0440\u0430\u0434\u0443\xBB \u043F\u0440\u044F\u043C\u043E \u0432 \u041B\u0421!" : "\u23F3 \u0418\u0433\u0440\u043E\u043A \u043F\u043E\u043B\u0443\u0447\u0438\u0442 \u043A\u043D\u043E\u043F\u043A\u0443 \xAB\u0417\u0430\u0431\u0440\u0430\u0442\u044C \u043D\u0430\u0433\u0440\u0430\u0434\u0443\xBB, \u043A\u0430\u043A \u0442\u043E\u043B\u044C\u043A\u043E \u043D\u0430\u043F\u0438\u0448\u0435\u0442 \u0431\u043E\u0442\u0443 /start \u0438\u043B\u0438 /claim (\u043B\u0438\u0431\u043E \u043D\u0430 \u0441\u0435\u0440\u0432\u0435\u0440\u0435 \u043F\u0440\u0438 \u0432\u0445\u043E\u0434\u0435 \u0432 \u0438\u0433\u0440\u0443)."}

\u{1F511} \u041E\u0434\u043D\u043E\u0440\u0430\u0437\u043E\u0432\u044B\u0439 \u043A\u043E\u0434 (\u043C\u043E\u0436\u043D\u043E \u043F\u0435\u0440\u0435\u0441\u043B\u0430\u0442\u044C \u0438\u0433\u0440\u043E\u043A\u0443, \u0432\u0432\u043E\u0434\u0438\u0442\u0441\u044F \u0432 \u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 \u2192 \u0412\u043E\u0441\u0441\u0442. \u0438\u043B\u0438 \u0432 \u0421\u0435\u043A\u0440\u0435\u0442\u043D\u044B\u0439 \u043A\u043E\u0434):
${singleToken}`
    );
  }
}
async function answerCallback(callbackQueryId, text, showAlert = false) {
  try {
    await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/answerCallbackQuery`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(8e3),
      body: JSON.stringify({
        callback_query_id: callbackQueryId,
        ...text ? { text, show_alert: showAlert } : {}
      })
    });
  } catch {
  }
}
async function handleCallbackQuery(callbackQuery) {
  if (!callbackQuery?.id) return;
  const data = String(callbackQuery.data || "");
  const senderUsername = (callbackQuery.from?.username || "").trim().toLowerCase();
  const chatId = callbackQuery.message?.chat?.id;
  const messageId = callbackQuery.message?.message_id;
  const isPrivate = callbackQuery.message?.chat?.type === "private";
  if (senderUsername && callbackQuery.from?.id) {
    saveUsernameMapping(senderUsername, String(callbackQuery.from.id));
  }
  if (senderUsername && isPrivate && chatId) {
    saveUserChatId(senderUsername, chatId);
  }
  if (senderUsername === ADMIN_TG_USERNAME && isPrivate && chatId) {
    saveAdminChatId(chatId);
  }
  if (data === "base_noop") {
    await answerCallback(callbackQuery.id);
    return;
  }
  if (data.startsWith("base_page:")) {
    if (senderUsername !== ADMIN_TG_USERNAME) {
      await answerCallback(callbackQuery.id, "\u26D4 \u0414\u043E\u0441\u0442\u0443\u043F\u043D\u043E \u0442\u043E\u043B\u044C\u043A\u043E @perezC4el", true);
      return;
    }
    const pageNum = parseInt(data.slice("base_page:".length), 10);
    const safePage = isNaN(pageNum) ? 0 : pageNum;
    const report = buildBaseReportPage(safePage, false);
    if (chatId && typeof messageId === "number") {
      const edited = await editTelegramMessage(chatId, messageId, report.text, report.replyMarkup);
      if (!edited) {
        await sendTelegramText(chatId, report.text, report.replyMarkup);
      }
    }
    await answerCallback(callbackQuery.id);
    return;
  }
  await answerCallback(callbackQuery.id);
}
var autoReportInterval = null;
async function startTelegramPolling() {
  if (isPollingRunning) return;
  if (!BOT_TOKEN) {
    console.warn("[Telegram Bot] TELEGRAM_BOT_TOKEN not set; polling disabled.");
    return;
  }
  isPollingRunning = true;
  if (!autoReportInterval) {
    autoReportInterval = setInterval(async () => {
      try {
        const adminChatId = getAdminChatId();
        if (!adminChatId) return;
        const report = buildBaseReportPage(0, true);
        await sendTelegramText(adminChatId, report.text, report.replyMarkup);
      } catch (err) {
        console.warn("[Telegram Bot] Auto report error:", err);
      }
    }, AUTO_REPORT_INTERVAL_MS);
  }
  console.log("[Telegram Bot] Initializing bot polling mode...");
  await ensureBotUsername();
  try {
    const delRes = await fetch(
      `https://api.telegram.org/bot${BOT_TOKEN}/deleteWebhook?drop_pending_updates=false`,
      { signal: AbortSignal.timeout(1e4) }
    );
    const delData = await delRes.json();
    console.log("[Telegram Bot] Webhook removal result:", delData);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.warn("[Telegram Bot] Webhook removal warning:", msg);
  }
  console.log("[Telegram Bot] Starting continuous getUpdates polling loop...");
  let backoffMs = 2e3;
  while (true) {
    try {
      const url = `https://api.telegram.org/bot${BOT_TOKEN}/getUpdates?offset=${lastUpdateId + 1}&timeout=15`;
      const res = await fetch(url, { signal: AbortSignal.timeout(25e3) });
      const data = await res.json();
      if (data && data.ok && Array.isArray(data.result)) {
        backoffMs = 2e3;
        for (const update of data.result) {
          if (update.update_id >= lastUpdateId) {
            lastUpdateId = update.update_id;
          }
          if (update.message) {
            await handleTelegramMessage(update.message);
          } else if (update.callback_query) {
            await handleCallbackQuery(update.callback_query);
          }
        }
      } else if (!data?.ok) {
        console.warn("[Telegram Bot] getUpdates non-ok:", data?.error_code, data?.description || "");
        await new Promise((resolve) => setTimeout(resolve, backoffMs));
        backoffMs = Math.min(3e4, backoffMs * 2);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`[Telegram Bot] Polling reconnect in ${backoffMs / 1e3}s:`, msg);
      await new Promise((resolve) => setTimeout(resolve, backoffMs));
      backoffMs = Math.min(3e4, backoffMs * 2);
    }
  }
}
function ensureRestoredPlayersSeeded() {
  try {
    const profiles = getProfilesData();
    const coinsData = getCoinsData();
    const grants = getPendingGrants();
    const umap = getUsernameMap();
    const now = Date.now();
    let profilesChanged = false;
    let coinsChanged = false;
    let grantsChanged = false;
    let umapChanged = false;
    const knownMappings = {
      zloi_pepsi: "8808947279",
      titanspeakermanglather: "7866097644",
      gamework4352: "7910235821"
    };
    for (const [uname, uid] of Object.entries(knownMappings)) {
      if (!umap[uname]) {
        umap[uname] = uid;
        umapChanged = true;
      }
    }
    const guestId = "guest_vlpr59zipjz";
    const guestGrantId = "restore_20261205_guest_vlpr59zipjz";
    const allUnits = {
      videotaper: true,
      brute: true,
      titan: true,
      injured_titan: true,
      pcman: true,
      executioner: true,
      tvman: true,
      speakerman: true,
      injured_tvman: true,
      clockman: true
    };
    const existingGuest = profiles[guestId];
    const guestClaimed = new Set(sanitizeGrantIds(existingGuest?.claimedGrantIds));
    if (!guestClaimed.has(guestGrantId)) {
      const nextCoins = Math.max(existingGuest?.coins || 0, coinsData[guestId] || 0, 100300);
      guestClaimed.add(guestGrantId);
      profiles[guestId] = {
        userId: guestId,
        coins: nextCoins,
        unlockedChars: { ...existingGuest?.unlockedChars || {}, ...allUnits },
        tvmanDamage: existingGuest?.tvmanDamage || 0,
        juggernautKilledByTvman: Boolean(existingGuest?.juggernautKilledByTvman),
        tvmanAchievementUnlocked: Boolean(existingGuest?.tvmanAchievementUnlocked),
        titanDamage: existingGuest?.titanDamage || 0,
        juggernautKilledByTitan: Boolean(existingGuest?.juggernautKilledByTitan),
        titanAchievementUnlocked: Boolean(existingGuest?.titanAchievementUnlocked),
        playtimeSeconds: Math.max(existingGuest?.playtimeSeconds || 0, 783),
        claimedGrantIds: sanitizeGrantIds(Array.from(guestClaimed)),
        updatedAt: Math.max(existingGuest?.updatedAt || 0, now)
      };
      coinsData[guestId] = nextCoins;
      profilesChanged = true;
      coinsChanged = true;
    }
    const recoveryGrants = [
      {
        username: "zloi_pepsi",
        userId: "8808947279",
        id: "restore_20261205_zloi_pepsi",
        coins: 2310,
        units: ["titan", "speakerman", "pcman", "executioner"]
      },
      {
        username: "titanspeakermanglather",
        userId: "7866097644",
        id: "restore_20261205_titanspeakermanglather",
        coins: 20880,
        units: ["speakerman", "titan", "tvman", "executioner", "pcman"]
      },
      {
        username: "gamework4352",
        userId: "7910235821",
        id: "g_mxaazpdw_96e161",
        coins: 12880,
        units: ["speakerman", "titan", "tvman", "executioner", "pcman"]
      }
    ];
    for (const rec of recoveryGrants) {
      const targetProfile = profiles[rec.userId];
      const alreadyClaimed = sanitizeGrantIds(targetProfile?.claimedGrantIds).includes(rec.id);
      if (alreadyClaimed) continue;
      const currentItems = normalizeGrantItems(grants[rec.username]);
      if (currentItems.some((item) => item.id === rec.id)) continue;
      const nextItems = [
        ...currentItems,
        {
          id: rec.id,
          coins: rec.coins,
          units: rec.units.filter((u) => Boolean(UNIT_DISPLAY_NAMES[u])),
          createdAt: now
        }
      ].slice(-25);
      const summary = summarizeGrantItems(nextItems);
      grants[rec.username] = {
        coins: summary.coins,
        units: summary.units,
        items: nextItems,
        updatedAt: now
      };
      grantsChanged = true;
    }
    if (umapChanged) writeJsonFile(usernameMapFile, umap);
    if (profilesChanged) saveProfilesData(profiles);
    if (coinsChanged) saveCoinsData(coinsData);
    if (grantsChanged) writeJsonFile(pendingGrantsFile, grants);
  } catch (err) {
    console.warn("[Server] Failed to seed restored players:", err);
  }
}
async function startServer() {
  ensureRestoredPlayersSeeded();
  const app = express();
  const defaultJsonParser = express.json({ limit: "100kb" });
  app.use((req, res, next) => {
    if (req.path === "/api/admin/server-restore" || req.path === "/api/admin/legacy-import") return next();
    return defaultJsonParser(req, res, next);
  });
  const allowedOrigins = /* @__PURE__ */ new Set(["https://banper4ik.github.io"]);
  try {
    allowedOrigins.add(new URL(APP_URL).origin);
  } catch {
  }
  app.use("/api", (req, res, next) => {
    const origin = typeof req.headers.origin === "string" ? req.headers.origin : "";
    const host = typeof req.headers.host === "string" ? req.headers.host : "";
    const isSameHost = Boolean(origin) && Boolean(host) && (origin === `https://${host}` || origin === `http://${host}`);
    if (origin && (allowedOrigins.has(origin) || isSameHost)) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Vary", "Origin");
      res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, x-admin-key");
    }
    if (req.method === "OPTIONS") {
      return res.sendStatus(204);
    }
    next();
  });
  const ADMIN_PASSCODE = "banper4ik_admin_2026";
  const requireVerifiedAdmin = async (req, res, next) => {
    const adminKey = req.headers["x-admin-key"];
    if (adminKey === ADMIN_PASSCODE) {
      return next();
    }
    const authHeader = typeof req.headers.authorization === "string" ? req.headers.authorization : "";
    if (!authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Missing Authorization token or x-admin-key" });
    }
    const token = authHeader.slice("Bearer ".length).trim();
    if (!token || token.length > 8192) {
      return res.status(401).json({ error: "Invalid Authorization token" });
    }
    try {
      const decoded = await firebaseAdminAuth.verifyIdToken(token);
      if (!decoded.email_verified || !decoded.email || !ADMIN_FIREBASE_EMAILS.has(decoded.email)) {
        return res.status(403).json({ error: "Forbidden: verified admin required" });
      }
      next();
    } catch {
      return res.status(401).json({ error: "Unauthorized: token verification failed" });
    }
  };
  const clampServerInt = (val, max = 1e9) => {
    if (typeof val !== "number" || !Number.isFinite(val)) return 0;
    return Math.max(0, Math.min(max, Math.floor(val)));
  };
  const sanitizeServerUnlocked = (raw) => {
    const out = { videotaper: true, brute: true };
    if (raw && typeof raw === "object" && !Array.isArray(raw)) {
      for (const [k, v] of Object.entries(raw)) {
        if (!FORBIDDEN_KEYS.has(k) && v === true && Boolean(UNIT_DISPLAY_NAMES[k])) {
          out[k] = true;
        }
      }
    }
    return out;
  };
  const buildServerBackupPayload = () => {
    const rawProfiles = getProfilesData();
    const rawCoins = getCoinsData();
    const rawGrants = getPendingGrants();
    const rawUmap = getUsernameMap();
    const profiles = {};
    const allIds = /* @__PURE__ */ new Set([...Object.keys(rawProfiles), ...Object.keys(rawCoins)]);
    for (const uid of Array.from(allIds).sort()) {
      if (FORBIDDEN_KEYS.has(uid) || !isSafeUserId(uid)) continue;
      const p = rawProfiles[uid] && typeof rawProfiles[uid] === "object" ? rawProfiles[uid] : {};
      const coins = Math.max(clampServerInt(p.coins), clampServerInt(rawCoins[uid]));
      const unlockedChars = sanitizeServerUnlocked(p.unlockedChars);
      const playtimeSeconds = clampServerInt(p.playtimeSeconds);
      const tvmanDamage = clampServerInt(p.tvmanDamage);
      const titanDamage = clampServerInt(p.titanDamage);
      const speakermanDamage = clampServerInt(p.speakermanDamage);
      const scientistKilledByTitan = clampServerInt(p.scientistKilledByTitan, 1e6);
      const scientistKilledByTvman = clampServerInt(p.scientistKilledByTvman, 1e6);
      const gman4KilledAny = clampServerInt(p.gman4KilledAny, 1e6);
      const scientistKilledAny = clampServerInt(p.scientistKilledAny, 1e6);
      const skullKilledAny = clampServerInt(p.skullKilledAny, 1e6);
      const naGman4ByTvman = clampServerInt(p.naGman4ByTvman, 1e6);
      const naGman4ByTitan = clampServerInt(p.naGman4ByTitan, 1e6);
      const naGman4BySpeakerman = clampServerInt(p.naGman4BySpeakerman, 1e6);
      const naJuggernautAny = clampServerInt(p.naJuggernautAny, 1e6);
      const naWatchmanAny = clampServerInt(p.naWatchmanAny, 1e6);
      const naDetainerAny = clampServerInt(p.naDetainerAny, 1e6);
      const naAstroufoAny = clampServerInt(p.naAstroufoAny, 1e6);
      const gbGman4Any = clampServerInt(p.gbGman4Any, 1e6);
      const gbSciByUsc = clampServerInt(p.gbSciByUsc, 1e6);
      const gbSkullByMafia = clampServerInt(p.gbSkullByMafia, 1e6);
      const ydJuggByTvman = clampServerInt(p.ydJuggByTvman, 1e6);
      const ydDetainerAny = clampServerInt(p.ydDetainerAny, 1e6);
      const ydDamageAny = clampServerInt(p.ydDamageAny);
      const ydSciByTvman = clampServerInt(p.ydSciByTvman, 1e6);
      const ighDoomCh2 = clampServerInt(p.ighDoomCh2, 1e6);
      const ighDuchess = clampServerInt(p.ighDuchess, 1e6);
      const ighJuggernaut = clampServerInt(p.ighJuggernaut, 1e6);
      const atSpeakermanDamage = clampServerInt(p.atSpeakermanDamage);
      const atJuggByTvman = clampServerInt(p.atJuggByTvman, 1e6);
      const atWatchmanAny = clampServerInt(p.atWatchmanAny, 1e6);
      const charMastery = {};
      if (p.charMastery && typeof p.charMastery === "object") {
        for (const charKey of Object.keys(UNIT_DISPLAY_NAMES)) {
          const val = clampServerInt(p.charMastery[charKey], 1e8);
          if (val > 0) charMastery[charKey] = val;
        }
      }
      const claimedGrantIds = sanitizeGrantIds(p.claimedGrantIds).sort();
      const customNickname = typeof p.customNickname === "string" && p.customNickname.trim() ? p.customNickname.trim().slice(0, 20) : void 0;
      const username = normalizeTgUsername(typeof p.username === "string" ? p.username : "");
      profiles[uid] = {
        userId: uid,
        coins,
        unlockedChars,
        ...customNickname ? { customNickname } : {},
        ...username ? { username } : {},
        tvmanDamage,
        juggernautKilledByTvman: Boolean(p.juggernautKilledByTvman),
        tvmanAchievementUnlocked: Boolean(p.tvmanAchievementUnlocked),
        titanDamage,
        juggernautKilledByTitan: Boolean(p.juggernautKilledByTitan),
        titanAchievementUnlocked: Boolean(p.titanAchievementUnlocked),
        speakermanDamage,
        scientistKilledByTitan,
        scientistKilledByTvman,
        gman4KilledAny,
        speakermanAchievementUnlocked: Boolean(p.speakermanAchievementUnlocked),
        scientistKilledAny,
        skullKilledAny,
        mafiaAchievementUnlocked: Boolean(p.mafiaAchievementUnlocked),
        naGman4ByTvman,
        naGman4ByTitan,
        naGman4BySpeakerman,
        naJuggernautAny,
        naWatchmanAny,
        naDetainerAny,
        naAstroufoAny,
        newAllianceQuestUnlocked: Boolean(p.newAllianceQuestUnlocked),
        gbGman4Any,
        gbSciByUsc,
        gbSkullByMafia,
        gBossQuestUnlocked: Boolean(p.gBossQuestUnlocked),
        ydJuggByTvman,
        ydDetainerAny,
        ydDamageAny,
        ydSciByTvman,
        yourDoomQuestUnlocked: Boolean(p.yourDoomQuestUnlocked),
        ighDoomCh2,
        ighDuchess,
        ighJuggernaut,
        iGodHereQuestUnlocked: Boolean(p.iGodHereQuestUnlocked),
        atSpeakermanDamage,
        atJuggByTvman,
        atWatchmanAny,
        astroTechQuestUnlocked: Boolean(p.astroTechQuestUnlocked),
        charMastery,
        playtimeSeconds,
        claimedGrantIds,
        updatedAt: clampServerInt(p.updatedAt, Number.MAX_SAFE_INTEGER)
      };
    }
    const pendingGrants = {};
    let pendingGrantCount = 0;
    for (const rawKey of Object.keys(rawGrants).sort()) {
      if (FORBIDDEN_KEYS.has(rawKey)) continue;
      const norm = normalizeTgUsername(rawKey);
      if (!norm) continue;
      const items = normalizeGrantItems(rawGrants[rawKey]).slice(-25);
      if (items.length === 0) continue;
      const summary = summarizeGrantItems(items);
      pendingGrants[norm] = {
        coins: summary.coins,
        units: summary.units.sort(),
        items,
        updatedAt: clampServerInt(rawGrants[rawKey]?.updatedAt, Number.MAX_SAFE_INTEGER)
      };
      pendingGrantCount += items.length;
    }
    const usernameMap = {};
    for (const rawKey of Object.keys(rawUmap).sort()) {
      if (FORBIDDEN_KEYS.has(rawKey)) continue;
      const norm = normalizeTgUsername(rawKey);
      const mappedId = typeof rawUmap[rawKey] === "string" ? rawUmap[rawKey].trim() : "";
      if (norm && mappedId && !mappedId.startsWith("guest_") && isSafeUserId(mappedId)) {
        usernameMap[norm] = mappedId;
      }
    }
    const snapshotObj = {
      version: 1,
      profiles,
      pendingGrants,
      usernameMap
    };
    const payloadJson = JSON.stringify(snapshotObj);
    const payloadHash = crypto.createHash("sha256").update(payloadJson).digest("hex");
    return {
      payloadJson,
      payloadHash,
      playerCount: Object.keys(profiles).length,
      pendingGrantCount,
      tooLarge: payloadJson.length > MAX_BACKUP_PAYLOAD_CHARS
    };
  };
  app.get("/api/admin/server-backup", requireVerifiedAdmin, (_req, res) => {
    const snap = buildServerBackupPayload();
    if (snap.tooLarge) {
      return res.status(413).json({
        error: "\u0421\u043D\u0438\u043C\u043E\u043A \u0431\u0430\u0437\u044B \u043F\u0440\u0435\u0432\u044B\u0448\u0430\u0435\u0442 \u043B\u0438\u043C\u0438\u0442 \u043E\u0434\u043D\u043E\u0433\u043E \u0434\u043E\u043A\u0443\u043C\u0435\u043D\u0442\u0430 Firestore (400 \u041A\u0411).",
        playerCount: snap.playerCount,
        pendingGrantCount: snap.pendingGrantCount
      });
    }
    res.json({
      payloadJson: snap.payloadJson,
      payloadHash: snap.payloadHash,
      playerCount: snap.playerCount,
      pendingGrantCount: snap.pendingGrantCount
    });
  });
  app.post(
    "/api/admin/server-restore",
    express.json({ limit: "512kb" }),
    requireVerifiedAdmin,
    (req, res) => {
      const payloadJson = typeof req.body?.payloadJson === "string" ? req.body.payloadJson : "";
      if (!payloadJson || payloadJson.length < 2 || payloadJson.length > 4e5) {
        return res.status(400).json({ error: "\u041D\u0435\u043A\u043E\u0440\u0440\u0435\u043A\u0442\u043D\u044B\u0439 \u0440\u0430\u0437\u043C\u0435\u0440 \u0440\u0435\u0437\u0435\u0440\u0432\u043D\u043E\u0439 \u043A\u043E\u043F\u0438\u0438." });
      }
      let parsed;
      try {
        parsed = JSON.parse(payloadJson);
      } catch {
        return res.status(400).json({ error: "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0440\u0430\u0437\u043E\u0431\u0440\u0430\u0442\u044C JSON \u0440\u0435\u0437\u0435\u0440\u0432\u043D\u043E\u0439 \u043A\u043E\u043F\u0438\u0438." });
      }
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed) || parsed.version !== 1) {
        return res.status(400).json({ error: "\u041D\u0435\u043F\u043E\u0434\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u0435\u043C\u0430\u044F \u0432\u0435\u0440\u0441\u0438\u044F \u0440\u0435\u0437\u0435\u0440\u0432\u043D\u043E\u0439 \u043A\u043E\u043F\u0438\u0438." });
      }
      const profiles = getProfilesData();
      const coinsData = getCoinsData();
      const grants = getPendingGrants();
      const umap = getUsernameMap();
      let umapChanged = false;
      let profilesChanged = false;
      let coinsChanged = false;
      let grantsChanged = false;
      let addedPlayers = 0;
      let updatedPlayers = 0;
      let addedGrants = 0;
      if (parsed.usernameMap && typeof parsed.usernameMap === "object" && !Array.isArray(parsed.usernameMap)) {
        for (const [rawUname, rawUid] of Object.entries(parsed.usernameMap)) {
          if (FORBIDDEN_KEYS.has(rawUname)) continue;
          const norm = normalizeTgUsername(rawUname);
          const uid = typeof rawUid === "string" ? rawUid.trim() : "";
          if (norm && uid && !uid.startsWith("guest_") && isSafeUserId(uid) && !umap[norm]) {
            umap[norm] = uid;
            umapChanged = true;
          }
        }
      }
      if (parsed.profiles && typeof parsed.profiles === "object" && !Array.isArray(parsed.profiles)) {
        for (const [uid, rawIncoming] of Object.entries(parsed.profiles)) {
          if (FORBIDDEN_KEYS.has(uid) || !isSafeUserId(uid)) continue;
          if (!rawIncoming || typeof rawIncoming !== "object" || Array.isArray(rawIncoming)) continue;
          const inc = rawIncoming;
          const cur = profiles[uid];
          const incUnlocked = sanitizeServerUnlocked(inc.unlockedChars);
          const curUnlocked = sanitizeServerUnlocked(cur?.unlockedChars);
          const mergedUnlocked = { ...curUnlocked, ...incUnlocked };
          const incCoins = clampServerInt(inc.coins);
          const curCoins = Math.max(clampServerInt(cur?.coins), clampServerInt(coinsData[uid]));
          const mergedCoins = Math.max(curCoins, incCoins);
          const incPlaytime = clampServerInt(inc.playtimeSeconds);
          const curPlaytime = clampServerInt(cur?.playtimeSeconds);
          const mergedPlaytime = Math.max(curPlaytime, incPlaytime);
          if (mergedPlaytime >= 3600) {
            mergedUnlocked.clockman = true;
          }
          const mergedTvDmg = Math.max(clampServerInt(cur?.tvmanDamage), clampServerInt(inc.tvmanDamage));
          const mergedTitanDmg = Math.max(clampServerInt(cur?.titanDamage), clampServerInt(inc.titanDamage));
          const mergedSpeakerDmg = Math.max(clampServerInt(cur?.speakermanDamage), clampServerInt(inc.speakermanDamage));
          const mergedSciTitan = Math.max(
            clampServerInt(cur?.scientistKilledByTitan, 1e6),
            clampServerInt(inc.scientistKilledByTitan, 1e6)
          );
          const mergedSciTv = Math.max(
            clampServerInt(cur?.scientistKilledByTvman, 1e6),
            clampServerInt(inc.scientistKilledByTvman, 1e6)
          );
          const mergedGman4Any = Math.max(
            clampServerInt(cur?.gman4KilledAny, 1e6),
            clampServerInt(inc.gman4KilledAny, 1e6)
          );
          const mergedSciAny = Math.max(
            clampServerInt(cur?.scientistKilledAny, 1e6),
            clampServerInt(inc.scientistKilledAny, 1e6)
          );
          const mergedSkullAny = Math.max(
            clampServerInt(cur?.skullKilledAny, 1e6),
            clampServerInt(inc.skullKilledAny, 1e6)
          );
          const mergedMafiaAch = Boolean(
            cur?.mafiaAchievementUnlocked || inc.mafiaAchievementUnlocked || mergedUnlocked.executioner && mergedSciAny >= 2 && mergedSkullAny >= 5
          );
          if (mergedMafiaAch) {
            mergedUnlocked.mafia = true;
          }
          const mergedNaGman4Tv = Math.max(
            clampServerInt(cur?.naGman4ByTvman, 1e6),
            clampServerInt(inc.naGman4ByTvman, 1e6)
          );
          const mergedNaGman4Titan = Math.max(
            clampServerInt(cur?.naGman4ByTitan, 1e6),
            clampServerInt(inc.naGman4ByTitan, 1e6)
          );
          const mergedNaGman4Speaker = Math.max(
            clampServerInt(cur?.naGman4BySpeakerman, 1e6),
            clampServerInt(inc.naGman4BySpeakerman, 1e6)
          );
          const mergedNaJugg = Math.max(
            clampServerInt(cur?.naJuggernautAny, 1e6),
            clampServerInt(inc.naJuggernautAny, 1e6)
          );
          const mergedNaWatchman = Math.max(
            clampServerInt(cur?.naWatchmanAny, 1e6),
            clampServerInt(inc.naWatchmanAny, 1e6)
          );
          const mergedNaDetainer = Math.max(
            clampServerInt(cur?.naDetainerAny, 1e6),
            clampServerInt(inc.naDetainerAny, 1e6)
          );
          const mergedNaAstroufo = Math.max(
            clampServerInt(cur?.naAstroufoAny, 1e6),
            clampServerInt(inc.naAstroufoAny, 1e6)
          );
          const mergedNewAlliance = Boolean(
            cur?.newAllianceQuestUnlocked || inc.newAllianceQuestUnlocked || mergedNaGman4Tv >= 3 && mergedNaGman4Titan >= 3 && mergedNaGman4Speaker >= 3 && mergedNaJugg >= 2 && mergedNaWatchman >= 1 && mergedNaDetainer >= 5 && mergedNaAstroufo >= 1
          );
          if (mergedMafiaAch && mergedNewAlliance) {
            mergedUnlocked.upgrade_scientist = true;
          }
          const mergedGbGman4Any = Math.max(
            clampServerInt(cur?.gbGman4Any, 1e6),
            clampServerInt(inc.gbGman4Any, 1e6)
          );
          const mergedGbSciByUsc = Math.max(
            clampServerInt(cur?.gbSciByUsc, 1e6),
            clampServerInt(inc.gbSciByUsc, 1e6)
          );
          const mergedGbSkullByMafia = Math.max(
            clampServerInt(cur?.gbSkullByMafia, 1e6),
            clampServerInt(inc.gbSkullByMafia, 1e6)
          );
          const mergedGBoss = Boolean(
            cur?.gBossQuestUnlocked || inc.gBossQuestUnlocked || mergedGbGman4Any >= 35 && mergedGbSciByUsc >= 15 && mergedGbSkullByMafia >= 20
          );
          const mergedYdJuggByTvman = Math.max(
            clampServerInt(cur?.ydJuggByTvman, 1e6),
            clampServerInt(inc.ydJuggByTvman, 1e6)
          );
          const mergedYdDetainerAny = Math.max(
            clampServerInt(cur?.ydDetainerAny, 1e6),
            clampServerInt(inc.ydDetainerAny, 1e6)
          );
          const mergedYdDamageAny = Math.max(
            clampServerInt(cur?.ydDamageAny),
            clampServerInt(inc.ydDamageAny)
          );
          const mergedYdSciByTvman = Math.max(
            clampServerInt(cur?.ydSciByTvman, 1e6),
            clampServerInt(inc.ydSciByTvman, 1e6)
          );
          const mergedCharMastery = {};
          const curM = cur?.charMastery && typeof cur.charMastery === "object" ? cur.charMastery : {};
          const incM = inc.charMastery && typeof inc.charMastery === "object" ? inc.charMastery : {};
          for (const charKey of Object.keys(UNIT_DISPLAY_NAMES)) {
            const val = Math.max(
              clampServerInt(curM[charKey], 1e8),
              clampServerInt(incM[charKey], 1e8)
            );
            if (val > 0) mergedCharMastery[charKey] = val;
          }
          const mergedYourDoom = Boolean(
            cur?.yourDoomQuestUnlocked || inc.yourDoomQuestUnlocked || mergedYdJuggByTvman >= 10 && mergedYdDetainerAny >= 10 && Math.floor((mergedCharMastery.tvman || 0) / 150) >= 50 && mergedUnlocked.injured_tvman && mergedYdDamageAny >= 2e4 && mergedYdSciByTvman >= 75
          );
          const mergedIghDoomCh2 = Math.max(
            clampServerInt(cur?.ighDoomCh2, 1e6),
            clampServerInt(inc.ighDoomCh2, 1e6)
          );
          const mergedIghDuchess = Math.max(
            clampServerInt(cur?.ighDuchess, 1e6),
            clampServerInt(inc.ighDuchess, 1e6)
          );
          const mergedIghJuggernaut = Math.max(
            clampServerInt(cur?.ighJuggernaut, 1e6),
            clampServerInt(inc.ighJuggernaut, 1e6)
          );
          const mergedIGodHere = Boolean(
            cur?.iGodHereQuestUnlocked || inc.iGodHereQuestUnlocked || mergedIghDoomCh2 >= 10 && mergedIghDuchess >= 50 && mergedIghJuggernaut >= 30 && mergedUnlocked.tvman && mergedUnlocked.injured_tvman && mergedUnlocked.watchman_tvman
          );
          const mergedAtSpeakermanDamage = Math.max(
            clampServerInt(cur?.atSpeakermanDamage),
            clampServerInt(inc.atSpeakermanDamage)
          );
          const mergedAtJuggByTvman = Math.max(
            clampServerInt(cur?.atJuggByTvman, 1e6),
            clampServerInt(inc.atJuggByTvman, 1e6)
          );
          const mergedAtWatchmanAny = Math.max(
            clampServerInt(cur?.atWatchmanAny, 1e6),
            clampServerInt(inc.atWatchmanAny, 1e6)
          );
          const mergedAstroTech = Boolean(
            cur?.astroTechQuestUnlocked || inc.astroTechQuestUnlocked || mergedUnlocked.injured_speakerman && mergedAtSpeakermanDamage >= 7500 && mergedAtJuggByTvman >= 5 && mergedAtWatchmanAny >= 3
          );
          const mergedClaimed = sanitizeGrantIds([
            ...sanitizeGrantIds(cur?.claimedGrantIds),
            ...sanitizeGrantIds(inc.claimedGrantIds)
          ]);
          const incNick = typeof inc.customNickname === "string" && inc.customNickname.trim() ? inc.customNickname.trim().slice(0, 20) : void 0;
          const curNick = typeof cur?.customNickname === "string" && cur.customNickname.trim() ? cur.customNickname.trim().slice(0, 20) : void 0;
          const incUpdated = clampServerInt(inc.updatedAt, Number.MAX_SAFE_INTEGER);
          const curUpdated = clampServerInt(cur?.updatedAt, Number.MAX_SAFE_INTEGER);
          const mergedNick = curNick && incNick ? incUpdated > curUpdated ? incNick : curNick : curNick || incNick;
          const incUname = normalizeTgUsername(typeof inc.username === "string" ? inc.username : "");
          const curUname = normalizeTgUsername(typeof cur?.username === "string" ? cur.username : "");
          const mergedUname = curUname || incUname;
          if (mergedUname && !uid.startsWith("guest_") && !umap[mergedUname]) {
            umap[mergedUname] = uid;
            umapChanged = true;
          }
          const nextProfile = {
            userId: uid,
            coins: mergedCoins,
            unlockedChars: mergedUnlocked,
            ...mergedNick ? { customNickname: mergedNick } : {},
            ...mergedUname ? { username: mergedUname } : {},
            tvmanDamage: mergedTvDmg,
            juggernautKilledByTvman: Boolean(cur?.juggernautKilledByTvman || inc.juggernautKilledByTvman),
            tvmanAchievementUnlocked: Boolean(cur?.tvmanAchievementUnlocked || inc.tvmanAchievementUnlocked),
            titanDamage: mergedTitanDmg,
            juggernautKilledByTitan: Boolean(cur?.juggernautKilledByTitan || inc.juggernautKilledByTitan),
            titanAchievementUnlocked: Boolean(cur?.titanAchievementUnlocked || inc.titanAchievementUnlocked),
            speakermanDamage: mergedSpeakerDmg,
            scientistKilledByTitan: mergedSciTitan,
            scientistKilledByTvman: mergedSciTv,
            gman4KilledAny: mergedGman4Any,
            speakermanAchievementUnlocked: Boolean(
              cur?.speakermanAchievementUnlocked || inc.speakermanAchievementUnlocked || mergedSciTitan >= 2 && mergedSciTv >= 5 && mergedGman4Any >= 5 && mergedSpeakerDmg >= 1e4
            ),
            scientistKilledAny: mergedSciAny,
            skullKilledAny: mergedSkullAny,
            mafiaAchievementUnlocked: mergedMafiaAch,
            naGman4ByTvman: mergedNaGman4Tv,
            naGman4ByTitan: mergedNaGman4Titan,
            naGman4BySpeakerman: mergedNaGman4Speaker,
            naJuggernautAny: mergedNaJugg,
            naWatchmanAny: mergedNaWatchman,
            naDetainerAny: mergedNaDetainer,
            naAstroufoAny: mergedNaAstroufo,
            newAllianceQuestUnlocked: mergedNewAlliance,
            gbGman4Any: mergedGbGman4Any,
            gbSciByUsc: mergedGbSciByUsc,
            gbSkullByMafia: mergedGbSkullByMafia,
            gBossQuestUnlocked: mergedGBoss,
            ydJuggByTvman: mergedYdJuggByTvman,
            ydDetainerAny: mergedYdDetainerAny,
            ydDamageAny: mergedYdDamageAny,
            ydSciByTvman: mergedYdSciByTvman,
            yourDoomQuestUnlocked: mergedYourDoom,
            ighDoomCh2: mergedIghDoomCh2,
            ighDuchess: mergedIghDuchess,
            ighJuggernaut: mergedIghJuggernaut,
            iGodHereQuestUnlocked: mergedIGodHere,
            atSpeakermanDamage: mergedAtSpeakermanDamage,
            atJuggByTvman: mergedAtJuggByTvman,
            atWatchmanAny: mergedAtWatchmanAny,
            astroTechQuestUnlocked: mergedAstroTech,
            charMastery: mergedCharMastery,
            playtimeSeconds: mergedPlaytime,
            claimedGrantIds: mergedClaimed,
            updatedAt: Math.max(curUpdated, incUpdated)
          };
          if (!cur) {
            profiles[uid] = nextProfile;
            addedPlayers++;
            profilesChanged = true;
          } else {
            const changed = nextProfile.coins !== clampServerInt(cur.coins) || nextProfile.playtimeSeconds !== curPlaytime || nextProfile.tvmanDamage !== clampServerInt(cur.tvmanDamage) || nextProfile.titanDamage !== clampServerInt(cur.titanDamage) || nextProfile.speakermanDamage !== clampServerInt(cur.speakermanDamage) || nextProfile.scientistKilledByTitan !== clampServerInt(cur.scientistKilledByTitan, 1e6) || nextProfile.scientistKilledByTvman !== clampServerInt(cur.scientistKilledByTvman, 1e6) || nextProfile.gman4KilledAny !== clampServerInt(cur.gman4KilledAny, 1e6) || nextProfile.scientistKilledAny !== clampServerInt(cur.scientistKilledAny, 1e6) || nextProfile.skullKilledAny !== clampServerInt(cur.skullKilledAny, 1e6) || nextProfile.naGman4ByTvman !== clampServerInt(cur.naGman4ByTvman, 1e6) || nextProfile.naGman4ByTitan !== clampServerInt(cur.naGman4ByTitan, 1e6) || nextProfile.naGman4BySpeakerman !== clampServerInt(cur.naGman4BySpeakerman, 1e6) || nextProfile.naJuggernautAny !== clampServerInt(cur.naJuggernautAny, 1e6) || nextProfile.naWatchmanAny !== clampServerInt(cur.naWatchmanAny, 1e6) || nextProfile.naDetainerAny !== clampServerInt(cur.naDetainerAny, 1e6) || nextProfile.naAstroufoAny !== clampServerInt(cur.naAstroufoAny, 1e6) || nextProfile.gbGman4Any !== clampServerInt(cur.gbGman4Any, 1e6) || nextProfile.gbSciByUsc !== clampServerInt(cur.gbSciByUsc, 1e6) || nextProfile.gbSkullByMafia !== clampServerInt(cur.gbSkullByMafia, 1e6) || nextProfile.ydJuggByTvman !== clampServerInt(cur.ydJuggByTvman, 1e6) || nextProfile.ydDetainerAny !== clampServerInt(cur.ydDetainerAny, 1e6) || nextProfile.ydDamageAny !== clampServerInt(cur.ydDamageAny) || nextProfile.ydSciByTvman !== clampServerInt(cur.ydSciByTvman, 1e6) || nextProfile.ighDoomCh2 !== clampServerInt(cur.ighDoomCh2, 1e6) || nextProfile.ighDuchess !== clampServerInt(cur.ighDuchess, 1e6) || nextProfile.ighJuggernaut !== clampServerInt(cur.ighJuggernaut, 1e6) || nextProfile.atSpeakermanDamage !== clampServerInt(cur.atSpeakermanDamage) || nextProfile.atJuggByTvman !== clampServerInt(cur.atJuggByTvman, 1e6) || nextProfile.atWatchmanAny !== clampServerInt(cur.atWatchmanAny, 1e6) || Object.keys(nextProfile.unlockedChars).length !== Object.keys(curUnlocked).length || nextProfile.claimedGrantIds.length !== sanitizeGrantIds(cur.claimedGrantIds).length || nextProfile.customNickname !== curNick || nextProfile.juggernautKilledByTvman !== Boolean(cur.juggernautKilledByTvman) || nextProfile.tvmanAchievementUnlocked !== Boolean(cur.tvmanAchievementUnlocked) || nextProfile.juggernautKilledByTitan !== Boolean(cur.juggernautKilledByTitan) || nextProfile.titanAchievementUnlocked !== Boolean(cur.titanAchievementUnlocked) || nextProfile.speakermanAchievementUnlocked !== Boolean(cur.speakermanAchievementUnlocked) || nextProfile.mafiaAchievementUnlocked !== Boolean(cur.mafiaAchievementUnlocked) || nextProfile.newAllianceQuestUnlocked !== Boolean(cur.newAllianceQuestUnlocked) || nextProfile.gBossQuestUnlocked !== Boolean(cur.gBossQuestUnlocked) || nextProfile.yourDoomQuestUnlocked !== Boolean(cur.yourDoomQuestUnlocked) || nextProfile.iGodHereQuestUnlocked !== Boolean(cur.iGodHereQuestUnlocked) || nextProfile.astroTechQuestUnlocked !== Boolean(cur.astroTechQuestUnlocked) || Object.keys(UNIT_DISPLAY_NAMES).some(
              (ck) => (mergedCharMastery[ck] || 0) !== clampServerInt(curM[ck], 1e8)
            );
            if (changed) {
              profiles[uid] = nextProfile;
              updatedPlayers++;
              profilesChanged = true;
            }
          }
          if (coinsData[uid] !== mergedCoins) {
            coinsData[uid] = mergedCoins;
            coinsChanged = true;
          }
        }
      }
      if (parsed.pendingGrants && typeof parsed.pendingGrants === "object" && !Array.isArray(parsed.pendingGrants)) {
        for (const [rawUname, rawEntry] of Object.entries(parsed.pendingGrants)) {
          if (FORBIDDEN_KEYS.has(rawUname)) continue;
          const norm = normalizeTgUsername(rawUname);
          if (!norm || !rawEntry || typeof rawEntry !== "object" || Array.isArray(rawEntry)) continue;
          const incomingItems = normalizeGrantItems(rawEntry);
          if (incomingItems.length === 0) continue;
          const mappedUid = umap[norm];
          const claimedSet = new Set(
            mappedUid && profiles[mappedUid] ? sanitizeGrantIds(profiles[mappedUid].claimedGrantIds) : []
          );
          const currentItems = normalizeGrantItems(grants[norm]);
          const existingIds = new Set(currentItems.map((it) => it.id));
          const toAdd = incomingItems.filter((it) => !existingIds.has(it.id) && !claimedSet.has(it.id));
          if (toAdd.length === 0) continue;
          const mergedItems = [...currentItems, ...toAdd].slice(-25);
          const summary = summarizeGrantItems(mergedItems);
          grants[norm] = {
            coins: summary.coins,
            units: summary.units,
            items: mergedItems,
            updatedAt: Date.now()
          };
          addedGrants += toAdd.length;
          grantsChanged = true;
        }
      }
      if (umapChanged) writeJsonFile(usernameMapFile, umap);
      if (profilesChanged) saveProfilesData(profiles);
      if (coinsChanged) saveCoinsData(coinsData);
      if (grantsChanged) writeJsonFile(pendingGrantsFile, grants);
      const postSnap = buildServerBackupPayload();
      res.json({
        ok: true,
        addedPlayers,
        updatedPlayers,
        addedGrants,
        totalPlayers: postSnap.playerCount,
        totalPendingGrants: postSnap.pendingGrantCount,
        payloadHash: postSnap.payloadHash
      });
    }
  );
  app.post(
    "/api/admin/legacy-import",
    express.json({ limit: "512kb" }),
    requireVerifiedAdmin,
    (req, res) => {
      const rawList = Array.isArray(req.body?.profiles) ? req.body.profiles : [];
      if (!rawList.length || rawList.length > 500) {
        return res.status(400).json({ error: "\u0421\u043F\u0438\u0441\u043E\u043A \u043F\u0440\u043E\u0444\u0438\u043B\u0435\u0439 \u043F\u0443\u0441\u0442 \u0438\u043B\u0438 \u043F\u0440\u0435\u0432\u044B\u0448\u0430\u0435\u0442 \u043B\u0438\u043C\u0438\u0442." });
      }
      const profiles = getProfilesData();
      const coinsData = getCoinsData();
      const umap = getUsernameMap();
      let profilesChanged = false;
      let coinsChanged = false;
      let umapChanged = false;
      let importedCount = 0;
      for (const p of rawList) {
        if (!p || typeof p !== "object" || Array.isArray(p)) continue;
        const uid = typeof p.userId === "string" && p.userId.trim() ? p.userId.trim() : typeof p.ownerId === "string" && p.ownerId.trim() ? p.ownerId.trim() : "";
        if (!uid || FORBIDDEN_KEYS.has(uid) || !isSafeUserId(uid)) continue;
        const cur = profiles[uid];
        const curUnlocked = sanitizeServerUnlocked(cur?.unlockedChars);
        const incUnlocked = sanitizeServerUnlocked(p.unlockedChars);
        const mergedUnlocked = { ...curUnlocked, ...incUnlocked };
        const incCoins = clampServerInt(p.coins);
        const curCoins = Math.max(clampServerInt(cur?.coins), clampServerInt(coinsData[uid]));
        const mergedCoins = Math.max(curCoins, incCoins);
        const incPlaytime = clampServerInt(p.playtimeSeconds);
        const curPlaytime = clampServerInt(cur?.playtimeSeconds);
        const mergedPlaytime = Math.max(curPlaytime, incPlaytime);
        if (mergedPlaytime >= 3600) mergedUnlocked.clockman = true;
        const mergedTvDmg = Math.max(clampServerInt(cur?.tvmanDamage), clampServerInt(p.tvmanDamage));
        const mergedTitanDmg = Math.max(clampServerInt(cur?.titanDamage), clampServerInt(p.titanDamage));
        const mergedSpeakerDmg = Math.max(clampServerInt(cur?.speakermanDamage), clampServerInt(p.speakermanDamage));
        const mergedSciTitan = Math.max(
          clampServerInt(cur?.scientistKilledByTitan, 1e6),
          clampServerInt(p.scientistKilledByTitan, 1e6)
        );
        const mergedSciTv = Math.max(
          clampServerInt(cur?.scientistKilledByTvman, 1e6),
          clampServerInt(p.scientistKilledByTvman, 1e6)
        );
        const mergedGman4Any = Math.max(
          clampServerInt(cur?.gman4KilledAny, 1e6),
          clampServerInt(p.gman4KilledAny, 1e6)
        );
        const mergedSciAny = Math.max(
          clampServerInt(cur?.scientistKilledAny, 1e6),
          clampServerInt(p.scientistKilledAny, 1e6)
        );
        const mergedSkullAny = Math.max(
          clampServerInt(cur?.skullKilledAny, 1e6),
          clampServerInt(p.skullKilledAny, 1e6)
        );
        const mergedMafiaAch = Boolean(
          cur?.mafiaAchievementUnlocked || p.mafiaAchievementUnlocked || mergedUnlocked.executioner && mergedSciAny >= 2 && mergedSkullAny >= 5
        );
        if (mergedMafiaAch) mergedUnlocked.mafia = true;
        const curNick = typeof cur?.customNickname === "string" && cur.customNickname.trim() ? cur.customNickname.trim().slice(0, 20) : void 0;
        const incNick = typeof p.customNickname === "string" && p.customNickname.trim() ? p.customNickname.trim().slice(0, 20) : void 0;
        const mergedNick = incNick || curNick;
        const nextProfile = {
          userId: uid,
          coins: mergedCoins,
          unlockedChars: mergedUnlocked,
          ...mergedNick ? { customNickname: mergedNick } : {},
          tvmanDamage: mergedTvDmg,
          juggernautKilledByTvman: Boolean(cur?.juggernautKilledByTvman || p.juggernautKilledByTvman),
          tvmanAchievementUnlocked: Boolean(cur?.tvmanAchievementUnlocked || p.tvmanAchievementUnlocked),
          titanDamage: mergedTitanDmg,
          juggernautKilledByTitan: Boolean(cur?.juggernautKilledByTitan || p.juggernautKilledByTitan),
          titanAchievementUnlocked: Boolean(cur?.titanAchievementUnlocked || p.titanAchievementUnlocked),
          speakermanDamage: mergedSpeakerDmg,
          scientistKilledByTitan: mergedSciTitan,
          scientistKilledByTvman: mergedSciTv,
          gman4KilledAny: mergedGman4Any,
          speakermanAchievementUnlocked: Boolean(
            cur?.speakermanAchievementUnlocked || p.speakermanAchievementUnlocked
          ),
          scientistKilledAny: mergedSciAny,
          skullKilledAny: mergedSkullAny,
          mafiaAchievementUnlocked: mergedMafiaAch,
          naGman4ByTvman: Math.max(
            clampServerInt(cur?.naGman4ByTvman, 1e6),
            clampServerInt(p.naGman4ByTvman, 1e6)
          ),
          naGman4ByTitan: Math.max(
            clampServerInt(cur?.naGman4ByTitan, 1e6),
            clampServerInt(p.naGman4ByTitan, 1e6)
          ),
          naGman4BySpeakerman: Math.max(
            clampServerInt(cur?.naGman4BySpeakerman, 1e6),
            clampServerInt(p.naGman4BySpeakerman, 1e6)
          ),
          naJuggernautAny: Math.max(
            clampServerInt(cur?.naJuggernautAny, 1e6),
            clampServerInt(p.naJuggernautAny, 1e6)
          ),
          naWatchmanAny: Math.max(
            clampServerInt(cur?.naWatchmanAny, 1e6),
            clampServerInt(p.naWatchmanAny, 1e6)
          ),
          naDetainerAny: Math.max(
            clampServerInt(cur?.naDetainerAny, 1e6),
            clampServerInt(p.naDetainerAny, 1e6)
          ),
          naAstroufoAny: Math.max(
            clampServerInt(cur?.naAstroufoAny, 1e6),
            clampServerInt(p.naAstroufoAny, 1e6)
          ),
          newAllianceQuestUnlocked: Boolean(cur?.newAllianceQuestUnlocked || p.newAllianceQuestUnlocked),
          gbGman4Any: Math.max(
            clampServerInt(cur?.gbGman4Any, 1e6),
            clampServerInt(p.gbGman4Any, 1e6)
          ),
          gbSciByUsc: Math.max(
            clampServerInt(cur?.gbSciByUsc, 1e6),
            clampServerInt(p.gbSciByUsc, 1e6)
          ),
          gbSkullByMafia: Math.max(
            clampServerInt(cur?.gbSkullByMafia, 1e6),
            clampServerInt(p.gbSkullByMafia, 1e6)
          ),
          gBossQuestUnlocked: Boolean(cur?.gBossQuestUnlocked || p.gBossQuestUnlocked),
          ydJuggByTvman: Math.max(
            clampServerInt(cur?.ydJuggByTvman, 1e6),
            clampServerInt(p.ydJuggByTvman, 1e6)
          ),
          ydDetainerAny: Math.max(
            clampServerInt(cur?.ydDetainerAny, 1e6),
            clampServerInt(p.ydDetainerAny, 1e6)
          ),
          ydDamageAny: Math.max(clampServerInt(cur?.ydDamageAny), clampServerInt(p.ydDamageAny)),
          ydSciByTvman: Math.max(
            clampServerInt(cur?.ydSciByTvman, 1e6),
            clampServerInt(p.ydSciByTvman, 1e6)
          ),
          yourDoomQuestUnlocked: Boolean(cur?.yourDoomQuestUnlocked || p.yourDoomQuestUnlocked),
          ighDoomCh2: Math.max(
            clampServerInt(cur?.ighDoomCh2, 1e6),
            clampServerInt(p.ighDoomCh2, 1e6)
          ),
          ighDuchess: Math.max(
            clampServerInt(cur?.ighDuchess, 1e6),
            clampServerInt(p.ighDuchess, 1e6)
          ),
          ighJuggernaut: Math.max(
            clampServerInt(cur?.ighJuggernaut, 1e6),
            clampServerInt(p.ighJuggernaut, 1e6)
          ),
          iGodHereQuestUnlocked: Boolean(cur?.iGodHereQuestUnlocked || p.iGodHereQuestUnlocked),
          atSpeakermanDamage: Math.max(
            clampServerInt(cur?.atSpeakermanDamage),
            clampServerInt(p.atSpeakermanDamage)
          ),
          atJuggByTvman: Math.max(
            clampServerInt(cur?.atJuggByTvman, 1e6),
            clampServerInt(p.atJuggByTvman, 1e6)
          ),
          atWatchmanAny: Math.max(
            clampServerInt(cur?.atWatchmanAny, 1e6),
            clampServerInt(p.atWatchmanAny, 1e6)
          ),
          astroTechQuestUnlocked: Boolean(cur?.astroTechQuestUnlocked || p.astroTechQuestUnlocked),
          playtimeSeconds: mergedPlaytime,
          claimedGrantIds: Array.from(
            /* @__PURE__ */ new Set([...sanitizeGrantIds(cur?.claimedGrantIds), ...sanitizeGrantIds(p.claimedGrantIds)])
          ),
          updatedAt: Math.max(
            clampServerInt(cur?.updatedAt, Number.MAX_SAFE_INTEGER),
            clampServerInt(p.updatedAt, Number.MAX_SAFE_INTEGER),
            Date.now()
          )
        };
        profiles[uid] = nextProfile;
        coinsData[uid] = mergedCoins;
        profilesChanged = true;
        coinsChanged = true;
        importedCount++;
      }
      if (profilesChanged) saveProfilesData(profiles);
      if (coinsChanged) saveCoinsData(coinsData);
      if (umapChanged) writeJsonFile(usernameMapFile, umap);
      const postSnap = buildServerBackupPayload();
      res.json({
        ok: true,
        importedCount,
        totalPlayers: postSnap.playerCount,
        payloadHash: postSnap.payloadHash
      });
    }
  );
  const PORT = Number(process.env.PORT) || 3e3;
  app.get("/api/health", (req, res) => {
    res.json({
      status: "ok",
      botActive: isPollingRunning,
      lastUpdateId,
      appUrl: APP_URL
    });
  });
  let cachedServerLeaderboard = null;
  const LEADERBOARD_INTERVAL_MS = 60 * 60 * 1e3;
  function buildServerLeaderboard() {
    const profiles = getProfilesData();
    const coinsData = getCoinsData();
    const playerMap = /* @__PURE__ */ new Map();
    for (const [uid, p] of Object.entries(profiles)) {
      if (!uid || typeof p !== "object") continue;
      const coins = Math.max(0, Math.floor(typeof p.coins === "number" ? p.coins : coinsData[uid] || 0));
      const derivedWins = Math.max(
        0,
        Math.floor(
          typeof p.wins === "number" && p.wins >= 0 ? p.wins : (p.gman4KilledAny || 0) + (p.scientistKilledAny || 0) + (p.skullKilledAny || 0) + (p.scientistKilledByTitan || 0) + (p.scientistKilledByTvman || 0) + (p.juggernautKilledByTitan ? 1 : 0) + (p.juggernautKilledByTvman ? 1 : 0)
        )
      );
      let name = "";
      if (typeof p.customNickname === "string" && p.customNickname.trim()) {
        name = p.customNickname.trim();
      } else if (typeof p.username === "string" && p.username.trim()) {
        name = `@${p.username.trim()}`;
      } else {
        const mappedUname = findUsernameByUserId(uid);
        if (mappedUname) {
          name = `@${mappedUname}`;
        } else if (uid.startsWith("guest_")) {
          name = `\u0418\u0433\u0440\u043E\u043A #${uid.slice(-6)}`;
        } else {
          name = `\u0418\u0433\u0440\u043E\u043A #${uid.slice(0, 8)}`;
        }
      }
      const unlockedCount = Object.values(p.unlockedChars || {}).filter(Boolean).length;
      playerMap.set(uid, {
        userId: uid,
        name,
        coins,
        wins: derivedWins,
        unlockedCount: Math.max(2, unlockedCount)
      });
    }
    for (const [uid, coinAmount] of Object.entries(coinsData)) {
      if (!playerMap.has(uid) && typeof coinAmount === "number" && coinAmount > 0) {
        const mappedUname = findUsernameByUserId(uid);
        const name = mappedUname ? `@${mappedUname}` : uid.startsWith("guest_") ? `\u0418\u0433\u0440\u043E\u043A #${uid.slice(-6)}` : `\u0418\u0433\u0440\u043E\u043A #${uid.slice(0, 8)}`;
        playerMap.set(uid, { userId: uid, name, coins: coinAmount, wins: 0, unlockedCount: 2 });
      }
    }
    const all = Array.from(playerMap.values());
    const sortedCoins = [...all].sort((a, b) => b.coins - a.coins || b.wins - a.wins);
    const sortedWins = [...all].sort((a, b) => b.wins - a.wins || b.coins - a.coins);
    const topCoins = sortedCoins.slice(0, 10).map((p, idx) => ({ ...p, rank: idx + 1 }));
    const topWins = sortedWins.slice(0, 10).map((p, idx) => ({ ...p, rank: idx + 1 }));
    const now = Date.now();
    return {
      topCoins,
      topWins,
      updatedAt: now,
      nextUpdateAt: now + LEADERBOARD_INTERVAL_MS
    };
  }
  app.get("/api/leaderboard", (_req, res) => {
    const now = Date.now();
    if (!cachedServerLeaderboard || now - cachedServerLeaderboard.updatedAt >= LEADERBOARD_INTERVAL_MS) {
      cachedServerLeaderboard = buildServerLeaderboard();
    }
    res.setHeader("Cache-Control", "public, max-age=3600");
    res.json(cachedServerLeaderboard);
  });
  app.get("/api/coins/:userId", (req, res) => {
    const userId = String(req.params.userId || "").trim();
    if (!userId) return res.status(400).json({ error: "Missing userId" });
    const data = getCoinsData();
    res.json({ userId, coins: data[userId] || 0 });
  });
  app.post("/api/coins/:userId/add", (req, res) => {
    const userId = String(req.params.userId || "").trim();
    const amount = Number(req.body?.amount ?? 1);
    if (!userId) return res.status(400).json({ error: "Missing userId" });
    const data = getCoinsData();
    const nextAmount = Math.max(0, (data[userId] || 0) + (isNaN(amount) ? 1 : amount));
    data[userId] = nextAmount;
    saveCoinsData(data);
    const profiles = getProfilesData();
    const profile = profiles[userId] || { userId, coins: nextAmount, unlockedChars: { videotaper: true, brute: true } };
    profile.coins = nextAmount;
    profiles[userId] = profile;
    saveProfilesData(profiles);
    res.json({ userId, coins: nextAmount });
  });
  app.get("/api/profile/:userId", (req, res) => {
    const userId = String(req.params.userId || "").trim();
    if (!userId || !isSafeUserId(userId)) return res.status(400).json({ error: "Invalid userId" });
    const profiles = getProfilesData();
    const coinsData = getCoinsData();
    const profile = profiles[userId] || {
      userId,
      coins: coinsData[userId] || 0,
      unlockedChars: { videotaper: true, brute: true },
      tvmanDamage: 0,
      juggernautKilledByTvman: false,
      tvmanAchievementUnlocked: false,
      titanDamage: 0,
      juggernautKilledByTitan: false,
      titanAchievementUnlocked: false,
      speakermanDamage: 0,
      scientistKilledByTitan: 0,
      scientistKilledByTvman: 0,
      gman4KilledAny: 0,
      speakermanAchievementUnlocked: false,
      scientistKilledAny: 0,
      skullKilledAny: 0,
      mafiaAchievementUnlocked: false,
      naGman4ByTvman: 0,
      naGman4ByTitan: 0,
      naGman4BySpeakerman: 0,
      naJuggernautAny: 0,
      naWatchmanAny: 0,
      naDetainerAny: 0,
      naAstroufoAny: 0,
      newAllianceQuestUnlocked: false,
      gbGman4Any: 0,
      gbSciByUsc: 0,
      gbSkullByMafia: 0,
      gBossQuestUnlocked: false,
      ydJuggByTvman: 0,
      ydDetainerAny: 0,
      ydDamageAny: 0,
      ydSciByTvman: 0,
      yourDoomQuestUnlocked: false,
      ighDoomCh2: 0,
      ighDuchess: 0,
      ighJuggernaut: 0,
      iGodHereQuestUnlocked: false,
      atSpeakermanDamage: 0,
      atJuggByTvman: 0,
      atWatchmanAny: 0,
      astroTechQuestUnlocked: false,
      x18Fragments: 0,
      genesisCores: 0,
      osZombieUtv: 0,
      osZombieUtsm: 0,
      overSoundQuestUnlocked: false,
      charMastery: {},
      playtimeSeconds: 0,
      claimedGrantIds: [],
      updatedAt: 0
    };
    const rawUsername = typeof req.query.username === "string" ? req.query.username : "";
    const queryUsername = normalizeTgUsername(rawUsername);
    if (queryUsername) {
      saveUsernameMapping(queryUsername, userId);
    }
    const normUsername = queryUsername || normalizeTgUsername(profile.username || "") || findUsernameByUserId(userId);
    if (coinsData[userId] !== void 0 && (profile.coins === void 0 || profile.updatedAt === 0 && profile.coins < coinsData[userId])) {
      profile.coins = coinsData[userId];
    }
    if (typeof profile.playtimeSeconds === "number" && profile.playtimeSeconds >= 3600) {
      profile.unlockedChars = {
        videotaper: true,
        brute: true,
        ...profile.unlockedChars || {},
        clockman: true
      };
    }
    const existingClaimed = new Set(sanitizeGrantIds(profile.claimedGrantIds));
    let claimedGrant = null;
    if (normUsername) {
      const grant = claimPendingGrant(normUsername, existingClaimed);
      if (grant) {
        claimedGrant = grant;
        profile.coins = Math.min(1e9, Math.max(0, (profile.coins || 0) + grant.coins));
        profile.unlockedChars = {
          videotaper: true,
          brute: true,
          ...profile.unlockedChars || {}
        };
        for (const unitId of grant.units) {
          if (UNIT_DISPLAY_NAMES[unitId]) {
            profile.unlockedChars[unitId] = true;
          }
        }
        profile.claimedGrantIds = sanitizeGrantIds([...existingClaimed, ...grant.ids]);
        profile.username = normUsername;
        profile.updatedAt = Date.now();
        profiles[userId] = profile;
        saveProfilesData(profiles);
        coinsData[userId] = profile.coins;
        saveCoinsData(coinsData);
      }
    }
    res.json({
      ...profile,
      ...claimedGrant ? { claimedGrant } : {}
    });
  });
  app.post("/api/profile/:userId", (req, res) => {
    const userId = String(req.params.userId || "").trim();
    if (!userId || !isSafeUserId(userId)) return res.status(400).json({ error: "Invalid userId" });
    const incoming = req.body && typeof req.body === "object" ? req.body : {};
    const normUsername = normalizeTgUsername(incoming.username || "");
    if (normUsername) {
      saveUsernameMapping(normUsername, userId);
    }
    const profiles = getProfilesData();
    const existing = profiles[userId] || {
      userId,
      coins: getCoinsData()[userId] || 0,
      unlockedChars: { videotaper: true, brute: true },
      tvmanDamage: 0,
      juggernautKilledByTvman: false,
      tvmanAchievementUnlocked: false,
      titanDamage: 0,
      juggernautKilledByTitan: false,
      titanAchievementUnlocked: false,
      speakermanDamage: 0,
      scientistKilledByTitan: 0,
      scientistKilledByTvman: 0,
      gman4KilledAny: 0,
      speakermanAchievementUnlocked: false,
      scientistKilledAny: 0,
      skullKilledAny: 0,
      mafiaAchievementUnlocked: false,
      naGman4ByTvman: 0,
      naGman4ByTitan: 0,
      naGman4BySpeakerman: 0,
      naJuggernautAny: 0,
      naWatchmanAny: 0,
      naDetainerAny: 0,
      naAstroufoAny: 0,
      newAllianceQuestUnlocked: false,
      gbGman4Any: 0,
      gbSciByUsc: 0,
      gbSkullByMafia: 0,
      gBossQuestUnlocked: false,
      ydJuggByTvman: 0,
      ydDetainerAny: 0,
      ydDamageAny: 0,
      ydSciByTvman: 0,
      yourDoomQuestUnlocked: false,
      ighDoomCh2: 0,
      ighDuchess: 0,
      ighJuggernaut: 0,
      iGodHereQuestUnlocked: false,
      atSpeakermanDamage: 0,
      atJuggByTvman: 0,
      atWatchmanAny: 0,
      astroTechQuestUnlocked: false,
      charMastery: {},
      playtimeSeconds: 0,
      claimedGrantIds: [],
      updatedAt: 0
    };
    const incomingUpdatedAt = typeof incoming.updatedAt === "number" && isFinite(incoming.updatedAt) ? incoming.updatedAt : Date.now();
    const existingUpdatedAt = typeof existing.updatedAt === "number" && isFinite(existing.updatedAt) ? existing.updatedAt : 0;
    const allowOverwriteCoins = Boolean(incoming.forceSync) || incomingUpdatedAt >= existingUpdatedAt;
    const boundedIncomingCoins = typeof incoming.coins === "number" && isFinite(incoming.coins) && incoming.coins >= 0 ? Math.min(1e9, Math.floor(incoming.coins)) : null;
    const nextCoins = boundedIncomingCoins !== null ? allowOverwriteCoins ? boundedIncomingCoins : Math.max(existing.coins || 0, boundedIncomingCoins) : existing.coins || 0;
    const nextTvmanDamage = Math.max(
      existing.tvmanDamage || 0,
      typeof incoming.tvmanDamage === "number" && isFinite(incoming.tvmanDamage) && incoming.tvmanDamage >= 0 ? Math.min(1e9, Math.floor(incoming.tvmanDamage)) : 0
    );
    const incomingPlaytime = typeof incoming.playtimeSeconds === "number" && isFinite(incoming.playtimeSeconds) && incoming.playtimeSeconds >= 0 ? Math.min(1e9, Math.floor(incoming.playtimeSeconds)) : 0;
    const nextPlaytimeSeconds = Math.max(existing.playtimeSeconds || 0, incomingPlaytime);
    const nextJuggKilled = Boolean(existing.juggernautKilledByTvman || incoming.juggernautKilledByTvman);
    const nextTvAchievement = Boolean(
      existing.tvmanAchievementUnlocked || incoming.tvmanAchievementUnlocked || nextTvmanDamage >= 6500 && nextJuggKilled
    );
    const nextTitanDamage = Math.max(
      existing.titanDamage || 0,
      typeof incoming.titanDamage === "number" && isFinite(incoming.titanDamage) && incoming.titanDamage >= 0 ? Math.min(1e9, Math.floor(incoming.titanDamage)) : 0
    );
    const nextDetainerKilledByTitan = Boolean(existing.juggernautKilledByTitan || incoming.juggernautKilledByTitan);
    const nextTitanAchievement = Boolean(
      existing.titanAchievementUnlocked || incoming.titanAchievementUnlocked || nextTitanDamage >= 6500 && nextDetainerKilledByTitan
    );
    const nextSpeakermanDamage = Math.max(
      clampServerInt(existing.speakermanDamage),
      clampServerInt(incoming.speakermanDamage)
    );
    const nextScientistKilledByTitan = Math.max(
      clampServerInt(existing.scientistKilledByTitan, 1e6),
      clampServerInt(incoming.scientistKilledByTitan, 1e6)
    );
    const nextScientistKilledByTvman = Math.max(
      clampServerInt(existing.scientistKilledByTvman, 1e6),
      clampServerInt(incoming.scientistKilledByTvman, 1e6)
    );
    const nextGman4KilledAny = Math.max(
      clampServerInt(existing.gman4KilledAny, 1e6),
      clampServerInt(incoming.gman4KilledAny, 1e6)
    );
    const nextSpeakermanAchievement = Boolean(
      existing.speakermanAchievementUnlocked || incoming.speakermanAchievementUnlocked || nextScientistKilledByTitan >= 2 && nextScientistKilledByTvman >= 5 && nextGman4KilledAny >= 5 && nextSpeakermanDamage >= 1e4
    );
    const nextScientistKilledAny = Math.max(
      clampServerInt(existing.scientistKilledAny, 1e6),
      clampServerInt(incoming.scientistKilledAny, 1e6)
    );
    const nextSkullKilledAny = Math.max(
      clampServerInt(existing.skullKilledAny, 1e6),
      clampServerInt(incoming.skullKilledAny, 1e6)
    );
    const nextWins = Math.max(
      clampServerInt(existing.wins, 1e6),
      clampServerInt(incoming.wins, 1e6)
    );
    const mergedUnlocked = {
      videotaper: true,
      brute: true
    };
    if (existing.unlockedChars && typeof existing.unlockedChars === "object") {
      for (const [k, v] of Object.entries(existing.unlockedChars)) {
        if (v && UNIT_DISPLAY_NAMES[k]) mergedUnlocked[k] = true;
      }
    }
    if (incoming.unlockedChars && typeof incoming.unlockedChars === "object") {
      for (const [k, v] of Object.entries(incoming.unlockedChars)) {
        if (v && UNIT_DISPLAY_NAMES[k]) mergedUnlocked[k] = true;
      }
    }
    if (nextPlaytimeSeconds >= 3600) {
      mergedUnlocked.clockman = true;
    }
    const nextMafiaAchievement = Boolean(
      existing.mafiaAchievementUnlocked || incoming.mafiaAchievementUnlocked || mergedUnlocked.executioner && nextScientistKilledAny >= 2 && nextSkullKilledAny >= 5
    );
    if (nextMafiaAchievement) {
      mergedUnlocked.mafia = true;
    }
    const nextNaGman4ByTvman = Math.max(
      clampServerInt(existing.naGman4ByTvman, 1e6),
      clampServerInt(incoming.naGman4ByTvman, 1e6)
    );
    const nextNaGman4ByTitan = Math.max(
      clampServerInt(existing.naGman4ByTitan, 1e6),
      clampServerInt(incoming.naGman4ByTitan, 1e6)
    );
    const nextNaGman4BySpeakerman = Math.max(
      clampServerInt(existing.naGman4BySpeakerman, 1e6),
      clampServerInt(incoming.naGman4BySpeakerman, 1e6)
    );
    const nextNaJuggernautAny = Math.max(
      clampServerInt(existing.naJuggernautAny, 1e6),
      clampServerInt(incoming.naJuggernautAny, 1e6)
    );
    const nextNaWatchmanAny = Math.max(
      clampServerInt(existing.naWatchmanAny, 1e6),
      clampServerInt(incoming.naWatchmanAny, 1e6)
    );
    const nextNaDetainerAny = Math.max(
      clampServerInt(existing.naDetainerAny, 1e6),
      clampServerInt(incoming.naDetainerAny, 1e6)
    );
    const nextNaAstroufoAny = Math.max(
      clampServerInt(existing.naAstroufoAny, 1e6),
      clampServerInt(incoming.naAstroufoAny, 1e6)
    );
    const nextNewAllianceQuestUnlocked = Boolean(
      existing.newAllianceQuestUnlocked || incoming.newAllianceQuestUnlocked || nextNaGman4ByTvman >= 3 && nextNaGman4ByTitan >= 3 && nextNaGman4BySpeakerman >= 3 && nextNaJuggernautAny >= 2 && nextNaWatchmanAny >= 1 && nextNaDetainerAny >= 5 && nextNaAstroufoAny >= 1
    );
    if (nextMafiaAchievement && nextNewAllianceQuestUnlocked) {
      mergedUnlocked.upgrade_scientist = true;
    }
    const nextGbGman4Any = Math.max(
      clampServerInt(existing.gbGman4Any, 1e6),
      clampServerInt(incoming.gbGman4Any, 1e6)
    );
    const nextGbSciByUsc = Math.max(
      clampServerInt(existing.gbSciByUsc, 1e6),
      clampServerInt(incoming.gbSciByUsc, 1e6)
    );
    const nextGbSkullByMafia = Math.max(
      clampServerInt(existing.gbSkullByMafia, 1e6),
      clampServerInt(incoming.gbSkullByMafia, 1e6)
    );
    const nextGBossQuestUnlocked = Boolean(
      existing.gBossQuestUnlocked || incoming.gBossQuestUnlocked || nextGbGman4Any >= 35 && nextGbSciByUsc >= 15 && nextGbSkullByMafia >= 20
    );
    const nextCharMastery = {};
    const existingMastery = existing.charMastery && typeof existing.charMastery === "object" ? existing.charMastery : {};
    const incomingMastery = incoming.charMastery && typeof incoming.charMastery === "object" ? incoming.charMastery : {};
    for (const charKey of Object.keys(UNIT_DISPLAY_NAMES)) {
      const val = Math.max(
        clampServerInt(existingMastery[charKey], 1e8),
        clampServerInt(incomingMastery[charKey], 1e8)
      );
      if (val > 0) nextCharMastery[charKey] = val;
    }
    const nextYdJuggByTvman = Math.max(
      clampServerInt(existing.ydJuggByTvman, 1e6),
      clampServerInt(incoming.ydJuggByTvman, 1e6)
    );
    const nextYdDetainerAny = Math.max(
      clampServerInt(existing.ydDetainerAny, 1e6),
      clampServerInt(incoming.ydDetainerAny, 1e6)
    );
    const nextYdDamageAny = Math.max(
      clampServerInt(existing.ydDamageAny),
      clampServerInt(incoming.ydDamageAny)
    );
    const nextYdSciByTvman = Math.max(
      clampServerInt(existing.ydSciByTvman, 1e6),
      clampServerInt(incoming.ydSciByTvman, 1e6)
    );
    const nextYourDoomQuestUnlocked = Boolean(
      existing.yourDoomQuestUnlocked || incoming.yourDoomQuestUnlocked || nextYdJuggByTvman >= 10 && nextYdDetainerAny >= 10 && Math.floor((nextCharMastery.tvman || 0) / 150) >= 50 && Boolean(mergedUnlocked.injured_tvman) && nextYdDamageAny >= 2e4 && nextYdSciByTvman >= 75
    );
    const nextIghDoomCh2 = Math.max(
      clampServerInt(existing.ighDoomCh2, 1e6),
      clampServerInt(incoming.ighDoomCh2, 1e6)
    );
    const nextIghDuchess = Math.max(
      clampServerInt(existing.ighDuchess, 1e6),
      clampServerInt(incoming.ighDuchess, 1e6)
    );
    const nextIghJuggernaut = Math.max(
      clampServerInt(existing.ighJuggernaut, 1e6),
      clampServerInt(incoming.ighJuggernaut, 1e6)
    );
    const nextIGodHereQuestUnlocked = Boolean(
      existing.iGodHereQuestUnlocked || incoming.iGodHereQuestUnlocked || nextIghDoomCh2 >= 10 && nextIghDuchess >= 50 && nextIghJuggernaut >= 30 && Boolean(mergedUnlocked.tvman) && Boolean(mergedUnlocked.injured_tvman) && Boolean(mergedUnlocked.watchman_tvman)
    );
    const nextAtSpeakermanDamage = Math.max(
      clampServerInt(existing.atSpeakermanDamage),
      clampServerInt(incoming.atSpeakermanDamage)
    );
    const nextAtJuggByTvman = Math.max(
      clampServerInt(existing.atJuggByTvman, 1e6),
      clampServerInt(incoming.atJuggByTvman, 1e6)
    );
    const nextAtWatchmanAny = Math.max(
      clampServerInt(existing.atWatchmanAny, 1e6),
      clampServerInt(incoming.atWatchmanAny, 1e6)
    );
    const nextAstroTechQuestUnlocked = Boolean(
      existing.astroTechQuestUnlocked || incoming.astroTechQuestUnlocked || Boolean(mergedUnlocked.injured_speakerman) && nextAtSpeakermanDamage >= 7500 && nextAtJuggByTvman >= 5 && nextAtWatchmanAny >= 3
    );
    const mergedClaimedIds = sanitizeGrantIds([
      ...Array.isArray(existing.claimedGrantIds) ? existing.claimedGrantIds : [],
      ...Array.isArray(incoming.claimedGrantIds) ? incoming.claimedGrantIds : []
    ]);
    const resolvedUsername = normUsername || normalizeTgUsername(existing.username || "") || findUsernameByUserId(userId);
    if (resolvedUsername && mergedClaimedIds.length > 0) {
      pruneClaimedGrants(resolvedUsername, mergedClaimedIds);
    }
    const nextX18Fragments = (() => {
      const inc = typeof incoming.x18Fragments === "number" && isFinite(incoming.x18Fragments) && incoming.x18Fragments >= 0 ? Math.min(1e9, Math.floor(incoming.x18Fragments)) : null;
      if (inc === null) return clampServerInt(existing.x18Fragments);
      return allowOverwriteCoins ? inc : Math.max(clampServerInt(existing.x18Fragments), inc);
    })();
    const nextGenesisCores = (() => {
      const inc = typeof incoming.genesisCores === "number" && isFinite(incoming.genesisCores) && incoming.genesisCores >= 0 ? Math.min(1e6, Math.floor(incoming.genesisCores)) : null;
      if (inc === null) return clampServerInt(existing.genesisCores, 1e6);
      return allowOverwriteCoins ? inc : Math.max(clampServerInt(existing.genesisCores, 1e6), inc);
    })();
    const nextOsZombieUtv = Math.max(
      clampServerInt(existing.osZombieUtv, 1e6),
      clampServerInt(incoming.osZombieUtv, 1e6)
    );
    const nextOsZombieUtsm = Math.max(
      clampServerInt(existing.osZombieUtsm, 1e6),
      clampServerInt(incoming.osZombieUtsm, 1e6)
    );
    const nextOverSoundQuestUnlocked = Boolean(
      existing.overSoundQuestUnlocked || incoming.overSoundQuestUnlocked || Boolean(mergedUnlocked.gt_x18) && nextOsZombieUtv >= 10 && nextOsZombieUtsm >= 25
    );
    const merged = {
      ...existing,
      userId,
      ...resolvedUsername ? { username: resolvedUsername } : {},
      coins: nextCoins,
      unlockedChars: mergedUnlocked,
      customNickname: typeof incoming.customNickname === "string" && incoming.customNickname.trim() ? incoming.customNickname.trim().slice(0, 20) : existing.customNickname,
      tvmanDamage: nextTvmanDamage,
      juggernautKilledByTvman: nextJuggKilled,
      tvmanAchievementUnlocked: nextTvAchievement,
      titanDamage: nextTitanDamage,
      juggernautKilledByTitan: nextDetainerKilledByTitan,
      titanAchievementUnlocked: nextTitanAchievement,
      speakermanDamage: nextSpeakermanDamage,
      scientistKilledByTitan: nextScientistKilledByTitan,
      scientistKilledByTvman: nextScientistKilledByTvman,
      gman4KilledAny: nextGman4KilledAny,
      speakermanAchievementUnlocked: nextSpeakermanAchievement,
      scientistKilledAny: nextScientistKilledAny,
      skullKilledAny: nextSkullKilledAny,
      mafiaAchievementUnlocked: nextMafiaAchievement,
      naGman4ByTvman: nextNaGman4ByTvman,
      naGman4ByTitan: nextNaGman4ByTitan,
      naGman4BySpeakerman: nextNaGman4BySpeakerman,
      naJuggernautAny: nextNaJuggernautAny,
      naWatchmanAny: nextNaWatchmanAny,
      naDetainerAny: nextNaDetainerAny,
      naAstroufoAny: nextNaAstroufoAny,
      newAllianceQuestUnlocked: nextNewAllianceQuestUnlocked,
      gbGman4Any: nextGbGman4Any,
      gbSciByUsc: nextGbSciByUsc,
      gbSkullByMafia: nextGbSkullByMafia,
      gBossQuestUnlocked: nextGBossQuestUnlocked,
      ydJuggByTvman: nextYdJuggByTvman,
      ydDetainerAny: nextYdDetainerAny,
      ydDamageAny: nextYdDamageAny,
      ydSciByTvman: nextYdSciByTvman,
      yourDoomQuestUnlocked: nextYourDoomQuestUnlocked,
      ighDoomCh2: nextIghDoomCh2,
      ighDuchess: nextIghDuchess,
      ighJuggernaut: nextIghJuggernaut,
      iGodHereQuestUnlocked: nextIGodHereQuestUnlocked,
      atSpeakermanDamage: nextAtSpeakermanDamage,
      atJuggByTvman: nextAtJuggByTvman,
      atWatchmanAny: nextAtWatchmanAny,
      astroTechQuestUnlocked: nextAstroTechQuestUnlocked,
      x18Fragments: nextX18Fragments,
      genesisCores: nextGenesisCores,
      osZombieUtv: nextOsZombieUtv,
      osZombieUtsm: nextOsZombieUtsm,
      overSoundQuestUnlocked: nextOverSoundQuestUnlocked,
      playtimeSeconds: nextPlaytimeSeconds,
      charMastery: nextCharMastery,
      claimedGrantIds: mergedClaimedIds,
      wins: nextWins,
      updatedAt: Math.max(existingUpdatedAt, incomingUpdatedAt)
    };
    profiles[userId] = merged;
    saveProfilesData(profiles);
    const coinsData = getCoinsData();
    coinsData[userId] = merged.coins;
    saveCoinsData(coinsData);
    res.json(merged);
  });
  const isProd = process.env.NODE_ENV === "production" || Boolean(process.env.VERCEL) || __filename.endsWith("server.js");
  const aistudioAssetsDir = isProd ? path.join(__dirname, "dist", "assets", "aistudio") : path.join(__dirname, "public", "assets", "aistudio");
  app.use(
    "/assets/aistudio",
    express.static(aistudioAssetsDir, {
      maxAge: "1h",
      etag: true,
      index: false
    }),
    (_req, res) => {
      res.status(404).end();
    }
  );
  if (isProd) {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      if (req.path.startsWith("/api/") || req.path.startsWith("/assets/")) {
        return res.status(404).json({ error: "Not found" });
      }
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  } else {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: process.env.DISABLE_HMR !== "true" },
      appType: "spa"
    });
    app.use(vite.middlewares);
  }
  const server = http.createServer(app);
  const COOP_MAX_PLAYERS = 5;
  const VALID_BOSS_IDS = /* @__PURE__ */ new Set([
    "gman4",
    "scientist",
    "skull",
    "detainer",
    "astroufo",
    "infected_speakerman",
    "astrojuggernaut",
    "astroduchess",
    "watchman",
    "zombie_utsm",
    "zombie_utvman",
    "astro_carrier",
    "astro_trio"
  ]);
  const sanitizeBossId = (raw) => {
    const val = String(raw || "gman4");
    return VALID_BOSS_IDS.has(val) ? val : "gman4";
  };
  const sanitizeCoopMode = (raw) => raw === "infinite" ? "infinite" : "boss";
  const pvpRooms = /* @__PURE__ */ new Map();
  const coopRooms = /* @__PURE__ */ new Map();
  function sendJson(ws, data) {
    if (ws && ws.readyState === WebSocket.OPEN) {
      try {
        ws.send(JSON.stringify(data));
      } catch (err) {
        console.warn("[WS] Send failed:", err);
      }
    }
  }
  function broadcastCoop(room, data, exclude) {
    const serialized = JSON.stringify(data);
    for (const member of room.players) {
      if (exclude && member === exclude) continue;
      if (member.ws.readyState === WebSocket.OPEN) {
        try {
          member.ws.send(serialized);
        } catch {
        }
      }
    }
  }
  function serializeRoom(room) {
    return {
      code: room.code,
      hasPassword: Boolean(room.password),
      matchActive: room.matchActive,
      host: {
        id: room.host.userId,
        name: room.host.name,
        character: room.host.character,
        isHost: true
      },
      guest: room.guest ? {
        id: room.guest.userId,
        name: room.guest.name,
        character: room.guest.character,
        isHost: false
      } : void 0
    };
  }
  function serializeCoopRoom(room) {
    return {
      code: room.code,
      hasPassword: Boolean(room.password),
      bossId: room.bossId,
      mode: room.mode,
      phase: room.phase,
      maxPlayers: COOP_MAX_PLAYERS,
      matchSeq: room.matchSeq,
      players: room.players.map((p, idx) => ({
        id: p.socketId,
        name: p.name,
        character: p.character,
        isHost: idx === 0,
        postChoice: p.coopPostChoice ?? null
      }))
    };
  }
  function generateRoomCode() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "";
    for (let i = 0; i < 5; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }
  function leaveCurrentRoom(client) {
    if (!client.roomCode) return;
    const room = pvpRooms.get(client.roomCode);
    if (!room) {
      client.roomCode = void 0;
      return;
    }
    if (room.host === client) {
      if (room.guest) {
        sendJson(room.guest.ws, {
          type: "room_closed",
          message: "\u0425\u043E\u0441\u0442 \u043F\u043E\u043A\u0438\u043D\u0443\u043B \u043A\u043E\u043C\u043D\u0430\u0442\u0443"
        });
        room.guest.roomCode = void 0;
      }
      pvpRooms.delete(client.roomCode);
    } else if (room.guest === client) {
      room.guest = void 0;
      room.matchActive = false;
      if (room.host) {
        sendJson(room.host.ws, {
          type: "opponent_left",
          message: "\u0421\u043E\u043F\u0435\u0440\u043D\u0438\u043A \u043F\u043E\u043A\u0438\u043D\u0443\u043B \u043A\u043E\u043C\u043D\u0430\u0442\u0443",
          room: serializeRoom(room)
        });
      }
    }
    client.roomCode = void 0;
  }
  function leaveCurrentCoopRoom(client) {
    if (!client.coopRoomCode) return;
    const code = client.coopRoomCode;
    client.coopRoomCode = void 0;
    client.coopPostChoice = null;
    const room = coopRooms.get(code);
    if (!room) return;
    const idx = room.players.indexOf(client);
    if (idx === -1) return;
    const wasHost = idx === 0;
    room.players.splice(idx, 1);
    if (room.players.length === 0) {
      coopRooms.delete(code);
      return;
    }
    const serialized = serializeCoopRoom(room);
    broadcastCoop(room, {
      type: "coop_player_left",
      playerId: client.socketId,
      playerName: client.name,
      newHostId: wasHost ? room.players[0].socketId : void 0,
      room: serialized
    });
    if (room.phase === "postmatch" && room.players.length > 0 && room.players.every((p) => p.coopPostChoice === "rematch")) {
      room.phase = "playing";
      room.matchSeq += 1;
      for (const p of room.players) p.coopPostChoice = null;
      broadcastCoop(room, {
        type: "coop_match_started",
        room: serializeCoopRoom(room)
      });
    }
  }
  const VALID_PVP_CHARS = new Set(Object.keys(UNIT_DISPLAY_NAMES));
  const sanitizePvpChar = (raw) => {
    const val = String(raw || "videotaper");
    return VALID_PVP_CHARS.has(val) ? val : "videotaper";
  };
  const wss = new WebSocketServer({ server, path: "/ws", maxPayload: 96 * 1024 });
  const aliveSockets = /* @__PURE__ */ new WeakMap();
  const wsKeepaliveTimer = setInterval(() => {
    const now = Date.now();
    for (const [code, room] of pvpRooms.entries()) {
      if (now - room.createdAt > 3 * 60 * 60 * 1e3 && !room.matchActive) {
        if (room.guest) {
          sendJson(room.guest.ws, { type: "room_closed", message: "\u041A\u043E\u043C\u043D\u0430\u0442\u0430 \u0437\u0430\u043A\u0440\u044B\u0442\u0430 \u043F\u043E \u0442\u0430\u0439\u043C\u0430\u0443\u0442\u0443" });
          room.guest.roomCode = void 0;
        }
        sendJson(room.host.ws, { type: "room_closed", message: "\u041A\u043E\u043C\u043D\u0430\u0442\u0430 \u0437\u0430\u043A\u0440\u044B\u0442\u0430 \u043F\u043E \u0442\u0430\u0439\u043C\u0430\u0443\u0442\u0443" });
        room.host.roomCode = void 0;
        pvpRooms.delete(code);
      }
    }
    for (const [code, room] of coopRooms.entries()) {
      if (now - room.createdAt > 3 * 60 * 60 * 1e3 && room.phase !== "playing") {
        broadcastCoop(room, { type: "coop_room_closed", message: "\u041B\u043E\u0431\u0431\u0438 \u0437\u0430\u043A\u0440\u044B\u0442\u043E \u043F\u043E \u0442\u0430\u0439\u043C\u0430\u0443\u0442\u0443" });
        for (const p of room.players) {
          p.coopRoomCode = void 0;
          p.coopPostChoice = null;
        }
        coopRooms.delete(code);
      }
    }
    for (const ws of wss.clients) {
      if (aliveSockets.get(ws) === false) {
        ws.terminate();
        continue;
      }
      aliveSockets.set(ws, false);
      try {
        ws.ping();
      } catch {
      }
    }
  }, 25e3);
  wss.on("close", () => {
    clearInterval(wsKeepaliveTimer);
  });
  wss.on("connection", (ws) => {
    aliveSockets.set(ws, true);
    ws.on("pong", () => {
      aliveSockets.set(ws, true);
    });
    const client = {
      ws,
      socketId: "p_" + crypto.randomBytes(5).toString("hex"),
      userId: "usr_" + Math.random().toString(36).substring(2, 9),
      name: "\u0411\u043E\u0435\u0446",
      character: "videotaper",
      coopPostChoice: null
    };
    ws.on("message", (raw) => {
      aliveSockets.set(ws, true);
      try {
        const msg = JSON.parse(raw.toString());
        switch (msg.type) {
          case "create_room": {
            leaveCurrentRoom(client);
            leaveCurrentCoopRoom(client);
            let code = generateRoomCode();
            while (pvpRooms.has(code) || coopRooms.has(code)) {
              code = generateRoomCode();
            }
            if (msg.userId) client.userId = String(msg.userId).slice(0, 64);
            client.name = String(msg.name || "\u0411\u043E\u0435\u0446").trim().slice(0, 20) || "\u0411\u043E\u0435\u0446";
            client.character = sanitizePvpChar(msg.character);
            client.roomCode = code;
            const room = {
              code,
              password: msg.password ? String(msg.password).trim().slice(0, 32) : void 0,
              host: client,
              matchActive: false,
              createdAt: Date.now()
            };
            pvpRooms.set(code, room);
            sendJson(client.ws, {
              type: "room_created",
              code,
              room: serializeRoom(room)
            });
            break;
          }
          case "join_room": {
            leaveCurrentRoom(client);
            leaveCurrentCoopRoom(client);
            const code = String(msg.code || "").replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
            const room = pvpRooms.get(code);
            if (!room) {
              sendJson(client.ws, {
                type: "error",
                message: "\u041A\u043E\u043C\u043D\u0430\u0442\u0430 \u0441 \u0442\u0430\u043A\u0438\u043C \u043A\u043E\u0434\u043E\u043C \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u0430"
              });
              break;
            }
            if (room.guest) {
              sendJson(client.ws, {
                type: "error",
                message: "\u0412 \u043A\u043E\u043C\u043D\u0430\u0442\u0435 \u0443\u0436\u0435 2 \u0438\u0433\u0440\u043E\u043A\u0430"
              });
              break;
            }
            if (room.matchActive) {
              sendJson(client.ws, {
                type: "error",
                message: "\u041C\u0430\u0442\u0447 \u0432 \u044D\u0442\u043E\u0439 \u043A\u043E\u043C\u043D\u0430\u0442\u0435 \u0443\u0436\u0435 \u043D\u0430\u0447\u0430\u043B\u0441\u044F"
              });
              break;
            }
            if (room.password && room.password !== String(msg.password || "").trim()) {
              sendJson(client.ws, {
                type: "error",
                message: "\u041D\u0435\u0432\u0435\u0440\u043D\u044B\u0439 \u043F\u0430\u0440\u043E\u043B\u044C \u043E\u0442 \u043A\u043E\u043C\u043D\u0430\u0442\u044B"
              });
              break;
            }
            if (msg.userId) client.userId = String(msg.userId).slice(0, 64);
            client.name = String(msg.name || "\u0411\u043E\u0435\u0446 2").trim().slice(0, 20) || "\u0411\u043E\u0435\u0446 2";
            client.character = sanitizePvpChar(msg.character);
            client.roomCode = code;
            room.guest = client;
            const serialized = serializeRoom(room);
            sendJson(client.ws, {
              type: "room_joined",
              code,
              room: serialized
            });
            sendJson(room.host.ws, {
              type: "room_updated",
              room: serialized
            });
            break;
          }
          case "kick_player": {
            if (!client.roomCode) break;
            const room = pvpRooms.get(client.roomCode);
            if (!room || room.host !== client) break;
            if (room.guest) {
              const kickedGuest = room.guest;
              room.guest = void 0;
              room.matchActive = false;
              kickedGuest.roomCode = void 0;
              sendJson(kickedGuest.ws, {
                type: "kicked",
                message: "\u0425\u043E\u0441\u0442 \u0438\u0441\u043A\u043B\u044E\u0447\u0438\u043B \u0432\u0430\u0441 \u0438\u0437 \u043A\u043E\u043C\u043D\u0430\u0442\u044B"
              });
              sendJson(room.host.ws, {
                type: "room_updated",
                room: serializeRoom(room)
              });
            }
            break;
          }
          case "change_character": {
            if (!client.roomCode) break;
            const room = pvpRooms.get(client.roomCode);
            if (!room) break;
            client.character = sanitizePvpChar(msg.character);
            const serialized = serializeRoom(room);
            sendJson(room.host.ws, { type: "room_updated", room: serialized });
            if (room.guest) {
              sendJson(room.guest.ws, { type: "room_updated", room: serialized });
            }
            break;
          }
          case "start_match": {
            if (!client.roomCode) break;
            const room = pvpRooms.get(client.roomCode);
            if (!room || room.host !== client) break;
            if (!room.guest) {
              sendJson(client.ws, {
                type: "error",
                message: "\u0414\u043B\u044F \u043D\u0430\u0447\u0430\u043B\u0430 \u0431\u043E\u044F \u043D\u0443\u0436\u0435\u043D 2-\u0439 \u0438\u0433\u0440\u043E\u043A"
              });
              break;
            }
            room.matchActive = true;
            const matchPayload = {
              type: "match_started",
              room: serializeRoom(room)
            };
            sendJson(room.host.ws, matchPayload);
            sendJson(room.guest.ws, matchPayload);
            break;
          }
          case "game_sync": {
            if (!client.roomCode) break;
            const room = pvpRooms.get(client.roomCode);
            if (!room) break;
            const opponent = room.host === client ? room.guest : room.host;
            if (opponent) {
              sendJson(opponent.ws, {
                type: "opponent_sync",
                state: msg.state
              });
            }
            break;
          }
          case "game_event": {
            if (!client.roomCode) break;
            const room = pvpRooms.get(client.roomCode);
            if (!room) break;
            if (msg.event?.kind === "defeated" || msg.event?.kind === "forfeit") {
              room.matchActive = false;
            }
            const opponent = room.host === client ? room.guest : room.host;
            if (opponent) {
              sendJson(opponent.ws, {
                type: "opponent_event",
                event: msg.event
              });
            }
            break;
          }
          case "leave_room": {
            leaveCurrentRoom(client);
            break;
          }
          // --- CO-OP BOSS LOBBIES (1–5 players) ---
          case "coop_create": {
            leaveCurrentRoom(client);
            leaveCurrentCoopRoom(client);
            let code = generateRoomCode();
            while (pvpRooms.has(code) || coopRooms.has(code)) {
              code = generateRoomCode();
            }
            if (msg.userId) client.userId = String(msg.userId).slice(0, 64);
            client.name = String(msg.name || "\u0411\u043E\u0435\u0446").trim().slice(0, 20) || "\u0411\u043E\u0435\u0446";
            client.character = sanitizePvpChar(msg.character);
            client.coopRoomCode = code;
            client.coopPostChoice = null;
            const room = {
              code,
              password: msg.password ? String(msg.password).trim().slice(0, 32) : void 0,
              bossId: sanitizeBossId(msg.bossId),
              mode: sanitizeCoopMode(msg.mode),
              phase: "lobby",
              matchSeq: 0,
              players: [client],
              createdAt: Date.now()
            };
            coopRooms.set(code, room);
            sendJson(client.ws, {
              type: "coop_created",
              myId: client.socketId,
              room: serializeCoopRoom(room)
            });
            break;
          }
          case "coop_join": {
            leaveCurrentRoom(client);
            leaveCurrentCoopRoom(client);
            const code = String(msg.code || "").replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
            const room = coopRooms.get(code);
            if (!room) {
              sendJson(client.ws, {
                type: "coop_error",
                reason: "not_found",
                message: "\u041B\u043E\u0431\u0431\u0438 \u0441 \u0442\u0430\u043A\u0438\u043C \u043A\u043E\u0434\u043E\u043C \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u043E"
              });
              break;
            }
            if (room.players.length >= COOP_MAX_PLAYERS) {
              sendJson(client.ws, {
                type: "coop_error",
                reason: "rejected",
                message: `\u0412 \u043A\u043E\u043C\u0430\u043D\u0434\u0435 \u0443\u0436\u0435 \u043C\u0430\u043A\u0441\u0438\u043C\u0443\u043C (${COOP_MAX_PLAYERS}) \u0438\u0433\u0440\u043E\u043A\u043E\u0432`
              });
              break;
            }
            if (room.phase === "playing") {
              sendJson(client.ws, {
                type: "coop_error",
                reason: "rejected",
                message: "\u0411\u043E\u0439 \u0432 \u044D\u0442\u043E\u043C \u043B\u043E\u0431\u0431\u0438 \u0443\u0436\u0435 \u0438\u0434\u0451\u0442"
              });
              break;
            }
            if (room.password && room.password !== String(msg.password || "").trim()) {
              sendJson(client.ws, {
                type: "coop_error",
                reason: "rejected",
                message: "\u041D\u0435\u0432\u0435\u0440\u043D\u044B\u0439 \u043F\u0430\u0440\u043E\u043B\u044C \u043E\u0442 \u043B\u043E\u0431\u0431\u0438"
              });
              break;
            }
            if (msg.userId) client.userId = String(msg.userId).slice(0, 64);
            client.name = String(msg.name || `\u0411\u043E\u0435\u0446 ${room.players.length + 1}`).trim().slice(0, 20) || "\u0411\u043E\u0435\u0446";
            client.character = sanitizePvpChar(msg.character);
            client.coopRoomCode = code;
            client.coopPostChoice = null;
            room.players.push(client);
            const serialized = serializeCoopRoom(room);
            sendJson(client.ws, {
              type: "coop_joined",
              myId: client.socketId,
              room: serialized
            });
            broadcastCoop(room, { type: "coop_room_updated", room: serialized }, client);
            break;
          }
          case "coop_change_char": {
            if (!client.coopRoomCode) break;
            const room = coopRooms.get(client.coopRoomCode);
            if (!room) break;
            client.character = sanitizePvpChar(msg.character);
            broadcastCoop(room, {
              type: "coop_room_updated",
              room: serializeCoopRoom(room)
            });
            break;
          }
          case "coop_change_boss": {
            if (!client.coopRoomCode) break;
            const room = coopRooms.get(client.coopRoomCode);
            if (!room || room.players[0] !== client) break;
            room.bossId = sanitizeBossId(msg.bossId);
            broadcastCoop(room, {
              type: "coop_room_updated",
              room: serializeCoopRoom(room)
            });
            break;
          }
          case "coop_change_mode": {
            if (!client.coopRoomCode) break;
            const room = coopRooms.get(client.coopRoomCode);
            if (!room || room.players[0] !== client) break;
            room.mode = sanitizeCoopMode(msg.mode);
            broadcastCoop(room, {
              type: "coop_room_updated",
              room: serializeCoopRoom(room)
            });
            break;
          }
          case "coop_kick": {
            if (!client.coopRoomCode) break;
            const room = coopRooms.get(client.coopRoomCode);
            if (!room || room.players[0] !== client) break;
            const targetId = String(msg.targetId || "");
            const idx = room.players.findIndex((p, i) => i > 0 && p.socketId === targetId);
            if (idx === -1) break;
            const kicked = room.players[idx];
            room.players.splice(idx, 1);
            kicked.coopRoomCode = void 0;
            kicked.coopPostChoice = null;
            sendJson(kicked.ws, {
              type: "coop_kicked",
              message: "\u0425\u043E\u0441\u0442 \u0438\u0441\u043A\u043B\u044E\u0447\u0438\u043B \u0432\u0430\u0441 \u0438\u0437 \u043B\u043E\u0431\u0431\u0438"
            });
            broadcastCoop(room, {
              type: "coop_room_updated",
              room: serializeCoopRoom(room)
            });
            break;
          }
          case "coop_start": {
            if (!client.coopRoomCode) break;
            const room = coopRooms.get(client.coopRoomCode);
            if (!room || room.players[0] !== client) break;
            if (room.players.length === 0) break;
            room.phase = "playing";
            room.matchSeq += 1;
            for (const p of room.players) p.coopPostChoice = null;
            broadcastCoop(room, {
              type: "coop_match_started",
              room: serializeCoopRoom(room)
            });
            break;
          }
          case "coop_return_lobby": {
            if (!client.coopRoomCode) break;
            const room = coopRooms.get(client.coopRoomCode);
            if (!room) break;
            if (room.players[0] === client) {
              room.phase = "lobby";
              for (const p of room.players) p.coopPostChoice = null;
              broadcastCoop(room, {
                type: "coop_lobby_returned",
                room: serializeCoopRoom(room)
              });
            } else {
              client.coopPostChoice = "change";
              broadcastCoop(room, {
                type: "coop_room_updated",
                room: serializeCoopRoom(room)
              });
            }
            break;
          }
          case "coop_post_choice": {
            if (!client.coopRoomCode) break;
            const room = coopRooms.get(client.coopRoomCode);
            if (!room || room.phase !== "postmatch") break;
            const choice = msg.choice === "rematch" ? "rematch" : msg.choice === "change" ? "change" : null;
            client.coopPostChoice = choice;
            if (choice === "rematch" && (room.players[0] === client || room.players.every((p) => p.coopPostChoice === "rematch"))) {
              room.phase = "playing";
              room.matchSeq += 1;
              for (const p of room.players) p.coopPostChoice = null;
              broadcastCoop(room, {
                type: "coop_match_started",
                room: serializeCoopRoom(room)
              });
            } else if (choice === "change" && room.players[0] === client) {
              room.phase = "lobby";
              for (const p of room.players) p.coopPostChoice = null;
              broadcastCoop(room, {
                type: "coop_lobby_returned",
                room: serializeCoopRoom(room)
              });
            } else {
              broadcastCoop(room, {
                type: "coop_room_updated",
                room: serializeCoopRoom(room)
              });
            }
            break;
          }
          case "coop_player_sync": {
            if (!client.coopRoomCode) break;
            const room = coopRooms.get(client.coopRoomCode);
            if (!room || room.phase !== "playing") break;
            broadcastCoop(
              room,
              {
                type: "coop_player_sync",
                fromId: client.socketId,
                state: msg.state
              },
              client
            );
            break;
          }
          case "coop_boss_sync": {
            if (!client.coopRoomCode) break;
            const room = coopRooms.get(client.coopRoomCode);
            if (!room || room.phase !== "playing" || room.players[0] !== client) break;
            broadcastCoop(
              room,
              {
                type: "coop_boss_sync",
                state: msg.state
              },
              client
            );
            break;
          }
          case "coop_event": {
            if (!client.coopRoomCode) break;
            const room = coopRooms.get(client.coopRoomCode);
            if (!room) break;
            const ev = msg.event;
            if (!ev || typeof ev !== "object") break;
            if (ev.kind === "coop_match_end" && room.players[0] === client) {
              room.phase = "postmatch";
              for (const p of room.players) p.coopPostChoice = null;
              broadcastCoop(room, {
                type: "coop_event",
                fromId: client.socketId,
                event: ev,
                room: serializeCoopRoom(room)
              }, client);
              sendJson(client.ws, {
                type: "coop_room_updated",
                room: serializeCoopRoom(room)
              });
              break;
            }
            if (ev.kind === "coop_dmg") {
              const host = room.players[0];
              if (host && host !== client) {
                sendJson(host.ws, {
                  type: "coop_event",
                  fromId: client.socketId,
                  event: ev
                });
              }
              break;
            }
            if (ev.targetId && typeof ev.targetId === "string") {
              const target = room.players.find((p) => p.socketId === ev.targetId);
              if (target && target !== client) {
                sendJson(target.ws, {
                  type: "coop_event",
                  fromId: client.socketId,
                  event: ev
                });
              }
              break;
            }
            broadcastCoop(
              room,
              {
                type: "coop_event",
                fromId: client.socketId,
                event: ev
              },
              client
            );
            break;
          }
          case "coop_leave": {
            leaveCurrentCoopRoom(client);
            break;
          }
        }
      } catch (err) {
        console.warn("[WS] Message parse error:", err);
      }
    });
    ws.on("close", () => {
      leaveCurrentRoom(client);
      leaveCurrentCoopRoom(client);
    });
    ws.on("error", () => {
      leaveCurrentRoom(client);
      leaveCurrentCoopRoom(client);
    });
  });
  server.listen(PORT, "0.0.0.0", () => {
    console.log(`[Server] Web application running on port ${PORT}`);
    startTelegramPolling().catch((err) => {
      console.error("[Telegram Bot] Fatal polling loop error:", err);
    });
  });
}
startServer();
