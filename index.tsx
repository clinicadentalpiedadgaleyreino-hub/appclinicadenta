
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

console.log("SAP_LOG: index.tsx ha sido invocado por el navegador");

try {
  const container = document.getElementById('root');
  if (container) {
    const root = createRoot(container);
    root.render(<App />);
    
    // Señal de éxito para el loader del HTML
    (window as any).DentaSAP_Started = true;
    const loader = document.getElementById('loading-state');
    if (loader) loader.style.display = 'none';
    
    console.log("SAP_LOG: App renderizada.");
  } else {
    console.error("SAP_LOG: No se encontró #root");
  }
} catch (e) {
  console.error("SAP_LOG: Error crítico en render:", e);
  const info = document.getElementById('debug-info');
  if (info) info.innerText += "\nError React: " + (e as Error).message;
}
