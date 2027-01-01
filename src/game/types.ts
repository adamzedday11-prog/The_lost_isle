export type ZoneId = string; // 'island_1'..'island_12' or 'cave_1'..'cave_12'

export type ResourceId =
  | 'wood'
  | 'stone'
  | 'coal'
  | 'iron'
  | 'gold'
  | 'diamond'
  | 'ruby'
  | 'emerald'
  | 'amethyst'
  | 'wheat'
  | 'seeds'
  | 'carrot'
  | 'apple'
  | 'beef'
  | 'chicken_meat'
  | 'mutton';

export type NodeKind =
  | 'tree_palm'
  | 'tree_oak'
  | 'tree_pine'
  | 'tree_cherry'
  | 'tree_snow'
  | 'stone'
  | 'stone_large'
  | 'coal'
  | 'iron'
  | 'gold'
  | 'diamond'
  | 'ruby'
  | 'emerald'
  | 'amethyst'
  | 'chest'
  | 'grand_chest';

export type Direction = 'down' | 'up' | 'left' | 'right';

export type VoyageScene =
  | 'tiny_sunny'
  | 'rock_crash'
  | 'giant_forest'
  | 'twilight_storm'
  | 'dolphin_lagoon'
  | 'volcanic_glow'
  | 'grand_finale';

export interface Inventory {
  wood: number;
  stone: number;
  coal: number;
  iron: number;
  gold: number;
  diamond: number;
  ruby: number;
  emerald: number;
  amethyst: number;
  wheat: number;
  seeds: number;
  carrot: number;
  apple: number;
  beef: number;
  chicken_meat: number;
  mutton: number;
}

export interface BoatCost {
  coins: number;
  wood?: number;
  stone?: number;
  coal?: number;
  iron?: number;
  gold?: number;
  diamond?: number;
  ruby?: number;
  emerald?: number;
  amethyst?: number;
}

export interface IslandConfig {
  index: number; // 1..12
  id: string; // 'island_1'..'island_12'
  caveId: string; // 'cave_1'..'cave_12'
  name: string;
  biome: string;
  subtitle: string;
  seed: number;
  rx: number;
  ry: number;
  // Color palette per island biome
  oceanTop: string;
  oceanBot: string;
  reefColor: string;
  sandOuter: string;
  sandInner: string;
  grassOuter: string;
  grassInner: string;
  caveWall: string;
  caveFloor: string;
  caveAccent: string;
  ambientKind: 'sun' | 'petal' | 'snow' | 'ember' | 'sparkle';
  // Progression & rewards
  hasChest: boolean;
  isGrandChest: boolean;
  chestCoins: number;
  chestLoot: Partial<Inventory>;
  requiredLevel: number;
  boatName: string;
  boatHullColor: string;
  boatSailColor: string;
  boatCost: BoatCost;
  voyageScene: VoyageScene;
  voyageCaption: string;
  // NPCs
  merchantName: string;
  captainName: string;
  // Resource weights
  treeKind: 'tree_palm' | 'tree_oak' | 'tree_pine' | 'tree_cherry' | 'tree_snow';
  ores: Array<[NodeKind, number]>;
  caveOres: Array<[NodeKind, number]>;
}

export interface WorldNode {
  id: string;
  zone: ZoneId;
  kind: NodeKind;
  x: number;
  y: number;
  radius: number;
  maxHp: number;
  hp: number;
  resource: ResourceId | 'coins' | 'grand_loot';
  yieldMin: number;
  yieldMax: number;
  respawnMs: number;
  depletedUntil: number;
  seed: number;
}

export interface CavePillar {
  id: string;
  x: number;
  y: number;
  rx: number;
  ry: number;
  height: number;
  kind: 'pillar' | 'stalagmite' | 'boulder' | 'ruin_pillar' | 'ruin_arch';
  seed: number;
}

export interface TorchProp {
  x: number;
  y: number;
  color: string;
}

export interface CavePool {
  x: number;
  y: number;
  rx: number;
  ry: number;
  color: string;
}

