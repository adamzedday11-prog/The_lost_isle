import { Check, Compass, Crown, Gift, X } from 'lucide-react';
import { getAllQuestStatuses } from '../game/progress.ts';
import type { PlayerProgress } from '../game/types.ts';

interface QuestModalProps {
  progress: PlayerProgress;
  onClose: () => void;
  onClaim: (questId: string) => void;
  onOpenTravel: () => void;
}

export function QuestModal({ progress, onClose, onClaim, onOpenTravel }: QuestModalProps) {
  const statuses = getAllQuestStatuses(progress);
  const completedCount = statuses.filter((s) => s.claimed).length;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[84vh] flex flex-col rounded-2xl bg-[#10202e]/95 border border-amber-200/25 shadow-2xl text-amber-50 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-amber-100/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-amber-400/20 border border-amber-300/40 flex items-center justify-center text-amber-300">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-[var(--font-display)] text-xl font-bold tracking-tight text-amber-50">
                Missies
              </h2>
              <p className="text-xs text-slate-300/90 tabular-nums">
                {completedCount} van {statuses.length} voltooid · {progress.unlockedIslands.length}/100 eilanden
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Sluiten"
            className="w-9 h-9 rounded-full flex items-center justify-center text-slate-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="game-scroll overflow-y-auto px-5 py-4 space-y-3">
          {statuses.map((s) => {
            const canClaim = s.complete && !s.claimed;
            return (
              <div
                key={s.quest.id}
                className={`rounded-xl p-4 border transition-colors ${
                  s.claimed
                    ? 'bg-emerald-950/35 border-emerald-400/25 opacity-80'
                    : canClaim
                    ? 'bg-amber-500/12 border-amber-300/55'
                    : 'bg-slate-900/55 border-slate-700/60'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-[var(--font-display)] font-bold text-base text-amber-50">
                        {s.quest.order}. {s.quest.title}
                      </span>
                      {s.claimed && (
                        <span className="text-xs font-medium text-emerald-300 flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" /> Klaar
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
                      {s.quest.description}
                    </p>
                  </div>

                  <div className="text-right shrink-0 text-xs tabular-nums">
                    <div className="font-semibold text-amber-300">+{s.quest.rewardCoins} munten</div>
                    <div className="text-slate-400">+{s.quest.rewardXp} XP</div>
                    {s.quest.rewardBadge && (
                      <div className="text-emerald-300 font-medium flex items-center justify-end gap-1 mt-0.5">
                        {s.quest.rewardBadge === 'Gouden Kroon' ? (
                          <Crown className="w-3 h-3" />
                        ) : (
                          <Gift className="w-3 h-3" />
                        )}
                        <span>{s.quest.rewardBadge}</span>
                      </div>
                    )}
                  </div>
                </div>

                {!s.claimed && (
                  <div className="mt-3 space-y-2">
                    {s.items.map((item) => {
                      const ratio = Math.min(100, Math.round((item.current / item.target) * 100));
                      return (
                        <div key={item.label}>
                          <div className="flex justify-between text-xs mb-1">
                            <span className={item.done ? 'text-emerald-300 font-medium' : 'text-slate-300'}>
                              {item.label}
                            </span>
                            <span className="font-mono tabular-nums text-slate-300">
                              {Math.min(item.current, item.target)}/{item.target}
                            </span>
                          </div>
                          <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${
                                item.done ? 'bg-emerald-400' : 'bg-amber-400'
                              }`}
                              style={{ width: `${ratio}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="mt-3 pt-2 flex justify-end gap-2">
                  {s.quest.id === 'visit_island_2' && !progress.unlockedIslands.includes(2) && (
                    <button
                      onClick={onOpenTravel}
                      className="px-3.5 py-2 rounded-lg text-xs font-bold bg-sky-500 hover:bg-sky-400 text-slate-950 cursor-pointer"
                    >
                      Bekijk boten
                    </button>
                  )}
                  {canClaim && (
                    <button
                      onClick={() => onClaim(s.quest.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Beloning ophalen</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
