export const CONVERSATION_STEPS = 3;
export const CONVERSATION_STEP_MS = 4000;
export const CONVERSATION_MAX_MS = 20000;
export const TOTAL_CONVERSATION_MS = CONVERSATION_STEPS * CONVERSATION_STEP_MS;
export const LOOM_STAGES = 6;

export function shouldReduceMotion({ prefersReduced, manualPaused }) {
  return Boolean(prefersReduced || manualPaused);
}

export function getConversationVisibility({ activeStep, reduced, showFull }) {
  if (reduced || showFull) {
    return Array.from({ length: CONVERSATION_STEPS }, () => true);
  }
  const safeStep = Math.max(1, Math.min(CONVERSATION_STEPS, activeStep));
  return Array.from({ length: CONVERSATION_STEPS }, (_, idx) => idx + 1 <= safeStep);
}

export function nextConversationState(state, action) {
  switch (action) {
    case 'PAUSE':
      return { ...state, paused: true };
    case 'RESUME':
      return { ...state, paused: false, showFull: false };
    case 'REPLAY':
      return { activeStep: 1, paused: false, showFull: false };
    case 'SHOW_FULL':
      return { activeStep: CONVERSATION_STEPS, paused: true, showFull: true };
    case 'TICK': {
      if (state.paused || state.showFull) return state;
      if (state.activeStep >= CONVERSATION_STEPS) {
        return { ...state, paused: true, showFull: true };
      }
      return { ...state, activeStep: state.activeStep + 1 };
    }
    default:
      return state;
  }
}

export function computeReadingScale(scrollTop, maxScroll) {
  if (maxScroll <= 0) return 1;
  const ratio = scrollTop / maxScroll;
  return Math.max(0.05, Math.min(1, ratio));
}

