import {
  ARMOR_TIERS,
  AXE_TIERS,
  PICKAXE_TIERS,
  SHOVEL_COST,
  SWORD_TIERS,
  type ArmorTierDef,
  type Inventory,
  type IslandConfig,
  type PickaxeTierDef,
  type PlayerProgress,
  type QuestDef,
  type ResourceId,
} from './types.ts';
import { QUESTS } from './worldData.ts';

const STORAGE_KEY = 'the_lost_isle_save_v2';

export function createEmptyInventory(): Inventory {
  return {
    wood: 0,
    stone: 0,
    coal: 0,
    iron: 0,
    gold: 0,
    lapis: 0,
    diamond: 0,
    ruby: 0,
    amethyst: 0,
    emerald: 0,
    wheat: 0,
    seeds: 0,
    carrot: 0,
    apple: 0,
    beef: 0,
    chicken_meat: 0,
    mutton: 0,
  };
}

export function createDefaultProgress(): PlayerProgress {
  return {
    name: 'Avonturier',
    color: '#0284c7',
    room: 'wereld-1',
    coins: 35,
    xp: 0,
    currentIsland: 1,
    unlockedIslands: [1],
    inventory: createEmptyInventory(),
    hotbarSlots: [null, null, null, null],
    bagSlots: [null, null, null, null, null, null],
    upgrades: {
      pickaxeTier: -1,
      axeTier: -1,
      swordTier: -1,
      armorTier: -1,
      ownedPickaxes: [],
      ownedAxes: [],
      ownedSwords: [],
      ownedArmors: [],
      hasShovel: false,
      bootsLevel: 0,
      backpackLevel: 0,
      lanternLevel: 0,
      hasCrown: false,
    },
    stats: {
      woodGathered: 0,
      stoneMined: 0,
      caveMined: 0,
      rareMined: 0,
      chestsOpened: 0,
      totalCoinsEarned: 35,
      openedGrandChest: false,
      mobsDefeated: 0,
      dragonDefeated: false,
      tamedDragon: false,
      dugPortal100: false,
    },
    claimedQuests: [],
    openedChests: [],
    equippedSkin: 'classic',
    unlockedSkins: ['classic'],
    equippedHat: 'none',
    unlockedHats: ['none'],
    inDimension: false,
  };
}

export const BASE_HOTBAR_SLOTS = 4;
export const BASE_BAG_SLOTS = 6;
export const MAX_EXTRA_BAG_SLOTS = 12; // max 22 total slots (fits all 17 resources + room to spare)

export function getBagSlotCount(extraBagSlots = 0): number {
  const safe = Math.max(0, Math.min(MAX_EXTRA_BAG_SLOTS, Math.floor(extraBagSlots || 0)));
  return BASE_BAG_SLOTS + safe;
}

export function getTotalSlotCount(extraBagSlots = 0): number {
  return BASE_HOTBAR_SLOTS + getBagSlotCount(extraBagSlots);
}

/** Price for the next extra bag slot: starts at 10,000 and grows by +15% per purchased slot. */
export function getNextBagSlotCost(extraBagSlots = 0): number {
  const safe = Math.max(0, Math.floor(extraBagSlots || 0));
  return Math.round(10000 * Math.pow(1.15, safe));
}

