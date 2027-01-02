import { MapPin, X } from 'lucide-react';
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

interface MapModalProps {
  zone: ZoneId;
  playerX: number;
  playerY: number;
  mobs: MobEntity[];
  remotePlayers: RemotePlayer[];
  dugPortal100?: boolean;
  hasOpenedChest?: boolean;
  onClose: () => void;
}

export function MapModal({
  zone,
  playerX,
  playerY,
  mobs,
  remotePlayers,
  dugPortal100,
  hasOpenedChest,
  onClose,
}: MapModalProps) {
  const pz = parseZone(zone);
  const isl = getIslandConfig(pz.index);
  const lm = getIslandLandmarks(isl);

  const S = 260;
  const R = 122;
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
    const span = Math.max(isl.rx, isl.ry) * 2.4;
    toMapX = (x) => CX + ((x - ISLAND_CENTER_X) / span) * S;
    toMapY = (y) => CY + ((y - ISLAND_CENTER_Y) / span) * S;
  }

  const clampPoint = (x: number, y: number, pad = 12) => {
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

  const dockPt = clampPoint(lm.dockX, lm.dockY, 14);
  const shopPt = clampPoint(lm.shopX, lm.shopY, 14);
  const skinsPt = clampPoint(lm.skinsShopX, lm.skinsShopY, 14);
  const tradePt = clampPoint(lm.tradeShopX, lm.tradeShopY, 14);
  const cavePt = clampPoint(lm.caveX, lm.caveY, 14);
  const chestPt = clampPoint(lm.chestX, lm.chestY, 14);
  const portalPt = clampPoint(lm.portalX, lm.portalY, 14);
  const caveExitPt = clampPoint(lm.caveExitX, lm.caveExitY, 16);
  const dimExitPt = clampPoint(lm.dimExitX, lm.dimExitY, 16);
  const mePt = clampPoint(playerX, playerY, 12);

  const title =
    pz.kind === 'dimension'
      ? 'Kristal-Dimensie'
      : pz.kind === 'cave'
      ? `Grot ${pz.index} · ${isl.name}`
      : `Eiland ${pz.index} · ${isl.name}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      {/* Centered medium-large map card (fills the middle, NOT fullscreen!) */}
      <div
        className="w-[min(86vw,380px)] max-h-[82vh] flex flex-col rounded-3xl bg-[#0e1b28]/96 border-2 border-amber-200/35 shadow-2xl text-amber-50 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-white/10">
          <div className="flex items-center gap-2 min-w-0">
            <MapPin className="w-4 h-4 text-amber-300 shrink-0" />
            <h2 className="font-[var(--font-display)] text-sm sm:text-base font-extrabold truncate">
              {title}
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Kaart sluiten"
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 flex flex-col items-center gap-3 overflow-y-auto game-scroll">
          <div className="w-[min(68vw,260px)] h-[min(68vw,260px)] rounded-full border-4 border-amber-200/45 shadow-2xl overflow-hidden bg-slate-950 shrink-0">
            <svg viewBox={`0 0 ${S} ${S}`} className="w-full h-full block">
              <defs>
                <clipPath id="big-map-circle-clip">
                  <circle cx={CX} cy={CY} r={R} />
                </clipPath>
              </defs>
              <g clipPath="url(#big-map-circle-clip)">
                <circle
                  cx={CX}
                  cy={CY}
                  r={R}
                  fill={pz.kind === 'dimension' ? '#160736' : pz.kind === 'cave' ? '#121826' : isl.oceanBot}
                />

                {pz.kind === 'island' && (
                  <>
                    <ellipse
                      cx={CX}
                      cy={CY}
                      rx={(isl.rx / (Math.max(isl.rx, isl.ry) * 2.4)) * S}
                      ry={(isl.ry / (Math.max(isl.rx, isl.ry) * 2.4)) * S}
                      fill={isl.sandOuter}
                    />
                    <ellipse
                      cx={CX}
                      cy={CY}
                      rx={(isl.rx / (Math.max(isl.rx, isl.ry) * 2.4)) * S * 0.84}
                      ry={(isl.ry / (Math.max(isl.rx, isl.ry) * 2.4)) * S * 0.84}
                      fill={isl.grassInner}
                    />
                    {/* Dock */}
                    <rect x={dockPt.x - 10} y={dockPt.y - 5} width={20} height={10} rx={2.5} fill="#b45309" stroke="#fef3c7" strokeWidth={1} />
                    {/* 3 Shops */}
                    <circle cx={shopPt.x} cy={shopPt.y} r={7.5} fill="#ef4444" stroke="#fff" strokeWidth={1.4} />
                    <circle cx={skinsPt.x} cy={skinsPt.y} r={7.5} fill="#a855f7" stroke="#fff" strokeWidth={1.4} />
                    <circle cx={tradePt.x} cy={tradePt.y} r={7.5} fill="#10b981" stroke="#fff" strokeWidth={1.4} />
                    {/* Cave entrance */}
                    <circle cx={cavePt.x} cy={cavePt.y} r={8.5} fill="#0f172a" stroke="#fbbf24" strokeWidth={2.2} />
                    {/* Chest */}
                    {isl.hasChest && !hasOpenedChest && (
                      <rect x={chestPt.x - 6} y={chestPt.y - 6} width={12} height={12} rx={2} fill="#fde047" stroke="#78350f" strokeWidth={1.5} />
                    )}
                    {/* Island 100 Portal */}
                    {isl.index === 100 && (
                      <circle
                        cx={portalPt.x}
                        cy={portalPt.y}
                        r={9}
                        fill={dugPortal100 ? '#38bdf8' : '#e879f9'}
                        stroke="#ffffff"
                        strokeWidth={2}
                      />
                    )}
                  </>
                )}

                {pz.kind === 'cave' && (
                  <>
                    <ellipse cx={CX} cy={CY} rx={104} ry={86} fill={isl.caveFloor} stroke={isl.caveAccent} strokeWidth={2.5} />
                    <rect x={caveExitPt.x - 10} y={caveExitPt.y - 6} width={20} height={12} rx={3} fill="#fef08a" stroke="#713f12" strokeWidth={1.5} />
                  </>
                )}

                {pz.kind === 'dimension' && (
                  <>
                    <ellipse cx={CX} cy={CY} rx={102} ry={88} fill="#4c1d95" stroke="#e879f9" strokeWidth={2.5} />
                    <circle cx={dimExitPt.x} cy={dimExitPt.y} r={9} fill="#38bdf8" stroke="#fff" strokeWidth={2} />
                  </>
                )}

                {/* Compass crosshairs */}
                <line x1={CX} y1={10} x2={CX} y2={S - 10} stroke="rgba(255,255,255,0.08)" strokeDasharray="4 4" />
                <line x1={10} y1={CY} x2={S - 10} y2={CY} stroke="rgba(255,255,255,0.08)" strokeDasharray="4 4" />

                {/* Mobs */}
                {visibleMobs.map((m) => {
                  const mp = clampPoint(m.x, m.y, 12);
                  return (
                    <circle
                      key={m.id}
                      cx={mp.x}
                      cy={mp.y}
                      r={m.kind === 'dragon' || m.kind === 'boss' ? 9 : m.hostile ? 4.5 : 3.2}
                      fill={m.tamed ? '#38bdf8' : m.kind === 'dragon' ? '#fb923c' : m.hostile ? '#f43f5e' : '#f8fafc'}
                      stroke="#0f172a"
                      strokeWidth={1}
                    />
                  );
                })}

                {/* Remote players */}
                {zonePlayers.map((rp) => {
                  const pp = clampPoint(rp.x, rp.y, 12);
                  return (
                    <circle
                      key={rp.id}
                      cx={pp.x}
                      cy={pp.y}
                      r={6}
                      fill={rp.isOwner ? '#fde047' : '#38bdf8'}
                      stroke="#0f172a"
                      strokeWidth={1.6}
                    />
                  );
                })}

                {/* Local player */}
                <circle cx={mePt.x} cy={mePt.y} r={7.5} fill="#fef08a" stroke="#0f172a" strokeWidth={2.2} />
              </g>
            </svg>
          </div>

          {/* Compact legend */}
          <div className="w-full grid grid-cols-3 gap-x-2 gap-y-1.5 text-[10.5px] text-slate-200 px-1">
            <LegendDot color="#fef08a" label="Jij" border="#0f172a" />
            <LegendDot color="#ef4444" label="Tools" />
            <LegendDot color="#a855f7" label="Skins" />
            <LegendDot color="#10b981" label="Ruilen" />
            <LegendDot color="#0f172a" label="Grot" border="#fbbf24" />
            <LegendDot color="#f43f5e" label="Monster" />
          </div>
        </div>
      </div>
    </div>
  );
}

function LegendDot({ color, label, border }: { color: string; label: string; border?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 truncate">
      <span
        className="w-2.5 h-2.5 rounded-full shrink-0"
        style={{ backgroundColor: color, border: `1.5px solid ${border || 'rgba(255,255,255,0.45)'}` }}
      />
      <span className="truncate">{label}</span>
    </span>
  );
}
