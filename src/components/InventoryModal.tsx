import { useEffect, useRef, useState } from 'react';
import { Backpack, Coins, Crown, Heart, Plus, Shield, Shirt, Trash2, X } from 'lucide-react';
import {
  MAX_EXTRA_BAG_SLOTS,
  getBagSlotCount,
  getNextBagSlotCost,
  getTotalSlotCount,
  normalizeSlotArrays,
} from '../game/progress.ts';
import { drawCharacter } from '../game/renderer.ts';
import {
  ALL_RESOURCE_ORDER,
  ARMOR_TIERS,
  AXE_TIERS,
  HAT_ITEMS,
  PICKAXE_TIERS,
  RESOURCE_META,
  SWORD_TIERS,
  formatPrice,
  getHatDef,
  type PlayerProgress,
  type ResourceId,
} from '../game/types.ts';
import { ResourceIcon } from './ResourceIcon.tsx';

interface InventoryModalProps {
  progress: PlayerProgress;
  playerHp: number;
  maxHp: number;
  onClose: () => void;
  onEatFood: (res: ResourceId) => void;
  onEquipHat: (hatId: string) => void;
  onEquipArmor: (tier: number) => void;
  onUpdateSlots: (hotbar: Array<ResourceId | null>, bag: Array<ResourceId | null>) => void;
  onDropSlot: (res: ResourceId) => void;
  onBuyExtraSlot: () => void;
  onOpenShop: () => void;
  onOpenSkins: () => void;
}

