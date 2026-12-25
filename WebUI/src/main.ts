// ABDAxionikVS — main.ts (fachada < 20 L, 0 #hex/rgb)

import '@abdsynths/shared/styles/components/unit-kit.css';
import './style.css';
import { bootstrapAxionikApp } from './app/main-app-bootstrap.js';

export { bootstrapAxionikApp };

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => void bootstrapAxionikApp());
  } else {
    void bootstrapAxionikApp();
  }
}
