//index.js
import './firebaseInit'
import './utils/installPrompt'; // catch the install offer before React draws
import React from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import * as serviceWorkerRegistration from './serviceWorkerRegistration';


const container = document.getElementById('root');
const root = createRoot(container);

root.render(
  <App />
);

// Installable app + offline support (production builds only, so local
// development never serves stale cached files)
if (process.env.NODE_ENV === 'production') {
  serviceWorkerRegistration.register();
}
