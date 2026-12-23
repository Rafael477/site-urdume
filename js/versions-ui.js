import { initTheme } from './theme.js';
import { initMotion } from './motion.js';
import {
  filterAndSortVersions,
  searchVersions,
  formatDatePtBr,
  getHighlights,
} from './versions-core.js';

function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (typeof text === 'string') el.textContent = text;
  return el;
}

function createIcon(name) {
  const icon = createEl('span', 'material-symbols-outlined', name);
  icon.setAttribute('aria-hidden', 'true');
  return icon;
}

function clearElement(el) {
  while (el.firstChild) {
    el.removeChild(el.firstChild);
  }
}

async function fetchVersions() {
  const response = await fetch('data/versions.json', { cache: 'no-cache' });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  const payload = await response.json();
  const list = filterAndSortVersions(payload && payload.versoes);
  if (list.length === 0) {
    throw new Error('Nenhuma versão válida encontrada');
  }
  return list;
}

function buildVersionNode(entry, isLatest) {
  const details = createEl('details', isLatest ? 'version-item is-latest' : 'version-item');
  if (isLatest) details.open = true;

  const summary = createEl('summary', 'version-summary');
  const head = createEl('div', 'version-head');
  head.appendChild(createEl('span', 'version-number', `v${entry.numero}`));
  head.appendChild(createEl('span', 'version-date', formatDatePtBr(entry.data)));
  if (isLatest) {
    head.appendChild(createEl('span', 'pill-badge', 'Mais recente'));
  }
  summary.appendChild(head);

  const toggleHint = createEl('span', 'version-toggle-label');
  toggleHint.appendChild(createIcon('expand_more'));
  toggleHint.appendChild(createEl('span', '', 'Ver mudanças'));
  summary.appendChild(toggleHint);
  details.appendChild(summary);

  const body = createEl('div', 'version-body');
  const groups = createEl('div', 'changes-groups');
  const sections = [
    { key: 'adicionado', label: 'Adicionado' },
    { key: 'alterado', label: 'Alterado' },
    { key: 'corrigido', label: 'Corrigido' },
  ];

  sections.forEach(({ key, label }) => {
    const items = entry.mudancas[key];
    if (!items || items.length === 0) return;
    const group = createEl('div', 'change-group');
    group.appendChild(createEl('h3', '', label));
    const list = createEl('ul');
    items.forEach((text) => {
      list.appendChild(createEl('li', '', text));
    });
    group.appendChild(list);
    groups.appendChild(group);
  });
  body.appendChild(groups);

  const actions = createEl('div', 'version-actions');
  if (entry.pacote) {
    const pkgLink = createEl('a', 'btn btn-primary');
    pkgLink.href = entry.pacote;
    pkgLink.appendChild(createIcon('download'));
    pkgLink.appendChild(createEl('span', '', `Baixar pacote v${entry.numero}`));
    actions.appendChild(pkgLink);
  }

  if (entry.manual) {
    const manualLink = createEl('a', 'btn btn-secondary');
    manualLink.href = entry.manual;
    manualLink.target = '_blank';
    manualLink.rel = 'noopener noreferrer';
    manualLink.appendChild(createIcon('menu_book'));
    manualLink.appendChild(createEl('span', '', 'Baixar manual (PDF)'));
    actions.appendChild(manualLink);
  }

  if (!entry.pacote && !entry.manual) {
    actions.appendChild(
      createEl(
        'p',
        'version-download-unavailable',
        'Downloads temporariamente indisponíveis para esta versão.'
      )
    );
  }

  body.appendChild(actions);
  details.appendChild(body);
  return details;
}

function hydrateVersionsPage(versions) {
  const timeline = document.getElementById('versions-timeline');
  const errorBox = document.getElementById('versions-error');
  const emptyBox = document.getElementById('versions-empty');
  const searchInput = document.getElementById('versions-search');
  const countLabel = document.getElementById('versions-count');
  const resetBtn = document.getElementById('versions-reset-btn');
  if (!timeline) return;

  if (errorBox) errorBox.hidden = true;

  const render = (query) => {
    const filtered = searchVersions(versions, query);
    clearElement(timeline);
    if (filtered.length === 0) {
      if (emptyBox) emptyBox.hidden = false;
      if (countLabel) countLabel.textContent = '0 versões encontradas';
      return;
    }
    if (emptyBox) emptyBox.hidden = true;
    const latestNumber = versions[0].numero;
    filtered.forEach((entry) => {
      timeline.appendChild(buildVersionNode(entry, entry.numero === latestNumber));
    });
    if (countLabel) {
      const noun = filtered.length === 1 ? 'versão exibida' : 'versões exibidas';
      countLabel.textContent = `${filtered.length} ${noun}`;
    }
  };

  render('');

  if (searchInput) {
    searchInput.addEventListener('input', () => render(searchInput.value));
  }
  if (resetBtn && searchInput) {
    resetBtn.addEventListener('click', () => {
      searchInput.value = '';
      render('');
      searchInput.focus();
    });
  }
}

