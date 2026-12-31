import { Anchor, X } from 'lucide-react';
import type { IslandConfig } from '../game/types.ts';

interface CaptainDialogModalProps {
  island: IslandConfig;
  nextIsland: IslandConfig | null;
  onYes: () => void;
  onNo: () => void;
  onNevermind: () => void;
}

export function CaptainDialogModal({
  island,
  nextIsland,
  onYes,
  onNo,
  onNevermind,
}: CaptainDialogModalProps) {
  return (
    <div
      className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
      onClick={onNevermind}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-[#10202e]/96 border border-amber-200/35 shadow-2xl text-amber-50 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-amber-400/20 border border-amber-300/45 flex items-center justify-center text-amber-300">
              <Anchor className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-[var(--font-display)] text-lg font-bold tracking-tight">
                {island.captainName}
              </h2>
              <p className="text-xs text-slate-300">
                Haven van Eiland {island.index} · {island.name}
              </p>
            </div>
          </div>
          <button
            onClick={onNevermind}
            aria-label="Sluiten"
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-base font-medium text-amber-50 leading-relaxed">
            “Heb je een boot gekocht op dit eiland?”
          </p>
          {nextIsland && (
            <p className="text-xs text-slate-300">
              Kies <strong className="text-emerald-300">Ja</strong> om meteen te kiezen naar welk eiland je wilt varen (1 t/m 12), of <strong className="text-amber-300">Nee</strong> om een boot te kopen voor Eiland {nextIsland.index} ({nextIsland.name}).
            </p>
          )}

          <div className="grid grid-cols-3 gap-2.5 pt-1">
            <button
              onClick={onYes}
              className="py-2.5 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm transition-colors cursor-pointer"
            >
              Ja
            </button>
            <button
              onClick={onNo}
              className="py-2.5 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm transition-colors cursor-pointer"
            >
              Nee
            </button>
            <button
              onClick={onNevermind}
              className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-sm transition-colors cursor-pointer"
            >
              Laat maar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
