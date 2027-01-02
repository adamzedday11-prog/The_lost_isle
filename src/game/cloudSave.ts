import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase.ts';
import { MAX_EXTRA_BAG_SLOTS, createDefaultProgress, normalizeSlotArrays } from './progress.ts';
import {
  ALL_RESOURCE_ORDER,
  HAT_ITEMS,
  PLAYER_SKINS,
  type Inventory,
  type LeaderboardEntry,
  type PlayerProgress,
  type ResourceId,
} from './types.ts';

const VALID_SKIN_SET = new Set<string>(PLAYER_SKINS.map((s) => s.id));
const VALID_HAT_SET = new Set<string>(HAT_ITEMS.map((h) => h.id));
const VALID_RES_SET = new Set<string>(ALL_RESOURCE_ORDER);
const COLOR_RE = /^#[0-9a-fA-F]{6}$/;
const ROOM_RE = /^[a-z0-9_\-]+$/;

function clampInt(val: unknown, fallback: number, min: number, max: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, Math.floor(val)));
}

function sanitizeOwnedTierList(raw: unknown, fallbackSingle: number): number[] {
  if (Array.isArray(raw)) {
    return Array.from(
      new Set(raw.filter((n) => typeof n === 'number' && Number.isInteger(n) && n >= 0 && n <= 6))
    )
      .sort((a, b) => a - b)
      .slice(0, 7);
  }
  return fallbackSingle >= 0 ? [fallbackSingle] : [];
}

