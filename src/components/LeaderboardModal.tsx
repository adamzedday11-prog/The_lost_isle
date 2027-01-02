import { useState } from 'react';
import { Coins, Compass, Crown, Trophy, X, Zap } from 'lucide-react';
import { formatPrice, type LeaderboardEntry } from '../game/types.ts';

interface LeaderboardModalProps {
  entries: LeaderboardEntry[];
  loading: boolean;
  localId?: string;
  localName: string;
  onClose: () => void;
  onRefresh: () => void;
}

type BoardTab = 'coins' | 'level' | 'island';

export function LeaderboardModal({
  entries,
  loading,
  localId,
  localName,
  onClose,
  onRefresh,
}: LeaderboardModalProps) {
  const [tab, setTab] = useState<BoardTab>('coins');

  const sorted = [...entries].sort((a, b) => {
    if (tab === 'coins') return b.coins - a.coins;
    if (tab === 'level') return b.level - a.level || b.coins - a.coins;
    return b.maxIsland - a.maxIsland || b.level - a.level;
  });

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[86vh] flex flex-col rounded-2xl bg-[#10202e]/96 border border-amber-300/35 shadow-2xl text-amber-50 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-amber-400/20 border border-amber-300/45 flex items-center justify-center text-amber-300">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-[var(--font-display)] text-lg font-extrabold leading-tight">
                Live Ranglijst
              </h2>
              <p className="text-xs text-slate-300">
                Meeste geld, hoogste level &amp; verste eiland
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onRefresh}
              className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-bold cursor-pointer"
            >
              Ververs
            </button>
            <button
              onClick={onClose}
              aria-label="Sluiten"
              className="w-8 h-8 rounded-full flex items-center justify-center text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="px-4 py-3 flex gap-1.5 border-b border-white/10">
          {(
            [
              ['coins', 'Meeste geld', Coins],
              ['level', 'Hoogste level', Zap],
              ['island', 'Verste eiland', Compass],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                tab === id
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-slate-900/70 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        <div className="game-scroll overflow-y-auto p-4 space-y-2 flex-1">
          {loading && sorted.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400">Ranglijst laden...</div>
          ) : sorted.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400">Nog geen spelers in de ranglijst.</div>
          ) : (
            sorted.slice(0, 50).map((entry, idx) => {
              const isMe = localId ? entry.id === localId : entry.name === localName;
              const rankColor =
                idx === 0
                  ? 'bg-yellow-400 text-slate-950'
                  : idx === 1
                  ? 'bg-slate-300 text-slate-950'
                  : idx === 2
                  ? 'bg-amber-600 text-white'
                  : 'bg-slate-800 text-slate-300';
              return (
                <div
                  key={entry.id}
                  className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border ${
                    isMe
                      ? 'bg-sky-500/15 border-sky-400/50'
                      : entry.isOwner
                      ? 'bg-amber-500/12 border-amber-300/45'
                      : 'bg-slate-900/60 border-white/10'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className={`w-7 h-7 rounded-full text-xs font-extrabold font-mono flex items-center justify-center shrink-0 ${rankColor}`}>
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-sm font-bold text-amber-50 truncate">
                        {entry.isOwner && <Crown className="w-3.5 h-3.5 text-amber-300 fill-amber-400 shrink-0" />}
                        <span className="truncate">{entry.name}</span>
                        {entry.online ? (
                          <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" title="Online" />
                        ) : (
                          <span className="w-2 h-2 rounded-full bg-slate-500/70 shrink-0" title="Offline (blijft op ranglijst)" />
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400 tabular-nums">
                        Lv.{entry.level} · Eiland {entry.maxIsland}/100
                      </div>
                    </div>
                  </div>
                  <div className="text-right font-mono text-sm font-extrabold tabular-nums shrink-0 text-amber-300">
                    {tab === 'coins'
                      ? formatPrice(entry.coins)
                      : tab === 'level'
                      ? `Lv.${entry.level}`
                      : `Eiland ${entry.maxIsland}`}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