export interface DecorProp {
  x: number;
  y: number;
  kind:
    | 'flower'
    | 'bush'
    | 'grass_tuft'
    | 'shell'
    | 'pebble'
    | 'pebble_dark'
    | 'bone'
    | 'mushroom'
    | 'crystal_cluster';
  scale: number;
  color: string;
  seed: number;
}

export interface RemotePlayer {
  id: string;
  name: string;
  color: string;
  zone: ZoneId;
  x: number;
  y: number;
  vx: number;
  vy: number;
  dir: Direction;
  walking: boolean;
  mining: boolean;
  sailing: boolean;
  pickaxeTier: number;
  level: number;
  hatCrown: boolean;
  skinId?: string;
  lastMessage?: string;
  lastMessageAt?: number;
  updatedAt: number;
}

export interface ChatMessage {
  id: string;
  playerId: string;
  name: string;
  color: string;
  text: string;
  ts: number;
}

export type ToolKind = 'pickaxe' | 'axe' | 'sword';

export type MobKind =
  | 'cow'
  | 'sheep'
  | 'chicken'
  | 'slime'
  | 'skeleton'
  | 'bat'
  | 'golem'
  | 'boss';

export interface MobEntity {
  id: string;
  zone: ZoneId;
  kind: MobKind;
  name: string;
  hostile: boolean;
  x: number;
  y: number;
  homeX: number;
  homeY: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  damage: number;
  speed: number;
  radius: number;
  wanderTimer: number;
  wanderAngle: number;
  attackCooldown: number;
  hitFlash: number;
  respawnAt: number;
  coinReward: number;
  xpReward: number;
  dropResource?: ResourceId;
  dropQty?: number;
  tamed?: boolean;
  tameFood?: ResourceId;
  seed: number;
}

export interface UpgradeState {
  pickaxeTier: number; // -1 = geen pikhouweel, 0=hout, 1=steen, 2=ijzer, 3=goud, 4=diamant, 5=emerald, 6=amethist
  axeTier: number; // -1 = geen bijl, 0..6
  swordTier: number; // -1 = geen zwaard, 0..6
  bootsLevel: number; // 0..4
  backpackLevel: number; // 0..4
  lanternLevel: number; // 0..4
  hasCrown: boolean;
}

export interface QuestStats {
  woodGathered: number;
  stoneMined: number;
  caveMined: number;
  rareMined: number;
  chestsOpened: number;
  totalCoinsEarned: number;
  openedGrandChest: boolean;
  mobsDefeated?: number;
}

export interface PlayerProgress {
  name: string;
  color: string;
  room: string;
  coins: number;
  xp: number;
  currentIsland: number; // 1..12
  unlockedIslands: number[]; // e.g. [1, 2, ...]
  inventory: Inventory;
  upgrades: UpgradeState;
  stats: QuestStats;
  claimedQuests: string[];
  openedChests: number[]; // island indices where chest was opened
  equippedSkin?: string;
  unlockedSkins?: string[];
}

export interface QuestDef {
  id: string;
  order: number;
  title: string;
  description: string;
  rewardCoins: number;
  rewardXp: number;
  rewardBadge?: string;
}

export interface ResourceMeta {
  id: ResourceId;
  label: string;
  sellPrice: number;
  color: string;
  accent: string;
  healHp?: number;
}

