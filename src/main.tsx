import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/archivo/700.css';
import '@fontsource/archivo/900.css';
import '@fontsource/manrope/300.css';
import '@fontsource/manrope/400.css';
import '@fontsource/manrope/600.css';
import '@fontsource/manrope/700.css';
import { App } from './App';
import './index.css';
import { installAirlockNetworkMonitor } from './utils/airlockMonitor';

// Arm runtime zero-network guards before React mounts
installAirlockNetworkMonitor();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
