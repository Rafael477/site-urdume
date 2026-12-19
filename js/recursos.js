import { initTheme } from './theme.js';
import { initMotion } from './motion.js';

export function resolveTabIndex(currentIndex, key, total) {
  if (total <= 0) return 0;
  const safe = Math.max(0, Math.min(total - 1, currentIndex));
  switch (key) {
    case 'ArrowRight':
    case 'ArrowDown':
      return (safe + 1) % total;
    case 'ArrowLeft':
    case 'ArrowUp':
      return (safe - 1 + total) % total;
    case 'Home':
      return 0;
    case 'End':
      return total - 1;
    default:
      return safe;
  }
}

export function initCentralTabs() {
  const tablist = document.getElementById('central-tablist');
  if (!tablist) return;

  const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
  const panels = tabs
    .map((tab) => document.getElementById(tab.getAttribute('aria-controls')))
    .filter(Boolean);

  if (tabs.length === 0 || panels.length !== tabs.length) return;

  const selectTab = (index, moveFocus = false) => {
    const safe = Math.max(0, Math.min(tabs.length - 1, index));
    tabs.forEach((tab, idx) => {
      const selected = idx === safe;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[idx].hidden = !selected;
    });
    if (moveFocus) {
      tabs[safe].focus();
    }
  };

  tablist.hidden = false;
  selectTab(0, false);

  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => selectTab(idx, false));
    tab.addEventListener('keydown', (event) => {
      const next = resolveTabIndex(idx, event.key, tabs.length);
      if (
        event.key === 'ArrowRight' ||
        event.key === 'ArrowLeft' ||
        event.key === 'ArrowDown' ||
        event.key === 'ArrowUp' ||
        event.key === 'Home' ||
        event.key === 'End'
      ) {
        event.preventDefault();
        selectTab(next, true);
      }
    });
  });
}

export function resolveGalleryIndex(currentIndex, delta, total) {
  if (total <= 0) return 0;
  return (((currentIndex + delta) % total) + total) % total;
}

