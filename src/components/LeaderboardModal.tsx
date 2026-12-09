import React, { useEffect, useState, useMemo } from 'react';
import {
  fetchLeaderboardData,
  getCachedLeaderboard,
  LeaderboardData,
  LeaderboardEntry,
  loadLocalWins,
  UserProfile,
} from '../utils/userProfile';

interface LeaderboardModalProps {
  isOpen: boolean;
  userProfile: UserProfile;
  coins: number;
  onClose: () => void;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  isOpen,
  userProfile,
  coins,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'coins' | 'wins'>('coins');
  const [data, setData] = useState<LeaderboardData | null>(() => getCachedLeaderboard());
  const [loading, setLoading] = useState<boolean>(!getCachedLeaderboard());
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  // Update current time every minute to keep the "next update" timer fresh
  useEffect(() => {
    if (!isOpen) return;
    const interval = setInterval(() => setNowMs(Date.now()), 30_000);
    return () => clearInterval(interval);
  }, [isOpen]);

  // Load leaderboard data when opened
  useEffect(() => {
    if (!isOpen) return;

    let cancelled = false;
    const load = async () => {
      // If we don't have fresh cached data, indicate loading
      if (!getCachedLeaderboard()) {
        setLoading(true);
      }
      try {
        const res = await fetchLeaderboardData(userProfile, coins);
        if (!cancelled) {
          setData(res);
          setLoading(false);
        }
      } catch (err) {
        console.warn('[LeaderboardModal] Error loading leaderboard:', err);
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [isOpen, userProfile, coins]);

  const localWins = useMemo(() => loadLocalWins(userProfile.id), [userProfile.id, isOpen]);

  // Calculate minutes remaining until the next hourly refresh
  const minutesUntilRefresh = useMemo(() => {
    if (!data?.nextUpdateAt) return 60;
    const diff = data.nextUpdateAt - nowMs;
    if (diff <= 0) return 0;
    return Math.max(1, Math.ceil(diff / 60_000));
  }, [data?.nextUpdateAt, nowMs]);

  // Format last updated time
  const updatedTimeStr = useMemo(() => {
    if (!data?.updatedAt) return '';
    try {
      return new Date(data.updatedAt).toLocaleTimeString('ru-RU', {
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  }, [data?.updatedAt]);

  if (!isOpen) return null;

  const currentList: LeaderboardEntry[] =
    activeTab === 'coins' ? data?.topCoins || [] : data?.topWins || [];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150">
      <div className="relative max-w-lg w-full max-h-[92vh] flex flex-col bg-slate-900 border-2 border-amber-400 clip-chamfer shadow-[8px_8px_0px_#020617] overflow-hidden text-slate-100">
        {/* Subtle arcade scanlines overlay */}
        <div className="pointer-events-none absolute inset-0 bg-scanlines opacity-40 z-0" />

        {/* Modal Header */}
        <div className="relative z-10 px-4 pt-4 pb-2 border-b border-slate-800 text-center shrink-0">
          <div className="flex items-center justify-between gap-2 mb-1">
            <h2
              className="font-display text-lg sm:text-xl font-black text-amber-300 tracking-wider uppercase flex items-center gap-1.5"
              style={{ textShadow: '2px 2px 0px #020617' }}
            >
              <span>👑</span>
              <span>ТАБЛИЦА ЛИДЕРОВ</span>
            </h2>

            {/* Hourly Sync Badge */}
            <div
              className="px-2 py-0.5 bg-amber-950/70 border border-amber-500/60 clip-chamfer-sm text-[10px] sm:text-xs font-bold text-amber-300 flex items-center gap-1"
              title="Данные обновляются раз в час для экономии лимитов сохранения"
            >
              <span>🕒</span>
              <span>1 раз в час</span>
            </div>
          </div>

          <p className="text-[11px] text-slate-400 leading-tight">
            {updatedTimeStr ? `Обновлено в ${updatedTimeStr} ` : 'Кэш лидеров '}
            {minutesUntilRefresh > 0
              ? `• след. через ~${minutesUntilRefresh} мин`
              : '• обновление скоро'}
          </p>

          {/* Navigation Tabs */}
          <div className="grid grid-cols-2 gap-2 mt-3">
            <button
              type="button"
              onClick={() => setActiveTab('coins')}
              className={`arcade-btn py-1.5 px-2 text-xs font-black clip-chamfer-sm border-2 transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeTab === 'coins'
                  ? 'bg-amber-500 border-amber-200 text-slate-950 shadow-[2px_2px_0px_#020617]'
                  : 'bg-slate-950/80 border-slate-700 text-slate-300 hover:border-amber-400/70 hover:text-amber-200'
              }`}
            >
              <span>💰</span>
              <span>ПО МОНЕТАМ</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('wins')}
              className={`arcade-btn py-1.5 px-2 text-xs font-black clip-chamfer-sm border-2 transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeTab === 'wins'
                  ? 'bg-cyan-400 border-cyan-200 text-slate-950 shadow-[2px_2px_0px_#020617]'
                  : 'bg-slate-950/80 border-slate-700 text-slate-300 hover:border-cyan-400/70 hover:text-cyan-200'
              }`}
            >
              <span>⚔️</span>
              <span>ПО ПОБЕДАМ</span>
            </button>
          </div>
        </div>

        {/* Leaderboard Rows List */}
        <div className="relative z-10 flex-1 overflow-y-auto p-3 sm:p-4 space-y-1.5">
          {loading && !data ? (
            <div className="py-12 text-center text-slate-400 text-sm font-bold flex flex-col items-center gap-2">
              <span className="text-2xl animate-spin">⏳</span>
              <span>Синхронизация рейтинга...</span>
            </div>
          ) : currentList.length === 0 ? (
            <div className="py-8 text-center text-slate-400 text-xs font-bold">
              Пока нет записей в таблице. Будь первым победителем!
            </div>
          ) : (
            currentList.map((entry, index) => {
              const isFirst = index === 0;
              const isSecond = index === 1;
              const isThird = index === 2;
              const isMe = entry.isCurrentUser || entry.userId === userProfile.id;

              // Visual styling depending on podium position
              let medalBorder = 'border-slate-800 bg-slate-950/70 text-slate-300';
              let badgeBg = 'bg-slate-800 text-slate-300 border-slate-700';
              let rankIcon: React.ReactNode = `#${entry.rank || index + 1}`;

              if (isFirst) {
                medalBorder = 'border-amber-400/90 bg-amber-950/30 text-amber-200';
                badgeBg = 'bg-amber-500 border-amber-300 text-slate-950 font-black';
                rankIcon = '🥇 1';
              } else if (isSecond) {
                medalBorder = 'border-slate-300/80 bg-slate-800/40 text-slate-200';
                badgeBg = 'bg-slate-300 border-white text-slate-950 font-black';
                rankIcon = '🥈 2';
              } else if (isThird) {
                medalBorder = 'border-amber-700/80 bg-amber-950/20 text-amber-300';
                badgeBg = 'bg-amber-700 border-amber-500 text-white font-black';
                rankIcon = '🥉 3';
              }

              if (isMe) {
                medalBorder = 'border-cyan-400 bg-cyan-950/40 text-cyan-100 ring-1 ring-cyan-400/60';
              }

              return (
                <div
                  key={`${entry.userId}_${index}`}
                  className={`flex items-center justify-between gap-2 p-2 sm:py-2 sm:px-3 border clip-chamfer-sm transition-all ${medalBorder}`}
                >
                  {/* Left: Rank & Name */}
                  <div className="flex items-center gap-2 min-w-0">
                    <div
                      className={`w-11 sm:w-12 h-6 flex items-center justify-center text-[11px] sm:text-xs font-display border clip-chamfer-sm shrink-0 ${badgeBg}`}
                    >
                      {rankIcon}
                    </div>

                    <div className="min-w-0 text-left">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-display text-xs sm:text-sm font-bold truncate max-w-[130px] sm:max-w-[190px]">
                          {entry.name}
                        </span>
                        {isMe && (
                          <span className="px-1.5 py-0.2 bg-cyan-500/20 border border-cyan-400 text-cyan-300 text-[9px] font-black clip-chamfer-sm shrink-0">
                            ВЫ
                          </span>
                        )}
                      </div>

                      {/* Sub-label */}
                      <span className="text-[10px] text-slate-400 block truncate">
                        {activeTab === 'coins'
                          ? `⚔️ ${entry.wins || 0} побед`
                          : `🪙 ${(entry.coins || 0).toLocaleString('ru-RU')} монет`}
                        {entry.unlockedCount && entry.unlockedCount > 0
                          ? ` • 🎮 ${entry.unlockedCount} бойцов`
                          : ''}
                      </span>
                    </div>
                  </div>

                  {/* Right: Key Value */}
                  <div className="text-right shrink-0">
                    {activeTab === 'coins' ? (
                      <div className="font-mono-num font-black text-amber-300 text-xs sm:text-sm flex items-center justify-end gap-1">
                        <span>{(entry.coins || 0).toLocaleString('ru-RU')}</span>
                        <span className="text-xs">🪙</span>
                      </div>
                    ) : (
                      <div className="font-mono-num font-black text-cyan-300 text-xs sm:text-sm flex items-center justify-end gap-1">
                        <span>{entry.wins || 0}</span>
                        <span className="text-xs">⚔️</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* User's Own Status Footer Banner */}
        <div className="relative z-10 px-4 py-2.5 bg-slate-950 border-t border-slate-800 text-left shrink-0">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                Твой текущий результат
              </div>
              <div className="flex items-center gap-3 text-xs mt-0.5">
                <span className="text-amber-300 font-mono-num font-bold flex items-center gap-1">
                  <span>🪙</span>
                  <span>{coins.toLocaleString('ru-RU')}</span>
                </span>
                <span className="text-cyan-300 font-mono-num font-bold flex items-center gap-1">
                  <span>⚔️</span>
                  <span>{localWins} побед</span>
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="arcade-btn px-4 py-1.5 bg-slate-800 hover:bg-slate-700 border-2 border-slate-600 text-slate-200 text-xs font-bold clip-chamfer-sm cursor-pointer shadow-[2px_2px_0px_#020617]"
            >
              Закрыть
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
