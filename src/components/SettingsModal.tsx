import React, { useState, useEffect } from 'react';
import { exportProgressCode, type SaveAllCloudsResult } from '../utils/userProfile';
import { getFirestoreUpgradeUrl } from '../firebase';
import { importRawLegacyJson } from '../utils/legacyMigration';

interface SettingsModalProps {
  isOpen: boolean;
  muted: boolean;
  articulatedKnees: boolean;
  oldGt4Model: boolean;
  showFps: boolean;
  hideFloatingText: boolean;
  maxFps: number;
  autoAim: boolean;
  clockmanSkipFar: boolean;
  currentNickname: string;
  userId: string;
  isTelegram: boolean;
  cloudAvailable?: boolean;
  firebaseUserEmail?: string | null;
  firebaseEmailVerified?: boolean;
  isFirebaseAdmin?: boolean;
  firebaseQuotaExceeded?: boolean;
  hasUnsavedChanges?: boolean;
  lastCloudSaveAt?: number | null;
  manualSaveCooldown?: number;
  manualSaving?: boolean;
  onClose: () => void;
  onToggleMute: () => void;
  onToggleArticulatedKnees: () => void;
  onToggleOldGt4Model: () => void;
  onToggleShowFps: () => void;
  onToggleHideFloatingText: () => void;
  onChangeMaxFps: (fps: number) => void;
  onToggleAutoAim: () => void;
  onToggleClockmanSkipFar: () => void;
  onSaveNickname: (nickname: string) => void;
  onImportProgressCode: (code: string) => Promise<boolean>;
  onUnlockAllWithCode: (code: string) => Promise<boolean>;
  onRedeemPromoCharCode?: (
    code: string
  ) => Promise<{ ok: boolean; charName?: string; alreadyUnlocked?: boolean }>;
  onManualSaveAll: () => Promise<SaveAllCloudsResult | null>;
  onGoogleSignIn: () => Promise<{ ok: boolean; error?: string }>;
  onGoogleSignOut: () => Promise<void>;
  onAdminSyncRestored: () => Promise<{ ok: boolean; count: number; errorMessage?: string }>;
  onAdminBackupServer: () => Promise<{
    ok: boolean;
    skipped?: boolean;
    playerCount?: number;
    pendingGrantCount?: number;
    errorMessage?: string;
  }>;
  onAdminRestoreServer: () => Promise<{
    ok: boolean;
    empty?: boolean;
    addedPlayers?: number;
    updatedPlayers?: number;
    addedGrants?: number;
    totalPlayers?: number;
    totalPendingGrants?: number;
    errorMessage?: string;
  }>;
  onAdminMigrateLegacy?: () => Promise<{
    ok: boolean;
    importedCount?: number;
    totalPlayers?: number;
    errorMessage?: string;
    names?: string[];
  }>;
}

