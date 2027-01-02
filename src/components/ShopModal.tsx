import { useState } from 'react';
import {
  Axe,
  Backpack,
  Coins,
  Crown,
  Footprints,
  Gift,
  Lock,
  Pickaxe,
  Shield,
  Ship,
  Shovel,
  Store,
  Sun,
  Sword,
  X,
} from 'lucide-react';
import {
  canAffordArmor,
  canAffordAxe,
  canAffordBoatForIsland,
  canAffordPickaxe,
  canAffordShovel,
  canAffordSword,
  getLevelFromXp,
  isToolOwned,
} from '../game/progress.ts';
import {
  ALL_RESOURCE_ORDER,
  ARMOR_TIERS,
  AXE_TIERS,
  FOOD_SHOP_ITEMS,
  PICKAXE_TIERS,
  RESOURCE_META,
  SHOVEL_COST,
  SWORD_TIERS,
  formatPrice,
  type ArmorTierDef,
  type IslandConfig,
  type PickaxeTierDef,
  type PlayerProgress,
  type ResourceId,
} from '../game/types.ts';
import { ISLANDS } from '../game/worldData.ts';
import { ResourceIcon } from './ResourceIcon.tsx';

interface ShopModalProps {
  progress: PlayerProgress;
  merchantName: string;
  onClose: () => void;
  onSellOne: (res: ResourceId, amount?: number) => void;
  onSellAll: () => void;
  onBuyPickaxe: (tier: number) => void;
  onEquipPickaxe: (tier: number) => void;
  onBuyAxe: (tier: number) => void;
  onEquipAxe: (tier: number) => void;
  onBuySword: (tier: number) => void;
  onEquipSword: (tier: number) => void;
  onBuyArmor: (tier: number) => void;
  onEquipArmor: (tier: number) => void;
  onBuyShovel: () => void;
  onBuyUpgrade: (kind: 'boots' | 'backpack' | 'lantern') => void;
  onBuyResource: (res: ResourceId, amount: number, cost: number) => void;
  onBuyBoat: (island: IslandConfig) => void;
  onTravel: (islandIndex: number) => void;
}

type ShopTab = 'tools' | 'armor' | 'boats' | 'food' | 'sell' | 'upgrades' | 'materials';

const BOAT_RANGES: Array<[string, number, number]> = [
  ['2–20', 2, 20],
  ['21–40', 21, 40],
  ['41–60', 41, 60],
  ['61–80', 61, 80],
  ['81–100', 81, 100],
];