export function normalizeSlotArrays(
  hotbar?: Array<ResourceId | null>,
  bag?: Array<ResourceId | null>,
  inventory?: Inventory,
  extraBagSlots = 0
): { hotbarSlots: Array<ResourceId | null>; bagSlots: Array<ResourceId | null> } {
  const bagLen = getBagSlotCount(extraBagSlots);
  const hb: Array<ResourceId | null> = Array.from({ length: BASE_HOTBAR_SLOTS }, (_, i) => {
    const val = hotbar?.[i] ?? null;
    return val && (!inventory || (inventory[val] || 0) > 0) ? val : null;
  });
  const bg: Array<ResourceId | null> = Array.from({ length: bagLen }, (_, i) => {
    const val = bag?.[i] ?? null;
    return val && (!inventory || (inventory[val] || 0) > 0) ? val : null;
  });

  // Deduplicate across all carried slots
  const seen = new Set<ResourceId>();
  for (let i = 0; i < BASE_HOTBAR_SLOTS; i++) {
    const s = hb[i];
    if (s) {
      if (seen.has(s)) hb[i] = null;
      else seen.add(s);
    }
  }
  for (let i = 0; i < bagLen; i++) {
    const s = bg[i];
    if (s) {
      if (seen.has(s)) bg[i] = null;
      else seen.add(s);
    }
  }
  return { hotbarSlots: hb, bagSlots: bg };
}

export function addResourceToSlots(
  progress: PlayerProgress,
  res: ResourceId
): { hotbarSlots: Array<ResourceId | null>; bagSlots: Array<ResourceId | null>; added: boolean } {
  const { hotbarSlots, bagSlots } = normalizeSlotArrays(
    progress.hotbarSlots,
    progress.bagSlots,
    progress.inventory,
    progress.extraBagSlots || 0
  );
  if (hotbarSlots.includes(res) || bagSlots.includes(res)) {
    return { hotbarSlots, bagSlots, added: true };
  }
  const emptyHb = hotbarSlots.indexOf(null);
  if (emptyHb !== -1) {
    hotbarSlots[emptyHb] = res;
    return { hotbarSlots, bagSlots, added: true };
  }
  const emptyBg = bagSlots.indexOf(null);
  if (emptyBg !== -1) {
    bagSlots[emptyBg] = res;
    return { hotbarSlots, bagSlots, added: true };
  }
  return { hotbarSlots, bagSlots, added: false };
}

export function countUsedSlots(progress: PlayerProgress): number {
  const { hotbarSlots, bagSlots } = normalizeSlotArrays(
    progress.hotbarSlots,
    progress.bagSlots,
    progress.inventory,
    progress.extraBagSlots || 0
  );
  return hotbarSlots.filter(Boolean).length + bagSlots.filter(Boolean).length;
}

export function isToolOwned(
  upgrades: PlayerProgress['upgrades'],
  kind: 'pickaxe' | 'axe' | 'sword' | 'armor',
  tier: number
): boolean {
  const list =
    kind === 'pickaxe'
      ? upgrades.ownedPickaxes
      : kind === 'axe'
      ? upgrades.ownedAxes
      : kind === 'sword'
      ? upgrades.ownedSwords
      : upgrades.ownedArmors;
  if (Array.isArray(list)) return list.includes(tier);
  // Legacy fallback: ONLY the exact equipped tier counts as owned (never skipped tiers!)
  const eq =
    kind === 'pickaxe'
      ? upgrades.pickaxeTier
      : kind === 'axe'
      ? upgrades.axeTier
      : kind === 'sword'
      ? upgrades.swordTier
      : upgrades.armorTier ?? -1;
  return eq >= 0 && eq === tier;
}