export const RESOURCE_META: Record<ResourceId, ResourceMeta> = {
  wood: { id: 'wood', label: 'Hout', sellPrice: 5, color: '#9c6644', accent: '#ddb892' },
  stone: { id: 'stone', label: 'Steen', sellPrice: 7, color: '#7c8594', accent: '#cbd5e1' },
  coal: { id: 'coal', label: 'Steenkool', sellPrice: 12, color: '#334155', accent: '#94a3b8' },
  iron: { id: 'iron', label: 'IJzer', sellPrice: 24, color: '#b08968', accent: '#e6ccb2' },
  gold: { id: 'gold', label: 'Goud', sellPrice: 48, color: '#f59e0b', accent: '#fde68a' },
  diamond: { id: 'diamond', label: 'Diamant', sellPrice: 95, color: '#06b6d4', accent: '#a5f3fc' },
  ruby: { id: 'ruby', label: 'Robijn', sellPrice: 135, color: '#e11d48', accent: '#fda4af' },
  emerald: { id: 'emerald', label: 'Emerald', sellPrice: 185, color: '#10b981', accent: '#6ee7b7' },
  amethyst: { id: 'amethyst', label: 'Amethist', sellPrice: 320, color: '#9333ea', accent: '#d8b4fe' },
  wheat: { id: 'wheat', label: 'Tarwe', sellPrice: 4, color: '#ca8a04', accent: '#fde047' },
  seeds: { id: 'seeds', label: 'Zaden', sellPrice: 3, color: '#65a30d', accent: '#bef264' },
  carrot: { id: 'carrot', label: 'Wortel', sellPrice: 5, color: '#ea580c', accent: '#fdba74', healHp: 22 },
  apple: { id: 'apple', label: 'Appel', sellPrice: 8, color: '#dc2626', accent: '#fca5a5', healHp: 35 },
  beef: { id: 'beef', label: 'Koevlees', sellPrice: 18, color: '#991b1b', accent: '#f87171', healHp: 45 },
  chicken_meat: { id: 'chicken_meat', label: 'Kippenvlees', sellPrice: 12, color: '#d97706', accent: '#fed7aa', healHp: 28 },
  mutton: { id: 'mutton', label: 'Schapenvlees', sellPrice: 14, color: '#b91c1c', accent: '#fecaca', healHp: 32 },
};

export const ANIMAL_TAME_FOOD: Partial<Record<MobKind, ResourceId>> = {
  cow: 'wheat',
  sheep: 'wheat',
  chicken: 'seeds',
};

export const FOOD_SHOP_ITEMS: Array<{
  res: ResourceId;
  amount: number;
  cost: number;
  label: string;
  desc: string;
}> = [
  { res: 'wheat', amount: 5, cost: 25, label: '5 Tarwe', desc: 'Om koeien en schapen te tammen' },
  { res: 'seeds', amount: 6, cost: 18, label: '6 Zaden', desc: 'Om kippen te tammen' },
  { res: 'carrot', amount: 5, cost: 26, label: '5 Wortels', desc: 'Eetbaar (+22 HP per stuk)' },
  { res: 'apple', amount: 4, cost: 32, label: '4 Appels', desc: 'Eetbaar (+35 HP per stuk)' },
];

export interface PickaxeTierDef {
  tier: number;
  name: string;
  damage: number;
  swingDuration: number;
  swingCooldown: number;
  costCoins: number;
  recipe: Partial<Inventory>;
  color: string;
  headColor: string;
}

export const PICKAXE_TIERS: PickaxeTierDef[] = [
  {
    tier: 0,
    name: 'Houten Pikhouweel',
    damage: 1.3,
    swingDuration: 0.36,
    swingCooldown: 0.42,
    costCoins: 15,
    recipe: { wood: 3 },
    color: '#a16207',
    headColor: '#d97706',
  },
  {
    tier: 1,
    name: 'Stenen Pikhouweel',
    damage: 2.6,
    swingDuration: 0.31,
    swingCooldown: 0.36,
    costCoins: 75,
    recipe: { wood: 3, stone: 3 },
    color: '#94a3b8',
    headColor: '#e2e8f0',
  },
  {
    tier: 2,
    name: 'IJzeren Pikhouweel',
    damage: 4.0,
    swingDuration: 0.26,
    swingCooldown: 0.30,
    costCoins: 150,
    recipe: { wood: 3, iron: 4 },
    color: '#b08968',
    headColor: '#e6ccb2',
  },
  {
    tier: 3,
    name: 'Gouden Pikhouweel',
    damage: 6.0,
    swingDuration: 0.22,
    swingCooldown: 0.24,
    costCoins: 320,
    recipe: { wood: 3, gold: 4 },
    color: '#f59e0b',
    headColor: '#fef08a',
  },
  {
    tier: 4,
    name: 'Diamanten Pikhouweel',
    damage: 9.5,
    swingDuration: 0.17,
    swingCooldown: 0.19,
    costCoins: 720,
    recipe: { wood: 3, diamond: 4 },
    color: '#06b6d4',
    headColor: '#a5f3fc',
  },
  {
    tier: 5,
    name: 'Emerald Pikhouweel',
    damage: 14.5,
    swingDuration: 0.13,
    swingCooldown: 0.14,
    costCoins: 1550,
    recipe: { wood: 3, emerald: 4 },
    color: '#10b981',
    headColor: '#6ee7b7',
  },
  {
    tier: 6,
    name: 'Amethist Pikhouweel',
    damage: 22.0,
    swingDuration: 0.10,
    swingCooldown: 0.11,
    costCoins: 3200,
    recipe: { wood: 4, amethyst: 4 },
    color: '#9333ea',
    headColor: '#d8b4fe',
  },
];

