import {
  AXE_TIERS,
  PICKAXE_TIERS,
  SWORD_TIERS,
  type Inventory,
  type IslandConfig,
  type PickaxeTierDef,
  type PlayerProgress,
  type QuestDef,
  type ResourceId,
} from './types.ts';
import { QUESTS } from './worldData.ts';

const STORAGE_KEY = 'the_lost_isle_save_v2';

export function createDefaultProgress(): PlayerProgress {
  return {
    name: 'Avonturier',
    color: '#0284c7',
    room: 'wereld-1',
    coins: 35,
    xp: 0,
    currentIsland: 1,
    unlockedIslands: [1],
    inventory: {
      wood: 0,
      stone: 0,
      coal: 0,
      iron: 0,
      gold: 0,
      diamond: 0,
      ruby: 0,
      emerald: 0,
      amethyst: 0,
      wheat: 0,
      seeds: 0,
      carrot: 0,
      apple: 0,
      beef: 0,
      chicken_meat: 0,
      mutton: 0,
    },
    upgrades: {
      pickaxeTier: -1, // Moet eerst een pikhouweel kopen op Eiland 1!
      axeTier: -1,
      swordTier: -1,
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
    },
    claimedQuests: [],
    openedChests: [],
    equippedSkin: 'classic',
    unlockedSkins: ['classic'],
  };
}

export function loadProgress(): PlayerProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProgress();
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    const base = createDefaultProgress();
    const unlocked = Array.isArray(parsed.unlockedIslands)
      ? Array.from(new Set([1, ...parsed.unlockedIslands.filter((n) => typeof n === 'number' && n >= 1 && n <= 12)])).sort(
          (a, b) => a - b
        )
      : [1];
    return {
      ...base,
      ...parsed,
      unlockedIslands: unlocked,
      currentIsland:
        typeof parsed.currentIsland === 'number' && unlocked.includes(parsed.currentIsland)
          ? parsed.currentIsland
          : 1,
      inventory: (() => {
        const merged = { ...base.inventory, ...(parsed.inventory || {}) } as Record<string, number>;
        delete merged.pork;
        return merged as unknown as Inventory;
      })(),
      upgrades: { ...base.upgrades, ...(parsed.upgrades || {}) },
      stats: { ...base.stats, ...(parsed.stats || {}) },
      claimedQuests: Array.isArray(parsed.claimedQuests) ? parsed.claimedQuests : [],
      openedChests: Array.isArray(parsed.openedChests) ? parsed.openedChests : [],
      unlockedSkins: Array.isArray(parsed.unlockedSkins)
        ? Array.from(new Set(['classic', ...parsed.unlockedSkins.filter((s) => typeof s === 'string')]))
        : ['classic'],
      equippedSkin: typeof parsed.equippedSkin === 'string' ? parsed.equippedSkin : 'classic',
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
        : Math.floor(758 + (level - 260) * 65);
  }
  return { level, current: remaining, needed };
}

export function canAffordToolDef(p: PlayerProgress, def: PickaxeTierDef | undefined): boolean {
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
  let items: QuestProgressItem[] = [];

  switch (quest.id) {
    case 'buy_first_pickaxe':
      items = [
        { label: 'Hout gehakt', current: p.stats.woodGathered, target: 3, done: p.stats.woodGathered >= 3 },
        {
          label: 'Houten Pikhouweel',
          current: p.upgrades.pickaxeTier >= 0 ? 1 : 0,
          target: 1,
          done: p.upgrades.pickaxeTier >= 0,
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
