import { useState } from 'react';
import { Bell, BellOff, Check, LogOut, Palette, Settings, Volume2, VolumeX, X } from 'lucide-react';
import { PLAYER_COLORS } from '../game/types.ts';
import {
  canUseBrowserNotifications,
  disableUpdateNotifications,
  enableUpdateNotifications,
  isUpdateNotificationsEnabled,
} from '../game/version.ts';
import { PWAInstallButton } from './PWAInstallButton.tsx';

interface SettingsModalProps {
  name: string;
  color: string;
  room: string;
  muted: boolean;
  userEmail?: string | null;
  onClose: () => void;
  onSaveProfile: (name: string, color: string, room: string) => void;
  onToggleSound: () => void;
  onLogout: () => void;
}

export function SettingsModal({
  name,
  color,
  room,
  muted,
  userEmail,
  onClose,
  onSaveProfile,
  onToggleSound,
  onLogout,
}: SettingsModalProps) {
  const [draftName, setDraftName] = useState(name);
  const [draftColor, setDraftColor] = useState(color);
  const [savedFeedback, setSavedFeedback] = useState(false);
  const [notifsOn, setNotifsOn] = useState(() => isUpdateNotificationsEnabled());
  const [notifsStatus, setNotifsStatus] = useState('');

  const handleToggleNotifs = async () => {
    if (notifsOn) {
      disableUpdateNotifications();
      setNotifsOn(false);
      setNotifsStatus('Uitgezet');
      return;
    }
    const res = await enableUpdateNotifications();
    if (res === 'granted') {
      setNotifsOn(true);
      setNotifsStatus('Aan! Je krijgt bericht bij updates.');
    } else if (res === 'unsupported') {
      setNotifsStatus('Niet ondersteund in deze browser.');
    } else {
      setNotifsStatus('Meldingen staan geblokkeerd in je browser.');
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = draftName.trim().slice(0, 18) || 'Avonturier';
    onSaveProfile(cleanedName, draftColor, room);
    setSavedFeedback(true);
    window.setTimeout(() => setSavedFeedback(false), 1500);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm max-h-[90vh] flex flex-col rounded-2xl bg-[#10202e] border border-amber-200/30 shadow-2xl text-amber-50 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-white/10 bg-[#0d1b27]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-400/15 border border-amber-300/35 flex items-center justify-center text-amber-300">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-[var(--font-display)] text-base font-extrabold leading-tight">
                Instellingen
              </h2>
              <p className="text-[11px] text-slate-400">
                Naam, geluid &amp; account
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Sluiten"
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="game-scroll overflow-y-auto p-4 space-y-4">
          {/* Name & Color */}
          <form onSubmit={handleSave} className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-amber-100 mb-1.5">
                Naam veranderen
              </label>
              <div className="flex gap-2">
                <input
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  maxLength={18}
                  placeholder="Jouw naam..."
                  className="flex-1 min-w-0 rounded-xl bg-slate-950/80 border border-slate-700 px-3 py-2 text-sm text-amber-50 focus:outline-none focus:border-amber-400"
                />
                <button
                  type="submit"
                  className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  {savedFeedback ? <Check className="w-4 h-4" /> : null}
                  <span>{savedFeedback ? 'Opgeslagen' : 'Opslaan'}</span>
                </button>
              </div>
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold text-slate-300 mb-1.5">
                <Palette className="w-3.5 h-3.5 text-sky-300" />
                <span>Standaard outfitkleur</span>
              </label>
              <div className="flex items-center gap-2 flex-wrap">
                {PLAYER_COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setDraftColor(c.id);
                      onSaveProfile(draftName.trim().slice(0, 18) || name, c.id, room);
                    }}
                    className={`w-8 h-8 rounded-full border-2 transition-transform cursor-pointer ${
                      draftColor === c.id ? 'border-amber-300 scale-110' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: c.id }}
                    title={c.label}
                    aria-label={c.label}
                  />
                ))}
              </div>
            </div>
          </form>

          <div className="h-px bg-white/10" />

          {/* Sound Toggle */}
          <div className="flex items-center justify-between gap-3 rounded-xl bg-slate-950/55 border border-white/10 px-3.5 py-2.5">
            <div className="flex items-center gap-2.5">
              {muted ? (
                <VolumeX className="w-5 h-5 text-slate-400 shrink-0" />
              ) : (
                <Volume2 className="w-5 h-5 text-emerald-300 shrink-0" />
              )}
              <div>
                <div className="text-xs font-bold text-amber-50">Geluid &amp; Muziek</div>
                <div className="text-[11px] text-slate-400">
                  {muted ? 'Staat nu uit' : 'Staat nu aan'}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleSound}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer transition-colors ${
                muted
                  ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-white/10'
                  : 'bg-emerald-400 hover:bg-emerald-300 text-slate-950'
              }`}
            >
              {muted ? 'Aanzetten' : 'Uitzetten'}
            </button>
          </div>

          {/* Update notifications toggle */}
          {canUseBrowserNotifications() && (
            <div className="flex items-center justify-between gap-3 rounded-xl bg-slate-950/55 border border-white/10 px-3.5 py-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                {notifsOn ? (
                  <Bell className="w-5 h-5 text-sky-300 shrink-0" />
                ) : (
                  <BellOff className="w-5 h-5 text-slate-400 shrink-0" />
                )}
                <div className="min-w-0">
                  <div className="text-xs font-bold text-amber-50">Updatemeldingen</div>
                  <div className="text-[11px] text-slate-400 truncate">
                    {notifsStatus || (notifsOn ? 'Aan bij nieuwe updates' : 'Melding krijgen na publish')}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void handleToggleNotifs()}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer transition-colors shrink-0 ${
                  notifsOn
                    ? 'bg-sky-400 hover:bg-sky-300 text-slate-950'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-white/10'
                }`}
              >
                {notifsOn ? 'Uitzetten' : 'Aanzetten'}
              </button>
            </div>
          )}

          {/* App Install inside Settings */}
          <PWAInstallButton variant="start" />

          <div className="h-px bg-white/10" />

          {/* Account / Logout */}
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-slate-300">Account</div>
              <div className="text-xs text-amber-100 truncate">
                {userEmail ? userEmail : 'Gastmodus (lokaal)'}
              </div>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/40 text-rose-200 text-xs font-bold cursor-pointer shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Uitloggen</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