function buildSanitizedSavePayload(uid: string, progress: PlayerProgress) {
  const base = createDefaultProgress();
  const cleanName = (progress.name || base.name).trim().replace(/\s+/g, ' ').slice(0, 18) || 'Avonturier';
  const cleanColor = COLOR_RE.test(progress.color || '') ? progress.color : '#0284c7';
  const rawRoom = (progress.room || 'wereld-1').toLowerCase().replace(/[^a-z0-9_\-]/g, '').slice(0, 24);
  const cleanRoom = ROOM_RE.test(rawRoom) && rawRoom.length > 0 ? rawRoom : 'wereld-1';

  const unlockedIslands = Array.from(
    new Set([1, ...(progress.unlockedIslands || []).filter((n) => typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= 100)])
  )
    .sort((a, b) => a - b)
    .slice(0, 100);

  const currentIsland = unlockedIslands.includes(progress.currentIsland) ? progress.currentIsland : 1;

  const inventory: Record<string, number> = {};
  for (const key of ALL_RESOURCE_ORDER) {
    inventory[key] = clampInt(progress.inventory?.[key], 0, 0, 999999);
  }

  const pickaxeTier = clampInt(progress.upgrades?.pickaxeTier, -1, -1, 6);
  const axeTier = clampInt(progress.upgrades?.axeTier, -1, -1, 6);
  const swordTier = clampInt(progress.upgrades?.swordTier, -1, -1, 6);
  const armorTier = clampInt(progress.upgrades?.armorTier, -1, -1, 6);

  const upgrades = {
    pickaxeTier,
    axeTier,
    swordTier,
    armorTier,
    ownedPickaxes: sanitizeOwnedTierList(progress.upgrades?.ownedPickaxes, pickaxeTier),
    ownedAxes: sanitizeOwnedTierList(progress.upgrades?.ownedAxes, axeTier),
    ownedSwords: sanitizeOwnedTierList(progress.upgrades?.ownedSwords, swordTier),
    ownedArmors: sanitizeOwnedTierList(progress.upgrades?.ownedArmors, armorTier),
    hasShovel: Boolean(progress.upgrades?.hasShovel),
    bootsLevel: clampInt(progress.upgrades?.bootsLevel, 0, 0, 4),
    backpackLevel: clampInt(progress.upgrades?.backpackLevel, 0, 0, 4),
    lanternLevel: clampInt(progress.upgrades?.lanternLevel, 0, 0, 4),
    hasCrown: Boolean(progress.upgrades?.hasCrown),
  };

  const stats = {
    woodGathered: clampInt(progress.stats?.woodGathered, 0, 0, 10000000),
    stoneMined: clampInt(progress.stats?.stoneMined, 0, 0, 10000000),
    caveMined: clampInt(progress.stats?.caveMined, 0, 0, 10000000),
    rareMined: clampInt(progress.stats?.rareMined, 0, 0, 10000000),
    chestsOpened: clampInt(progress.stats?.chestsOpened, 0, 0, 1000),
    totalCoinsEarned: clampInt(progress.stats?.totalCoinsEarned, 35, 0, 999999999),
    openedGrandChest: Boolean(progress.stats?.openedGrandChest),
    mobsDefeated: clampInt(progress.stats?.mobsDefeated, 0, 0, 1000000),
    dragonDefeated: Boolean(progress.stats?.dragonDefeated),
    tamedDragon: Boolean(progress.stats?.tamedDragon),
    dugPortal100: Boolean(progress.stats?.dugPortal100),
  };

  const unlockedSkins = Array.from(
    new Set(['classic', ...(progress.unlockedSkins || []).filter((s) => typeof s === 'string' && VALID_SKIN_SET.has(s))])
  ).slice(0, 24);
  const equippedSkin =
    typeof progress.equippedSkin === 'string' && VALID_SKIN_SET.has(progress.equippedSkin) && unlockedSkins.includes(progress.equippedSkin)
      ? progress.equippedSkin
      : 'classic';

  const unlockedHats = Array.from(
    new Set(['none', ...(progress.unlockedHats || []).filter((h) => typeof h === 'string' && VALID_HAT_SET.has(h))])
  ).slice(0, 12);
  const equippedHat =
    typeof progress.equippedHat === 'string' && VALID_HAT_SET.has(progress.equippedHat) && unlockedHats.includes(progress.equippedHat)
      ? progress.equippedHat
      : 'none';

  const claimedQuests = Array.from(
    new Set((progress.claimedQuests || []).filter((q) => typeof q === 'string' && q.length > 0 && q.length <= 40))
  ).slice(0, 40);

  const openedChests = Array.from(
    new Set((progress.openedChests || []).filter((n) => typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= 100))
  ).slice(0, 100);

  const extraBagSlots = clampInt(progress.extraBagSlots, 0, 0, MAX_EXTRA_BAG_SLOTS);
  const { hotbarSlots, bagSlots } = normalizeSlotArrays(
    progress.hotbarSlots?.map((s) => (s && VALID_RES_SET.has(s) ? s : null)),
    progress.bagSlots?.map((s) => (s && VALID_RES_SET.has(s) ? s : null)),
    inventory as unknown as Inventory,
    extraBagSlots
  );

  return {
    ownerId: uid,
    name: cleanName,
    color: cleanColor,
    room: cleanRoom,
    coins: clampInt(progress.coins, 35, 0, 999999999),
    xp: clampInt(progress.xp, 0, 0, 999999999),
    currentIsland,
    unlockedIslands,
    inventory: inventory as unknown as Inventory,
    hotbarSlots,
    bagSlots,
    extraBagSlots,
    inventoryResetV2: true,
    upgrades,
    stats,
    claimedQuests,
    openedChests,
    equippedSkin,
    unlockedSkins,
    equippedHat,
    unlockedHats,
    inDimension: Boolean(progress.inDimension),
  };
}

