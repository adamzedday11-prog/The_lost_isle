import type { MobEntity, RemotePlayer, ZoneId } from '../game/types.ts';
import {
  CAVE_HEIGHT,
  CAVE_WIDTH,
  DIMENSION_HEIGHT,
  DIMENSION_WIDTH,
  ISLAND_CENTER_X,
  ISLAND_CENTER_Y,
  getIslandConfig,
  getIslandLandmarks,
  parseZone,
} from '../game/worldData.ts';

interface MinimapProps {
  zone: ZoneId;
  playerX: number;
  playerY: number;
  mobs: MobEntity[];
  remotePlayers: RemotePlayer[];
  dugPortal100?: boolean;
  hasOpenedChest?: boolean;
  onClick?: () => void;
}

export function Minimap({
  zone,
  playerX,
  playerY,
  mobs,
  remotePlayers,
  dugPortal100,
  hasOpenedChest,
  onClick,
}: MinimapProps) {
  const pz = parseZone(zone);
  const isl = getIslandConfig(pz.index);
  const lm = getIslandLandmarks(isl);

  const S = 100;
  const R = 48;
  const CX = S / 2;
  const CY = S / 2;

  let toMapX: (x: number) => number;
  let toMapY: (y: number) => number;

  if (pz.kind === 'dimension') {
    toMapX = (x) => (x / DIMENSION_WIDTH) * S;
    toMapY = (y) => (y / DIMENSION_HEIGHT) * S;
  } else if (pz.kind === 'cave') {
    toMapX = (x) => (x / CAVE_WIDTH) * S;
    toMapY = (y) => (y / CAVE_HEIGHT) * S;
  } else {
    const span = Math.max(isl.rx, isl.ry) * 2.45;
    toMapX = (x) => CX + ((x - ISLAND_CENTER_X) / span) * S;
    toMapY = (y) => CY + ((y - ISLAND_CENTER_Y) / span) * S;
  }

  // Clamp any point inside the circular radar bounds
  const clampPoint = (x: number, y: number, pad = 5) => {
    const px = toMapX(x);
    const py = toMapY(y);
    const dx = px - CX;
    const dy = py - CY;
    const dist = Math.hypot(dx, dy);
    const maxDist = R - pad;
    if (dist > maxDist && dist > 0) {
      return { x: CX + (dx / dist) * maxDist, y: CY + (dy / dist) * maxDist };
    }
    return { x: px, y: py };
  };

  const visibleMobs = mobs.filter((m) => m.zone === zone && m.respawnAt <= 0);
  const zonePlayers = remotePlayers.filter((rp) => rp.zone === zone);

  const dockPt = clampPoint(lm.dockX, lm.dockY, 7);
  const shopPt = clampPoint(lm.shopX, lm.shopY, 7);
  const skinsPt = clampPoint(lm.skinsShopX, lm.skinsShopY, 7);
  const tradePt = clampPoint(lm.tradeShopX, lm.tradeShopY, 7);
  const cavePt = clampPoint(lm.caveX, lm.caveY, 7);
  const chestPt = clampPoint(lm.chestX, lm.chestY, 7);
  const portalPt = clampPoint(lm.portalX, lm.portalY, 7);
  const caveExitPt = clampPoint(lm.caveExitX, lm.caveExitY, 8);
  const dimExitPt = clampPoint(lm.dimExitX, lm.dimExitY, 8);
  const mePt = clampPoint(playerX, playerY, 6);

  const badgeLabel = pz.kind === 'dimension' ? 'D' : pz.kind === 'cave' ? `G${pz.index}` : `E${pz.index}`;

  return (
    <button
      type="button"
      onClick={onClick}
      className="relative w-[56px] h-[56px] sm:w-[70px] sm:h-[70px] rounded-full bg-slate-950/80 border-2 border-amber-200/50 shadow-xl pointer-events-auto cursor-pointer hover:scale-105 active:scale-95 transition-transform select-none shrink-0"
      aria-label="Grote kaart openen"
      title="Tik voor grotere kaart"
    >
      <svg viewBox={`0 0 ${S} ${S}`} className="w-full h-full block rounded-full overflow-hidden">
        <defs>
          <clipPath id="minimap-circle-clip">
            <circle cx={CX} cy={CY} r={R} />
          </clipPath>
        </defs>

        <g clipPath="url(#minimap-circle-clip)">
          {/* Circular Background */}
          <circle
            cx={CX}
            cy={CY}
            r={R}
            fill={pz.kind === 'dimension' ? '#160736' : pz.kind === 'cave' ? '#121826' : isl.oceanBot}
          />

          {/* Land / Cavern shape */}
          {pz.kind === 'island' && (
            <>
              <ellipse
                cx={CX}
                cy={CY}
                rx={(isl.rx / (Math.max(isl.rx, isl.ry) * 2.45)) * S}
                ry={(isl.ry / (Math.max(isl.rx, isl.ry) * 2.45)) * S}
                fill={isl.sandOuter}
              />
              <ellipse
                cx={CX}
                cy={CY}
                rx={(isl.rx / (Math.max(isl.rx, isl.ry) * 2.45)) * S * 0.84}
                ry={(isl.ry / (Math.max(isl.rx, isl.ry) * 2.45)) * S * 0.84}
                fill={isl.grassInner}
              />
              {/* Dock */}
              <rect x={dockPt.x - 4.5} y={dockPt.y - 2.5} width={9} height={5} rx={1.5} fill="#b45309" />
              {/* 3 Shops */}
              <circle cx={shopPt.x} cy={shopPt.y} r={3.2} fill="#ef4444" />
              <circle cx={skinsPt.x} cy={skinsPt.y} r={3.2} fill="#a855f7" />
              <circle cx={tradePt.x} cy={tradePt.y} r={3.2} fill="#10b981" />
              {/* Cave entrance */}
              <circle cx={cavePt.x} cy={cavePt.y} r={3.8} fill="#0f172a" stroke="#fbbf24" strokeWidth={1.3} />
              {/* Chest */}
              {isl.hasChest && !hasOpenedChest && (
                <rect x={chestPt.x - 3} y={chestPt.y - 3} width={6} height={6} rx={1} fill="#fde047" />
              )}
              {/* Island 100 Portal */}
              {isl.index === 100 && (
                <circle
                  cx={portalPt.x}
                  cy={portalPt.y}
                  r={4.2}
                  fill={dugPortal100 ? '#38bdf8' : '#e879f9'}
                  stroke="#ffffff"
                  strokeWidth={1}
                />
              )}
            </>
          )}

          {pz.kind === 'cave' && (
            <>
              <ellipse cx={CX} cy={CY} rx={41} ry={34} fill={isl.caveFloor} stroke={isl.caveAccent} strokeWidth={1.4} />
              <rect x={caveExitPt.x - 4} y={caveExitPt.y - 2.5} width={8} height={5} rx={1.5} fill="#fef08a" />
            </>
          )}

          {pz.kind === 'dimension' && (
            <>
              <ellipse cx={CX} cy={CY} rx={40} ry={35} fill="#4c1d95" stroke="#e879f9" strokeWidth={1.4} />
              <circle cx={dimExitPt.x} cy={dimExitPt.y} r={4.2} fill="#38bdf8" stroke="#fff" strokeWidth={1} />
            </>
          )}

          {/* Subtle radar ring */}
          <circle cx={CX} cy={CY} r={R - 1} fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth={1} />

          {/* Mobs */}
          {visibleMobs.map((m) => {
            const mp = clampPoint(m.x, m.y, 6);
            return (
              <circle
                key={m.id}
                cx={mp.x}
                cy={mp.y}
                r={m.kind === 'dragon' || m.kind === 'boss' ? 4.4 : m.hostile ? 2.2 : 1.5}
                fill={m.tamed ? '#38bdf8' : m.kind === 'dragon' ? '#fb923c' : m.hostile ? '#f43f5e' : '#f8fafc'}
              />
            );
          })}

          {/* Remote players */}
          {zonePlayers.map((rp) => {
            const pp = clampPoint(rp.x, rp.y, 6);
            return (
              <circle
                key={rp.id}
                cx={pp.x}
                cy={pp.y}
                r={3}
                fill={rp.isOwner ? '#fde047' : '#38bdf8'}
                stroke="#0f172a"
                strokeWidth={0.9}
              />
            );
          })}

          {/* Local player */}
          <circle cx={mePt.x} cy={mePt.y} r={4} fill="#fef08a" stroke="#0f172a" strokeWidth={1.4} />
        </g>
      </svg>

      {/* Tiny circular rim badge */}
      <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-1.5 py-[1px] rounded-full bg-slate-950/95 border border-amber-200/40 text-[8px] sm:text-[9px] font-extrabold text-amber-100 leading-none tabular-nums shadow">
        {badgeLabel}
      </span>
    </button>
  );
}
