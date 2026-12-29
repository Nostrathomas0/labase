// InstallPage.js — /install (no sign-in needed)
// One page to send a student while you're on the phone with them:
//   languapps.com/install              → install, then the app opens on Home
//   languapps.com/install?go=/session/PB1 → install, then the first open lands on that session
// The gray box shows a short code for their device, so you can ask "what does the gray box say?"
import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  canPromptInstall, onInstallChange, promptInstall,
  detectDevice, isStandalone, rememberLanding,
} from '../utils/installPrompt';
import '../styles/install.css';

const STEPS = {
  IOS: [
    'Tap the Share button (the square with an arrow pointing up), at the bottom of Safari, or at the top on iPad.',
    'Scroll down and tap “Add to Home Screen”.',
    'Tap “Add” in the top-right corner.',
    'Find the Languapps icon on your home screen and open it from there.',
  ],
  'IOS-OTHER': [
    'Tap the Share button (the square with an arrow pointing up). In Chrome it is at the top right, next to the address.',
    'Tap “Add to Home Screen”. If you don’t see it, open this page in Safari instead.',
    'Tap “Add”, then open Languapps from your home screen.',
  ],
  AND: [
    'Tap “Install the app” above.',
    'No button? Tap the ⋮ menu at the top right, then “Install app” or “Add to Home screen”.',
    'Open Languapps from your home screen or app list.',
  ],
  'AND-SAMSUNG': [
    'Tap “Install the app” above.',
    'No button? Tap the ☰ menu at the bottom, then “Add page to” → “Home screen”.',
    'Open Languapps from your home screen.',
  ],
  'AND-FIREFOX': [
    'Tap the ⋮ menu, then “Install” or “Add to Home screen”.',
    'Open Languapps from your home screen.',
  ],
  DESK: [
    'Click “Install the app” above.',
    'No button? Look for the install icon (a screen with a down arrow) at the right end of the address bar.',
    'Languapps opens in its own window and appears with your other programs.',
  ],
  'MAC-SAFARI': [
    'In the menu bar, choose File → “Add to Dock”.',
    'Click “Add”. Languapps opens from the Dock.',
  ],
  'DESK-FIREFOX': [
    'Firefox on a computer can’t install apps. Open this page in Chrome or Edge, or bookmark it.',
  ],
  INAPP: [
    'This page opened inside another app. Tap the ⋯ or ⋮ menu and choose “Open in browser” (Safari on iPhone).',
    'Then follow the steps that appear there.',
  ],
};

export default function InstallPage() {
  const [params] = useSearchParams();
  const [device] = useState(detectDevice);
  const [canPrompt, setCanPrompt] = useState(canPromptInstall());
  const [result, setResult] = useState(null);
  const go = params.get('go');

  useEffect(() => { if (go) rememberLanding(go); }, [go]);
  useEffect(() => onInstallChange(() => setCanPrompt(canPromptInstall())), []);

  const install = async () => setResult(await promptInstall());
  const installed = isStandalone() || result === 'accepted';

  return (
    <div className="install-page">
      <h1>Get the Languapps app</h1>
      <p className="install-lead">It goes on your home screen like any app: no store, nothing to pay, about 10 seconds.</p>

      <div className="install-code" aria-label="Device code">
        <span>{device.code}</span> {device.label}
      </div>

      {installed ? (
        <div className="install-done">
          <p><strong>Done.</strong> Open Languapps from your home screen. You can close this page.</p>
          <Link to={go || '/'} className="install-btn secondary">Continue here instead</Link>
        </div>
      ) : (
        <>
          {canPrompt && (
            <button type="button" className="install-btn" onClick={install}>Install the app</button>
          )}
          {result === 'dismissed' && <p className="install-note">No problem. Tap the button again whenever you’re ready.</p>}
          <ol className="install-steps">
            {(STEPS[device.code] || STEPS.DESK)
              .filter((s) => canPrompt || !s.includes('above'))
              .map((s) => (canPrompt ? s : s.replace(/^No button\? /, '')))
              .map((s, i) => <li key={i}>{s.charAt(0).toUpperCase() + s.slice(1)}</li>)}
          </ol>
        </>
      )}

      <p className="install-help">Stuck? Read the code in the gray box to your teacher.</p>
    </div>
  );
}
