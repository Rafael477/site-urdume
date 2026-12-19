import { initTheme } from './theme.js';
import { initMotion } from './motion.js';
import { computeLogoTilt } from './hero-logo-3d.js';

export function isValidPackageUrl(url) {
  if (typeof url !== 'string' || !url.startsWith('https://github.com/')) {
    return false;
  }
  const lower = url.toLowerCase();
  if (lower.includes('/archive/') || lower.includes('source code')) {
    return false;
  }
  return /\/releases\/download\/v\d+\.\d+\.\d+\/urdume-v\d+_\d+_\d+\.zip$/.test(url);
}

export async function copyAddress({ text, clipboard, inputEl }) {
  if (clipboard && typeof clipboard.writeText === 'function') {
    try {
      await clipboard.writeText(text);
      return { ok: true, mode: 'clipboard', message: 'Endereço copiado! Cole no seu computador.' };
    } catch {
      /* fallback para seleção manual */
    }
  }

  if (inputEl) {
    if (typeof inputEl.focus === 'function') inputEl.focus();
    if (typeof inputEl.select === 'function') inputEl.select();
  }

  return {
    ok: false,
    mode: 'manual',
    message: 'Cópia automática indisponível. O endereço ficou selecionado para copiar manualmente.',
  };
}

function initCopyControl() {
  const button = document.getElementById('copy-url-btn');
  const label = document.getElementById('copy-url-label');
  const input = document.getElementById('package-url-input');
  const feedback = document.getElementById('copy-url-feedback');
  if (!button || !input || !feedback) return;

  button.addEventListener('click', async () => {
    const result = await copyAddress({
      text: input.value,
      clipboard: navigator.clipboard,
      inputEl: input,
    });
    feedback.textContent = result.message;
    if (label && result.ok) {
      label.textContent = 'Endereço copiado';
    }
  });
}

function initBookCovers3d() {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const stages = Array.from(document.querySelectorAll('[data-book-3d]'));
  if (stages.length === 0) return;

  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  const isMotionDisabled = () =>
    media.matches || document.body.classList.contains('reduced-motion');

  stages.forEach((stage) => {
    const restY = stage.closest('.book-card--alt') ? '6deg' : '-6deg';
    let rafId = null;
    let pendingPoint = null;

    const applyRest = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      pendingPoint = null;
      stage.style.setProperty('--tilt-x', '0deg');
      stage.style.setProperty('--tilt-y', isMotionDisabled() ? '0deg' : restY);
      stage.style.setProperty('--glow-x', '50%');
      stage.style.setProperty('--glow-y', '50%');
      stage.style.setProperty('--glow-opacity', '0.45');
      stage.classList.remove('is-interacting');
    };

    const flushFrame = () => {
      rafId = null;
      if (!pendingPoint || isMotionDisabled()) {
        applyRest();
        return;
      }
      const rect = stage.getBoundingClientRect();
      const { tiltX, tiltY, glowX, glowY } = computeLogoTilt({
        clientX: pendingPoint.x,
        clientY: pendingPoint.y,
        rect,
        maxDeg: 14,
      });
      stage.style.setProperty('--tilt-x', `${tiltX}deg`);
      stage.style.setProperty('--tilt-y', `${tiltY}deg`);
      stage.style.setProperty('--glow-x', `${glowX}%`);
      stage.style.setProperty('--glow-y', `${glowY}%`);
      stage.style.setProperty('--glow-opacity', '0.95');
      stage.classList.add('is-interacting');
    };

    const scheduleUpdate = (clientX, clientY) => {
      if (isMotionDisabled()) {
        applyRest();
        return;
      }
      pendingPoint = { x: clientX, y: clientY };
      if (rafId === null) {
        rafId = window.requestAnimationFrame(flushFrame);
      }
    };

    stage.addEventListener('pointerenter', (event) => {
      scheduleUpdate(event.clientX, event.clientY);
    });
    stage.addEventListener('pointermove', (event) => {
      scheduleUpdate(event.clientX, event.clientY);
    });
    stage.addEventListener(
      'touchmove',
      (event) => {
        const touch = event.touches && event.touches[0];
        if (!touch) return;
        scheduleUpdate(touch.clientX, touch.clientY);
      },
      { passive: true }
    );
    stage.addEventListener('pointerleave', applyRest);
    stage.addEventListener('pointercancel', applyRest);
    stage.addEventListener('touchend', applyRest, { passive: true });
    stage.addEventListener('touchcancel', applyRest, { passive: true });

    const motionBtn = document.getElementById('toggle-motion-btn');
    if (motionBtn) {
      motionBtn.addEventListener('click', () => {
        window.setTimeout(applyRest, 0);
      });
    }

    applyRest();
  });
}

function start() {
  initTheme();
  initMotion();
  initCopyControl();
  initBookCovers3d();
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
}
