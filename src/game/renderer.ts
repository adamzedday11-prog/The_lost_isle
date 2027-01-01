import {
  AXE_TIERS,
  PICKAXE_TIERS,
  SWORD_TIERS,
  getSkinDef,
  type CavePillar,
  type CavePool,
  type DecorProp,
  type Direction,
  type IslandConfig,
  type MobEntity,
  type ToolKind,
  type TorchProp,
  type WorldNode,
} from './types.ts';
import {
  CAVE_HEIGHT,
  CAVE_WIDTH,
  ISLAND_CENTER_X,
  ISLAND_CENTER_Y,
  getIslandLandmarks,
  getIslandRadiusFactor,
} from './worldData.ts';

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  gravity: number;
  kind: 'shard' | 'dust' | 'spark' | 'ripple' | 'leaf' | 'mote';
}

export interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  scale: number;
}

export interface CharacterRenderParams {
  x: number;
  y: number;
  vx: number;
  vy: number;
  dir: Direction;
  walkPhase: number;
  walking: boolean;
  sailing: boolean;
  miningProgress: number;
  color: string;
  name: string;
  pickaxeTier: number; // -1 = geen pikhouweel (blote handen)
  axeTier?: number;
  swordTier?: number;
  activeTool?: ToolKind;
  hurtFlash?: number;
  hatCrown: boolean;
  skinId?: string;
  isLocal: boolean;
  time: number;
  chatBubble?: string;
  chatAge?: number;
}