export function loadProgress(): PlayerProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProgress();
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    const base = createDefaultProgress();
    const unlocked = Array.isArray(parsed.unlockedIslands)
      ? Array.from(new Set([1, ...parsed.unlockedIslands.filter((n) => typeof n === 'number' && n >= 1 && n <= 100)])).sort(
          (a, b) => a - b
        )
      : [1];
    const mergedInv = (() => {
      const m = { ...base.inventory, ...(parsed.inventory || {}) } as Record<string, number>;
      delete m.pork;
      return m as unknown as Inventory;
    })();
    const rawUpg = { ...base.upgrades, ...(parsed.upgrades || {}) };
    // Migrate legacy saves without falsely marking skipped lower tiers as owned!
    if (!Array.isArray(parsed.upgrades?.ownedPickaxes)) {
      rawUpg.ownedPickaxes = rawUpg.pickaxeTier >= 0 ? [rawUpg.pickaxeTier] : [];
    }
    if (!Array.isArray(parsed.upgrades?.ownedAxes)) {
      rawUpg.ownedAxes = rawUpg.axeTier >= 0 ? [rawUpg.axeTier] : [];
    }
    if (!Array.isArray(parsed.upgrades?.ownedSwords)) {
      rawUpg.ownedSwords = rawUpg.swordTier >= 0 ? [rawUpg.swordTier] : [];
    }
    if (!Array.isArray(parsed.upgrades?.ownedArmors)) {
      const at = rawUpg.armorTier ?? -1;
      rawUpg.ownedArmors = at >= 0 ? [at] : [];
    }
    const alreadyResetV2 = parsed.inventoryResetV2 === true;
    const safeExtraBagSlots =
      alreadyResetV2 && typeof parsed.extraBagSlots === 'number' && Number.isFinite(parsed.extraBagSlots)
        ? Math.max(0, Math.min(MAX_EXTRA_BAG_SLOTS, Math.floor(parsed.extraBagSlots)))
        : 0;
    const { hotbarSlots, bagSlots } = normalizeSlotArrays(
      parsed.hotbarSlots,
      parsed.bagSlots,
      mergedInv,
      safeExtraBagSlots
    );

    // If an old player had items in inventory but no slots populated yet, auto-fill up to their total slots
    if (hotbarSlots.every((s) => s === null) && bagSlots.every((s) => s === null)) {
      const ownedRes = (Object.keys(mergedInv) as ResourceId[]).filter((k) => (mergedInv[k] || 0) > 0);
      ownedRes.slice(0, BASE_HOTBAR_SLOTS).forEach((r, i) => {
        (hotbarSlots as Array<ResourceId | null>)[i] = r;
      });
      ownedRes.slice(BASE_HOTBAR_SLOTS, getTotalSlotCount(safeExtraBagSlots)).forEach((r, i) => {
        (bagSlots as Array<ResourceId | null>)[i] = r;
      });
    }

    const unlockedHats = Array.isArray(parsed.unlockedHats)
      ? Array.from(new Set(['none', ...parsed.unlockedHats.filter((s) => typeof s === 'string')]))
      : rawUpg.hasCrown
      ? ['none', 'golden_crown']
      : ['none'];

    return {
      ...base,
      ...parsed,
      unlockedIslands: unlocked,
      currentIsland:
        typeof parsed.currentIsland === 'number' && unlocked.includes(parsed.currentIsland)
          ? parsed.currentIsland
          : 1,
      inventory: mergedInv,
      hotbarSlots,
      bagSlots,
      extraBagSlots: safeExtraBagSlots,
      inventoryResetV2: true,
      upgrades: rawUpg,
      stats: { ...base.stats, ...(parsed.stats || {}) },
      claimedQuests: Array.isArray(parsed.claimedQuests) ? parsed.claimedQuests : [],
      openedChests: Array.isArray(parsed.openedChests) ? parsed.openedChests : [],
      unlockedSkins: Array.isArray(parsed.unlockedSkins)
        ? Array.from(new Set(['classic', ...parsed.unlockedSkins.filter((s) => typeof s === 'string')]))
        : ['classic'],
      equippedSkin: typeof parsed.equippedSkin === 'string' ? parsed.equippedSkin : 'classic',
      unlockedHats,
      equippedHat: typeof parsed.equippedHat === 'string' ? parsed.equippedHat : 'none',
      inDimension: Boolean(parsed.inDimension),
    };
  } catch {
    return createDefaultProgress();
  }
}

export function saveProgress(progress: PlayerProgress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ignore storage quota errors
  }
}

export function getLevelFromXp(xp: number): { level: number; current: number; needed: number } {
  let level = 1;
  let remaining = Math.max(0, Math.floor(xp));
  let needed = 110;
  while (remaining >= needed) {
    remaining -= needed;
    level++;
    needed =
      level < 260
        ? Math.floor(110 + (level - 1) * 2.5)
        : Math.floor(758 + (level - 260) * 40);
  }
  return { level, current: remaining, needed };
}

