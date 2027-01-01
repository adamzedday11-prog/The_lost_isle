import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Anchor,
  Compass,
  Coins,
  Globe,
  Heart,
  LogOut,
  MessageCircle,
  MoreHorizontal,
  Pickaxe,
  Send,
  Shirt,
  Store,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from './firebase.ts';
import { createCloudSave, loadCloudSave, updateCloudSave } from './game/cloudSave.ts';
import { generateMobsForZone, stepMobs } from './game/mobs.ts';
import {
  canAffordAxe,
  canAffordBoatForIsland,
  canAffordPickaxe,
  canAffordSword,
  createDefaultProgress,
  getActiveQuest,
  getAllQuestStatuses,
  getLevelFromXp,
  loadProgress,
  saveProgress,
} from './game/progress.ts';
import {
  drawCaptainNpc,
  drawCaveAtmosphereOverlay,
  drawCavePortal,
  drawCaveZone,
  drawCharacter,
  drawDecor,
  drawFloatingTexts,
  drawIslandOcean,
  drawMob,
  drawParticles,
  drawPillar,
  drawQuestBeaconArrow,
  drawShopStall,
  drawSingleIsland,
  drawTorchProp,
  drawWorldNode,
  type FloatingText,
  type Particle,
} from './game/renderer.ts';
import { sound } from './game/sound.ts';
import {
  ALL_RESOURCE_ORDER,
  ANIMAL_TAME_FOOD,
  AXE_TIERS,
  FOOD_ORDER,
  PICKAXE_TIERS,
  RESOURCE_META,
  RESOURCE_ORDER,
  SWORD_TIERS,
  type ChatMessage,
  type DecorProp,
  type Direction,
  type IslandConfig,
  type MobEntity,
  type PlayerProgress,
  type RemotePlayer,
  type ResourceId,
  type SkinDef,
  type ToolKind,
  type WorldNode,
  type ZoneId,
} from './game/types.ts';
import {
  CAVE_HEIGHT,
  CAVE_WIDTH,
  ISLANDS,
  generateAllWorldNodes,
  generateDecorProps,
  getCavePillars,
  getCavePools,
  getCaveTorches,
  getIslandConfig,
  getIslandLandmarks,
  getIslandNormalizedDist,
  isOnIslandDock,
  isWalkableOnFoot,
  parseZone,
} from './game/worldData.ts';
import { AuthGate, type AuthUser } from './components/AuthGate.tsx';
import { CaptainDialogModal } from './components/CaptainDialogModal.tsx';
import { InventoryModal } from './components/InventoryModal.tsx';
import { IslandTravelModal } from './components/IslandTravelModal.tsx';
import { OfflineIndicator } from './components/OfflineIndicator.tsx';
import { OnlineModal } from './components/OnlineModal.tsx';
import { PWAInstallButton } from './components/PWAInstallButton.tsx';
import { QuestModal } from './components/QuestModal.tsx';
import { ResourceIcon } from './components/ResourceIcon.tsx';
import { ShopModal } from './components/ShopModal.tsx';
import { SkinsModal } from './components/SkinsModal.tsx';
import { VoyageCutscene } from './components/VoyageCutscene.tsx';

type ActiveModal = 'none' | 'quests' | 'shop' | 'skins' | 'travel' | 'captain' | 'online' | 'inventory';

interface InteractPrompt {
  label: string;
  keyLabel: string;
  action: () => void;
}