export function traceIslandPath(
  ctx: CanvasRenderingContext2D,
  isl: IslandConfig,
  scale = 1,
  steps = 92
) {
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const f = getIslandRadiusFactor(a, isl.seed) * scale;
    const px = ISLAND_CENTER_X + Math.cos(a) * isl.rx * f;
    const py = ISLAND_CENTER_Y + Math.sin(a) * isl.ry * f;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

export function drawIslandOcean(
  ctx: CanvasRenderingContext2D,
  camX: number,
  camY: number,
  vw: number,
  vh: number,
  isl: IslandConfig,
  time: number
) {
  const grad = ctx.createLinearGradient(0, camY, 0, camY + vh);
  grad.addColorStop(0, isl.oceanTop);
  grad.addColorStop(1, isl.oceanBot);
  ctx.fillStyle = grad;
  ctx.fillRect(camX, camY, vw, vh);

  const spacingX = 112;
  const spacingY = 76;
  const startX = Math.floor(camX / spacingX) * spacingX - spacingX;
  const endX = camX + vw + spacingX;
  const startY = Math.floor(camY / spacingY) * spacingY - spacingY;
  const endY = camY + vh + spacingY;

  ctx.lineCap = 'round';
  for (let y = startY; y < endY; y += spacingY) {
    const shift = (Math.floor(y / spacingY) % 2) * 56;
    for (let x = startX; x < endX; x += spacingX) {
      const ph = time * 1.45 + x * 0.012 + y * 0.018;
      const wx = x + shift + Math.sin(ph) * 14;
      const wy = y + Math.cos(ph * 0.8) * 4;
      const alpha = 0.08 + 0.06 * Math.sin(ph * 1.2);
      ctx.strokeStyle = `rgba(210, 245, 255, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(wx - 16, wy);
      ctx.quadraticCurveTo(wx, wy - 5, wx + 16, wy);
      ctx.stroke();
    }
  }

  // Shallow glowing reef halos & animated white sea foam
  traceIslandPath(ctx, isl, 1.18 + Math.sin(time * 0.9 + isl.seed) * 0.012, 80);
  ctx.fillStyle = `${isl.reefColor}40`;
  ctx.fill();

  traceIslandPath(ctx, isl, 1.09 + Math.sin(time * 1.3 + isl.seed) * 0.01, 80);
  ctx.fillStyle = `${isl.reefColor}60`;
  ctx.fill();

  traceIslandPath(ctx, isl, 1.028 + Math.sin(time * 2.1 + isl.seed) * 0.011, 80);
  ctx.strokeStyle = 'rgba(240, 253, 255, 0.72)';
  ctx.lineWidth = 6 + Math.sin(time * 2.4) * 2;
  ctx.stroke();
}

export function drawSingleIsland(
  ctx: CanvasRenderingContext2D,
  isl: IslandConfig,
  time: number
) {
  const lm = getIslandLandmarks(isl);

  // Outer shore shadow
  traceIslandPath(ctx, isl, 1.008, 92);
  ctx.fillStyle = isl.sandOuter;
  ctx.fill();

  // Warm sand beach
  traceIslandPath(ctx, isl, 0.992, 92);
  const sandGrad = ctx.createRadialGradient(
    ISLAND_CENTER_X - isl.rx * 0.2,
    ISLAND_CENTER_Y - isl.ry * 0.2,
    isl.rx * 0.1,
    ISLAND_CENTER_X,
    ISLAND_CENTER_Y,
    isl.rx * 1.1
  );
  sandGrad.addColorStop(0, isl.sandInner);
  sandGrad.addColorStop(1, isl.sandOuter);
  ctx.fillStyle = sandGrad;
  ctx.fill();

  // Outer biome meadow rim
  traceIslandPath(ctx, isl, 0.855, 92);
  ctx.fillStyle = isl.grassOuter;
  ctx.fill();

  // Rich interior terrain
  traceIslandPath(ctx, isl, 0.822, 92);
  const grassGrad = ctx.createRadialGradient(
    ISLAND_CENTER_X - isl.rx * 0.15,
    ISLAND_CENTER_Y - isl.ry * 0.15,
    isl.rx * 0.08,
    ISLAND_CENTER_X,
    ISLAND_CENTER_Y,
    isl.rx * 0.95
  );
  grassGrad.addColorStop(0, isl.grassInner);
  grassGrad.addColorStop(1, isl.grassOuter);
  ctx.fillStyle = grassGrad;
  ctx.fill();

  // Rocky cliff terrace behind cave entrance
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(lm.caveX, lm.caveY + 12, 175, 94, 0, 0, Math.PI * 2);
  ctx.fillStyle = isl.caveWall;
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(lm.caveX, lm.caveY + 4, 152, 78, 0, 0, Math.PI * 2);
  ctx.fillStyle = isl.caveFloor;
  ctx.fill();
  ctx.restore();

  // Cobblestone trails connecting spawn → shop, cave, dock, and chest!
  drawPath(ctx, [
    [lm.spawnX, lm.spawnY],
    [lm.shopX, lm.shopY + 48],
  ]);
  drawPath(ctx, [
    [lm.spawnX, lm.spawnY],
    [lm.caveX, lm.caveY + 58],
  ]);
  drawPath(ctx, [
    [lm.spawnX, lm.spawnY],
    [lm.dockX - lm.dockW / 2 + 12, lm.dockY],
  ]);
  if (isl.hasChest) {
    drawPath(ctx, [
      [lm.spawnX, lm.spawnY],
      [lm.chestX, lm.chestY],
    ]);
  }

  // Cozy crackling campfire on spawn
  drawCampfire(ctx, lm.spawnX + 46, lm.spawnY - 26, time);

  // Wooden Harbor Dock
  drawDock(ctx, lm.dockX, lm.dockY, lm.dockW, lm.dockH, time);

  // Bobbing boat tied beside the dock (colored to match this island's boat tier!)
  drawBoat(
    ctx,
    lm.dockX + lm.dockW / 2 + 48,
    lm.dockY,
    0,
    time,
    isl.boatHullColor,
    isl.boatSailColor
  );

  // Grand golden floor halo under Island 12's huge royal chest!
  if (isl.isGrandChest) {
    const g = ctx.createRadialGradient(lm.chestX, lm.chestY, 16, lm.chestX, lm.chestY, 145);
    g.addColorStop(0, `rgba(253, 224, 71, ${(0.34 + 0.14 * Math.sin(time * 3)).toFixed(2)})`);
    g.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(lm.chestX, lm.chestY, 145, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPath(ctx: CanvasRenderingContext2D, pts: Array<[number, number]>) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.strokeStyle = 'rgba(214, 185, 128, 0.55)';
  ctx.lineWidth = 34;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(238, 214, 162, 0.68)';
  ctx.lineWidth = 22;
  ctx.stroke();
  ctx.restore();
}

function drawCampfire(ctx: CanvasRenderingContext2D, x: number, y: number, time: number) {
  const glow = ctx.createRadialGradient(x, y, 4, x, y, 72);
  glow.addColorStop(0, 'rgba(255, 179, 71, 0.34)');
  glow.addColorStop(1, 'rgba(255, 179, 71, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, 72, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.fillStyle = i % 2 === 0 ? '#64748b' : '#475569';
    ctx.beginPath();
    ctx.ellipse(x + Math.cos(a) * 14, y + Math.sin(a) * 11, 5.5, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const flick = Math.sin(time * 13) * 3;
  ctx.fillStyle = '#f97316';
  ctx.beginPath();
  ctx.moveTo(x - 8, y + 2);
  ctx.quadraticCurveTo(x - 2, y - 18 + flick, x, y - 22 + flick);
  ctx.quadraticCurveTo(x + 4, y - 15 - flick * 0.6, x + 8, y + 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.moveTo(x - 4.5, y + 2);
  ctx.quadraticCurveTo(x, y - 12 + flick, x + 4.5, y + 2);
  ctx.closePath();
  ctx.fill();
}

function drawDock(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, time: number) {
  const left = x - w / 2;
  const top = y - h / 2;

  ctx.fillStyle = 'rgba(4, 34, 49, 0.42)';
  ctx.fillRect(left + 4, top + 12, w, h);

  ctx.fillStyle = '#4a311f';
  for (let i = 0; i < 4; i++) {
    const px = left + 18 + (i / 3) * (w - 36);
    ctx.fillRect(px - 5, top + h - 6, 10, 18);
  }

  ctx.fillStyle = '#8b5e34';
  ctx.fillRect(left, top, w, h);
  for (let px = left + 2; px < left + w - 2; px += 14) {
    ctx.fillStyle = Math.floor(px / 14) % 2 === 0 ? '#a47148' : '#94623c';
    ctx.fillRect(px, top + 4, 12, h - 8);
  }
  ctx.fillStyle = '#6f4518';
  ctx.fillRect(left, top, w, 6);
  ctx.fillRect(left, top + h - 6, w, 6);

  // Harbor lantern
  const lx = left + w - 18;
  const ly = top - 16;
  const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 44 + Math.sin(time * 4) * 4);
  glow.addColorStop(0, 'rgba(253, 224, 71, 0.5)');
  glow.addColorStop(1, 'rgba(253, 224, 71, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(lx, ly, 48, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3f2e21';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(lx, top + 6);
  ctx.lineTo(lx, ly);
  ctx.stroke();
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(lx, ly, 5, 0, Math.PI * 2);
  ctx.fill();
}

export function drawCaptainNpc(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  captainName: string,
  time: number
) {
  ctx.save();
  ctx.translate(x, y);
  const bob = Math.sin(time * 2.5) * 1.8;

  // Shadow
  ctx.fillStyle = 'rgba(15, 23, 42, 0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 7, 15, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, -bob);
  // Navy coat
  ctx.fillStyle = '#1e3a8a';
  roundRectPath(ctx, -12, -23, 24, 24, 8);
  ctx.fill();
  // Gold brass buttons
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(-2, -16, 4, 4);
  ctx.fillRect(-2, -9, 4, 4);
  // Head
  ctx.fillStyle = '#fed7aa';
  ctx.beginPath();
  ctx.arc(0, -32, 12, 0, Math.PI * 2);
  ctx.fill();
  // Friendly beard
  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.arc(0, -28, 10.5, 0.1, Math.PI - 0.1);
  ctx.fill();
  // Eyes
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(-4, -33, 1.8, 0, Math.PI * 2);
  ctx.arc(4, -33, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // Captain peaked hat
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.ellipse(0, -40, 14, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.ellipse(0, -45, 13, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(0, -44, 3, 0, Math.PI * 2);
  ctx.fill();

  // Floating sign label
  ctx.font = '700 12px "Bricolage Grotesque", sans-serif';
  ctx.textAlign = 'center';
  const label = `${captainName} · Boten`;
  const tw = ctx.measureText(label).width;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
  roundRectPath(ctx, -tw / 2 - 10, -76, tw + 20, 21, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.78)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#e0f2fe';
  ctx.fillText(label, 0, -61);
  ctx.restore();
}

export function drawShopStall(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  merchantName: string,
  time: number
) {
  const w = 118;
  const h = 70;

  ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
  ctx.beginPath();
  ctx.ellipse(x, y + 26, w * 0.62, 24, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#6d4c41';
  ctx.fillRect(x - w / 2 + 6, y - h + 20, w - 12, h - 18);

  const bob = Math.sin(time * 2.4) * 2;
  ctx.fillStyle = '#2563eb';
  ctx.beginPath();
  ctx.arc(x, y - 8 + bob, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fed7aa';
  ctx.beginPath();
  ctx.arc(x, y - 22 + bob, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(x - 4, y - 22 + bob, 1.8, 0, Math.PI * 2);
  ctx.arc(x + 4, y - 22 + bob, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.arc(x, y - 25 + bob, 11.5, Math.PI, 0);
  ctx.fill();

  ctx.fillStyle = '#8b5e34';
  ctx.fillRect(x - w / 2, y - 4, w, 26);
  ctx.fillStyle = '#c29263';
  ctx.fillRect(x - w / 2 - 4, y - 8, w + 8, 9);

  // Pickaxe & gem sign on counter
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(x - 24, y - 10, 5, 0, Math.PI * 2);
  ctx.arc(x - 16, y - 11, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.moveTo(x + 22, y - 17);
  ctx.lineTo(x + 28, y - 10);
  ctx.lineTo(x + 22, y - 6);
  ctx.lineTo(x + 16, y - 10);
  ctx.closePath();
  ctx.fill();

  const stripes = 6;
  const stripeW = (w + 16) / stripes;
  const awningTop = y - h + 4;
  const awningBot = y - h + 30;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#dc2626' : '#fff7ed';
    ctx.fillRect(x - w / 2 - 8 + i * stripeW, awningTop, stripeW + 0.5, awningBot - awningTop);
    ctx.beginPath();
    ctx.arc(x - w / 2 - 8 + i * stripeW + stripeW / 2, awningBot, stripeW / 2, 0, Math.PI);
    ctx.fill();
  }

  ctx.save();
  ctx.font = '700 13px "Bricolage Grotesque", sans-serif';
  ctx.textAlign = 'center';
  const label = `Winkel · ${merchantName}`;
  const tw = ctx.measureText(label).width;
  ctx.fillStyle = 'rgba(28, 25, 23, 0.88)';
  roundRectPath(ctx, x - tw / 2 - 12, awningTop - 28, tw + 24, 22, 11);
  ctx.fill();
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.78)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#fef3c7';
  ctx.fillText(label, x, awningTop - 13);
  ctx.restore();
}

export function drawCavePortal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  isExit: boolean,
  accent: string,
  label: string,
  time: number
) {
  ctx.save();
  if (!isExit) {
    const g = ctx.createRadialGradient(x, y + 18, 8, x, y + 18, 90);
    g.addColorStop(0, `${accent}44`);
    g.addColorStop(1, `${accent}00`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y + 18, 90, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.ellipse(x, y - 6, 72, 54, 0, Math.PI, 0, false);
    ctx.lineTo(x + 72, y + 22);
    ctx.lineTo(x - 72, y + 22);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#64748b';
    ctx.beginPath();
    ctx.ellipse(x - 42, y - 22, 26, 22, -0.3, 0, Math.PI * 2);
    ctx.ellipse(x + 42, y - 22, 26, 22, 0.3, 0, Math.PI * 2);
    ctx.ellipse(x, y - 48, 36, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.ellipse(x, y + 18, 38, 40, 0, Math.PI, 0, false);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = accent;
    ctx.globalAlpha = 0.8 + 0.2 * Math.sin(time * 8);
    ctx.beginPath();
    ctx.arc(x - 44, y + 6, 6, 0, Math.PI * 2);
    ctx.arc(x + 44, y + 6, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.font = '700 13px "Bricolage Grotesque", sans-serif';
    ctx.textAlign = 'center';
    const tw = ctx.measureText(label).width;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    roundRectPath(ctx, x - tw / 2 - 12, y - 82, tw + 24, 22, 11);
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(label, x, y - 67);
  } else {
    const beam = ctx.createRadialGradient(x, y, 8, x, y, 112);
    beam.addColorStop(0, 'rgba(254, 249, 195, 0.65)');
    beam.addColorStop(0.55, 'rgba(186, 230, 253, 0.22)');
    beam.addColorStop(1, 'rgba(254, 249, 195, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.arc(x, y, 112, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#64748b';
    roundRectPath(ctx, x - 44, y - 24, 88, 54, 12);
    ctx.fill();
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#94a3b8' : '#cbd5e1';
      ctx.fillRect(x - 36, y - 18 + i * 11, 72, 8);
    }

    ctx.font = '700 13px "Bricolage Grotesque", sans-serif';
    ctx.textAlign = 'center';
    const tw = ctx.measureText(label).width;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
    roundRectPath(ctx, x - tw / 2 - 12, y - 52, tw + 24, 22, 11);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.fillText(label, x, y - 37);
  }
  ctx.restore();
}

export function drawCaveZone(
  ctx: CanvasRenderingContext2D,
  isl: IslandConfig,
  torches: TorchProp[],
  pools: CavePool[],
  time: number
) {
  ctx.fillStyle = '#10141c';
  ctx.fillRect(-400, -400, CAVE_WIDTH + 800, CAVE_HEIGHT + 800);

  const cx = CAVE_WIDTH / 2;
  const cy = CAVE_HEIGHT / 2;

  // Thick layered rock cavern walls
  ctx.fillStyle = isl.caveWall;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 940, 665, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#3a4659';
  ctx.beginPath();
  ctx.ellipse(cx, cy, 905, 635, 0, 0, Math.PI * 2);
  ctx.fill();

  const fg = ctx.createRadialGradient(cx, cy - 80, 90, cx, cy, 940);
  fg.addColorStop(0, isl.caveFloor);
  fg.addColorStop(1, '#262f3d');
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 875, 608, 0, 0, Math.PI * 2);
  ctx.fill();

  // Exit alcove
  ctx.fillStyle = isl.caveFloor;
  roundRectPath(ctx, cx - 108, CAVE_HEIGHT - 275, 216, 185, 42);
  ctx.fill();

  // Floor stone slabs
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.34)';
  ctx.lineWidth = 2;
  for (let gx = 200; gx < CAVE_WIDTH - 200; gx += 120) {
    for (let gy = 180; gy < CAVE_HEIGHT - 180; gy += 110) {
      const jx = Math.sin(gx * 0.13 + gy * 0.07) * 14;
      const jy = Math.cos(gx * 0.09 + gy * 0.11) * 12;
      ctx.beginPath();
      ctx.roundRect(gx + jx, gy + jy, 48, 32, 8);
      ctx.fillStyle = 'rgba(255,255,255,0.03)';
      ctx.fill();
      ctx.stroke();
    }
  }

  for (const pool of pools) {
    const pulse = 0.85 + 0.15 * Math.sin(time * 2.2);
    const pg = ctx.createRadialGradient(pool.x, pool.y, 10, pool.x, pool.y, pool.rx * 1.45);
    pg.addColorStop(0, `${pool.color}44`);
    pg.addColorStop(1, `${pool.color}00`);
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.ellipse(pool.x, pool.y, pool.rx * 1.45, pool.ry * 1.45, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0e4a5f';
    ctx.beginPath();
    ctx.ellipse(pool.x, pool.y, pool.rx, pool.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pool.color;
    ctx.globalAlpha = 0.36 * pulse;
    ctx.beginPath();
    ctx.ellipse(pool.x - 10, pool.y - 6, pool.rx * 0.72, pool.ry * 0.65, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  for (const t of torches) {
    const flick = 0.88 + 0.12 * Math.sin(time * 9 + t.x * 0.17);
    const tg = ctx.createRadialGradient(t.x, t.y, 4, t.x, t.y, 180 * flick);
    tg.addColorStop(0, `${t.color}55`);
    tg.addColorStop(0.5, `${t.color}1c`);
    tg.addColorStop(1, `${t.color}00`);
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.arc(t.x, t.y, 180 * flick, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawTorchProp(ctx: CanvasRenderingContext2D, t: TorchProp, time: number) {
  const flick = Math.sin(time * 14 + t.x) * 2.5;
  ctx.fillStyle = '#4a311f';
  ctx.fillRect(t.x - 3, t.y - 18, 6, 22);
  ctx.fillStyle = t.color;
  ctx.beginPath();
  ctx.moveTo(t.x - 6, t.y - 17);
  ctx.quadraticCurveTo(t.x, t.y - 31 + flick, t.x + 6, t.y - 17);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fffbeb';
  ctx.beginPath();
  ctx.arc(t.x, t.y - 20 + flick * 0.4, 3, 0, Math.PI * 2);
  ctx.fill();
}

export function drawDecor(ctx: CanvasRenderingContext2D, props: DecorProp[], time: number) {
  for (const d of props) {
    ctx.save();
    ctx.translate(d.x, d.y);
    ctx.scale(d.scale, d.scale);
    switch (d.kind) {
      case 'grass_tuft': {
        const sway = Math.sin(time * 2.1 + d.seed) * 2;
        ctx.strokeStyle = 'rgba(20, 60, 30, 0.5)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-4, 0);
        ctx.lineTo(-7 + sway, -9);
        ctx.moveTo(0, 0);
        ctx.lineTo(sway, -11);
        ctx.moveTo(4, 0);
        ctx.lineTo(7 + sway, -8);
        ctx.stroke();
        break;
      }
      case 'flower': {
        ctx.fillStyle = '#2f7f38';
        ctx.beginPath();
        ctx.arc(0, 0, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = d.color;
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(Math.cos(a) * 4, Math.sin(a) * 4 - 2, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.arc(0, -2, 2, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'bush': {
        ctx.fillStyle = '#266931';
        ctx.beginPath();
        ctx.arc(-6, 0, 8, 0, Math.PI * 2);
        ctx.arc(6, 0, 7, 0, Math.PI * 2);
        ctx.arc(0, -5, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#409948';
        ctx.beginPath();
        ctx.arc(-2, -6, 6, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'shell': {
        ctx.fillStyle = d.color;
        ctx.beginPath();
        ctx.arc(0, 0, 5, Math.PI, 0);
        ctx.lineTo(0, 4);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case 'pebble':
      case 'pebble_dark': {
        ctx.fillStyle = d.kind === 'pebble_dark' ? '#27303f' : '#94a3b8';
        ctx.beginPath();
        ctx.ellipse(0, 0, 6, 4, 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = d.kind === 'pebble_dark' ? '#475569' : '#cbd5e1';
        ctx.beginPath();
        ctx.ellipse(-1.5, -1, 3, 2, 0.3, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'mushroom': {
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(-2, -5, 4, 7);
        ctx.fillStyle = d.color;
        ctx.beginPath();
        ctx.arc(0, -5, 6.5, Math.PI, 0);
        ctx.fill();
        break;
      }
      case 'crystal_cluster': {
        ctx.fillStyle = d.color;
        ctx.globalAlpha = 0.72 + 0.2 * Math.sin(time * 3 + d.seed);
        ctx.beginPath();
        ctx.moveTo(-5, 2);
        ctx.lineTo(-8, -11);
        ctx.lineTo(-1, -4);
        ctx.lineTo(2, -16);
        ctx.lineTo(7, -3);
        ctx.lineTo(9, 2);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 1;
        break;
      }
      case 'bone': {
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-6, -2);
        ctx.lineTo(6, 2);
        ctx.stroke();
        break;
      }
    }
    ctx.restore();
  }
}

export function drawPillar(ctx: CanvasRenderingContext2D, p: CavePillar) {
  ctx.save();
  ctx.fillStyle = 'rgba(10, 14, 22, 0.42)';
  ctx.beginPath();
  ctx.ellipse(p.x + 8, p.y + 8, p.rx * 1.12, p.ry * 1.12, 0, 0, Math.PI * 2);
  ctx.fill();

  if (p.kind === 'ruin_pillar' || p.kind === 'ruin_arch') {
    const colW = p.kind === 'ruin_arch' ? p.rx * 1.85 : p.rx * 1.1;
    ctx.fillStyle = '#94a3b8';
    roundRectPath(ctx, p.x - colW / 2, p.y - p.height, colW, p.height, 8);
    ctx.fill();
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(p.x - colW / 2 + 4, p.y - p.height + 4, colW * 0.35, p.height - 8);
    if (p.kind === 'ruin_arch') {
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.arc(p.x, p.y - 6, 30, Math.PI, 0);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  ctx.fillStyle = '#2e3848';
  ctx.beginPath();
  ctx.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = p.kind === 'stalagmite' ? '#475569' : '#3e4c5e';
  ctx.beginPath();
  ctx.moveTo(p.x - p.rx * 0.92, p.y);
  ctx.lineTo(p.x - p.rx * (p.kind === 'stalagmite' ? 0.35 : 0.72), p.y - p.height);
  ctx.lineTo(p.x + p.rx * (p.kind === 'stalagmite' ? 0.32 : 0.72), p.y - p.height);
  ctx.lineTo(p.x + p.rx * 0.92, p.y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#64748b';
  ctx.beginPath();
  ctx.ellipse(p.x - p.rx * 0.08, p.y - p.height + 6, p.rx * (p.kind === 'stalagmite' ? 0.36 : 0.68), p.ry * 0.56, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawWorldNode(
  ctx: CanvasRenderingContext2D,
  node: WorldNode,
  time: number,
  hitFlash: number,
  isHovered: boolean
) {
  const { x, y, kind, hp, maxHp, seed } = node;
  ctx.save();
  ctx.translate(x, y);

  if (hitFlash > 0) {
    ctx.translate(Math.sin(time * 90) * hitFlash * 5, Math.cos(time * 75) * hitFlash * 2.5);
  }
  if (isHovered) {
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 6, node.radius + 7, (node.radius + 7) * 0.62, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 8, node.radius * 0.96, node.radius * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();

  const dmgRatio = 1 - hp / maxHp;

  switch (kind) {
    case 'tree_palm': {
      const sway = Math.sin(time * 1.7 + seed) * 5;
      ctx.strokeStyle = '#8b5e34';
      ctx.lineWidth = 13;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.quadraticCurveTo(10, -26, 12 + sway * 0.5, -54);
      ctx.stroke();
      const topX = 12 + sway * 0.5;
      const topY = -55;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + Math.sin(time * 1.5 + seed + i) * 0.06;
        ctx.save();
        ctx.translate(topX, topY);
        ctx.rotate(a);
        ctx.fillStyle = i % 2 === 0 ? '#2e9e44' : '#3fb950';
        ctx.beginPath();
        ctx.ellipse(22, 0, 26, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      break;
    }

    case 'tree_oak':
    case 'tree_cherry': {
      const sway = Math.sin(time * 1.3 + seed) * 2.5;
      ctx.fillStyle = '#6d4c41';
      ctx.fillRect(-7, -26, 14, 34);
      ctx.fillStyle = kind === 'tree_cherry' ? '#db2777' : '#1f6f36';
      ctx.beginPath();
      ctx.arc(-14 + sway, -34, 22, 0, Math.PI * 2);
      ctx.arc(14 + sway, -32, 20, 0, Math.PI * 2);
      ctx.arc(sway, -48, 25, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = kind === 'tree_cherry' ? '#f9a8d4' : '#40b355';
      ctx.beginPath();
      ctx.arc(-6 + sway, -44, 18, 0, Math.PI * 2);
      ctx.arc(10 + sway, -40, 14, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'tree_pine':
    case 'tree_snow': {
      const sway = Math.sin(time * 1.2 + seed) * 2;
      ctx.fillStyle = '#5c4033';
      ctx.fillRect(-6, -18, 12, 26);
      const layers =
        kind === 'tree_snow'
          ? [
              { y: -12, w: 30, h: 28, c: '#334155' },
              { y: -28, w: 24, h: 26, c: '#64748b' },
              { y: -44, w: 17, h: 24, c: '#e2e8f0' },
            ]
          : [
              { y: -12, w: 30, h: 28, c: '#165a3c' },
              { y: -28, w: 24, h: 26, c: '#1f7a4c' },
              { y: -44, w: 17, h: 24, c: '#2ea062' },
            ];
      for (const l of layers) {
        ctx.fillStyle = l.c;
        ctx.beginPath();
        ctx.moveTo(sway, l.y - l.h);
        ctx.lineTo(-l.w + sway * 0.4, l.y);
        ctx.lineTo(l.w + sway * 0.4, l.y);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }

    case 'chest':
    case 'grand_chest': {
      const isGrand = kind === 'grand_chest';
      const s = isGrand ? 1.65 : 1.05;
      const glint = 0.5 + 0.5 * Math.sin(time * 4 + seed);
      const aura = ctx.createRadialGradient(0, -10, 6, 0, -10, isGrand ? 95 : 50);
      aura.addColorStop(0, `rgba(251, 191, 36, ${(0.42 + glint * 0.28).toFixed(2)})`);
      aura.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, -10, isGrand ? 95 : 50, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.scale(s, s);
      ctx.fillStyle = isGrand ? '#92400e' : '#78350f';
      roundRectPath(ctx, -20, -18, 40, 26, 6);
      ctx.fill();
      ctx.fillStyle = isGrand ? '#d97706' : '#b45309';
      roundRectPath(ctx, -20, -24, 40, 14, 6);
      ctx.fill();
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 4;
      ctx.strokeRect(-18, -22, 36, 28);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(-5, -12, 10, 10);
      if (isGrand) {
        // Crown crest on top of the Grand Royal Chest!
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.moveTo(-10, -24);
        ctx.lineTo(-10, -34);
        ctx.lineTo(-4, -29);
        ctx.lineTo(0, -36);
        ctx.lineTo(4, -29);
        ctx.lineTo(10, -34);
        ctx.lineTo(10, -24);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      if (isGrand) {
        ctx.font = '800 13px "Bricolage Grotesque", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fef08a';
        ctx.fillText('Grote Koningskist', 0, -68);
      }
      break;
    }

    case 'amethyst': {
      // Glowing ultra-rare purple Amethyst crystal cluster (Island 12 exclusive!)
      const pulse = 0.5 + 0.5 * Math.sin(time * 3.8 + seed);
      const aura = ctx.createRadialGradient(0, -14, 4, 0, -14, 56);
      aura.addColorStop(0, `rgba(192, 132, 252, ${(0.36 + pulse * 0.24).toFixed(2)})`);
      aura.addColorStop(1, 'rgba(126, 34, 206, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, -14, 56, 0, Math.PI * 2);
      ctx.fill();

      // Dark obsidian rock base
      ctx.fillStyle = '#1e1b2e';
      ctx.beginPath();
      ctx.moveTo(-28, 8);
      ctx.lineTo(-24, -6);
      ctx.lineTo(0, -14);
      ctx.lineTo(24, -6);
      ctx.lineTo(28, 8);
      ctx.lineTo(12, 14);
      ctx.lineTo(-12, 14);
      ctx.closePath();
      ctx.fill();

      // Left jagged crystal spire
      ctx.fillStyle = '#7e22ce';
      ctx.beginPath();
      ctx.moveTo(-20, 4);
      ctx.lineTo(-24, -18);
      ctx.lineTo(-14, -30);
      ctx.lineTo(-8, -10);
      ctx.lineTo(-8, 6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#d8b4fe';
      ctx.beginPath();
      ctx.moveTo(-14, -30);
      ctx.lineTo(-21, -16);
      ctx.lineTo(-13, -12);
      ctx.closePath();
      ctx.fill();

      // Right jagged crystal spire
      ctx.fillStyle = '#6b21a8';
      ctx.beginPath();
      ctx.moveTo(8, 6);
      ctx.lineTo(12, -14);
      ctx.lineTo(21, -28);
      ctx.lineTo(26, -8);
      ctx.lineTo(18, 6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#c084fc';
      ctx.beginPath();
      ctx.moveTo(21, -28);
      ctx.lineTo(13, -13);
      ctx.lineTo(19, -10);
      ctx.closePath();
      ctx.fill();

      // Tall central crystal spire
      ctx.fillStyle = '#9333ea';
      ctx.beginPath();
      ctx.moveTo(-12, 8);
      ctx.lineTo(-11, -24);
      ctx.lineTo(0, -44);
      ctx.lineTo(11, -24);
      ctx.lineTo(12, 8);
      ctx.closePath();
      ctx.fill();
      // Left lit facet
      ctx.fillStyle = '#e879f9';
      ctx.beginPath();
      ctx.moveTo(0, -44);
      ctx.lineTo(-11, -24);
      ctx.lineTo(0, -14);
      ctx.closePath();
      ctx.fill();
      // Right darker facet
      ctx.fillStyle = '#581c87';
      ctx.beginPath();
      ctx.moveTo(0, -44);
      ctx.lineTo(11, -24);
      ctx.lineTo(12, 8);
      ctx.lineTo(0, 8);
      ctx.closePath();
      ctx.fill();

      // Sparkle glints
      ctx.fillStyle = '#faf5ff';
      ctx.globalAlpha = 0.65 + 0.35 * Math.sin(time * 5.2 + seed);
      ctx.beginPath();
      ctx.arc(-5, -28, 2.3, 0, Math.PI * 2);
      ctx.arc(17, -18, 1.8, 0, Math.PI * 2);
      ctx.arc(-15, -20, 1.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      if (dmgRatio > 0.2) {
        ctx.strokeStyle = 'rgba(250, 245, 255, 0.78)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-2, -30);
        ctx.lineTo(3, -16);
        ctx.lineTo(-5, -4);
        ctx.stroke();
      }
      break;
    }

    default: {
      const isLarge = kind === 'stone_large';
      const baseColor = kind === 'coal' ? '#4b5563' : kind === 'stone_large' ? '#64748b' : '#788496';
      const topColor = kind === 'coal' ? '#6b7280' : kind === 'stone_large' ? '#94a3b8' : '#a8b5c7';
      const s = isLarge ? 1.38 : 1.0;

      ctx.save();
      ctx.scale(s, s);
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.moveTo(-24, 6);
      ctx.lineTo(-22, -12);
      ctx.lineTo(-8, -26);
      ctx.lineTo(14, -22);
      ctx.lineTo(25, -5);
      ctx.lineTo(20, 10);
      ctx.lineTo(-10, 12);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = baseColor;
      ctx.beginPath();
      ctx.moveTo(-21, 3);
      ctx.lineTo(-19, -11);
      ctx.lineTo(-6, -24);
      ctx.lineTo(13, -20);
      ctx.lineTo(22, -4);
      ctx.lineTo(16, 6);
      ctx.lineTo(-8, 7);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = topColor;
      ctx.beginPath();
      ctx.moveTo(-16, -9);
      ctx.lineTo(-6, -22);
      ctx.lineTo(11, -18);
      ctx.lineTo(6, -5);
      ctx.lineTo(-10, -3);
      ctx.closePath();
      ctx.fill();

      const veinColor =
        kind === 'coal'
          ? '#1e293b'
          : kind === 'iron'
          ? '#d6a27b'
          : kind === 'gold'
          ? '#fbbf24'
          : kind === 'diamond'
          ? '#22d3ee'
          : kind === 'ruby'
          ? '#f43f5e'
          : kind === 'emerald'
          ? '#10b981'
          : null;

      if (veinColor) {
        const isGem = kind === 'gold' || kind === 'diamond' || kind === 'ruby' || kind === 'emerald';
        if (isGem) {
          const glow = 0.28 + 0.18 * Math.sin(time * 3.8 + seed);
          const gg = ctx.createRadialGradient(0, -6, 2, 0, -6, 38);
          gg.addColorStop(0, `${veinColor}${Math.round(glow * 255).toString(16).padStart(2, '0')}`);
          gg.addColorStop(1, `${veinColor}00`);
          ctx.fillStyle = gg;
          ctx.beginPath();
          ctx.arc(0, -6, 38, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = veinColor;
        const facets = [
          [-9, -11, 5.5, 4],
          [6, -12, 6, 4.5],
          [0, -2, 6.5, 4.5],
          [12, 0, 4.5, 3.5],
        ];
        for (const [fx, fy, frx, fry] of facets) {
          if (isGem) {
            ctx.beginPath();
            ctx.moveTo(fx, fy - fry * 1.4);
            ctx.lineTo(fx + frx, fy);
            ctx.lineTo(fx, fy + fry);
            ctx.lineTo(fx - frx, fy);
            ctx.closePath();
            ctx.fill();
          } else {
            ctx.beginPath();
            ctx.ellipse(fx, fy, frx, fry, 0.3, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        if (isGem) {
          ctx.fillStyle = '#ffffff';
          ctx.globalAlpha = 0.6 + 0.4 * Math.sin(time * 5 + seed);
          ctx.beginPath();
          ctx.arc(-9, -12, 2, 0, Math.PI * 2);
          ctx.arc(6, -14, 1.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
        }
      }

      if (dmgRatio > 0.2) {
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.8)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-4, -18);
        ctx.lineTo(0, -8);
        ctx.lineTo(8, -2);
        if (dmgRatio > 0.55) {
          ctx.moveTo(0, -8);
          ctx.lineTo(-12, 2);
          ctx.moveTo(8, -2);
          ctx.lineTo(14, 6);
        }
        ctx.stroke();
      }
      ctx.restore();
      break;
    }
  }

  if (hitFlash > 0.15) {
    ctx.globalAlpha = hitFlash * 0.48;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, -10, node.radius * 0.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  if (hp < maxHp && hp > 0) {
    const bw = 44;
    const bh = 6;
    const bx = -bw / 2;
    const by = -node.radius - 20;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
    roundRectPath(ctx, bx - 1, by - 1, bw + 2, bh + 2, 4);
    ctx.fill();
    const frac = Math.max(0, hp / maxHp);
    ctx.fillStyle = frac > 0.5 ? '#22c55e' : frac > 0.25 ? '#f59e0b' : '#ef4444';
    roundRectPath(ctx, bx, by, bw * frac, bh, 3);
    ctx.fill();
  }

  ctx.restore();
}

export function drawBoat(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  time: number,
  hullColor = '#5c3317',
  sailColor = '#fff7ed'
) {
  ctx.save();
  const bob = Math.sin(time * 3.1 + x * 0.02) * 2.5;
  ctx.translate(x, y + bob);
  ctx.rotate(angle);

  ctx.fillStyle = 'rgba(4, 34, 49, 0.42)';
  ctx.beginPath();
  ctx.ellipse(2, 6, 36, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = hullColor;
  ctx.beginPath();
  ctx.moveTo(38, 0);
  ctx.quadraticCurveTo(22, -20, -28, -16);
  ctx.lineTo(-34, 0);
  ctx.lineTo(-28, 16);
  ctx.quadraticCurveTo(22, 20, 38, 0);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#9c6644';
  ctx.beginPath();
  ctx.moveTo(28, 0);
  ctx.quadraticCurveTo(16, -14, -22, -11);
  ctx.lineTo(-26, 0);
  ctx.lineTo(-22, 11);
  ctx.quadraticCurveTo(16, 14, 28, 0);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(31, 0, 3.8, 0, Math.PI * 2);
  ctx.fill();

  const billow = 7 + Math.sin(time * 3.8) * 2;
  ctx.fillStyle = sailColor;
  ctx.beginPath();
  ctx.moveTo(8, -18);
  ctx.quadraticCurveTo(8 + billow * 1.4, -2, 8, 14);
  ctx.quadraticCurveTo(8 + billow * 0.6, -2, 8, -18);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.restore();
}

export function drawCharacter(ctx: CanvasRenderingContext2D, p: CharacterRenderParams) {
  const {
    x,
    y,
    vx,
    dir,
    walkPhase,
    walking,
    miningProgress,
    color,
    name,
    pickaxeTier,
    axeTier = -1,
    swordTier = -1,
    activeTool = 'pickaxe',
    hurtFlash = 0,
    hatCrown,
    skinId,
    isLocal,
    time,
    chatBubble,
    chatAge,
  } = p;

  const skin = getSkinDef(skinId);
  const torsoCol = skin.useCustomColor ? color : skin.torsoColor;

  ctx.save();
  ctx.translate(x, y);

  const stride = walking ? Math.sin(walkPhase) : 0;
  const bounce = walking ? Math.abs(Math.sin(walkPhase)) * 5.2 : Math.sin(time * 2.8) * 1.2;
  const scaleX = walking ? 1 + Math.abs(stride) * 0.045 : 1;
  const scaleY = walking ? 1 - Math.abs(stride) * 0.04 : 1;

  if (skin.auraColor) {
    ctx.save();
    const auraR = 24 + Math.sin(time * 3.5) * 3;
    const grad = ctx.createRadialGradient(0, -16, 4, 0, -16, auraR);
    grad.addColorStop(0, skin.auraColor);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, -16, auraR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.fillStyle = 'rgba(15, 23, 42, 0.3)';
  const shScale = 1 - bounce * 0.03;
  ctx.beginPath();
  ctx.ellipse(0, 7, 15 * shScale, 7.5 * shScale, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(0, -bounce);
  ctx.scale(scaleX, scaleY);

  // Flowing scarf / cape
  const scarfSwing = walking ? Math.sin(walkPhase * 1.5) * 6 : Math.sin(time * 3.5) * 2.5;
  const backX = dir === 'right' ? -1 : dir === 'left' ? 1 : -Math.sign(vx) * 0.6;
  ctx.fillStyle = skin.scarfColor;
  ctx.beginPath();
  ctx.moveTo(backX * 4, -18);
  ctx.quadraticCurveTo(backX * (18 + (walking ? 6 : 2)), -15 + scarfSwing, backX * (22 + (walking ? 8 : 3)), -9 + scarfSwing * 1.2);
  ctx.lineTo(backX * 14, -6 + scarfSwing * 0.6);
  ctx.closePath();
  ctx.fill();

  // Legs & boots
  const leftLegY = -2 + stride * 6;
  const rightLegY = -2 - stride * 6;
  ctx.fillStyle = skin.pantsColor;
  roundRectPath(ctx, -9, leftLegY - 5, 7, 11, 3.5);
  ctx.fill();
  roundRectPath(ctx, 2, rightLegY - 5, 7, 11, 3.5);
  ctx.fill();
  ctx.fillStyle = skin.bootColor;
  ctx.beginPath();
  ctx.ellipse(-5.5, leftLegY + 6, 4.8, 3.2, 0, 0, Math.PI * 2);
  ctx.ellipse(5.5, rightLegY + 6, 4.8, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Backpack
  if (dir !== 'down') {
    ctx.fillStyle = '#92400e';
    const bpx = dir === 'left' ? 7 : dir === 'right' ? -15 : -10;
    roundRectPath(ctx, bpx, -22, dir === 'up' ? 20 : 9, 15, 4);
    ctx.fill();
    ctx.fillStyle = '#d97706';
    ctx.fillRect(bpx + 2, -19, dir === 'up' ? 16 : 5, 3);
  }

  // Torso
  ctx.fillStyle = torsoCol;
  roundRectPath(ctx, -12, -23, 24, 21, 9);
  ctx.fill();
  ctx.fillStyle = skin.beltColor;
  ctx.fillRect(-11, -9, 22, 4);
  ctx.fillStyle = skin.buckleColor;
  ctx.fillRect(-3, -10, 6, 6);

  // Arms
  const armSwing = walking ? -stride * 6 : 0;
  ctx.fillStyle = torsoCol;
  roundRectPath(ctx, -17, -21 + armSwing * 0.6, 6.5, 14, 3.5);
  ctx.fill();
  roundRectPath(ctx, 10.5, -21 - armSwing * 0.6, 6.5, 14, 3.5);
  ctx.fill();

  // Head
  ctx.fillStyle = '#fed7aa';
  ctx.beginPath();
  ctx.arc(0, -32, 12.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = skin.hairColor;
  if (dir === 'up') {
    ctx.beginPath();
    ctx.arc(0, -34, 12.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(0, -35, 12.8, Math.PI * 0.96, Math.PI * 0.04, false);
    ctx.fill();
    const eyeOffX = dir === 'left' ? -4 : dir === 'right' ? 4 : 0;
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(eyeOffX - 4, -31, 1.9, 0, Math.PI * 2);
    ctx.arc(eyeOffX + 4, -31, 1.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(244, 63, 94, 0.32)';
    ctx.beginPath();
    ctx.arc(eyeOffX - 7, -28, 2.5, 0, Math.PI * 2);
    ctx.arc(eyeOffX + 7, -28, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Skin-specific headwear
  if (skin.hatKind === 'bandana') {
    ctx.fillStyle = skin.hatColor;
    ctx.beginPath();
    ctx.arc(0, -36, 13.2, Math.PI * 0.95, Math.PI * 0.05, false);
    ctx.fill();
    ctx.fillRect(-13, -38, 26, 4.5);
    ctx.fillStyle = skin.hatAccent;
    ctx.beginPath();
    ctx.arc(0, -38.5, 2.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (skin.hatKind === 'helmet') {
    ctx.fillStyle = skin.hatColor;
    ctx.beginPath();
    ctx.arc(0, -36, 13.5, Math.PI * 0.9, Math.PI * 0.1, false);
    ctx.fill();
    ctx.fillStyle = skin.hatAccent;
    ctx.fillRect(-3, -49, 6, 9);
  } else if (skin.hatKind === 'ninja_band') {
    ctx.fillStyle = skin.hatColor;
    ctx.fillRect(-13, -37.5, 26, 4.5);
    ctx.fillStyle = skin.hatAccent;
    ctx.fillRect(-5, -37, 10, 3.2);
  } else if (skin.hatKind === 'beret') {
    ctx.fillStyle = skin.hatColor;
    ctx.beginPath();
    ctx.ellipse(0, -43, 14, 6, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = skin.hatAccent;
    ctx.beginPath();
    ctx.arc(0, -47.5, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (skin.hatKind === 'winter_hat') {
    ctx.fillStyle = skin.hatColor;
    ctx.beginPath();
    ctx.arc(0, -37, 13.2, Math.PI * 0.95, Math.PI * 0.05, false);
    ctx.fill();
    ctx.fillStyle = skin.hatAccent;
    ctx.fillRect(-13, -38.5, 26, 4.5);
    ctx.beginPath();
    ctx.arc(0, -49.5, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (skin.hatKind === 'fire_horns') {
    ctx.fillStyle = skin.hatColor;
    ctx.beginPath();
    ctx.moveTo(-10, -40);
    ctx.lineTo(-14, -52);
    ctx.lineTo(-4, -44);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(10, -40);
    ctx.lineTo(14, -52);
    ctx.lineTo(4, -44);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = skin.hatAccent;
    ctx.beginPath();
    ctx.arc(-11, -47, 1.5, 0, Math.PI * 2);
    ctx.arc(11, -47, 1.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (skin.hatKind === 'emerald_hood') {
    ctx.fillStyle = skin.hatColor;
    ctx.beginPath();
    ctx.arc(0, -36, 13.8, Math.PI * 0.88, Math.PI * 0.12, false);
    ctx.fill();
    ctx.fillStyle = skin.hatAccent;
    ctx.beginPath();
    ctx.moveTo(0, -47);
    ctx.lineTo(4, -42);
    ctx.lineTo(0, -37);
    ctx.lineTo(-4, -42);
    ctx.closePath();
    ctx.fill();
  }

  if (hatCrown) {
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(-9, -43);
    ctx.lineTo(-10, -52);
    ctx.lineTo(-4, -47);
    ctx.lineTo(0, -54);
    ctx.lineTo(4, -47);
    ctx.lineTo(10, -52);
    ctx.lineTo(9, -43);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e11d48';
    ctx.beginPath();
    ctx.arc(0, -47, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Render equipped tool (axe when chopping, sword when fighting, pickaxe when mining)
  const drawToolKind: ToolKind | null =
    activeTool === 'sword' && swordTier >= 0
      ? 'sword'
      : activeTool === 'axe' && axeTier >= 0
      ? 'axe'
      : pickaxeTier >= 0
      ? 'pickaxe'
      : axeTier >= 0
      ? 'axe'
      : swordTier >= 0
      ? 'sword'
      : null;

  if (drawToolKind) {
    const tier =
      drawToolKind === 'sword'
        ? SWORD_TIERS[swordTier] || SWORD_TIERS[0]
        : drawToolKind === 'axe'
        ? AXE_TIERS[axeTier] || AXE_TIERS[0]
        : PICKAXE_TIERS[pickaxeTier] || PICKAXE_TIERS[0];
    const facingRight = dir !== 'left';
    const side = facingRight ? 1 : -1;
    let angle = facingRight ? 0.45 : -0.45;
    if (miningProgress > 0) {
      const swingCurve =
        miningProgress < 0.35
          ? -(miningProgress / 0.35) * 1.15
          : -1.15 + ((miningProgress - 0.35) / 0.65) * 2.55;
      angle = side * (0.45 + swingCurve);
    } else if (walking) {
      angle = side * (0.45 + stride * 0.2);
    }
    ctx.save();
    ctx.translate(side * 12, -16);
    ctx.rotate(angle);

    if (drawToolKind === 'sword') {
      // Handle + crossguard + gleaming blade
      ctx.fillStyle = '#583101';
      ctx.fillRect(-2, -6, 4, 10);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(-7, -8, 14, 3);
      ctx.fillStyle = tier.color;
      ctx.beginPath();
      ctx.moveTo(-3, -8);
      ctx.lineTo(3, -8);
      ctx.lineTo(2.5, -28);
      ctx.lineTo(0, -34);
      ctx.lineTo(-2.5, -28);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = tier.headColor;
      ctx.fillRect(-1, -29, 2, 20);
    } else if (drawToolKind === 'axe') {
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-2, -20, 4, 24);
      ctx.fillStyle = tier.color;
      ctx.beginPath();
      ctx.moveTo(1, -21);
      ctx.quadraticCurveTo(13, -20, 12, -10);
      ctx.quadraticCurveTo(6, -9, 1, -12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = tier.headColor;
      ctx.fillRect(8, -19, 3, 8);
    } else {
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-2, -20, 4, 24);
      ctx.fillStyle = tier.color;
      ctx.beginPath();
      ctx.moveTo(-11, -18);
      ctx.quadraticCurveTo(0, -24, 11, -18);
      ctx.lineTo(9, -13);
      ctx.quadraticCurveTo(0, -17, -9, -13);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = tier.headColor;
      ctx.beginPath();
      ctx.arc(0, -18, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    if (miningProgress > 0.35 && miningProgress < 0.85) {
      ctx.strokeStyle = drawToolKind === 'sword' ? 'rgba(254, 240, 138, 0.72)' : 'rgba(255, 255, 255, 0.55)';
      ctx.lineWidth = drawToolKind === 'sword' ? 5 : 4;
      ctx.beginPath();
      ctx.arc(0, 0, drawToolKind === 'sword' ? 28 : 22, -Math.PI * 0.85, -Math.PI * 0.2);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (hurtFlash > 0.05) {
    ctx.fillStyle = `rgba(244, 63, 94, ${Math.min(0.55, hurtFlash * 0.55)})`;
    ctx.beginPath();
    ctx.arc(0, -18, 22, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // Nameplate
  ctx.font = '600 12px "DM Sans", sans-serif';
  ctx.textAlign = 'center';
  const nameY = -54 - (hatCrown ? 8 : 0);
  const tw = ctx.measureText(name).width;
  ctx.fillStyle = isLocal ? 'rgba(15, 23, 42, 0.65)' : 'rgba(15, 23, 42, 0.78)';
  roundRectPath(ctx, -tw / 2 - 7, nameY - 11, tw + 14, 16, 8);
  ctx.fill();
  ctx.fillStyle = isLocal ? '#fef3c7' : '#e0f2fe';
  ctx.fillText(name, 0, nameY + 1);

  if (chatBubble && (chatAge ?? 0) < 6000) {
    const fade = (chatAge ?? 0) > 4800 ? 1 - ((chatAge ?? 0) - 4800) / 1200 : 1;
    ctx.globalAlpha = Math.max(0, fade);
    ctx.font = '500 12.5px "DM Sans", sans-serif';
    const bw = Math.min(200, ctx.measureText(chatBubble).width + 20);
    const by = nameY - 34;
    ctx.fillStyle = 'rgba(255, 251, 235, 0.96)';
    roundRectPath(ctx, -bw / 2, by, bw, 24, 12);
    ctx.fill();
    ctx.fillStyle = '#1e293b';
    ctx.fillText(chatBubble.slice(0, 32), 0, by + 16);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

export function drawQuestBeaconArrow(
  ctx: CanvasRenderingContext2D,
  playerX: number,
  playerY: number,
  targetX: number,
  targetY: number,
  time: number,
  color = '#fbbf24'
) {
  const dx = targetX - playerX;
  const dy = targetY - playerY;
  if (Math.hypot(dx, dy) < 130) return;
  const angle = Math.atan2(dy, dx);
  const orbit = 52 + Math.sin(time * 4.5) * 4;
  ctx.save();
  ctx.translate(playerX + Math.cos(angle) * orbit, playerY - 12 + Math.sin(angle) * orbit * 0.72);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.75)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(11, 0);
  ctx.lineTo(-7, -7);
  ctx.lineTo(-3, 0);
  ctx.lineTo(-7, 7);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawCaveAtmosphereOverlay(
  ctx: CanvasRenderingContext2D,
  vw: number,
  vh: number,
  playerScreenX: number,
  playerScreenY: number,
  lanternLevel: number,
  isCave: boolean
) {
  if (!isCave) return;
  const radius = 300 + lanternLevel * 95;
  const grad = ctx.createRadialGradient(
    playerScreenX,
    playerScreenY - 18,
    radius * 0.25,
    playerScreenX,
    playerScreenY - 18,
    radius
  );
  grad.addColorStop(0, 'rgba(10, 14, 24, 0)');
  grad.addColorStop(0.65, 'rgba(10, 14, 24, 0.2)');
  grad.addColorStop(1, 'rgba(6, 10, 20, 0.58)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, vw, vh);
}

export function drawParticles(ctx: CanvasRenderingContext2D, particles: Particle[]) {
  for (const p of particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.alpha);
    ctx.fillStyle = p.color;
    if (p.kind === 'ripple') {
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.size * 1.4, p.size * 0.85, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (p.kind === 'shard') {
      ctx.translate(p.x, p.y);
      ctx.rotate(p.life * 7);
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.8);
    } else {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

export function drawFloatingTexts(ctx: CanvasRenderingContext2D, texts: FloatingText[]) {
  ctx.save();
  ctx.textAlign = 'center';
  for (const ft of texts) {
    const a = Math.min(1, (ft.life / ft.maxLife) * 2.2);
    ctx.globalAlpha = Math.max(0, a);
    ctx.font = `700 ${Math.round(15 * ft.scale)}px "Bricolage Grotesque", sans-serif`;
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.82)';
    ctx.strokeText(ft.text, ft.x, ft.y);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
  }
  ctx.restore();
}

export function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function drawMob(ctx: CanvasRenderingContext2D, mob: MobEntity, time: number) {
  if (mob.respawnAt > 0) return;
  const moving = Math.hypot(mob.vx, mob.vy) > 6;
  const facing = mob.vx < -2 ? -1 : 1;
  const hop =
    mob.kind === 'slime'
      ? Math.abs(Math.sin(time * 5 + mob.seed)) * 8
      : mob.kind === 'bat'
      ? 16 + Math.sin(time * 7 + mob.seed) * 6
      : moving
      ? Math.abs(Math.sin(time * 9 + mob.seed)) * 3.5
      : Math.sin(time * 2.5 + mob.seed) * 1;

  ctx.save();
  ctx.translate(mob.x, mob.y);

  // Soft ground shadow
  ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 8, mob.radius * 0.9, mob.radius * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(0, -hop);
  ctx.scale(facing, 1);

  if (mob.kind === 'cow') {
    // Legs
    ctx.fillStyle = '#3f2e21';
    ctx.fillRect(-11, 0, 4, 8);
    ctx.fillRect(6, 0, 4, 8);
    // White body + brown patches
    ctx.fillStyle = '#f8fafc';
    roundRectPath(ctx, -16, -15, 32, 18, 7);
    ctx.fill();
    ctx.fillStyle = '#573b26';
    ctx.beginPath();
    ctx.ellipse(-6, -8, 6, 4.5, 0.3, 0, Math.PI * 2);
    ctx.ellipse(5, -4, 5, 4, -0.2, 0, Math.PI * 2);
    ctx.fill();
    // Head + pink snout + horns
    ctx.fillStyle = '#f1f5f9';
    roundRectPath(ctx, 9, -19, 14, 13, 5);
    ctx.fill();
    ctx.fillStyle = '#fbcfe8';
    roundRectPath(ctx, 13, -11, 10, 6, 3);
    ctx.fill();
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(10, -22, 3, 4);
    ctx.fillRect(19, -22, 3, 4);
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(14, -15, 1.5, 0, Math.PI * 2);
    ctx.arc(19, -15, 1.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (mob.kind === 'sheep') {
    ctx.fillStyle = '#334155';
    ctx.fillRect(-9, 0, 3.5, 7);
    ctx.fillRect(5, 0, 3.5, 7);
    // Fluffy wool cloud
    ctx.fillStyle = '#f1f5f9';
    ctx.beginPath();
    ctx.arc(-6, -7, 9, 0, Math.PI * 2);
    ctx.arc(4, -8, 9.5, 0, Math.PI * 2);
    ctx.arc(0, -12, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.ellipse(12, -9, 6.5, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(14, -10, 1.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (mob.kind === 'chicken') {
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(-3, 0, 2, 5);
    ctx.fillRect(2, 0, 2, 5);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(0, -6, 8, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(4, -13, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(7, -8);
    ctx.lineTo(13, -6);
    ctx.lineTo(7, -4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(5, -8, 1.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (mob.kind === 'slime') {
    // Dangerous translucent glowing cave slime!
    const squash = 1 + Math.sin(time * 5 + mob.seed) * 0.08;
    ctx.scale(squash, 1 / squash);
    ctx.fillStyle = 'rgba(16, 185, 129, 0.85)';
    ctx.beginPath();
    ctx.arc(0, -4, 16, Math.PI, 0, false);
    ctx.lineTo(16, 4);
    ctx.quadraticCurveTo(0, 8, -16, 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(167, 243, 208, 0.55)';
    ctx.beginPath();
    ctx.ellipse(-5, -10, 5, 3, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#052e16';
    ctx.beginPath();
    ctx.arc(-5, -4, 2.5, 0, Math.PI * 2);
    ctx.arc(6, -4, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(-5, -4, 1.1, 0, Math.PI * 2);
    ctx.arc(6, -4, 1.1, 0, Math.PI * 2);
    ctx.fill();
  } else if (mob.kind === 'bat') {
    const flap = Math.sin(time * 16 + mob.seed) * 10;
    ctx.fillStyle = '#3b0764';
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.quadraticCurveTo(-16, -16 + flap, -24, -2 + flap * 0.6);
    ctx.lineTo(-10, 4);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.quadraticCurveTo(16, -16 + flap, 24, -2 + flap * 0.6);
    ctx.lineTo(10, 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1e1b4b';
    ctx.beginPath();
    ctx.arc(0, -2, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(-3, -3, 1.6, 0, Math.PI * 2);
    ctx.arc(3, -3, 1.6, 0, Math.PI * 2);
    ctx.fill();
  } else if (mob.kind === 'skeleton') {
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(-5, -4, 3, 11);
    ctx.fillRect(2, -4, 3, 11);
    ctx.fillRect(-7, -19, 14, 15);
    ctx.fillStyle = '#475569';
    ctx.fillRect(-5, -16, 10, 2);
    ctx.fillRect(-5, -12, 10, 2);
    // Skull
    ctx.fillStyle = '#f1f5f9';
    ctx.beginPath();
    ctx.arc(0, -26, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-3, -27, 2.2, 0, Math.PI * 2);
    ctx.arc(3.5, -27, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(-3, -27, 1, 0, Math.PI * 2);
    ctx.arc(3.5, -27, 1, 0, Math.PI * 2);
    ctx.fill();
    // Rusty sword
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(8, -24, 3, 18);
  } else if (mob.kind === 'golem') {
    // Heavy towering cave rock golem!
    ctx.fillStyle = '#334155';
    roundRectPath(ctx, -18, -32, 36, 32, 9);
    ctx.fill();
    ctx.fillStyle = '#475569';
    roundRectPath(ctx, -26, -24, 10, 20, 4);
    ctx.fill();
    roundRectPath(ctx, 16, -24, 10, 20, 4);
    ctx.fill();
    // Glowing amber runes / eyes
    ctx.fillStyle = '#f97316';
    ctx.fillRect(-8, -25, 5, 4);
    ctx.fillRect(3, -25, 5, 4);
    ctx.fillRect(-5, -14, 10, 4);
  } else if (mob.kind === 'boss') {
    // Giant final boss: Amethist Koningswachter!
    const pulse = 0.5 + 0.5 * Math.sin(time * 3.4);
    const aura = ctx.createRadialGradient(0, -34, 12, 0, -34, 88);
    aura.addColorStop(0, `rgba(192, 132, 252, ${(0.34 + pulse * 0.22).toFixed(2)})`);
    aura.addColorStop(1, 'rgba(88, 28, 135, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -34, 88, 0, Math.PI * 2);
    ctx.fill();

    // Orbiting amethyst shards
    for (let i = 0; i < 3; i++) {
      const a = time * 1.8 + (i * Math.PI * 2) / 3;
      const sx = Math.cos(a) * 56;
      const sy = -36 + Math.sin(a) * 20;
      ctx.fillStyle = '#d8b4fe';
      ctx.beginPath();
      ctx.moveTo(sx, sy - 8);
      ctx.lineTo(sx + 5, sy);
      ctx.lineTo(sx, sy + 8);
      ctx.lineTo(sx - 5, sy);
      ctx.closePath();
      ctx.fill();
    }

    // Massive obsidian legs
    ctx.fillStyle = '#181026';
    roundRectPath(ctx, -24, -14, 16, 22, 6);
    ctx.fill();
    roundRectPath(ctx, 8, -14, 16, 22, 6);
    ctx.fill();

    // Towering body with glowing purple chest crystal
    ctx.fillStyle = '#231636';
    roundRectPath(ctx, -34, -68, 68, 58, 16);
    ctx.fill();
    ctx.strokeStyle = '#7e22ce';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Giant armored arms
    ctx.fillStyle = '#31204b';
    roundRectPath(ctx, -50, -56, 18, 42, 8);
    ctx.fill();
    roundRectPath(ctx, 32, -56, 18, 42, 8);
    ctx.fill();
    // Glowing crystal gauntlets
    ctx.fillStyle = '#c084fc';
    ctx.beginPath();
    ctx.arc(-41, -18, 8, 0, Math.PI * 2);
    ctx.arc(41, -18, 8, 0, Math.PI * 2);
    ctx.fill();

    // Chest amethyst core
    ctx.fillStyle = '#a855f7';
    ctx.beginPath();
    ctx.moveTo(0, -48);
    ctx.lineTo(12, -32);
    ctx.lineTo(0, -16);
    ctx.lineTo(-12, -32);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f5d0fe';
    ctx.beginPath();
    ctx.moveTo(0, -44);
    ctx.lineTo(5, -33);
    ctx.lineTo(0, -26);
    ctx.lineTo(-5, -33);
    ctx.closePath();
    ctx.fill();

    // Crowned head + curved obsidian horns
    ctx.fillStyle = '#1f1233';
    roundRectPath(ctx, -20, -90, 40, 28, 10);
    ctx.fill();
    ctx.fillStyle = '#581c87';
    ctx.beginPath();
    ctx.moveTo(-18, -82);
    ctx.lineTo(-34, -104);
    ctx.lineTo(-10, -90);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(18, -82);
    ctx.lineTo(34, -104);
    ctx.lineTo(10, -90);
    ctx.closePath();
    ctx.fill();

    // Royal golden crown
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(-14, -88);
    ctx.lineTo(-15, -104);
    ctx.lineTo(-6, -96);
    ctx.lineTo(0, -110);
    ctx.lineTo(6, -96);
    ctx.lineTo(15, -104);
    ctx.lineTo(14, -88);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c084fc';
    ctx.beginPath();
    ctx.arc(0, -94, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // Fierce glowing magenta eyes
    ctx.fillStyle = '#f0abfc';
    ctx.fillRect(-12, -79, 9, 5);
    ctx.fillRect(3, -79, 9, 5);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-9, -78, 3, 3);
    ctx.fillRect(6, -78, 3, 3);
  }

  if (mob.hitFlash > 0.05) {
    ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.75, mob.hitFlash * 0.75)})`;
    ctx.beginPath();
    ctx.arc(0, mob.kind === 'boss' ? -44 : -10, mob.radius + 3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // Heart badge above tamed animals!
  if (mob.tamed) {
    const hy = -mob.radius - 22 + Math.sin(time * 4 + mob.seed) * 2.5;
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.moveTo(0, hy + 6);
    ctx.bezierCurveTo(-9, hy - 1, -8, hy - 9, 0, hy - 3);
    ctx.bezierCurveTo(8, hy - 9, 9, hy - 1, 0, hy + 6);
    ctx.fill();
  }

  // Boss nameplate above head (full HP bar is also shown at top of screen)
  if (mob.kind === 'boss') {
    ctx.font = '800 13px "Bricolage Grotesque", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#e9d5ff';
    ctx.fillText('EINDBAAS', 0, -124);
  }

  // HP bar above damaged mobs (or always faintly for hostile cave mobs)
  if (mob.kind !== 'boss' && (mob.hp < mob.maxHp || mob.hostile)) {
    const bw = mob.kind === 'golem' ? 44 : 32;
    const by = -mob.radius - (mob.kind === 'bat' ? 28 : mob.kind === 'skeleton' ? 26 : 18);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    roundRectPath(ctx, -bw / 2, by, bw, 5, 2.5);
    ctx.fill();
    const frac = Math.max(0, Math.min(1, mob.hp / mob.maxHp));
    ctx.fillStyle = mob.hostile ? '#ef4444' : '#4ade80';
    roundRectPath(ctx, -bw / 2 + 1, by + 1, (bw - 2) * frac, 3, 1.5);
    ctx.fill();
  }

  ctx.restore();
}
