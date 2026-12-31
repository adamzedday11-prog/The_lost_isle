import { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall.ts';

interface PWAInstallButtonProps {
  variant?: 'start' | 'hud';
}

export function PWAInstallButton({ variant = 'hud' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      {variant === 'start' ? (
        <button
          onClick={handleClick}
          className="mt-2.5 w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-300/45 text-sky-100 text-xs font-bold transition-colors cursor-pointer"
        >
          <Download className="w-4 h-4 text-sky-300" />
          <span>{isInstallable ? 'Installeer als App' : 'Zet op beginscherm (App)'}</span>
        </button>
      ) : (
        <button
          onClick={handleClick}
          title="Installeer The Lost Isle als app"
          className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-[#10202e]/88 hover:bg-[#1a3347] border border-sky-300/35 text-sky-100 text-xs font-semibold cursor-pointer transition-colors"
        >
          <Download className="w-3.5 h-3.5 text-sky-300" />
          <span className="hidden md:inline">App</span>
        </button>
      )}

      {showGuide && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-[#10202e] border border-sky-300/40 p-5 shadow-2xl text-amber-50 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-[var(--font-display)] text-lg font-bold flex items-center gap-2">
                <Download className="w-5 h-5 text-sky-300" />
                <span>Installeer The Lost Isle</span>
              </h3>
              <button
                onClick={() => setShowGuide(false)}
                aria-label="Sluiten"
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="text-xs text-slate-200 space-y-2 leading-relaxed list-decimal list-inside">
                <li>
                  Tik op de <strong className="inline-flex items-center gap-1 text-sky-300"><Share className="w-3.5 h-3.5 inline" /> Deel-knop</strong> onderaan in Safari.
                </li>
                <li>
                  Scroll omlaag en tik op <strong className="text-amber-300">Zet op beginscherm</strong>.
                </li>
                <li>
                  Tik op <strong className="text-emerald-300">Voeg toe</strong> — de game opent nu als echte app!
                </li>
              </ol>
            ) : (
              <ol className="text-xs text-slate-200 space-y-2 leading-relaxed list-decimal list-inside">
                <li>
                  Open deze site in <strong className="text-sky-300">Chrome</strong>, <strong className="text-sky-300">Edge</strong> of op je telefoon.
                </li>
                <li>
                  Klik op het <strong className="text-amber-300">Installeren</strong>-icoon rechts in de adresbalk of in het browsermenu (⋮).
                </li>
                <li>
                  Kies <strong className="text-emerald-300">App installeren / Toevoegen aan startscherm</strong> om offline &amp; schermvullend te spelen!
                </li>
              </ol>
            )}

            <button
              onClick={() => setShowGuide(false)}
              className="w-full py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-extrabold cursor-pointer transition-colors"
            >
              Begrepen
            </button>
          </div>
        </div>
      )}
    </>
  );
}
