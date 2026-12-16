import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';
import { trackPageview, trackExitOnce } from './lib/analytics';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Tracking runs after paint so it never competes with rendering.
if (!window.location.pathname.startsWith('/admin')) {
  const start = () => {
    trackPageview();
    trackExitOnce();
  };
  if ('requestIdleCallback' in window) requestIdleCallback(start, { timeout: 2500 });
  else setTimeout(start, 1200);
}