export function ShopModal({
  progress,
  merchantName,
  onClose,
  onSellOne,
  onSellAll,
  onBuyPickaxe,
  onEquipPickaxe,
  onBuyAxe,
  onEquipAxe,
  onBuySword,
  onEquipSword,
  onBuyArmor,
  onEquipArmor,
  onBuyShovel,
  onBuyUpgrade,
  onBuyResource,
  onBuyBoat,
  onTravel,
}: ShopModalProps) {
  const [tab, setTab] = useState<ShopTab>(progress.upgrades.pickaxeTier < 0 ? 'tools' : 'boats');
  const [boatRangeIdx, setBoatRangeIdx] = useState(
    Math.min(4, Math.floor(Math.max(0, progress.currentIsland - 1) / 20))
  );
  const sellBonus = 1 + progress.upgrades.backpackLevel * 0.15;
  const playerLvl = getLevelFromXp(progress.xp).level;

  const totalSellValue = ALL_RESOURCE_ORDER.reduce((sum, r) => {
    const qty = progress.inventory[r] || 0;
    const price = Math.round(RESOURCE_META[r].sellPrice * sellBonus);
    return sum + qty * price;
  }, 0);

  const bootsCost = [90, 220, 480, 900][progress.upgrades.bootsLevel];
  const backpackCost = [100, 260, 560, 1050][progress.upgrades.backpackLevel];
  const lanternCost = [85, 200, 420, 820][progress.upgrades.lanternLevel];
  const [, rMin, rMax] = BOAT_RANGES[boatRangeIdx];

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[88vh] flex flex-col rounded-2xl bg-[#10202e]/96 border border-amber-200/25 shadow-2xl text-amber-50 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-3.5 py-2.5 sm:px-5 sm:py-3.5 border-b border-amber-100/10">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-emerald-500/20 border border-emerald-400/35 flex items-center justify-center text-emerald-300 shrink-0">
              <Store className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-[var(--font-display)] text-sm sm:text-xl font-bold tracking-tight truncate">
                Winkel 1 · Tools ({merchantName})
              </h2>
              <p className="text-[10.5px] sm:text-xs text-amber-300 font-mono tabular-nums truncate">
                {formatPrice(progress.coins)} · Lv.{playerLvl} · +{progress.upgrades.backpackLevel * 15}% bonus
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Sluiten"
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>

        <div className="px-3 py-2 sm:px-5 sm:py-2.5 flex items-center gap-1 border-b border-amber-100/10 overflow-x-auto">
          {(
            [
              ['tools', 'Gereedschap'],
              ['armor', 'Pantser & Schep'],
              ['boats', 'Boten (1–100)'],
              ['food', 'Dieren & Eten'],
              ['sell', 'Verkopen'],
              ['upgrades', 'Upgrades'],
              ['materials', 'Materialen'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                tab === key
                  ? key === 'boats'
                    ? 'bg-sky-400 text-slate-950'
                    : key === 'armor'
                    ? 'bg-purple-400 text-slate-950'
                    : key === 'food'
                    ? 'bg-emerald-400 text-slate-950'
                    : 'bg-amber-400 text-slate-950'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="game-scroll overflow-y-auto px-2.5 py-2.5 sm:px-5 sm:py-4 space-y-2.5 flex-1">
          {tab === 'tools' && (
            <ToolsComparisonTable
              progress={progress}
              onBuyPickaxe={onBuyPickaxe}
              onEquipPickaxe={onEquipPickaxe}
              onBuyAxe={onBuyAxe}
              onEquipAxe={onEquipAxe}
              onBuySword={onBuySword}
              onEquipSword={onEquipSword}
            />
          )}

          {tab === 'armor' && (
            <div className="space-y-3">
              {/* Special Island 100 Dimension Shovel */}
              <div className="rounded-xl border border-purple-300/45 bg-purple-950/35 p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-purple-500/25 border border-purple-300/40 flex items-center justify-center text-purple-200">
                    <Shovel className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="text-sm font-extrabold text-purple-100">
                      Dimensie-Schep (voor Eiland 100 Portaal!)
                    </div>
                    <p className="text-xs text-slate-300">
                      Graaf op Eiland 100 het geheime portaal open naar de Kristal-Dimensie.
                    </p>
                    {!progress.upgrades.hasShovel && (
                      <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] tabular-nums">
                        <span className={progress.coins >= SHOVEL_COST.coins ? 'text-amber-300 font-bold' : 'text-rose-300 font-bold'}>
                          {formatPrice(SHOVEL_COST.coins)}
                        </span>
                        {(Object.entries(SHOVEL_COST.recipe) as Array<[ResourceId, number]>).map(([rid, qty]) => (
                          <span
                            key={rid}
                            className={`inline-flex items-center gap-0.5 ${(progress.inventory[rid] || 0) >= qty ? 'text-slate-200' : 'text-rose-300'}`}
                          >
                            <ResourceIcon id={rid} className="w-4 h-4" />
                            <span>{qty}</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                {progress.upgrades.hasShovel ? (
                  <span className="text-xs font-extrabold text-emerald-300 px-3">In bezit</span>
                ) : (
                  <button
                    onClick={onBuyShovel}
                    disabled={!canAffordShovel(progress)}
                    className="px-4 py-2 rounded-xl bg-purple-400 hover:bg-purple-300 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 text-xs font-extrabold cursor-pointer"
                  >
                    Koop Schep
                  </button>
                )}
              </div>

              <div className="text-xs font-bold uppercase tracking-wider text-sky-300 pt-1">
                Pantser (beschermt tegen grotmonsters &amp; de Draak!)
              </div>
              <div className="grid grid-cols-3 gap-1.5 sm:gap-2.5">
                {ARMOR_TIERS.map((def: ArmorTierDef) => {
                  const owned = isToolOwned(progress.upgrades, 'armor', def.tier);
                  const active = (progress.upgrades.armorTier ?? -1) === def.tier;
                  const afford = canAffordArmor(progress, def.tier);
                  const entries = Object.entries(def.recipe) as Array<[ResourceId, number]>;
                  return (
                    <div
                      key={def.tier}
                      className={`rounded-xl border p-2 sm:p-3 flex flex-col gap-1.5 ${
                        active
                          ? 'bg-emerald-950/40 border-emerald-400/60'
                          : owned
                          ? 'bg-slate-900/75 border-sky-400/35'
                          : 'bg-slate-900/50 border-slate-700/60'
                      }`}
                    >
                      <div className="flex flex-col items-center text-center gap-1">
                        <div
                          className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center border border-white/20"
                          style={{ backgroundColor: def.color }}
                        >
                          <Shield className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
                        </div>
                        <div className="text-[10px] sm:text-xs font-extrabold text-amber-50 leading-tight truncate w-full">
                          {def.name}
                        </div>
                        <div className="text-[9px] sm:text-[10px] text-sky-300 tabular-nums">
                          -{Math.round(def.damageReduction * 100)}% · +{def.bonusHp}HP
                        </div>
                      </div>

                      {!owned && (
                        <div className="flex flex-wrap items-center justify-center gap-1 text-[9.5px] sm:text-[11px] tabular-nums">
                          <span className={`font-mono font-bold ${progress.coins >= def.costCoins ? 'text-amber-300' : 'text-rose-300'}`}>
                            {formatPrice(def.costCoins)}
                          </span>
                          {entries.map(([rid, qty]) => (
                            <span
                              key={rid}
                              className={`inline-flex items-center gap-0.5 ${(progress.inventory[rid] || 0) >= qty ? 'text-slate-200' : 'text-rose-300'}`}
                            >
                              <ResourceIcon id={rid} className="w-3 h-3 sm:w-4 sm:h-4" />
                              <span>{qty}</span>
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="mt-auto">
                        {active ? (
                          <div className="text-center text-[10px] sm:text-xs font-bold text-emerald-300 py-1">Aan</div>
                        ) : owned ? (
                          <button
                            onClick={() => onEquipArmor(def.tier)}
                            className="w-full py-1 sm:py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-[10px] sm:text-xs font-bold cursor-pointer"
                          >
                            Draag
                          </button>
                        ) : (
                          <button
                            onClick={() => onBuyArmor(def.tier)}
                            disabled={!afford}
                            className="w-full py-1 sm:py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 text-[10px] sm:text-xs font-bold cursor-pointer"
                          >
                            Koop
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'boats' && (
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-1.5 pb-1">
                {BOAT_RANGES.map(([lbl], idx) => (
                  <button
                    key={lbl}
                    onClick={() => setBoatRangeIdx(idx)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                      boatRangeIdx === idx ? 'bg-sky-400 text-slate-950' : 'bg-slate-900/70 text-slate-300'
                    }`}
                  >
                    Eiland {lbl}
                  </button>
                ))}
              </div>
              {ISLANDS.filter((isl) => isl.index >= rMin && isl.index <= rMax).map((isl) => {
                const unlocked = progress.unlockedIslands.includes(isl.index);
                const isCurrent = progress.currentIsland === isl.index;
                const prevUnlocked = isl.index === 1 || progress.unlockedIslands.includes(isl.index - 1);
                const afford = canAffordBoatForIsland(progress, isl);
                const costEntries = Object.entries(isl.boatCost).filter(([k]) => k !== 'coins') as Array<
                  [ResourceId, number]
                >;
                return (
                  <div
                    key={isl.index}
                    className={`rounded-xl border px-4 py-3 flex flex-wrap items-center justify-between gap-3 ${
                      isCurrent
                        ? 'bg-emerald-950/35 border-emerald-400/50'
                        : unlocked
                        ? 'bg-slate-900/65 border-sky-400/35'
                        : 'bg-slate-900/45 border-slate-700/60'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center border border-white/15 shrink-0"
                        style={{ backgroundColor: `${isl.boatHullColor}44`, color: isl.boatSailColor }}
                      >
                        <Ship className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-amber-50 flex items-center gap-2 flex-wrap">
                          <span>{isl.boatName}</span>
                          <span className="text-xs font-medium text-sky-300">
                            → Eiland {isl.index}: {isl.name}
                          </span>
                          {isl.isGrandChest ? (
                            <Crown className="w-3.5 h-3.5 text-yellow-300" />
                          ) : isl.hasChest ? (
                            <Gift className="w-3.5 h-3.5 text-amber-300" />
                          ) : null}
                        </div>
                        {unlocked ? (
                          <div className="text-xs text-emerald-300 mt-0.5">
                            Boot in bezit · vrij om te varen
                          </div>
                        ) : (
                          <div className="flex flex-wrap items-center gap-2.5 mt-1 text-xs tabular-nums">
                            <span className={afford.levelOk ? 'text-emerald-300 font-semibold' : 'text-rose-300 font-semibold'}>
                              Lv.{isl.requiredLevel}
                            </span>
                            <span className={`font-mono font-bold ${afford.coinsOk ? 'text-amber-300' : 'text-rose-300'}`}>
                              {formatPrice(isl.boatCost.coins)}
                            </span>
                            {costEntries.map(([rid, qty]) => {
                              const has = (progress.inventory[rid] || 0) >= qty;
                              return (
                                <span
                                  key={rid}
                                  className={`inline-flex items-center gap-1 ${has ? 'text-slate-200' : 'text-rose-300'}`}
                                >
                                  <ResourceIcon id={rid} className="w-4 h-4" />
                                  <span className="font-mono">{qty}</span>
                                </span>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>

                    {isCurrent ? (
                      <span className="text-xs font-bold text-emerald-300 px-3">Je bent hier</span>
                    ) : unlocked ? (
                      <button
                        onClick={() => onTravel(isl.index)}
                        className="px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-bold cursor-pointer whitespace-nowrap"
                      >
                        Vaar hierheen
                      </button>
                    ) : (
                      <button
                        onClick={() => onBuyBoat(isl)}
                        disabled={!afford.ok || !prevUnlocked}
                        className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap ${
                          afford.ok && prevUnlocked
                            ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                            : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        {(!afford.levelOk || !prevUnlocked) && <Lock className="w-3.5 h-3.5" />}
                        <span>{!prevUnlocked ? `Eerst Eiland ${isl.index - 1}` : 'Koop boot & vaar'}</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'food' && (
            <div className="space-y-2">
              <p className="text-[11px] sm:text-xs text-slate-300">
                Koop voer om dieren te <strong className="text-emerald-300">tammen</strong> (<strong className="text-amber-300">F</strong>) of Koevlees voor de Draak (200 nodig!).
              </p>
              <div className="grid grid-cols-3 gap-1.5 sm:gap-2.5">
                {FOOD_SHOP_ITEMS.map((item) => {
                  const canAfford = progress.coins >= item.cost;
                  return (
                    <div
                      key={item.res}
                      className="flex flex-col items-center text-center justify-between gap-1.5 rounded-xl bg-slate-900/55 border border-slate-700/60 p-2 sm:p-3"
                    >
                      <ResourceIcon id={item.res} className="w-8 h-8 sm:w-10 sm:h-10" />
                      <div className="min-w-0 w-full">
                        <div className="text-[10.5px] sm:text-xs font-bold text-amber-50 truncate">{item.label}</div>
                        <div className="text-[9px] sm:text-[10.5px] text-slate-400 line-clamp-1">{item.desc}</div>
                        <div className="text-[9px] text-slate-400 tabular-nums mt-0.5">
                          Bezit: {progress.inventory[item.res] || 0}x
                        </div>
                      </div>
                      <button
                        onClick={() => onBuyResource(item.res, item.amount, item.cost)}
                        disabled={!canAfford}
                        className={`w-full py-1 sm:py-1.5 rounded-lg text-[10px] sm:text-xs font-bold font-mono tabular-nums cursor-pointer ${
                          canAfford
                            ? 'bg-emerald-400 hover:bg-emerald-300 text-slate-950'
                            : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        {formatPrice(item.cost)}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'sell' && (
            <>
              <div className="flex items-center justify-between pb-2 border-b border-white/10 mb-2">
                <span className="text-xs text-slate-300">
                  Verkoop je gedolven spullen &amp; vlees voor munten
                </span>
                <button
                  onClick={onSellAll}
                  disabled={totalSellValue === 0}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer ${
                    totalSellValue > 0
                      ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                      : 'bg-slate-800 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <Coins className="w-3.5 h-3.5" />
                  <span>Alles verkopen ({totalSellValue.toLocaleString('nl-NL')})</span>
                </button>
              </div>

              {ALL_RESOURCE_ORDER.map((resId) => {
                const meta = RESOURCE_META[resId];
                const qty = progress.inventory[resId] || 0;
                const unitPrice = Math.round(meta.sellPrice * sellBonus);
                return (
                  <div
                    key={resId}
                    className="flex items-center justify-between gap-3 rounded-xl bg-slate-900/55 border border-slate-700/60 px-4 py-2.5"
                  >
                    <div className="flex items-center gap-3">
                      <ResourceIcon id={resId} className="w-10 h-10" />
                      <div>
                        <div className="text-sm font-semibold text-amber-50">{meta.label}</div>
                        <div className="text-xs text-slate-400 tabular-nums">
                          {unitPrice} munten per stuk
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-sm font-semibold tabular-nums text-amber-200 min-w-[2.5rem] text-right">
                        {qty}x
                      </span>
                      <button
                        onClick={() => onSellOne(resId, 1)}
                        disabled={qty <= 0}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                          qty > 0
                            ? 'bg-slate-700 hover:bg-slate-600 text-white'
                            : 'bg-slate-800/70 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        1
                      </button>
                      <button
                        onClick={() => onSellOne(resId, qty)}
                        disabled={qty <= 0}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                          qty > 0
                            ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                            : 'bg-slate-800/70 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        +{(qty * unitPrice).toLocaleString('nl-NL')}
                      </button>
                    </div>
                  </div>
                );
              })}
            </>
          )}

          {tab === 'upgrades' && (
            <div className="space-y-2.5">
              <UpgradeRow
                icon={<Footprints className="w-5 h-5" />}
                title="Snelle Laarzen"
                subtitle="Loop sneller over alle 100 eilanden en door grotten."
                levelText={`Niveau ${progress.upgrades.bootsLevel}/4`}
                cost={progress.upgrades.bootsLevel < 4 ? bootsCost : null}
                coins={progress.coins}
                onBuy={() => onBuyUpgrade('boots')}
              />
              <UpgradeRow
                icon={<Backpack className="w-5 h-5" />}
                title="Handelaars-Rugzak"
                subtitle="+15% hogere verkoopprijs in elke winkel per niveau."
                levelText={`Niveau ${progress.upgrades.backpackLevel}/4`}
                cost={progress.upgrades.backpackLevel < 4 ? backpackCost : null}
                coins={progress.coins}
                onBuy={() => onBuyUpgrade('backpack')}
              />
              <UpgradeRow
                icon={<Sun className="w-5 h-5" />}
                title="Heldere Grotlantaarn"
                subtitle="Grotere warme lichtkring diep in elke grot."
                levelText={`Niveau ${progress.upgrades.lanternLevel}/4`}
                cost={progress.upgrades.lanternLevel < 4 ? lanternCost : null}
                coins={progress.coins}
                onBuy={() => onBuyUpgrade('lantern')}
              />
            </div>
          )}

          {tab === 'materials' && (
            <div className="grid grid-cols-3 gap-1.5 sm:gap-2.5">
              {(
                [
                  { res: 'wood', amount: 10, cost: 60, label: '10 Hout' },
                  { res: 'stone', amount: 10, cost: 85, label: '10 Steen' },
                  { res: 'iron', amount: 5, cost: 135, label: '5 IJzer' },
                ] as const
              ).map((item) => {
                const canAfford = progress.coins >= item.cost;
                return (
                  <div
                    key={item.res}
                    className="flex flex-col items-center text-center justify-between gap-1.5 rounded-xl bg-slate-900/55 border border-slate-700/60 p-2 sm:p-3"
                  >
                    <ResourceIcon id={item.res} className="w-8 h-8 sm:w-10 sm:h-10" />
                    <div>
                      <div className="text-[10.5px] sm:text-xs font-bold text-amber-50">{item.label}</div>
                      <div className="text-[9px] sm:text-[10.5px] text-slate-400 tabular-nums">
                        Bezit: {progress.inventory[item.res]}x
                      </div>
                    </div>
                    <button
                      onClick={() => onBuyResource(item.res, item.amount, item.cost)}
                      disabled={!canAfford}
                      className={`w-full py-1 sm:py-1.5 rounded-lg text-[10px] sm:text-xs font-bold font-mono tabular-nums cursor-pointer ${
                        canAfford
                          ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                          : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      {formatPrice(item.cost)}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const TIER_LABELS = ['Hout', 'Steen', 'IJzer', 'Goud', 'Diamant', 'Emerald', 'Amethist'];

function ToolsComparisonTable({
  progress,
  onBuyPickaxe,
  onEquipPickaxe,
  onBuyAxe,
  onEquipAxe,
  onBuySword,
  onEquipSword,
}: {
  progress: PlayerProgress;
  onBuyPickaxe: (tier: number) => void;
  onEquipPickaxe: (tier: number) => void;
  onBuyAxe: (tier: number) => void;
  onEquipAxe: (tier: number) => void;
  onBuySword: (tier: number) => void;
  onEquipSword: (tier: number) => void;
}) {
  return (
    <div className="space-y-2.5">
      <p className="text-[10.5px] sm:text-xs text-slate-300">
        Elk gereedschap koop je <strong className="text-emerald-300">apart</strong> — 3 naast elkaar (Pikhouweel, Bijl, Zwaard)!
      </p>

      {/* Sticky 3-column header */}
      <div className="grid grid-cols-3 gap-1.5 text-[10px] sm:text-xs font-extrabold uppercase tracking-wider text-amber-200 px-0.5">
        <span className="inline-flex items-center justify-center gap-1 py-1 rounded-lg bg-slate-900/90 border border-white/10">
          <Pickaxe className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-sky-300" />
          <span>Pikhouweel</span>
        </span>
        <span className="inline-flex items-center justify-center gap-1 py-1 rounded-lg bg-slate-900/90 border border-white/10">
          <Axe className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-300" />
          <span>Bijl</span>
        </span>
        <span className="inline-flex items-center justify-center gap-1 py-1 rounded-lg bg-slate-900/90 border border-white/10">
          <Sword className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-rose-300" />
          <span>Zwaard</span>
        </span>
      </div>

      {/* Compact 3-across rows so 2+ tiers are visible at once on phone screens */}
      <div className="space-y-2">
        {TIER_LABELS.map((tierLabel, tier) => {
          const pick = PICKAXE_TIERS[tier];
          const axe = AXE_TIERS[tier];
          const sword = SWORD_TIERS[tier];
          return (
            <div key={tier} className="space-y-1">
              <div className="flex items-center gap-1.5 px-1">
                <span
                  className="w-2.5 h-2.5 rounded-full border border-white/30 shrink-0"
                  style={{ backgroundColor: pick.headColor }}
                />
                <span className="text-[10.5px] sm:text-xs font-extrabold text-amber-100">{tierLabel}</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                <ToolTableCell
                  def={pick}
                  unit="erts"
                  owned={isToolOwned(progress.upgrades, 'pickaxe', tier)}
                  active={progress.upgrades.pickaxeTier === tier}
                  progress={progress}
                  affordable={canAffordPickaxe(progress, tier)}
                  onBuy={() => onBuyPickaxe(tier)}
                  onEquip={() => onEquipPickaxe(tier)}
                />
                <ToolTableCell
                  def={axe}
                  unit="hout"
                  owned={isToolOwned(progress.upgrades, 'axe', tier)}
                  active={progress.upgrades.axeTier === tier}
                  progress={progress}
                  affordable={canAffordAxe(progress, tier)}
                  onBuy={() => onBuyAxe(tier)}
                  onEquip={() => onEquipAxe(tier)}
                />
                <ToolTableCell
                  def={sword}
                  unit="dmg"
                  owned={isToolOwned(progress.upgrades, 'sword', tier)}
                  active={progress.upgrades.swordTier === tier}
                  progress={progress}
                  affordable={canAffordSword(progress, tier)}
                  onBuy={() => onBuySword(tier)}
                  onEquip={() => onEquipSword(tier)}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ToolTableCell({
  def,
  unit,
  owned,
  active,
  progress,
  affordable,
  onBuy,
  onEquip,
}: {
  def: PickaxeTierDef;
  unit: string;
  owned: boolean;
  active: boolean;
  progress: PlayerProgress;
  affordable: boolean;
  onBuy: () => void;
  onEquip: () => void;
}) {
  const entries = Object.entries(def.recipe) as Array<[ResourceId, number]>;
  const coinsOk = progress.coins >= def.costCoins;

  return (
    <div
      className={`rounded-xl p-1.5 sm:p-2.5 border flex flex-col justify-between gap-1 ${
        active
          ? 'bg-emerald-950/45 border-emerald-400/55'
          : owned
          ? 'bg-sky-950/30 border-sky-400/35'
          : 'bg-slate-950/55 border-white/10'
      }`}
    >
      <div className="min-w-0">
        <div className="text-[10px] sm:text-xs font-bold text-amber-50 leading-tight truncate">{def.name.split(' ')[0]}</div>
        <div className="text-[9px] sm:text-[10.5px] font-mono text-slate-300 tabular-nums">
          {def.damage} {unit} · {(1 / def.swingCooldown).toFixed(1)}/s
        </div>
      </div>

      {!owned && (
        <div className="flex flex-wrap items-center gap-1 text-[9px] sm:text-[10.5px] tabular-nums">
          <span className={`font-mono font-bold ${coinsOk ? 'text-amber-300' : 'text-rose-300'}`}>
            {formatPrice(def.costCoins)}
          </span>
          {entries.map(([rid, qty]) => {
            const has = (progress.inventory[rid] || 0) >= qty;
            return (
              <span
                key={rid}
                className={`inline-flex items-center gap-0.5 ${has ? 'text-slate-200' : 'text-rose-300'}`}
              >
                <ResourceIcon id={rid} className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                <span className="font-mono">{qty}</span>
              </span>
            );
          })}
        </div>
      )}

      {active ? (
        <div className="text-center text-[10px] sm:text-[11px] font-bold text-emerald-300 py-0.5">Actief</div>
      ) : owned ? (
        <button
          onClick={onEquip}
          className="w-full py-1 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-[10px] sm:text-[11px] font-bold cursor-pointer"
        >
          Draag
        </button>
      ) : (
        <button
          onClick={onBuy}
          disabled={!affordable}
          className={`w-full py-1 rounded-lg text-[10px] sm:text-[11px] font-bold cursor-pointer transition-colors ${
            affordable
              ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
              : 'bg-slate-800/90 text-slate-500 cursor-not-allowed'
          }`}
        >
          Koop
        </button>
      )}
    </div>
  );
}

function UpgradeRow({
  icon,
  title,
  subtitle,
  levelText,
  cost,
  coins,
  onBuy,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  levelText: string;
  cost: number | null;
  coins: number;
  onBuy: () => void;
}) {
  const canAfford = cost !== null && coins >= cost;
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl bg-slate-900/55 border border-slate-700/60 px-4 py-3">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-10 h-10 rounded-xl bg-amber-400/15 border border-amber-300/25 flex items-center justify-center text-amber-300 shrink-0">
          {icon}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-amber-50 truncate">{title}</span>
            <span className="text-[11px] text-slate-400 shrink-0 tabular-nums">{levelText}</span>
          </div>
          <p className="text-xs text-slate-300 truncate">{subtitle}</p>
        </div>
      </div>
      {cost === null ? (
        <span className="text-xs font-semibold text-emerald-300 px-3 shrink-0">Max</span>
      ) : (
        <button
          onClick={onBuy}
          disabled={!canAfford}
          className={`px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap tabular-nums shrink-0 cursor-pointer ${
            canAfford
              ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
              : 'bg-slate-800 text-slate-500 cursor-not-allowed'
          }`}
        >
          {cost} munten
        </button>
      )}
    </div>
  );
}
