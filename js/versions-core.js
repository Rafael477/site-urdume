const SEMVER_RE = /^(\d+)\.(\d+)\.(\d+)$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export const RELEASES_FALLBACK_URL =
  'https://github.com/gustavoguanabara/urdume/releases';

export function parseSemver(version) {
  if (typeof version !== 'string') return null;
  const match = SEMVER_RE.exec(version.trim());
  if (!match) return null;
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

export function compareSemverDesc(a, b) {
  const pa = parseSemver(a);
  const pb = parseSemver(b);
  if (!pa && !pb) return 0;
  if (!pa) return 1;
  if (!pb) return -1;
  for (let i = 0; i < 3; i += 1) {
    if (pb[i] !== pa[i]) return pb[i] - pa[i];
  }
  return 0;
}

export function isOfficialPackageUrl(url) {
  if (typeof url !== 'string' || !url.startsWith('https://github.com/')) {
    return false;
  }
  const lower = url.toLowerCase();
  if (lower.includes('/archive/') || lower.includes('source code')) {
    return false;
  }
  return /\/releases\/download\/v\d+\.\d+\.\d+\/urdume-v\d+_\d+_\d+\.zip$/.test(url);
}

export function isValidVersionEntry(entry) {
  if (!entry || typeof entry !== 'object') return false;
  if (!parseSemver(entry.numero)) return false;
  if (typeof entry.data !== 'string' || !DATE_RE.test(entry.data.trim())) return false;
  if (!isOfficialPackageUrl(entry.pacote)) return false;
  const numLower = entry.numero.toLowerCase();
  if (numLower.includes('não lançado') || numLower.includes('nao lancado')) {
    return false;
  }
  return true;
}

export function normalizeChanges(mudancas) {
  const src = mudancas && typeof mudancas === 'object' ? mudancas : {};
  const cleanList = (value) =>
    Array.isArray(value)
      ? value.filter((item) => typeof item === 'string' && item.trim().length > 0)
      : [];
  return {
    adicionado: cleanList(src.adicionado),
    alterado: cleanList(src.alterado),
    corrigido: cleanList(src.corrigido),
  };
}

export function filterAndSortVersions(rawList) {
  if (!Array.isArray(rawList)) return [];
  return rawList
    .filter(isValidVersionEntry)
    .map((entry) => ({
      numero: entry.numero.trim(),
      data: entry.data.trim(),
      pacote: entry.pacote.trim(),
      manual:
        typeof entry.manual === 'string' && entry.manual.startsWith('https://')
          ? entry.manual.trim()
          : null,
      mudancas: normalizeChanges(entry.mudancas),
    }))
    .sort((a, b) => compareSemverDesc(a.numero, b.numero));
}

export function searchVersions(versions, query) {
  if (!Array.isArray(versions)) return [];
  const term = typeof query === 'string' ? query.trim().toLowerCase() : '';
  if (!term) return versions;
  return versions.filter((entry) => {
    const haystack = [
      entry.numero,
      entry.data,
      ...entry.mudancas.adicionado,
      ...entry.mudancas.alterado,
      ...entry.mudancas.corrigido,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(term);
  });
}

export function formatDatePtBr(isoDate) {
  if (typeof isoDate !== 'string' || !DATE_RE.test(isoDate)) return isoDate || '';
  const [year, month, day] = isoDate.split('-');
  return `${day}/${month}/${year}`;
}

export function getHighlights(entry, limit = 3) {
  if (!entry || !entry.mudancas) return [];
  const combined = [
    ...entry.mudancas.adicionado.map((text) => ({ label: 'Adicionado', text })),
    ...entry.mudancas.alterado.map((text) => ({ label: 'Alterado', text })),
    ...entry.mudancas.corrigido.map((text) => ({ label: 'Corrigido', text })),
  ];
  return combined.slice(0, limit);
}
