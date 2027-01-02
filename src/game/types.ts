export type ZoneId = string; // 'island_1'..'island_100', 'cave_1'..'cave_100', or 'dimension_1'

export type ResourceId =
  | 'wood'
  | 'stone'
  | 'coal'
  | 'iron'
  | 'gold'
  | 'lapis'
  | 'diamond'
  | 'ruby'
  | 'amethyst'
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
  | 'lapis'
  | 'diamond'
  | 'ruby'
  | 'amethyst'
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
  lapis: number;
  diamond: number;
  ruby: number;
  amethyst: number;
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
  lapis?: number;
  diamond?: number;
  ruby?: number;
  amethyst?: number;
  emerald?: number;
}

export interface IslandConfig {
  index: number; // 1..100
  id: string; // 'island_1'..'island_100'
  caveId: string; // 'cave_1'..'cave_100'
  name: string;
  biome: string;
  subtitle: string;
  seed: number;
  rx: number;
  ry: number;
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
  merchantName: string;
  captainName: string;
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
  armorTier?: number;
  level: number;
  coins?: number;
  maxIsland?: number;
  hatCrown: boolean;
  equippedHat?: string;
  skinId?: string;
  isOwner?: boolean;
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
  isOwner?: boolean;
  ts: number;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  coins: number;
  level: number;
  maxIsland: number;
  isOwner?: boolean;
  online?: boolean;
  updatedAt: number;
}

export interface TradePayload {
  id: string;
  fromId: string;
  fromName: string;
  toId: string;
  offerCoins: number;
  offerResource?: ResourceId;
  offerQty?: number;
  requestCoins: number;
  requestResource?: ResourceId;
  requestQty?: number;
  status: 'pending' | 'accepted' | 'declined';
  ts: number;
}

export interface GiftPayload {
  id: string;
  fromId: string;
  fromName: string;
  toId: string;
  coins: number;
  resource?: ResourceId;
  qty?: number;
  ts: number;
}

export type ToolKind = 'pickaxe' | 'axe' | 'sword' | 'shovel';

export type MobKind =
  | 'cow'
  | 'sheep'
  | 'chicken'
  | 'slime'
  | 'skeleton'
  | 'bat'
  | 'golem'
  | 'boss'
  | 'dragon';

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
  pickaxeTier: number; // -1..6 equipped pickaxe
  axeTier: number; // -1..6 equipped axe
  swordTier: number; // -1..6 equipped sword
  armorTier?: number; // -1..6 equipped armor
  ownedPickaxes?: number[];
  ownedAxes?: number[];
  ownedSwords?: number[];
  ownedArmors?: number[];
  hasShovel?: boolean;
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
  dragonDefeated?: boolean;
  tamedDragon?: boolean;
  dugPortal100?: boolean;
}