export const AXE_TIERS: PickaxeTierDef[] = [
  {
    tier: 0,
    name: 'Houten Bijl',
    damage: 2.0,
    swingDuration: 0.36,
    swingCooldown: 0.42,
    costCoins: 15,
    recipe: { wood: 3 },
    color: '#a16207',
    headColor: '#d97706',
  },
  {
    tier: 1,
    name: 'Stenen Bijl',
    damage: 3.8,
    swingDuration: 0.31,
    swingCooldown: 0.36,
    costCoins: 70,
    recipe: { wood: 3, stone: 3 },
    color: '#94a3b8',
    headColor: '#e2e8f0',
  },
  {
    tier: 2,
    name: 'IJzeren Bijl',
    damage: 5.5,
    swingDuration: 0.26,
    swingCooldown: 0.30,
    costCoins: 140,
    recipe: { wood: 3, iron: 4 },
    color: '#b08968',
    headColor: '#e6ccb2',
  },
  {
    tier: 3,
    name: 'Gouden Bijl',
    damage: 7.5,
    swingDuration: 0.22,
    swingCooldown: 0.24,
    costCoins: 300,
    recipe: { wood: 3, gold: 4 },
    color: '#f59e0b',
    headColor: '#fef08a',
  },
  {
    tier: 4,
    name: 'Diamanten Bijl',
    damage: 11.5,
    swingDuration: 0.17,
    swingCooldown: 0.19,
    costCoins: 680,
    recipe: { wood: 3, diamond: 4 },
    color: '#06b6d4',
    headColor: '#a5f3fc',
  },
  {
    tier: 5,
    name: 'Emerald Bijl',
    damage: 16.5,
    swingDuration: 0.13,
    swingCooldown: 0.14,
    costCoins: 1450,
    recipe: { wood: 3, emerald: 4 },
    color: '#10b981',
    headColor: '#6ee7b7',
  },
  {
    tier: 6,
    name: 'Amethist Bijl',
    damage: 25.0,
    swingDuration: 0.10,
    swingCooldown: 0.11,
    costCoins: 2900,
    recipe: { wood: 4, amethyst: 4 },
    color: '#9333ea',
    headColor: '#d8b4fe',
  },
];

