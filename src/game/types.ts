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
  | 'golem';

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
  pickaxeTier: number; // -1 = geen pikhouweel, 0=hout, 1=steen, 2=goud, 3=diamant, 4=emerald
  axeTier: number; // -1 = geen bijl, 0..4
  swordTier: number; // -1 = geen zwaard, 0..4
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
    costCoins: 15,
    recipe: { wood: 3 },
    color: '#a16207',
    headColor: '#d97706',
  },
  {
    tier: 1,
    name: 'Stenen Pikhouweel',
    damage: 2.6,
    costCoins: 75,
    recipe: { wood: 3, stone: 3 },
    color: '#94a3b8',
    headColor: '#e2e8f0',
  },
  {
    tier: 2,
    name: 'Gouden Pikhouweel',
    damage: 5.0,
    costCoins: 240,
    recipe: { wood: 3, gold: 3 },
    color: '#f59e0b',
    headColor: '#fef08a',
  },
  {
    tier: 3,
    name: 'Diamanten Pikhouweel',
    damage: 8.5,
    costCoins: 620,
    recipe: { wood: 3, diamond: 3 },
    color: '#06b6d4',
    headColor: '#a5f3fc',
  },
  {
    tier: 4,
    name: 'Emerald Pickaxe',
    damage: 13.5,
    costCoins: 1350,
    recipe: { wood: 3, emerald: 3 },
    color: '#10b981',
    headColor: '#6ee7b7',
  },
];

export const AXE_TIERS: PickaxeTierDef[] = [
  {
    tier: 0,
    name: 'Houten Bijl',
    damage: 2.0,
    costCoins: 15,
    recipe: { wood: 3 },
    color: '#a16207',
    headColor: '#d97706',
  },
  {
    tier: 1,
    name: 'Stenen Bijl',
    damage: 3.8,
    costCoins: 70,
    recipe: { wood: 3, stone: 3 },
    color: '#94a3b8',
    headColor: '#e2e8f0',
  },
  {
    tier: 2,
    name: 'Gouden Bijl',
    damage: 6.5,
    costCoins: 220,
    recipe: { wood: 3, gold: 3 },
    color: '#f59e0b',
    headColor: '#fef08a',
  },
  {
    tier: 3,
    name: 'Diamanten Bijl',
    damage: 10.5,
    costCoins: 580,
    recipe: { wood: 3, diamond: 3 },
    color: '#06b6d4',
    headColor: '#a5f3fc',
  },
  {
    tier: 4,
    name: 'Emerald Bijl',
    damage: 15.5,
    costCoins: 1280,
    recipe: { wood: 3, emerald: 3 },
    color: '#10b981',
    headColor: '#6ee7b7',
  },
];

export const SWORD_TIERS: PickaxeTierDef[] = [
  {
    tier: 0,
    name: 'Houten Zwaard',
    damage: 8,
    costCoins: 15,
    recipe: { wood: 3 },
    color: '#a16207',
    headColor: '#d97706',
  },
  {
    tier: 1,
    name: 'Stenen Zwaard',
    damage: 16,
    costCoins: 80,
    recipe: { wood: 3, stone: 3 },
    color: '#94a3b8',
    headColor: '#e2e8f0',
  },
  {
    tier: 2,
    name: 'Gouden Zwaard',
    damage: 28,
    costCoins: 250,
    recipe: { wood: 3, gold: 3 },
    color: '#f59e0b',
    headColor: '#fef08a',
  },
  {
    tier: 3,
    name: 'Diamanten Zwaard',
    damage: 46,
    costCoins: 640,
    recipe: { wood: 3, diamond: 3 },
    color: '#06b6d4',
    headColor: '#a5f3fc',
  },
  {
    tier: 4,
    name: 'Emerald Sword',
    damage: 72,
    costCoins: 1400,
    recipe: { wood: 3, emerald: 3 },
    color: '#10b981',
    headColor: '#6ee7b7',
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

export const RESOURCE_ORDER: ResourceId[] = [
  'wood',
  'stone',
  'coal',
  'iron',
  'gold',
  'diamond',
  'ruby',
  'emerald',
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
