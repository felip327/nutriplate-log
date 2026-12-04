import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { defineCustomElements } from '@ionic/pwa-elements/loader';
import './index.css';
import App from './App.jsx';

// Permite usar a webcam pelo plugin de câmera quando o app roda no navegador
defineCustomElements(window);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
