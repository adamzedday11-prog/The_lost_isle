import type { MobEntity, MobKind, ResourceId, ZoneId } from './types.ts';
import {
  CAVE_HEIGHT,
  CAVE_WIDTH,
  ISLAND_CENTER_X,
  ISLAND_CENTER_Y,
  getIslandConfig,
  getIslandLandmarks,
  isWalkableOnFoot,
  parseZone,
} from './worldData.ts';

function mulberry32(a: number) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface MobTemplate {
  kind: MobKind;
  name: string;
  hostile: boolean;
  hp: number;
  damage: number;
  speed: number;
  radius: number;
  coinReward: number;
  xpReward: number;
  dropResource?: ResourceId;
  dropQty?: number;
}

const SURFACE_ANIMALS: MobTemplate[] = [
  { kind: 'cow', name: 'Koe', hostile: false, hp: 20, damage: 0, speed: 48, radius: 18, coinReward: 12, xpReward: 16, dropResource: 'beef', dropQty: 1 },
  { kind: 'sheep', name: 'Schaap', hostile: false, hp: 14, damage: 0, speed: 54, radius: 15, coinReward: 9, xpReward: 13, dropResource: 'mutton', dropQty: 1 },
  { kind: 'chicken', name: 'Kip', hostile: false, hp: 8, damage: 0, speed: 70, radius: 11, coinReward: 6, xpReward: 10, dropResource: 'chicken_meat', dropQty: 1 },
];

function getCaveMobTemplates(islandIndex: number): MobTemplate[] {
  const scale = 1 + (islandIndex - 1) * 0.24;
  const list: MobTemplate[] = [
    {
      kind: 'slime',
      name: 'Grot-Slijm',
      hostile: true,
      hp: Math.round(24 * scale),
      damage: Math.round(6 + islandIndex * 1.4),
      speed: 74,
      radius: 17,
      coinReward: Math.round(18 * scale),
      xpReward: Math.round(24 * scale),
      dropResource: islandIndex >= 6 ? 'coal' : 'stone',
      dropQty: 2,
    },
    {
      kind: 'bat',
      name: 'Vleermuis',
      hostile: true,
      hp: Math.round(18 * scale),
      damage: Math.round(5 + islandIndex * 1.3),
      speed: 118,
      radius: 14,
      coinReward: Math.round(20 * scale),
      xpReward: Math.round(26 * scale),
      dropResource: 'coal',
      dropQty: 2,
    },
  ];
  if (islandIndex >= 2) {
    list.push({
      kind: 'skeleton',
      name: 'Skelet',
      hostile: true,
      hp: Math.round(38 * scale),
      damage: Math.round(9 + islandIndex * 1.9),
      speed: 96,
      radius: 17,
      coinReward: Math.round(34 * scale),
      xpReward: Math.round(42 * scale),
      dropResource: islandIndex >= 8 ? 'diamond' : islandIndex >= 5 ? 'gold' : 'iron',
      dropQty: 1,
    });
  }
  if (islandIndex >= 4) {
    list.push({
      kind: 'golem',
      name: 'Rots-Golem',
      hostile: true,
      hp: Math.round(68 * scale),
      damage: Math.round(13 + islandIndex * 2.5),
      speed: 62,
      radius: 23,
      coinReward: Math.round(56 * scale),
      xpReward: Math.round(68 * scale),
      dropResource: islandIndex >= 10 ? 'emerald' : islandIndex >= 7 ? 'ruby' : 'gold',
      dropQty: 2,
    });
  }
  return list;
}

export function generateMobsForZone(zone: ZoneId): MobEntity[] {
  const pz = parseZone(zone);
  const isl = getIslandConfig(pz.index);
  const lm = getIslandLandmarks(isl);
  const rng = mulberry32(Math.floor(isl.seed * 10000) + (pz.kind === 'cave' ? 997 : 13));

  // Scale mob count clearly by island area: small islands few, giant islands many!
  const areaRatio = (isl.rx * isl.ry) / (520 * 400);
  const count =
    pz.kind === 'island'
      ? Math.max(2, Math.min(14, Math.round(2.3 * areaRatio)))
      : Math.max(2, Math.min(13, Math.round(2.2 * areaRatio)));

  const templates = pz.kind === 'island' ? SURFACE_ANIMALS : getCaveMobTemplates(isl.index);
  const out: MobEntity[] = [];

  const safeCenterX = pz.kind === 'island' ? lm.spawnX : lm.caveSpawnX;
  const safeCenterY = pz.kind === 'island' ? lm.spawnY : lm.caveSpawnY;
  const safeDist = pz.kind === 'island' ? 140 : 190;

  for (let i = 0; i < count; i++) {
    const tpl = templates[Math.floor(rng() * templates.length)];
    let px = safeCenterX + 200;
    let py = safeCenterY;
    for (let attempt = 0; attempt < 50; attempt++) {
      let cx: number;
      let cy: number;
      if (pz.kind === 'island') {
        const ang = rng() * Math.PI * 2;
        const dist = 0.25 + rng() * 0.58;
        cx = ISLAND_CENTER_X + Math.cos(ang) * isl.rx * dist;
        cy = ISLAND_CENTER_Y + Math.sin(ang) * isl.ry * dist;
      } else {
        const ang = rng() * Math.PI * 2;
        const dist = 0.2 + rng() * 0.65;
        cx = CAVE_WIDTH / 2 + Math.cos(ang) * 760 * dist;
        cy = CAVE_HEIGHT / 2 + Math.sin(ang) * 520 * dist;
      }
      if (
        isWalkableOnFoot(zone, cx, cy) &&
        Math.hypot(cx - safeCenterX, cy - safeCenterY) > safeDist &&
        (pz.kind === 'cave' || Math.hypot(cx - lm.shopX, cy - lm.shopY) > 125)
      ) {
        px = cx;
        py = cy;
        break;
      }
    }

    out.push({
      id: `mob_${zone}_${i}`,
      zone,
      kind: tpl.kind,
      name: tpl.name,
      hostile: tpl.hostile,
      x: px,
      y: py,
      homeX: px,
      homeY: py,
      vx: 0,
      vy: 0,
      hp: tpl.hp,
      maxHp: tpl.hp,
      damage: tpl.damage,
      speed: tpl.speed,
      radius: tpl.radius,
      wanderTimer: 0.5 + rng() * 2.5,
      wanderAngle: rng() * Math.PI * 2,
      attackCooldown: 0.4 + rng() * 0.5,
      hitFlash: 0,
      respawnAt: 0,
      coinReward: tpl.coinReward,
      xpReward: tpl.xpReward,
      dropResource: tpl.dropResource,
      dropQty: tpl.dropQty,
      seed: rng() * 100,
    });
  }

  // Final Boss inside Cave 12 (Koningsschat-Eiland)
  if (pz.kind === 'cave' && isl.index === 12) {
    out.push({
      id: 'boss_cave_12',
      zone,
      kind: 'boss',
      name: 'Amethist Koningswachter',
      hostile: true,
      x: CAVE_WIDTH / 2,
      y: 480,
      homeX: CAVE_WIDTH / 2,
      homeY: 480,
      vx: 0,
      vy: 0,
      hp: 2200,
      maxHp: 2200,
      damage: 34,
      speed: 92,
      radius: 44,
      wanderTimer: 1.5,
      wanderAngle: 0,
      attackCooldown: 0.8,
      hitFlash: 0,
      respawnAt: 0,
      coinReward: 8500,
      xpReward: 1800,
      dropResource: 'amethyst',
      dropQty: 6,
      seed: 12.12,
    });
  }

  return out;
}