const QUICK_CHATS = ['Hoi!', 'Mijnen!', 'Naar het volgende eiland!', 'Mooie grot!'];

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [started, setStarted] = useState(false);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const authTokenRef = useRef<string | null>(null);
  authTokenRef.current = authToken;
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const authUserRef = useRef<AuthUser | null>(null);
  authUserRef.current = authUser;
  const [, setIsGuest] = useState(false);
  const [pendingVerifyEmail, setPendingVerifyEmail] = useState('');
  const [authReady, setAuthReady] = useState(false);
  const cloudSaveTimerRef = useRef<number | null>(null);

  const [progress, setProgress] = useState<PlayerProgress>(() => {
    const loaded = loadProgress();
    try {
      const paramRoom = new URLSearchParams(window.location.search).get('kamer');
      if (paramRoom) {
        const cleaned = paramRoom.toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 24);
        if (cleaned) loaded.room = cleaned;
      }
    } catch {
      // ignore invalid URL
    }
    return loaded;
  });
  const progressRef = useRef<PlayerProgress>(progress);
  progressRef.current = progress;

  const [modal, setModal] = useState<ActiveModal>('none');
  const modalRef = useRef<ActiveModal>('none');
  modalRef.current = modal;

  const [muted, setMuted] = useState(false);
  const [zone, setZone] = useState<ZoneId>(() => `island_${loadProgress().currentIsland}`);
  const [voyage, setVoyage] = useState<{ from: IslandConfig; to: IslandConfig } | null>(null);
  const voyageRef = useRef(false);
  voyageRef.current = voyage !== null;

  const [prompt, setPrompt] = useState<InteractPrompt | null>(null);
  const [toast, setToast] = useState<{ text: string; tone: 'gold' | 'emerald' | 'sky' | 'rose' } | null>(null);

  // Online multiplayer UI state
  const [connected, setConnected] = useState(false);
  const [onlineCount, setOnlineCount] = useState(1);
  const [remoteList, setRemoteList] = useState<RemotePlayer[]>([]);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [playerHp, setPlayerHp] = useState(100);
  const [bossHud, setBossHud] = useState<{ name: string; hp: number; maxHp: number } | null>(null);
  const bossHudKeyRef = useRef<string>('');
  const chatInputRef = useRef<HTMLInputElement | null>(null);
  const chatOpenRef = useRef(false);
  chatOpenRef.current = chatOpen;

  const nodesRef = useRef<WorldNode[]>([]);
  if (nodesRef.current.length === 0) {
    nodesRef.current = generateAllWorldNodes();
  }
  const mobsCacheRef = useRef<Map<ZoneId, MobEntity[]>>(new Map());
  const getZoneMobs = (z: ZoneId) => {
    let list = mobsCacheRef.current.get(z);
    if (!list) {
      list = generateMobsForZone(z);
      mobsCacheRef.current.set(z, list);
    }
    return list;
  };
  const decorCacheRef = useRef<Map<ZoneId, DecorProp[]>>(new Map());
  const getDecor = (z: ZoneId) => {
    let list = decorCacheRef.current.get(z);
    if (!list) {
      list = generateDecorProps(z);
      decorCacheRef.current.set(z, list);
    }
    return list;
  };

  const nodeFlashRef = useRef<Map<string, number>>(new Map());
  const remotePlayersRef = useRef<Map<string, RemotePlayer & { walkPhase: number; renderX: number; renderY: number }>>(new Map());
  const wsRef = useRef<WebSocket | null>(null);
  const localIdRef = useRef<string>('');
  const toastTimerRef = useRef<number | null>(null);
  const saveTimerRef = useRef<number | null>(null);

  const initialIsland = getIslandConfig(progress.currentIsland);
  const initialLm = getIslandLandmarks(initialIsland);

  const playerRef = useRef({
    x: initialLm.spawnX,
    y: initialLm.spawnY,
    vx: 0,
    vy: 0,
    dir: 'down' as Direction,
    zone: `island_${initialIsland.index}` as ZoneId,
    walking: false,
    walkPhase: 0,
    stepAccum: 0,
    miningTimer: 0,
    miningDuration: 0.27,
    miningCooldown: 0,
    miningHitApplied: false,
    miningTargetId: null as string | null,
    miningTargetMobId: null as string | null,
    activeTool: 'pickaxe' as ToolKind,
    hp: 100,
    maxHp: 100,
    hurtFlash: 0,
    hurtInvuln: 0,
    lastHurtAt: 0,
    camX: initialLm.spawnX,
    camY: initialLm.spawnY,
    shake: 0,
    hitstop: 0,
    transitionAlpha: 0,
    moveTarget: null as { x: number; y: number; nodeId?: string; mobId?: string } | null,
    localChat: undefined as string | undefined,
    localChatAt: 0,
    hoveredNodeId: null as string | null,
  });

  const keysRef = useRef<Set<string>>(new Set());
  const mouseWorldRef = useRef({ x: 0, y: 0, screenX: 0, screenY: 0, active: false });
  const particlesRef = useRef<Particle[]>([]);
  const floatingTextsRef = useRef<FloatingText[]>([]);
  const ambientMotesRef = useRef<Array<{ x: number; y: number; vx: number; vy: number; s: number; a: number; p: number }>>([]);
  const joystickRef = useRef({ active: false, dx: 0, dy: 0, originX: 0, originY: 0, pointerId: -1 });
  const [joyVisual, setJoyVisual] = useState({ active: false, dx: 0, dy: 0 });

  const showToast = useCallback((text: string, tone: 'gold' | 'emerald' | 'sky' | 'rose' = 'gold') => {
    setToast({ text, tone });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  const flushCloudSave = useCallback(async (uid: string | null, data: PlayerProgress) => {
    if (!uid || !auth.currentUser || auth.currentUser.uid !== uid || !auth.currentUser.emailVerified) return;
    try {
      await updateCloudSave(uid, data);
    } catch {
      // handled & logged inside cloudSave helper
    }
  }, []);

  const updateProgress = useCallback(
    (updater: (prev: PlayerProgress) => PlayerProgress) => {
      setProgress((prev) => {
        const next = updater(prev);
        progressRef.current = next;
        const uid = authUserRef.current?.id || null;
        if (uid && auth.currentUser?.emailVerified) {
          if (cloudSaveTimerRef.current) window.clearTimeout(cloudSaveTimerRef.current);
          cloudSaveTimerRef.current = window.setTimeout(() => {
            void flushCloudSave(uid, progressRef.current);
          }, 1200);
        } else {
          if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
          saveTimerRef.current = window.setTimeout(() => saveProgress(progressRef.current), 200);
        }
        return next;
      });
    },
    [flushCloudSave]
  );

  const applyLoadedProgress = useCallback((next: PlayerProgress) => {
    progressRef.current = next;
    setProgress(next);
    const isl = getIslandConfig(next.currentIsland);
    const lm = getIslandLandmarks(isl);
    const pl = playerRef.current;
    pl.zone = isl.id;
    pl.x = lm.spawnX;
    pl.y = lm.spawnY;
    pl.camX = lm.spawnX;
    pl.camY = lm.spawnY;
    pl.moveTarget = null;
    setZone(isl.id);
  }, []);

  const handleAuthenticated = useCallback(
    async (token: string, user: AuthUser) => {
      sound.unlock();
      setAuthToken(token);
      authTokenRef.current = token;
      setAuthUser(user);
      authUserRef.current = user;
      setPendingVerifyEmail('');
      setIsGuest(false);

      let loadedFromCloud: PlayerProgress | null = null;
      try {
        loadedFromCloud = await loadCloudSave(user.id);
      } catch {
        // handled inside cloudSave helper
      }

      if (loadedFromCloud) {
        applyLoadedProgress(loadedFromCloud);
        showToast(`Welkom terug, ${loadedFromCloud.name}! Cloud-save geladen.`, 'emerald');
      } else {
        const fresh = { ...createDefaultProgress(), name: user.name || 'Avonturier' };
        applyLoadedProgress(fresh);
        try {
          await createCloudSave(user.id, fresh);
        } catch {
          // handled inside cloudSave helper
        }
        showToast(`Welkom ${fresh.name}! Alles wordt veilig opgeslagen in Firebase.`, 'emerald');
      }
      sound.playQuestComplete();
      setStarted(true);
    },
    [applyLoadedProgress, showToast]
  );

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser && !fbUser.emailVerified) {
        setPendingVerifyEmail(fbUser.email || '');
        setAuthReady(true);
        return;
      }
      if (fbUser && fbUser.emailVerified && !authUserRef.current) {
        try {
          const token = await fbUser.getIdToken();
          await handleAuthenticated(token, {
            id: fbUser.uid,
            email: fbUser.email || '',
            name: (fbUser.displayName || fbUser.email?.split('@')[0] || 'Avonturier').slice(0, 18),
            verified: true,
          });
        } catch {
          // user can sign in manually
        }
      }
      setAuthReady(true);
    });
    return unsub;
  }, [handleAuthenticated]);

  const handlePlayAsGuest = useCallback(() => {
    sound.unlock();
    setAuthToken(null);
    authTokenRef.current = null;
    setAuthUser(null);
    authUserRef.current = null;
    setPendingVerifyEmail('');
    setIsGuest(true);
    applyLoadedProgress(loadProgress());
    sound.playQuestComplete();
    setStarted(true);
    showToast('Gastmodus — maak een account om alles veilig op te slaan!', 'gold');
  }, [applyLoadedProgress, showToast]);

  const handleLogout = useCallback(async () => {
    const uid = authUserRef.current?.id || null;
    if (uid && auth.currentUser?.emailVerified) {
      if (cloudSaveTimerRef.current) {
        window.clearTimeout(cloudSaveTimerRef.current);
        cloudSaveTimerRef.current = null;
      }
      await flushCloudSave(uid, progressRef.current);
    }
    try {
      await signOut(auth);
    } catch {
      // ignore sign-out errors
    }
    setAuthToken(null);
    authTokenRef.current = null;
    setAuthUser(null);
    authUserRef.current = null;
    setPendingVerifyEmail('');
    setIsGuest(false);
    setModal('none');
    setChatOpen(false);
    setStarted(false);
    remotePlayersRef.current.clear();
    setRemoteList([]);
    setOnlineCount(1);
  }, [flushCloudSave]);

  const handleBuySkin = useCallback(
    (skin: SkinDef) => {
      const p = progressRef.current;
      const owned = new Set(['classic', ...(p.unlockedSkins || [])]);
      if (owned.has(skin.id)) {
        updateProgress((prev) => ({ ...prev, equippedSkin: skin.id }));
        showToast(`${skin.name} aangetrokken!`, 'emerald');
        return;
      }
      if (p.coins < skin.costCoins) {
        sound.playError();
        showToast(`Je mist nog ${skin.costCoins - p.coins} munten voor ${skin.name}.`, 'rose');
        return;
      }
      sound.playUpgrade();
      updateProgress((prev) => ({
        ...prev,
        coins: prev.coins - skin.costCoins,
        unlockedSkins: Array.from(new Set(['classic', ...(prev.unlockedSkins || []), skin.id])),
        equippedSkin: skin.id,
      }));
      showToast(`${skin.name} gekocht en aangetrokken!`, 'emerald');
    },
    [showToast, updateProgress]
  );

  const handleEquipSkin = useCallback(
    (skinId: string) => {
      sound.playCoin();
      updateProgress((prev) => ({ ...prev, equippedSkin: skinId }));
      showToast('Nieuwe skin aangetrokken!', 'sky');
    },
    [showToast, updateProgress]
  );

  const spawnBurst = useCallback((x: number, y: number, color: string, count = 10, kind: Particle['kind'] = 'shard') => {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 145;
      particlesRef.current.push({
        x,
        y: y - 10,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - (kind === 'shard' ? 85 : 15),
        size: kind === 'dust' ? 4 + Math.random() * 4 : 3.5 + Math.random() * 4.5,
        color,
        alpha: 1,
        life: 0.42 + Math.random() * 0.35,
        maxLife: 0.77,
        gravity: kind === 'shard' ? 320 : -20,
        kind,
      });
    }
  }, []);

  const spawnFloatingText = useCallback((x: number, y: number, text: string, color: string, scale = 1) => {
    floatingTextsRef.current.push({
      x: x + (Math.random() - 0.5) * 18,
      y: y - 28,
      vy: -56,
      text,
      color,
      life: 1.1,
      maxLife: 1.1,
      scale,
    });
  }, []);

  // Travel to another island (with animated boat voyage cutscene!)
  const travelToIsland = useCallback(
    (targetIndex: number) => {
      const fromIsl = getIslandConfig(progressRef.current.currentIsland);
      const toIsl = getIslandConfig(targetIndex);
      if (fromIsl.index === toIsl.index) {
        setModal('none');
        return;
      }
      setModal('none');
      setVoyage({ from: fromIsl, to: toIsl });
    },
    []
  );

  const completeVoyage = useCallback(() => {
    setVoyage((v) => {
      if (!v) return null;
      const toIsl = v.to;
      const lm = getIslandLandmarks(toIsl);
      const pl = playerRef.current;
      pl.zone = toIsl.id;
      pl.x = lm.dockX - 130;
      pl.y = lm.dockY + 4;
      pl.camX = pl.x;
      pl.camY = pl.y;
      pl.dir = 'left';
      pl.moveTarget = null;
      pl.transitionAlpha = 0.7;
      setZone(toIsl.id);
      updateProgress((prev) => ({
        ...prev,
        currentIsland: toIsl.index,
      }));
      showToast(
        toIsl.isGrandChest
          ? `Welkom op ${toIsl.name}! Open de Grote Koningskist!`
          : toIsl.hasChest
          ? `Welkom op ${toIsl.name}! Zoek de schatkist!`
          : `Welkom op Eiland ${toIsl.index}: ${toIsl.name}`,
        toIsl.isGrandChest ? 'gold' : 'emerald'
      );
      return null;
    });
  }, [showToast, updateProgress]);

  const handleUnlockBoat = useCallback(
    (isl: IslandConfig) => {
      const p = progressRef.current;
      if (p.unlockedIslands.includes(isl.index)) {
        travelToIsland(isl.index);
        return;
      }
      const check = canAffordBoatForIsland(p, isl);
      if (!check.levelOk) {
        sound.playError();
        showToast(`Je hebt minimaal Level ${isl.requiredLevel} nodig voor ${isl.boatName}!`, 'rose');
        return;
      }
      if (!check.ok) {
        sound.playError();
        showToast(`Je mist nog munten of materialen voor ${isl.boatName}.`, 'rose');
        return;
      }
      updateProgress((prev) => {
        const nextInv = { ...prev.inventory };
        for (const [k, v] of Object.entries(isl.boatCost)) {
          if (k === 'coins') continue;
          const rid = k as ResourceId;
          nextInv[rid] = Math.max(0, (nextInv[rid] || 0) - (v || 0));
        }
        return {
          ...prev,
          coins: prev.coins - isl.boatCost.coins,
          inventory: nextInv,
          unlockedIslands: Array.from(new Set([...prev.unlockedIslands, isl.index])).sort((a, b) => a - b),
        };
      });
      sound.playUpgrade();
      travelToIsland(isl.index);
    },
    [showToast, travelToIsland, updateProgress]
  );

  // Enter / exit current island's stone cave
  const toggleCave = useCallback(() => {
    const pl = playerRef.current;
    const pz = parseZone(pl.zone);
    const isl = getIslandConfig(pz.index);
    const lm = getIslandLandmarks(isl);

    if (pz.kind === 'island') {
      pl.zone = isl.caveId;
      pl.x = lm.caveSpawnX;
      pl.y = lm.caveSpawnY;
      pl.camX = pl.x;
      pl.camY = pl.y;
      pl.moveTarget = null;
      pl.transitionAlpha = 0.85;
      setZone(isl.caveId);
      sound.playCaveTransition();
      showToast(`Grot van ${isl.name} betreden — vol steen en erts!`, 'gold');
    } else {
      pl.zone = isl.id;
      pl.x = lm.caveX;
      pl.y = lm.caveY + 86;
      pl.camX = pl.x;
      pl.camY = pl.y;
      pl.moveTarget = null;
      pl.transitionAlpha = 0.85;
      setZone(isl.id);
      sound.playCaveTransition();
      showToast(`Terug op ${isl.name}`, 'sky');
    }
  }, [showToast]);

  // Shop handlers
  const handleBuyPickaxe = useCallback(
    (tier: number) => {
      const def = PICKAXE_TIERS[tier];
      if (!def) return;
      if (!canAffordPickaxe(progressRef.current, tier)) {
        sound.playError();
        showToast('Je hebt 3 Hout, het juiste materiaal en genoeg munten nodig!', 'rose');
        return;
      }
      sound.playUpgrade();
      updateProgress((prev) => {
        const nextInv = { ...prev.inventory };
        for (const [k, v] of Object.entries(def.recipe)) {
          const rid = k as ResourceId;
          nextInv[rid] = Math.max(0, (nextInv[rid] || 0) - (v || 0));
        }
        return {
          ...prev,
          coins: prev.coins - def.costCoins,
          inventory: nextInv,
          upgrades: {
            ...prev.upgrades,
            pickaxeTier: Math.max(prev.upgrades.pickaxeTier, tier),
          },
        };
      });
      showToast(`${def.name} gekocht! Nu kun je steen en erts mijnen!`, 'emerald');
    },
    [showToast, updateProgress]
  );

  const handleBuyAxe = useCallback(
    (tier: number) => {
      const def = AXE_TIERS[tier];
      if (!def) return;
      if (!canAffordAxe(progressRef.current, tier)) {
        sound.playError();
        showToast('Je hebt 3 Hout, het juiste materiaal en genoeg munten nodig!', 'rose');
        return;
      }
      sound.playUpgrade();
      playerRef.current.activeTool = 'axe';
      updateProgress((prev) => {
        const nextInv = { ...prev.inventory };
        for (const [k, v] of Object.entries(def.recipe)) {
          const rid = k as ResourceId;
          nextInv[rid] = Math.max(0, (nextInv[rid] || 0) - (v || 0));
        }
        return {
          ...prev,
          coins: prev.coins - def.costCoins,
          inventory: nextInv,
          upgrades: {
            ...prev.upgrades,
            axeTier: Math.max(prev.upgrades.axeTier, tier),
          },
        };
      });
      showToast(`${def.name} gekocht! Hak bomen nu veel sneller!`, 'emerald');
    },
    [showToast, updateProgress]
  );

  const handleBuySword = useCallback(
    (tier: number) => {
      const def = SWORD_TIERS[tier];
      if (!def) return;
      if (!canAffordSword(progressRef.current, tier)) {
        sound.playError();
        showToast('Je hebt 3 Hout, het juiste materiaal en genoeg munten nodig!', 'rose');
        return;
      }
      sound.playUpgrade();
      playerRef.current.activeTool = 'sword';
      updateProgress((prev) => {
        const nextInv = { ...prev.inventory };
        for (const [k, v] of Object.entries(def.recipe)) {
          const rid = k as ResourceId;
          nextInv[rid] = Math.max(0, (nextInv[rid] || 0) - (v || 0));
        }
        return {
          ...prev,
          coins: prev.coins - def.costCoins,
          inventory: nextInv,
          upgrades: {
            ...prev.upgrades,
            swordTier: Math.max(prev.upgrades.swordTier, tier),
          },
        };
      });
      showToast(`${def.name} gekocht! Klaar voor de gevaarlijke grotten!`, 'emerald');
    },
    [showToast, updateProgress]
  );

  const handleSellOne = useCallback(
    (res: ResourceId, amount = 1) => {
      const p = progressRef.current;
      const qty = Math.min(amount, p.inventory[res] || 0);
      if (qty <= 0) return;
      const sellBonus = 1 + p.upgrades.backpackLevel * 0.15;
      const earned = qty * Math.round(RESOURCE_META[res].sellPrice * sellBonus);
      sound.playCoin();
      updateProgress((prev) => ({
        ...prev,
        coins: prev.coins + earned,
        inventory: { ...prev.inventory, [res]: Math.max(0, (prev.inventory[res] || 0) - qty) },
        stats: { ...prev.stats, totalCoinsEarned: prev.stats.totalCoinsEarned + earned },
      }));
    },
    [updateProgress]
  );

  const handleSellAll = useCallback(() => {
    const p = progressRef.current;
    const sellBonus = 1 + p.upgrades.backpackLevel * 0.15;
    let earned = 0;
    const nextInv = { ...p.inventory };
    for (const r of ALL_RESOURCE_ORDER) {
      if ((nextInv[r] || 0) > 0) {
        earned += nextInv[r] * Math.round(RESOURCE_META[r].sellPrice * sellBonus);
        nextInv[r] = 0;
      }
    }
    if (earned <= 0) return;
    sound.playCoin();
    updateProgress((prev) => ({
      ...prev,
      coins: prev.coins + earned,
      inventory: nextInv,
      stats: { ...prev.stats, totalCoinsEarned: prev.stats.totalCoinsEarned + earned },
    }));
    showToast(`Alles verkocht voor +${earned} munten!`, 'gold');
  }, [showToast, updateProgress]);

  const handleBuyUpgrade = useCallback(
    (kind: 'boots' | 'backpack' | 'lantern') => {
      const p = progressRef.current;
      const map = {
        boots: { lvl: p.upgrades.bootsLevel, costs: [90, 220, 480, 900], msg: 'Snelle Laarzen verbeterd!' },
        backpack: { lvl: p.upgrades.backpackLevel, costs: [100, 260, 560, 1050], msg: 'Rugzak uitgebreid (+15% bonus)!' },
        lantern: { lvl: p.upgrades.lanternLevel, costs: [85, 200, 420, 820], msg: 'Grotlantaarn straalt nu feller!' },
      }[kind];
      const cost = map.costs[map.lvl];
      if (!cost || p.coins < cost) return;
      sound.playUpgrade();
      updateProgress((prev) => ({
        ...prev,
        coins: prev.coins - cost,
        upgrades: {
          ...prev.upgrades,
          bootsLevel: kind === 'boots' ? prev.upgrades.bootsLevel + 1 : prev.upgrades.bootsLevel,
          backpackLevel: kind === 'backpack' ? prev.upgrades.backpackLevel + 1 : prev.upgrades.backpackLevel,
          lanternLevel: kind === 'lantern' ? prev.upgrades.lanternLevel + 1 : prev.upgrades.lanternLevel,
        },
      }));
      showToast(map.msg, 'emerald');
    },
    [showToast, updateProgress]
  );

  const handleBuyResource = useCallback(
    (res: ResourceId, amount: number, cost: number) => {
      if (progressRef.current.coins < cost) return;
      sound.playCoin();
      updateProgress((prev) => ({
        ...prev,
        coins: prev.coins - cost,
        inventory: { ...prev.inventory, [res]: (prev.inventory[res] || 0) + amount },
      }));
      showToast(`${amount}x ${RESOURCE_META[res].label} gekocht!`, 'emerald');
    },
    [showToast, updateProgress]
  );

  const handleEatFood = useCallback(
    (res: ResourceId) => {
      const meta = RESOURCE_META[res];
      if (!meta.healHp) return;
      if ((progressRef.current.inventory[res] || 0) <= 0) return;
      const pl = playerRef.current;
      if (pl.hp >= pl.maxHp) {
        showToast('Je hebt al volle HP!', 'sky');
        return;
      }
      const healed = Math.min(meta.healHp, pl.maxHp - pl.hp);
      pl.hp = Math.min(pl.maxHp, pl.hp + meta.healHp);
      setPlayerHp(Math.round(pl.hp));
      sound.playEat();
      spawnFloatingText(pl.x, pl.y - 36, `+${Math.round(healed)} HP`, '#4ade80', 1.1);
      updateProgress((prev) => ({
        ...prev,
        inventory: { ...prev.inventory, [res]: Math.max(0, (prev.inventory[res] || 0) - 1) },
      }));
    },
    [showToast, spawnFloatingText, updateProgress]
  );

  const tryTameAnimal = useCallback(() => {
    const pl = playerRef.current;
    if (parseZone(pl.zone).kind !== 'island') return false;
    let best: MobEntity | null = null;
    let bestDist = 96;
    for (const m of getZoneMobs(pl.zone)) {
      if (m.respawnAt > 0 || m.hostile || m.tamed) continue;
      const d = Math.hypot(m.x - pl.x, m.y - pl.y);
      if (d < bestDist) {
        bestDist = d;
        best = m;
      }
    }
    if (!best) return false;
    const food = ANIMAL_TAME_FOOD[best.kind];
    if (!food) return false;
    const has = progressRef.current.inventory[food] || 0;
    if (has <= 0) {
      sound.playError();
      showToast(`Koop eerst ${RESOURCE_META[food].label} in de winkel (Dieren & Eten)!`, 'rose');
      return true;
    }
    best.tamed = true;
    sound.playTame();
    spawnBurst(best.x, best.y - 10, '#fb7185', 14, 'spark');
    spawnFloatingText(best.x, best.y - 26, `Getamd!`, '#fda4af', 1.15);
    updateProgress((prev) => ({
      ...prev,
      xp: prev.xp + 20,
      inventory: { ...prev.inventory, [food]: Math.max(0, (prev.inventory[food] || 0) - 1) },
    }));
    showToast(`${best.name} is nu getamd en volgt je!`, 'emerald');
    return true;
  }, [showToast, spawnBurst, spawnFloatingText, updateProgress]);

  const handleClaimQuest = useCallback(
    (questId: string) => {
      const found = getAllQuestStatuses(progressRef.current).find((s) => s.quest.id === questId);
      if (!found || !found.complete || found.claimed) return;
      sound.playQuestComplete();
      updateProgress((prev) => ({
        ...prev,
        coins: prev.coins + found.quest.rewardCoins,
        xp: prev.xp + found.quest.rewardXp,
        claimedQuests: [...prev.claimedQuests, questId],
        upgrades:
          questId === 'grand_finale'
            ? { ...prev.upgrades, hasCrown: true }
            : prev.upgrades,
        stats: {
          ...prev.stats,
          totalCoinsEarned: prev.stats.totalCoinsEarned + found.quest.rewardCoins,
        },
      }));
      spawnFloatingText(
        playerRef.current.x,
        playerRef.current.y - 24,
        `+${found.quest.rewardCoins} munten`,
        '#fde047',
        1.25
      );
      showToast(`Missie voltooid: ${found.quest.title}!`, 'emerald');
    },
    [showToast, spawnFloatingText, updateProgress]
  );

  // Mine hit logic (BLOCKS rock/ore mining until player buys Wooden Pickaxe on Island 1!)
  const applyMineHit = useCallback(
    (node: WorldNode) => {
      const now = Date.now();
      if (node.depletedUntil > now) return;
      const pl = playerRef.current;
      const prog = progressRef.current;
      const isTree = node.kind.startsWith('tree_');
      const isChest = node.kind === 'chest' || node.kind === 'grand_chest';

      // Require buying a pickaxe before mining any stone or ore!
      if (!isTree && !isChest && prog.upgrades.pickaxeTier < 0) {
        sound.playError();
        showToast('Koop eerst een Houten Pikhouweel in de winkel (3 hout + 15 munten)!', 'rose');
        spawnFloatingText(node.x, node.y, 'Pikhouweel nodig!', '#fda4af', 1.0);
        return;
      }

      // Hard rule: Purple Amethyst (Island 12) can ONLY be broken with an Emerald Pickaxe (tier 5) or higher!
      if (node.kind === 'amethyst' && prog.upgrades.pickaxeTier < 5) {
        sound.playError();
        showToast('Je hebt een Emerald Pikhouweel nodig voor Paars Amethist!', 'rose');
        spawnFloatingText(node.x, node.y, 'Emerald Pikhouweel nodig!', '#d8b4fe', 1.05);
        return;
      }

      const dmg = isTree
        ? prog.upgrades.axeTier >= 0
          ? AXE_TIERS[prog.upgrades.axeTier].damage
          : prog.upgrades.pickaxeTier >= 0
          ? Math.max(1.5, PICKAXE_TIERS[prog.upgrades.pickaxeTier].damage)
          : 1
        : isChest
        ? 1.5
        : PICKAXE_TIERS[prog.upgrades.pickaxeTier].damage;

      const isRare =
        node.kind === 'gold' ||
        node.kind === 'diamond' ||
        node.kind === 'ruby' ||
        node.kind === 'emerald' ||
        node.kind === 'amethyst' ||
        isChest;

      nodeFlashRef.current.set(node.id, 1);
      pl.shake = Math.min(8, isRare ? 6 : 3.5);
      pl.hitstop = 0.025;

      node.hp = Math.max(0, node.hp - dmg);
      const broke = node.hp <= 0;
      if (broke) {
        node.depletedUntil = isChest ? now + 999999999 : now + node.respawnMs;
      }

      if (isTree) sound.playHitWood();
      else sound.playHitStone(isRare);

      const particleColor = isTree
        ? node.kind === 'tree_cherry'
          ? '#f9a8d4'
          : '#52b788'
        : node.kind === 'gold'
        ? '#fbbf24'
        : node.kind === 'diamond'
        ? '#22d3ee'
        : node.kind === 'ruby'
        ? '#fb7185'
        : node.kind === 'emerald'
        ? '#34d399'
        : node.kind === 'amethyst'
        ? '#c084fc'
        : node.kind === 'iron'
        ? '#e6ccb2'
        : isChest
        ? '#fde047'
        : '#cbd5e1';

      spawnBurst(node.x, node.y, particleColor, broke ? (isChest ? 28 : 16) : 7, broke ? 'shard' : 'dust');

      if (broke) {
        sound.playBreak(isRare);
        const pz = parseZone(node.zone);
        const isl = getIslandConfig(pz.index);

        if (isChest) {
          sound.playChestOpen(node.kind === 'grand_chest');
          const coinsWon = isl.chestCoins || 150;
          spawnFloatingText(
            node.x,
            node.y,
            node.kind === 'grand_chest' ? `GROTE SCHAT! +${coinsWon} munten!` : `+${coinsWon} munten & buit!`,
            '#fde047',
            node.kind === 'grand_chest' ? 1.45 : 1.25
          );
          updateProgress((prev) => {
            const nextInv = { ...prev.inventory };
            for (const [k, v] of Object.entries(isl.chestLoot)) {
              const rid = k as ResourceId;
              nextInv[rid] = (nextInv[rid] || 0) + (v || 0);
            }
            return {
              ...prev,
              coins: prev.coins + coinsWon,
              xp: prev.xp + (node.kind === 'grand_chest' ? 1500 : 250),
              inventory: nextInv,
              openedChests: Array.from(new Set([...prev.openedChests, isl.index])),
              stats: {
                ...prev.stats,
                chestsOpened: prev.stats.chestsOpened + 1,
                totalCoinsEarned: prev.stats.totalCoinsEarned + coinsWon,
                openedGrandChest: prev.stats.openedGrandChest || node.kind === 'grand_chest',
              },
            };
          });
          showToast(
            node.kind === 'grand_chest'
              ? 'Je hebt de Grote Koningskist van Eiland 12 geopend!'
              : `Kist van ${isl.name} geopend!`,
            'gold'
          );
          return;
        }

        const amount = node.yieldMin + Math.floor(Math.random() * (node.yieldMax - node.yieldMin + 1));
        const res = node.resource as ResourceId;
        const meta = RESOURCE_META[res];
        if (res === 'gold' || res === 'diamond' || res === 'ruby' || res === 'emerald' || res === 'amethyst') {
          sound.playGemCollect(res);
        }
        spawnFloatingText(node.x, node.y, `+${amount} ${meta.label}`, meta.accent, isRare ? 1.2 : 1.0);
        updateProgress((prev) => {
          const nextStats = { ...prev.stats };
          if (res === 'wood') nextStats.woodGathered += amount;
          if (res === 'stone') nextStats.stoneMined += amount;
          if (pz.kind === 'cave') nextStats.caveMined += amount;
          if (res === 'diamond' || res === 'ruby' || res === 'emerald' || res === 'amethyst') nextStats.rareMined += amount;
          const xpGain =
            res === 'amethyst'
              ? 95
              : res === 'emerald'
              ? 65
              : res === 'ruby'
              ? 50
              : res === 'diamond'
              ? 38
              : res === 'gold'
              ? 26
              : res === 'iron'
              ? 16
              : res === 'coal'
              ? 10
              : 8;
          return {
            ...prev,
            xp: prev.xp + xpGain,
            inventory: { ...prev.inventory, [res]: (prev.inventory[res] || 0) + amount },
            stats: nextStats,
          };
        });
      } else {
        spawnFloatingText(node.x, node.y, `-${Number.isInteger(dmg) ? dmg : dmg.toFixed(1)}`, '#f8fafc', 0.82);
      }

      if (!isChest && wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({ type: 'mine', nodeId: node.id, damage: dmg }));
      }
    },
    [showToast, spawnBurst, spawnFloatingText, updateProgress]
  );

  const applyMobHit = useCallback(
    (mob: MobEntity) => {
      if (mob.respawnAt > 0) return;
      const prog = progressRef.current;
      const pl = playerRef.current;
      const dmg = prog.upgrades.swordTier >= 0 ? SWORD_TIERS[prog.upgrades.swordTier].damage : 4;
      mob.hp = Math.max(0, mob.hp - dmg);
      mob.hitFlash = 1;
      pl.shake = Math.min(7, mob.hostile ? 5.5 : 3);
      pl.hitstop = 0.025;

      // Knockback mob away from player (boss has heavy knockback resistance)
      const dx = mob.x - pl.x;
      const dy = mob.y - pl.y;
      const len = Math.max(1, Math.hypot(dx, dy));
      const kb = mob.kind === 'boss' ? 85 : mob.hostile ? 220 : 180;
      mob.vx = (dx / len) * kb;
      mob.vy = (dy / len) * kb;

      sound.playSwordSwing();
      sound.playMobHit(mob.hostile);
      spawnBurst(
        mob.x,
        mob.y,
        mob.kind === 'boss' ? '#c084fc' : mob.hostile ? '#f87171' : '#fef3c7',
        mob.hp <= 0 ? (mob.kind === 'boss' ? 36 : 16) : 7,
        'shard'
      );

      if (mob.hp <= 0) {
        mob.respawnAt = Date.now() + (mob.kind === 'boss' ? 90000 : mob.hostile ? 22000 : 16000);
        sound.playMobDefeat(mob.hostile);
        if (mob.kind === 'boss') {
          sound.playGemCollect('amethyst');
          showToast('EINDBAAS VERSLAGEN! +8.500 munten & +6 Amethist!', 'gold');
        }
        const dropText = mob.dropResource && mob.dropQty ? ` +${mob.dropQty} ${RESOURCE_META[mob.dropResource].label}` : '';
        spawnFloatingText(
          mob.x,
          mob.y,
          mob.kind === 'boss' ? `EINDBAAS! +${mob.coinReward}m${dropText}` : `+${mob.coinReward} munten${dropText}`,
          mob.kind === 'boss' ? '#e879f9' : '#fde047',
          mob.kind === 'boss' ? 1.45 : 1.12
        );
        updateProgress((prev) => {
          const nextInv = { ...prev.inventory };
          if (mob.dropResource && mob.dropQty) {
            nextInv[mob.dropResource] = (nextInv[mob.dropResource] || 0) + mob.dropQty;
          }
          return {
            ...prev,
            coins: prev.coins + mob.coinReward,
            xp: prev.xp + mob.xpReward,
            inventory: nextInv,
            stats: {
              ...prev.stats,
              totalCoinsEarned: prev.stats.totalCoinsEarned + mob.coinReward,
              mobsDefeated: (prev.stats.mobsDefeated || 0) + 1,
            },
          };
        });
      } else {
        spawnFloatingText(mob.x, mob.y, `-${dmg}`, mob.hostile ? '#fda4af' : '#f8fafc', 0.9);
      }
    },
    [showToast, spawnBurst, spawnFloatingText, updateProgress]
  );

  const triggerMine = useCallback((explicitNode?: WorldNode, explicitMob?: MobEntity) => {
    const pl = playerRef.current;
    if (pl.miningCooldown > 0) return;

    let targetMob = explicitMob || null;
    if (!targetMob && !explicitNode) {
      let bestMobDist = 92;
      for (const m of getZoneMobs(pl.zone)) {
        if (m.respawnAt > 0) continue;
        const d = Math.hypot(m.x - pl.x, m.y - pl.y) - m.radius;
        if (d < bestMobDist) {
          bestMobDist = d;
          targetMob = m;
        }
      }
    }

    let targetNode = explicitNode || null;
    if (!targetMob && !targetNode) {
      const now = Date.now();
      let bestDist = 96;
      for (const n of nodesRef.current) {
        if (n.zone !== pl.zone || n.depletedUntil > now) continue;
        if ((n.kind === 'chest' || n.kind === 'grand_chest') && progressRef.current.openedChests.includes(parseZone(n.zone).index)) {
          continue;
        }
        const d = Math.hypot(n.x - pl.x, n.y - pl.y) - n.radius;
        if (d < bestDist) {
          bestDist = d;
          targetNode = n;
        }
      }
    }

    const prog = progressRef.current;
    const isTreeTarget = Boolean(targetNode && targetNode.kind.startsWith('tree_'));
    const activeToolDef = targetMob
      ? prog.upgrades.swordTier >= 0
        ? SWORD_TIERS[prog.upgrades.swordTier]
        : null
      : isTreeTarget
      ? prog.upgrades.axeTier >= 0
        ? AXE_TIERS[prog.upgrades.axeTier]
        : prog.upgrades.pickaxeTier >= 0
        ? PICKAXE_TIERS[prog.upgrades.pickaxeTier]
        : null
      : prog.upgrades.pickaxeTier >= 0
      ? PICKAXE_TIERS[prog.upgrades.pickaxeTier]
      : null;

    // Progressively faster swings from Wood -> Stone -> Iron -> Gold -> Diamond -> Emerald -> Amethyst!
    const swingDur = activeToolDef ? activeToolDef.swingDuration : 0.36;
    const swingCd = activeToolDef ? activeToolDef.swingCooldown : 0.42;

    pl.miningDuration = swingDur;
    pl.miningTimer = swingDur;
    pl.miningCooldown = swingCd;
    pl.miningHitApplied = false;
    pl.miningTargetId = targetNode ? targetNode.id : null;
    pl.miningTargetMobId = targetMob ? targetMob.id : null;

    if (targetMob) {
      pl.activeTool = 'sword';
      const dx = targetMob.x - pl.x;
      const dy = targetMob.y - pl.y;
      if (Math.abs(dx) > Math.abs(dy)) pl.dir = dx >= 0 ? 'right' : 'left';
      else pl.dir = dy >= 0 ? 'down' : 'up';
    } else if (targetNode) {
      pl.activeTool = isTreeTarget ? 'axe' : 'pickaxe';
      const dx = targetNode.x - pl.x;
      const dy = targetNode.y - pl.y;
      if (Math.abs(dx) > Math.abs(dy)) pl.dir = dx >= 0 ? 'right' : 'left';
      else pl.dir = dy >= 0 ? 'down' : 'up';
    }
  }, []);

  // WebSocket Live Online Multiplayer (authenticated verified email accounts)
  useEffect(() => {
    if (!authToken) {
      setConnected(false);
      remotePlayersRef.current.clear();
      setRemoteList([]);
      setOnlineCount(1);
      return;
    }

    let closedByCleanup = false;
    let reconnectTimer: number | null = null;

    const connect = () => {
      const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${proto}//${window.location.host}/ws`);
      wsRef.current = ws;

      ws.addEventListener('open', () => {
        setConnected(true);
        const p = progressRef.current;
        const pl = playerRef.current;
        ws.send(
          JSON.stringify({
            type: 'join',
            authToken,
            room: p.room,
            name: p.name,
            color: p.color,
            zone: pl.zone,
            x: pl.x,
            y: pl.y,
            dir: pl.dir,
            sailing: false,
            pickaxeTier: p.upgrades.pickaxeTier,
            level: getLevelFromXp(p.xp).level,
            hatCrown: p.upgrades.hasCrown,
            skinId: p.equippedSkin || 'classic',
          })
        );
      });

      ws.addEventListener('message', (ev) => {
        let msg: Record<string, unknown>;
        try {
          msg = JSON.parse(String(ev.data));
        } catch {
          return;
        }

        if (msg.type === 'init') {
          localIdRef.current = String(msg.playerId || '');
          const map = remotePlayersRef.current;
          map.clear();
          const players = Array.isArray(msg.players) ? (msg.players as RemotePlayer[]) : [];
          for (const rp of players) {
            map.set(rp.id, { ...rp, walkPhase: 0, renderX: rp.x, renderY: rp.y });
          }
          const deltas = Array.isArray(msg.nodeDeltas)
            ? (msg.nodeDeltas as Array<{ id: string; hp: number; depletedUntil: number }>)
            : [];
          const dMap = new Map(deltas.map((d) => [d.id, d]));
          for (const n of nodesRef.current) {
            const d = dMap.get(n.id);
            if (d) {
              n.hp = d.hp;
              n.depletedUntil = d.depletedUntil;
            }
          }
          if (Array.isArray(msg.chat)) setChatMessages(msg.chat as ChatMessage[]);
          setOnlineCount(map.size + 1);
          setRemoteList(Array.from(map.values()));
          return;
        }

        if (msg.type === 'player:join' || msg.type === 'player:update') {
          const rp = msg.player as RemotePlayer;
          if (!rp || rp.id === localIdRef.current) return;
          const existing = remotePlayersRef.current.get(rp.id);
          if (existing) Object.assign(existing, rp);
          else remotePlayersRef.current.set(rp.id, { ...rp, walkPhase: 0, renderX: rp.x, renderY: rp.y });
          setOnlineCount(remotePlayersRef.current.size + 1);
          if (msg.type === 'player:join') setRemoteList(Array.from(remotePlayersRef.current.values()));
          return;
        }

        if (msg.type === 'player:leave') {
          remotePlayersRef.current.delete(String(msg.id || ''));
          setOnlineCount(remotePlayersRef.current.size + 1);
          setRemoteList(Array.from(remotePlayersRef.current.values()));
          return;
        }

        if (msg.type === 'node:update') {
          if (msg.by === localIdRef.current) return;
          const node = nodesRef.current.find((n) => n.id === String(msg.nodeId || ''));
          if (node && node.kind !== 'chest' && node.kind !== 'grand_chest') {
            node.hp = Number(msg.hp) || 0;
            node.depletedUntil = Number(msg.depletedUntil) || 0;
            nodeFlashRef.current.set(node.id, 0.8);
          }
          return;
        }

        if (msg.type === 'nodes:respawn') {
          const idSet = new Set(Array.isArray(msg.nodeIds) ? (msg.nodeIds as string[]) : []);
          for (const n of nodesRef.current) {
            if (idSet.has(n.id)) {
              n.depletedUntil = 0;
              n.hp = n.maxHp;
            }
          }
          return;
        }

        if (msg.type === 'chat') {
          const cm = msg.message as ChatMessage;
          if (!cm) return;
          setChatMessages((prev) => (prev.some((x) => x.id === cm.id) ? prev : [...prev.slice(-24), cm]));
          if (cm.playerId === localIdRef.current) {
            playerRef.current.localChat = cm.text;
            playerRef.current.localChatAt = Date.now();
          } else {
            const rp = remotePlayersRef.current.get(cm.playerId);
            if (rp) {
              rp.lastMessage = cm.text;
              rp.lastMessageAt = Date.now();
            }
          }
        }
      });

      ws.addEventListener('close', () => {
        setConnected(false);
        if (!closedByCleanup) reconnectTimer = window.setTimeout(connect, 2200);
      });
      ws.addEventListener('error', () => ws.close());
    };

    connect();
    const syncTimer = window.setInterval(() => {
      const ws = wsRef.current;
      if (!ws || ws.readyState !== WebSocket.OPEN) return;
      const pl = playerRef.current;
      const p = progressRef.current;
      ws.send(
        JSON.stringify({
          type: 'move',
          name: p.name,
          color: p.color,
          zone: pl.zone,
          x: Math.round(pl.x),
          y: Math.round(pl.y),
          vx: Math.round(pl.vx),
          vy: Math.round(pl.vy),
          dir: pl.dir,
          walking: pl.walking,
          mining: pl.miningTimer > 0,
          sailing: voyageRef.current,
          pickaxeTier: p.upgrades.pickaxeTier,
          level: getLevelFromXp(p.xp).level,
          hatCrown: p.upgrades.hasCrown,
          skinId: p.equippedSkin || 'classic',
        })
      );
    }, 70);

    return () => {
      closedByCleanup = true;
      window.clearInterval(syncTimer);
      if (reconnectTimer) window.clearTimeout(reconnectTimer);
      wsRef.current?.close();
    };
  }, [authToken]);

  const handleSaveProfile = useCallback(
    (newName: string, newColor: string, newRoom: string) => {
      const roomChanged = newRoom !== progressRef.current.room;
      updateProgress((prev) => ({ ...prev, name: newName, color: newColor, room: newRoom }));
      if (roomChanged && wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        const pl = playerRef.current;
        const p = progressRef.current;
        wsRef.current.send(
          JSON.stringify({
            type: 'join',
            authToken: authTokenRef.current,
            room: newRoom,
            name: newName,
            color: newColor,
            zone: pl.zone,
            x: pl.x,
            y: pl.y,
            dir: pl.dir,
            sailing: false,
            pickaxeTier: p.upgrades.pickaxeTier,
            level: getLevelFromXp(p.xp).level,
            hatCrown: p.upgrades.hasCrown,
            skinId: p.equippedSkin || 'classic',
          })
        );
      }
      showToast('Profiel bijgewerkt!', 'sky');
    },
    [showToast, updateProgress]
  );

  const sendChat = useCallback((text: string) => {
    const clean = text.trim().slice(0, 110);
    if (!clean) return;
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'chat', text: clean }));
    } else {
      setChatMessages((prev) => [
        ...prev.slice(-24),
        { id: `loc_${Date.now()}`, playerId: 'local', name: progressRef.current.name, color: progressRef.current.color, text: clean, ts: Date.now() },
      ]);
      playerRef.current.localChat = clean;
      playerRef.current.localChatAt = Date.now();
    }
    setChatInput('');
  }, []);

  // Keyboard bindings
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') {
        if (e.key === 'Escape') {
          setChatOpen(false);
          (e.target as HTMLElement).blur();
        }
        return;
      }
      sound.unlock();
      const k = e.key.toLowerCase();
      keysRef.current.add(k);

      if (k === 'escape') {
        setModal('none');
        setChatOpen(false);
        return;
      }
      if (!started || voyageRef.current) return;

      if (k === 'q') {
        setModal((m) => (m === 'quests' ? 'none' : 'quests'));
        return;
      }
      if (k === 'b') {
        setModal((m) => (m === 'shop' ? 'none' : 'shop'));
        return;
      }
      if (k === 'm') {
        setModal((m) => (m === 'travel' ? 'none' : 'travel'));
        return;
      }
      if (k === 'enter') {
        e.preventDefault();
        setChatOpen(true);
        window.setTimeout(() => chatInputRef.current?.focus(), 0);
        return;
      }
      if (modalRef.current !== 'none') return;

      if (k === 'f') {
        tryTameAnimal();
        return;
      }
      if (k === ' ') {
        e.preventDefault();
        triggerMine();
        return;
      }
      if (k === 'e') {
        const pl = playerRef.current;
        const pz = parseZone(pl.zone);
        const isl = getIslandConfig(pz.index);
        const lm = getIslandLandmarks(isl);

        if (pz.kind === 'island') {
          if (Math.hypot(pl.x - lm.caveX, pl.y - lm.caveY) < 110) {
            toggleCave();
            return;
          }
          if (Math.hypot(pl.x - lm.shopX, pl.y - lm.shopY) < 120) {
            setModal('shop');
            return;
          }
          if (Math.hypot(pl.x - lm.captainX, pl.y - lm.captainY) < 115) {
            setModal('captain');
            return;
          }
        } else if (Math.hypot(pl.x - lm.caveExitX, pl.y - lm.caveExitY) < 110) {
          toggleCave();
          return;
        }
        triggerMine();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => keysRef.current.delete(e.key.toLowerCase());
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [started, toggleCave, triggerMine, tryTameAnimal]);

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseWorldRef.current.screenX = e.clientX - rect.left;
    mouseWorldRef.current.screenY = e.clientY - rect.top;
    mouseWorldRef.current.active = true;
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    sound.unlock();
    if (!started || modalRef.current !== 'none' || voyageRef.current || e.button !== 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pl = playerRef.current;
    const wx = e.clientX - rect.left + pl.camX - rect.width / 2;
    const wy = e.clientY - rect.top + pl.camY - rect.height / 2;

    const pz = parseZone(pl.zone);
    const isl = getIslandConfig(pz.index);
    const lm = getIslandLandmarks(isl);

    if (pz.kind === 'island') {
      if (Math.hypot(wx - lm.captainX, wy - (lm.captainY - 12)) < 58) {
        if (Math.hypot(pl.x - lm.captainX, pl.y - lm.captainY) < 125) setModal('captain');
        else pl.moveTarget = { x: lm.captainX - 42, y: lm.captainY };
        return;
      }
      if (Math.hypot(wx - lm.shopX, wy - lm.shopY) < 92) {
        if (Math.hypot(pl.x - lm.shopX, pl.y - lm.shopY) < 130) setModal('shop');
        else pl.moveTarget = { x: lm.shopX, y: lm.shopY + 46 };
        return;
      }
      if (Math.hypot(wx - lm.caveX, wy - lm.caveY) < 88) {
        if (Math.hypot(pl.x - lm.caveX, pl.y - lm.caveY) < 120) toggleCave();
        else pl.moveTarget = { x: lm.caveX, y: lm.caveY + 45 };
        return;
      }
    } else if (Math.hypot(wx - lm.caveExitX, wy - lm.caveExitY) < 90) {
      if (Math.hypot(pl.x - lm.caveExitX, pl.y - lm.caveExitY) < 115) toggleCave();
      else pl.moveTarget = { x: lm.caveExitX, y: lm.caveExitY };
      return;
    }

    // Click mob to attack!
    for (const m of getZoneMobs(pl.zone)) {
      if (m.respawnAt > 0) continue;
      if (Math.hypot(wx - m.x, wy - (m.y - 10)) < m.radius + 24) {
        if (Math.hypot(pl.x - m.x, pl.y - m.y) - m.radius < 88) triggerMine(undefined, m);
        else pl.moveTarget = { x: m.x, y: m.y, mobId: m.id };
        return;
      }
    }

    // Click mineable node
    const now = Date.now();
    for (const n of nodesRef.current) {
      if (n.zone !== pl.zone || n.depletedUntil > now) continue;
      if ((n.kind === 'chest' || n.kind === 'grand_chest') && progressRef.current.openedChests.includes(isl.index)) {
        continue;
      }
      if (Math.hypot(wx - n.x, wy - (n.y - 12)) < n.radius + 22) {
        if (Math.hypot(pl.x - n.x, pl.y - n.y) - n.radius < 84) triggerMine(n);
        else pl.moveTarget = { x: n.x, y: n.y, nodeId: n.id };
        return;
      }
    }

    pl.moveTarget = { x: wx, y: wy };
  };

  // Seed ambient particles
  useEffect(() => {
    const motes = [];
    for (let i = 0; i < 48; i++) {
      motes.push({
        x: Math.random() * 1400,
        y: Math.random() * 900,
        vx: (Math.random() - 0.5) * 20,
        vy: (Math.random() - 0.5) * 16,
        s: 2 + Math.random() * 2.5,
        a: 0.25 + Math.random() * 0.45,
        p: Math.random() * 10,
      });
    }
    ambientMotesRef.current = motes;
  }, []);

  // Main 60fps Game Loop
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    let elapsed = 0;
    let hudTimer = 0;
    let localRespawnTimer = 0;
    let lastPromptKey = '';

    const tick = (nowTs: number) => {
      rafId = requestAnimationFrame(tick);
      const rawDt = Math.min(0.05, (nowTs - lastTs) / 1000);
      lastTs = nowTs;
      elapsed += rawDt;

      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const vw = canvas.clientWidth;
      const vh = canvas.clientHeight;
      if (canvas.width !== Math.round(vw * dpr) || canvas.height !== Math.round(vh * dpr)) {
        canvas.width = Math.round(vw * dpr);
        canvas.height = Math.round(vh * dpr);
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const pl = playerRef.current;
      const prog = progressRef.current;
      const pz = parseZone(pl.zone);
      const isl = getIslandConfig(pz.index);
      const lm = getIslandLandmarks(isl);

      if (pl.hitstop > 0) pl.hitstop = Math.max(0, pl.hitstop - rawDt);
      const dt = pl.hitstop > 0 ? rawDt * 0.15 : rawDt;

      localRespawnTimer += rawDt;
      if (localRespawnTimer > 1) {
        localRespawnTimer = 0;
        const nowMs = Date.now();
        for (const n of nodesRef.current) {
          if (n.kind === 'chest' || n.kind === 'grand_chest') continue;
          if (n.depletedUntil > 0 && nowMs >= n.depletedUntil) {
            n.depletedUntil = 0;
            n.hp = n.maxHp;
          }
        }
      }

      let ix = 0;
      let iy = 0;
      if (started && modalRef.current === 'none' && !chatOpenRef.current && !voyageRef.current) {
        const keys = keysRef.current;
        if (keys.has('w') || keys.has('arrowup')) iy -= 1;
        if (keys.has('s') || keys.has('arrowdown')) iy += 1;
        if (keys.has('a') || keys.has('arrowleft')) ix -= 1;
        if (keys.has('d') || keys.has('arrowright')) ix += 1;
        if (joystickRef.current.active) {
          ix += joystickRef.current.dx;
          iy += joystickRef.current.dy;
        }
        if (Math.hypot(ix, iy) > 0.08) {
          pl.moveTarget = null;
        } else if (pl.moveTarget) {
          const dx = pl.moveTarget.x - pl.x;
          const dy = pl.moveTarget.y - pl.y;
          const dist = Math.hypot(dx, dy);
          if (pl.moveTarget.mobId) {
            const targetMob = getZoneMobs(pl.zone).find((m) => m.id === pl.moveTarget?.mobId);
            if (!targetMob || targetMob.respawnAt > 0) {
              pl.moveTarget = null;
            } else {
              const mdx = targetMob.x - pl.x;
              const mdy = targetMob.y - pl.y;
              const mdist = Math.hypot(mdx, mdy);
              if (mdist - targetMob.radius < 74) {
                pl.moveTarget = null;
                triggerMine(undefined, targetMob);
              } else {
                ix = mdx / mdist;
                iy = mdy / mdist;
              }
            }
          } else if (pl.moveTarget.nodeId) {
            const targetNode = nodesRef.current.find((n) => n.id === pl.moveTarget?.nodeId);
            if (!targetNode || targetNode.depletedUntil > Date.now()) {
              pl.moveTarget = null;
            } else if (dist - targetNode.radius < 74) {
              pl.moveTarget = null;
              triggerMine(targetNode);
            } else {
              ix = dx / dist;
              iy = dy / dist;
            }
          } else if (dist < 14) {
            pl.moveTarget = null;
          } else {
            ix = dx / dist;
            iy = dy / dist;
          }
        }
      }

      const len = Math.hypot(ix, iy);
      if (len > 1) {
        ix /= len;
        iy /= len;
      }

      const isSprinting = keysRef.current.has('shift');
      const baseSpeed = (210 + prog.upgrades.bootsLevel * 32) * (isSprinting ? 1.32 : 1);
      pl.vx += (ix * baseSpeed - pl.vx) * Math.min(1, 13 * dt);
      pl.vy += (iy * baseSpeed - pl.vy) * Math.min(1, 13 * dt);

      const speed = Math.hypot(pl.vx, pl.vy);
      pl.walking = speed > 18;
      if (len > 0.1) {
        if (Math.abs(ix) > Math.abs(iy)) pl.dir = ix > 0 ? 'right' : 'left';
        else pl.dir = iy > 0 ? 'down' : 'up';
      }

      if (pl.walking) {
        pl.walkPhase += dt * (isSprinting ? 14 : 10.5);
        pl.stepAccum += dt * speed;
        if (pl.stepAccum > 58) {
          pl.stepAccum = 0;
          const surf =
            pz.kind === 'cave'
              ? 'stone'
              : isOnIslandDock(pl.x, pl.y, isl)
              ? 'wood'
              : getIslandNormalizedDist(pl.x, pl.y, isl) > 0.83
              ? 'sand'
              : 'grass';
          sound.playStep(surf);
          particlesRef.current.push({
            x: pl.x - (pl.vx / Math.max(1, speed)) * 8,
            y: pl.y + 6,
            vx: -pl.vx * 0.12 + (Math.random() - 0.5) * 18,
            vy: -14 - Math.random() * 14,
            size: 3.8 + Math.random() * 2.5,
            color: surf === 'stone' ? '#94a3b8' : surf === 'sand' ? '#fde68a' : '#dcfce7',
            alpha: 0.52,
            life: 0.34,
            maxLife: 0.34,
            gravity: -15,
            kind: 'dust',
          });
        }
      } else {
        pl.walkPhase = 0;
      }

      const checkPos = (nx: number, ny: number) => {
        if (!isWalkableOnFoot(pl.zone, nx, ny)) return false;
        for (const pil of getCavePillars(pl.zone)) {
          if (Math.hypot((nx - pil.x) / (pil.rx + 12), (ny - pil.y) / (pil.ry + 10)) < 1) return false;
        }
        for (const pool of getCavePools(pl.zone)) {
          if (Math.hypot((nx - pool.x) / (pool.rx + 8), (ny - pool.y) / (pool.ry + 6)) < 1) return false;
        }
        return true;
      };

      const nextX = pl.x + pl.vx * dt;
      if (checkPos(nextX, pl.y)) pl.x = nextX;
      else pl.vx = 0;
      const nextY = pl.y + pl.vy * dt;
      if (checkPos(pl.x, nextY)) pl.y = nextY;
      else pl.vy = 0;

      if (pl.miningCooldown > 0) pl.miningCooldown = Math.max(0, pl.miningCooldown - dt);
      if (pl.miningTimer > 0) {
        pl.miningTimer = Math.max(0, pl.miningTimer - dt);
        const swingProg = 1 - pl.miningTimer / pl.miningDuration;
        if (!pl.miningHitApplied && swingProg >= 0.45) {
          pl.miningHitApplied = true;
          if (pl.miningTargetMobId) {
            const mob = getZoneMobs(pl.zone).find((m) => m.id === pl.miningTargetMobId);
            if (mob && mob.respawnAt === 0) applyMobHit(mob);
          } else if (pl.miningTargetId) {
            const node = nodesRef.current.find((n) => n.id === pl.miningTargetId);
            if (node && node.zone === pl.zone) applyMineHit(node);
          } else {
            sound.playSwordSwing();
          }
        }
      }

      // Step animated mobs (animals outside, dangerous hostile monsters inside caves!)
      if (pl.hurtFlash > 0) pl.hurtFlash = Math.max(0, pl.hurtFlash - dt * 3.5);
      if (pl.hurtInvuln > 0) pl.hurtInvuln = Math.max(0, pl.hurtInvuln - dt);
      if (started && !voyageRef.current && modalRef.current === 'none') {
        const nowMobMs = Date.now();
        const mobStep = stepMobs(getZoneMobs(pl.zone), dt, nowMobMs, pl.x, pl.y, pl.zone);
        if (mobStep.hitDamage > 0 && pl.hurtInvuln <= 0) {
          pl.hp = Math.max(0, pl.hp - mobStep.hitDamage);
          pl.hurtFlash = 1;
          pl.hurtInvuln = 0.85;
          pl.lastHurtAt = nowMobMs;
          pl.shake = 7;
          sound.playPlayerHurt();
          spawnFloatingText(pl.x, pl.y - 30, `-${mobStep.hitDamage} HP`, '#fb7185', 1.1);
          setPlayerHp(Math.round(pl.hp));
          if (pl.hp <= 0) {
            pl.hp = pl.maxHp;
            setPlayerHp(pl.maxHp);
            pl.zone = isl.id;
            pl.x = lm.spawnX;
            pl.y = lm.spawnY;
            pl.camX = lm.spawnX;
            pl.camY = lm.spawnY;
            pl.moveTarget = null;
            setZone(isl.id);
            showToast('Je werd verslagen in de grot! Veilig terug op het eiland (spullen behouden).', 'rose');
          }
        } else if (pl.hp < pl.maxHp && nowMobMs - pl.lastHurtAt > 4000) {
          const nextHp = Math.min(pl.maxHp, pl.hp + dt * 4);
          if (Math.round(nextHp) !== Math.round(pl.hp)) setPlayerHp(Math.round(nextHp));
          pl.hp = nextHp;
        }
        const activeBoss = getZoneMobs(pl.zone).find((m) => m.kind === 'boss' && m.respawnAt === 0);
        const nextBossKey = activeBoss ? `${activeBoss.id}:${Math.ceil(activeBoss.hp)}` : '';
        if (nextBossKey !== bossHudKeyRef.current) {
          bossHudKeyRef.current = nextBossKey;
          setBossHud(activeBoss ? { name: activeBoss.name, hp: Math.ceil(activeBoss.hp), maxHp: activeBoss.maxHp } : null);
        }
      } else if (bossHudKeyRef.current !== '') {
        bossHudKeyRef.current = '';
        setBossHud(null);
      }

      const camTargetX = started ? pl.x : lm.spawnX + Math.sin(elapsed * 0.25) * 90;
      const camTargetY = started ? pl.y - 12 : lm.spawnY - 40 + Math.cos(elapsed * 0.22) * 35;
      pl.camX += (camTargetX - pl.camX) * Math.min(1, 7 * rawDt);
      pl.camY += (camTargetY - pl.camY) * Math.min(1, 7 * rawDt);

      for (const [id, val] of nodeFlashRef.current) {
        if (val <= rawDt * 4) nodeFlashRef.current.delete(id);
        else nodeFlashRef.current.set(id, val - rawDt * 4);
      }

      for (let i = particlesRef.current.length - 1; i >= 0; i--) {
        const pt = particlesRef.current[i];
        pt.life -= rawDt;
        if (pt.life <= 0) {
          particlesRef.current.splice(i, 1);
          continue;
        }
        pt.vy += pt.gravity * rawDt;
        pt.x += pt.vx * rawDt;
        pt.y += pt.vy * rawDt;
        pt.alpha = Math.min(1, (pt.life / pt.maxLife) * 1.15);
      }
      for (let i = floatingTextsRef.current.length - 1; i >= 0; i--) {
        const ft = floatingTextsRef.current[i];
        ft.life -= rawDt;
        if (ft.life <= 0) {
          floatingTextsRef.current.splice(i, 1);
          continue;
        }
        ft.y += ft.vy * rawDt;
        ft.vy *= 0.94;
      }

      for (const rp of remotePlayersRef.current.values()) {
        rp.renderX += (rp.x - rp.renderX) * Math.min(1, 10 * rawDt);
        rp.renderY += (rp.y - rp.renderY) * Math.min(1, 10 * rawDt);
        if (rp.walking) rp.walkPhase += rawDt * 10.5;
      }

      mouseWorldRef.current.x = mouseWorldRef.current.screenX + pl.camX - vw / 2;
      mouseWorldRef.current.y = mouseWorldRef.current.screenY + pl.camY - vh / 2;
      let hoveredId: string | null = null;
      if (mouseWorldRef.current.active && started && modalRef.current === 'none') {
        const nowMs = Date.now();
        for (const n of nodesRef.current) {
          if (n.zone !== pl.zone || n.depletedUntil > nowMs) continue;
          if ((n.kind === 'chest' || n.kind === 'grand_chest') && prog.openedChests.includes(isl.index)) continue;
          if (Math.hypot(mouseWorldRef.current.x - n.x, mouseWorldRef.current.y - (n.y - 12)) < n.radius + 16) {
            hoveredId = n.id;
            break;
          }
        }
      }
      pl.hoveredNodeId = hoveredId;

      hudTimer += rawDt;
      if (hudTimer >= 0.08) {
        hudTimer = 0;
        let nextPrompt: InteractPrompt | null = null;
        if (started && modalRef.current === 'none' && !voyageRef.current) {
          if (pz.kind === 'island') {
            if (Math.hypot(pl.x - lm.caveX, pl.y - lm.caveY) < 110) {
              nextPrompt = { label: `Grot van ${isl.name} ingaan`, keyLabel: 'E', action: toggleCave };
            } else if (Math.hypot(pl.x - lm.shopX, pl.y - lm.shopY) < 120) {
              nextPrompt = { label: `Winkel van ${isl.merchantName} openen`, keyLabel: 'E', action: () => setModal('shop') };
            } else if (Math.hypot(pl.x - lm.captainX, pl.y - lm.captainY) < 115) {
              nextPrompt = { label: `Praat met ${isl.captainName}`, keyLabel: 'E', action: () => setModal('captain') };
            } else {
              for (const m of getZoneMobs(pl.zone)) {
                if (m.respawnAt === 0 && !m.hostile && !m.tamed && Math.hypot(m.x - pl.x, m.y - pl.y) < 92) {
                  const food = ANIMAL_TAME_FOOD[m.kind];
                  if (food) {
                    nextPrompt = {
                      label: `Tam ${m.name} (1 ${RESOURCE_META[food].label})`,
                      keyLabel: 'F',
                      action: () => {
                        tryTameAnimal();
                      },
                    };
                  }
                  break;
                }
              }
            }
          } else if (Math.hypot(pl.x - lm.caveExitX, pl.y - lm.caveExitY) < 110) {
            nextPrompt = { label: `Terug naar ${isl.name}`, keyLabel: 'E', action: toggleCave };
          }
        }
        const pk = nextPrompt ? `${nextPrompt.keyLabel}:${nextPrompt.label}` : '';
        if (pk !== lastPromptKey) {
          lastPromptKey = pk;
          setPrompt(nextPrompt);
        }
      }

      // === RENDER SCENE ===
      const shakeX = pl.shake > 0 ? (Math.random() - 0.5) * pl.shake * 2 : 0;
      const shakeY = pl.shake > 0 ? (Math.random() - 0.5) * pl.shake * 2 : 0;
      if (pl.shake > 0) pl.shake = Math.max(0, pl.shake - rawDt * 26);

      const camLeft = pl.camX - vw / 2 + shakeX;
      const camTop = pl.camY - vh / 2 + shakeY;

      ctx.save();
      ctx.translate(-camLeft, -camTop);

      const pillars = getCavePillars(pl.zone);
      const torches = getCaveTorches(pl.zone);
      const pools = getCavePools(pl.zone);

      if (pz.kind === 'island') {
        drawIslandOcean(ctx, camLeft, camTop, vw, vh, isl, elapsed);
        drawSingleIsland(ctx, isl, elapsed);
        drawDecor(ctx, getDecor(pl.zone), elapsed);
        drawCavePortal(ctx, lm.caveX, lm.caveY, false, isl.caveAccent, `Grot · Eiland ${isl.index}`, elapsed);
      } else {
        drawCaveZone(ctx, isl, torches, pools, elapsed);
        drawDecor(ctx, getDecor(pl.zone), elapsed);
        drawCavePortal(ctx, lm.caveExitX, lm.caveExitY, true, isl.caveAccent, 'Uitgang naar boven', elapsed);
        for (const t of torches) drawTorchProp(ctx, t, elapsed);
      }

      // Y-sorted render queue
      const nowMs = Date.now();
      const renderables: Array<{ y: number; draw: () => void }> = [];

      if (pz.kind === 'island') {
        renderables.push({
          y: lm.shopY + 12,
          draw: () => drawShopStall(ctx, lm.shopX, lm.shopY, isl.merchantName, elapsed),
        });
        renderables.push({
          y: lm.captainY,
          draw: () => drawCaptainNpc(ctx, lm.captainX, lm.captainY, isl.captainName, elapsed),
        });
      }

      for (const pil of pillars) {
        renderables.push({ y: pil.y + pil.ry * 0.4, draw: () => drawPillar(ctx, pil) });
      }

      for (const node of nodesRef.current) {
        if (node.zone !== pl.zone || node.depletedUntil > nowMs) continue;
        if ((node.kind === 'chest' || node.kind === 'grand_chest') && prog.openedChests.includes(isl.index)) continue;
        if (node.x + 120 < camLeft || node.x - 120 > camLeft + vw || node.y + 120 < camTop || node.y - 140 > camTop + vh) continue;
        renderables.push({
          y: node.y,
          draw: () => drawWorldNode(ctx, node, elapsed, nodeFlashRef.current.get(node.id) || 0, node.id === pl.hoveredNodeId),
        });
      }

      for (const rp of remotePlayersRef.current.values()) {
        if (rp.zone !== pl.zone) continue;
        renderables.push({
          y: rp.renderY,
          draw: () =>
            drawCharacter(ctx, {
              x: rp.renderX,
              y: rp.renderY,
              vx: rp.vx,
              vy: rp.vy,
              dir: rp.dir,
              walkPhase: rp.walkPhase,
              walking: rp.walking,
              sailing: false,
              miningProgress: rp.mining ? (elapsed * 4) % 1 : 0,
              color: rp.color,
              name: rp.name,
              pickaxeTier: rp.pickaxeTier,
              hatCrown: rp.hatCrown,
              skinId: rp.skinId,
              isLocal: false,
              time: elapsed,
              chatBubble: rp.lastMessage,
              chatAge: rp.lastMessageAt ? nowMs - rp.lastMessageAt : 99999,
            }),
        });
      }

      for (const mob of getZoneMobs(pl.zone)) {
        if (mob.respawnAt > 0) continue;
        renderables.push({
          y: mob.y,
          draw: () => drawMob(ctx, mob, elapsed),
        });
      }

      const miningProgress = pl.miningTimer > 0 ? 1 - pl.miningTimer / pl.miningDuration : 0;
      renderables.push({
        y: pl.y,
        draw: () =>
          drawCharacter(ctx, {
            x: pl.x,
            y: pl.y,
            vx: pl.vx,
            vy: pl.vy,
            dir: pl.dir,
            walkPhase: pl.walkPhase,
            walking: pl.walking,
            sailing: false,
            miningProgress,
            color: prog.color,
            name: prog.name,
            pickaxeTier: prog.upgrades.pickaxeTier,
            axeTier: prog.upgrades.axeTier,
            swordTier: prog.upgrades.swordTier,
            activeTool: pl.activeTool,
            hurtFlash: pl.hurtFlash,
            hatCrown: prog.upgrades.hasCrown,
            skinId: prog.equippedSkin,
            isLocal: true,
            time: elapsed,
            chatBubble: pl.localChat,
            chatAge: nowMs - pl.localChatAt,
          }),
      });

      renderables.sort((a, b) => a.y - b.y);
      for (const r of renderables) r.draw();

      drawParticles(ctx, particlesRef.current);
      drawFloatingTexts(ctx, floatingTextsRef.current);

      // Orbiting beacon arrow guiding new players to Shop (for first pickaxe), Chest (even islands), or Captain!
      if (started && pz.kind === 'island') {
        if (prog.upgrades.pickaxeTier < 0 && prog.inventory.wood >= 3) {
          drawQuestBeaconArrow(ctx, pl.x, pl.y, lm.shopX, lm.shopY, elapsed, '#fbbf24');
        } else if (isl.hasChest && !prog.openedChests.includes(isl.index)) {
          drawQuestBeaconArrow(ctx, pl.x, pl.y, lm.chestX, lm.chestY, elapsed, isl.isGrandChest ? '#fde047' : '#34d399');
        }
      }

      ctx.restore();

      drawCaveAtmosphereOverlay(ctx, vw, vh, pl.x - camLeft, pl.y - camTop, prog.upgrades.lanternLevel, pz.kind === 'cave');

      // Biome-specific ambient particles (petals, snow, embers, sparkles, sunlit motes)
      ctx.save();
      for (const m of ambientMotesRef.current) {
        m.x = (m.x + m.vx * rawDt + vw) % vw;
        m.y = (m.y + (isl.ambientKind === 'snow' ? 28 : isl.ambientKind === 'ember' ? -24 : m.vy) * rawDt + vh) % vh;
        const pulse = 0.5 + 0.5 * Math.sin(elapsed * 3.5 + m.p);
        ctx.globalAlpha = m.a * (pz.kind === 'cave' ? 0.72 * pulse : 0.52 * pulse);
        ctx.fillStyle =
          pz.kind === 'cave'
            ? isl.caveAccent
            : isl.ambientKind === 'snow'
            ? '#f8fafc'
            : isl.ambientKind === 'petal'
            ? '#fbcfe8'
            : isl.ambientKind === 'ember'
            ? '#fb923c'
            : '#fef08a';
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.s, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      if (pl.transitionAlpha > 0) {
        ctx.fillStyle = `rgba(8, 12, 22, ${pl.transitionAlpha.toFixed(3)})`;
        ctx.fillRect(0, 0, vw, vh);
        pl.transitionAlpha = Math.max(0, pl.transitionAlpha - rawDt * 2.1);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [applyMineHit, started, toggleCave, triggerMine]);

  const currentIsl = getIslandConfig(progress.currentIsland);
  const nextIsl = currentIsl.index < ISLANDS.length ? getIslandConfig(currentIsl.index + 1) : null;
  const questStatuses = getAllQuestStatuses(progress);
  const claimableQuests = questStatuses.filter((s) => s.complete && !s.claimed).length;
  const activeQuest = getActiveQuest(progress);
  const questRingPct = activeQuest ? activeQuest.pct : 1;
  const lvl = getLevelFromXp(progress.xp);
  const currentZoneInfo = parseZone(zone);

  const prevLevelRef = useRef(lvl.level);
  useEffect(() => {
    if (lvl.level > prevLevelRef.current && started) {
      sound.playLevelUp();
      spawnFloatingText(playerRef.current.x, playerRef.current.y - 46, `LEVEL ${lvl.level}!`, '#fde047', 1.35);
      showToast(`Level omhoog! Je bent nu Level ${lvl.level}!`, 'gold');
    }
    prevLevelRef.current = lvl.level;
  }, [lvl.level, started, spawnFloatingText, showToast]);

  const prevModalRef = useRef(modal);
  useEffect(() => {
    if (modal !== prevModalRef.current && started) {
      if (modal === 'captain') sound.playCaptainGreet();
      else if (modal !== 'none') sound.playUiClick();
    }
    prevModalRef.current = modal;
  }, [modal, started]);

  useEffect(() => {
    if (muted || !started) {
      sound.setAmbience('off');
    } else if (voyage) {
      sound.setAmbience('voyage');
    } else if (currentZoneInfo.kind === 'cave') {
      sound.setAmbience('cave');
    } else {
      sound.setAmbience('island');
    }
  }, [muted, started, voyage, currentZoneInfo.kind]);

  const toggleSound = () => {
    const nextMuted = !sound.muted;
    sound.setMuted(nextMuted);
    setMuted(nextMuted);
  };

  const handleJoyStart = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    sound.unlock();
    const r = e.currentTarget.getBoundingClientRect();
    joystickRef.current = { active: true, dx: 0, dy: 0, originX: r.left + r.width / 2, originY: r.top + r.height / 2, pointerId: e.pointerId };
    e.currentTarget.setPointerCapture(e.pointerId);
    setJoyVisual({ active: true, dx: 0, dy: 0 });
  };

  const handleJoyMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!joystickRef.current.active || joystickRef.current.pointerId !== e.pointerId) return;
    const maxR = 36;
    let dx = e.clientX - joystickRef.current.originX;
    let dy = e.clientY - joystickRef.current.originY;
    const d = Math.hypot(dx, dy);
    if (d > maxR) {
      dx = (dx / d) * maxR;
      dy = (dy / d) * maxR;
    }
    joystickRef.current.dx = dx / maxR;
    joystickRef.current.dy = dy / maxR;
    setJoyVisual({ active: true, dx, dy });
  };

  const handleJoyEnd = () => {
    joystickRef.current.active = false;
    joystickRef.current.dx = 0;
    joystickRef.current.dy = 0;
    setJoyVisual({ active: false, dx: 0, dy: 0 });
  };

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#0a4f69]">
      <canvas
        ref={canvasRef}
        onPointerMove={handleCanvasPointerMove}
        onPointerDown={handleCanvasPointerDown}
        className="w-full h-full block cursor-crosshair"
      />

      {/* === CIRCULAR QUEST BUTTON + CHAT BUTTON RIGHT BELOW IT (linksboven) === */}
      {started && !voyage && (
        <div className="fixed top-5 left-5 z-20 flex flex-col items-start gap-2.5">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setModal((m) => (m === 'quests' ? 'none' : 'quests'))}
              aria-label="Missies openen"
              className="relative w-[62px] h-[62px] rounded-full bg-[#10202e]/90 border-2 border-amber-300/75 shadow-xl flex flex-col items-center justify-center text-amber-300 hover:scale-105 active:scale-95 transition-transform cursor-pointer group"
            >
              {claimableQuests > 0 && (
                <span className="quest-pulse-ring absolute inset-[-4px] rounded-full border-2 border-emerald-400 pointer-events-none" />
              )}
              <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none" viewBox="0 0 64 64">
                <circle cx="32" cy="32" r="28" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="3.5" />
                <circle
                  cx="32"
                  cy="32"
                  r="28"
                  fill="none"
                  stroke={claimableQuests > 0 ? '#34d399' : '#fbbf24'}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 28}
                  strokeDashoffset={2 * Math.PI * 28 * (1 - questRingPct)}
                  className="transition-all duration-300"
                />
              </svg>
              <Compass className="w-5 h-5 transition-transform group-hover:rotate-12" />
              <span className="text-[9px] font-bold text-amber-100 leading-none mt-0.5">Missies</span>
              {claimableQuests > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-emerald-400 text-slate-950 text-[11px] font-extrabold flex items-center justify-center shadow">
                  {claimableQuests}
                </span>
              )}
            </button>

            <button
              onClick={() => setModal('quests')}
              className="hidden sm:flex flex-col text-left px-3.5 py-2 rounded-xl bg-[#10202e]/82 backdrop-blur-xs border border-amber-200/20 text-amber-50 hover:bg-[#10202e]/95 cursor-pointer max-w-[240px]"
            >
              <span className="text-[11px] font-bold text-amber-300 truncate">
                {currentZoneInfo.kind === 'cave' ? `Grot ${currentIsl.index}` : `Eiland ${currentIsl.index}`} · {currentIsl.name}
              </span>
              <span className="text-[11px] text-slate-300 truncate tabular-nums">
                {progress.upgrades.pickaxeTier < 0
                  ? 'Hak 3 hout & koop pikhouweel!'
                  : activeQuest
                  ? activeQuest.quest.title
                  : 'Alle missies voltooid!'}
              </span>
            </button>
          </div>

          {/* Chat button placed directly underneath the Quests button */}
          <button
            onClick={() => {
              setChatOpen((o) => {
                const next = !o;
                if (next) window.setTimeout(() => chatInputRef.current?.focus(), 0);
                return next;
              });
            }}
            aria-label="Chat openen"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border shadow-lg text-xs font-semibold transition-colors cursor-pointer ${
              chatOpen
                ? 'bg-sky-500 border-sky-300 text-slate-950'
                : 'bg-[#10202e]/90 hover:bg-[#1a3347] border-sky-300/45 text-amber-50'
            }`}
          >
            <MessageCircle className={`w-3.5 h-3.5 ${chatOpen ? 'text-slate-950' : 'text-sky-300'}`} />
            <span>Chat</span>
            {chatMessages.length > 0 && !chatOpen && (
              <span className="ml-0.5 text-[10px] font-mono font-bold text-sky-300 tabular-nums">
                {chatMessages.length}
              </span>
            )}
          </button>

          {chatOpen && (
            <div className="flex flex-col w-64 sm:w-72 rounded-xl bg-[#0e1b28]/92 backdrop-blur-xs border border-amber-200/25 shadow-2xl p-2 text-xs">
              <div className="flex items-center justify-between px-1 pb-1 mb-1 border-b border-white/10">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-sky-300">
                  <MessageCircle className="w-3.5 h-3.5" />
                  Live Chat ({onlineCount})
                </span>
                <button
                  onClick={() => setChatOpen(false)}
                  className="text-[10px] text-slate-300 hover:text-white cursor-pointer"
                >
                  Sluit
                </button>
              </div>
              <div className="max-h-28 overflow-y-auto game-scroll space-y-0.5 mb-1.5 px-1">
                {chatMessages.length === 0 ? (
                  <p className="text-slate-400 text-[11px]">Typ iets om te chatten (Enter)...</p>
                ) : (
                  chatMessages.slice(-8).map((m) => (
                    <div key={m.id} className="leading-snug text-[11.5px] break-words">
                      <span className="font-bold mr-1" style={{ color: m.color }}>
                        {m.name}:
                      </span>
                      <span className="text-amber-50">{m.text}</span>
                    </div>
                  ))
                )}
              </div>
              <div className="flex flex-wrap gap-1 mb-1.5 px-0.5">
                {QUICK_CHATS.map((q) => (
                  <button
                    key={q}
                    onClick={() => sendChat(q)}
                    className="px-2 py-0.5 rounded-md bg-slate-800/90 hover:bg-slate-700 text-amber-100 text-[10px] cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendChat(chatInput);
                }}
                className="flex gap-1"
              >
                <input
                  ref={chatInputRef}
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  maxLength={110}
                  placeholder="Typ bericht..."
                  className="flex-1 min-w-0 rounded-lg bg-slate-950/80 border border-slate-700/80 px-2.5 py-1 text-[11.5px] text-amber-50 placeholder:text-slate-400 focus:outline-none focus:border-amber-400"
                />
                <button type="submit" aria-label="Versturen" className="px-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold cursor-pointer">
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          )}
        </div>
      )}

      {/* === TOP-RIGHT HUD + CIRCULAR QUICK-TRAVEL BUTTON (rondje rechtsboven!) === */}
      {started && !voyage && (
        <div className="fixed top-5 right-5 z-20 flex items-start gap-2.5">
          <div className="flex flex-col items-end gap-2">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#10202e]/88 border border-amber-200/20 shadow-lg">
              <Coins className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="font-mono text-sm font-bold tabular-nums text-amber-200">{progress.coins.toLocaleString('nl-NL')}</span>
              <span className="text-slate-600">·</span>
              <span className="text-xs font-semibold text-slate-200 tabular-nums whitespace-nowrap">Lv.{lvl.level}</span>
              {(currentZoneInfo.kind === 'cave' || playerHp < 100) && (
                <>
                  <span className="text-slate-600">·</span>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-300 tabular-nums">
                    <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-400" />
                    {playerHp}
                  </span>
                </>
              )}
              <button
                onClick={() => setModal('skins')}
                title="Skins & outfits (met spelmunten)"
                className="ml-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-[11px] font-extrabold cursor-pointer transition-colors"
              >
                <Shirt className="w-3 h-3" />
                <span>Skins</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setModal('shop')}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#10202e]/88 hover:bg-[#1a3347] border border-amber-200/20 text-amber-100 text-xs font-semibold cursor-pointer"
                title="Winkel (B)"
              >
                <Store className="w-4 h-4 text-emerald-300" />
                <span className="hidden sm:inline">Winkel</span>
              </button>

              <button
                onClick={() => setModal('online')}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#10202e]/88 hover:bg-[#1a3347] border border-amber-200/20 text-amber-100 text-xs font-semibold cursor-pointer"
                title="Online spelers"
              >
                <span className={`w-2 h-2 rounded-full ${connected ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                <Globe className="w-3.5 h-3.5 text-sky-300" />
                <span className="tabular-nums font-mono">{onlineCount}</span>
              </button>

              <PWAInstallButton variant="hud" />

              <button
                onClick={() => void handleLogout()}
                className="p-2 rounded-xl bg-[#10202e]/88 hover:bg-[#1a3347] border border-amber-200/20 text-amber-100 cursor-pointer"
                title={authUser ? `Uitloggen (${authUser.email})` : 'Terug naar inloggen'}
                aria-label="Uitloggen"
              >
                <LogOut className="w-4 h-4 text-amber-200" />
              </button>

              <button
                onClick={toggleSound}
                className="p-2 rounded-xl bg-[#10202e]/88 hover:bg-[#1a3347] border border-amber-200/20 text-amber-100 cursor-pointer"
                aria-label="Geluid wisselen"
              >
                {muted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* CIRCULAR QUICK-TRAVEL BUTTON (direct naar elk ontgrendeld eiland!) */}
          <button
            onClick={() => setModal((m) => (m === 'travel' ? 'none' : 'travel'))}
            aria-label="Eilanden en boten"
            title="Snel varen naar elk vrij eiland (M)"
            className="relative w-[62px] h-[62px] rounded-full bg-[#10202e]/92 border-2 border-sky-400/75 shadow-xl flex flex-col items-center justify-center text-sky-300 hover:scale-105 active:scale-95 transition-transform cursor-pointer group shrink-0"
          >
            <Anchor className="w-5 h-5 transition-transform group-hover:-rotate-12" />
            <span className="text-[9px] font-bold text-sky-100 leading-none mt-0.5 tabular-nums">
              {progress.unlockedIslands.length}/12
            </span>
          </button>
        </div>
      )}

      {/* === BOSS HP BAR (Cave 12 Eindbaas) === */}
      {started && !voyage && bossHud && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-20 w-[min(420px,62vw)] pointer-events-none">
          <div className="px-3.5 py-2 rounded-xl bg-[#160b28]/92 border border-purple-400/55 shadow-2xl">
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-purple-200 truncate">
                {bossHud.name}
              </span>
              <span className="font-mono text-[11px] font-bold text-fuchsia-200 tabular-nums shrink-0">
                {bossHud.hp.toLocaleString('nl-NL')} / {bossHud.maxHp.toLocaleString('nl-NL')}
              </span>
            </div>
            <div className="h-3 rounded-full bg-slate-950/90 border border-purple-300/25 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-purple-600 via-fuchsia-500 to-amber-300 transition-[width] duration-150"
                style={{ width: `${Math.max(0, Math.min(100, (bossHud.hp / bossHud.maxHp) * 100))}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* === TOAST === */}
      {toast && (
        <div
          className={`fixed left-1/2 -translate-x-1/2 z-30 pointer-events-none px-4 py-2 rounded-xl bg-[#10202e]/94 border border-amber-300/40 shadow-xl text-xs sm:text-sm font-semibold ${
            bossHud ? 'top-24 sm:top-24' : 'top-24'
          }`}
        >
          <span
            className={
              toast.tone === 'emerald'
                ? 'text-emerald-300'
                : toast.tone === 'sky'
                ? 'text-sky-300'
                : toast.tone === 'rose'
                ? 'text-rose-300'
                : 'text-amber-300'
            }
          >
            {toast.text}
          </span>
        </div>
      )}

      {/* === CONTEXTUAL INTERACTION PROMPT === */}
      {started && prompt && modal === 'none' && !voyage && (
        <button
          onClick={prompt.action}
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-20 inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-[#10202e]/94 hover:bg-[#1a3347] border border-amber-300/55 shadow-xl text-sm font-bold text-amber-50 cursor-pointer transition-transform active:scale-95"
        >
          <span className="w-6 h-6 rounded-md bg-amber-400 text-slate-950 font-mono text-xs font-extrabold flex items-center justify-center">
            {prompt.keyLabel}
          </span>
          <span>{prompt.label}</span>
        </button>
      )}

      {/* === BOTTOM INVENTORY STRIP WITH ALL 8 REAL ITEM PICTURES === */}
      {started && !voyage && (
        <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-20 max-w-[96vw] overflow-x-auto px-2.5 py-2 rounded-2xl bg-[#10202e]/92 backdrop-blur-xs border border-amber-200/25 shadow-2xl flex items-center gap-1.5 sm:gap-2">
          {RESOURCE_ORDER.map((resId) => {
            const meta = RESOURCE_META[resId];
            const qty = progress.inventory[resId] || 0;
            return (
              <button
                key={resId}
                type="button"
                onClick={() => setModal('shop')}
                className={`relative flex flex-col items-center justify-center rounded-xl p-0.5 hover:scale-105 transition-transform cursor-pointer shrink-0 ${
                  qty === 0 ? 'opacity-45 hover:opacity-90' : ''
                }`}
                title={`${meta.label}: ${qty}x (klik voor winkel)`}
              >
                <ResourceIcon id={resId} className="w-8 h-8 sm:w-10 sm:h-10" />
                <span className="absolute -bottom-1 -right-1 min-w-[18px] h-[16px] px-1 rounded-md bg-slate-950/92 border border-amber-200/35 font-mono text-[10px] font-bold tabular-nums text-amber-100 flex items-center justify-center shadow">
                  {qty}
                </span>
              </button>
            );
          })}
          {FOOD_ORDER.filter((id) => (progress.inventory[id] || 0) > 0).length > 0 && (
            <>
              <span className="h-7 w-px bg-white/15 shrink-0 mx-0.5" />
              {FOOD_ORDER.filter((id) => (progress.inventory[id] || 0) > 0).map((resId) => {
                const meta = RESOURCE_META[resId];
                const qty = progress.inventory[resId] || 0;
                const edible = Boolean(meta.healHp);
                return (
                  <button
                    key={resId}
                    type="button"
                    onClick={() => (edible ? handleEatFood(resId) : setModal('shop'))}
                    className={`relative flex flex-col items-center justify-center rounded-xl p-0.5 hover:scale-105 transition-transform cursor-pointer shrink-0 ${
                      edible ? 'ring-1 ring-emerald-400/50' : ''
                    }`}
                    title={edible ? `${meta.label}: ${qty}x (klik om op te eten +${meta.healHp} HP)` : `${meta.label}: ${qty}x (dierenvoer)`}
                  >
                    <ResourceIcon id={resId} className="w-8 h-8 sm:w-10 sm:h-10" />
                    <span className="absolute -bottom-1 -right-1 min-w-[18px] h-[16px] px-1 rounded-md bg-slate-950/92 border border-emerald-300/45 font-mono text-[10px] font-bold tabular-nums text-emerald-100 flex items-center justify-center shadow">
                      {qty}
                    </span>
                  </button>
                );
              })}
            </>
          )}
          <span className="h-7 w-px bg-white/15 shrink-0 hidden lg:block mx-1" />
          <span className="hidden lg:inline text-[11px] text-slate-300 whitespace-nowrap pr-1">
            {progress.upgrades.pickaxeTier >= 0
              ? PICKAXE_TIERS[progress.upgrades.pickaxeTier].name
              : 'Geen pikhouweel'}
          </span>
          <button
            type="button"
            onClick={() => setModal((m) => (m === 'inventory' ? 'none' : 'inventory'))}
            aria-label="Hele inventory openen"
            title="Hele inventory openen (…)"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-slate-800/90 hover:bg-amber-400 hover:text-slate-950 border border-amber-200/35 text-amber-200 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
          >
            <MoreHorizontal className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* === MOBILE TOUCH CONTROLS === */}
      {started && !voyage && (
        <div className="md:hidden fixed bottom-16 inset-x-4 z-20 flex items-end justify-between pointer-events-none">
          <div
            onPointerDown={handleJoyStart}
            onPointerMove={handleJoyMove}
            onPointerUp={handleJoyEnd}
            onPointerCancel={handleJoyEnd}
            className="pointer-events-auto w-24 h-24 rounded-full bg-slate-950/35 border-2 border-amber-200/35 flex items-center justify-center touch-none"
          >
            <div
              className="w-10 h-10 rounded-full bg-amber-300/80 border border-white/50 shadow"
              style={{ transform: `translate(${joyVisual.dx}px, ${joyVisual.dy}px)` }}
            />
          </div>
          <button
            onClick={() => triggerMine()}
            className="pointer-events-auto w-16 h-16 rounded-full bg-amber-400/90 active:scale-95 text-slate-950 shadow-xl flex items-center justify-center border-2 border-amber-100/60"
            aria-label="Mijnen"
          >
            <Pickaxe className="w-7 h-7" />
          </button>
        </div>
      )}

      {/* === LOGIN / EMAIL VERIFICATION / GUEST GATE === */}
      {!started && authReady && (
        <AuthGate
          defaultName={progress.name}
          onlineCount={onlineCount}
          connected={connected}
          room={progress.room}
          initialPendingEmail={pendingVerifyEmail}
          onAuthenticated={handleAuthenticated}
          onPlayAsGuest={handlePlayAsGuest}
        />
      )}

      {/* === MODALS === */}
      {modal === 'quests' && (
        <QuestModal
          progress={progress}
          onClose={() => setModal('none')}
          onClaim={handleClaimQuest}
          onOpenTravel={() => setModal('travel')}
        />
      )}
      {modal === 'shop' && (
        <ShopModal
          progress={progress}
          merchantName={currentIsl.merchantName}
          onClose={() => setModal('none')}
          onSellOne={handleSellOne}
          onSellAll={handleSellAll}
          onBuyPickaxe={handleBuyPickaxe}
          onBuyAxe={handleBuyAxe}
          onBuySword={handleBuySword}
          onBuyUpgrade={handleBuyUpgrade}
          onBuyResource={handleBuyResource}
          onBuyBoat={handleUnlockBoat}
          onTravel={travelToIsland}
        />
      )}
      {modal === 'captain' && (
        <CaptainDialogModal
          island={currentIsl}
          nextIsland={nextIsl}
          onYes={() => setModal('travel')}
          onNo={() => {
            if (nextIsl) setModal('travel');
            else setModal('none');
          }}
          onNevermind={() => setModal('none')}
        />
      )}
      {modal === 'travel' && (
        <IslandTravelModal
          progress={progress}
          onClose={() => setModal('none')}
          onTravel={travelToIsland}
          onUnlockBoat={handleUnlockBoat}
        />
      )}
      {modal === 'inventory' && (
        <InventoryModal
          progress={progress}
          playerHp={playerHp}
          maxHp={playerRef.current.maxHp}
          onClose={() => setModal('none')}
          onEatFood={handleEatFood}
          onOpenShop={() => setModal('shop')}
        />
      )}
      {modal === 'skins' && (
        <SkinsModal
          progress={progress}
          onClose={() => setModal('none')}
          onBuySkin={handleBuySkin}
          onEquipSkin={handleEquipSkin}
        />
      )}
      {modal === 'online' && (
        <OnlineModal
          name={progress.name}
          color={progress.color}
          room={progress.room}
          connected={connected}
          remotePlayers={remoteList}
          onClose={() => setModal('none')}
          onSaveProfile={handleSaveProfile}
        />
      )}

      {/* === CINEMATIC BOAT VOYAGE CUTSCENE === */}
      {voyage && (
        <VoyageCutscene
          fromIsland={voyage.from}
          toIsland={voyage.to}
          onComplete={completeVoyage}
        />
      )}

      <OfflineIndicator />
    </div>
  );
}
