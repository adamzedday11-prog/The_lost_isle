import type {
  CavePillar,
  CavePool,
  DecorProp,
  IslandConfig,
  NodeKind,
  QuestDef,
  ResourceId,
  TorchProp,
  WorldNode,
  ZoneId,
} from './types.ts';

export const ISLAND_WORLD_WIDTH = 3600;
export const ISLAND_WORLD_HEIGHT = 2800;
export const ISLAND_CENTER_X = ISLAND_WORLD_WIDTH / 2;
export const ISLAND_CENTER_Y = ISLAND_WORLD_HEIGHT / 2;

export const CAVE_WIDTH = 2100;
export const CAVE_HEIGHT = 1560;

export const ISLANDS: IslandConfig[] = [
  {
    index: 1,
    id: 'island_1',
    caveId: 'cave_1',
    name: 'Zonne-Eiland',
    biome: 'Tropisch Strand',
    subtitle: 'Het starteiland — koop hier eerst een pikhouweel!',
    seed: 1.1,
    rx: 560,
    ry: 460,
    oceanTop: '#0b5a78',
    oceanBot: '#083f56',
    reefColor: '#2ec4c4',
    sandOuter: '#d4a359',
    sandInner: '#f7dd9c',
    grassOuter: '#3e8e46',
    grassInner: '#6bbf59',
    caveWall: '#2b3444',
    caveFloor: '#4e5968',
    caveAccent: '#fbbf24',
    ambientKind: 'sun',
    hasChest: false,
    isGrandChest: false,
    chestCoins: 0,
    chestLoot: {},
    requiredLevel: 1,
    boatName: 'Starteiland',
    boatHullColor: '#6f4518',
    boatSailColor: '#fff7ed',
    boatCost: { coins: 0 },
    voyageScene: 'tiny_sunny',
    voyageCaption: 'Terug naar de warme zon van Zonne-Eiland.',
    merchantName: 'Bram',
    captainName: 'Kapitein Klaas',
    treeKind: 'tree_palm',
    ores: [
      ['stone', 14],
      ['stone_large', 4],
      ['coal', 5],
      ['iron', 4],
    ],
    caveOres: [
      ['stone_large', 14],
      ['stone', 26],
      ['coal', 10],
      ['iron', 9],
      ['gold', 3],
    ],
  },
  {
    index: 2,
    id: 'island_2',
    caveId: 'cave_2',
    name: 'Schatbaai',
    biome: 'Palmlagune',
    subtitle: 'Klein maar rijk — een verborgen kist wacht hier!',
    seed: 2.3,
    rx: 510,
    ry: 420,
    oceanTop: '#0c6b86',
    oceanBot: '#08475c',
    reefColor: '#3dd4c8',
    sandOuter: '#d9a760',
    sandInner: '#fae3aa',
    grassOuter: '#2f8a52',
    grassInner: '#56c271',
    caveWall: '#243440',
    caveFloor: '#485a66',
    caveAccent: '#38bdf8',
    ambientKind: 'sun',
    hasChest: true,
    isGrandChest: false,
    chestCoins: 300,
    chestLoot: { wood: 14, stone: 16, iron: 6 },
    requiredLevel: 20,
    boatName: 'Eiken Vlot',
    boatHullColor: '#8d5524',
    boatSailColor: '#fef3c7',
    boatCost: { coins: 1800, wood: 45, stone: 35, iron: 10 },
    voyageScene: 'tiny_sunny',
    voyageCaption: 'Een rustige vaart richting de kleine kist van Schatbaai.',
    merchantName: 'Nora',
    captainName: 'Kapitein Dirk',
    treeKind: 'tree_palm',
    ores: [
      ['stone', 13],
      ['stone_large', 5],
      ['coal', 6],
      ['iron', 6],
      ['gold', 2],
    ],
    caveOres: [
      ['stone_large', 15],
      ['stone', 26],
      ['coal', 10],
      ['iron', 12],
      ['gold', 5],
    ],
  },
  {
    index: 3,
    id: 'island_3',
    caveId: 'cave_3',
    name: 'Moseiland',
    biome: 'Diep Oerbos',
    subtitle: 'Dichte bossen en rotswanden vol ijzer.',
    seed: 3.4,
    rx: 650,
    ry: 520,
    oceanTop: '#0a4d66',
    oceanBot: '#07354a',
    reefColor: '#259f9f',
    sandOuter: '#c29958',
    sandInner: '#e6c989',
    grassOuter: '#27663a',
    grassInner: '#3f9653',
    caveWall: '#253138',
    caveFloor: '#465459',
    caveAccent: '#86efac',
    ambientKind: 'sun',
    hasChest: false,
    isGrandChest: false,
    chestCoins: 0,
    chestLoot: {},
    requiredLevel: 42,
    boatName: 'Drijfhoutsloep',
    boatHullColor: '#6c4f3d',
    boatSailColor: '#d1fae5',
    boatCost: { coins: 3400, wood: 60, stone: 50, iron: 22, gold: 6 },
    voyageScene: 'giant_forest',
    voyageCaption: 'De hoge bomen van Moseiland rijzen op uit de horizon.',
    merchantName: 'Sem',
    captainName: 'Kapitein Lotte',
    treeKind: 'tree_oak',
    ores: [
      ['stone', 16],
      ['stone_large', 7],
      ['coal', 8],
      ['iron', 9],
      ['gold', 3],
    ],
    caveOres: [
      ['stone_large', 16],
      ['stone', 28],
      ['coal', 11],
      ['iron', 14],
      ['gold', 7],
    ],
  },
  {
    index: 4,
    id: 'island_4',
    caveId: 'cave_4',
    name: 'Klifhaven',
    biome: 'Rotskust',
    subtitle: 'Ruige rotsen en een glimmende kist aan de noordkant.',
    seed: 4.5,
    rx: 680,
    ry: 540,
    oceanTop: '#0f4463',
    oceanBot: '#092c42',
    reefColor: '#3aa0b8',
    sandOuter: '#b89f7c',
    sandInner: '#dcc8a8',
    grassOuter: '#4f6d52',
    grassInner: '#6b946a',
    caveWall: '#262b38',
    caveFloor: '#485063',
    caveAccent: '#fbbf24',
    ambientKind: 'sun',
    hasChest: true,
    isGrandChest: false,
    chestCoins: 650,
    chestLoot: { iron: 12, gold: 6, coal: 14 },
    requiredLevel: 66,
    boatName: 'Stenen Pont',
    boatHullColor: '#52525b',
    boatSailColor: '#e2e8f0',
    boatCost: { coins: 5600, wood: 70, stone: 75, iron: 32, gold: 12 },
    voyageScene: 'rock_crash',
    voyageCaption: 'Pas op voor de scherpe rotsen voor Klifhaven!',
    merchantName: 'Tess',
    captainName: 'Kapitein Pieter',
    treeKind: 'tree_pine',
    ores: [
      ['stone', 18],
      ['stone_large', 9],
      ['coal', 9],
      ['iron', 10],
      ['gold', 5],
    ],
    caveOres: [
      ['stone_large', 18],
      ['stone', 30],
      ['coal', 10],
      ['iron', 15],
      ['gold', 10],
    ],
  },
  {
    index: 5,
    id: 'island_5',
    caveId: 'cave_5',
    name: 'Kersenbloesem-Eiland',
    biome: 'Blossembos',
    subtitle: 'Roze bladeren waaien over goudaders.',
    seed: 5.6,
    rx: 700,
    ry: 550,
    oceanTop: '#165373',
    oceanBot: '#0f3652',
    reefColor: '#56c2cf',
    sandOuter: '#e3b896',
    sandInner: '#fbe0cb',
    grassOuter: '#508c55',
    grassInner: '#78bf74',
    caveWall: '#382a3b',
    caveFloor: '#57485c',
    caveAccent: '#f9a8d4',
    ambientKind: 'petal',
    hasChest: false,
    isGrandChest: false,
    chestCoins: 0,
    chestLoot: {},
    requiredLevel: 92,
    boatName: 'IJzeren Kotter',
    boatHullColor: '#475569',
    boatSailColor: '#fce7f3',
    boatCost: { coins: 8500, wood: 75, iron: 40, gold: 20, diamond: 4 },
    voyageScene: 'dolphin_lagoon',
    voyageCaption: 'Dolfijnen zwemmen vrolijk mee richting Kersenbloesem-Eiland.',
    merchantName: 'Mei',
    captainName: 'Kapitein Bas',
    treeKind: 'tree_cherry',
    ores: [
      ['stone', 16],
      ['stone_large', 8],
      ['iron', 10],
      ['gold', 8],
      ['diamond', 2],
    ],
    caveOres: [
      ['stone_large', 18],
      ['stone', 30],
      ['iron', 12],
      ['gold', 12],
      ['diamond', 5],
    ],
  },
  {
    index: 6,
    id: 'island_6',
    caveId: 'cave_6',
    name: 'Goudkust',
    biome: 'Gouden Savanne',
    subtitle: 'Rijk aan goudaders met een waardevolle schatkist.',
    seed: 6.7,
    rx: 750,
    ry: 580,
    oceanTop: '#0d5669',
    oceanBot: '#073545',
    reefColor: '#4ad1c0',
    sandOuter: '#d9a441',
    sandInner: '#f7d87c',
    grassOuter: '#8d9b37',
    grassInner: '#bac44d',
    caveWall: '#3a3222',
    caveFloor: '#5b4f39',
    caveAccent: '#fde047',
    ambientKind: 'sun',
    hasChest: true,
    isGrandChest: false,
    chestCoins: 1200,
    chestLoot: { gold: 10, diamond: 5 },
    requiredLevel: 118,
    boatName: 'Gouden Karveel',
    boatHullColor: '#b45309',
    boatSailColor: '#fef08a',
    boatCost: { coins: 12500, wood: 80, stone: 60, gold: 28, diamond: 10 },
    voyageScene: 'tiny_sunny',
    voyageCaption: 'Het zonlicht weerkaatst op de kusten van Goudkust.',
    merchantName: 'Lucas',
    captainName: 'Kapitein Roos',
    treeKind: 'tree_palm',
    ores: [
      ['stone', 18],
      ['stone_large', 9],
      ['gold', 12],
      ['diamond', 4],
    ],
    caveOres: [
      ['stone_large', 20],
      ['stone', 26],
      ['iron', 12],
      ['gold', 16],
      ['diamond', 8],
    ],
  },
  {
    index: 7,
    id: 'island_7',
    caveId: 'cave_7',
    name: 'IJsberg-Eiland',
    biome: 'IJzige Toendra',
    subtitle: 'Koude wind en fonkelende diamanten.',
    seed: 7.8,
    rx: 780,
    ry: 610,
    oceanTop: '#113c63',
    oceanBot: '#092440',
    reefColor: '#7dd3fc',
    sandOuter: '#93c5fd',
    sandInner: '#dbeafe',
    grassOuter: '#cbd5e1',
    grassInner: '#f1f5f9',
    caveWall: '#1e3a5f',
    caveFloor: '#36557a',
    caveAccent: '#7dd3fc',
    ambientKind: 'snow',
    hasChest: false,
    isGrandChest: false,
    chestCoins: 0,
    chestLoot: {},
    requiredLevel: 146,
    boatName: 'IJskruiser',
    boatHullColor: '#0284c7',
    boatSailColor: '#e0f2fe',
    boatCost: { coins: 17500, wood: 85, iron: 45, gold: 32, diamond: 16, ruby: 4 },
    voyageScene: 'twilight_storm',
    voyageCaption: 'De golven worden kouder bij IJsberg-Eiland.',
    merchantName: 'Fleur',
    captainName: 'Kapitein Sven',
    treeKind: 'tree_snow',
    ores: [
      ['stone', 18],
      ['stone_large', 10],
      ['gold', 10],
      ['diamond', 8],
      ['ruby', 2],
    ],
    caveOres: [
      ['stone_large', 20],
      ['stone', 28],
      ['iron', 10],
      ['gold', 12],
      ['diamond', 14],
      ['ruby', 5],
    ],
  },
  {
    index: 8,
    id: 'island_8',
    caveId: 'cave_8',
    name: 'Diamantkloof',
    biome: 'Kristalveld',
    subtitle: 'Vol diamanten en een grote blauwe schatkist!',
    seed: 8.9,
    rx: 820,
    ry: 630,
    oceanTop: '#0b3d5c',
    oceanBot: '#06263d',
    reefColor: '#22d3ee',
    sandOuter: '#67e8f9',
    sandInner: '#cffafe',
    grassOuter: '#0e7490',
    grassInner: '#22b8cf',
    caveWall: '#163547',
    caveFloor: '#2a5369',
    caveAccent: '#22d3ee',
    ambientKind: 'sparkle',
    hasChest: true,
    isGrandChest: false,
    chestCoins: 2100,
    chestLoot: { diamond: 9, ruby: 6 },
    requiredLevel: 174,
    boatName: 'Diamanten Jacht',
    boatHullColor: '#0e7490',
    boatSailColor: '#cffafe',
    boatCost: { coins: 24000, wood: 85, gold: 35, diamond: 24, ruby: 10 },
    voyageScene: 'dolphin_lagoon',
    voyageCaption: 'Een heldere lagune leidt naar Diamantkloof.',
    merchantName: 'Jasmijn',
    captainName: 'Kapitein Milan',
    treeKind: 'tree_pine',
    ores: [
      ['stone', 18],
      ['stone_large', 12],
      ['diamond', 12],
      ['ruby', 5],
    ],
    caveOres: [
      ['stone_large', 22],
      ['stone', 28],
      ['iron', 10],
      ['diamond', 16],
      ['ruby', 10],
    ],
  },
  {
    index: 9,
    id: 'island_9',
    caveId: 'cave_9',
    name: 'Vulkaan-Eiland',
    biome: 'Vuurrots',
    subtitle: 'Glinsterende robijnen diep in de donkere rotsen.',
    seed: 9.1,
    rx: 840,
    ry: 650,
    oceanTop: '#2c2538',
    oceanBot: '#181424',
    reefColor: '#fb7185',
    sandOuter: '#4b3b3b',
    sandInner: '#785e58',
    grassOuter: '#3f3535',
    grassInner: '#5c4742',
    caveWall: '#2b1b22',
    caveFloor: '#472c34',
    caveAccent: '#f43f5e',
    ambientKind: 'ember',
    hasChest: false,
    isGrandChest: false,
    chestCoins: 0,
    chestLoot: {},
    requiredLevel: 202,
    boatName: 'Obsidiaan Schoener',
    boatHullColor: '#27272a',
    boatSailColor: '#fecdd3',
    boatCost: { coins: 32000, stone: 90, diamond: 30, ruby: 18, emerald: 6 },
    voyageScene: 'volcanic_glow',
    voyageCaption: 'Gloeiende vonken zweven boven de kust van Vulkaan-Eiland.',
    merchantName: 'Daan',
    captainName: 'Kapitein Storm',
    treeKind: 'tree_pine',
    ores: [
      ['stone', 20],
      ['stone_large', 12],
      ['gold', 10],
      ['diamond', 10],
      ['ruby', 10],
    ],
    caveOres: [
      ['stone_large', 24],
      ['stone', 28],
      ['iron', 10],
      ['diamond', 14],
      ['ruby', 16],
      ['emerald', 2],
    ],
  },
  {
    index: 10,
    id: 'island_10',
    caveId: 'cave_10',
    name: 'Robijn-Archipel',
    biome: 'Karmijn Vallei',
    subtitle: 'Rode robijnen en een verborgen kist boordevol waarde!',
    seed: 10.2,
    rx: 890,
    ry: 680,
    oceanTop: '#312340',
    oceanBot: '#1c1229',
    reefColor: '#f43f5e',
    sandOuter: '#be6a7a',
    sandInner: '#f0b6bf',
    grassOuter: '#881337',
    grassInner: '#be123c',
    caveWall: '#3b1525',
    caveFloor: '#5c243a',
    caveAccent: '#fb7185',
    ambientKind: 'ember',
    hasChest: true,
    isGrandChest: false,
    chestCoins: 3600,
    chestLoot: { ruby: 10, emerald: 7, diamond: 9 },
    requiredLevel: 230,
    boatName: 'Robijnen Galjoen',
    boatHullColor: '#9f1239',
    boatSailColor: '#ffe4e6',
    boatCost: { coins: 42000, wood: 90, diamond: 34, ruby: 26, emerald: 14 },
    voyageScene: 'rock_crash',
    voyageCaption: 'Zware rotsen versperren de vaart naar Robijn-Archipel!',
    merchantName: 'Sara',
    captainName: 'Kapitein Vigo',
    treeKind: 'tree_cherry',
    ores: [
      ['stone', 20],
      ['stone_large', 13],
      ['diamond', 10],
      ['ruby', 14],
      ['emerald', 2],
    ],
    caveOres: [
      ['stone_large', 24],
      ['stone', 30],
      ['iron', 9],
      ['diamond', 12],
      ['ruby', 18],
      ['emerald', 5],
    ],
  },
  {
    index: 11,
    id: 'island_11',
    caveId: 'cave_11',
    name: 'Groot Emerald-Eiland',
    biome: 'Emerald-Jungle',
    subtitle: 'Een gigantisch groen paradijs vol emeraldaders.',
    seed: 11.4,
    rx: 960,
    ry: 740,
    oceanTop: '#064e4d',
    oceanBot: '#042f30',
    reefColor: '#10b981',
    sandOuter: '#d4b468',
    sandInner: '#f7e4a8',
    grassOuter: '#14532d',
    grassInner: '#22c55e',
    caveWall: '#12332a',
    caveFloor: '#245244',
    caveAccent: '#34d399',
    ambientKind: 'sparkle',
    hasChest: false,
    isGrandChest: false,
    chestCoins: 0,
    chestLoot: {},
    requiredLevel: 260,
    boatName: 'Emerald Fregat',
    boatHullColor: '#047857',
    boatSailColor: '#d1fae5',
    boatCost: { coins: 55000, wood: 100, ruby: 32, emerald: 24 },
    voyageScene: 'giant_forest',
    voyageCaption: 'Het reusachtige Groot Emerald-Eiland doemt op in de mist!',
    merchantName: 'Sanne',
    captainName: 'Kapitein Kai',
    treeKind: 'tree_oak',
    ores: [
      ['stone', 22],
      ['stone_large', 14],
      ['diamond', 10],
      ['ruby', 12],
      ['emerald', 6],
    ],
    caveOres: [
      ['stone_large', 26],
      ['stone', 32],
      ['iron', 10],
      ['diamond', 12],
      ['ruby', 14],
      ['emerald', 11],
    ],
  },
  {
    index: 12,
    id: 'island_12',
    caveId: 'cave_12',
    name: 'Koningsschat-Eiland',
    biome: 'Gouden Legende',
    subtitle: 'Het grootste eiland — vol paars amethist, de Grote Koningskist en de Eindbaas in de grot!',
    seed: 12.8,
    rx: 1480,
    ry: 1140,
    oceanTop: '#153257',
    oceanBot: '#091a33',
    reefColor: '#c084fc',
    sandOuter: '#e5a93c',
    sandInner: '#fde68a',
    grassOuter: '#1b6e44',
    grassInner: '#34c772',
    caveWall: '#231636',
    caveFloor: '#3d2a59',
    caveAccent: '#c084fc',
    ambientKind: 'sparkle',
    hasChest: true,
    isGrandChest: true,
    chestCoins: 15000,
    chestLoot: { gold: 30, diamond: 25, ruby: 22, emerald: 25, amethyst: 12 },
    requiredLevel: 300,
    boatName: 'Konings-Schip',
    boatHullColor: '#eab308',
    boatSailColor: '#fef9c3',
    boatCost: { coins: 160000, gold: 80, diamond: 55, ruby: 45, emerald: 45 },
    voyageScene: 'grand_finale',
    voyageCaption: 'De laatste grote oversteek naar Koningsschat-Eiland!',
    merchantName: 'Meester Hendrik',
    captainName: 'Admiraal Eva',
    treeKind: 'tree_palm',
    ores: [
      ['stone', 26],
      ['stone_large', 18],
      ['iron', 14],
      ['gold', 14],
      ['diamond', 12],
      ['ruby', 12],
      ['emerald', 10],
      ['amethyst', 10],
    ],
    caveOres: [
      ['stone_large', 24],
      ['stone', 28],
      ['iron', 12],
      ['gold', 12],
      ['diamond', 12],
      ['ruby', 14],
      ['emerald', 18],
      ['amethyst', 16],
    ],
  },
];