const FPS_OPTIONS: Array<{ value: number; label: string }> = [
  { value: 30, label: '30' },
  { value: 60, label: '60' },
  { value: 120, label: '120' },
  { value: 220, label: '220' },
  { value: 0, label: 'АВТО' },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  muted,
  articulatedKnees,
  oldGt4Model,
  showFps,
  hideFloatingText,
  maxFps,
  autoAim,
  clockmanSkipFar,
  currentNickname,
  userId,
  isTelegram,
  cloudAvailable = false,
  firebaseUserEmail = null,
  firebaseEmailVerified = false,
  isFirebaseAdmin = false,
  firebaseQuotaExceeded = false,
  hasUnsavedChanges = false,
  lastCloudSaveAt = null,
  manualSaveCooldown = 0,
  manualSaving = false,
  onClose,
  onToggleMute,
  onToggleArticulatedKnees,
  onToggleOldGt4Model,
  onToggleShowFps,
  onToggleHideFloatingText,
  onChangeMaxFps,
  onToggleAutoAim,
  onToggleClockmanSkipFar,
  onSaveNickname,
  onImportProgressCode,
  onUnlockAllWithCode,
  onRedeemPromoCharCode,
  onManualSaveAll,
  onGoogleSignIn,
  onGoogleSignOut,
  onAdminSyncRestored,
  onAdminBackupServer,
  onAdminRestoreServer,
  onAdminMigrateLegacy,
}) => {
  const [nickInput, setNickInput] = useState(currentNickname);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [importCode, setImportCode] = useState('');
  const [importStatus, setImportStatus] = useState<'idle' | 'ok' | 'err'>('idle');
  const [unlockStatus, setUnlockStatus] = useState<'idle' | 'ok' | 'err'>('idle');
  const [manualSaveResult, setManualSaveResult] = useState<SaveAllCloudsResult | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [adminSeedMsg, setAdminSeedMsg] = useState<string | null>(null);
  const [adminSeedBusy, setAdminSeedBusy] = useState(false);
  const [adminServerBusy, setAdminServerBusy] = useState<'idle' | 'backup' | 'restore'>('idle');
  const [adminServerMsg, setAdminServerMsg] = useState<string | null>(null);
  const [adminMigrateBusy, setAdminMigrateBusy] = useState(false);
  const [adminMigrateMsg, setAdminMigrateMsg] = useState<string | null>(null);
  const [adminPanelOpen, setAdminPanelOpen] = useState(false);
  const [adminPasscodeInput, setAdminPasscodeInput] = useState('');
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [adminPasscodeError, setAdminPasscodeError] = useState(false);
  const [rawJsonOpen, setRawJsonOpen] = useState(false);
  const [rawJsonInput, setRawJsonInput] = useState('');
  const [rawJsonMsg, setRawJsonMsg] = useState<string | null>(null);
  const [rawJsonBusy, setRawJsonBusy] = useState(false);
  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [promoCodeMsg, setPromoCodeMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [promoCodeBusy, setPromoCodeBusy] = useState(false);

  useEffect(() => {
    setNickInput(currentNickname);
    setSavedSuccess(false);
    setCopiedCode(false);
    setImportCode('');
    setImportStatus('idle');
    setUnlockStatus('idle');
    setAuthError(null);
    setAdminSeedMsg(null);
    setAdminServerMsg(null);
    setAdminMigrateMsg(null);
    setAdminPasscodeInput('');
    setAdminPasscodeError(false);
    setRawJsonOpen(false);
    setRawJsonInput('');
    setRawJsonMsg(null);
    setPromoCodeInput('');
    setPromoCodeMsg(null);
  }, [currentNickname, isOpen]);

  if (!isOpen) return null;

  const handleSaveNick = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    onSaveNickname(nickInput.trim());
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  const handleCheckAdminPasscode = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPasscodeInput.trim() === '772171319') {
      setAdminUnlocked(true);
      setAdminPasscodeError(false);
      setAdminPasscodeInput('');
    } else {
      setAdminPasscodeError(true);
    }
  };

  const handleCopyProgress = async () => {
    const code = exportProgressCode(userId);
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2500);
    } catch {
      setImportCode(code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2500);
    }
  };

  const handleApplyImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!importCode.trim()) return;
    const ok = await onImportProgressCode(importCode);
    setImportStatus(ok ? 'ok' : 'err');
    if (ok) {
      setImportCode('');
    }
    setTimeout(() => setImportStatus('idle'), 3000);
  };

  const handleApplyPromoCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = promoCodeInput.trim();
    if (!cleaned || !onRedeemPromoCharCode || promoCodeBusy) return;
    setPromoCodeBusy(true);
    setPromoCodeMsg(null);
    try {
      const res = await onRedeemPromoCharCode(cleaned);
      if (res.ok) {
        if (res.alreadyUnlocked) {
          setPromoCodeMsg({
            ok: true,
            text: `• Персонаж ${res.charName ?? ''} уже открыт и доступен в магазине!`,
          });
        } else {
          setPromoCodeMsg({
            ok: true,
            text: `✓ Разблокирован персонаж ${res.charName ?? ''}! Теперь он доступен в магазине героев.`,
          });
        }
        setPromoCodeInput('');
      } else {
        setPromoCodeMsg({ ok: false, text: '✕ Неверный код персонажа' });
      }
    } finally {
      setPromoCodeBusy(false);
    }
  };


  const handleClickSaveAll = async () => {
    if (manualSaving || manualSaveCooldown > 0) return;
    const res = await onManualSaveAll();
    if (res) {
      setManualSaveResult(res);
    }
  };

  const handleClickGoogleAuth = async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      if (firebaseUserEmail) {
        await onGoogleSignOut();
      } else {
        const res = await onGoogleSignIn();
        if (!res.ok && res.error) {
          setAuthError(res.error);
        }
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleClickAdminSeed = async () => {
    setAdminSeedBusy(true);
    setAdminSeedMsg(null);
    try {
      const res = await onAdminSyncRestored();
      if (res.ok) {
        setAdminSeedMsg(`✓ В Firestore записано записей: ${res.count}`);
      } else {
        setAdminSeedMsg(`✕ ${res.errorMessage || 'Ошибка записи'}`);
      }
    } finally {
      setAdminSeedBusy(false);
    }
  };

  const handleClickAdminBackupServer = async () => {
    setAdminServerBusy('backup');
    setAdminServerMsg(null);
    try {
      const res = await onAdminBackupServer();
      if (res.ok) {
        setAdminServerMsg(
          res.skipped
            ? `✓ База уже актуальна (${res.playerCount ?? 0} игр., ${res.pendingGrantCount ?? 0} /give) — 0 записей`
            : `✓ База сохранена: ${res.playerCount ?? 0} игр., ${res.pendingGrantCount ?? 0} /give (1 запись)`
        );
      } else {
        setAdminServerMsg(`✕ ${res.errorMessage || 'Ошибка бэкапа'}`);
      }
    } finally {
      setAdminServerBusy('idle');
    }
  };

  const handleClickAdminRestoreServer = async () => {
    setAdminServerBusy('restore');
    setAdminServerMsg(null);
    try {
      const res = await onAdminRestoreServer();
      if (res.ok && res.empty) {
        setAdminServerMsg('• В облаке пока нет снимка базы.');
      } else if (res.ok) {
        setAdminServerMsg(
          `✓ Восстановлено: +${res.addedPlayers ?? 0} игр., обн. ${res.updatedPlayers ?? 0}, +${res.addedGrants ?? 0} /give (всего ${res.totalPlayers ?? 0})`
        );
      } else {
        setAdminServerMsg(`✕ ${res.errorMessage || 'Ошибка восстановления'}`);
      }
    } finally {
      setAdminServerBusy('idle');
    }
  };

  const handleClickAdminMigrateLegacy = async () => {
    if (!onAdminMigrateLegacy) return;
    setAdminMigrateBusy(true);
    setAdminMigrateMsg(null);
    try {
      const res = await onAdminMigrateLegacy();
      if (res.ok) {
        setAdminMigrateMsg(
          `✓ Перенесено ${res.importedCount ?? 0} игроков (всего в базе: ${res.totalPlayers ?? 0})`
        );
        void onAdminBackupServer();
      } else {
        setAdminMigrateMsg(`✕ ${res.errorMessage || 'Ошибка переноса'}`);
      }
    } finally {
      setAdminMigrateBusy(false);
    }
  };

  const handleImportRawJson = async () => {
    if (!rawJsonInput.trim()) return;
    setRawJsonBusy(true);
    setRawJsonMsg(null);
    try {
      const res = await importRawLegacyJson(rawJsonInput);
      if (res.ok) {
        setRawJsonMsg(`✓ Перенесено ${res.importedCount ?? 0} игроков!`);
        setRawJsonInput('');
        void onAdminBackupServer();
      } else {
        setRawJsonMsg(`✕ ${res.errorMessage || 'Ошибка импорта JSON'}`);
      }
    } finally {
      setRawJsonBusy(false);
    }
  };

  const formattedLastSave = lastCloudSaveAt
    ? new Date(lastCloudSaveAt).toLocaleTimeString('ru-RU', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    : null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/95 bg-tactical-grid flex items-center justify-center p-4">
      <div className="relative max-w-md w-full max-h-[90vh] overflow-y-auto bg-slate-900 border-2 border-teal-400 clip-chamfer p-5 shadow-[8px_8px_0px_#020617] text-left">
        <div className="pointer-events-none absolute inset-0 bg-scanlines opacity-50" />

        <div className="relative z-10">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-display text-lg font-black text-white uppercase tracking-wide">
              НАСТРОЙКИ
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="arcade-btn px-2.5 py-1 bg-slate-800 border border-slate-600 text-slate-300 font-display text-xs cursor-pointer hover:border-teal-400"
            >
              ✕
            </button>
          </div>

          <div className="space-y-3 mb-5">
            {/* Nickname Editor */}
            <div className="bg-slate-950 border-2 border-slate-800 p-3">
              <div className="flex items-center justify-between mb-1.5">
                <div className="font-display text-xs text-white">ВАШ НИКНЕЙМ</div>
                {savedSuccess && (
                  <span className="text-[10px] text-teal-400 font-bold uppercase animate-pulse">
                    ✓ Сохранено
                  </span>
                )}
              </div>
              <div className="text-[11px] text-slate-400 mb-2">
                Отображается в лобби, PvP битвах и комнате
              </div>
              <form onSubmit={handleSaveNick} className="flex gap-2">
                <input
                  type="text"
                  maxLength={18}
                  value={nickInput}
                  onChange={(e) => {
                    setNickInput(e.target.value);
                    setSavedSuccess(false);
                  }}
                  placeholder="Введите никнейм..."
                  className="flex-1 bg-slate-900 border border-slate-700 focus:border-teal-400 text-white text-xs px-3 py-2 outline-none clip-chamfer-sm font-display tracking-wider"
                />
                <button
                  type="submit"
                  className="arcade-btn px-3 py-2 bg-teal-400 hover:bg-teal-300 border border-teal-200 text-slate-950 font-display text-xs font-bold uppercase cursor-pointer"
                >
                  OK
                </button>
              </form>
            </div>

            {/* Promo Characters by Code */}
            <div className="bg-slate-950 border-2 border-sky-500/45 p-3">
              <div className="font-display text-xs text-sky-300 mb-1">ПЕРСОНАЖИ ПО КОДУ</div>
              <div className="text-[11px] text-slate-400 mb-2">
                Введите секретный промокод, чтобы открыть особого персонажа в магазине героев
              </div>
              <form onSubmit={handleApplyPromoCode} className="flex gap-2">
                <input
                  type="text"
                  maxLength={24}
                  value={promoCodeInput}
                  onChange={(e) => {
                    setPromoCodeInput(e.target.value);
                    setPromoCodeMsg(null);
                  }}
                  placeholder="Введите код..."
                  className="flex-1 bg-slate-900 border border-slate-700 focus:border-sky-400 text-white text-xs px-3 py-2 outline-none clip-chamfer-sm font-mono-num tracking-wider"
                />
                <button
                  type="submit"
                  disabled={promoCodeBusy || !promoCodeInput.trim()}
                  className="arcade-btn px-3 py-2 bg-sky-400 hover:bg-sky-300 border border-sky-200 text-slate-950 font-display text-xs font-bold uppercase cursor-pointer disabled:opacity-50"
                >
                  ПОЛУЧИТЬ
                </button>
              </form>
              {promoCodeMsg && (
                <div
                  className={`mt-1.5 text-[11px] font-bold ${
                    promoCodeMsg.ok ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {promoCodeMsg.text}
                </div>
              )}
            </div>

            {/* Sound Toggle */}
            <div className="flex items-center justify-between bg-slate-950 border-2 border-slate-800 p-3">
              <div>
                <div className="font-display text-xs text-white">ЗВУКОВЫЕ ЭФФЕКТЫ</div>
                <div className="text-[11px] text-slate-400">Включить или выключить звук</div>
              </div>
              <button
                type="button"
                onClick={onToggleMute}
                className={`arcade-btn px-4 py-1.5 border-2 font-display text-xs cursor-pointer ${
                  muted
                    ? 'bg-rose-500/20 border-rose-500 text-rose-300'
                    : 'bg-teal-400 border-teal-200 text-slate-950 font-bold'
                }`}
              >
                {muted ? 'ВЫКЛ' : 'ВКЛ'}
              </button>
            </div>

            {/* Articulated Knees Toggle */}
            <div className="flex items-center justify-between bg-slate-950 border-2 border-slate-800 p-3">
              <div>
                <div className="font-display text-xs text-white">КОЛЕНИ ПЕРСОНАЖЕЙ</div>
                <div className="text-[11px] text-slate-400">Разделение ног в коленях и анимация ходьбы</div>
              </div>
              <button
                type="button"
                onClick={onToggleArticulatedKnees}
                className={`arcade-btn px-4 py-1.5 border-2 font-display text-xs cursor-pointer ${
                  articulatedKnees
                    ? 'bg-teal-400 border-teal-200 text-slate-950 font-bold'
                    : 'bg-slate-800 border-slate-600 text-slate-400'
                }`}
              >
                {articulatedKnees ? 'ВКЛ' : 'ВЫКЛ'}
              </button>
            </div>

            {/* Old G-T 4.0 Model Toggle */}
            <div className="flex items-center justify-between bg-slate-950 border-2 border-slate-800 p-3">
              <div>
                <div className="font-display text-xs text-white">СТАРАЯ МОДЕЛЬ G-T4.0</div>
                <div className="text-[11px] text-slate-400">Включить классическую модель босса вместо ремодели</div>
              </div>
              <button
                type="button"
                onClick={onToggleOldGt4Model}
                className={`arcade-btn px-4 py-1.5 border-2 font-display text-xs cursor-pointer ${
                  oldGt4Model
                    ? 'bg-amber-400 border-amber-200 text-slate-950 font-bold'
                    : 'bg-slate-800 border-slate-600 text-slate-400'
                }`}
              >
                {oldGt4Model ? 'ВКЛ' : 'ВЫКЛ'}
              </button>
            </div>

            {/* FPS Counter Toggle */}
            <div className="flex items-center justify-between bg-slate-950 border-2 border-slate-800 p-3">
              <div>
                <div className="font-display text-xs text-white">СЧЕТЧИК FPS</div>
                <div className="text-[11px] text-slate-400">Отображать текущую частоту кадров в углу экрана</div>
              </div>
              <button
                type="button"
                onClick={onToggleShowFps}
                className={`arcade-btn px-4 py-1.5 border-2 font-display text-xs cursor-pointer ${
                  showFps
                    ? 'bg-teal-400 border-teal-200 text-slate-950 font-bold'
                    : 'bg-slate-800 border-slate-600 text-slate-400'
                }`}
              >
                {showFps ? 'ВКЛ' : 'ВЫКЛ'}
              </button>
            </div>

            {/* Hide Floating Text Toggle */}
            <div className="flex items-center justify-between bg-slate-950 border-2 border-slate-800 p-3">
              <div>
                <div className="font-display text-xs text-white">ТЕКСТ УРОНА И НАДПИСИ</div>
                <div className="text-[11px] text-slate-400">Отключить цифры урона и всплывающий текст над врагами</div>
              </div>
              <button
                type="button"
                onClick={onToggleHideFloatingText}
                className={`arcade-btn px-4 py-1.5 border-2 font-display text-xs cursor-pointer ${
                  hideFloatingText
                    ? 'bg-rose-500/20 border-rose-500 text-rose-300'
                    : 'bg-teal-400 border-teal-200 text-slate-950 font-bold'
                }`}
              >
                {hideFloatingText ? 'ВЫКЛ' : 'ВКЛ'}
              </button>
            </div>

            {/* Max FPS Limiter */}
            <div className="bg-slate-950 border-2 border-slate-800 p-3">
              <div className="flex items-center justify-between gap-2 mb-1">
                <div className="font-display text-xs text-white">ЛИМИТ FPS</div>
                <span className="font-mono-num text-[10px] font-bold text-cyan-300">
                  {maxFps > 0 ? `${maxFps} FPS` : 'БЕЗ ЛИМИТА'}
                </span>
              </div>
              <div className="text-[11px] text-slate-400 mb-2">
                Ограничение сверху (не выше частоты экрана/браузера)
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {FPS_OPTIONS.map((opt) => {
                  const active = maxFps === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => onChangeMaxFps(opt.value)}
                      className={`arcade-btn py-1.5 border-2 font-mono-num text-[11px] font-bold cursor-pointer ${
                        active
                          ? 'bg-cyan-400 border-cyan-200 text-slate-950'
                          : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Auto-Aim Toggle */}
            <div className="flex items-center justify-between bg-slate-950 border-2 border-slate-800 p-3">
              <div>
                <div className="font-display text-xs text-white">АВТО НАВОДКА</div>
                <div className="text-[11px] text-slate-400">
                  Отключает ручное прицеливание: атаки всегда летят ровно во врага
                </div>
              </div>
              <button
                type="button"
                onClick={onToggleAutoAim}
                className={`arcade-btn px-4 py-1.5 border-2 font-display text-xs cursor-pointer ${
                  autoAim
                    ? 'bg-teal-400 border-teal-200 text-slate-950 font-bold'
                    : 'bg-slate-800 border-slate-600 text-slate-400'
                }`}
              >
                {autoAim ? 'ВКЛ' : 'ВЫКЛ'}
              </button>
            </div>

            {/* Clock Man Time Skip Auto-Aim Target Point */}
            <div className="flex items-center justify-between bg-slate-950 border-2 border-slate-800 p-3 gap-2">
              <div>
                <div className="font-display text-xs text-amber-300">ТАЙМ СКИП (АВТО НАВОДКА)</div>
                <div className="text-[11px] text-slate-400">
                  Куда телепортируется Titan Clock Man относительно врага при авто-наводке
                </div>
              </div>
              <button
                type="button"
                onClick={onToggleClockmanSkipFar}
                className={`arcade-btn px-3 py-1.5 border-2 font-display text-xs shrink-0 cursor-pointer ${
                  clockmanSkipFar
                    ? 'bg-amber-400 border-amber-200 text-slate-950 font-bold'
                    : 'bg-teal-400 border-teal-200 text-slate-950 font-bold'
                }`}
              >
                {clockmanSkipFar ? 'ДАЛЬНЯЯ' : 'БЛИЖНЯЯ'}
              </button>
            </div>

            {/* Cloud Storage, Firebase Firestore & Manual Save All */}
            <div className="bg-slate-950 border-2 border-slate-800 p-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="font-display text-xs text-white">СОХРАНЕНИЕ ДАННЫХ</div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {firebaseUserEmail && firebaseEmailVerified && (
                    <span className="text-[10px] font-bold px-2 py-0.5 border bg-emerald-500/15 border-emerald-400/60 text-emerald-300">
                      🔥 Firebase
                    </span>
                  )}
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 border ${
                      cloudAvailable
                        ? 'bg-sky-500/15 border-sky-400/60 text-sky-300'
                        : isTelegram
                          ? 'bg-amber-500/15 border-amber-400/60 text-amber-300'
                          : 'bg-slate-800 border-slate-600 text-slate-300'
                    }`}
                  >
                    {cloudAvailable
                      ? '✈️ TG Cloud'
                      : isTelegram
                        ? '✈️ Telegram ID'
                        : '💾 Браузер'}
                  </span>
                </div>
              </div>

              <div className="text-[11px] text-slate-400 leading-snug">
                Для экономии лимита Firebase прогресс сохраняется пакетами (не на каждое действие). Нажмите кнопку ниже, чтобы сохранить вручную (раз в 30 сек).
              </div>

              {/* Manual Save All button with 30-second cooldown */}
              <button
                type="button"
                disabled={manualSaving || manualSaveCooldown > 0}
                onClick={handleClickSaveAll}
                className={`arcade-btn w-full py-2 border-2 font-display text-xs font-bold uppercase tracking-wide flex items-center justify-center gap-2 ${
                  manualSaving || manualSaveCooldown > 0
                    ? 'bg-slate-800 border-slate-700 text-slate-400 cursor-not-allowed'
                    : 'bg-emerald-400 hover:bg-emerald-300 border-emerald-200 text-slate-950 cursor-pointer'
                }`}
              >
                {manualSaving ? (
                  <span>⏳ СОХРАНЕНИЕ...</span>
                ) : manualSaveCooldown > 0 ? (
                  <span className="font-mono-num">⏳ СОХРАНИТЬ ВСЁ ({manualSaveCooldown}с)</span>
                ) : (
                  <span>💾 СОХРАНИТЬ ВСЁ</span>
                )}
              </button>

              <div className="flex items-center justify-between text-[10px] text-slate-400">
                <span>
                  {hasUnsavedChanges ? '• Есть несохранённые изменения' : '✓ Актуально'}
                </span>
                {formattedLastSave && (
                  <span className="font-mono-num text-slate-300">Сохранено: {formattedLastSave}</span>
                )}
              </div>

              {manualSaveResult && (
                <div className="text-[10px] bg-slate-900 border border-slate-700 px-2.5 py-1.5 space-y-0.5">
                  <div className="text-emerald-300 font-bold">
                    ✓ Сохранено:{' '}
                    {[
                      'локально',
                      manualSaveResult.firestoreSaved ? 'Firebase Firestore' : null,
                      manualSaveResult.telegramSaved ? 'Telegram Cloud' : null,
                      manualSaveResult.serverSaved ? 'сервер' : null,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </div>
                  {!manualSaveResult.firestoreSignedIn && (
                    <div className="text-slate-400">
                      Войдите через Google ниже, чтобы сохранять также в Firebase Firestore.
                    </div>
                  )}
                  {manualSaveResult.firestoreSignedIn &&
                    !manualSaveResult.firestoreSaved &&
                    !manualSaveResult.quotaExceeded && (
                      <div className="text-rose-400">
                        Firebase: не удалось записать ({manualSaveResult.errorMessage || 'проверьте сеть'}).
                      </div>
                    )}
                </div>
              )}

              {firebaseQuotaExceeded && (
                <div className="text-[10px] bg-rose-950/60 border border-rose-500/60 text-rose-200 px-2.5 py-1.5 leading-snug">
                  Дневной бесплатный лимит Firebase Firestore исчерпан — он обновится завтра в полночь по тихоокеанскому времени.{' '}
                  <a
                    href={getFirestoreUpgradeUrl()}
                    rel="noreferrer"
                    className="underline text-amber-300"
                  >
                    Открыть Firestore Console
                  </a>
                </div>
              )}

              {/* Firebase Google Auth Link */}
              <div className="pt-2 border-t border-slate-800 space-y-1.5">
                {firebaseUserEmail ? (
                  <div className="flex items-center justify-between gap-2 bg-slate-900 border border-emerald-500/40 px-2.5 py-1.5">
                    <div className="min-w-0">
                      <div className="text-[10px] text-emerald-300 font-display uppercase">
                        Firebase подключён
                      </div>
                      <div className="text-[11px] text-white truncate">{firebaseUserEmail}</div>
                    </div>
                    <button
                      type="button"
                      disabled={authBusy}
                      onClick={handleClickGoogleAuth}
                      className="arcade-btn px-2.5 py-1 bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-300 font-display text-[10px] uppercase shrink-0 cursor-pointer"
                    >
                      ВЫЙТИ
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={handleClickGoogleAuth}
                    className="arcade-btn w-full py-1.5 bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/70 text-sky-200 font-display text-xs uppercase cursor-pointer disabled:opacity-50"
                  >
                    {authBusy ? '⏳ ПОДКЛЮЧЕНИЕ...' : '🔥 ВОЙТИ ЧЕРЕЗ GOOGLE (FIREBASE)'}
                  </button>
                )}
                {authError && (
                  <div className="text-[10px] text-rose-400 leading-snug">{authError}</div>
                )}
              </div>

              <button
                type="button"
                onClick={handleCopyProgress}
                className="arcade-btn w-full py-1.5 bg-slate-800 hover:bg-slate-700 border border-teal-400/60 text-teal-200 font-display text-xs uppercase cursor-pointer"
              >
                {copiedCode ? '✓ КОД ПРОГРЕССА СКОПИРОВАН' : '📋 СКОПИРОВАТЬ КОД ПЕРЕНОСА'}
              </button>

              <form onSubmit={handleApplyImport} className="flex gap-2">
                <input
                  type="text"
                  value={importCode}
                  onChange={(e) => {
                    setImportCode(e.target.value);
                    setImportStatus('idle');
                  }}
                  placeholder="Код TITAN1-... или GIFT1-..."
                  className="flex-1 bg-slate-900 border border-slate-700 focus:border-teal-400 text-white text-xs px-2.5 py-1.5 outline-none clip-chamfer-sm font-mono-num"
                />
                <button
                  type="submit"
                  className="arcade-btn px-3 py-1.5 bg-amber-400 hover:bg-amber-300 border border-amber-200 text-slate-950 font-display text-xs font-bold uppercase cursor-pointer"
                >
                  ВОССТ.
                </button>
              </form>
              {importStatus === 'ok' && (
                <div className="text-[11px] text-emerald-400 font-bold">
                  ✓ Прогресс успешно восстановлен!
                </div>
              )}
              {importStatus === 'err' && (
                <div className="text-[11px] text-rose-400 font-bold">
                  ✕ Неверный код переноса
                </div>
              )}
            </div>

            {/* Admin Panel (Password Protected) */}
            <div className="bg-slate-950 border-2 border-amber-500/50 p-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="font-display text-xs text-amber-300">АДМИН ПАНЕЛЬ</div>
                  <div className="text-[11px] text-slate-400">
                    Управление сервером, бэкапы и спец-функции
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setAdminPanelOpen(!adminPanelOpen);
                    setAdminPasscodeError(false);
                  }}
                  className="arcade-btn px-3 py-1.5 bg-amber-400 hover:bg-amber-300 border-2 border-amber-200 text-slate-950 font-display text-xs font-bold uppercase shrink-0 cursor-pointer"
                >
                  {adminPanelOpen ? 'ЗАКРЫТЬ' : 'ОТКРЫТЬ'}
                </button>
              </div>

              {adminPanelOpen && !adminUnlocked && (
                <form
                  onSubmit={handleCheckAdminPasscode}
                  className="pt-2 border-t border-slate-800 space-y-2"
                >
                  <div className="text-[11px] text-amber-200 font-display uppercase tracking-wide">
                    Введите код доступа:
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="password"
                      inputMode="numeric"
                      autoFocus
                      value={adminPasscodeInput}
                      onChange={(e) => {
                        setAdminPasscodeInput(e.target.value);
                        setAdminPasscodeError(false);
                      }}
                      placeholder="Код доступа..."
                      className="flex-1 bg-slate-900 border border-amber-400/60 focus:border-amber-300 text-white text-xs px-2.5 py-1.5 outline-none clip-chamfer-sm font-mono-num tracking-wider"
                    />
                    <button
                      type="submit"
                      className="arcade-btn px-3 py-1.5 bg-emerald-400 hover:bg-emerald-300 border border-emerald-200 text-slate-950 font-display text-xs font-bold uppercase cursor-pointer"
                    >
                      ОК
                    </button>
                  </div>
                  {adminPasscodeError && (
                    <div className="text-[11px] text-rose-400 font-bold">
                      ✕ Неверный код доступа
                    </div>
                  )}
                </form>
              )}

              {adminPanelOpen && adminUnlocked && (
                <div className="pt-2 border-t border-slate-800 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-emerald-300 font-display uppercase tracking-wide">
                      ✓ Панель администратора
                    </span>
                    <button
                      type="button"
                      onClick={() => setAdminUnlocked(false)}
                      className="text-[10px] text-slate-400 hover:text-slate-200 underline font-display cursor-pointer"
                    >
                      Заблокировать
                    </button>
                  </div>

                  <div className="flex items-center justify-between bg-slate-900 border border-slate-700 px-2 py-1 clip-chamfer-sm">
                    <div className="text-[10px] text-slate-300 truncate max-w-[240px]">
                      Google:{' '}
                      {firebaseUserEmail ? (
                        <span className={isFirebaseAdmin ? 'text-emerald-400 font-bold' : 'text-amber-300 font-bold'}>
                          {firebaseUserEmail} {isFirebaseAdmin ? '✓ (Админ)' : '✕ (Не админ)'}
                        </span>
                      ) : (
                        <span className="text-amber-300 font-bold">не подключён</span>
                      )}
                    </div>
                    {!firebaseUserEmail ? (
                      <button
                        type="button"
                        onClick={handleClickGoogleAuth}
                        className="text-[10px] text-sky-300 hover:text-sky-200 underline font-display cursor-pointer"
                      >
                        Войти
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleClickGoogleAuth}
                        className="text-[9px] text-slate-400 hover:text-slate-200 underline font-display cursor-pointer"
                      >
                        Сменить
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={adminMigrateBusy}
                    onClick={handleClickAdminMigrateLegacy}
                    className="arcade-btn w-full py-1.5 bg-violet-500/25 hover:bg-violet-500/35 border border-violet-400 text-violet-200 font-display text-[11px] uppercase cursor-pointer disabled:opacity-50"
                  >
                    {adminMigrateBusy
                      ? '⏳ ПЕРЕНОС СО СТАРОЙ БАЗЫ...'
                      : '📥 ПЕРЕНЕСТИ 25-35 ИГРОКОВ ИЗ СТАРОЙ БАЗЫ'}
                  </button>
                  {adminMigrateMsg && (
                    <div
                      className={`text-[10px] font-bold ${
                        adminMigrateMsg.startsWith('✓') ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {adminMigrateMsg}
                    </div>
                  )}

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => setRawJsonOpen((prev) => !prev)}
                      className="text-[9px] text-violet-300 hover:text-violet-100 underline font-display cursor-pointer"
                    >
                      {rawJsonOpen ? '✕ Скрыть ввод JSON' : 'или вставить JSON игроков вручную'}
                    </button>
                  </div>

                  {rawJsonOpen && (
                    <div className="bg-slate-950 p-2 border border-slate-700 space-y-1.5 clip-chamfer-sm">
                      <div className="text-[9px] text-slate-400">
                        Вставьте снимок базы или массив профилей:
                      </div>
                      <textarea
                        rows={3}
                        value={rawJsonInput}
                        onChange={(e) => setRawJsonInput(e.target.value)}
                        placeholder='[{"userId":"...","coins":50000,"unlockedChars":["titan"]}]'
                        className="w-full bg-slate-900 border border-slate-700 focus:border-violet-400 text-white text-[10px] p-1.5 outline-none font-mono"
                      />
                      <button
                        type="button"
                        disabled={rawJsonBusy || !rawJsonInput.trim()}
                        onClick={handleImportRawJson}
                        className="arcade-btn w-full py-1 bg-violet-600 hover:bg-violet-500 text-white font-display text-[10px] uppercase cursor-pointer disabled:opacity-50"
                      >
                        {rawJsonBusy ? '⏳ ИМПОРТ...' : 'ПРИМЕНИТЬ JSON'}
                      </button>
                      {rawJsonMsg && (
                        <div
                          className={`text-[10px] font-bold ${
                            rawJsonMsg.startsWith('✓') ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {rawJsonMsg}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      disabled={adminServerBusy !== 'idle'}
                      onClick={handleClickAdminBackupServer}
                      className="arcade-btn py-1.5 px-2 bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/70 text-emerald-200 font-display text-[10px] uppercase cursor-pointer disabled:opacity-50"
                    >
                      {adminServerBusy === 'backup' ? '⏳ СОХР...' : '💾 БЭКАП БАЗЫ'}
                    </button>
                    <button
                      type="button"
                      disabled={adminServerBusy !== 'idle'}
                      onClick={handleClickAdminRestoreServer}
                      className="arcade-btn py-1.5 px-2 bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/70 text-cyan-200 font-display text-[10px] uppercase cursor-pointer disabled:opacity-50"
                    >
                      {adminServerBusy === 'restore' ? '⏳ ЗАГР...' : '♻️ ВОССТ. БАЗУ'}
                    </button>
                  </div>
                  {adminServerMsg && (
                    <div
                      className={`text-[10px] font-bold ${
                        adminServerMsg.startsWith('✓')
                          ? 'text-emerald-400'
                          : adminServerMsg.startsWith('•')
                            ? 'text-slate-300'
                            : 'text-rose-400'
                      }`}
                    >
                      {adminServerMsg}
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={adminSeedBusy}
                    onClick={handleClickAdminSeed}
                    className="arcade-btn w-full py-1.5 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/70 text-amber-200 font-display text-[11px] uppercase cursor-pointer disabled:opacity-50"
                  >
                    {adminSeedBusy
                      ? '⏳ ЗАПИСЬ В FIRESTORE...'
                      : '📦 ЗАПИСАТЬ БЭКАП 4 ИГРОКОВ В FIRESTORE'}
                  </button>
                  {adminSeedMsg && (
                    <div
                      className={`text-[10px] font-bold ${
                        adminSeedMsg.startsWith('✓') ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {adminSeedMsg}
                    </div>
                  )}

                  {/* ПОЛУЧИТЬ ВСЁ inside Admin Panel */}
                  <div className="pt-2 border-t border-slate-800 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="font-display text-xs text-amber-300">ПОЛУЧИТЬ ВСЁ</div>
                        <div className="text-[10px] text-slate-400">
                          Открыть всех персонажей и +100 000 🪙
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          const ok = await onUnlockAllWithCode('772171319');
                          setUnlockStatus(ok ? 'ok' : 'err');
                          setTimeout(() => setUnlockStatus('idle'), 3000);
                        }}
                        className="arcade-btn px-2.5 py-1 bg-amber-400 hover:bg-amber-300 border border-amber-200 text-slate-950 font-display text-[10px] font-bold uppercase shrink-0 cursor-pointer"
                      >
                        ПОЛУЧИТЬ
                      </button>
                    </div>
                    {unlockStatus === 'ok' && (
                      <div className="text-[10px] text-emerald-400 font-bold">
                        ✓ Выдано +100 000 🪙 и все персонажи!
                      </div>
                    )}
                    {unlockStatus === 'err' && (
                      <div className="text-[10px] text-rose-400 font-bold">
                        ✕ Ошибка выдачи
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="arcade-btn w-full py-2.5 bg-teal-400 hover:bg-teal-300 border-2 border-teal-200 text-slate-950 font-display text-xs tracking-wider uppercase cursor-pointer"
          >
            ГОТОВО
          </button>
        </div>
      </div>
    </div>
  );
};
