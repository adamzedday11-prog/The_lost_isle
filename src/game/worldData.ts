import type {
  BoatCost,
  CavePillar,
  CavePool,
  DecorProp,
  IslandConfig,
  NodeKind,
  QuestDef,
  ResourceId,
  TorchProp,
  VoyageScene,
  WorldNode,
  ZoneId,
} from './types.ts';

export const ISLAND_WORLD_WIDTH = 4200;
export const ISLAND_WORLD_HEIGHT = 3300;
export const ISLAND_CENTER_X = ISLAND_WORLD_WIDTH / 2;
export const ISLAND_CENTER_Y = ISLAND_WORLD_HEIGHT / 2;

export const CAVE_WIDTH = 2100;
export const CAVE_HEIGHT = 1560;

export const DIMENSION_WIDTH = 2200;
export const DIMENSION_HEIGHT = 1660;
export const DIMENSION_ZONE_ID = 'dimension_1';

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

// Handcrafted Islands 1..12
const BASE_ISLANDS: IslandConfig[] = [
  {
    index: 1,
    id: 'island_1',
    caveId: 'cave_1',
    name: 'Zonne-Eiland',
    biome: 'Tropisch Strand',
    subtitle: 'Het starteiland — koop hier eerst een pikhouweel!',
    seed: 1.1,
    rx: 580,
    ry: 470,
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
    rx: 530,
    ry: 430,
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
    subtitle: 'Dichte bossen en de eerste blauwe lazuursteen-aders in de grot!',
    seed: 3.4,
    rx: 660,
    ry: 530,
    oceanTop: '#0a4d66',
    oceanBot: '#07354a',
    reefColor: '#259f9f',
    sandOuter: '#c29958',
    sandInner: '#e6c989',
    grassOuter: '#27663a',
    grassInner: '#3f9653',
    caveWall: '#253138',
    caveFloor: '#465459',
    caveAccent: '#60a5fa',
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
      ['lapis', 4],
    ],
  },
  {
    index: 4,
    id: 'island_4',
    caveId: 'cave_4',
    name: 'Klifhaven',
    biome: 'Rotskust',
    subtitle: 'Ruige rotsen, lazuursteen én 1 verborgen diamant in de grot!',
    seed: 4.5,
    rx: 700,
    ry: 550,
    oceanTop: '#0f4463',
    oceanBot: '#092c42',
    reefColor: '#3aa0b8',
    sandOuter: '#b89f7c',
    sandInner: '#dcc8a8',
    grassOuter: '#4f6d52',
    grassInner: '#6b946a',
    caveWall: '#262b38',
    caveFloor: '#485063',
    caveAccent: '#60a5fa',
    ambientKind: 'sun',
    hasChest: true,
    isGrandChest: false,
    chestCoins: 650,
    chestLoot: { iron: 12, gold: 6, coal: 14, lapis: 4 },
    requiredLevel: 66,
    boatName: 'Stenen Pont',
    boatHullColor: '#52525b',
    boatSailColor: '#e2e8f0',
    boatCost: { coins: 5600, wood: 70, stone: 75, iron: 32, gold: 12, lapis: 4 },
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
      ['lapis', 3],
    ],
    caveOres: [
      ['stone_large', 18],
      ['stone', 30],
      ['coal', 10],
      ['iron', 15],
      ['gold', 10],
      ['lapis', 6],
      ['diamond', 1], // Guaranteed 1 diamond in Island 4 cave!
    ],
  },
  {
    index: 5,
    id: 'island_5',
    caveId: 'cave_5',
    name: 'Kersenbloesem-Eiland',
    biome: 'Blossembos',
    subtitle: 'Roze bladeren waaien over goud, lazuursteen en 3 diamanten in de grot.',
    seed: 5.6,
    rx: 720,
    ry: 560,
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
    boatCost: { coins: 8500, wood: 75, iron: 40, gold: 20, lapis: 8, diamond: 1 }, // Softlock-proof: Island 4 cave has 1 diamond!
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
      ['lapis', 4],
      ['diamond', 2],
    ],
    caveOres: [
      ['stone_large', 18],
      ['stone', 30],
      ['iron', 12],
      ['gold', 12],
      ['lapis', 7],
      ['diamond', 3], // Guaranteed 2+ (3) diamonds in Island 5 cave!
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
    rx: 760,
    ry: 590,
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
    chestLoot: { gold: 10, lapis: 6, diamond: 5 },
    requiredLevel: 118,
    boatName: 'Gouden Karveel',
    boatHullColor: '#b45309',
    boatSailColor: '#fef08a',
    boatCost: { coins: 12500, wood: 80, stone: 60, gold: 28, diamond: 6 },
    voyageScene: 'tiny_sunny',
    voyageCaption: 'Het zonlicht weerkaatst op de kusten van Goudkust.',
    merchantName: 'Lucas',
    captainName: 'Kapitein Roos',
    treeKind: 'tree_palm',
    ores: [
      ['stone', 18],
      ['stone_large', 9],
      ['gold', 12],
      ['lapis', 5],
      ['diamond', 4],
    ],
    caveOres: [
      ['stone_large', 20],
      ['stone', 26],
      ['iron', 12],
      ['gold', 16],
      ['lapis', 8],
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
    rx: 790,
    ry: 620,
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
    boatCost: { coins: 17500, wood: 85, iron: 45, gold: 32, lapis: 12, diamond: 12 }, // Removed ruby requirement (ruby starts Island 7!)
    voyageScene: 'twilight_storm',
    voyageCaption: 'De golven worden kouder bij IJsberg-Eiland.',
    merchantName: 'Fleur',
    captainName: 'Kapitein Sven',
    treeKind: 'tree_snow',
    ores: [
      ['stone', 18],
      ['stone_large', 10],
      ['gold', 10],
      ['lapis', 6],
      ['diamond', 8],
      ['ruby', 2],
    ],
    caveOres: [
      ['stone_large', 20],
      ['stone', 28],
      ['iron', 10],
      ['gold', 12],
      ['lapis', 8],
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
    rx: 840,
    ry: 650,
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
    chestLoot: { diamond: 9, ruby: 6, lapis: 8 },
    requiredLevel: 174,
    boatName: 'Diamanten Jacht',
    boatHullColor: '#0e7490',
    boatSailColor: '#cffafe',
    boatCost: { coins: 24000, wood: 85, gold: 35, diamond: 20, ruby: 6 },
    voyageScene: 'dolphin_lagoon',
    voyageCaption: 'Een heldere lagune leidt naar Diamantkloof.',
    merchantName: 'Jasmijn',
    captainName: 'Kapitein Milan',
    treeKind: 'tree_pine',
    ores: [
      ['stone', 18],
      ['stone_large', 12],
      ['lapis', 6],
      ['diamond', 12],
      ['ruby', 5],
    ],
    caveOres: [
      ['stone_large', 22],
      ['stone', 28],
      ['iron', 10],
      ['lapis', 8],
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
    subtitle: 'Glinsterende robijnen en de eerste emerald diep in de grot.',
    seed: 9.1,
    rx: 860,
    ry: 660,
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
    boatCost: { coins: 32000, stone: 90, lapis: 16, diamond: 26, ruby: 14 }, // Softlock-proof: emerald starts Island 9 cave!
    voyageScene: 'volcanic_glow',
    voyageCaption: 'Gloeiende vonken zweven boven de kust van Vulkaan-Eiland.',
    merchantName: 'Daan',
    captainName: 'Kapitein Storm',
    treeKind: 'tree_pine',
    ores: [
      ['stone', 20],
      ['stone_large', 12],
      ['gold', 10],
      ['lapis', 6],
      ['diamond', 10],
      ['ruby', 10],
    ],
    caveOres: [
      ['stone_large', 24],
      ['stone', 28],
      ['iron', 10],
      ['lapis', 8],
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
    rx: 940,
    ry: 720,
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
    boatCost: { coins: 42000, wood: 90, diamond: 30, ruby: 22, emerald: 4 },
    voyageScene: 'rock_crash',
    voyageCaption: 'Zware rotsen versperren de vaart naar Robijn-Archipel!',
    merchantName: 'Sara',
    captainName: 'Kapitein Vigo',
    treeKind: 'tree_cherry',
    ores: [
      ['stone', 20],
      ['stone_large', 13],
      ['lapis', 6],
      ['diamond', 10],
      ['ruby', 14],
      ['emerald', 2],
    ],
    caveOres: [
      ['stone_large', 24],
      ['stone', 30],
      ['iron', 9],
      ['lapis', 8],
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
    rx: 1020,
    ry: 780,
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
    boatCost: { coins: 55000, wood: 100, ruby: 28, emerald: 12 },
    voyageScene: 'giant_forest',
    voyageCaption: 'Het reusachtige Groot Emerald-Eiland doemt op in de mist!',
    merchantName: 'Sanne',
    captainName: 'Kapitein Kai',
    treeKind: 'tree_oak',
    ores: [
      ['stone', 22],
      ['stone_large', 14],
      ['lapis', 6],
      ['diamond', 10],
      ['ruby', 12],
      ['emerald', 6],
    ],
    caveOres: [
      ['stone_large', 26],
      ['stone', 32],
      ['iron', 10],
      ['lapis', 9],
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
    biome: 'Drakenburcht',
    subtitle: 'Het reusachtige koningseiland — versla de Grote Eindbaas Draak in de grot!',
    seed: 12.8,
    rx: 1520,
    ry: 1180,
    oceanTop: '#153257',
    oceanBot: '#091a33',
    reefColor: '#c084fc',
    sandOuter: '#e5a93c',
    sandInner: '#fde68a',
    grassOuter: '#1b6e44',
    grassInner: '#34c772',
    caveWall: '#231636',
    caveFloor: '#3d2a59',
    caveAccent: '#fb923c',
    ambientKind: 'ember',
    hasChest: true,
    isGrandChest: true,
    chestCoins: 15000,
    chestLoot: { gold: 30, lapis: 20, diamond: 25, ruby: 22, emerald: 25 },
    requiredLevel: 300,
    boatName: 'Konings-Schip',
    boatHullColor: '#eab308',
    boatSailColor: '#fef9c3',
    boatCost: { coins: 120000, gold: 60, diamond: 45, ruby: 38, emerald: 28 },
    voyageScene: 'grand_finale',
    voyageCaption: 'De grote oversteek naar het drakenrijk van Koningsschat-Eiland!',
    merchantName: 'Meester Hendrik',
    captainName: 'Admiraal Eva',
    treeKind: 'tree_palm',
    ores: [
      ['stone', 26],
      ['stone_large', 18],
      ['iron', 14],
      ['gold', 14],
      ['lapis', 10],
      ['diamond', 12],
      ['ruby', 12],
      ['emerald', 10],
    ],
    caveOres: [
      ['stone_large', 24],
      ['stone', 28],
      ['iron', 12],
      ['gold', 12],
      ['lapis', 10],
      ['diamond', 12],
      ['ruby', 14],
      ['emerald', 18],
    ],
  },
];

// Procedural Biomes for Islands 13..100
const PROC_BIOMES: Array<{
  biome: string;
  prefixes: string[];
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
  ambientKind: IslandConfig['ambientKind'];
  treeKind: IslandConfig['treeKind'];
  voyageScene: VoyageScene;
  hull: string;
  sail: string;
}> = [
  {
    biome: 'Amethist-Rif',
    prefixes: ['Paarse', 'Violette', 'Lila', 'Kristallen', 'Magische'],
    oceanTop: '#241b4b', oceanBot: '#120d29', reefColor: '#c084fc',
    sandOuter: '#9333ea', sandInner: '#e9d5ff',
    grassOuter: '#5b21b6', grassInner: '#8b5cf6',
    caveWall: '#1e1033', caveFloor: '#3b1f63', caveAccent: '#d8b4fe',
    ambientKind: 'sparkle', treeKind: 'tree_cherry', voyageScene: 'twilight_storm',
    hull: '#6d28d9', sail: '#f3e8ff',
  },
  {
    biome: 'Lazuur-Lagune',
    prefixes: ['Blauwe', 'Diepe', 'Safieren', 'Heldere', 'Lazuur'],
    oceanTop: '#0c356a', oceanBot: '#061a3b', reefColor: '#38bdf8',
    sandOuter: '#60a5fa', sandInner: '#dbeafe',
    grassOuter: '#1d4ed8', grassInner: '#3b82f6',
    caveWall: '#0f2347', caveFloor: '#1e3a6e', caveAccent: '#93c5fd',
    ambientKind: 'sparkle', treeKind: 'tree_palm', voyageScene: 'dolphin_lagoon',
    hull: '#1d4ed8', sail: '#dbeafe',
  },
  {
    biome: 'Gouden Woestijn',
    prefixes: ['Zonne', 'Gouden', 'Amber', 'Farao', 'Duin'],
    oceanTop: '#164e63', oceanBot: '#0b2b38', reefColor: '#facc15',
    sandOuter: '#ca8a04', sandInner: '#fef08a',
    grassOuter: '#a16207', grassInner: '#eab308',
    caveWall: '#3b2b10', caveFloor: '#63481d', caveAccent: '#fde047',
    ambientKind: 'sun', treeKind: 'tree_palm', voyageScene: 'tiny_sunny',
    hull: '#b45309', sail: '#fef9c3',
  },
  {
    biome: 'Smaragd-Wildernis',
    prefixes: ['Groene', 'Jade', 'Woud', 'Mossige', 'Oer'],
    oceanTop: '#064e3b', oceanBot: '#022c22', reefColor: '#34d399',
    sandOuter: '#84cc16', sandInner: '#d9f99d',
    grassOuter: '#14532d', grassInner: '#16a34a',
    caveWall: '#0f2f24', caveFloor: '#1f523e', caveAccent: '#6ee7b7',
    ambientKind: 'petal', treeKind: 'tree_oak', voyageScene: 'giant_forest',
    hull: '#047857', sail: '#dcfce7',
  },
  {
    biome: 'Vuur-Kloof',
    prefixes: ['Vlammende', 'Sintels', 'Lava', 'Gloed', 'As'],
    oceanTop: '#3b1525', oceanBot: '#1c0a14', reefColor: '#fb7185',
    sandOuter: '#57534e', sandInner: '#a8a29e',
    grassOuter: '#7c2d12', grassInner: '#c2410c',
    caveWall: '#2b1218', caveFloor: '#4c1d24', caveAccent: '#fb923c',
    ambientKind: 'ember', treeKind: 'tree_pine', voyageScene: 'volcanic_glow',
    hull: '#991b1b', sail: '#fed7aa',
  },
  {
    biome: 'Noorderlicht-Pool',
    prefixes: ['IJzige', 'Vorst', 'Pool', 'Sneeuw', 'Glacier'],
    oceanTop: '#0f2f57', oceanBot: '#07172e', reefColor: '#67e8f9',
    sandOuter: '#bae6fd', sandInner: '#f0f9ff',
    grassOuter: '#94a3b8', grassInner: '#e2e8f0',
    caveWall: '#172554', caveFloor: '#1e3a8a', caveAccent: '#7dd3fc',
    ambientKind: 'snow', treeKind: 'tree_snow', voyageScene: 'twilight_storm',
    hull: '#0284c7', sail: '#f0f9ff',
  },
];

const SUFFIXES = ['Baai', 'Atol', 'Toppen', 'Kust', 'Eiland', 'Archipel', 'Rif', 'Vallei', 'Kroon', 'Haven'];
const MERCHANTS = ['Bram', 'Nora', 'Sem', 'Tess', 'Mei', 'Lucas', 'Fleur', 'Daan', 'Sara', 'Sanne', 'Luuk', 'Emma', 'Finn', 'Julia', 'Noah'];
const CAPTAINS = ['Klaas', 'Dirk', 'Lotte', 'Pieter', 'Bas', 'Roos', 'Sven', 'Milan', 'Storm', 'Vigo', 'Kai', 'Eva', 'Teun', 'Maud'];

function buildProceduralIslands(): IslandConfig[] {
  const out: IslandConfig[] = [];
  for (let i = 13; i <= 100; i++) {
    const rng = mulberry32(i * 19.73);
    const biome = PROC_BIOMES[i % PROC_BIOMES.length];
    const isMajor = i % 10 === 0 || i === 100;
    const isLarge = i % 5 === 0 || isMajor;

    // Some islands much bigger! Island 100 is massive!
    const rx = i === 100 ? 1720 : isMajor ? 1420 : isLarge ? 1160 : 720 + Math.round(rng() * 340);
    const ry = i === 100 ? 1320 : isMajor ? 1080 : isLarge ? 880 : 560 + Math.round(rng() * 260);

    const prefix = biome.prefixes[Math.floor(rng() * biome.prefixes.length)];
    const suffix = SUFFIXES[Math.floor(rng() * SUFFIXES.length)];
    const name =
      i === 100
        ? 'Einde van de Wereld (Portaal-Eiland)'
        : i === 50
        ? 'Gouden Halverwege-Rijk'
        : i === 75
        ? 'Amethist Keizerrijk'
        : `${prefix} ${suffix} ${i}`;

    const requiredLevel = Math.round(300 + (i - 12) * 10.25); // Hits ~1202 at Island 100!
    const boatCoins = Math.round(130000 + (i - 12) * 18500 + (isMajor ? 25000 : 0));

    // Softlock-proof boat costs!
    // Amethyst starts spawning naturally at Island 14 (clustered 1-2 nodes -> max 8).
    // Boats for Islands 14..75 require steadily increasing amethyst!
    // Wait: Island 14 boat is bought while on Island 13 -> so Island 14 boat must NOT require amethyst before Island 14!
    // Wait: user specifically says "vanaf island 14 spannen ze en je hebt ze nodig voor island 14 tot 75".
    // So Island 14 cave spawns amethyst AND Island 14..75 boats require amethyst?
    // To avoid ANY softlock when going 13 -> 14: spawn 1-2 clustered amethyst in Island 13 cave as a rare teaser OR start boat requirement at Island 15!
    // Better: spawn 1 clustered amethyst node on Island 13? No, user explicitly said "vanaf island 14 spannen ze".
    // So for Island 14 boat cost: NO amethyst needed to ENTER 14 (you can mine lapis/diamond/ruby/emerald), OR chest 14? Wait — you can't open chest 14 before reaching 14.
    // Let's keep Island 14 boat amethyst-FREE (so players never get softlocked on 13!), and Island 15..75 boats steadily require amethyst (1..25)!
    // AND wait: players can also mine amethyst on Island 14 right away and keep finding more up to Island 75+!
    const boatCost: BoatCost = {
      coins: boatCoins,
      gold: 30 + Math.floor(i * 0.6),
      lapis: 12 + Math.floor(i * 0.5),
      diamond: 20 + Math.floor(i * 0.55),
      ruby: 16 + Math.floor(i * 0.45),
      emerald: 14 + Math.floor(i * 0.4),
    };
    if (i >= 15 && i <= 75) {
      boatCost.amethyst = Math.min(28, 1 + Math.floor(((i - 14) / 61) * 24));
    } else if (i > 75) {
      boatCost.amethyst = 20 + Math.floor((i - 75) * 0.4);
    }

    const ores: Array<[NodeKind, number]> = [
      ['stone', 16 + Math.min(14, Math.floor(i / 8))],
      ['stone_large', 10 + Math.min(10, Math.floor(i / 10))],
      ['iron', 8],
      ['gold', 10],
      ['lapis', 8 + Math.min(8, Math.floor(i / 12))],
      ['diamond', 8 + Math.min(8, Math.floor(i / 14))],
      ['ruby', 7 + Math.min(7, Math.floor(i / 16))],
      ['emerald', 6 + Math.min(8, Math.floor(i / 15))],
    ];

    const caveOres: Array<[NodeKind, number]> = [
      ['stone_large', 18],
      ['stone', 22],
      ['iron', 10],
      ['gold', 10],
      ['lapis', 10 + Math.min(8, Math.floor(i / 12))],
      ['diamond', 10 + Math.min(8, Math.floor(i / 14))],
      ['ruby', 10 + Math.min(8, Math.floor(i / 16))],
      ['emerald', 8 + Math.min(10, Math.floor(i / 14))],
    ];

    // Amethyst spawns ONLY in caves, clustered together, starting at Island 14!
    // Island 14: random 1 or 2 clustered nodes. Scales steadily up to max 8 on higher islands!
    if (i >= 14) {
      const ameCount = i === 14 ? (rng() < 0.5 ? 1 : 2) : Math.min(8, 2 + Math.floor(((i - 14) / 61) * 6));
      caveOres.push(['amethyst', ameCount]);
    }

    const hasChest = i % 2 === 0 || i === 100;
    out.push({
      index: i,
      id: `island_${i}`,
      caveId: `cave_${i}`,
      name,
      biome: i === 100 ? 'Dimensie-Poort' : biome.biome,
      subtitle:
        i === 100
          ? 'Gebruik de Dimensie-Schep bij het gloeiende portaal om de Kristal-Dimensie te openen!'
          : i === 14
          ? 'De eerste paarse amethist-cluster groeit diep in deze grot!'
          : isMajor
          ? `Reusachtig ${biome.biome.toLowerCase()} eiland vol rijke ertsen!`
          : `Ontdek het ${biome.biome.toLowerCase()} en mijn zeldzame stenen.`,
      seed: i * 1.13,
      rx,
      ry,
      oceanTop: i === 100 ? '#1e1040' : biome.oceanTop,
      oceanBot: i === 100 ? '#0b051f' : biome.oceanBot,
      reefColor: i === 100 ? '#e879f9' : biome.reefColor,
      sandOuter: biome.sandOuter,
      sandInner: biome.sandInner,
      grassOuter: biome.grassOuter,
      grassInner: biome.grassInner,
      caveWall: biome.caveWall,
      caveFloor: biome.caveFloor,
      caveAccent: i === 100 ? '#e879f9' : biome.caveAccent,
      ambientKind: i === 100 ? 'sparkle' : biome.ambientKind,
      hasChest,
      isGrandChest: i === 100 || i === 50,
      chestCoins: Math.round(4000 + i * 260),
      chestLoot: {
        lapis: 8 + Math.floor(i / 10),
        diamond: 8 + Math.floor(i / 12),
        ruby: 6 + Math.floor(i / 14),
        emerald: 6 + Math.floor(i / 14),
        ...(i >= 14 ? { amethyst: Math.min(10, 2 + Math.floor(i / 14)) } : {}),
      },
      requiredLevel,
      boatName: i === 100 ? 'Dimensie-Ark' : `Schip ${i}`,
      boatHullColor: biome.hull,
      boatSailColor: biome.sail,
      boatCost,
      voyageScene: i === 100 ? 'grand_finale' : biome.voyageScene,
      voyageCaption:
        i === 100
          ? 'De ultieme reis naar het mysterieuze Eiland 100!'
          : `Op weg naar ${name}!`,
      merchantName: MERCHANTS[i % MERCHANTS.length],
      captainName: `Kapitein ${CAPTAINS[i % CAPTAINS.length]}`,
      treeKind: biome.treeKind,
      ores,
      caveOres,
    });
  }
  return out;
}

export const ISLANDS: IslandConfig[] = [...BASE_ISLANDS, ...buildProceduralIslands()];

export const QUESTS: QuestDef[] = [
  {
    id: 'buy_first_pickaxe',
    order: 1,
    title: 'Koop je eerste pikhouweel',
    description: 'Hak 3 Hout en koop het Houten Pikhouweel in Winkel 1 op Zonne-Eiland.',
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
    description: 'Upgrade naar het Gouden Pikhouweel in Winkel 1.',
    rewardCoins: 350,
    rewardXp: 140,
  },
  {
    id: 'reach_island_6',
    order: 5,
    title: 'Halverwege de Klas',
    description: 'Ontgrendel Eiland 6 (Goudkust) en open zijn schatkist.',
    rewardCoins: 650,
    rewardXp: 220,
  },
  {
    id: 'diamond_pickaxe',
    order: 6,
    title: 'Diamanten & Emerald',
    description: 'Ontgrendel het Diamanten Pikhouweel of Emerald Pikhouweel.',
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
    rewardBadge: 'Koningskist',
  },
  {
    id: 'defeat_dragon',
    order: 8,
    title: 'Versla de Grote Draak',
    description: 'Betreed de grot op Eiland 12 en versla de Grote Koningsdraak!',
    rewardCoins: 12000,
    rewardXp: 2200,
    rewardBadge: 'Drakendoder',
  },
  {
    id: 'tame_dragon',
    order: 9,
    title: 'Tem de Koningsdraak',
    description: 'Versla de draak, spaar 200 Koevlees en bereik Level 1200 om hem te temmen!',
    rewardCoins: 50000,
    rewardXp: 5000,
    rewardBadge: 'Drakenmeester',
  },
  {
    id: 'reach_island_100',
    order: 10,
    title: 'De Kristal-Dimensie',
    description: 'Bereik Eiland 100 en graaf met de Dimensie-Schep het geheime portaal open!',
    rewardCoins: 100000,
    rewardXp: 8000,
    rewardBadge: 'Dimensie-Reiziger',
  },
];

export function parseZone(zone: ZoneId): { kind: 'island' | 'cave' | 'dimension'; index: number } {
  if (zone === DIMENSION_ZONE_ID) return { kind: 'dimension', index: 100 };
  const m = /^(island|cave)_(\d+)$/.exec(zone);
  if (!m) return { kind: 'island', index: 1 };
  const idx = Math.max(1, Math.min(ISLANDS.length, Number(m[2]) || 1));
  return { kind: m[1] === 'cave' ? 'cave' : 'island', index: idx };
}

export function getIslandConfig(index: number): IslandConfig {
  const clamped = Math.max(1, Math.min(ISLANDS.length, Math.round(index)));
  return ISLANDS[clamped - 1];
}

// Shared local landmarks inside every island's coordinate frame (now with 3 shops + Island 100 portal!)
export function getIslandLandmarks(isl: IslandConfig) {
  const dockX = ISLAND_CENTER_X + isl.rx * 0.96;
  const dockY = ISLAND_CENTER_Y + 10;
  return {
    spawnX: ISLAND_CENTER_X - 40,
    spawnY: ISLAND_CENTER_Y + 65,
    // Winkel 1: Gereedschap & Pantser
    shopX: ISLAND_CENTER_X - isl.rx * 0.34,
    shopY: ISLAND_CENTER_Y - isl.ry * 0.24,
    // Winkel 2: Skins & Hoeden
    skinsShopX: ISLAND_CENTER_X - isl.rx * 0.02,
    skinsShopY: ISLAND_CENTER_Y - isl.ry * 0.26,
    // Winkel 3: Ruilen & Cadeaus
    tradeShopX: ISLAND_CENTER_X + isl.rx * 0.28,
    tradeShopY: ISLAND_CENTER_Y - isl.ry * 0.24,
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
    // Island 100 diggable portal spot
    portalX: ISLAND_CENTER_X - isl.rx * 0.38,
    portalY: ISLAND_CENTER_Y + isl.ry * 0.32,
    caveSpawnX: CAVE_WIDTH / 2,
    caveSpawnY: CAVE_HEIGHT - 220,
    caveExitX: CAVE_WIDTH / 2,
    caveExitY: CAVE_HEIGHT - 125,
    dimSpawnX: DIMENSION_WIDTH / 2,
    dimSpawnY: DIMENSION_HEIGHT - 240,
    dimExitX: DIMENSION_WIDTH / 2,
    dimExitY: DIMENSION_HEIGHT - 135,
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

export function isInsideDimension(x: number, y: number): boolean {
  const cx = DIMENSION_WIDTH / 2;
  const cy = DIMENSION_HEIGHT / 2;
  const dx = x - cx;
  const dy = y - cy;
  const angle = Math.atan2(dy / 680, dx / 940);
  const f = 1 + 0.08 * Math.sin(angle * 6) + 0.04 * Math.cos(angle * 10);
  if (Math.abs(x - cx) < 120 && y >= DIMENSION_HEIGHT - 280 && y <= DIMENSION_HEIGHT - 90) return true;
  return Math.hypot(dx / 940, dy / 680) / f < 0.96;
}

export function isWalkableOnFoot(zone: ZoneId, x: number, y: number): boolean {
  const p = parseZone(zone);
  if (p.kind === 'dimension') return isInsideDimension(x, y);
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
  if (p.kind === 'dimension') {
    return [
      { id: 'dim_p1', x: 640, y: 520, rx: 52, ry: 38, height: 110, kind: 'ruin_pillar', seed: 91 },
      { id: 'dim_p2', x: 1560, y: 520, rx: 52, ry: 38, height: 110, kind: 'ruin_pillar', seed: 92 },
      { id: 'dim_p3', x: 640, y: 1080, rx: 48, ry: 34, height: 96, kind: 'ruin_pillar', seed: 93 },
      { id: 'dim_p4', x: 1560, y: 1080, rx: 48, ry: 34, height: 96, kind: 'ruin_pillar', seed: 94 },
    ];
  }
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
  if (p.kind === 'dimension') {
    return [
      { x: 960, y: DIMENSION_HEIGHT - 210, color: '#e879f9' },
      { x: 1240, y: DIMENSION_HEIGHT - 210, color: '#38bdf8' },
      { x: 620, y: 780, color: '#c084fc' },
      { x: 1580, y: 780, color: '#22d3ee' },
      { x: 1100, y: 460, color: '#fde047' },
    ];
  }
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
  if (p.kind === 'dimension') {
    return [{ x: 1100, y: 820, rx: 140, ry: 80, color: '#e879f9' }];
  }
  if (p.kind !== 'cave') return [];
  const isl = getIslandConfig(p.index);
  return [{ x: 820, y: 840, rx: 118, ry: 68, color: isl.caveAccent }];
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
  const scaleHp = 1 + Math.min(8, (islandIndex - 1) * 0.14);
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
    lapis: { radius: 28, maxHp: Math.round(14 * scaleHp), resource: 'lapis', yieldMin: 2, yieldMax: 4, respawnMs: 26000 },
    diamond: { radius: 29, maxHp: Math.round(18 * scaleHp), resource: 'diamond', yieldMin: 1, yieldMax: 3, respawnMs: 32000 },
    ruby: { radius: 28, maxHp: Math.round(22 * scaleHp), resource: 'ruby', yieldMin: 1, yieldMax: 2, respawnMs: 38000 },
    amethyst: { radius: 32, maxHp: Math.round(28 * scaleHp), resource: 'amethyst', yieldMin: 1, yieldMax: 3, respawnMs: 42000 },
    emerald: { radius: 30, maxHp: Math.round(26 * scaleHp), resource: 'emerald', yieldMin: 1, yieldMax: 3, respawnMs: 42000 },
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
  const rand = mulberry32(isl.seed * 77 + (p.kind === 'cave' ? 999 : p.kind === 'dimension' ? 4242 : 0));
  const nodes: WorldNode[] = [];
  let seq = 1;
  const lm = getIslandLandmarks(isl);

  if (p.kind === 'dimension') {
    const dimOres: Array<[NodeKind, number]> = [
      ['lapis', 14],
      ['diamond', 14],
      ['ruby', 12],
      ['emerald', 14],
      ['amethyst', 10],
    ];
    for (const [kind, cnt] of dimOres) {
      let placed = 0;
      let tries = 0;
      while (placed < cnt && tries < cnt * 45) {
        tries++;
        const x = 220 + rand() * (DIMENSION_WIDTH - 440);
        const y = 220 + rand() * (DIMENSION_HEIGHT - 440);
        if (!isInsideDimension(x, y)) continue;
        if (Math.hypot(x - lm.dimExitX, y - lm.dimExitY) < 160) continue;
        if (Math.hypot(x - 1100, y - 820) < 190) continue;
        if (nodes.some((n) => Math.hypot(n.x - x, n.y - y) < 88)) continue;
        nodes.push(makeNode(`dim_n_${seq++}`, zone, kind, x, y, rand() * 1000, 100));
        placed++;
      }
    }
    return nodes;
  }

  const canPlace = (x: number, y: number, radius: number, gap = 24) => {
    if (p.kind === 'island') {
      if (Math.hypot(x - lm.spawnX, y - lm.spawnY) < 110) return false;
      if (Math.hypot(x - lm.shopX, y - lm.shopY) < 110) return false;
      if (Math.hypot(x - lm.skinsShopX, y - lm.skinsShopY) < 105) return false;
      if (Math.hypot(x - lm.tradeShopX, y - lm.tradeShopY) < 105) return false;
      if (Math.hypot(x - lm.caveX, y - lm.caveY) < 125) return false;
      if (Math.hypot(x - lm.captainX, y - lm.captainY) < 120) return false;
      if (isl.index === 100 && Math.hypot(x - lm.portalX, y - lm.portalY) < 135) return false;
      if (isl.hasChest && Math.hypot(x - lm.chestX, y - lm.chestY) < 95) return false;
      if (isOnIslandDock(x, y, isl, 40)) return false;
    } else {
      if (Math.hypot(x - lm.caveSpawnX, y - lm.caveSpawnY) < 130) return false;
      if (Math.hypot(x - lm.caveExitX, y - lm.caveExitY) < 130) return false;
      if (p.index === 12 && Math.hypot(x - CAVE_WIDTH / 2, y - 480) < 230) return false;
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

    const treeCount = Math.round(14 + Math.min(24, isl.index * 0.8));
    scatter(isl.treeKind, treeCount);
    for (const [kind, cnt] of isl.ores) {
      scatter(kind, cnt);
    }
  } else {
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

    // Place CLUSTERED amethyst together in ONE tight cave vein!
    const spawnAmethystCluster = (count: number) => {
      let ax = CAVE_WIDTH / 2 + 260;
      let ay = CAVE_HEIGHT / 2 - 120;
      for (let t = 0; t < 60; t++) {
        const cx = 320 + rand() * (CAVE_WIDTH - 640);
        const cy = 260 + rand() * (CAVE_HEIGHT - 560);
        if (isInsideCave(cx, cy, isl.seed) && canPlace(cx, cy, 40, 26)) {
          ax = cx;
          ay = cy;
          break;
        }
      }
      for (let i = 0; i < count; i++) {
        const ang = (i / Math.max(1, count)) * Math.PI * 2 + rand() * 0.4;
        const dist = i === 0 ? 0 : 48 + rand() * 28;
        const x = ax + Math.cos(ang) * dist;
        const y = ay + Math.sin(ang) * dist;
        if (isInsideCave(x, y, isl.seed)) {
          nodes.push(makeNode(`${zone}_ame_${seq++}`, zone, 'amethyst', x, y, rand() * 1000, isl.index));
        }
      }
    };

    for (const [kind, cnt] of isl.caveOres) {
      if (kind === 'amethyst') {
        spawnAmethystCluster(cnt);
      } else {
        scatterCave(kind, cnt);
      }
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
  all.push(...generateWorldNodesForZone(DIMENSION_ZONE_ID));
  return all;
}

export function generateDecorProps(zone: ZoneId): DecorProp[] {
  const p = parseZone(zone);
  if (p.kind === 'dimension') {
    const rand = mulberry32(99911);
    const props: DecorProp[] = [];
    for (let i = 0; i < 120; i++) {
      const x = 180 + rand() * (DIMENSION_WIDTH - 360);
      const y = 180 + rand() * (DIMENSION_HEIGHT - 360);
      if (!isInsideDimension(x, y)) continue;
      props.push({
        x,
        y,
        kind: i % 3 === 0 ? 'crystal_cluster' : 'pebble_dark',
        scale: 0.7 + rand() * 0.9,
        color: i % 2 === 0 ? '#e879f9' : '#38bdf8',
        seed: rand() * 100,
      });
    }
    return props;
  }

  const isl = getIslandConfig(p.index);
  const rand = mulberry32(isl.seed * 313 + (p.kind === 'cave' ? 500 : 10));
  const props: DecorProp[] = [];

  if (p.kind === 'island') {
    const count = 90 + Math.min(180, isl.index * 8);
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
