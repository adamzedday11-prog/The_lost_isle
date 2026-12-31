import { useState } from 'react';
import { Coins, Info, Package, Sparkles, X, Zap } from 'lucide-react';
import { getLevelFromXp } from '../game/progress.ts';
import type { PlayerProgress } from '../game/types.ts';

interface PremiumShopModalProps {
  progress: PlayerProgress;
  onClose: () => void;
}

interface StorePack {
  id: string;
  title: string;
  priceEur: string;
  coins?: number;
  xp?: number;
  tag?: string;
}

const COIN_PACKS: StorePack[] = [
  { id: 'c_small', title: 'Klein Muntenzakje', priceEur: '€0,99', coins: 1000 },
  { id: 'c_med', title: 'Matrozenbuidel', priceEur: '€2,99', coins: 3500 },
  { id: 'c_large', title: 'Kapiteinskist', priceEur: '€4,99', coins: 7500, tag: 'Populair' },
  { id: 'c_xl', title: 'Schatkamer', priceEur: '€9,99', coins: 18000 },
  { id: 'c_xxl', title: 'Gouden Galjoen', priceEur: '€19,99', coins: 45000 },
  { id: 'c_king', title: 'Koningsfortuin', priceEur: '€49,99', coins: 150000, tag: 'Beste waarde' },
];

const XP_PACKS: StorePack[] = [
  { id: 'x_small', title: 'Kleine XP-Fles', priceEur: '€1,99', xp: 2500 },
  { id: 'x_med', title: 'Avonturiers-XP', priceEur: '€4,99', xp: 8000, tag: 'Populair' },
  { id: 'x_large', title: 'Meester-XP', priceEur: '€9,99', xp: 20000 },
  { id: 'x_king', title: 'Legende-XP', priceEur: '€19,99', xp: 50000 },
];

const BUNDLES: StorePack[] = [
  {
    id: 'b_starter',
    title: 'Starterspakket',
    priceEur: '€3,99',
    coins: 2500,
    xp: 2500,
    tag: 'Voordeel',
  },
  {
    id: 'b_royal',
    title: 'Koningsbundel',
    priceEur: '€24,99',
    coins: 60000,
    xp: 60000,
    tag: 'Grootste bundel',
  },
];

export function PremiumShopModal({ progress, onClose }: PremiumShopModalProps) {
  const [selectedPack, setSelectedPack] = useState<StorePack | null>(null);
  const lvl = getLevelFromXp(progress.xp).level;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[86vh] flex flex-col rounded-2xl bg-[#10202e]/96 border border-amber-300/35 shadow-2xl text-amber-50 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-amber-100/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-amber-400/20 border border-amber-300/45 flex items-center justify-center text-amber-300">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-[var(--font-display)] text-xl font-bold tracking-tight">
                Munten &amp; XP Winkel
              </h2>
              <p className="text-xs text-amber-300 font-mono tabular-nums">
                {progress.coins.toLocaleString('nl-NL')} munten · Lv.{lvl} · {Math.floor(progress.xp).toLocaleString('nl-NL')} XP
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Sluiten"
            className="w-9 h-9 rounded-full flex items-center justify-center text-slate-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="game-scroll overflow-y-auto px-5 py-4 space-y-5 flex-1">
          <div className="rounded-xl bg-sky-950/55 border border-sky-400/35 px-4 py-3 flex items-start gap-2.5 text-xs text-sky-100">
            <Info className="w-4 h-4 text-sky-300 shrink-0 mt-0.5" />
            <div className="leading-relaxed">
              <strong className="text-sky-200">Voorbeeldwinkel:</strong> echte betalingen (zoals Stripe of iDEAL) zijn nog niet gekoppeld aan de server. Er wordt <strong>geen echt geld afgeschreven</strong> en er worden geen betaalgegevens gevraagd.
            </div>
          </div>

          {selectedPack && (
            <div className="rounded-xl bg-amber-950/50 border border-amber-300/45 px-4 py-3 flex items-start justify-between gap-3 text-xs text-amber-100">
              <div className="leading-relaxed">
                Je koos <strong className="text-amber-300">{selectedPack.title}</strong> ({selectedPack.priceEur}). Om echte betalingen voor dit pakket te ontvangen moet eerst een echte betaalprovider (zoals Stripe of iDEAL) gekoppeld worden.
              </div>
              <button
                onClick={() => setSelectedPack(null)}
                aria-label="Melding sluiten"
                className="text-amber-200/80 hover:text-white shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <section>
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300 mb-2.5">
              <Coins className="w-4 h-4" />
              Munten-pakketten
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {COIN_PACKS.map((pack) => (
                <PackCard key={pack.id} pack={pack} onSelect={() => setSelectedPack(pack)} />
              ))}
            </div>
          </section>

          <section>
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-300 mb-2.5">
              <Zap className="w-4 h-4" />
              XP-pakketten
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {XP_PACKS.map((pack) => (
                <PackCard key={pack.id} pack={pack} onSelect={() => setSelectedPack(pack)} />
              ))}
            </div>
          </section>

          <section>
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300 mb-2.5">
              <Package className="w-4 h-4" />
              Voordeelbundels
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {BUNDLES.map((pack) => (
                <PackCard key={pack.id} pack={pack} onSelect={() => setSelectedPack(pack)} />
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function PackCard({ pack, onSelect }: { pack: StorePack; onSelect: () => void }) {
  return (
    <div
      className={`rounded-xl border p-3.5 flex flex-col justify-between gap-3 ${
        pack.tag
          ? 'bg-slate-900/80 border-amber-300/45'
          : 'bg-slate-900/55 border-slate-700/70'
      }`}
    >
      <div className="space-y-1.5">
        <div className="flex items-start justify-between gap-2">
          <div className="text-sm font-bold text-amber-50 leading-tight">{pack.title}</div>
          {pack.tag && (
            <span className="text-[10px] font-bold text-amber-300 whitespace-nowrap shrink-0">
              {pack.tag}
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs font-mono tabular-nums">
          {pack.coins && (
            <span className="inline-flex items-center gap-1 text-amber-300 font-bold">
              <Coins className="w-3.5 h-3.5" />+{pack.coins.toLocaleString('nl-NL')}
            </span>
          )}
          {pack.xp && (
            <span className="inline-flex items-center gap-1 text-sky-300 font-bold">
              <Zap className="w-3.5 h-3.5" />+{pack.xp.toLocaleString('nl-NL')} XP
            </span>
          )}
        </div>
      </div>

      <button
        onClick={onSelect}
        className="w-full py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold tabular-nums cursor-pointer transition-colors"
      >
        {pack.priceEur}
      </button>
    </div>
  );
}
