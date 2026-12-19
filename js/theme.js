export const THEME_KEY = 'urdume-tema';

export function resolveInitialTheme({ savedTheme, prefersDark }) {
  if (savedTheme === 'light' || savedTheme === 'dark') {
    return savedTheme;
  }
  return prefersDark ? 'dark' : 'light';
}

export function toggleTheme(currentTheme) {
  return currentTheme === 'dark' ? 'light' : 'dark';
}

export function readSavedTheme(storage) {
  try {
    const value = storage ? storage.getItem(THEME_KEY) : null;
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
}

export function saveTheme(storage, theme) {
  if (theme !== 'light' && theme !== 'dark') {
    return false;
  }
  try {
    if (storage) {
      storage.setItem(THEME_KEY, theme);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

function updateThemeButton(theme) {
  const button = document.getElementById('toggle-theme-btn');
  const icon = document.getElementById('theme-icon');
  const label = document.getElementById('theme-label');
  if (!button || !icon || !label) return;

  const isDark = theme === 'dark';
  const ariaLabel = isDark ? 'Mudar para fundo claro' : 'Mudar para fundo escuro';
  label.textContent = isDark ? 'Claro' : 'Escuro';
  icon.textContent = isDark ? 'lightbulb' : 'dark_mode';
  button.setAttribute('aria-pressed', String(isDark));
  button.setAttribute('aria-label', ariaLabel);
  button.setAttribute('title', ariaLabel);
}

export function initTheme() {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;

  const storage = window.localStorage;
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  let current = resolveInitialTheme({
    savedTheme: readSavedTheme(storage),
    prefersDark: media.matches,
  });

  const apply = (theme, persist = false) => {
    current = theme;
    document.documentElement.setAttribute('data-theme', theme);
    if (persist) {
      saveTheme(storage, theme);
    }
    updateThemeButton(theme);
  };

  apply(current, false);

  const button = document.getElementById('toggle-theme-btn');
  if (button) {
    button.addEventListener('click', () => {
      apply(toggleTheme(current), true);
    });
  }

  if (typeof media.addEventListener === 'function') {
    media.addEventListener('change', (event) => {
      if (!readSavedTheme(storage)) {
        apply(event.matches ? 'dark' : 'light', false);
      }
    });
  }
}
