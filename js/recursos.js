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

function start() {
  initTheme();
  initMotion();
  initCentralTabs();
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
}