export function initCaptureLightbox() {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;

  const frames = Array.from(document.querySelectorAll('.tab-panel .capture-frame'));
  if (frames.length === 0) return;

  const items = frames
    .map((frame) => {
      const lightImg = frame.querySelector('.capture-img-light');
      const darkImg = frame.querySelector('.capture-img-dark');
      const panel = frame.closest('.tab-panel');
      const heading = panel ? panel.querySelector('h3') : null;
      const title = heading ? heading.textContent.trim() : 'Captura';
      if (!lightImg && !darkImg) return null;
      return {
        frame,
        title,
        lightSrc: lightImg ? lightImg.getAttribute('src') : darkImg.getAttribute('src'),
        darkSrc: darkImg ? darkImg.getAttribute('src') : lightImg.getAttribute('src'),
        lightAlt: lightImg ? lightImg.getAttribute('alt') : title,
        darkAlt: darkImg ? darkImg.getAttribute('alt') : title,
      };
    })
    .filter(Boolean);

  if (items.length === 0) return;

  const overlay = document.createElement('div');
  overlay.className = 'lightbox-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-labelledby', 'lightbox-title');
  overlay.hidden = true;

  overlay.innerHTML = `
    <div class="lightbox-dialog">
      <div class="lightbox-head">
        <div class="lightbox-meta">
          <span id="lightbox-title" class="lightbox-title"></span>
          <span id="lightbox-counter" class="lightbox-counter"></span>
        </div>
        <button id="lightbox-close" class="lightbox-icon-btn" type="button" aria-label="Fechar visualização ampliada" title="Fechar (Esc)">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18"></path>
          </svg>
        </button>
      </div>
      <div class="lightbox-stage">
        <button id="lightbox-prev" class="lightbox-nav-btn lightbox-prev" type="button" aria-label="Imagem anterior" title="Anterior (←)">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M15 5l-7 7 7 7"></path>
          </svg>
        </button>
        <img id="lightbox-img" class="lightbox-img" src="" alt="" width="1440" height="900">
        <button id="lightbox-next" class="lightbox-nav-btn lightbox-next" type="button" aria-label="Próxima imagem" title="Próxima (→)">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M9 5l7 7-7 7"></path>
          </svg>
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);

  const titleEl = overlay.querySelector('#lightbox-title');
  const counterEl = overlay.querySelector('#lightbox-counter');
  const imgEl = overlay.querySelector('#lightbox-img');
  const closeBtn = overlay.querySelector('#lightbox-close');
  const prevBtn = overlay.querySelector('#lightbox-prev');
  const nextBtn = overlay.querySelector('#lightbox-next');

  let currentIndex = 0;
  let lastTrigger = null;
  let touchStartX = null;

  const isDarkTheme = () => {
    const attr = document.documentElement.getAttribute('data-theme');
    if (attr === 'dark') return true;
    if (attr === 'light') return false;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  };

  const renderSlide = (animateSlide = false) => {
    const item = items[currentIndex];
    const dark = isDarkTheme();
    titleEl.textContent = item.title;
    counterEl.textContent = `${currentIndex + 1} de ${items.length}`;
    if (animateSlide) {
      imgEl.classList.remove('is-switching');
      void imgEl.offsetWidth;
      imgEl.classList.add('is-switching');
    }
    imgEl.src = dark ? item.darkSrc : item.lightSrc;
    imgEl.alt = dark ? item.darkAlt : item.lightAlt;
  };

  const openAt = (index, trigger) => {
    currentIndex = resolveGalleryIndex(index, 0, items.length);
    lastTrigger = trigger || null;
    renderSlide(false);
    overlay.hidden = false;
    document.body.classList.add('has-lightbox-open');
    window.requestAnimationFrame(() => {
      overlay.classList.add('is-open');
    });
    closeBtn.focus();
  };

  const close = () => {
    if (overlay.hidden) return;
    overlay.classList.remove('is-open');
    document.body.classList.remove('has-lightbox-open');
    overlay.hidden = true;
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  };

  const step = (delta) => {
    currentIndex = resolveGalleryIndex(currentIndex, delta, items.length);
    renderSlide(true);
  };

  items.forEach((item, idx) => {
    item.frame.classList.add('is-zoomable');
    item.frame.setAttribute('role', 'button');
    item.frame.setAttribute('tabindex', '0');
    item.frame.setAttribute('aria-label', `Ampliar captura de ${item.title}`);
    item.frame.addEventListener('click', () => openAt(idx, item.frame));
    item.frame.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openAt(idx, item.frame);
      }
    });
  });

  closeBtn.addEventListener('click', close);
  prevBtn.addEventListener('click', () => step(-1));
  nextBtn.addEventListener('click', () => step(1));

  overlay.addEventListener('click', (event) => {
    if (event.target === overlay) {
      close();
    }
  });

  overlay.addEventListener(
    'touchstart',
    (event) => {
      const touch = event.touches && event.touches[0];
      touchStartX = touch ? touch.clientX : null;
    },
    { passive: true }
  );

  overlay.addEventListener(
    'touchend',
    (event) => {
      if (touchStartX === null) return;
      const touch = event.changedTouches && event.changedTouches[0];
      if (!touch) return;
      const diff = touch.clientX - touchStartX;
      touchStartX = null;
      if (Math.abs(diff) > 48) {
        step(diff > 0 ? -1 : 1);
      }
    },
    { passive: true }
  );

  document.addEventListener('keydown', (event) => {
    if (overlay.hidden) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      step(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      step(1);
    }
  });

  const themeBtn = document.getElementById('toggle-theme-btn');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      window.setTimeout(() => {
        if (!overlay.hidden) {
          renderSlide(false);
        }
      }, 0);
    });
  }
}

function start() {
  initTheme();
  initMotion();
  initCentralTabs();
  initCaptureLightbox();
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
}
