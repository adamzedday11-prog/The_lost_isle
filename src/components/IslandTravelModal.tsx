import { Crown, Gift, Lock, Ship, X } from 'lucide-react';
import { canAffordBoatForIsland, getLevelFromXp } from '../game/progress.ts';
import type { IslandConfig, PlayerProgress, ResourceId } from '../game/types.ts';
import { ISLANDS } from '../game/worldData.ts';
import { ResourceIcon } from './ResourceIcon.tsx';

interface IslandTravelModalProps {
  progress: PlayerProgress;
  onClose: () => void;
  onTravel: (islandIndex: number) => void;
  onUnlockBoat: (island: IslandConfig) => void;
}

export function IslandTravelModal({
  progress,
  onClose,
  onTravel,
  onUnlockBoat,
}: IslandTravelModalProps) {
  const playerLvl = getLevelFromXp(progress.xp).level;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[86vh] flex flex-col rounded-2xl bg-[#10202e]/96 border border-amber-200/30 shadow-2xl text-amber-50 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-sky-500/20 border border-sky-400/40 flex items-center justify-center text-sky-300">
              <Ship className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-[var(--font-display)] text-xl font-bold tracking-tight">
                Eilanden &amp; Boten (1–12)
              </h2>
              <p className="text-xs text-slate-300 tabular-nums">
                Jouw level: <strong className="text-amber-300">Lv.{playerLvl}</strong> · {progress.unlockedIslands.length}/12 ontgrendeld · Vaar direct naar elk vrij eiland!
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Sluiten"
            className="w-9 h-9 rounded-full flex items-center justify-center text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="game-scroll overflow-y-auto p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {ISLANDS.map((isl) => {
            const isUnlocked = progress.unlockedIslands.includes(isl.index);
            const isCurrent = progress.currentIsland === isl.index;
            const prevUnlocked = isl.index === 1 || progress.unlockedIslands.includes(isl.index - 1);
            const chestOpened = progress.openedChests.includes(isl.index);
            const afford = canAffordBoatForIsland(progress, isl);
            const recipeEntries = Object.entries(isl.boatCost).filter(([k]) => k !== 'coins') as Array<
              [ResourceId, number]
            >;

            return (
              <div
                key={isl.id}
                className={`rounded-xl p-3.5 border flex flex-col gap-2.5 transition-colors ${
                  isCurrent
                    ? 'bg-emerald-950/45 border-emerald-400/60'
                    : isUnlocked
                    ? 'bg-slate-900/65 border-sky-400/35 hover:border-sky-300/60'
                    : isl.isGrandChest
                    ? 'bg-amber-950/35 border-amber-400/45'
                    : 'bg-slate-900/45 border-slate-700/60'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-6 h-6 rounded-full font-mono text-xs font-extrabold flex items-center justify-center shrink-0 text-slate-950"
                        style={{ backgroundColor: isl.grassInner }}
                      >
                        {isl.index}
                      </span>
                      <span className="font-[var(--font-display)] font-bold text-sm truncate">
                        {isl.name}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 mt-0.5 truncate">
                      {isl.biome} · {isl.isGrandChest ? 'Grote Koningskist!' : isl.hasChest ? (chestOpened ? 'Kist geopend' : 'Heeft een kist') : 'Geen kist'}
                    </p>
                  </div>

                  <div className="shrink-0 flex items-center gap-1">
                    {isl.isGrandChest ? (
                      <Crown className="w-4 h-4 text-amber-300" />
                    ) : isl.hasChest ? (
                      <Gift className={`w-4 h-4 ${chestOpened ? 'text-slate-500' : 'text-amber-300'}`} />
                    ) : null}
                    {!isUnlocked && <Lock className="w-4 h-4 text-slate-400" />}
                  </div>
                </div>

                {/* Boat cost strip for locked islands */}
                {!isUnlocked && (
                  <div className="space-y-1.5 text-[11px]">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-300 font-semibold">{isl.boatName}</span>
                      <span className={afford.levelOk ? 'text-emerald-300' : 'text-rose-300'}>
                        Vereist Lv.{isl.requiredLevel}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 tabular-nums">
                      <span className={afford.coinsOk ? 'text-amber-300 font-mono font-bold' : 'text-rose-300 font-mono font-bold'}>
                        {isl.boatCost.coins.toLocaleString('nl-NL')} munten
                      </span>
                      {recipeEntries.map(([rid, qty]) => {
                        const hasEnough = (progress.inventory[rid] || 0) >= qty;
                        return (
                          <span
                            key={rid}
                            className={`inline-flex items-center gap-1 ${hasEnough ? 'text-slate-200' : 'text-rose-300'}`}
                          >
                            <ResourceIcon id={rid} className="w-5 h-5" />
                            <span className="font-mono">{qty}</span>
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="mt-auto pt-1 flex items-center justify-end gap-2">
                  {isCurrent ? (
                    <span className="text-xs font-bold text-emerald-300">Je bent hier</span>
                  ) : isUnlocked ? (
                    <button
                      onClick={() => onTravel(isl.index)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-bold cursor-pointer transition-colors"
                    >
                      <Ship className="w-3.5 h-3.5" />
                      <span>Vaar hierheen</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => onUnlockBoat(isl)}
                      disabled={!afford.ok || !prevUnlocked}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                        afford.ok && prevUnlocked
                          ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                          : 'bg-slate-800 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      <Ship className="w-3.5 h-3.5" />
                      <span>{!prevUnlocked ? `Eerst Eiland ${isl.index - 1}` : 'Koop boot & vaar'}</span>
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