export interface PlayerProgress {
  name: string;
  color: string;
  room: string;
  coins: number;
  xp: number;
  currentIsland: number; // 1..100
  unlockedIslands: number[]; // e.g. [1, 2, ...]
  inventory: Inventory;
  hotbarSlots?: Array<ResourceId | null>; // length 4
  bagSlots?: Array<ResourceId | null>; // base length 6 + extraBagSlots
  extraBagSlots?: number; // purchasable extra slots (first costs 10000, +15% each)
  inventoryResetV2?: boolean; // one-time reset flag after price changed from 1000 to 10000
  upgrades: UpgradeState;
  stats: QuestStats;
  claimedQuests: string[];
  openedChests: number[];
  equippedSkin?: string;
  unlockedSkins?: string[];
  equippedHat?: string;
  unlockedHats?: string[];
  inDimension?: boolean;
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
  lapis: { id: 'lapis', label: 'Lazuursteen', sellPrice: 72, color: '#2563eb', accent: '#93c5fd' },
  diamond: { id: 'diamond', label: 'Diamant', sellPrice: 95, color: '#06b6d4', accent: '#a5f3fc' },
  ruby: { id: 'ruby', label: 'Robijn', sellPrice: 135, color: '#e11d48', accent: '#fda4af' },
  amethyst: { id: 'amethyst', label: 'Amethist', sellPrice: 160, color: '#9333ea', accent: '#d8b4fe' },
  emerald: { id: 'emerald', label: 'Emerald', sellPrice: 210, color: '#10b981', accent: '#6ee7b7' },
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
  { res: 'beef', amount: 25, cost: 650, label: '25 Koevlees', desc: 'Handig voor de Draak (200 nodig!)' },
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

export interface ArmorTierDef {
  tier: number;
  name: string;
  damageReduction: number; // 0..0.7
  bonusHp: number;
  costCoins: number;
  recipe: Partial<Inventory>;
  color: string;
  trimColor: string;
}

export const SHOVEL_COST = {
  coins: 50000,
  recipe: { wood: 10, iron: 20, diamond: 10, amethyst: 8 } as Partial<Inventory>,
};

export const PICKAXE_TIERS: PickaxeTierDef[] = [
  { tier: 0, name: 'Houten Pikhouweel', damage: 1.3, swingDuration: 0.36, swingCooldown: 0.42, costCoins: 15, recipe: { wood: 3 }, color: '#a16207', headColor: '#d97706' },
  { tier: 1, name: 'Stenen Pikhouweel', damage: 2.6, swingDuration: 0.31, swingCooldown: 0.36, costCoins: 75, recipe: { wood: 3, stone: 3 }, color: '#94a3b8', headColor: '#e2e8f0' },
  { tier: 2, name: 'IJzeren Pikhouweel', damage: 4.0, swingDuration: 0.26, swingCooldown: 0.30, costCoins: 150, recipe: { wood: 3, iron: 4 }, color: '#b08968', headColor: '#e6ccb2' },
  { tier: 3, name: 'Gouden Pikhouweel', damage: 6.0, swingDuration: 0.22, swingCooldown: 0.24, costCoins: 320, recipe: { wood: 3, gold: 4 }, color: '#f59e0b', headColor: '#fef08a' },
  { tier: 4, name: 'Diamanten Pikhouweel', damage: 9.5, swingDuration: 0.17, swingCooldown: 0.19, costCoins: 720, recipe: { wood: 3, diamond: 4 }, color: '#06b6d4', headColor: '#a5f3fc' },
  { tier: 5, name: 'Emerald Pikhouweel', damage: 14.5, swingDuration: 0.13, swingCooldown: 0.14, costCoins: 1550, recipe: { wood: 3, emerald: 4 }, color: '#10b981', headColor: '#6ee7b7' },
  { tier: 6, name: 'Amethist Pikhouweel', damage: 22.0, swingDuration: 0.10, swingCooldown: 0.11, costCoins: 3200, recipe: { wood: 4, amethyst: 4 }, color: '#9333ea', headColor: '#d8b4fe' },
];

export const AXE_TIERS: PickaxeTierDef[] = [
  { tier: 0, name: 'Houten Bijl', damage: 2.0, swingDuration: 0.36, swingCooldown: 0.42, costCoins: 15, recipe: { wood: 3 }, color: '#a16207', headColor: '#d97706' },
  { tier: 1, name: 'Stenen Bijl', damage: 3.8, swingDuration: 0.31, swingCooldown: 0.36, costCoins: 70, recipe: { wood: 3, stone: 3 }, color: '#94a3b8', headColor: '#e2e8f0' },
  { tier: 2, name: 'IJzeren Bijl', damage: 5.5, swingDuration: 0.26, swingCooldown: 0.30, costCoins: 140, recipe: { wood: 3, iron: 4 }, color: '#b08968', headColor: '#e6ccb2' },
  { tier: 3, name: 'Gouden Bijl', damage: 7.5, swingDuration: 0.22, swingCooldown: 0.24, costCoins: 300, recipe: { wood: 3, gold: 4 }, color: '#f59e0b', headColor: '#fef08a' },
  { tier: 4, name: 'Diamanten Bijl', damage: 11.5, swingDuration: 0.17, swingCooldown: 0.19, costCoins: 680, recipe: { wood: 3, diamond: 4 }, color: '#06b6d4', headColor: '#a5f3fc' },
  { tier: 5, name: 'Emerald Bijl', damage: 16.5, swingDuration: 0.13, swingCooldown: 0.14, costCoins: 1450, recipe: { wood: 3, emerald: 4 }, color: '#10b981', headColor: '#6ee7b7' },
  { tier: 6, name: 'Amethist Bijl', damage: 25.0, swingDuration: 0.10, swingCooldown: 0.11, costCoins: 2900, recipe: { wood: 4, amethyst: 4 }, color: '#9333ea', headColor: '#d8b4fe' },
];

export const SWORD_TIERS: PickaxeTierDef[] = [
  { tier: 0, name: 'Houten Zwaard', damage: 8, swingDuration: 0.34, swingCooldown: 0.38, costCoins: 15, recipe: { wood: 3 }, color: '#a16207', headColor: '#d97706' },
  { tier: 1, name: 'Stenen Zwaard', damage: 16, swingDuration: 0.30, swingCooldown: 0.33, costCoins: 80, recipe: { wood: 3, stone: 3 }, color: '#94a3b8', headColor: '#e2e8f0' },
  { tier: 2, name: 'IJzeren Zwaard', damage: 24, swingDuration: 0.25, swingCooldown: 0.28, costCoins: 165, recipe: { wood: 3, iron: 4 }, color: '#b08968', headColor: '#e6ccb2' },
  { tier: 3, name: 'Gouden Zwaard', damage: 34, swingDuration: 0.21, swingCooldown: 0.23, costCoins: 340, recipe: { wood: 3, gold: 4 }, color: '#f59e0b', headColor: '#fef08a' },
  { tier: 4, name: 'Diamanten Zwaard', damage: 54, swingDuration: 0.17, swingCooldown: 0.19, costCoins: 760, recipe: { wood: 3, diamond: 4 }, color: '#06b6d4', headColor: '#a5f3fc' },
  { tier: 5, name: 'Emerald Zwaard', damage: 85, swingDuration: 0.13, swingCooldown: 0.15, costCoins: 1650, recipe: { wood: 3, emerald: 4 }, color: '#10b981', headColor: '#6ee7b7' },
  { tier: 6, name: 'Amethist Zwaard', damage: 135, swingDuration: 0.11, swingCooldown: 0.12, costCoins: 3500, recipe: { wood: 4, amethyst: 4 }, color: '#9333ea', headColor: '#d8b4fe' },
];

export const ARMOR_TIERS: ArmorTierDef[] = [
  { tier: 0, name: 'Leren Pantser', damageReduction: 0.12, bonusHp: 15, costCoins: 80, recipe: { wood: 4 }, color: '#92400e', trimColor: '#d97706' },
  { tier: 1, name: 'Stenen Pantser', damageReduction: 0.22, bonusHp: 30, costCoins: 240, recipe: { stone: 6 }, color: '#64748b', trimColor: '#cbd5e1' },
  { tier: 2, name: 'IJzeren Pantser', damageReduction: 0.34, bonusHp: 50, costCoins: 620, recipe: { iron: 8 }, color: '#94a3b8', trimColor: '#f1f5f9' },
  { tier: 3, name: 'Gouden Pantser', damageReduction: 0.44, bonusHp: 75, costCoins: 1400, recipe: { gold: 8 }, color: '#f59e0b', trimColor: '#fef08a' },
  { tier: 4, name: 'Diamanten Pantser', damageReduction: 0.54, bonusHp: 105, costCoins: 3100, recipe: { diamond: 8 }, color: '#06b6d4', trimColor: '#a5f3fc' },
  { tier: 5, name: 'Emerald Pantser', damageReduction: 0.62, bonusHp: 140, costCoins: 6800, recipe: { emerald: 8 }, color: '#10b981', trimColor: '#6ee7b7' },
  { tier: 6, name: 'Amethist Pantser', damageReduction: 0.70, bonusHp: 190, costCoins: 14000, recipe: { amethyst: 10 }, color: '#9333ea', trimColor: '#f0abfc' },
];

export const PLAYER_COLORS = [
  { id: '#e11d48', label: 'Koraal' },
  { id: '#0284c7', label: 'Oceaan' },
  { id: '#16a34a', label: 'Emerald' },
  { id: '#d97706', label: 'Amber' },
  { id: '#7c3aed', label: 'Iris' },
  { id: '#0f766e', label: 'Lagune' },
] as const;

export type HatId =
  | 'none'
  | 'straw_hat'
  | 'pirate_hat'
  | 'viking_helm'
  | 'wizard_hat'
  | 'dragon_helm'
  | 'golden_crown'
  | 'diamond_crown'
  | 'cosmic_halo'
  | 'amethyst_crown';

export interface HatDef {
  id: HatId;
  name: string;
  description: string;
  costCoins: number;
  color: string;
  accent: string;
  isGadget?: boolean;
}

export const HAT_ITEMS: HatDef[] = [
  { id: 'none', name: 'Geen Hoed', description: 'Laat je kapsel of skin-hoed zien.', costCoins: 0, color: '#64748b', accent: '#cbd5e1' },
  { id: 'straw_hat', name: 'Strohoed', description: 'Zonnige strandhoed voor op de eilanden.', costCoins: 250, color: '#eab308', accent: '#dc2626' },
  { id: 'pirate_hat', name: 'Piratenhoed', description: 'Stoere kapiteinshoed met gouden rand.', costCoins: 850, color: '#1e293b', accent: '#fbbf24' },
  { id: 'viking_helm', name: 'Vikinghelm', description: 'IJzeren helm met witte hoorns.', costCoins: 2400, color: '#94a3b8', accent: '#f8fafc' },
  { id: 'wizard_hat', name: 'Tovenaarshoed', description: 'Magische puntmuts vol sterretjes.', costCoins: 6500, color: '#4c1d95', accent: '#fde047', isGadget: true },
  { id: 'dragon_helm', name: 'Drakenhelm', description: 'Gesmeed uit de schubben van de grot-draak.', costCoins: 14500, color: '#991b1b', accent: '#fb923c', isGadget: true },
  { id: 'golden_crown', name: 'Gouden Kroon', description: 'Koninklijke kroon vol edelstenen — echte status!', costCoins: 25000, color: '#fbbf24', accent: '#f43f5e', isGadget: true },
  { id: 'diamond_crown', name: 'Diamanten Kroon', description: 'IJzig schitterende kroon van puur diamant.', costCoins: 65000, color: '#22d3ee', accent: '#e0f2fe', isGadget: true },
  { id: 'cosmic_halo', name: 'Kosmische Kroon', description: 'Zwevende gouden aura-ring rond je hoofd!', costCoins: 120000, color: '#fde047', accent: '#a855f7', isGadget: true },
  { id: 'amethyst_crown', name: 'Amethist Keizerskroon', description: 'Het allerduurste koningsgadget in de game.', costCoins: 200000, color: '#a855f7', accent: '#fde047', isGadget: true },
];

export function getHatDef(hatId?: string): HatDef {
  return HAT_ITEMS.find((h) => h.id === hatId) || HAT_ITEMS[0];
}

export const LIMITED_2027_GOLD_EXPIRES_AT = '2027-01-12T23:59:59+01:00'; // Dinsdag 12 jan 2027 23:59 (woensdag 00:00 weg)
export const LIMITED_2026_PURPLE_EXPIRES_AT = '2027-01-12T23:59:59+01:00'; // 10 dagen limited timer

export type SkinId =
  | 'classic'
  | 'pirate'
  | 'knight'
  | 'ninja'
  | 'royal'
  | 'arctic'
  | 'volcano'
  | 'emerald_legend'
  | 'cyber_blue'
  | 'desert_nomad'
  | 'forest_ranger'
  | 'samurai'
  | 'crystal_mage'
  | 'obsidian_lord'
  | 'phoenix'
  | 'ocean_king'
  | 'storm_titan'
  | 'starlight'
  | 'shadow_dragon'
  | 'galaxy_emperor'
  | 'lapis_guardian'
  | 'ruby_warlord'
  | 'amethyst_god'
  | 'purple_2026'
  | 'gold_2027';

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
  hatKind:
    | 'none'
    | 'bandana'
    | 'helmet'
    | 'ninja_band'
    | 'beret'
    | 'winter_hat'
    | 'fire_horns'
    | 'emerald_hood'
    | 'top_hat_2026'
    | 'top_hat_2027';
  hatColor: string;
  hatAccent: string;
  auraColor?: string;
  useCustomColor?: boolean;
  limitedUntil?: string;
}

