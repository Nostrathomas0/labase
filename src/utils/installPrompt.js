// installPrompt.js
// Catches the browser's "install this app" offer as early as possible (it fires
// once, often before React has drawn anything), so /install can show a real
// Install button on Android, ChromeOS and desktop Chrome/Edge.
// iPhone and iPad never fire it: there, /install shows the Share > Add to Home Screen steps.

let deferred = null;
const listeners = new Set();
const notify = () => listeners.forEach((fn) => fn());

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); // keep the offer for our own button
    deferred = e;
    notify();
  });
  window.addEventListener('appinstalled', () => {
    deferred = null;
    try { localStorage.setItem('la_installed', '1'); } catch (_) {}
    notify();
  });
}

export const canPromptInstall = () => !!deferred;

export const onInstallChange = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

// Shows the browser's own install dialog. Resolves 'accepted', 'dismissed' or 'unavailable'.
export async function promptInstall() {
  if (!deferred) return 'unavailable';
  const e = deferred;
  deferred = null;
  e.prompt();
  const { outcome } = await e.userChoice;
  notify();
  return outcome;
}

export const isStandalone = () =>
  (typeof window !== 'undefined' &&
    (window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true));

// Which set of steps to show. Kept simple on purpose: the code is read out over the phone.
export function detectDevice() {
  const ua = navigator.userAgent || '';
  const iPadOS = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  const ios = /iPhone|iPad|iPod/.test(ua) || iPadOS;
  const android = /Android/.test(ua);
  const inApp = /FBAN|FBAV|Instagram|WhatsApp|Line\/|Snapchat|GSA\//.test(ua);
  const firefox = /Firefox|FxiOS/.test(ua);
  const samsung = /SamsungBrowser/.test(ua);
  const edge = /Edg\//.test(ua);
  const chrome = /Chrome|CriOS/.test(ua) && !edge && !samsung;
  const safari = /Safari/.test(ua) && !chrome && !edge && !firefox && !/CriOS|FxiOS|EdgiOS/.test(ua);

  if (isStandalone()) return { code: 'OK', label: 'Already installed' };
  if (inApp) return { code: 'INAPP', label: 'Inside another app (WhatsApp, Instagram…)' };
  if (ios) return { code: safari ? 'IOS' : 'IOS-OTHER', label: safari ? 'iPhone / iPad, Safari' : 'iPhone / iPad, not Safari' };
  if (android) return { code: samsung ? 'AND-SAMSUNG' : firefox ? 'AND-FIREFOX' : 'AND', label: 'Android' };
  if (firefox) return { code: 'DESK-FIREFOX', label: 'Computer, Firefox' };
  if (/Macintosh/.test(ua) && safari) return { code: 'MAC-SAFARI', label: 'Mac, Safari' };
  return { code: 'DESK', label: chrome || edge ? 'Computer, Chrome / Edge' : 'Computer' };
}

// /install?go=/session/PB1 remembers where the student should land the first time
// they open the installed app (see AfterInstallLanding in App.js).
const GO_KEY = 'la_after_install';
export const rememberLanding = (path) => {
  if (!/^\/[A-Za-z0-9/_-]*$/.test(path || '')) return; // app paths only
  try { localStorage.setItem(GO_KEY, path); } catch (_) {}
};
export const takeLanding = () => {
  try {
    const p = localStorage.getItem(GO_KEY);
    if (p) localStorage.removeItem(GO_KEY);
    return p;
  } catch (_) { return null; }
};