export const SWORD_TIERS: PickaxeTierDef[] = [
  {
    tier: 0,
    name: 'Houten Zwaard',
    damage: 8,
    swingDuration: 0.34,
    swingCooldown: 0.38,
    costCoins: 15,
    recipe: { wood: 3 },
    color: '#a16207',
    headColor: '#d97706',
  },
  {
    tier: 1,
    name: 'Stenen Zwaard',
    damage: 16,
    swingDuration: 0.30,
    swingCooldown: 0.33,
    costCoins: 80,
    recipe: { wood: 3, stone: 3 },
    color: '#94a3b8',
    headColor: '#e2e8f0',
  },
  {
    tier: 2,
    name: 'IJzeren Zwaard',
    damage: 24,
    swingDuration: 0.25,
    swingCooldown: 0.28,
    costCoins: 165,
    recipe: { wood: 3, iron: 4 },
    color: '#b08968',
    headColor: '#e6ccb2',
  },
  {
    tier: 3,
    name: 'Gouden Zwaard',
    damage: 34,
    swingDuration: 0.21,
    swingCooldown: 0.23,
    costCoins: 340,
    recipe: { wood: 3, gold: 4 },
    color: '#f59e0b',
    headColor: '#fef08a',
  },
  {
    tier: 4,
    name: 'Diamanten Zwaard',
    damage: 54,
    swingDuration: 0.17,
    swingCooldown: 0.19,
    costCoins: 760,
    recipe: { wood: 3, diamond: 4 },
    color: '#06b6d4',
    headColor: '#a5f3fc',
  },
  {
    tier: 5,
    name: 'Emerald Zwaard',
    damage: 85,
    swingDuration: 0.13,
    swingCooldown: 0.15,
    costCoins: 1650,
    recipe: { wood: 3, emerald: 4 },
    color: '#10b981',
    headColor: '#6ee7b7',
  },
  {
    tier: 6,
    name: 'Amethist Zwaard',
    damage: 135,
    swingDuration: 0.11,
    swingCooldown: 0.12,
    costCoins: 3500,
    recipe: { wood: 4, amethyst: 4 },
    color: '#9333ea',
    headColor: '#d8b4fe',
  },
];

export const PLAYER_COLORS = [
  { id: '#e11d48', label: 'Koraal' },
  { id: '#0284c7', label: 'Oceaan' },
  { id: '#16a34a', label: 'Emerald' },
  { id: '#d97706', label: 'Amber' },
  { id: '#7c3aed', label: 'Iris' },
  { id: '#0f766e', label: 'Lagune' },
] as const;

export type SkinId =
  | 'classic'
  | 'pirate'
  | 'knight'
  | 'ninja'
  | 'royal'
  | 'arctic'
  | 'volcano'
  | 'emerald_legend';

export interface SkinDef {
  id: SkinId;
  name: string;
  description: string;
  costCoins: number;
  torsoColor: string;
  scarfColor: string;
  pantsColor: string;
  bootColor: string;
  hairColor: string;
  beltColor: string;
  buckleColor: string;
  hatKind: 'none' | 'bandana' | 'helmet' | 'ninja_band' | 'beret' | 'winter_hat' | 'fire_horns' | 'emerald_hood';
  hatColor: string;
  hatAccent: string;
  auraColor?: string;
  useCustomColor?: boolean;
}

