import { useEffect, useRef } from 'react';
import { FastForward } from 'lucide-react';
import { sound } from '../game/sound.ts';
import type { IslandConfig } from '../game/types.ts';

interface VoyageCutsceneProps {
  fromIsland: IslandConfig;
  toIsland: IslandConfig;
  onComplete: () => void;
}

export function VoyageCutscene({ fromIsland, toIsland, onComplete }: VoyageCutsceneProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const doneRef = useRef(false);

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    onComplete();
  };

  useEffect(() => {
    sound.playBoatLaunch();
    const duration = toIsland.voyageScene === 'rock_crash' ? 3.8 : 3.2;
    const startTs = performance.now();
    let crashed = false;
    let thundered = false;
    let rafId = 0;

    const spray: Array<{ x: number; y: number; vx: number; vy: number; r: number; a: number }> = [];
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter' || e.key === 'Escape') finish();
    };
    window.addEventListener('keydown', onKey);

    const draw = (now: number) => {
      const t = Math.min(duration, (now - startTs) / 1000);
      const p = t / duration;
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

      const scene = toIsland.voyageScene;
      const horizonY = vh * 0.56;

      // Sky gradient per voyage mood
      const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
      if (scene === 'twilight_storm') {
        sky.addColorStop(0, '#0f172a');
        sky.addColorStop(0.6, '#1e3a5f');
        sky.addColorStop(1, '#3b82f6');
      } else if (scene === 'volcanic_glow') {
        sky.addColorStop(0, '#1e1b2e');
        sky.addColorStop(0.55, '#6b213a');
        sky.addColorStop(1, '#ea580c');
      } else if (scene === 'grand_finale') {
        sky.addColorStop(0, '#1e1b4b');
        sky.addColorStop(0.45, '#b45309');
        sky.addColorStop(1, '#fde68a');
      } else if (scene === 'rock_crash') {
        sky.addColorStop(0, '#1e293b');
        sky.addColorStop(0.6, '#475569');
        sky.addColorStop(1, '#94a3b8');
      } else if (scene === 'giant_forest') {
        sky.addColorStop(0, '#0c4a6e');
        sky.addColorStop(0.65, '#38bdf8');
        sky.addColorStop(1, '#fef08a');
      } else {
        sky.addColorStop(0, '#0284c7');
        sky.addColorStop(0.6, '#38bdf8');
        sky.addColorStop(1, '#fef9c3');
      }
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, vw, horizonY);

      // Sun / Moon disc
      const sunX = vw * (scene === 'grand_finale' ? 0.5 : 0.72);
      const sunY = horizonY - vh * (scene === 'twilight_storm' ? 0.24 : 0.14);
      const sunR = scene === 'grand_finale' ? 68 : 42;
      const sunGlow = ctx.createRadialGradient(sunX, sunY, sunR * 0.2, sunX, sunY, sunR * 3);
      sunGlow.addColorStop(0, scene === 'twilight_storm' ? 'rgba(224,242,254,0.85)' : 'rgba(254,240,138,0.85)');
      sunGlow.addColorStop(1, 'rgba(254,240,138,0)');
      ctx.fillStyle = sunGlow;
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunR * 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = scene === 'twilight_storm' ? '#e0f2fe' : '#fef9c3';
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
      ctx.fill();

      // Lightning flash in storm scene
      if (scene === 'twilight_storm' && p > 0.34 && p < 0.39) {
        if (!thundered) {
          thundered = true;
          sound.playThunder();
        }
        ctx.fillStyle = 'rgba(224, 242, 254, 0.38)';
        ctx.fillRect(0, 0, vw, vh);
      }

      // Drifting clouds
      ctx.fillStyle = scene === 'twilight_storm' ? 'rgba(30,41,59,0.55)' : 'rgba(255,255,255,0.45)';
      for (let i = 0; i < 6; i++) {
        const cx = ((i * 290 - t * (45 + i * 7)) % (vw + 340) + (vw + 340)) % (vw + 340) - 170;
        const cy = 65 + (i % 3) * 58;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 78, 22, 0, 0, Math.PI * 2);
        ctx.ellipse(cx + 38, cy - 12, 46, 20, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Distant destination Island rising on the horizon!
      const islGrow = Math.min(1.4, 0.16 + Math.pow(p, 1.35) * 1.15);
      const isBig = scene === 'giant_forest' || scene === 'grand_finale' || toIsland.rx >= 750;
      const islW = (isBig ? 340 : 190) * islGrow;
      const islH = (isBig ? 145 : 72) * islGrow;
      const islX = vw * 0.56 + (1 - p) * 110;

      // Island silhouette hill
      ctx.fillStyle = toIsland.grassOuter;
      ctx.beginPath();
      ctx.moveTo(islX - islW, horizonY + 8);
      ctx.quadraticCurveTo(islX - islW * 0.45, horizonY - islH * 1.15, islX, horizonY - islH);
      ctx.quadraticCurveTo(islX + islW * 0.52, horizonY - islH * 1.08, islX + islW, horizonY + 8);
      ctx.closePath();
      ctx.fill();

      // Golden sandy shore stripe
      ctx.fillStyle = toIsland.sandInner;
      ctx.beginPath();
      ctx.ellipse(islX, horizonY + 4, islW * 0.98, 12 * Math.max(0.5, islGrow * 0.7), 0, Math.PI, 0);
      ctx.fill();

      // Little palm/pine silhouettes on island
      const treeCount = isBig ? 7 : 3;
      for (let i = 0; i < treeCount; i++) {
        const tx = islX - islW * 0.45 + (i / Math.max(1, treeCount - 1)) * islW * 0.9;
        const ty = horizonY - islH * (0.45 + Math.sin(i * 1.9) * 0.25);
        const th = 22 * islGrow;
        ctx.strokeStyle = '#3f2e21';
        ctx.lineWidth = Math.max(2, 4 * islGrow);
        ctx.beginPath();
        ctx.moveTo(tx, ty + th * 0.5);
        ctx.lineTo(tx, ty - th * 0.45);
        ctx.stroke();
        ctx.fillStyle = toIsland.grassInner;
        ctx.beginPath();
        ctx.arc(tx, ty - th * 0.55, th * 0.42, 0, Math.PI * 2);
        ctx.fill();
      }

      // Grand golden chest glimmer above Island 12!
      if (scene === 'grand_finale') {
        const g = ctx.createRadialGradient(islX, horizonY - islH * 1.15, 6, islX, horizonY - islH * 1.15, 90);
        g.addColorStop(0, 'rgba(253, 224, 71, 0.7)');
        g.addColorStop(1, 'rgba(253, 224, 71, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(islX, horizonY - islH * 1.15, 90, 0, Math.PI * 2);
        ctx.fill();
      }

      // Sparkling animated ocean foreground
      const sea = ctx.createLinearGradient(0, horizonY, 0, vh);
      sea.addColorStop(0, toIsland.oceanTop);
      sea.addColorStop(1, toIsland.oceanBot);
      ctx.fillStyle = sea;
      ctx.fillRect(0, horizonY, vw, vh - horizonY);

      // Wave bands racing beneath the ship
      for (let row = 0; row < 8; row++) {
        const ry = horizonY + 18 + Math.pow(row / 7, 1.35) * (vh - horizonY - 26);
        const speed = 90 + row * 48;
        ctx.strokeStyle = `rgba(224, 247, 255, ${(0.18 + row * 0.035).toFixed(2)})`;
        ctx.lineWidth = 2 + row * 0.5;
        ctx.beginPath();
        for (let x = 0; x <= vw; x += 28) {
          const wy = ry + Math.sin((x + t * speed) * 0.025 + row) * (3 + row * 1.1);
          if (x === 0) ctx.moveTo(x, wy);
          else ctx.lineTo(x, wy);
        }
        ctx.stroke();
      }

      // Playful leaping dolphins in dolphin_lagoon scene!
      if (scene === 'dolphin_lagoon') {
        for (let d = 0; d < 2; d++) {
          const phase = ((t * 0.9 + d * 0.48) % 1);
          const dx = vw * (0.28 + d * 0.34) + phase * 140;
          const dy = horizonY + 95 - Math.sin(phase * Math.PI) * 85;
          ctx.save();
          ctx.translate(dx, dy);
          ctx.rotate(-Math.cos(phase * Math.PI) * 0.65);
          ctx.fillStyle = '#64748b';
          ctx.beginPath();
          ctx.ellipse(0, 0, 26, 9, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(-4, -8);
          ctx.lineTo(4, -20);
          ctx.lineTo(10, -7);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      }

      // Seagulls gliding across the sky
      if (scene !== 'twilight_storm' && scene !== 'volcanic_glow') {
        ctx.strokeStyle = 'rgba(255,255,255,0.85)';
        ctx.lineWidth = 2.5;
        for (let g = 0; g < 4; g++) {
          const gx = ((vw * 0.1 + g * 180 + t * (70 + g * 12)) % (vw + 120)) - 60;
          const gy = 95 + g * 34 + Math.sin(t * 4 + g) * 14;
          const wing = Math.sin(t * 10 + g * 1.5) * 8;
          ctx.beginPath();
          ctx.moveTo(gx - 14, gy + wing);
          ctx.quadraticCurveTo(gx - 5, gy - 6, gx, gy);
          ctx.quadraticCurveTo(gx + 5, gy - 6, gx + 14, gy + wing);
          ctx.stroke();
        }
      }

      // === ROCK CRASH SCENE: Jagged boulder looms & boat bumps off it! ===
      let shakeX = 0;
      let shakeY = 0;
      let boatX = vw * (0.2 + p * 0.42);
      let boatY = horizonY + vh * 0.16 + Math.sin(t * 5.2) * 8;
      let boatTilt = Math.sin(t * 4.5) * 0.06;

      if (scene === 'rock_crash') {
        const rockX = vw * 0.56 - (p > 0.48 ? (p - 0.48) * 180 : 0);
        const rockY = horizonY + vh * 0.15;
        const rockVisible = p > 0.12;
        if (rockVisible) {
          ctx.save();
          ctx.translate(rockX, rockY);
          ctx.fillStyle = '#334155';
          ctx.beginPath();
          ctx.moveTo(-58, 36);
          ctx.lineTo(-42, -32);
          ctx.lineTo(0, -64);
          ctx.lineTo(44, -26);
          ctx.lineTo(64, 36);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#64748b';
          ctx.beginPath();
          ctx.moveTo(-42, -32);
          ctx.lineTo(0, -64);
          ctx.lineTo(18, 10);
          ctx.lineTo(-28, 18);
          ctx.closePath();
          ctx.fill();
          // Foam ring around rock
          ctx.strokeStyle = 'rgba(241,245,249,0.75)';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.ellipse(0, 34, 72, 14, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        // Impact at p ~= 0.46!
        if (p >= 0.45 && !crashed) {
          crashed = true;
          sound.playRockCrash();
          for (let i = 0; i < 34; i++) {
            spray.push({
              x: boatX + 45,
              y: boatY + 6,
              vx: -140 + Math.random() * 280,
              vy: -90 - Math.random() * 220,
              r: 5 + Math.random() * 8,
              a: 1,
            });
          }
        }
        if (p >= 0.45 && p < 0.65) {
          const hitStr = 1 - (p - 0.45) / 0.2;
          shakeX = Math.sin(t * 70) * hitStr * 14;
          shakeY = Math.cos(t * 60) * hitStr * 9;
          boatX -= Math.sin(((p - 0.45) / 0.2) * Math.PI) * 58;
          boatTilt = -0.34 * hitStr;
        }
      }

      // Draw hero wooden sailboat slicing through waves!
      ctx.save();
      ctx.translate(boatX + shakeX, boatY + shakeY);
      ctx.rotate(boatTilt);

      // Wake trail foam
      ctx.strokeStyle = 'rgba(255,255,255,0.72)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(-45, 22);
      ctx.quadraticCurveTo(-110, 26, -180, 34);
      ctx.stroke();

      // Hull
      ctx.fillStyle = toIsland.boatHullColor;
      ctx.beginPath();
      ctx.moveTo(-64, -4);
      ctx.lineTo(74, -10);
      ctx.quadraticCurveTo(56, 36, -42, 34);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(15,23,42,0.45)';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Mast & billowing sail
      ctx.fillStyle = '#4a311f';
      ctx.fillRect(-2, -118, 9, 114);
      ctx.fillStyle = toIsland.boatSailColor;
      ctx.beginPath();
      ctx.moveTo(7, -112);
      ctx.quadraticCurveTo(66, -64, 14, -14);
      ctx.quadraticCurveTo(22, -62, 7, -112);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(15,23,42,0.22)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Little flag on top
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(2, -118);
      ctx.lineTo(-26, -108 + Math.sin(t * 14) * 4);
      ctx.lineTo(2, -98);
      ctx.closePath();
      ctx.fill();

      // Bow lantern glow
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(64, -8, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Splash spray particles
      for (let i = spray.length - 1; i >= 0; i--) {
        const s = spray[i];
        s.x += s.vx * 0.016;
        s.y += s.vy * 0.016;
        s.vy += 380 * 0.016;
        s.a -= 0.022;
        if (s.a <= 0) {
          spray.splice(i, 1);
          continue;
        }
        ctx.fillStyle = `rgba(240, 253, 255, ${s.a.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Volcanic ember floaters
      if (scene === 'volcanic_glow') {
        for (let e = 0; e < 24; e++) {
          const ex = (e * 97 + t * 50) % vw;
          const ey = vh - ((e * 73 + t * 85) % vh);
          ctx.fillStyle = 'rgba(251, 146, 60, 0.72)';
          ctx.beginPath();
          ctx.arc(ex, ey, 2.5 + (e % 3), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Cinematic letterbox bars
      ctx.fillStyle = 'rgba(5, 10, 18, 0.88)';
      ctx.fillRect(0, 0, vw, 56);
      ctx.fillRect(0, vh - 86, vw, 86);

      if (t >= duration) {
        finish();
        return;
      }
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKey);
    };
  }, [toIsland]);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950 overflow-hidden cursor-pointer"
      onClick={finish}
    >
      <canvas ref={canvasRef} className="w-full h-full block" />

      {/* Top cinematic destination header */}
      <div className="fixed top-3 left-6 right-6 flex items-center justify-between text-amber-50 pointer-events-none">
        <div className="text-xs font-medium text-slate-300 tracking-wide">
          {fromIsland.name} → Eiland {toIsland.index}: <span className="text-amber-300 font-bold">{toIsland.name}</span>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            finish();
          }}
          className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-amber-50 cursor-pointer"
        >
          <span>Overslaan</span>
          <FastForward className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Bottom caption */}
      <div className="fixed bottom-4 inset-x-6 text-center pointer-events-none">
        <h2 className="font-[var(--font-display)] text-2xl sm:text-3xl font-extrabold text-amber-100 tracking-tight">
          Eiland {toIsland.index} — {toIsland.name}
        </h2>
        <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
          {toIsland.voyageCaption}
        </p>
      </div>
    </div>
  );
}