export async function loadCloudSave(uid: string): Promise<PlayerProgress | null> {
  if (!auth.currentUser || auth.currentUser.uid !== uid || !auth.currentUser.emailVerified) {
    return null;
  }
  const path = `saves/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'saves', uid));
    if (!snap.exists()) return null;
    const raw = snap.data() as Partial<PlayerProgress>;
    const base = createDefaultProgress();
    const unlocked = Array.isArray(raw.unlockedIslands)
      ? Array.from(new Set([1, ...raw.unlockedIslands.filter((n) => typeof n === 'number' && n >= 1 && n <= 100)])).sort(
          (a, b) => a - b
        )
      : [1];
    const mergedInv = { ...base.inventory, ...(raw.inventory || {}) };
    const rawUpg = { ...base.upgrades, ...(raw.upgrades || {}) };
    if (!Array.isArray(raw.upgrades?.ownedPickaxes)) {
      rawUpg.ownedPickaxes = rawUpg.pickaxeTier >= 0 ? [rawUpg.pickaxeTier] : [];
    }
    if (!Array.isArray(raw.upgrades?.ownedAxes)) {
      rawUpg.ownedAxes = rawUpg.axeTier >= 0 ? [rawUpg.axeTier] : [];
    }
    if (!Array.isArray(raw.upgrades?.ownedSwords)) {
      rawUpg.ownedSwords = rawUpg.swordTier >= 0 ? [rawUpg.swordTier] : [];
    }
    if (!Array.isArray(raw.upgrades?.ownedArmors)) {
      const at = rawUpg.armorTier ?? -1;
      rawUpg.ownedArmors = at >= 0 ? [at] : [];
    }
    const alreadyResetV2 = raw.inventoryResetV2 === true;
    const extraBagSlots = alreadyResetV2 ? clampInt(raw.extraBagSlots, 0, 0, MAX_EXTRA_BAG_SLOTS) : 0;
    const { hotbarSlots, bagSlots } = normalizeSlotArrays(
      raw.hotbarSlots as Array<ResourceId | null> | undefined,
      raw.bagSlots as Array<ResourceId | null> | undefined,
      mergedInv,
      extraBagSlots
    );
    if (hotbarSlots.every((s) => s === null) && bagSlots.every((s) => s === null)) {
      const ownedRes = ALL_RESOURCE_ORDER.filter((k) => (mergedInv[k] || 0) > 0);
      ownedRes.slice(0, 4).forEach((r, i) => {
        (hotbarSlots as Array<ResourceId | null>)[i] = r;
      });
      ownedRes.slice(4, 10 + extraBagSlots).forEach((r, i) => {
        (bagSlots as Array<ResourceId | null>)[i] = r;
      });
    }

    return {
      ...base,
      name: typeof raw.name === 'string' && raw.name.trim() ? raw.name.slice(0, 18) : base.name,
      color: typeof raw.color === 'string' && COLOR_RE.test(raw.color) ? raw.color : base.color,
      room: typeof raw.room === 'string' && ROOM_RE.test(raw.room) ? raw.room : base.room,
      coins: clampInt(raw.coins, base.coins, 0, 999999999),
      xp: clampInt(raw.xp, 0, 0, 999999999),
      currentIsland:
        typeof raw.currentIsland === 'number' && unlocked.includes(raw.currentIsland) ? raw.currentIsland : 1,
      unlockedIslands: unlocked,
      inventory: mergedInv,
      hotbarSlots,
      bagSlots,
      extraBagSlots,
      inventoryResetV2: true,
      upgrades: rawUpg,
      stats: { ...base.stats, ...(raw.stats || {}) },
      claimedQuests: Array.isArray(raw.claimedQuests) ? raw.claimedQuests : [],
      openedChests: Array.isArray(raw.openedChests) ? raw.openedChests : [],
      unlockedSkins: Array.isArray(raw.unlockedSkins)
        ? Array.from(new Set(['classic', ...raw.unlockedSkins.filter((s) => typeof s === 'string' && VALID_SKIN_SET.has(s))]))
        : ['classic'],
      equippedSkin:
        typeof raw.equippedSkin === 'string' && VALID_SKIN_SET.has(raw.equippedSkin) ? raw.equippedSkin : 'classic',
      unlockedHats: Array.isArray(raw.unlockedHats)
        ? Array.from(new Set(['none', ...raw.unlockedHats.filter((h) => typeof h === 'string' && VALID_HAT_SET.has(h))]))
        : rawUpg.hasCrown
        ? ['none', 'golden_crown']
        : ['none'],
      equippedHat:
        typeof raw.equippedHat === 'string' && VALID_HAT_SET.has(raw.equippedHat) ? raw.equippedHat : 'none',
      inDimension: Boolean(raw.inDimension),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function createCloudSave(uid: string, progress: PlayerProgress): Promise<void> {
  if (!auth.currentUser || auth.currentUser.uid !== uid || !auth.currentUser.emailVerified) {
    return;
  }
  const path = `saves/${uid}`;
  const payload = buildSanitizedSavePayload(uid, progress);
  try {
    await setDoc(doc(db, 'saves', uid), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCloudSave(uid: string, progress: PlayerProgress): Promise<void> {
  if (!auth.currentUser || auth.currentUser.uid !== uid || !auth.currentUser.emailVerified) {
    return;
  }
  const path = `saves/${uid}`;
  const payload = buildSanitizedSavePayload(uid, progress);
  const { ownerId: _ignoredOwnerId, ...updatableFields } = payload;
  try {
    await updateDoc(doc(db, 'saves', uid), {
      ...updatableFields,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.includes('No document to update') || msg.includes('not-found')) {
      await createCloudSave(uid, progress);
      return;
    }
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function upsertLeaderboardEntry(
  uid: string,
  entry: { name: string; coins: number; level: number; maxIsland: number; isOwner: boolean }
): Promise<void> {
  if (!auth.currentUser || auth.currentUser.uid !== uid || !auth.currentUser.emailVerified) {
    return;
  }
  const cleanName = (entry.name || 'Avonturier').trim().slice(0, 18) || 'Avonturier';
  const safeIsOwner =
    entry.isOwner &&
    (auth.currentUser.email || '').trim().toLowerCase() === 'zeddayadam@gmail.com';
  try {
    await setDoc(doc(db, 'leaderboard', uid), {
      name: cleanName,
      coins: clampInt(entry.coins, 0, 0, 999999999),
      level: clampInt(entry.level, 1, 1, 99999),
      maxIsland: clampInt(entry.maxIsland, 1, 1, 100),
      isOwner: safeIsOwner,
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Non-fatal: leaderboard sync shouldn't block gameplay
  }
}

export async function fetchTopLeaderboard(maxItems = 50): Promise<LeaderboardEntry[]> {
  try {
    const col = collection(db, 'leaderboard');
    const [byCoins, byLevel, byIsland] = await Promise.all([
      getDocs(query(col, orderBy('coins', 'desc'), limit(maxItems))).catch(() => null),
      getDocs(query(col, orderBy('level', 'desc'), limit(maxItems))).catch(() => null),
      getDocs(query(col, orderBy('maxIsland', 'desc'), limit(maxItems))).catch(() => null),
    ]);

    const merged = new Map<string, LeaderboardEntry>();
    for (const snap of [byCoins, byLevel, byIsland]) {
      if (!snap) continue;
      for (const d of snap.docs) {
        const data = d.data() as Record<string, unknown>;
        const updatedAt =
          data.updatedAt && typeof (data.updatedAt as { toMillis?: () => number }).toMillis === 'function'
            ? (data.updatedAt as { toMillis: () => number }).toMillis()
            : Date.now();
        merged.set(d.id, {
          id: d.id,
          name: typeof data.name === 'string' ? data.name.slice(0, 18) : 'Avonturier',
          coins: clampInt(data.coins, 0, 0, 999999999),
          level: clampInt(data.level, 1, 1, 99999),
          maxIsland: clampInt(data.maxIsland, 1, 1, 100),
          isOwner: Boolean(data.isOwner),
          online: false,
          updatedAt,
        });
      }
    }
    return Array.from(merged.values());
  } catch {
    return [];
  }
}
