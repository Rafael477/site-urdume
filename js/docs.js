import { initTheme } from './theme.js';
import { initMotion } from './motion.js';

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

function start() {
  initTheme();
  initMotion();
  initCopyControl();
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
}
