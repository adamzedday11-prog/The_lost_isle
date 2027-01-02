import { useEffect, useState } from 'react';
import { Check, Copy, Crown, Globe, Users, X } from 'lucide-react';
import { PLAYER_COLORS, type RemotePlayer } from '../game/types.ts';
import { getIslandConfig, parseZone } from '../game/worldData.ts';

interface OnlineModalProps {
  name: string;
  color: string;
  room: string;
  connected: boolean;
  remotePlayers: RemotePlayer[];
  onClose: () => void;
  onSaveProfile: (name: string, color: string, room: string) => void;
}

export function OnlineModal({
  name,
  color,
  room,
  connected,
  remotePlayers,
  onClose,
  onSaveProfile,
}: OnlineModalProps) {
  const [draftName, setDraftName] = useState(name);
  const [draftColor, setDraftColor] = useState(color);
  const [draftRoom, setDraftRoom] = useState(room);
  const [rooms, setRooms] = useState<Array<{ id: string; count: number }>>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/rooms')
      .then((r) => (r.ok ? r.json() : { rooms: [] }))
      .then((data) => {
        if (active && Array.isArray(data.rooms)) setRooms(data.rooms);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = draftName.trim().slice(0, 18) || 'Avonturier';
    const cleanedRoom =
      draftRoom
        .toLowerCase()
        .replace(/[^a-z0-9_-]/g, '')
        .slice(0, 24) || 'wereld-1';
    onSaveProfile(cleanedName, draftColor, cleanedRoom);
    onClose();
  };

  const handleCopyInvite = () => {
    const cleanedRoom =
      draftRoom
        .toLowerCase()
        .replace(/[^a-z0-9_-]/g, '')
        .slice(0, 24) || 'wereld-1';
    const url = new URL(window.location.href);
    url.searchParams.set('kamer', cleanedRoom);
    navigator.clipboard
      ?.writeText(url.toString())
      .then(() => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => {});
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[88vh] flex flex-col rounded-2xl bg-[#10202e]/95 border border-amber-200/25 shadow-2xl text-amber-50 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-amber-100/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-sky-500/20 border border-sky-400/35 flex items-center justify-center text-sky-300">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-[var(--font-display)] text-lg font-bold tracking-tight">
                Online &amp; Profiel
              </h2>
              <p className="text-xs text-slate-300">
                {connected ? 'Live verbonden' : 'Verbinding herstellen...'} · {remotePlayers.length + 1} in kamer
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Sluiten"
            className="w-9 h-9 rounded-full flex items-center justify-center text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="game-scroll overflow-y-auto p-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Jouw naam</label>
            <input
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              maxLength={18}
              className="w-full rounded-lg bg-slate-900/80 border border-slate-700 px-3 py-2 text-sm text-amber-50 focus:outline-none focus:border-amber-400"
              placeholder="Avonturier"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Kleur van je outfit</label>
            <div className="flex items-center gap-2 flex-wrap">
              {PLAYER_COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setDraftColor(c.id)}
                  className={`w-9 h-9 rounded-full border-2 transition-transform cursor-pointer ${
                    draftColor === c.id ? 'border-amber-300 scale-110' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: c.id }}
                  title={c.label}
                  aria-label={c.label}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Online wereld (kamer)</label>
            <div className="flex gap-2">
              <input
                value={draftRoom}
                onChange={(e) => setDraftRoom(e.target.value)}
                maxLength={24}
                className="flex-1 min-w-0 rounded-lg bg-slate-900/80 border border-slate-700 px-3 py-2 text-sm font-mono text-amber-50 focus:outline-none focus:border-amber-400"
                placeholder="wereld-1"
              />
              <button
                type="button"
                onClick={handleCopyInvite}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/35 text-xs font-semibold text-sky-200 whitespace-nowrap cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Gekopieerd!' : 'Link'}</span>
              </button>
            </div>
          </div>

          {rooms.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {rooms.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setDraftRoom(r.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono border cursor-pointer ${
                    draftRoom === r.id
                      ? 'bg-sky-500/25 border-sky-400 text-sky-100'
                      : 'bg-slate-900/60 border-slate-700/70 text-slate-300'
                  }`}
                >
                  {r.id} · {r.count}
                </button>
              ))}
            </div>
          )}

          <div className="pt-2 border-t border-white/10">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 mb-2">
              <Users className="w-3.5 h-3.5" />
              <span>Nu in deze kamer</span>
            </div>
            <div className="max-h-28 overflow-y-auto game-scroll space-y-1.5">
              <div className="flex items-center justify-between text-xs px-2.5 py-1.5 rounded-lg bg-slate-900/55">
                <span className="flex items-center gap-2 font-medium text-amber-100">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: draftColor }} />
                  {draftName.trim() || 'Avonturier'} (jij)
                </span>
                <span className="text-emerald-300">Online</span>
              </div>
              {remotePlayers.map((rp) => {
                const pz = parseZone(rp.zone);
                const pIsl = getIslandConfig(pz.index);
                return (
                  <div
                    key={rp.id}
                    className="flex items-center justify-between text-xs px-2.5 py-1.5 rounded-lg bg-slate-900/40"
                  >
                    <span className="flex items-center gap-1.5 text-slate-200">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: rp.color }} />
                      {rp.isOwner && <Crown className="w-3.5 h-3.5 text-amber-300 fill-amber-400" />}
                      <span>{rp.name}</span>
                    </span>
                    <span className="text-slate-400">
                      {pz.kind === 'dimension'
                        ? 'Kristal-Dimensie'
                        : pz.kind === 'cave'
                        ? `Grot ${pz.index}`
                        : `Eiland ${pz.index} (${pIsl.name})`}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-sm font-bold cursor-pointer"
          >
            Opslaan &amp; verbinden
          </button>
        </form>
      </div>
    </div>
  );
}