export const PLAYER_SKINS: SkinDef[] = [
  { id: 'classic', name: 'Ontdekker', description: 'De klassieke eilandoutfit (volgt jouw gekozen kleur).', costCoins: 0, torsoColor: '#0284c7', scarfColor: '#fbbf24', pantsColor: '#1e293b', bootColor: '#78350f', hairColor: '#451a03', beltColor: '#583101', buckleColor: '#fbbf24', hatKind: 'none', hatColor: '#0284c7', hatAccent: '#fbbf24', useCustomColor: true },
  { id: 'pirate', name: 'Piraat', description: 'Stoere zeekapitein met rode bandana.', costCoins: 150, torsoColor: '#991b1b', scarfColor: '#fbbf24', pantsColor: '#1f2937', bootColor: '#451a03', hairColor: '#292524', beltColor: '#78350f', buckleColor: '#fde047', hatKind: 'bandana', hatColor: '#dc2626', hatAccent: '#fde047' },
  { id: 'knight', name: 'Eilandridder', description: 'Zilveren harnas met oceaanblauwe mantel.', costCoins: 320, torsoColor: '#94a3b8', scarfColor: '#0284c7', pantsColor: '#475569', bootColor: '#334155', hairColor: '#475569', beltColor: '#334155', buckleColor: '#e2e8f0', hatKind: 'helmet', hatColor: '#cbd5e1', hatAccent: '#38bdf8' },
  { id: 'ninja', name: 'Schaduwninja', description: 'Snelle zwarte ninja-outfit.', costCoins: 550, torsoColor: '#111827', scarfColor: '#ef4444', pantsColor: '#030712', bootColor: '#1f2937', hairColor: '#0f172a', beltColor: '#dc2626', buckleColor: '#f8fafc', hatKind: 'ninja_band', hatColor: '#ef4444', hatAccent: '#e2e8f0' },
  { id: 'royal', name: 'Koningsoutfit', description: 'Vorstelijk paars gewaad met goud.', costCoins: 850, torsoColor: '#6d28d9', scarfColor: '#fde047', pantsColor: '#312e81', bootColor: '#713f12', hairColor: '#451a03', beltColor: '#fbbf24', buckleColor: '#f43f5e', hatKind: 'beret', hatColor: '#5b21b6', hatAccent: '#fde047', auraColor: 'rgba(167, 139, 250, 0.28)' },
  { id: 'arctic', name: 'Poolreiziger', description: 'Warme witte winterjas met ijsblauwe muts.', costCoins: 1200, torsoColor: '#e0f2fe', scarfColor: '#06b6d4', pantsColor: '#0f172a', bootColor: '#38bdf8', hairColor: '#94a3b8', beltColor: '#0284c7', buckleColor: '#f8fafc', hatKind: 'winter_hat', hatColor: '#0ea5e9', hatAccent: '#f0f9ff', auraColor: 'rgba(125, 211, 252, 0.26)' },
  { id: 'volcano', name: 'Vulkaanmeester', description: 'Obsidiaan pantser met vlammenhoorns.', costCoins: 1800, torsoColor: '#292524', scarfColor: '#f97316', pantsColor: '#1c1917', bootColor: '#7c2d12', hairColor: '#1c1917', beltColor: '#ea580c', buckleColor: '#fde047', hatKind: 'fire_horns', hatColor: '#ea580c', hatAccent: '#fef08a', auraColor: 'rgba(249, 115, 22, 0.30)' },
  { id: 'emerald_legend', name: 'Emerald Legende', description: 'Smaragdgroene kampioen met magische gloed.', costCoins: 2600, torsoColor: '#059669', scarfColor: '#fde047', pantsColor: '#064e3b', bootColor: '#065f46', hairColor: '#064e3b', beltColor: '#fbbf24', buckleColor: '#6ee7b7', hatKind: 'emerald_hood', hatColor: '#10b981', hatAccent: '#fde047', auraColor: 'rgba(52, 211, 153, 0.36)' },
  // +15 new increasingly expensive skins!
  { id: 'desert_nomad', name: 'Woestijnnomade', description: 'Luchtige gouden mantel voor hete kusten.', costCoins: 3800, torsoColor: '#d97706', scarfColor: '#fef3c7', pantsColor: '#78350f', bootColor: '#451a03', hairColor: '#292524', beltColor: '#fbbf24', buckleColor: '#38bdf8', hatKind: 'bandana', hatColor: '#f59e0b', hatAccent: '#fef3c7' },
  { id: 'forest_ranger', name: 'Woudwachter', description: 'Groene jagersoutfit uit de diepe bossen.', costCoins: 5200, torsoColor: '#15803d', scarfColor: '#a3e635', pantsColor: '#14532d', bootColor: '#451a03', hairColor: '#713f12', beltColor: '#78350f', buckleColor: '#bef264', hatKind: 'emerald_hood', hatColor: '#166534', hatAccent: '#a3e635' },
  { id: 'cyber_blue', name: 'Neon Duiker', description: 'Elektrisch blauw pak met cyaangloed.', costCoins: 7500, torsoColor: '#0369a1', scarfColor: '#22d3ee', pantsColor: '#082f49', bootColor: '#06b6d4', hairColor: '#0c4a6e', beltColor: '#38bdf8', buckleColor: '#e0f2fe', hatKind: 'ninja_band', hatColor: '#22d3ee', hatAccent: '#ffffff', auraColor: 'rgba(34, 211, 238, 0.32)' },
  { id: 'samurai', name: 'Rode Samoerai', description: 'Klassieke samoerai in karmijnrood harnas.', costCoins: 10500, torsoColor: '#b91c1c', scarfColor: '#111827', pantsColor: '#450a0a', bootColor: '#1c1917', hairColor: '#09090b', beltColor: '#fbbf24', buckleColor: '#fde047', hatKind: 'helmet', hatColor: '#dc2626', hatAccent: '#fbbf24', auraColor: 'rgba(239, 68, 68, 0.25)' },
  { id: 'lapis_guardian', name: 'Lazuurwachter', description: 'Beschermer van het diepe lazuursteen.', costCoins: 14500, torsoColor: '#1d4ed8', scarfColor: '#93c5fd', pantsColor: '#1e3a8a', bootColor: '#172554', hairColor: '#1e3a8a', beltColor: '#60a5fa', buckleColor: '#fde047', hatKind: 'helmet', hatColor: '#2563eb', hatAccent: '#93c5fd', auraColor: 'rgba(59, 130, 246, 0.35)' },
  { id: 'crystal_mage', name: 'Kristalmagiër', description: 'Lichtgevende tovenaar met ijskristallen.', costCoins: 19500, torsoColor: '#0891b2', scarfColor: '#f0abfc', pantsColor: '#164e63', bootColor: '#0e7490', hairColor: '#e0f2fe', beltColor: '#a5f3fc', buckleColor: '#f0abfc', hatKind: 'beret', hatColor: '#06b6d4', hatAccent: '#f5d0fe', auraColor: 'rgba(103, 232, 249, 0.34)' },
  { id: 'obsidian_lord', name: 'Obsidiaanheer', description: 'Duister pantser van vulkanisch glas.', costCoins: 26000, torsoColor: '#18181b', scarfColor: '#a855f7', pantsColor: '#09090b', bootColor: '#27272a', hairColor: '#09090b', beltColor: '#9333ea', buckleColor: '#e879f9', hatKind: 'fire_horns', hatColor: '#7e22ce', hatAccent: '#f0abfc', auraColor: 'rgba(168, 85, 247, 0.36)' },
  { id: 'ruby_warlord', name: 'Robijnkrijger', description: 'Glanzende veldheer van het robijnrijk.', costCoins: 35000, torsoColor: '#be123c', scarfColor: '#fda4af', pantsColor: '#4c0519', bootColor: '#881337', hairColor: '#4c0519', beltColor: '#fb7185', buckleColor: '#fde047', hatKind: 'helmet', hatColor: '#e11d48', hatAccent: '#fde047', auraColor: 'rgba(244, 63, 94, 0.38)' },
  { id: 'phoenix', name: 'Feniksrijder', description: 'Vlammenvogel-aura die straalt als de zon.', costCoins: 48000, torsoColor: '#ea580c', scarfColor: '#fde047', pantsColor: '#7c2d12', bootColor: '#dc2626', hairColor: '#facc15', beltColor: '#f97316', buckleColor: '#fef08a', hatKind: 'fire_horns', hatColor: '#facc15', hatAccent: '#ef4444', auraColor: 'rgba(251, 146, 60, 0.42)' },
  { id: 'ocean_king', name: 'Oceaankoning', description: 'Heerser over alle 100 eilanden.', costCoins: 64000, torsoColor: '#0d9488', scarfColor: '#fde047', pantsColor: '#134e4a', bootColor: '#0f766e', hairColor: '#99f6e4', beltColor: '#fbbf24', buckleColor: '#22d3ee', hatKind: 'beret', hatColor: '#14b8a6', hatAccent: '#fde047', auraColor: 'rgba(45, 212, 191, 0.38)' },
  { id: 'storm_titan', name: 'Stormtitaan', description: 'Donder en bliksem in één legendarische outfit.', costCoins: 85000, torsoColor: '#334155', scarfColor: '#fde047', pantsColor: '#0f172a', bootColor: '#1e293b', hairColor: '#e2e8f0', beltColor: '#facc15', buckleColor: '#38bdf8', hatKind: 'helmet', hatColor: '#475569', hatAccent: '#fde047', auraColor: 'rgba(250, 204, 21, 0.36)' },
  { id: 'starlight', name: 'Sterrenlicht', description: 'Fonkelende nachthemel rond je hele outfit.', costCoins: 110000, torsoColor: '#312e81', scarfColor: '#fef08a', pantsColor: '#1e1b4b', bootColor: '#4338ca', hairColor: '#fef9c3', beltColor: '#e879f9', buckleColor: '#fef08a', hatKind: 'emerald_hood', hatColor: '#4f46e5', hatAccent: '#fef08a', auraColor: 'rgba(129, 140, 248, 0.42)' },
  { id: 'shadow_dragon', name: 'Schaduwdraak', description: 'Gepantserd als de Grote Koningsdraak.', costCoins: 140000, torsoColor: '#3b0764', scarfColor: '#f43f5e', pantsColor: '#0f172a', bootColor: '#581c87', hairColor: '#1e1b4b', beltColor: '#e11d48', buckleColor: '#fde047', hatKind: 'fire_horns', hatColor: '#e11d48', hatAccent: '#f0abfc', auraColor: 'rgba(225, 29, 72, 0.42)' },
  { id: 'galaxy_emperor', name: 'Melkwegkeizer', description: 'Kosmische macht uit de Kristal-Dimensie.', costCoins: 170000, torsoColor: '#581c87', scarfColor: '#38bdf8', pantsColor: '#020617', bootColor: '#4c1d95', hairColor: '#c084fc', beltColor: '#22d3ee', buckleColor: '#fde047', hatKind: 'beret', hatColor: '#7e22ce', hatAccent: '#38bdf8', auraColor: 'rgba(192, 132, 252, 0.48)' },
  { id: 'amethyst_god', name: 'Amethist Godheid', description: 'Ultra-zeldzaam paars lichtpantser.', costCoins: 185000, torsoColor: '#9333ea', scarfColor: '#fde047', pantsColor: '#3b0764', bootColor: '#6b21a8', hairColor: '#f5d0fe', beltColor: '#fbbf24', buckleColor: '#ffffff', hatKind: 'emerald_hood', hatColor: '#a855f7', hatAccent: '#fde047', auraColor: 'rgba(216, 180, 254, 0.5)' },
  {
    id: 'purple_2026',
    name: 'LIMITED 2026 Paarse Skin',
    description: 'EXCLUSIEF! Paarse koningsoutfit met echte 2026-hoed, mantel & amethist-aura.',
    costCoins: 150000,
    torsoColor: '#3b0764',
    scarfColor: '#e879f9',
    pantsColor: '#1e1b4b',
    bootColor: '#6b21a8',
    hairColor: '#f5d0fe',
    beltColor: '#e879f9',
    buckleColor: '#fde047',
    hatKind: 'top_hat_2026',
    hatColor: '#9333ea',
    hatAccent: '#f5d0fe',
    auraColor: 'rgba(192, 132, 252, 0.72)',
    limitedUntil: LIMITED_2026_PURPLE_EXPIRES_AT,
  },
  {
    id: 'gold_2027',
    name: 'LIMITED 2027 Gold Skin',
    description: 'EXCLUSIEF! Unieke 2027-hoed, koningsmantel & gouden aura. Verdwijnt dinsdag 12 jan 2027 om 23:59!',
    costCoins: 200000,
    torsoColor: '#111827',
    scarfColor: '#facc15',
    pantsColor: '#1e1b18',
    bootColor: '#d97706',
    hairColor: '#fef08a',
    beltColor: '#fde047',
    buckleColor: '#38bdf8',
    hatKind: 'top_hat_2027',
    hatColor: '#facc15',
    hatAccent: '#ffffff',
    auraColor: 'rgba(253, 224, 71, 0.72)',
    limitedUntil: LIMITED_2027_GOLD_EXPIRES_AT,
  },
];