export function InventoryModal({
  progress,
  playerHp,
  maxHp,
  onClose,
  onEatFood,
  onEquipHat,
  onEquipArmor,
  onUpdateSlots,
  onDropSlot,
  onBuyExtraSlot,
  onOpenShop,
  onOpenSkins,
}: InventoryModalProps) {
  const previewRef = useRef<HTMLCanvasElement | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<{ area: 'hotbar' | 'bag'; index: number } | null>(null);

  const extraBagSlots = progress.extraBagSlots || 0;
  const bagCount = getBagSlotCount(extraBagSlots);
  const totalSlots = getTotalSlotCount(extraBagSlots);
  const nextSlotCost = getNextBagSlotCost(extraBagSlots);
  const canBuyMoreSlots = extraBagSlots < MAX_EXTRA_BAG_SLOTS;
  const canAffordSlot = canBuyMoreSlots && progress.coins >= nextSlotCost;

  const { hotbarSlots, bagSlots } = normalizeSlotArrays(
    progress.hotbarSlots,
    progress.bagSlots,
    progress.inventory,
    extraBagSlots
  );

  const equippedHat = progress.equippedHat || (progress.upgrades.hasCrown ? 'golden_crown' : 'none');
  const unlockedHats = HAT_ITEMS.filter((h) => h.id === 'none' || (progress.unlockedHats || []).includes(h.id));
  const ownedArmors = Array.isArray(progress.upgrades.ownedArmors)
    ? progress.upgrades.ownedArmors
    : (progress.upgrades.armorTier ?? -1) >= 0
    ? [progress.upgrades.armorTier!]
    : [];

  useEffect(() => {
    const canvas = previewRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let raf = 0;
    const start = performance.now();
    const render = (now: number) => {
      const t = (now - start) / 1000;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = 112;
      const h = 116;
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
        walkPhase: t * 2.5,
        walking: false,
        sailing: false,
        miningProgress: 0,
        color: progress.color,
        name: '',
        pickaxeTier: progress.upgrades.pickaxeTier,
        axeTier: progress.upgrades.axeTier,
        swordTier: progress.upgrades.swordTier,
        armorTier: progress.upgrades.armorTier ?? -1,
        hasShovel: Boolean(progress.upgrades.hasShovel),
        hatCrown: equippedHat === 'golden_crown',
        equippedHat,
        skinId: progress.equippedSkin || 'classic',
        isLocal: false,
        time: t,
      });
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [progress, equippedHat]);

  const handleSlotClick = (area: 'hotbar' | 'bag', index: number) => {
    if (!selectedSlot) {
      setSelectedSlot({ area, index });
      return;
    }
    if (selectedSlot.area === area && selectedSlot.index === index) {
      setSelectedSlot(null);
      return;
    }
    const nextHb = [...hotbarSlots];
    const nextBg = [...bagSlots];
    const srcArr = selectedSlot.area === 'hotbar' ? nextHb : nextBg;
    const dstArr = area === 'hotbar' ? nextHb : nextBg;
    const tmp = dstArr[index];
    dstArr[index] = srcArr[selectedSlot.index];
    srcArr[selectedSlot.index] = tmp;
    onUpdateSlots(nextHb, nextBg);
    setSelectedSlot(null);
  };

  const handlePlaceStoredItem = (res: ResourceId) => {
    if (hotbarSlots.includes(res) || bagSlots.includes(res)) return;
    const nextHb = [...hotbarSlots];
    const nextBg = [...bagSlots];
    const eh = nextHb.indexOf(null);
    if (eh !== -1) {
      nextHb[eh] = res;
      onUpdateSlots(nextHb, nextBg);
      return;
    }
    const eb = nextBg.indexOf(null);
    if (eb !== -1) {
      nextBg[eb] = res;
      onUpdateSlots(nextHb, nextBg);
    }
  };

  const pick = progress.upgrades.pickaxeTier >= 0 ? PICKAXE_TIERS[progress.upgrades.pickaxeTier] : null;
  const axe = progress.upgrades.axeTier >= 0 ? AXE_TIERS[progress.upgrades.axeTier] : null;
  const sword = progress.upgrades.swordTier >= 0 ? SWORD_TIERS[progress.upgrades.swordTier] : null;
  const armor = (progress.upgrades.armorTier ?? -1) >= 0 ? ARMOR_TIERS[progress.upgrades.armorTier!] : null;

  const carriedSet = new Set([...hotbarSlots, ...bagSlots].filter(Boolean) as ResourceId[]);
  const extraStored = ALL_RESOURCE_ORDER.filter((r) => (progress.inventory[r] || 0) > 0 && !carriedSet.has(r));

  const renderSlotBox = (area: 'hotbar' | 'bag', idx: number, res: ResourceId | null) => {
    const isSel = selectedSlot?.area === area && selectedSlot?.index === idx;
    const qty = res ? progress.inventory[res] || 0 : 0;
    const meta = res ? RESOURCE_META[res] : null;
    const edible = Boolean(meta?.healHp);
    return (
      <div
        key={`${area}-${idx}`}
        onClick={() => handleSlotClick(area, idx)}
        className={`relative rounded-xl border p-2 min-h-[82px] flex flex-col items-center justify-center gap-1 cursor-pointer transition-all select-none ${
          isSel
            ? 'bg-amber-400/20 border-amber-300 ring-2 ring-amber-300/60'
            : res
            ? 'bg-slate-900/80 border-slate-600/80 hover:border-amber-200/50'
            : 'bg-slate-950/55 border-dashed border-slate-700/70 hover:border-slate-500'
        }`}
      >
        <span className="absolute top-1 left-1.5 text-[9px] font-mono text-slate-500">
          {area === 'hotbar' ? `H${idx + 1}` : `I${idx + 1}`}
        </span>
        {res && meta ? (
          <>
            <ResourceIcon id={res} className="w-8 h-8" />
            <div className="text-[10px] font-bold text-amber-50 truncate max-w-full">{meta.label}</div>
            <div className="text-[10px] font-mono font-extrabold text-amber-300 tabular-nums">{qty}x</div>
            <div className="flex items-center gap-1 mt-0.5">
              {edible && qty > 0 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onEatFood(res);
                  }}
                  className="px-1.5 py-0.5 rounded bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-[9px] font-extrabold cursor-pointer"
                >
                  +{meta.healHp}HP
                </button>
              )}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDropSlot(res);
                }}
                title="Uit slot halen"
                className="p-0.5 rounded bg-slate-800 hover:bg-rose-500/70 text-slate-300 hover:text-white cursor-pointer"
              >
                <Trash2 className="w-2.5 h-2.5" />
              </button>
            </div>
          </>
        ) : (
          <span className="text-[10px] text-slate-600">Leeg</span>
        )}
      </div>
    );
  };

  const usedCount = carriedSet.size;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[88vh] flex flex-col rounded-2xl bg-[#10202e]/97 border border-amber-200/30 shadow-2xl text-amber-50 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-amber-400/20 border border-amber-300/40 flex items-center justify-center text-amber-300">
              <Backpack className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-[var(--font-display)] text-lg font-extrabold leading-tight">
                Inventory ({usedCount}/{totalSlots} vakjes)
              </h2>
              <p className="text-xs text-slate-300 flex items-center gap-2 tabular-nums">
                <span className="text-amber-300 font-mono font-bold">{formatPrice(progress.coins)}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1 text-rose-300 font-semibold">
                  <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-400" />
                  {playerHp}/{maxHp}
                </span>
                <span>·</span>
                <span>{progress.unlockedIslands.length}/100 eilanden</span>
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

        <div className="game-scroll overflow-y-auto p-4 sm:p-5 space-y-4 flex-1">
          {/* Minecraft-style Character & Gear Section (Hoeden + Pantser!) */}
          <div className="grid grid-cols-1 md:grid-cols-[150px_1fr] gap-3 rounded-2xl bg-slate-950/60 border border-white/10 p-3.5">
            <div className="rounded-xl bg-[#0a2330]/90 border border-amber-200/20 flex flex-col items-center justify-center p-2">
              <canvas ref={previewRef} className="w-[112px] h-[116px] block" />
              <div className="text-[11px] font-bold text-amber-200 mt-1 text-center truncate max-w-full">
                {getHatDef(equippedHat).name}
              </div>
              {armor && (
                <div className="text-[10px] text-sky-300 font-semibold">
                  -{Math.round(armor.damageReduction * 100)}% schade
                </div>
              )}
            </div>

            <div className="space-y-3">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300 mb-1.5 flex items-center gap-1.5">
                  <Crown className="w-3.5 h-3.5" />
                  Hoeden &amp; Gadgets aantrekken
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {unlockedHats.map((hat) => {
                    const active = equippedHat === hat.id;
                    return (
                      <button
                        key={hat.id}
                        onClick={() => onEquipHat(hat.id)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer transition-colors ${
                          active
                            ? 'bg-amber-400 text-slate-950 border-amber-300'
                            : 'bg-slate-900/80 text-slate-200 border-slate-700 hover:border-amber-300/60'
                        }`}
                      >
                        {hat.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-sky-300 mb-1.5 flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5" />
                  Pantser aantrekken
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    onClick={() => onEquipArmor(-1)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                      (progress.upgrades.armorTier ?? -1) < 0
                        ? 'bg-sky-400 text-slate-950 border-sky-300'
                        : 'bg-slate-900/80 text-slate-200 border-slate-700'
                    }`}
                  >
                    Geen
                  </button>
                  {ownedArmors.sort((a, b) => a - b).map((tier) => {
                    const def = ARMOR_TIERS[tier];
                    if (!def) return null;
                    const active = (progress.upgrades.armorTier ?? -1) === tier;
                    return (
                      <button
                        key={tier}
                        onClick={() => onEquipArmor(tier)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                          active
                            ? 'bg-sky-400 text-slate-950 border-sky-300'
                            : 'bg-slate-900/80 text-slate-200 border-slate-700 hover:border-sky-300/60'
                        }`}
                      >
                        {def.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="text-[11px] text-slate-300 flex flex-wrap gap-x-3 gap-y-1">
                <span>Pik: <strong className="text-amber-100">{pick?.name || 'Geen'}</strong></span>
                <span>Bijl: <strong className="text-amber-100">{axe?.name || 'Geen'}</strong></span>
                <span>Zwaard: <strong className="text-amber-100">{sword?.name || 'Geen'}</strong></span>
                <span>Schep: <strong className="text-purple-200">{progress.upgrades.hasShovel ? 'Dimensie-Schep' : 'Geen'}</strong></span>
              </div>
            </div>
          </div>

          {/* 4 Hotbar slots */}
          <section>
            <div className="flex items-center justify-between mb-1.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300">
                Hotbar (4 plekken)
              </h3>
              <span className="text-[10px] text-slate-400">
                {selectedSlot ? 'Klik een ander vakje om te wisselen!' : 'Klik twee vakjes om te verplaatsen'}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {hotbarSlots.map((res, i) => renderSlotBox('hotbar', i, res))}
            </div>
          </section>

          {/* Expandable Bag slots (starts at 6, buy more for 10.000 + 15% each) */}
          <section>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-sky-300">
                Inventory Rugzak ({bagCount} plekken · {totalSlots} totaal)
              </h3>
              {canBuyMoreSlots ? (
                <button
                  onClick={onBuyExtraSlot}
                  disabled={!canAffordSlot}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:bg-slate-800 disabled:text-slate-400 disabled:cursor-not-allowed text-slate-950 text-[11px] font-extrabold font-mono tabular-nums cursor-pointer transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+1 plek</span>
                  <Coins className="w-3 h-3" />
                  <span>{formatPrice(nextSlotCost)}</span>
                </button>
              ) : (
                <span className="text-[10px] font-bold text-emerald-300">Max. uitgebreid!</span>
              )}
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {bagSlots.map((res, i) => renderSlotBox('bag', i, res))}
              {canBuyMoreSlots && (
                <button
                  onClick={onBuyExtraSlot}
                  disabled={!canAffordSlot}
                  className="rounded-xl border border-dashed border-amber-300/50 bg-amber-400/8 hover:bg-amber-400/18 disabled:opacity-55 disabled:border-slate-700 disabled:bg-slate-950/40 disabled:cursor-not-allowed p-2 min-h-[82px] flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors"
                >
                  <Plus className="w-5 h-5 text-amber-300" />
                  <span className="text-[10px] font-extrabold text-amber-200">+1 Vakje</span>
                  <span className="text-[10px] font-mono font-bold text-amber-300 tabular-nums">
                    {formatPrice(nextSlotCost)}
                  </span>
                  <span className="text-[8.5px] text-slate-400">+15% daarna</span>
                </button>
              )}
            </div>
          </section>

          {/* Stored overflow items (so legacy/extra mined items are never lost!) */}
          {extraStored.length > 0 && (
            <section className="rounded-xl bg-slate-900/50 border border-slate-700/60 p-3">
              <div className="text-[11px] font-bold text-slate-300 mb-2">
                Opgeslagen in kist (klik om in een leeg vakje te zetten):
              </div>
              <div className="flex flex-wrap gap-1.5">
                {extraStored.map((res) => (
                  <button
                    key={res}
                    onClick={() => handlePlaceStoredItem(res)}
                    className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-slate-950/80 border border-white/10 hover:border-amber-300/60 text-xs cursor-pointer"
                  >
                    <ResourceIcon id={res} className="w-4 h-4" />
                    <span>{RESOURCE_META[res].label}</span>
                    <span className="font-mono text-amber-300">{progress.inventory[res]}x</span>
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>

        <div className="px-5 py-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
          <button
            onClick={() => {
              onClose();
              onOpenSkins();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-purple-500/25 hover:bg-purple-500/40 border border-purple-300/40 text-purple-100 text-xs font-bold cursor-pointer"
          >
            <Shirt className="w-3.5 h-3.5" />
            <span>Winkel 2 · Skins &amp; Hoeden</span>
          </button>
          <button
            onClick={() => {
              onClose();
              onOpenShop();
            }}
            className="px-4 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold cursor-pointer"
          >
            Winkel 1 · Gereedschap
          </button>
        </div>
      </div>
    </div>
  );
}
