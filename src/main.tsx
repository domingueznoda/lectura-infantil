import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

// Purge legacy CacheFirst audio cache so updated pronunciation WAVs take effect immediately
if (typeof window !== 'undefined' && 'caches' in window) {
  void window.caches.delete('sonidomapa-media-cache');
}

if (import.meta.env.DEV) {
  // Unregister any leftover dev Service Worker so preview always serves fresh audio
  if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
    void navigator.serviceWorker.getRegistrations().then((regs) => {
      regs.forEach((reg) => void reg.unregister());
    });
  }
} else {
  registerSW({ immediate: true });
}

createRoot(document.getElementById('root')!).render(<App />);