export interface DroppedChest {
  id: string;
  zone: ZoneId;
  x: number;
  y: number;
  resource: ResourceId;
  amount: number;
  createdAt: number;
  expiresAt: number;
}

export function isSkinAvailable(skin: SkinDef, nowMs = Date.now()): boolean {
  if (!skin.limitedUntil) return true;
  return nowMs < new Date(skin.limitedUntil).getTime();
}

export function getSkinDef(skinId?: string): SkinDef {
  return PLAYER_SKINS.find((s) => s.id === skinId) || PLAYER_SKINS[0];
}

export const RESOURCE_ORDER: ResourceId[] = [
  'wood',
  'stone',
  'coal',
  'iron',
  'gold',
  'lapis',
  'diamond',
  'ruby',
  'amethyst',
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

export const OWNER_EMAIL = 'zeddayadam@gmail.com';
export const OWNER_DISPLAY_NAME = 'Adam zedday';

export function isOwnerIdentity(email?: string | null, name?: string | null): boolean {
  if (email && email.trim().toLowerCase() === OWNER_EMAIL) return true;
  if (name && name.trim().toLowerCase() === OWNER_DISPLAY_NAME.toLowerCase()) return true;
  return false;
}

const BAD_WORDS = [
  'fuck', 'fucking', 'fuk', 'shit', 'bitch', 'asshole', 'dick', 'pussy', 'cunt', 'nigger', 'nigga', 'faggot',
  'kanker', 'kut', 'klote', 'hoer', 'slet', 'tyfus', 'tering', 'godver', 'godverdomme', 'lul', 'pik', 'flikker', 'mongool',
];

export function censorChat(text: string): string {
  let out = text;
  for (const w of BAD_WORDS) {
    const re = new RegExp(`\\b${w}\\w*`, 'gi');
    out = out.replace(re, '#####');
  }
  return out;
}

/** Formats a coin price cleanly: shows 'M' ONLY for 1,000,000 or more (never confusing 'm' for 200 or 20.000). */
export function formatPrice(amount: number): string {
  if (amount >= 1_000_000) {
    const millions = amount / 1_000_000;
    const formatted = Number.isInteger(millions)
      ? millions.toString()
      : millions.toFixed(1).replace(/\.0$/, '').replace('.', ',');
    return `${formatted}M`;
  }
  return Math.round(amount).toLocaleString('nl-NL');
}