export function stepMobs(
  mobs: MobEntity[],
  dt: number,
  now: number,
  playerX: number,
  playerY: number,
  zone: ZoneId
): { hitDamage: number; hitFromX: number; hitFromY: number } {
  let hitDamage = 0;
  let hitFromX = 0;
  let hitFromY = 0;

  for (const m of mobs) {
    if (m.zone !== zone) continue;
    if (m.respawnAt > 0) {
      if (now >= m.respawnAt) {
        m.respawnAt = 0;
        m.hp = m.maxHp;
        m.x = m.homeX;
        m.y = m.homeY;
        m.vx = 0;
        m.vy = 0;
        m.hitFlash = 0;
      }
      continue;
    }

    if (m.hitFlash > 0) m.hitFlash = Math.max(0, m.hitFlash - dt * 5);
    if (m.attackCooldown > 0) m.attackCooldown = Math.max(0, m.attackCooldown - dt);

    const dx = playerX - m.x;
    const dy = playerY - m.y;
    const dist = Math.hypot(dx, dy);

    if (m.tamed && !m.hostile) {
      // Loyal tamed pet follows the player gently!
      if (dist > 64) {
        const len = Math.max(1, dist);
        const followSpd = Math.min(185, 85 + dist * 0.9);
        m.vx = m.vx * 0.8 + (dx / len) * followSpd * 0.2;
        m.vy = m.vy * 0.8 + (dy / len) * followSpd * 0.2;
      } else {
        m.vx *= 0.82;
        m.vy *= 0.82;
      }
    } else if (m.hostile && dist < (m.kind === 'boss' ? 540 : m.kind === 'bat' ? 290 : 240)) {
      // Chase player inside caves!
      const len = Math.max(1, dist);
      const tx = (dx / len) * m.speed;
      const ty = (dy / len) * m.speed;
      m.vx = m.vx * 0.8 + tx * 0.2;
      m.vy = m.vy * 0.8 + ty * 0.2;

      if (dist < m.radius + 22 && m.attackCooldown <= 0) {
        hitDamage = Math.max(hitDamage, m.damage);
        hitFromX = m.x;
        hitFromY = m.y;
        m.attackCooldown = m.kind === 'boss' ? 1.05 : 1.15;
      }
    } else {
      // Peaceful wandering or patrol near home
      m.wanderTimer -= dt;
      if (m.wanderTimer <= 0) {
        m.wanderTimer = 1.2 + Math.random() * 2.4;
        const toHome = Math.hypot(m.homeX - m.x, m.homeY - m.y);
        if (toHome > 180) {
          m.wanderAngle = Math.atan2(m.homeY - m.y, m.homeX - m.x);
        } else if (Math.random() < 0.35) {
          m.vx *= 0.2;
          m.vy *= 0.2;
          continue;
        } else {
          m.wanderAngle = Math.random() * Math.PI * 2;
        }
      }
      const pace = m.hostile ? 0.42 : 0.6;
      m.vx = m.vx * 0.82 + Math.cos(m.wanderAngle) * m.speed * pace * 0.18;
      m.vy = m.vy * 0.82 + Math.sin(m.wanderAngle) * m.speed * pace * 0.18;
    }

    const nx = m.x + m.vx * dt;
    const ny = m.y + m.vy * dt;
    if (isWalkableOnFoot(zone, nx, ny)) {
      m.x = nx;
      m.y = ny;
    } else {
      m.wanderAngle += Math.PI * 0.7;
      m.vx *= -0.5;
      m.vy *= -0.5;
    }
  }

  return { hitDamage, hitFromX, hitFromY };
}
