import { useEffect, useRef, useState } from 'react';
import { Check, Clock, Coins, Crown, Shirt, Sparkles, X } from 'lucide-react';
import { drawCharacter } from '../game/renderer.ts';
import {
  HAT_ITEMS,
  LIMITED_2026_PURPLE_EXPIRES_AT,
  LIMITED_2027_GOLD_EXPIRES_AT,
  PLAYER_SKINS,
  formatPrice,
  isSkinAvailable,
  type HatDef,
  type PlayerProgress,
  type SkinDef,
} from '../game/types.ts';

interface SkinsModalProps {
  progress: PlayerProgress;
  onClose: () => void;
  onBuySkin: (skin: SkinDef) => void;
  onEquipSkin: (skinId: string) => void;
  onBuyHat: (hat: HatDef) => void;
  onEquipHat: (hatId: string) => void;
}

/**
 * Adaptive countdown:
 * - Days > 0: days & hours (e.g. "10d 11u")
 * - 0 days, hours > 0: hours & minutes (e.g. "5u 42m")
 * - 0 days & 0 hours: minutes & seconds (e.g. "12m 34s")
 */
function formatLimitedCountdown(targetIso: string, nowMs: number): string {
  const diff = Math.max(0, new Date(targetIso).getTime() - nowMs);
  if (diff <= 0) return 'Verlopen!';
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  if (d > 0) return `${d}d ${h}u`;
  if (h > 0) return `${h}u ${m}m`;
  return `${m}m ${String(s).padStart(2, '0')}s`;
}

function PreviewCanvas({
  skinId,
  customColor,
  pickaxeTier,
  armorTier,
  equippedHat,
}: {
  skinId: string;
  customColor: string;
  pickaxeTier: number;
  armorTier: number;
  equippedHat: string;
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
      // Draw inside a spacious logical space and fit cleanly via CSS so tall hats (2026 & 2027) never clip
      const w = 96;
      const h = 104;
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      drawCharacter(ctx, {
        x: w / 2,
        y: h - 14,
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
        armorTier,
        hatCrown: equippedHat === 'golden_crown',
        equippedHat,
        skinId,
        isLocal: false,
        time: t,
      });

      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [skinId, customColor, pickaxeTier, armorTier, equippedHat]);

  return <canvas ref={ref} className="w-[70px] h-[76px] sm:w-[88px] sm:h-[94px] mx-auto block" />;
}

