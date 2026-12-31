import { Axe, Backpack, Heart, Pickaxe, Ship, Sword, X } from 'lucide-react';
import {
  AXE_TIERS,
  FOOD_ORDER,
  PICKAXE_TIERS,
  RESOURCE_META,
  RESOURCE_ORDER,
  SWORD_TIERS,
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
  onOpenShop: () => void;
}

export function InventoryModal({
  progress,
  playerHp,
  maxHp,
  onClose,
  onEatFood,
  onOpenShop,
}: InventoryModalProps) {
  const sellBonus = 1 + progress.upgrades.backpackLevel * 0.15;
  const pick = progress.upgrades.pickaxeTier >= 0 ? PICKAXE_TIERS[progress.upgrades.pickaxeTier] : null;
  const axe = progress.upgrades.axeTier >= 0 ? AXE_TIERS[progress.upgrades.axeTier] : null;
  const sword = progress.upgrades.swordTier >= 0 ? SWORD_TIERS[progress.upgrades.swordTier] : null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[86vh] flex flex-col rounded-2xl bg-[#10202e]/96 border border-amber-200/25 shadow-2xl text-amber-50 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-amber-100/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-amber-400/20 border border-amber-300/40 flex items-center justify-center text-amber-300">
              <Backpack className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-[var(--font-display)] text-xl font-bold tracking-tight">
                Hele Inventory
              </h2>
              <p className="text-xs text-slate-300 flex items-center gap-2 tabular-nums">
                <span className="text-amber-300 font-mono font-bold">{progress.coins} munten</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1 text-rose-300 font-semibold">
                  <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-400" />
                  {playerHp}/{maxHp} HP
                </span>
                <span>·</span>
                <span>{progress.unlockedIslands.length}/12 eilanden</span>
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

        <div className="game-scroll overflow-y-auto px-5 py-4 space-y-5 flex-1">
          {/* Equipment strip */}
          <section>
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300/90 mb-2">
              Uitrusting &amp; Boten
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <EquipCard
                icon={<Pickaxe className="w-4 h-4" />}
                label="Pikhouweel"
                value={pick ? pick.name : 'Geen'}
                color={pick?.headColor}
              />
              <EquipCard
                icon={<Axe className="w-4 h-4" />}
                label="Bijl"
                value={axe ? axe.name : 'Geen'}
                color={axe?.headColor}
              />
              <EquipCard
                icon={<Sword className="w-4 h-4" />}
                label="Zwaard"
                value={sword ? sword.name : 'Geen'}
                color={sword?.headColor}
              />
              <EquipCard
                icon={<Ship className="w-4 h-4" />}
                label="Boten"
                value={`${progress.unlockedIslands.length}/12 eilanden`}
                color="#7dd3fc"
              />
            </div>
          </section>

          {/* Ores & Materials */}
          <section>
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300/90 mb-2">
              Grondstoffen &amp; Edelstenen
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {RESOURCE_ORDER.map((id) => {
                const meta = RESOURCE_META[id];
                const qty = progress.inventory[id] || 0;
                const price = Math.round(meta.sellPrice * sellBonus);
                return (
                  <div
                    key={id}
                    className={`rounded-xl border px-3 py-2.5 flex items-center gap-2.5 ${
                      qty > 0
                        ? 'bg-slate-900/70 border-amber-200/20'
                        : 'bg-slate-900/35 border-slate-800/80 opacity-55'
                    }`}
                  >
                    <ResourceIcon id={id} className="w-10 h-10" />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-amber-50 truncate">{meta.label}</div>
                      <div className="text-sm font-mono font-extrabold text-amber-300 tabular-nums">
                        {qty}x
                      </div>
                      <div className="text-[10px] text-slate-400 tabular-nums">{price} m/stuk</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Food, Seeds & Meats */}
          <section>
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-300 mb-2">
              Dierenvoer, Zaden &amp; Vlees
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {FOOD_ORDER.map((id) => {
                const meta = RESOURCE_META[id];
                const qty = progress.inventory[id] || 0;
                const edible = Boolean(meta.healHp);
                return (
                  <div
                    key={id}
                    className={`rounded-xl border p-2.5 flex flex-col justify-between gap-2 ${
                      qty > 0
                        ? 'bg-slate-900/70 border-emerald-400/30'
                        : 'bg-slate-900/35 border-slate-800/80 opacity-55'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <ResourceIcon id={id} className="w-10 h-10" />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-amber-50 truncate">{meta.label}</div>
                        <div className="text-sm font-mono font-extrabold text-emerald-300 tabular-nums">
                          {qty}x
                        </div>
                      </div>
                    </div>
                    {edible && qty > 0 && (
                      <button
                        onClick={() => onEatFood(id)}
                        className="w-full py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-[11px] font-bold cursor-pointer transition-colors"
                      >
                        Eten (+{meta.healHp} HP)
                      </button>
                    )}
                    {!edible && (
                      <div className="text-[10px] text-slate-400 truncate">
                        {id === 'wheat' ? 'Tam koe/schaap (F)' : 'Tam kip (F)'}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        <div className="px-5 py-3 border-t border-amber-100/10 flex items-center justify-between gap-3">
          <span className="text-xs text-slate-400">
            Tip: druk op <strong className="text-amber-200">F</strong> bij een dier om het te tammen!
          </span>
          <button
            onClick={() => {
              onClose();
              onOpenShop();
            }}
            className="px-4 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold cursor-pointer"
          >
            Naar Winkel
          </button>
        </div>
      </div>
    </div>
  );
}

function EquipCard({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  color?: string;
}) {
  return (
    <div className="rounded-xl bg-slate-900/65 border border-slate-700/60 px-3 py-2 flex items-center gap-2 min-w-0">
      <div
        className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center shrink-0"
        style={{ color: color || '#94a3b8' }}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <div className="text-[10px] text-slate-400">{label}</div>
        <div className="text-xs font-bold text-amber-50 truncate">{value}</div>
      </div>
    </div>
  );
}
