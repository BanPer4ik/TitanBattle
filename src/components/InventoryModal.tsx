import React from 'react';
import { loadGenesisCores, loadX18Fragments } from '../utils/userProfile';

interface InventoryModalProps {
  userId: string;
  isOpen: boolean;
  onClose: () => void;
}

export const InventoryModal: React.FC<InventoryModalProps> = ({
  userId,
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  const fragmentsCount = loadX18Fragments(userId);
  const genesisCoresCount = loadGenesisCores(userId);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/95 flex items-center justify-center p-4 animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="relative max-w-md w-full bg-slate-900 border-2 border-red-500 clip-chamfer p-5 text-center shadow-[8px_8px_0px_#020617] text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="pointer-events-none absolute inset-0 bg-scanlines opacity-45" />
        <div className="relative z-10">
          <div className="flex justify-between items-center mb-4 border-b border-slate-700 pb-2.5">
            <h2 className="font-display text-lg font-black text-red-400 uppercase tracking-wide">
              📦 ИНВЕНТАРЬ
            </h2>
            <button
              onClick={onClose}
              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 font-display text-xs font-bold clip-chamfer-sm transition-colors"
            >
              ✕
            </button>
          </div>

          <div className="bg-slate-950/80 border border-red-500/40 clip-chamfer p-4 flex items-center gap-4 mb-3">
            <div className="w-14 h-14 bg-red-950/80 border-2 border-red-500/80 flex items-center justify-center clip-chamfer-sm text-2xl shadow-[0_0_15px_rgba(239,68,68,0.35)] shrink-0">
              💎
            </div>
            <div className="text-left min-w-0 flex-1">
              <div className="font-display text-xs font-bold text-red-300 uppercase tracking-wide">
                Осколки X18
              </div>
              <div className="font-mono-num text-2xl font-black text-amber-300">
                {fragmentsCount} <span className="text-xs font-display text-slate-400">шт.</span>
              </div>
              <div className="text-[11px] font-display text-slate-400 mt-0.5 leading-tight">
                Добываются с Zombie Upgrade Titan Speaker Man (10–20) и Zombie Upgrade Titan TV Man (30–50).
              </div>
            </div>
          </div>

          <div className="bg-slate-950/80 border border-emerald-500/40 clip-chamfer p-4 flex items-center gap-4 mb-5">
            <div className="w-14 h-14 bg-emerald-950/80 border-2 border-emerald-400/80 flex items-center justify-center clip-chamfer-sm text-2xl shadow-[0_0_15px_rgba(16,185,129,0.35)] shrink-0">
              🧬
            </div>
            <div className="text-left min-w-0 flex-1">
              <div className="font-display text-xs font-bold text-emerald-300 uppercase tracking-wide">
                Genesis Core
              </div>
              <div className="font-mono-num text-2xl font-black text-emerald-300">
                {genesisCoresCount} <span className="text-xs font-display text-slate-400">шт.</span>
              </div>
              <div className="text-[11px] font-display text-slate-400 mt-0.5 leading-tight">
                Редкое ядро для разблокировки Siren Titan. Шанс выпадения: 10% с Zombie UTVM и 3% с Zombie UTSM.
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-full py-2.5 bg-red-600 hover:bg-red-500 text-white font-display text-xs font-black uppercase tracking-wider clip-chamfer shadow-[4px_4px_0px_#020617] transition-all active:translate-y-0.5"
          >
            ЗАКРЫТЬ
          </button>
        </div>
      </div>
    </div>
  );
};
