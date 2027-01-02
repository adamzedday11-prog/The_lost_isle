import { useEffect, useState } from 'react';
import { Anchor, Compass, Gem, Pickaxe } from 'lucide-react';

interface LoadingScreenProps {
  message?: string;
}

const TIPS = [
  'Tip: Als je inventory vol is, valt je gemijnde buit op de grond (5 min oppakken)!',
  'Tip: Tik op de ronde minimap om de hele eilandkaart te openen.',
  'Tip: In de grotten vanaf eiland 14 vind je gloeiende Amethist-clusters.',
  'Tip: Check Winkel 2 voor de tijdelijke LIMITED 2026 & 2027 skins!',
];

export function LoadingScreen({ message = 'Eilanden & grotten laden...' }: LoadingScreenProps) {
  const [progress, setProgress] = useState(14);
  const [tipIndex, setTipIndex] = useState(() => Math.floor(Math.random() * TIPS.length));

  useEffect(() => {
    const id = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 94) return prev;
        return Math.min(94, prev + Math.max(2, (100 - prev) * 0.14));
      });
    }, 120);
    const tipId = window.setInterval(() => {
      setTipIndex((prev) => (prev + 1) % TIPS.length);
    }, 3200);
    return () => {
      window.clearInterval(id);
      window.clearInterval(tipId);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[radial-gradient(circle_at_50%_30%,#145c73_0%,#0b2f3f_52%,#061822_100%)] text-amber-50 px-6 select-none overflow-hidden">
      {/* Subtle ocean glow rings */}
      <div className="absolute w-[520px] h-[520px] rounded-full border border-cyan-300/10 animate-ping [animation-duration:3.8s] pointer-events-none" />
      <div className="absolute w-[340px] h-[340px] rounded-full bg-amber-400/8 blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col items-center max-w-sm w-full text-center">
        {/* Bobbing emblem */}
        <div className="relative w-24 h-24 rounded-3xl bg-gradient-to-br from-amber-300 via-amber-400 to-orange-500 p-[3px] shadow-[0_18px_50px_rgba(245,158,11,0.38)] animate-bounce [animation-duration:2.6s]">
          <div className="w-full h-full rounded-[21px] bg-[#0b2533] flex items-center justify-center">
            <Anchor className="w-11 h-11 text-amber-300" />
          </div>
          <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-purple-500 border-2 border-purple-200 flex items-center justify-center shadow-lg">
            <Gem className="w-4 h-4 text-purple-50" />
          </div>
          <div className="absolute -bottom-2 -left-2 w-8 h-8 rounded-full bg-cyan-500 border-2 border-cyan-100 flex items-center justify-center shadow-lg">
            <Pickaxe className="w-4 h-4 text-slate-950" />
          </div>
        </div>

        <h1 className="mt-6 font-[var(--font-display)] text-3xl sm:text-4xl font-extrabold tracking-tight text-amber-50 drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]">
          The Lost Isle
        </h1>
        <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-200/90">
          <Compass className="w-4 h-4 animate-spin [animation-duration:4s]" />
          <span>{message}</span>
        </p>

        {/* Animated progress bar */}
        <div className="mt-6 w-full h-3.5 rounded-full bg-slate-950/75 border border-amber-300/35 p-0.5 shadow-inner overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-amber-300 to-yellow-400 transition-all duration-150 ease-out"
            style={{ width: `${Math.round(progress)}%` }}
          />
        </div>
        <div className="mt-2 w-full flex items-center justify-between text-[11px] font-mono text-amber-200/80 tabular-nums">
          <span>Even geduld...</span>
          <span>{Math.round(progress)}%</span>
        </div>

        <p className="mt-6 text-xs text-slate-200/85 bg-slate-950/45 border border-white/10 rounded-xl px-3.5 py-2.5 leading-relaxed">
          {TIPS[tipIndex]}
        </p>
      </div>
    </div>
  );
}