export function SkinsModal({
  progress,
  onClose,
  onBuySkin,
  onEquipSkin,
  onBuyHat,
  onEquipHat,
}: SkinsModalProps) {
  const [tab, setTab] = useState<'skins' | 'hats'>('skins');
  const [nowMs, setNowMs] = useState(Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const unlockedSkins = new Set(['classic', ...(progress.unlockedSkins || [])]);
  const equippedSkin = progress.equippedSkin || 'classic';
  const unlockedHats = new Set(['none', ...(progress.unlockedHats || [])]);
  const equippedHat = progress.equippedHat || (progress.upgrades.hasCrown ? 'golden_crown' : 'none');

  // Show LIMITED 2027 Gold & LIMITED 2026 Purple Skins at the very top while available (or if already owned)!
  const visibleSkins = PLAYER_SKINS.filter((s) => unlockedSkins.has(s.id) || isSkinAvailable(s, nowMs));
  const sortedSkins = [...visibleSkins].sort((a, b) => {
    if (a.limitedUntil && !b.limitedUntil) return -1;
    if (!a.limitedUntil && b.limitedUntil) return 1;
    if (a.limitedUntil && b.limitedUntil) return b.costCoins - a.costCoins;
    return a.costCoins - b.costCoins;
  });

  const anyLimitedActive =
    nowMs < new Date(LIMITED_2027_GOLD_EXPIRES_AT).getTime() ||
    nowMs < new Date(LIMITED_2026_PURPLE_EXPIRES_AT).getTime();

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-2 sm:p-5"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl max-h-[90vh] flex flex-col rounded-2xl bg-[#10202e] border border-purple-300/35 shadow-2xl text-amber-50 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 sm:px-5 sm:py-3.5 border-b border-white/10 bg-[#0d1b27]">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-purple-500/20 border border-purple-300/40 flex items-center justify-center text-purple-200 shrink-0">
              <Shirt className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-[var(--font-display)] text-sm sm:text-lg font-extrabold leading-tight truncate">
                Winkel 2 · Skins &amp; Hoeden
              </h2>
              <p className="text-[10px] sm:text-xs text-slate-300 truncate">
                {PLAYER_SKINS.length} outfits &amp; kronen met spelmunten
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="inline-flex items-center gap-1 px-2 py-1 sm:px-3 rounded-xl bg-slate-950/70 border border-amber-300/30 text-amber-200 font-mono text-xs sm:text-sm font-bold tabular-nums">
              <Coins className="w-3.5 h-3.5 text-amber-400" />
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

        {/* Limited countdown banner */}
        {anyLimitedActive && (
          <div className="px-3 py-1.5 sm:px-4 sm:py-2 bg-gradient-to-r from-purple-600/30 via-amber-500/25 to-purple-600/30 border-b border-amber-300/35 flex items-center justify-between gap-2 text-[10px] sm:text-xs">
            <span className="inline-flex items-center gap-1 font-extrabold text-yellow-200 truncate">
              <Sparkles className="w-3.5 h-3.5 text-yellow-300 shrink-0" />
              <span className="truncate">LIMITED 2027 Goud &amp; 2026 Paars!</span>
            </span>
            <span className="inline-flex items-center gap-1 font-mono font-bold text-amber-100 tabular-nums shrink-0">
              <Clock className="w-3 h-3 text-yellow-300" />
              {formatLimitedCountdown(LIMITED_2027_GOLD_EXPIRES_AT, nowMs)}
            </span>
          </div>
        )}

        <div className="px-3 py-2 sm:px-5 sm:py-2.5 flex gap-2 border-b border-white/10">
          <button
            onClick={() => setTab('skins')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer transition-colors ${
              tab === 'skins' ? 'bg-purple-400 text-slate-950' : 'bg-slate-900/70 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Shirt className="w-3.5 h-3.5" />
            <span>Skins ({sortedSkins.length})</span>
          </button>
          <button
            onClick={() => setTab('hats')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer transition-colors ${
              tab === 'hats' ? 'bg-amber-400 text-slate-950' : 'bg-slate-900/70 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Crown className="w-3.5 h-3.5" />
            <span>Hoeden ({HAT_ITEMS.length - 1})</span>
          </button>
        </div>

        {/* Always 3 side-by-side cards with compact height so 2+ rows fit on phone screens! */}
        <div className="p-2 sm:p-4 overflow-y-auto game-scroll grid grid-cols-3 gap-1.5 sm:gap-2.5 flex-1 content-start">
          {tab === 'skins' &&
            sortedSkins.map((skin) => {
              const isOwned = unlockedSkins.has(skin.id);
              const isEquipped = equippedSkin === skin.id;
              const canAfford = progress.coins >= skin.costCoins;
              const isLimited = Boolean(skin.limitedUntil);
              const isPurple2026 = skin.id === 'purple_2026';

              return (
                <div
                  key={skin.id}
                  className={`rounded-xl p-1.5 sm:p-2.5 border transition-colors flex flex-col ${
                    isPurple2026
                      ? 'bg-gradient-to-b from-purple-600/30 via-fuchsia-950/35 to-slate-950/90 border-fuchsia-300/80 shadow-[0_0_16px_rgba(192,132,252,0.28)]'
                      : isLimited
                      ? 'bg-gradient-to-b from-amber-500/25 via-yellow-900/25 to-slate-950/90 border-yellow-300/80 shadow-[0_0_16px_rgba(253,224,71,0.22)]'
                      : isEquipped
                      ? 'bg-emerald-500/12 border-emerald-400/60'
                      : isOwned
                      ? 'bg-slate-900/75 border-white/15'
                      : 'bg-slate-950/60 border-white/10'
                  }`}
                >
                  {/* Adaptive countdown timer placed DIRECTLY ABOVE the limited skin preview */}
                  {isLimited && skin.limitedUntil && (
                    <div
                      className={`mb-1 px-1 py-0.5 rounded-md border text-[8.5px] sm:text-[10px] font-mono font-extrabold tabular-nums flex items-center justify-center gap-0.5 leading-tight ${
                        isPurple2026
                          ? 'bg-purple-950/90 border-fuchsia-300/60 text-fuchsia-200'
                          : 'bg-amber-950/90 border-yellow-300/60 text-yellow-200'
                      }`}
                    >
                      <Clock className="w-2.5 h-2.5 shrink-0" />
                      <span className="truncate">{formatLimitedCountdown(skin.limitedUntil, nowMs)}</span>
                    </div>
                  )}

                  <div className="relative rounded-lg bg-[#0a2330]/85 border border-white/10 py-0.5 overflow-hidden">
                    <PreviewCanvas
                      skinId={skin.id}
                      customColor={progress.color}
                      pickaxeTier={progress.upgrades.pickaxeTier}
                      armorTier={progress.upgrades.armorTier ?? -1}
                      equippedHat={isLimited ? 'none' : equippedHat}
                    />
                  </div>

                  <div className="mt-1.5 flex-1 min-w-0">
                    <h3 className="font-bold text-[10.5px] sm:text-xs text-amber-50 leading-tight truncate">
                      {isPurple2026 ? '2026 Paarse Skin' : isLimited ? '2027 Gold Skin' : skin.name}
                    </h3>
                    <p className="text-[9px] sm:text-[10.5px] text-slate-400 mt-0.5 leading-tight line-clamp-1 sm:line-clamp-2">
                      {skin.description}
                    </p>
                  </div>

                  <div className="mt-1.5">
                    {isEquipped ? (
                      <div className="w-full py-1 rounded-lg bg-emerald-500/25 border border-emerald-400/50 text-emerald-200 text-[10px] sm:text-xs font-bold inline-flex items-center justify-center gap-0.5">
                        <Check className="w-3 h-3" />
                        <span>Aan</span>
                      </div>
                    ) : isOwned ? (
                      <button
                        onClick={() => onEquipSkin(skin.id)}
                        className="w-full py-1 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-[10px] sm:text-xs font-extrabold cursor-pointer"
                      >
                        Draag
                      </button>
                    ) : (
                      <button
                        onClick={() => onBuySkin(skin)}
                        disabled={!canAfford}
                        className="w-full py-1 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:bg-slate-800 disabled:text-slate-400 disabled:cursor-not-allowed text-slate-950 text-[9.5px] sm:text-[11px] font-extrabold font-mono tabular-nums cursor-pointer truncate px-1"
                      >
                        {formatPrice(skin.costCoins)}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

          {tab === 'hats' &&
            HAT_ITEMS.map((hat) => {
              const isOwned = unlockedHats.has(hat.id);
              const isEquipped = equippedHat === hat.id;
              const canAfford = progress.coins >= hat.costCoins;

              return (
                <div
                  key={hat.id}
                  className={`rounded-xl p-1.5 sm:p-2.5 border transition-colors flex flex-col ${
                    isEquipped
                      ? 'bg-emerald-500/12 border-emerald-400/60'
                      : hat.costCoins >= 25000
                      ? 'bg-amber-500/10 border-amber-300/45'
                      : 'bg-slate-950/60 border-white/10'
                  }`}
                >
                  <div className="rounded-lg bg-[#0a2330]/85 border border-white/10 py-0.5">
                    <PreviewCanvas
                      skinId={equippedSkin}
                      customColor={progress.color}
                      pickaxeTier={progress.upgrades.pickaxeTier}
                      armorTier={progress.upgrades.armorTier ?? -1}
                      equippedHat={hat.id}
                    />
                  </div>

                  <div className="mt-1.5 flex-1 min-w-0">
                    <h3 className="font-bold text-[10.5px] sm:text-xs text-amber-50 flex items-center gap-0.5 leading-tight truncate">
                      {hat.isGadget && <Crown className="w-2.5 h-2.5 text-amber-300 shrink-0" />}
                      <span className="truncate">{hat.name}</span>
                    </h3>
                    <p className="text-[9px] sm:text-[10.5px] text-slate-400 mt-0.5 leading-tight line-clamp-1 sm:line-clamp-2">
                      {hat.description}
                    </p>
                  </div>

                  <div className="mt-1.5">
                    {isEquipped ? (
                      <div className="w-full py-1 rounded-lg bg-emerald-500/25 border border-emerald-400/50 text-emerald-200 text-[10px] sm:text-xs font-bold inline-flex items-center justify-center gap-0.5">
                        <Check className="w-3 h-3" />
                        <span>Op</span>
                      </div>
                    ) : isOwned ? (
                      <button
                        onClick={() => onEquipHat(hat.id)}
                        className="w-full py-1 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-[10px] sm:text-xs font-extrabold cursor-pointer"
                      >
                        Opzetten
                      </button>
                    ) : (
                      <button
                        onClick={() => onBuyHat(hat)}
                        disabled={!canAfford}
                        className="w-full py-1 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:bg-slate-800 disabled:text-slate-400 disabled:cursor-not-allowed text-slate-950 text-[9.5px] sm:text-[11px] font-extrabold font-mono tabular-nums cursor-pointer truncate px-1"
                      >
                        {formatPrice(hat.costCoins)}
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
