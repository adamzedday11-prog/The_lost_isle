export const APP_VERSION = '2027.01.02.2';

export interface AppUpdateInfo {
  version: string;
  title: string;
  notes: string[];
}

export const CURRENT_UPDATE_INFO: AppUpdateInfo = {
  version: APP_VERSION,
  title: 'Nieuwe update live!',
  notes: [
    'Geanimeerd loading screen bij het starten',
    'Volle inventory? Gemijnde items liggen nu echt op de grond (5 min oppakken)',
    'Nieuwe LIMITED 2026 Paarse Skin + 10-dagen timer boven beide limited skins',
    'Extra inventory-vakjes kopen (10.000 munten, daarna +15% per extra plek)',
    'Bredere Winkel- & Online-knoppen en live updatemeldingen',
  ],
};

export const SEEN_VERSION_KEY = 'lost_isle_seen_version';
export const UPDATE_NOTIFS_KEY = 'lost_isle_update_notifs';

export async function fetchRemoteVersion(): Promise<AppUpdateInfo | null> {
  try {
    const res = await fetch(`/version.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return null;
    const data = (await res.json()) as Partial<AppUpdateInfo>;
    if (typeof data.version !== 'string' || !data.version.trim()) return null;
    return {
      version: data.version.trim(),
      title: typeof data.title === 'string' && data.title.trim() ? data.title.trim() : 'Nieuwe update live!',
      notes: Array.isArray(data.notes) ? data.notes.filter((n): n is string => typeof n === 'string' && n.trim().length > 0) : [],
    };
  } catch {
    return null;
  }
}

export function canUseBrowserNotifications(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function isUpdateNotificationsEnabled(): boolean {
  try {
    return (
      canUseBrowserNotifications() &&
      Notification.permission === 'granted' &&
      localStorage.getItem(UPDATE_NOTIFS_KEY) !== 'off'
    );
  } catch {
    return false;
  }
}

export async function enableUpdateNotifications(): Promise<'granted' | 'denied' | 'unsupported'> {
  if (!canUseBrowserNotifications()) return 'unsupported';
  try {
    const perm =
      Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
    if (perm === 'granted') {
      localStorage.setItem(UPDATE_NOTIFS_KEY, 'on');
      return 'granted';
    }
    localStorage.setItem(UPDATE_NOTIFS_KEY, 'off');
    return 'denied';
  } catch {
    return 'denied';
  }
}

export function disableUpdateNotifications() {
  try {
    localStorage.setItem(UPDATE_NOTIFS_KEY, 'off');
  } catch {
    // ignore storage errors
  }
}

export function triggerUpdateBrowserNotification(info: AppUpdateInfo) {
  if (!isUpdateNotificationsEnabled()) return;
  try {
    new Notification(`The Lost Isle · ${info.title}`, {
      body: info.notes[0] || 'Er staat een nieuwe update klaar. Open het spel om te spelen!',
      icon: '/pwa-192x192.png',
      tag: `lost-isle-update-${info.version}`,
    });
  } catch {
    // some mobile webviews only allow notifications via SW
  }
}
