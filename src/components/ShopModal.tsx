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
  Ship,
  Store,
  Sun,
  Sword,
  X,
} from 'lucide-react';
import {
  canAffordAxe,
  canAffordBoatForIsland,
  canAffordPickaxe,
  canAffordSword,
  getLevelFromXp,
} from '../game/progress.ts';
import {
  ALL_RESOURCE_ORDER,
  AXE_TIERS,
  FOOD_SHOP_ITEMS,
  PICKAXE_TIERS,
  RESOURCE_META,
  SWORD_TIERS,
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
  onBuyAxe: (tier: number) => void;
  onBuySword: (tier: number) => void;
  onBuyUpgrade: (kind: 'boots' | 'backpack' | 'lantern') => void;
  onBuyResource: (res: ResourceId, amount: number, cost: number) => void;
  onBuyBoat: (island: IslandConfig) => void;
  onTravel: (islandIndex: number) => void;
}

type ShopTab = 'tools' | 'boats' | 'food' | 'sell' | 'upgrades' | 'materials';

export function ShopModal({
  progress,
  merchantName,
  onClose,
  onSellOne,
  onSellAll,
  onBuyPickaxe,
  onBuyAxe,
  onBuySword,
  onBuyUpgrade,
  onBuyResource,
  onBuyBoat,
  onTravel,
}: ShopModalProps) {
  const [tab, setTab] = useState<ShopTab>(
    progress.upgrades.pickaxeTier < 0 ? 'tools' : 'boats'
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

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[86vh] flex flex-col rounded-2xl bg-[#10202e]/96 border border-amber-200/25 shadow-2xl text-amber-50 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-amber-100/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-500/20 border border-emerald-400/35 flex items-center justify-center text-emerald-300">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-[var(--font-display)] text-xl font-bold tracking-tight">
                Winkel van {merchantName}
              </h2>
              <p className="text-xs text-amber-300 font-mono tabular-nums">
                {progress.coins.toLocaleString('nl-NL')} munten · Lv.{playerLvl} · verkoopbonus +{progress.upgrades.backpackLevel * 15}%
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

        <div className="px-5 pt-3 flex items-center gap-1 border-b border-amber-100/10 pb-3 overflow-x-auto">
          {(
            [
              ['tools', 'Gereedschap'],
              ['boats', 'Boten'],
              ['food', 'Dieren & Eten'],
              ['sell', 'Verkopen'],
              ['upgrades', 'Upgrades'],
              ['materials', 'Materialen'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                tab === key
                  ? key === 'boats'
                    ? 'bg-sky-400 text-slate-950'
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

        <div className="game-scroll overflow-y-auto px-5 py-4 space-y-2.5 flex-1">
          {tab === 'tools' && (
            <ToolsComparisonTable
              progress={progress}
              onBuyPickaxe={onBuyPickaxe}
              onBuyAxe={onBuyAxe}
              onBuySword={onBuySword}
            />
          )}

          {tab === 'boats' && (
            <div className="space-y-2.5">
              <p className="text-xs text-slate-300 pb-1">
                Koop hier een nieuwe boot om naar een ander eiland te varen! Je kunt altijd terugvaren naar elk vrijgespeeld eiland.
              </p>
              {ISLANDS.filter((isl) => isl.index >= 2).map((isl) => {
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
                        className="w-11 h-11 rounded-xl flex items-center justify-center border border-white/15 shrink-0"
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
                              {isl.boatCost.coins.toLocaleString('nl-NL')} munten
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
            <div className="space-y-2.5">
              <p className="text-xs text-slate-300 pb-1">
                Koop voer en zaden om dieren op het eiland te <strong className="text-emerald-300">tammen</strong> (druk op <strong className="text-amber-300">F</strong> naast een dier!), of koop appels om te eten. Verslagen dieren droppen vlees dat je kunt opeten (+HP) of verkopen!
              </p>
              {FOOD_SHOP_ITEMS.map((item) => {
                const canAfford = progress.coins >= item.cost;
                return (
                  <div
                    key={item.res}
                    className="flex items-center justify-between gap-3 rounded-xl bg-slate-900/55 border border-slate-700/60 px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <ResourceIcon id={item.res} className="w-11 h-11" />
                      <div>
                        <div className="text-sm font-semibold text-amber-50">{item.label}</div>
                        <div className="text-xs text-slate-300">{item.desc}</div>
                        <div className="text-[11px] text-slate-400 tabular-nums mt-0.5">
                          Je hebt nu {progress.inventory[item.res] || 0}x
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => onBuyResource(item.res, item.amount, item.cost)}
                      disabled={!canAfford}
                      className={`px-4 py-2 rounded-lg text-xs font-bold tabular-nums whitespace-nowrap cursor-pointer ${
                        canAfford
                          ? 'bg-emerald-400 hover:bg-emerald-300 text-slate-950'
                          : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      {item.cost} munten
                    </button>
                  </div>
                );
              })}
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
                  <span>Alles verkopen ({totalSellValue})</span>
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
                        +{qty * unitPrice}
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
                subtitle="Loop sneller over alle 12 eilanden en door grotten."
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
            <div className="space-y-2.5">
              <p className="text-xs text-slate-300 pb-1">
                Snel extra hout, steen of ijzer kopen voor je gereedschap of boot?
              </p>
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
                    className="flex items-center justify-between gap-3 rounded-xl bg-slate-900/55 border border-slate-700/60 px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <ResourceIcon id={item.res} className="w-11 h-11" />
                      <div>
                        <div className="text-sm font-semibold text-amber-50">{item.label}</div>
                        <div className="text-xs text-slate-400 tabular-nums">
                          Je hebt nu {progress.inventory[item.res]}x
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => onBuyResource(item.res, item.amount, item.cost)}
                      disabled={!canAfford}
                      className={`px-4 py-2 rounded-lg text-xs font-bold tabular-nums cursor-pointer ${
                        canAfford
                          ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                          : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      {item.cost} munten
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
  onBuyAxe,
  onBuySword,
}: {
  progress: PlayerProgress;
  onBuyPickaxe: (tier: number) => void;
  onBuyAxe: (tier: number) => void;
  onBuySword: (tier: number) => void;
}) {
  return (
    <div className="space-y-3">
      <p className="text-xs text-slate-300">
        Alle <strong className="text-amber-300">Pikhouwelen</strong>, <strong className="text-amber-300">Bijlen</strong> en <strong className="text-amber-300">Zwaarden</strong> in één overzicht. Hoe hoger het materiaal, hoe <strong className="text-sky-300">sneller</strong> je slaat! <strong className="text-purple-300">Paars Amethist</strong> breek je alleen met een <strong className="text-emerald-300">Emerald Pikhouweel</strong> of beter.
      </p>
      <div className="overflow-x-auto rounded-xl border border-amber-100/15 bg-slate-950/50">
        <table className="w-full min-w-[660px] border-collapse text-left">
          <thead>
            <tr className="border-b border-amber-100/15 bg-slate-900/90 text-xs font-bold uppercase tracking-wider text-amber-200">
              <th className="py-3 px-3.5 w-[108px]">Materiaal</th>
              <th className="py-3 px-3 border-l border-white/10">
                <span className="inline-flex items-center gap-1.5">
                  <Pickaxe className="w-4 h-4 text-sky-300" />
                  Pikhouweel
                </span>
              </th>
              <th className="py-3 px-3 border-l border-white/10">
                <span className="inline-flex items-center gap-1.5">
                  <Axe className="w-4 h-4 text-emerald-300" />
                  Bijl
                </span>
              </th>
              <th className="py-3 px-3 border-l border-white/10">
                <span className="inline-flex items-center gap-1.5">
                  <Sword className="w-4 h-4 text-rose-300" />
                  Zwaard
                </span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {TIER_LABELS.map((tierLabel, tier) => {
              const pick = PICKAXE_TIERS[tier];
              const axe = AXE_TIERS[tier];
              const sword = SWORD_TIERS[tier];
              return (
                <tr key={tier} className="hover:bg-white/[0.03] transition-colors">
                  <td className="py-3 px-3.5 align-middle">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-white/30 shrink-0"
                        style={{ backgroundColor: pick.headColor }}
                      />
                      <span className="text-xs font-bold text-amber-50">{tierLabel}</span>
                    </div>
                  </td>
                  <ToolTableCell
                    def={pick}
                    unit="erts"
                    currentTier={progress.upgrades.pickaxeTier}
                    progress={progress}
                    affordable={canAffordPickaxe(progress, tier)}
                    onBuy={() => onBuyPickaxe(tier)}
                  />
                  <ToolTableCell
                    def={axe}
                    unit="hout"
                    currentTier={progress.upgrades.axeTier}
                    progress={progress}
                    affordable={canAffordAxe(progress, tier)}
                    onBuy={() => onBuyAxe(tier)}
                  />
                  <ToolTableCell
                    def={sword}
                    unit="mobs"
                    currentTier={progress.upgrades.swordTier}
                    progress={progress}
                    affordable={canAffordSword(progress, tier)}
                    onBuy={() => onBuySword(tier)}
                  />
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ToolTableCell({
  def,
  unit,
  currentTier,
  progress,
  affordable,
  onBuy,
}: {
  def: PickaxeTierDef;
  unit: string;
  currentTier: number;
  progress: PlayerProgress;
  affordable: boolean;
  onBuy: () => void;
}) {
  const owned = currentTier >= def.tier;
  const active = currentTier === def.tier;
  const entries = Object.entries(def.recipe) as Array<[ResourceId, number]>;
  const coinsOk = progress.coins >= def.costCoins;

  return (
    <td
      className={`py-2.5 px-3 border-l border-white/10 align-top ${
        active ? 'bg-emerald-950/35' : owned ? 'bg-emerald-950/15' : ''
      }`}
    >
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-amber-50 leading-tight">{def.name}</span>
          <span className="text-[11px] font-mono text-slate-300 whitespace-nowrap tabular-nums">
            {def.damage} {unit} · {(1 / def.swingCooldown).toFixed(1)}/s
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px] tabular-nums">
          <span className={`font-mono font-bold ${coinsOk ? 'text-amber-300' : 'text-rose-300'}`}>
            {def.costCoins.toLocaleString('nl-NL')}m
          </span>
          {entries.map(([rid, qty]) => {
            const has = (progress.inventory[rid] || 0) >= qty;
            return (
              <span
                key={rid}
                className={`inline-flex items-center gap-0.5 ${has ? 'text-slate-200' : 'text-rose-300'}`}
              >
                <ResourceIcon id={rid} className="w-4 h-4" />
                <span className="font-mono">{qty}</span>
              </span>
            );
          })}
        </div>

        {owned ? (
          <div className="text-[11px] font-semibold text-emerald-300 pt-0.5">
            {active ? 'Actief' : 'In bezit'}
          </div>
        ) : (
          <button
            onClick={onBuy}
            disabled={!affordable}
            className={`mt-0.5 w-full py-1.5 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
              affordable
                ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                : 'bg-slate-800/90 text-slate-500 cursor-not-allowed'
            }`}
          >
            Kopen
          </button>
        )}
      </div>
    </td>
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