export function initMotion() {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;

  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  let globalPaused = media.matches;
  let convState = {
    activeStep: CONVERSATION_STEPS,
    paused: true,
    showFull: true,
  };
  let timerId = null;

  const globalBtn = document.getElementById('toggle-motion-btn');
  const globalIcon = document.getElementById('motion-icon');
  const globalLabel = document.getElementById('motion-label');
  const termPauseBtn = document.getElementById('term-pause-btn');
  const termPauseIcon = document.getElementById('term-pause-icon');
  const termPauseLabel = document.getElementById('term-pause-label');
  const termReplayBtn = document.getElementById('term-replay-btn');
  const termFullBtn = document.getElementById('term-full-btn');
  const termStatus = document.getElementById('terminal-status');
  const stepEls = Array.from(document.querySelectorAll('[data-term-step]'));
  const stageButtons = Array.from(document.querySelectorAll('.stage-card'));
  const weftBands = Array.from(document.querySelectorAll('.weft-band'));
  const stageBadge = document.getElementById('loom-stage-badge');
  const readingFill = document.getElementById('reading-fill');

  const clearTimer = () => {
    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }
  };

  const renderConversation = () => {
    const reduced = shouldReduceMotion({
      prefersReduced: media.matches,
      manualPaused: globalPaused,
    });
    const visible = getConversationVisibility({
      activeStep: convState.activeStep,
      reduced,
      showFull: convState.showFull,
    });
    stepEls.forEach((el, idx) => {
      el.classList.toggle('is-dim', !visible[idx]);
    });

    if (termPauseBtn && termPauseIcon && termPauseLabel) {
      termPauseBtn.setAttribute('aria-pressed', String(convState.paused));
      termPauseIcon.textContent = convState.paused ? 'replay' : 'pause';
      termPauseLabel.textContent = convState.paused ? 'Continuar' : 'Pausar';
    }

    if (termStatus) {
      if (reduced) {
        termStatus.textContent = 'Movimento pausado: texto completo exibido.';
      } else if (convState.showFull) {
        termStatus.textContent =
          'Texto completo exibido. Use Repetir para acompanhar passo a passo.';
      } else if (convState.paused) {
        termStatus.textContent = `Conversa pausada na etapa ${convState.activeStep} de ${CONVERSATION_STEPS}.`;
      } else {
        termStatus.textContent = `Reproduzindo etapa ${convState.activeStep} de ${CONVERSATION_STEPS} (até 20 segundos).`;
      }
    }
  };

  const startTimer = () => {
    clearTimer();
    const reduced = shouldReduceMotion({
      prefersReduced: media.matches,
      manualPaused: globalPaused,
    });
    if (reduced || convState.paused || convState.showFull) return;

    timerId = window.setInterval(() => {
      convState = nextConversationState(convState, 'TICK');
      renderConversation();
      if (convState.paused || convState.showFull) {
        clearTimer();
      }
    }, CONVERSATION_STEP_MS);
  };

  const setActiveStage = (stageNumber) => {
    const safeStage = Math.max(1, Math.min(LOOM_STAGES, stageNumber));
    stageButtons.forEach((btn) => {
      const btnStage = Number(btn.getAttribute('data-stage'));
      const active = btnStage === safeStage;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    weftBands.forEach((band) => {
      const bandNum = Number(band.getAttribute('data-band'));
      band.classList.toggle('is-woven', globalPaused || media.matches || bandNum <= safeStage);
      band.classList.toggle('is-current', bandNum === safeStage);
    });
    if (stageBadge) {
      stageBadge.textContent = `Etapa ${safeStage} de ${LOOM_STAGES}`;
    }
  };

  const syncGlobalButton = (paused) => {
    if (globalBtn && globalIcon && globalLabel) {
      const label = paused ? 'Retomar animações' : 'Pausar animações';
      globalBtn.setAttribute('aria-pressed', String(paused));
      globalBtn.setAttribute('aria-label', label);
      globalBtn.setAttribute('title', label);
      globalIcon.textContent = paused ? 'replay' : 'pause_circle';
      globalLabel.textContent = label;
    }
  };

  const applyGlobalMotion = (paused) => {
    globalPaused = paused;
    document.body.classList.toggle('reduced-motion', paused);
    syncGlobalButton(paused);
    if (paused) {
      clearTimer();
      convState = nextConversationState(convState, 'SHOW_FULL');
      setActiveStage(LOOM_STAGES);
    }
    renderConversation();
  };

  const updateReadingBar = () => {
    if (!readingFill) return;
    const maxScroll =
      document.documentElement.scrollHeight - window.innerHeight;
    const scale = globalPaused || media.matches
      ? 1
      : computeReadingScale(window.scrollY, maxScroll);
    readingFill.style.transform = `scaleX(${scale})`;
  };

  if (globalBtn) {
    globalBtn.addEventListener('click', () => {
      applyGlobalMotion(!globalPaused);
      updateReadingBar();
    });
  }

  if (termPauseBtn) {
    termPauseBtn.addEventListener('click', () => {
      if (convState.paused) {
        globalPaused = false;
        document.body.classList.remove('reduced-motion');
        syncGlobalButton(false);
        if (convState.showFull) {
          convState = nextConversationState(convState, 'REPLAY');
        } else {
          convState = nextConversationState(convState, 'RESUME');
        }
        renderConversation();
        startTimer();
      } else {
        convState = nextConversationState(convState, 'PAUSE');
        clearTimer();
        renderConversation();
      }
    });
  }

  if (termReplayBtn) {
    termReplayBtn.addEventListener('click', () => {
      globalPaused = false;
      document.body.classList.remove('reduced-motion');
      syncGlobalButton(false);
      convState = nextConversationState(convState, 'REPLAY');
      renderConversation();
      startTimer();
    });
  }

  if (termFullBtn) {
    termFullBtn.addEventListener('click', () => {
      clearTimer();
      convState = nextConversationState(convState, 'SHOW_FULL');
      renderConversation();
    });
  }

  stageButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      setActiveStage(Number(btn.getAttribute('data-stage')));
    });
  });

  weftBands.forEach((band) => {
    const activateFromBand = () => {
      setActiveStage(Number(band.getAttribute('data-band')));
    };
    band.addEventListener('pointerenter', activateFromBand);
    band.addEventListener('click', activateFromBand);
    band.addEventListener('touchstart', activateFromBand, { passive: true });
  });

  if (typeof window.IntersectionObserver === 'function') {
    const observer = new window.IntersectionObserver(
      (entries) => {
        if (globalPaused || media.matches) return;
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveStage(Number(visible[0].target.getAttribute('data-stage')));
        }
      },
      {
        rootMargin: '-35% 0px -35% 0px',
        threshold: [0.1, 0.5],
      }
    );
    stageButtons.forEach((btn) => observer.observe(btn));
  }

  window.addEventListener('scroll', updateReadingBar, { passive: true });

  if (typeof media.addEventListener === 'function') {
    media.addEventListener('change', (event) => {
      applyGlobalMotion(event.matches);
      updateReadingBar();
    });
  }

  applyGlobalMotion(globalPaused);
  setActiveStage(LOOM_STAGES);
  updateReadingBar();
}
