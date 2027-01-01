import { useEffect, useRef } from 'react';
import { Check, Coins, Shirt, X } from 'lucide-react';
import { drawCharacter } from '../game/renderer.ts';
import { PLAYER_SKINS, type PlayerProgress, type SkinDef } from '../game/types.ts';

interface SkinsModalProps {
  progress: PlayerProgress;
  onClose: () => void;
  onBuySkin: (skin: SkinDef) => void;
  onEquipSkin: (skinId: string) => void;
}

function SkinPreviewCanvas({
  skin,
  customColor,
  pickaxeTier,
  hatCrown,
}: {
  skin: SkinDef;
  customColor: string;
  pickaxeTier: number;
  hatCrown: boolean;
}) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    const start = performance.now();
    const render = (now: number) => {
      const t = (now - start) / 1000;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = 96;
      const h = 92;
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      drawCharacter(ctx, {
        x: w / 2,
        y: h - 18,
        vx: 0,
        vy: 0,
        dir: 'down',
        walkPhase: t * 3.2,
        walking: true,
        sailing: false,
        miningProgress: 0,
        color: customColor,
        name: '',
        pickaxeTier,
        hatCrown,
        skinId: skin.id,
        isLocal: false,
        time: t,
      });

      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [skin.id, customColor, pickaxeTier, hatCrown]);

  return <canvas ref={ref} className="w-[96px] h-[92px] mx-auto block" />;
}

export function SkinsModal({ progress, onClose, onBuySkin, onEquipSkin }: SkinsModalProps) {
  const unlocked = new Set(['classic', ...(progress.unlockedSkins || [])]);
  const equipped = progress.equippedSkin || 'classic';

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl max-h-[88vh] flex flex-col rounded-2xl bg-[#10202e] border border-amber-200/30 shadow-2xl text-amber-50 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-white/10 bg-[#0d1b27]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-400/15 border border-amber-300/35 flex items-center justify-center text-amber-300">
              <Shirt className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-[var(--font-display)] text-lg font-extrabold leading-tight">
                Skins &amp; Outfits
              </h2>
              <p className="text-xs text-slate-300">
                Koop nieuwe outfits met spelmunten — geen echt geld nodig!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-950/70 border border-amber-300/30 text-amber-200 font-mono text-sm font-bold tabular-nums">
              <Coins className="w-4 h-4 text-amber-400" />
              <span>{progress.coins.toLocaleString('nl-NL')}</span>
            </div>
            <button
              onClick={onClose}
              aria-label="Sluiten"
              className="w-8 h-8 rounded-full flex items-center justify-center text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto game-scroll grid grid-cols-1 sm:grid-cols-2 gap-3">
          {PLAYER_SKINS.map((skin) => {
            const isOwned = unlocked.has(skin.id);
            const isEquipped = equipped === skin.id;
            const canAfford = progress.coins >= skin.costCoins;

            return (
              <div
                key={skin.id}
                className={`rounded-2xl p-3.5 border transition-colors flex flex-col ${
                  isEquipped
                    ? 'bg-emerald-500/12 border-emerald-400/60'
                    : isOwned
                    ? 'bg-slate-900/75 border-white/15'
                    : 'bg-slate-950/60 border-white/10'
                }`}
              >
                <div className="rounded-xl bg-[#0a2330]/80 border border-white/8 py-1">
                  <SkinPreviewCanvas
                    skin={skin}
                    customColor={progress.color}
                    pickaxeTier={progress.upgrades.pickaxeTier}
                    hatCrown={progress.upgrades.hasCrown}
                  />
                </div>

                <div className="mt-2.5 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-sm text-amber-50">{skin.name}</h3>
                    {skin.costCoins > 0 && !isOwned && (
                      <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-amber-300 tabular-nums">
                        <Coins className="w-3.5 h-3.5" />
                        {skin.costCoins}
                      </span>
                    )}
                    {isOwned && (
                      <span className="text-[11px] font-semibold text-emerald-300">
                        {isEquipped ? 'Actief' : 'In bezit'}
                      </span>
                    )}
                  </div>
                  <p className="text-[11.5px] text-slate-300 mt-1 leading-snug">{skin.description}</p>
                </div>

                <div className="mt-3">
                  {isEquipped ? (
                    <div className="w-full py-2 rounded-xl bg-emerald-500/25 border border-emerald-400/50 text-emerald-200 text-xs font-bold inline-flex items-center justify-center gap-1.5">
                      <Check className="w-3.5 h-3.5" />
                      <span>Aangetrokken</span>
                    </div>
                  ) : isOwned ? (
                    <button
                      onClick={() => onEquipSkin(skin.id)}
                      className="w-full py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-extrabold cursor-pointer transition-colors"
                    >
                      Aantrekken
                    </button>
                  ) : (
                    <button
                      onClick={() => onBuySkin(skin)}
                      disabled={!canAfford}
                      className="w-full py-2 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-slate-800 disabled:text-slate-400 disabled:cursor-not-allowed text-slate-950 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Coins className="w-3.5 h-3.5" />
                      <span>{canAfford ? `Koop voor ${skin.costCoins}` : `Nog ${skin.costCoins - progress.coins} nodig`}</span>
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
