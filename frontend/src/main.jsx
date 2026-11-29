import {createRoot} from 'react-dom/client';
import App from './App.jsx';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import './index.css';

// Tier 1 Google Maps Platform Quota & Auth Failure Defense
window.gm_authFailure = () => {
  window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
};

const origError = console.error;
console.error = (...args) => {
  origError.apply(console, args);
  try {
    const msg = args
      .map((a) => {
        try {
          return typeof a === 'string' ? a : String(a);
        } catch {
          return '';
        }
      })
      .join(' ');
    if (msg.includes('OverQuotaMapError') || msg.includes('QuotaExceededError')) {
      window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
    }
  } catch {
    // Never allow console.error inspection to throw
  }
};

createRoot(document.getElementById('root')).render(
  <ErrorBoundary fallbackTitle="LPU Merit360 Application Recovery">
    <App />
  </ErrorBoundary>
);