function showVersionsError() {
  const errorBox = document.getElementById('versions-error');
  const timeline = document.getElementById('versions-timeline');
  if (timeline) clearElement(timeline);
  if (errorBox) errorBox.hidden = false;

  const homeFallback = document.getElementById('latest-release-fallback');
  if (homeFallback) homeFallback.hidden = false;
}

function hydrateHomePage(latest) {
  const badgeText = document.getElementById('hero-version-text');
  if (badgeText) {
    badgeText.textContent = `v${latest.numero} · ver versões`;
  }

  const card = document.getElementById('latest-release-card');
  const versionBadge = document.getElementById('latest-release-version');
  const dateBadge = document.getElementById('latest-release-date');
  const list = document.getElementById('latest-release-list');
  if (!card || !list) return;

  if (versionBadge) versionBadge.textContent = `v${latest.numero}`;
  if (dateBadge) dateBadge.textContent = formatDatePtBr(latest.data);

  clearElement(list);
  getHighlights(latest, 3).forEach(({ label, text }) => {
    const li = createEl('li');
    li.appendChild(createEl('strong', '', `${label}: `));
    li.appendChild(document.createTextNode(text));
    list.appendChild(li);
  });
  card.hidden = false;
}

function hydrateDocsPage(latest) {
  const badge = document.getElementById('package-version-badge');
  const title = document.getElementById('package-title');
  const downloadLink = document.getElementById('package-download-link');
  const downloadLabel = document.getElementById('package-download-label');
  const urlInput = document.getElementById('package-url-input');
  const mobileAlert = document.getElementById('mobile-package-alert');
  const manualLink = document.getElementById('manual-download-link');
  const manualVersion = document.getElementById('manual-version-value');

  if (badge) badge.textContent = `Versão v${latest.numero}`;
  if (title && latest.pacote) {
    const filename = latest.pacote.split('/').pop();
    if (filename) title.textContent = filename;
  } else if (title) {
    title.textContent = 'Pacote temporariamente indisponível';
  }
  if (downloadLink) {
    if (latest.pacote) {
      downloadLink.href = latest.pacote;
      downloadLink.classList.remove('btn-disabled');
      downloadLink.removeAttribute('aria-disabled');
    } else {
      downloadLink.removeAttribute('href');
      downloadLink.classList.add('btn-disabled');
      downloadLink.setAttribute('aria-disabled', 'true');
    }
  }
  if (downloadLabel) {
    downloadLabel.textContent = latest.pacote
      ? `Baixar pacote v${latest.numero}`
      : 'Download indisponível no momento';
  }
  if (urlInput && latest.pacote) urlInput.value = latest.pacote;
  if (mobileAlert) mobileAlert.hidden = !latest.pacote;
  if (manualLink) {
    if (latest.manual) {
      manualLink.href = latest.manual;
      manualLink.classList.remove('btn-disabled');
      manualLink.removeAttribute('aria-disabled');
      manualLink.querySelector('span:last-child').textContent = 'Baixar manual (PDF)';
    } else {
      manualLink.removeAttribute('href');
      manualLink.classList.add('btn-disabled');
      manualLink.setAttribute('aria-disabled', 'true');
      manualLink.querySelector('span:last-child').textContent = 'Manual indisponível no momento';
    }
  }
  if (manualVersion) manualVersion.textContent = `v${latest.numero}`;
}

export async function initVersions() {
  try {
    const versions = await fetchVersions();
    const latest = versions[0];
    hydrateVersionsPage(versions);
    hydrateHomePage(latest);
    hydrateDocsPage(latest);
  } catch {
    showVersionsError();
  }
}

function start() {
  if (document.getElementById('versions-timeline')) {
    initTheme();
    initMotion();
  }
  initVersions();
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
}