export const QUESTS: QuestDef[] = [
  {
    id: 'buy_first_pickaxe',
    order: 1,
    title: 'Koop je eerste pikhouweel',
    description: 'Hak 3 Hout en koop het Houten Pikhouweel in de winkel op Zonne-Eiland.',
    rewardCoins: 60,
    rewardXp: 35,
  },
  {
    id: 'mine_stone',
    order: 2,
    title: 'Rotsen breken',
    description: 'Mijn 15 Steen op het eiland of diep in de Steengrot.',
    rewardCoins: 110,
    rewardXp: 55,
  },
  {
    id: 'visit_island_2',
    order: 3,
    title: 'Bouw het Eiken Vlot',
    description: 'Vaar naar Eiland 2 (Schatbaai) en open daar de eerste kist!',
    rewardCoins: 180,
    rewardXp: 85,
    rewardBadge: 'Schatzoeker',
  },
  {
    id: 'gold_pickaxe',
    order: 4,
    title: 'Gouden Pikhouweel',
    description: 'Upgrade naar het Gouden Pikhouweel (3 Hout + 3 Goud + munten).',
    rewardCoins: 350,
    rewardXp: 140,
  },
  {
    id: 'reach_island_6',
    order: 5,
    title: 'Halverwege de Wereld',
    description: 'Ontgrendel Eiland 6 (Goudkust) en open zijn schatkist.',
    rewardCoins: 650,
    rewardXp: 220,
  },
  {
    id: 'diamond_pickaxe',
    order: 6,
    title: 'Diamanten & Emerald',
    description: 'Ontgrendel het Diamanten Pikhouweel of de Emerald Pickaxe.',
    rewardCoins: 1100,
    rewardXp: 320,
  },
  {
    id: 'grand_finale',
    order: 7,
    title: 'De Grote Koningskist',
    description: 'Bereik Eiland 12 (Koningsschat-Eiland) en open de grote kist!',
    rewardCoins: 2500,
    rewardXp: 600,
    rewardBadge: 'Gouden Kroon',
  },
];

