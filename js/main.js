import { initTheme } from './theme.js';
import { initMotion } from './motion.js';

function start() {
  initTheme();
  initMotion();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', start);
} else {
  start();
}