export function canAffordToolDef(p: PlayerProgress, def: PickaxeTierDef | ArmorTierDef | undefined): boolean {
  if (!def) return false;
  if (p.coins < def.costCoins) return false;
  for (const [k, v] of Object.entries(def.recipe as Partial<Inventory>)) {
    const rid = k as ResourceId;
    if ((p.inventory[rid] || 0) < (v || 0)) return false;
  }
  return true;
}

export function canAffordPickaxe(p: PlayerProgress, tier: number): boolean {
  return canAffordToolDef(p, PICKAXE_TIERS[tier]);
}

export function canAffordAxe(p: PlayerProgress, tier: number): boolean {
  return canAffordToolDef(p, AXE_TIERS[tier]);
}

export function canAffordSword(p: PlayerProgress, tier: number): boolean {
  return canAffordToolDef(p, SWORD_TIERS[tier]);
}

export function canAffordArmor(p: PlayerProgress, tier: number): boolean {
  return canAffordToolDef(p, ARMOR_TIERS[tier]);
}

export function canAffordShovel(p: PlayerProgress): boolean {
  if (p.upgrades.hasShovel) return false;
  if (p.coins < SHOVEL_COST.coins) return false;
  for (const [k, v] of Object.entries(SHOVEL_COST.recipe)) {
    const rid = k as ResourceId;
    if ((p.inventory[rid] || 0) < (v || 0)) return false;
  }
  return true;
}

export function canAffordBoatForIsland(p: PlayerProgress, isl: IslandConfig): {
  ok: boolean;
  levelOk: boolean;
  coinsOk: boolean;
  missingItems: string[];
} {
  const lvl = getLevelFromXp(p.xp).level;
  const levelOk = lvl >= isl.requiredLevel;
  const coinsOk = p.coins >= isl.boatCost.coins;
  const missingItems: string[] = [];
  for (const [k, v] of Object.entries(isl.boatCost)) {
    if (k === 'coins') continue;
    const rid = k as ResourceId;
    const need = v || 0;
    if ((p.inventory[rid] || 0) < need) missingItems.push(rid);
  }
  return {
    ok: levelOk && coinsOk && missingItems.length === 0,
    levelOk,
    coinsOk,
    missingItems,
  };
}

export interface QuestProgressItem {
  label: string;
  current: number;
  target: number;
  done: boolean;
}

export interface QuestStatus {
  quest: QuestDef;
  items: QuestProgressItem[];
  complete: boolean;
  claimed: boolean;
  pct: number;
}

