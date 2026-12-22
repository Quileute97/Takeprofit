import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';

// Auto-recover once if a lazy JS/CSS chunk hash changed after a new Cloudflare deployment
if (typeof window !== 'undefined') {
  window.addEventListener('vite:preloadError', (event) => {
    event.preventDefault();
    try {
      const last = Number(sessionStorage.getItem('tp_chunk_reload_ts') || '0');
      if (Date.now() - last > 15000) {
        sessionStorage.setItem('tp_chunk_reload_ts', String(Date.now()));
        const url = new URL(window.location.href);
        url.searchParams.set('_v', String(Date.now()));
        window.location.replace(url.toString());
      }
    } catch {
      window.location.reload();
    }
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
