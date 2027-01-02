import { useEffect, useRef, useState } from 'react';
import { Bell, RefreshCw, Sparkles, X } from 'lucide-react';
import {
  APP_VERSION,
  CURRENT_UPDATE_INFO,
  SEEN_VERSION_KEY,
  canUseBrowserNotifications,
  enableUpdateNotifications,
  fetchRemoteVersion,
  isUpdateNotificationsEnabled,
  triggerUpdateBrowserNotification,
  type AppUpdateInfo,
} from '../game/version.ts';

interface UpdateNotifierProps {
  active: boolean;
}

export function UpdateNotifier({ active }: UpdateNotifierProps) {
  const [liveUpdate, setLiveUpdate] = useState<AppUpdateInfo | null>(null);
  const [showWhatsNew, setShowWhatsNew] = useState(false);
  const [notifsOn, setNotifsOn] = useState(() => isUpdateNotificationsEnabled());
  const notifiedVersionRef = useRef<string | null>(null);

  // Show "What's New" once per player whenever they land on a newer published version
  useEffect(() => {
    if (!active) return;
    try {
      const seen = localStorage.getItem(SEEN_VERSION_KEY);
      if (seen !== APP_VERSION) {
        setShowWhatsNew(true);
      }
    } catch {
      // ignore storage errors
    }
  }, [active]);

  // Poll /version.json and listen to Service Worker updates so players playing live get notified instantly
  useEffect(() => {
    let cancelled = false;

    const checkForUpdate = async () => {
      const remote = await fetchRemoteVersion();
      if (cancelled || !remote) return;
      if (remote.version !== APP_VERSION) {
        setLiveUpdate(remote);
        if (notifiedVersionRef.current !== remote.version) {
          notifiedVersionRef.current = remote.version;
          triggerUpdateBrowserNotification(remote);
        }
      }
    };

    void checkForUpdate();
    const interval = window.setInterval(() => void checkForUpdate(), 45_000);
    const onFocus = () => void checkForUpdate();
    const onVisibility = () => {
      if (document.visibilityState === 'visible') void checkForUpdate();
    };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibility);

    // Also catch PWA service worker update events when a new bundle deploys
    let onControllerChange: (() => void) | null = null;
    if ('serviceWorker' in navigator) {
      onControllerChange = () => {
        setLiveUpdate((prev) =>
          prev || {
            version: `sw-${Date.now()}`,
            title: 'Nieuwe update staat klaar!',
            notes: ['Er is een nieuwe versie gepubliceerd. Herlaad om direct te spelen!'],
          }
        );
      };
      navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);
      navigator.serviceWorker
        .getRegistration()
        .then((reg) => {
          if (!reg || cancelled) return;
          reg.update().catch(() => {});
          reg.addEventListener('updatefound', () => {
            const installing = reg.installing;
            if (!installing) return;
            installing.addEventListener('statechange', () => {
              if (installing.state === 'installed' && navigator.serviceWorker.controller) {
                setLiveUpdate({
                  version: `sw-inst-${Date.now()}`,
                  title: 'Nieuwe update staat klaar!',
                  notes: ['Er is een nieuwe versie gepubliceerd. Herlaad om direct te spelen!'],
                });
              }
            });
          });
        })
        .catch(() => {});
    }

    return () => {
      cancelled = true;
      window.clearInterval(interval);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
      if ('serviceWorker' in navigator && onControllerChange) {
        navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
      }
    };
  }, []);

  const handleDismissWhatsNew = () => {
    try {
      localStorage.setItem(SEEN_VERSION_KEY, APP_VERSION);
    } catch {
      // ignore storage errors
    }
    setShowWhatsNew(false);
  };

  const handleEnableNotifs = async () => {
    const res = await enableUpdateNotifications();
    setNotifsOn(res === 'granted');
  };

  const handleReload = async () => {
    try {
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
    } catch {
      // ignore cache errors
    }
    window.location.reload();
  };

  return (
    <>
      {/* Live update banner when a newer version is published while the app is open */}
      {liveUpdate && (
        <div className="fixed top-2 left-1/2 -translate-x-1/2 z-[60] w-[min(92vw,420px)] rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 p-[2px] shadow-2xl">
          <div className="rounded-[14px] bg-[#0b202d]/96 px-3.5 py-2.5 flex items-center justify-between gap-2.5 text-amber-50">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-emerald-400/20 border border-emerald-300/50 flex items-center justify-center text-emerald-300 shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-emerald-200 leading-tight truncate">
                  {liveUpdate.title}
                </div>
                <div className="text-[10.5px] text-slate-300 truncate">
                  Tik om de nieuwste versie te laden
                </div>
              </div>
            </div>
            <button
              onClick={() => void handleReload()}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-xs font-extrabold cursor-pointer shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Vernieuwen</span>
            </button>
          </div>
        </div>
      )}

      {/* One-time "What's New" notification card for returning players on every published update */}
      {active && showWhatsNew && !liveUpdate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-3"
          onClick={handleDismissWhatsNew}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-[#10202e] border-2 border-amber-300/60 shadow-2xl text-amber-50 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-amber-500/25 via-purple-500/20 to-cyan-500/20 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-300 shrink-0" />
                <div>
                  <h3 className="font-[var(--font-display)] text-base font-extrabold leading-tight">
                    {CURRENT_UPDATE_INFO.title}
                  </h3>
                  <p className="text-[10px] font-mono text-amber-200/80">
                    Versie {APP_VERSION}
                  </p>
                </div>
              </div>
              <button
                onClick={handleDismissWhatsNew}
                aria-label="Sluiten"
                className="w-7 h-7 rounded-full flex items-center justify-center text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-3">
              <ul className="space-y-1.5 text-xs text-slate-200">
                {CURRENT_UPDATE_INFO.notes.map((note, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1 w-1.5 h-1.5 rounded-full bg-amber-300 shrink-0" />
                    <span>{note}</span>
                  </li>
                ))}
              </ul>

              {canUseBrowserNotifications() && !notifsOn && (
                <button
                  type="button"
                  onClick={() => void handleEnableNotifs()}
                  className="w-full py-2 px-3 rounded-xl bg-sky-500/20 hover:bg-sky-500/35 border border-sky-300/40 text-sky-200 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Bell className="w-3.5 h-3.5" />
                  <span>Geef mij ook een melding bij nieuwe updates</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleDismissWhatsNew}
                className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold cursor-pointer"
              >
                Top, spelen!
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
