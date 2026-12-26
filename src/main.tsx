import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

const rootEl = document.getElementById('root');
if (!rootEl) throw new Error('عنصر ریشه یافت نشد');

createRoot(rootEl).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
