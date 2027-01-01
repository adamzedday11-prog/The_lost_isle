import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase.ts';
import { createDefaultProgress } from './progress.ts';
import { ALL_RESOURCE_ORDER, PLAYER_SKINS, type Inventory, type PlayerProgress } from './types.ts';

const VALID_SKIN_SET = new Set<string>(PLAYER_SKINS.map((s) => s.id));
const COLOR_RE = /^#[0-9a-fA-F]{6}$/;
const ROOM_RE = /^[a-z0-9_\-]+$/;

function clampInt(val: unknown, fallback: number, min: number, max: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, Math.floor(val)));
}

function buildSanitizedSavePayload(uid: string, progress: PlayerProgress) {
  const base = createDefaultProgress();
  const cleanName = (progress.name || base.name).trim().replace(/\s+/g, ' ').slice(0, 18) || 'Avonturier';
  const cleanColor = COLOR_RE.test(progress.color || '') ? progress.color : '#0284c7';
  const rawRoom = (progress.room || 'wereld-1').toLowerCase().replace(/[^a-z0-9_\-]/g, '').slice(0, 24);
  const cleanRoom = ROOM_RE.test(rawRoom) && rawRoom.length > 0 ? rawRoom : 'wereld-1';

  const unlockedIslands = Array.from(
    new Set([1, ...(progress.unlockedIslands || []).filter((n) => typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= 12)])
  )
    .sort((a, b) => a - b)
    .slice(0, 12);

  const currentIsland = unlockedIslands.includes(progress.currentIsland) ? progress.currentIsland : 1;

  const inventory: Record<string, number> = {};
  for (const key of ALL_RESOURCE_ORDER) {
    inventory[key] = clampInt(progress.inventory?.[key], 0, 0, 999999);
  }

  const upgrades = {
    pickaxeTier: clampInt(progress.upgrades?.pickaxeTier, -1, -1, 6),
    axeTier: clampInt(progress.upgrades?.axeTier, -1, -1, 6),
    swordTier: clampInt(progress.upgrades?.swordTier, -1, -1, 6),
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
  };

  const unlockedSkins = Array.from(
    new Set(['classic', ...(progress.unlockedSkins || []).filter((s) => typeof s === 'string' && VALID_SKIN_SET.has(s))])
  ).slice(0, 8);
  const equippedSkin =
    typeof progress.equippedSkin === 'string' && VALID_SKIN_SET.has(progress.equippedSkin) && unlockedSkins.includes(progress.equippedSkin)
      ? progress.equippedSkin
      : 'classic';

  const claimedQuests = Array.from(
    new Set((progress.claimedQuests || []).filter((q) => typeof q === 'string' && q.length > 0 && q.length <= 40))
  ).slice(0, 25);

  const openedChests = Array.from(
    new Set((progress.openedChests || []).filter((n) => typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= 12))
  ).slice(0, 12);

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
    upgrades,
    stats,
    claimedQuests,
    openedChests,
    equippedSkin,
    unlockedSkins,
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
      ? Array.from(new Set([1, ...raw.unlockedIslands.filter((n) => typeof n === 'number' && n >= 1 && n <= 12)])).sort(
          (a, b) => a - b
        )
      : [1];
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
      inventory: { ...base.inventory, ...(raw.inventory || {}) },
      upgrades: { ...base.upgrades, ...(raw.upgrades || {}) },
      stats: { ...base.stats, ...(raw.stats || {}) },
      claimedQuests: Array.isArray(raw.claimedQuests) ? raw.claimedQuests : [],
      openedChests: Array.isArray(raw.openedChests) ? raw.openedChests : [],
      unlockedSkins: Array.isArray(raw.unlockedSkins)
        ? Array.from(new Set(['classic', ...raw.unlockedSkins.filter((s) => typeof s === 'string' && VALID_SKIN_SET.has(s))]))
        : ['classic'],
      equippedSkin:
        typeof raw.equippedSkin === 'string' && VALID_SKIN_SET.has(raw.equippedSkin) ? raw.equippedSkin : 'classic',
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