export function evaluateQuest(quest: QuestDef, p: PlayerProgress): QuestStatus {
  const claimed = p.claimedQuests.includes(quest.id);
  const lvl = getLevelFromXp(p.xp).level;
  let items: QuestProgressItem[] = [];

  switch (quest.id) {
    case 'buy_first_pickaxe':
      items = [
        { label: 'Hout gehakt', current: p.stats.woodGathered, target: 3, done: p.stats.woodGathered >= 3 },
        {
          label: 'Houten Pikhouweel',
          current: isToolOwned(p.upgrades, 'pickaxe', 0) || p.upgrades.pickaxeTier >= 0 ? 1 : 0,
          target: 1,
          done: isToolOwned(p.upgrades, 'pickaxe', 0) || p.upgrades.pickaxeTier >= 0,
        },
      ];
      break;
    case 'mine_stone':
      items = [
        { label: 'Steen gemijnd', current: p.stats.stoneMined, target: 15, done: p.stats.stoneMined >= 15 },
      ];
      break;
    case 'visit_island_2':
      items = [
        {
          label: 'Eiland 2 ontgrendeld',
          current: p.unlockedIslands.includes(2) ? 1 : 0,
          target: 1,
          done: p.unlockedIslands.includes(2),
        },
        {
          label: 'Kist op Eiland 2 geopend',
          current: p.openedChests.includes(2) ? 1 : 0,
          target: 1,
          done: p.openedChests.includes(2),
        },
      ];
      break;
    case 'gold_pickaxe':
      items = [
        {
          label: 'Gouden Pikhouweel+',
          current: p.upgrades.pickaxeTier >= 3 ? 1 : 0,
          target: 1,
          done: p.upgrades.pickaxeTier >= 3,
        },
      ];
      break;
    case 'reach_island_6':
      items = [
        {
          label: 'Eiland 6 ontgrendeld',
          current: p.unlockedIslands.includes(6) ? 1 : 0,
          target: 1,
          done: p.unlockedIslands.includes(6),
        },
        {
          label: 'Kist op Eiland 6 geopend',
          current: p.openedChests.includes(6) ? 1 : 0,
          target: 1,
          done: p.openedChests.includes(6),
        },
      ];
      break;
    case 'diamond_pickaxe':
      items = [
        {
          label: 'Diamanten Pikhouweel+',
          current: p.upgrades.pickaxeTier >= 4 ? 1 : 0,
          target: 1,
          done: p.upgrades.pickaxeTier >= 4,
        },
      ];
      break;
    case 'grand_finale':
      items = [
        {
          label: 'Eiland 12 bereikt',
          current: p.unlockedIslands.includes(12) ? 1 : 0,
          target: 1,
          done: p.unlockedIslands.includes(12),
        },
        {
          label: 'Grote Koningskist geopend',
          current: p.stats.openedGrandChest ? 1 : 0,
          target: 1,
          done: p.stats.openedGrandChest,
        },
      ];
      break;
    case 'defeat_dragon':
      items = [
        {
          label: 'Eindbaas Draak verslagen (Grot 12)',
          current: p.stats.dragonDefeated ? 1 : 0,
          target: 1,
          done: Boolean(p.stats.dragonDefeated),
        },
      ];
      break;
    case 'tame_dragon':
      items = [
        {
          label: 'Draak verslagen',
          current: p.stats.dragonDefeated ? 1 : 0,
          target: 1,
          done: Boolean(p.stats.dragonDefeated),
        },
        {
          label: 'Koevlees verzameld',
          current: p.inventory.beef || 0,
          target: 200,
          done: (p.inventory.beef || 0) >= 200 || Boolean(p.stats.tamedDragon),
        },
        {
          label: 'Level bereikt',
          current: lvl,
          target: 1200,
          done: lvl >= 1200 || Boolean(p.stats.tamedDragon),
        },
        {
          label: 'Draak getemd',
          current: p.stats.tamedDragon ? 1 : 0,
          target: 1,
          done: Boolean(p.stats.tamedDragon),
        },
      ];
      break;
    case 'reach_island_100':
      items = [
        {
          label: 'Eiland 100 ontgrendeld',
          current: p.unlockedIslands.includes(100) ? 1 : 0,
          target: 1,
          done: p.unlockedIslands.includes(100),
        },
        {
          label: 'Dimensie-Portaal gegraven',
          current: p.stats.dugPortal100 ? 1 : 0,
          target: 1,
          done: Boolean(p.stats.dugPortal100),
        },
      ];
      break;
  }

  const complete = claimed || items.every((i) => i.done);
  const pct = complete
    ? 1
    : items.reduce((acc, i) => acc + Math.min(1, i.current / i.target), 0) / Math.max(1, items.length);

  return { quest, items, complete, claimed, pct };
}

export function getAllQuestStatuses(p: PlayerProgress): QuestStatus[] {
  return QUESTS.map((q) => evaluateQuest(q, p));
}

export function getActiveQuest(p: PlayerProgress): QuestStatus | null {
  const list = getAllQuestStatuses(p);
  const claimable = list.find((s) => s.complete && !s.claimed);
  if (claimable) return claimable;
  return list.find((s) => !s.claimed) || null;
}
