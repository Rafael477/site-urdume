import { initTheme } from './theme.js';
import { initMotion } from './motion.js';
import { initHeroLogo3d } from './hero-logo-3d.js';

function start() {
  initTheme();
  initMotion();
  initHeroLogo3d();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', start);
} else {
  start();
}