export function parseZone(zone: ZoneId): { kind: 'island' | 'cave'; index: number } {
  const m = /^(island|cave)_(\d+)$/.exec(zone);
  if (!m) return { kind: 'island', index: 1 };
  const idx = Math.max(1, Math.min(ISLANDS.length, Number(m[2]) || 1));
  return { kind: m[1] === 'cave' ? 'cave' : 'island', index: idx };
}

export function getIslandConfig(index: number): IslandConfig {
  const clamped = Math.max(1, Math.min(ISLANDS.length, Math.round(index)));
  return ISLANDS[clamped - 1];
}

// Shared local landmarks inside every island's coordinate frame
export function getIslandLandmarks(isl: IslandConfig) {
  const dockX = ISLAND_CENTER_X + isl.rx * 0.96;
  const dockY = ISLAND_CENTER_Y + 10;
  return {
    spawnX: ISLAND_CENTER_X - 40,
    spawnY: ISLAND_CENTER_Y + 55,
    shopX: ISLAND_CENTER_X - isl.rx * 0.34,
    shopY: ISLAND_CENTER_Y - isl.ry * 0.24,
    caveX: ISLAND_CENTER_X + 20,
    caveY: ISLAND_CENTER_Y - isl.ry * 0.72,
    dockX,
    dockY,
    dockW: 200,
    dockH: 78,
    captainX: dockX - 102,
    captainY: dockY - 4,
    chestX: ISLAND_CENTER_X + isl.rx * 0.36,
    chestY: ISLAND_CENTER_Y + isl.ry * 0.28,
    caveSpawnX: CAVE_WIDTH / 2,
    caveSpawnY: CAVE_HEIGHT - 220,
    caveExitX: CAVE_WIDTH / 2,
    caveExitY: CAVE_HEIGHT - 125,
  };
}

