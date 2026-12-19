export const MAX_TILT_DEG = 16;

export function computeLogoTilt({ clientX, clientY, rect, maxDeg = MAX_TILT_DEG }) {
  if (!rect || rect.width <= 0 || rect.height <= 0) {
    return { tiltX: 0, tiltY: 0, glowX: 50, glowY: 50 };
  }

  const rawX = (clientX - rect.left) / rect.width;
  const rawY = (clientY - rect.top) / rect.height;
  const normX = Math.max(0, Math.min(1, rawX));
  const normY = Math.max(0, Math.min(1, rawY));

  const centeredX = normX - 0.5;
  const centeredY = normY - 0.5;

  const tiltX = Number((-centeredY * 2 * maxDeg).toFixed(2));
  const tiltY = Number((centeredX * 2 * maxDeg).toFixed(2));
  const glowX = Number((normX * 100).toFixed(1));
  const glowY = Number((normY * 100).toFixed(1));

  return { tiltX, tiltY, glowX, glowY };
}

export function initHeroLogo3d() {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;

  const stage = document.getElementById('hero-logo-3d');
  if (!stage) return;

  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  let rafId = null;
  let pendingPoint = null;

  const isMotionDisabled = () =>
    media.matches || document.body.classList.contains('reduced-motion');

  const applyRest = () => {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    pendingPoint = null;
    stage.style.setProperty('--tilt-x', '0deg');
    stage.style.setProperty('--tilt-y', '0deg');
    stage.style.setProperty('--glow-x', '50%');
    stage.style.setProperty('--glow-y', '50%');
    stage.style.setProperty('--glow-opacity', '0.55');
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

  const globalMotionBtn = document.getElementById('toggle-motion-btn');
  if (globalMotionBtn) {
    globalMotionBtn.addEventListener('click', () => {
      window.setTimeout(() => {
        if (isMotionDisabled()) {
          applyRest();
        }
      }, 0);
    });
  }

  if (typeof media.addEventListener === 'function') {
    media.addEventListener('change', () => {
      if (media.matches) {
        applyRest();
      }
    });
  }

  applyRest();
}