export const PLAYER_SKINS: SkinDef[] = [
  {
    id: 'classic',
    name: 'Ontdekker',
    description: 'De klassieke eilandoutfit (volgt jouw gekozen kleur).',
    costCoins: 0,
    torsoColor: '#0284c7',
    scarfColor: '#fbbf24',
    pantsColor: '#1e293b',
    bootColor: '#78350f',
    hairColor: '#451a03',
    beltColor: '#583101',
    buckleColor: '#fbbf24',
    hatKind: 'none',
    hatColor: '#0284c7',
    hatAccent: '#fbbf24',
    useCustomColor: true,
  },
  {
    id: 'pirate',
    name: 'Piraat',
    description: 'Stoere zeekapitein met rode bandana en gouden gesp.',
    costCoins: 120,
    torsoColor: '#991b1b',
    scarfColor: '#fbbf24',
    pantsColor: '#1f2937',
    bootColor: '#451a03',
    hairColor: '#292524',
    beltColor: '#78350f',
    buckleColor: '#fde047',
    hatKind: 'bandana',
    hatColor: '#dc2626',
    hatAccent: '#fde047',
  },
  {
    id: 'knight',
    name: 'Eilandridder',
    description: 'Zilveren harnas met oceaanblauwe mantel en helm.',
    costCoins: 260,
    torsoColor: '#94a3b8',
    scarfColor: '#0284c7',
    pantsColor: '#475569',
    bootColor: '#334155',
    hairColor: '#475569',
    beltColor: '#334155',
    buckleColor: '#e2e8f0',
    hatKind: 'helmet',
    hatColor: '#cbd5e1',
    hatAccent: '#38bdf8',
  },
  {
    id: 'ninja',
    name: 'Schaduwninja',
    description: 'Snelle zwarte ninja-outfit met vurige rode hoofdband.',
    costCoins: 380,
    torsoColor: '#111827',
    scarfColor: '#ef4444',
    pantsColor: '#030712',
    bootColor: '#1f2937',
    hairColor: '#0f172a',
    beltColor: '#dc2626',
    buckleColor: '#f8fafc',
    hatKind: 'ninja_band',
    hatColor: '#ef4444',
    hatAccent: '#e2e8f0',
  },
  {
    id: 'royal',
    name: 'Koningsoutfit',
    description: 'Vorstelijk paars gewaad met gouden details.',
    costCoins: 550,
    torsoColor: '#6d28d9',
    scarfColor: '#fde047',
    pantsColor: '#312e81',
    bootColor: '#713f12',
    hairColor: '#451a03',
    beltColor: '#fbbf24',
    buckleColor: '#f43f5e',
    hatKind: 'beret',
    hatColor: '#5b21b6',
    hatAccent: '#fde047',
    auraColor: 'rgba(167, 139, 250, 0.28)',
  },
  {
    id: 'arctic',
    name: 'Poolreiziger',
    description: 'Warme witte winterjas met ijsblauwe muts.',
    costCoins: 700,
    torsoColor: '#e0f2fe',
    scarfColor: '#06b6d4',
    pantsColor: '#0f172a',
    bootColor: '#38bdf8',
    hairColor: '#94a3b8',
    beltColor: '#0284c7',
    buckleColor: '#f8fafc',
    hatKind: 'winter_hat',
    hatColor: '#0ea5e9',
    hatAccent: '#f0f9ff',
    auraColor: 'rgba(125, 211, 252, 0.26)',
  },
  {
    id: 'volcano',
    name: 'Vulkaanmeester',
    description: 'Obsidiaan pantser met gloeiende vlammenhoorns.',
    costCoins: 950,
    torsoColor: '#292524',
    scarfColor: '#f97316',
    pantsColor: '#1c1917',
    bootColor: '#7c2d12',
    hairColor: '#1c1917',
    beltColor: '#ea580c',
    buckleColor: '#fde047',
    hatKind: 'fire_horns',
    hatColor: '#ea580c',
    hatAccent: '#fef08a',
    auraColor: 'rgba(249, 115, 22, 0.3)',
  },
  {
    id: 'emerald_legend',
    name: 'Emerald Legende',
    description: 'Zeldzame smaragdgroene kampioen met magische gloed.',
    costCoins: 1500,
    torsoColor: '#059669',
    scarfColor: '#fde047',
    pantsColor: '#064e3b',
    bootColor: '#065f46',
    hairColor: '#064e3b',
    beltColor: '#fbbf24',
    buckleColor: '#6ee7b7',
    hatKind: 'emerald_hood',
    hatColor: '#10b981',
    hatAccent: '#fde047',
    auraColor: 'rgba(52, 211, 153, 0.36)',
  },
];

export function getSkinDef(skinId?: string): SkinDef {
  return PLAYER_SKINS.find((s) => s.id === skinId) || PLAYER_SKINS[0];
}

export const RESOURCE_ORDER: ResourceId[] = [
  'wood',
  'stone',
  'coal',
  'iron',
  'gold',
  'diamond',
  'ruby',
  'emerald',
  'amethyst',
];

export const FOOD_ORDER: ResourceId[] = [
  'wheat',
  'seeds',
  'carrot',
  'apple',
  'beef',
  'chicken_meat',
  'mutton',
];

export const ALL_RESOURCE_ORDER: ResourceId[] = [...RESOURCE_ORDER, ...FOOD_ORDER];