function mulberry32(seed: number) {
  let a = Math.floor(seed * 100000) >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function getIslandRadiusFactor(angle: number, seed: number): number {
  return (
    1 +
    0.08 * Math.sin(angle * 3 + seed * 1.4) +
    0.05 * Math.cos(angle * 5 - seed * 2.1) +
    0.025 * Math.sin(angle * 8 + seed * 0.7)
  );
}

export function getIslandNormalizedDist(x: number, y: number, isl: IslandConfig): number {
  const dx = x - ISLAND_CENTER_X;
  const dy = y - ISLAND_CENTER_Y;
  const angle = Math.atan2(dy / isl.ry, dx / isl.rx);
  const base = Math.hypot(dx / isl.rx, dy / isl.ry);
  return base / getIslandRadiusFactor(angle, isl.seed);
}

export function isOnIslandDock(x: number, y: number, isl: IslandConfig, pad = 2): boolean {
  const lm = getIslandLandmarks(isl);
  return (
    x >= lm.dockX - lm.dockW / 2 - pad &&
    x <= lm.dockX + lm.dockW / 2 + pad &&
    y >= lm.dockY - lm.dockH / 2 - pad &&
    y <= lm.dockY + lm.dockH / 2 + pad
  );
}

export function isInsideCave(x: number, y: number, seed: number): boolean {
  const cx = CAVE_WIDTH / 2;
  const cy = CAVE_HEIGHT / 2;
  const dx = x - cx;
  const dy = y - cy;
  const angle = Math.atan2(dy / 610, dx / 880);
  const f =
    1 +
    0.065 * Math.sin(angle * 4 + seed) +
    0.04 * Math.cos(angle * 7 - seed * 0.9) +
    0.02 * Math.sin(angle * 11 + seed * 1.2);
  const dist = Math.hypot(dx / 880, dy / 610) / f;
  if (Math.abs(x - cx) < 110 && y >= CAVE_HEIGHT - 270 && y <= CAVE_HEIGHT - 95) return true;
  return dist < 0.97;
}

export function isWalkableOnFoot(zone: ZoneId, x: number, y: number): boolean {
  const p = parseZone(zone);
  const isl = getIslandConfig(p.index);
  if (p.kind === 'cave') {
    return isInsideCave(x, y, isl.seed);
  }
  if (isOnIslandDock(x, y, isl, -2)) return true;
  const dist = getIslandNormalizedDist(x, y, isl);
  if (dist >= 0.985) return false;
  const lm = getIslandLandmarks(isl);
  if (Math.hypot(x - lm.caveX, y - (lm.caveY - 48)) < 44) return false;
  return true;
}

export function getCavePillars(zone: ZoneId): CavePillar[] {
  const p = parseZone(zone);
  const isl = getIslandConfig(p.index);
  if (p.kind === 'island') {
    if (isl.index >= 10 || isl.index === 4) {
      const rx = ISLAND_CENTER_X - isl.rx * 0.25;
      const ry = ISLAND_CENTER_Y + isl.ry * 0.34;
      return [
        { id: `r_${isl.index}_1`, x: rx - 95, y: ry - 45, rx: 26, ry: 20, height: 68, kind: 'ruin_pillar', seed: isl.index },
        { id: `r_${isl.index}_2`, x: rx + 95, y: ry - 45, rx: 26, ry: 20, height: 74, kind: 'ruin_pillar', seed: isl.index + 1 },
        { id: `r_${isl.index}_3`, x: rx, y: ry - 60, rx: 52, ry: 22, height: 88, kind: 'ruin_arch', seed: isl.index + 2 },
      ];
    }
    return [];
  }
  return [
    { id: `cp_${isl.index}_1`, x: 640, y: 540, rx: 56, ry: 40, height: 95, kind: 'pillar', seed: 1 + isl.index },
    { id: `cp_${isl.index}_2`, x: 1460, y: 540, rx: 56, ry: 40, height: 95, kind: 'pillar', seed: 2 + isl.index },
    { id: `cp_${isl.index}_3`, x: 520, y: 980, rx: 50, ry: 36, height: 82, kind: 'stalagmite', seed: 3 + isl.index },
    { id: `cp_${isl.index}_4`, x: 1580, y: 980, rx: 50, ry: 36, height: 82, kind: 'stalagmite', seed: 4 + isl.index },
    { id: `cp_${isl.index}_5`, x: 1050, y: 340, rx: 74, ry: 46, height: 112, kind: 'boulder', seed: 5 + isl.index },
  ];
}

export function getCaveTorches(zone: ZoneId): TorchProp[] {
  const p = parseZone(zone);
  if (p.kind !== 'cave') return [];
  const isl = getIslandConfig(p.index);
  return [
    { x: 920, y: CAVE_HEIGHT - 190, color: isl.caveAccent },
    { x: 1180, y: CAVE_HEIGHT - 190, color: isl.caveAccent },
    { x: 610, y: 740, color: '#ff9f43' },
    { x: 1490, y: 740, color: '#ff9f43' },
    { x: 1050, y: 470, color: isl.caveAccent },
    { x: 420, y: 520, color: '#ffb347' },
    { x: 1680, y: 520, color: '#ffb347' },
  ];
}

export function getCavePools(zone: ZoneId): CavePool[] {
  const p = parseZone(zone);
  if (p.kind !== 'cave') return [];
  const isl = getIslandConfig(p.index);
  return [
    { x: 820, y: 840, rx: 118, ry: 68, color: isl.caveAccent },
  ];
}

export function makeNode(
  id: string,
  zone: ZoneId,
  kind: NodeKind,
  x: number,
  y: number,
  seed: number,
  islandIndex = 1
): WorldNode {
  const scaleHp = 1 + (islandIndex - 1) * 0.16;
  const specs: Record<
    NodeKind,
    { radius: number; maxHp: number; resource: ResourceId | 'coins' | 'grand_loot'; yieldMin: number; yieldMax: number; respawnMs: number }
  > = {
    tree_palm: { radius: 28, maxHp: 3, resource: 'wood', yieldMin: 2, yieldMax: 4, respawnMs: 14000 },
    tree_oak: { radius: 31, maxHp: 4, resource: 'wood', yieldMin: 3, yieldMax: 5, respawnMs: 15000 },
    tree_pine: { radius: 28, maxHp: 4, resource: 'wood', yieldMin: 3, yieldMax: 5, respawnMs: 15000 },
    tree_cherry: { radius: 30, maxHp: 4, resource: 'wood', yieldMin: 3, yieldMax: 5, respawnMs: 15000 },
    tree_snow: { radius: 28, maxHp: 4, resource: 'wood', yieldMin: 3, yieldMax: 5, respawnMs: 15000 },
    stone: { radius: 26, maxHp: Math.round(5 * scaleHp), resource: 'stone', yieldMin: 2, yieldMax: 4, respawnMs: 14000 },
    stone_large: { radius: 36, maxHp: Math.round(10 * scaleHp), resource: 'stone', yieldMin: 5, yieldMax: 9, respawnMs: 18000 },
    coal: { radius: 28, maxHp: Math.round(6 * scaleHp), resource: 'coal', yieldMin: 2, yieldMax: 4, respawnMs: 18000 },
    iron: { radius: 29, maxHp: Math.round(9 * scaleHp), resource: 'iron', yieldMin: 2, yieldMax: 4, respawnMs: 22000 },
    gold: { radius: 29, maxHp: Math.round(13 * scaleHp), resource: 'gold', yieldMin: 2, yieldMax: 3, respawnMs: 26000 },
    diamond: { radius: 29, maxHp: Math.round(18 * scaleHp), resource: 'diamond', yieldMin: 1, yieldMax: 3, respawnMs: 32000 },
    ruby: { radius: 28, maxHp: Math.round(22 * scaleHp), resource: 'ruby', yieldMin: 1, yieldMax: 2, respawnMs: 38000 },
    emerald: { radius: 30, maxHp: Math.round(26 * scaleHp), resource: 'emerald', yieldMin: 1, yieldMax: 3, respawnMs: 42000 },
    amethyst: { radius: 33, maxHp: Math.round(42 * scaleHp), resource: 'amethyst', yieldMin: 1, yieldMax: 2, respawnMs: 52000 },
    chest: { radius: 28, maxHp: 3, resource: 'coins', yieldMin: 100, yieldMax: 160, respawnMs: 999999999 },
    grand_chest: { radius: 42, maxHp: 5, resource: 'grand_loot', yieldMin: 1, yieldMax: 1, respawnMs: 999999999 },
  };
  const s = specs[kind];
  return {
    id,
    zone,
    kind,
    x,
    y,
    radius: s.radius,
    maxHp: s.maxHp,
    hp: s.maxHp,
    resource: s.resource,
    yieldMin: s.yieldMin,
    yieldMax: s.yieldMax,
    respawnMs: s.respawnMs,
    depletedUntil: 0,
    seed,
  };
}

export function generateWorldNodesForZone(zone: ZoneId): WorldNode[] {
  const p = parseZone(zone);
  const isl = getIslandConfig(p.index);
  const rand = mulberry32(isl.seed * 77 + (p.kind === 'cave' ? 999 : 0));
  const nodes: WorldNode[] = [];
  let seq = 1;
  const lm = getIslandLandmarks(isl);

  const canPlace = (x: number, y: number, radius: number, gap = 24) => {
    if (p.kind === 'island') {
      if (Math.hypot(x - lm.spawnX, y - lm.spawnY) < 110) return false;
      if (Math.hypot(x - lm.shopX, y - lm.shopY) < 120) return false;
      if (Math.hypot(x - lm.caveX, y - lm.caveY) < 125) return false;
      if (Math.hypot(x - lm.captainX, y - lm.captainY) < 120) return false;
      if (isl.hasChest && Math.hypot(x - lm.chestX, y - lm.chestY) < 95) return false;
      if (isOnIslandDock(x, y, isl, 40)) return false;
    } else {
      if (Math.hypot(x - lm.caveSpawnX, y - lm.caveSpawnY) < 130) return false;
      if (Math.hypot(x - lm.caveExitX, y - lm.caveExitY) < 130) return false;
      if (p.index === 12 && Math.hypot(x - CAVE_WIDTH / 2, y - 480) < 220) return false;
    }
    for (const pil of getCavePillars(zone)) {
      if (Math.hypot(x - pil.x, y - pil.y) < Math.max(pil.rx, pil.ry) + radius + 22) return false;
    }
    for (const pool of getCavePools(zone)) {
      if (Math.hypot((x - pool.x) / (pool.rx + radius + 16), (y - pool.y) / (pool.ry + radius + 16)) < 1) {
        return false;
      }
    }
    for (const n of nodes) {
      if (Math.hypot(n.x - x, n.y - y) < n.radius + radius + gap) return false;
    }
    return true;
  };

  if (p.kind === 'island') {
    // EVEN islands get a treasure chest; ODD islands do NOT! Island 12 gets the GRAND chest!
    if (isl.hasChest) {
      nodes.push(
        makeNode(
          `chest_island_${isl.index}`,
          zone,
          isl.isGrandChest ? 'grand_chest' : 'chest',
          lm.chestX,
          lm.chestY,
          isl.index * 100,
          isl.index
        )
      );
    }

    // Guarantee starter wood & rocks close to spawn on Island 1!
    if (isl.index === 1) {
      nodes.push(makeNode('i1_wood_1', zone, 'tree_palm', lm.spawnX + 125, lm.spawnY + 80, 11, 1));
      nodes.push(makeNode('i1_wood_2', zone, 'tree_palm', lm.spawnX - 135, lm.spawnY + 85, 22, 1));
      nodes.push(makeNode('i1_wood_3', zone, 'tree_palm', lm.spawnX - 85, lm.spawnY + 150, 33, 1));
      nodes.push(makeNode('i1_stone_1', zone, 'stone', lm.spawnX + 150, lm.spawnY - 40, 44, 1));
    }

    const scatter = (kind: NodeKind, target: number) => {
      let placed = 0;
      let tries = 0;
      while (placed < target && tries < target * 40) {
        tries++;
        const a = rand() * Math.PI * 2;
        const r = Math.sqrt(rand()) * 0.84 + 0.05;
        const f = getIslandRadiusFactor(a, isl.seed);
        const x = ISLAND_CENTER_X + Math.cos(a) * isl.rx * r * f;
        const y = ISLAND_CENTER_Y + Math.sin(a) * isl.ry * r * f;
        const probe = makeNode('p', zone, kind, x, y, 0, isl.index);
        if (canPlace(x, y, probe.radius, 22)) {
          nodes.push(makeNode(`${zone}_n_${seq++}`, zone, kind, x, y, rand() * 1000, isl.index));
          placed++;
        }
      }
    };

    const treeCount = Math.round(14 + isl.index * 1.4);
    scatter(isl.treeKind, treeCount);
    for (const [kind, cnt] of isl.ores) {
      scatter(kind, cnt);
    }
  } else {
    // Rich deep cave packed with stone & mineral veins!
    const scatterCave = (kind: NodeKind, target: number) => {
      let placed = 0;
      let tries = 0;
      while (placed < target && tries < target * 45) {
        tries++;
        const x = 160 + rand() * (CAVE_WIDTH - 320);
        const y = 160 + rand() * (CAVE_HEIGHT - 320);
        if (!isInsideCave(x, y, isl.seed)) continue;
        if (
          !isInsideCave(x + 48, y, isl.seed) ||
          !isInsideCave(x - 48, y, isl.seed) ||
          !isInsideCave(x, y + 48, isl.seed) ||
          !isInsideCave(x, y - 48, isl.seed)
        ) {
          continue;
        }
        const probe = makeNode('p', zone, kind, x, y, 0, isl.index);
        if (canPlace(x, y, probe.radius, 18)) {
          nodes.push(makeNode(`${zone}_c_${seq++}`, zone, kind, x, y, rand() * 1000, isl.index));
          placed++;
        }
      }
    };
    for (const [kind, cnt] of isl.caveOres) {
      scatterCave(kind, cnt);
    }
  }

  return nodes;
}

export function generateAllWorldNodes(): WorldNode[] {
  const all: WorldNode[] = [];
  for (const isl of ISLANDS) {
    all.push(...generateWorldNodesForZone(isl.id));
    all.push(...generateWorldNodesForZone(isl.caveId));
  }
  return all;
}

export function generateDecorProps(zone: ZoneId): DecorProp[] {
  const p = parseZone(zone);
  const isl = getIslandConfig(p.index);
  const rand = mulberry32(isl.seed * 313 + (p.kind === 'cave' ? 500 : 10));
  const props: DecorProp[] = [];

  if (p.kind === 'island') {
    const count = 90 + isl.index * 12;
    for (let i = 0; i < count; i++) {
      const a = rand() * Math.PI * 2;
      const r = Math.sqrt(rand()) * 0.94;
      const f = getIslandRadiusFactor(a, isl.seed);
      const x = ISLAND_CENTER_X + Math.cos(a) * isl.rx * r * f;
      const y = ISLAND_CENTER_Y + Math.sin(a) * isl.ry * r * f;
      const isBeach = r > 0.8;
      if (isBeach) {
        props.push({
          x,
          y,
          kind: rand() < 0.55 ? 'shell' : 'pebble',
          scale: 0.7 + rand() * 0.6,
          color: isl.sandInner,
          seed: rand() * 100,
        });
      } else {
        const pick = rand();
        const kind = pick < 0.44 ? 'grass_tuft' : pick < 0.72 ? 'flower' : pick < 0.88 ? 'pebble' : 'bush';
        const flowers =
          isl.index === 5
            ? ['#f9a8d4', '#fbcfe8', '#ffffff']
            : isl.index === 9 || isl.index === 10
            ? ['#fb7185', '#f59e0b', '#fecdd3']
            : ['#fef08a', '#fb7185', '#ffffff', '#60a5fa'];
        props.push({
          x,
          y,
          kind,
          scale: 0.7 + rand() * 0.65,
          color: flowers[Math.floor(rand() * flowers.length)],
          seed: rand() * 100,
        });
      }
    }
    return props;
  }

  let tries = 0;
  while (props.length < 150 && tries < 1500) {
    tries++;
    const x = 130 + rand() * (CAVE_WIDTH - 260);
    const y = 130 + rand() * (CAVE_HEIGHT - 260);
    if (!isInsideCave(x, y, isl.seed)) continue;
    const pick = rand();
    const kind = pick < 0.55 ? 'pebble_dark' : pick < 0.75 ? 'mushroom' : pick < 0.9 ? 'crystal_cluster' : 'bone';
    props.push({
      x,
      y,
      kind,
      scale: 0.65 + rand() * 0.75,
      color: kind === 'crystal_cluster' ? isl.caveAccent : kind === 'mushroom' ? '#c084fc' : '#64748b',
      seed: rand() * 100,
    });
  }
  return props;
}
