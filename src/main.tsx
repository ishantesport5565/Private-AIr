import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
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
