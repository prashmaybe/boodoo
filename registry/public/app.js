// Shared UI helpers (theme toggle + mobile nav + copy buttons)
(function initSharedUI() {
  const THEME_KEY = 'boodoo-registry-theme';
  const themeToggle = document.getElementById('theme-toggle');

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-boodoo-theme', theme);
    if (themeToggle) {
      const icon = themeToggle.querySelector('i');
      if (icon) {
        icon.className = theme === 'dark' ? 'hi-sun' : 'hi-moon';
      }
      themeToggle.setAttribute(
        'aria-label',
        theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
      );
      themeToggle.setAttribute('title', theme === 'dark' ? 'Light mode' : 'Dark mode');
    }
  }

  let savedTheme = null;
  try {
    savedTheme = localStorage.getItem(THEME_KEY);
  } catch {}
  const initialTheme =
    savedTheme === 'dark' || savedTheme === 'light'
      ? savedTheme
      : window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
  applyTheme(initialTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-boodoo-theme') || 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {}
    });
  }

  const navToggle = document.getElementById('nav-toggle');
  const navLinks = document.getElementById('nav-links');

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });
  }

  document.addEventListener('click', async (event) => {
    const btn = event.target.closest('[data-copy]');
    if (!btn) return;
    const text = btn.getAttribute('data-copy');
    if (!text) return;

    const original = btn.textContent;
    try {
      await navigator.clipboard.writeText(text);
      btn.textContent = 'Copied!';
    } catch {
      btn.textContent = 'Failed';
    }
    setTimeout(() => {
      btn.textContent = original;
    }, 1500);
  });
})();

// Catalog page logic (runs only when #filter-form is present)
const form = document.getElementById('filter-form');
const grid = document.getElementById('results-grid');
const resultCount = document.getElementById('result-count');
const statTotal = document.getElementById('stat-total');
const statCore = document.getElementById('stat-core');
const statStatus = document.getElementById('stat-status');

if (statCore && Array.isArray(window.BOODOO_CORE_CATALOG)) {
  statCore.textContent = String(window.BOODOO_CORE_CATALOG.length);
}
const layerSelect = document.getElementById('layer-select');
const clearBtn = document.getElementById('clear-filters');
const pillButtons = document.querySelectorAll('.reg-pill[data-layer]');
const sourcePillButtons = document.querySelectorAll('.reg-pill[data-source]');
let activeSource = '';
let cachedApiItems = [];

const API_BASE = (
  window.__ENV__?.BOODOO_API_URL ||
  window.BOODOO_API_URL ||
  'https://api.boodooframework.com'
).replace(/\/+$/, '');

function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function updateActivePill(layerValue) {
  pillButtons.forEach((pill) => {
    const isActive = (pill.getAttribute('data-layer') || '') === (layerValue || '');
    pill.classList.toggle('is-active', isActive);
    pill.setAttribute('aria-pressed', String(isActive));
  });
}

function renderEmpty(message) {
  if (!grid) return;
  grid.textContent = '';
  if (resultCount) resultCount.textContent = '0 components shown';
  const col = createEl('div', 'col-12');
  const card = createEl('div', 'reg-card');
  const body = createEl('div', 'card-body p-2 text-center');
  body.appendChild(createEl('p', 'text-muted mb-1', message));
  const link = createEl('a', 'btn btn-outline-primary btn-sm', 'Read Publishing Guide');
  link.href = '/registry/how-to.html';
  body.appendChild(link);
  card.appendChild(body);
  col.appendChild(card);
  grid.appendChild(col);
}

function updateActiveSourcePill(sourceValue) {
  activeSource = sourceValue || '';
  sourcePillButtons.forEach((pill) => {
    const isActive = (pill.getAttribute('data-source') || '') === activeSource;
    pill.classList.toggle('is-active', isActive);
    pill.setAttribute('aria-pressed', String(isActive));
  });
}

function buildCoreComponentCard(item) {
  const card = createEl('div', 'reg-card');
  const body = createEl('div', 'card-body p-1 d-flex flex-column gap-0.5');

  const header = createEl('div', 'd-flex justify-content-between align-items-start gap-0.5');
  const titleLink = createEl(
    'a',
    'fs-lg fw-semibold text-decoration-none',
    item.title || item.name
  );
  titleLink.href = item.docsUrl;
  titleLink.target = '_blank';
  titleLink.rel = 'noopener';
  header.appendChild(titleLink);
  const badges = createEl('div', 'd-flex align-items-center gap-0.5');
  badges.appendChild(createEl('span', 'badge bg-info-subtle text-info', 'Core'));
  badges.appendChild(createEl('span', 'badge bg-primary-subtle text-primary', item.layer));
  header.appendChild(badges);
  body.appendChild(header);

  body.appendChild(
    createEl('p', 'text-muted fs-sm mb-0', item.description || 'Built into BooDoo Core.')
  );

  const stacksRow = createEl('div', 'd-flex flex-wrap gap-0.5 mt-0.5');
  for (const s of item.stacks || []) {
    stacksRow.appendChild(createEl('span', 'badge bg-secondary-subtle', s));
  }
  body.appendChild(stacksRow);

  const coreSlug = (item.slug || item.name || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const installCmd = item.installCmd || (coreSlug ? `npx create-boodoo add ${coreSlug}` : 'npm install boodoo');
  const cmdBox = createEl('div', 'reg-cmd-box mt-auto');
  cmdBox.appendChild(createEl('code', '', installCmd));
  const copyBtn = createEl('button', 'reg-copy-btn', 'Copy');
  copyBtn.type = 'button';
  copyBtn.setAttribute('data-copy', installCmd);
  copyBtn.setAttribute('aria-label', `Copy install command for ${item.name}`);
  cmdBox.appendChild(copyBtn);
  body.appendChild(cmdBox);

  const footer = createEl(
    'div',
    'd-flex justify-content-between align-items-center pt-0.5 gap-0.5'
  );
  footer.appendChild(createEl('span', 'text-muted fs-xs', 'Included in boodoo core'));
  const docsLink = createEl('a', 'btn btn-sm btn-outline-primary', 'View Docs');
  docsLink.href = item.docsUrl;
  docsLink.target = '_blank';
  docsLink.rel = 'noopener';
  footer.appendChild(docsLink);
  body.appendChild(footer);

  card.appendChild(body);
  return card;
}

function buildComponentCard(item) {
  if (item.source === 'core') {
    return buildCoreComponentCard(item);
  }
  const card = createEl('div', 'reg-card');
  const body = createEl('div', 'card-body p-1 d-flex flex-column gap-0.5');

  const header = createEl('div', 'd-flex justify-content-between align-items-start gap-0.5');
  const titleLink = createEl('a', 'fs-lg fw-semibold text-decoration-none', item.name);
  titleLink.href = `/registry/component.html?name=${encodeURIComponent(item.name)}`;
  header.appendChild(titleLink);
  const badges = createEl('div', 'd-flex align-items-center gap-0.5');
  badges.appendChild(createEl('span', 'badge bg-success-subtle text-success', 'Registry'));
  badges.appendChild(createEl('span', 'badge bg-primary-subtle text-primary', item.layer));
  header.appendChild(badges);
  body.appendChild(header);

  body.appendChild(
    createEl('p', 'text-muted fs-sm mb-0', item.description || 'No description provided.')
  );

  if (Array.isArray(item.composes) && item.composes.length > 0) {
    const composesRow = createEl('div', 'd-flex flex-wrap align-items-center gap-0.5');
    composesRow.appendChild(createEl('span', 'text-muted fs-xs', 'Composes:'));
    for (const coreName of item.composes) {
      composesRow.appendChild(createEl('span', 'badge bg-info-subtle text-info', coreName));
    }
    body.appendChild(composesRow);
  }

  const stacksRow = createEl('div', 'd-flex flex-wrap gap-0.5 mt-0.5');
  for (const s of item.stacks || []) {
    stacksRow.appendChild(createEl('span', 'badge bg-secondary-subtle', s));
  }
  body.appendChild(stacksRow);

  const installCmd = `npx create-boodoo add ${item.name}`;
  const cmdBox = createEl('div', 'reg-cmd-box mt-auto');
  cmdBox.appendChild(createEl('code', '', installCmd));
  const copyBtn = createEl('button', 'reg-copy-btn', 'Copy');
  copyBtn.type = 'button';
  copyBtn.setAttribute('data-copy', installCmd);
  copyBtn.setAttribute('aria-label', `Copy install command for ${item.name}`);
  cmdBox.appendChild(copyBtn);
  body.appendChild(cmdBox);

  const footer = createEl(
    'div',
    'd-flex justify-content-between align-items-center pt-0.5 gap-0.5'
  );
  footer.appendChild(
    createEl(
      'span',
      'text-muted fs-xs',
      `v${item.version || '1.0.0'} · ${item.downloads || 0} installs`
    )
  );
  const footerLinks = createEl('div', 'd-flex align-items-center gap-0.5');
  const detailsLink = createEl('a', 'fs-xs fw-semibold', 'Preview / Install');
  detailsLink.href = `/registry/component.html?name=${encodeURIComponent(item.name)}`;
  footerLinks.appendChild(detailsLink);
  if (item.repository) {
    const repoLink = createEl('a', 'fs-xs text-muted', 'GitHub');
    repoLink.href = item.repository;
    repoLink.target = '_blank';
    repoLink.rel = 'noopener';
    footerLinks.appendChild(repoLink);
  }
  footer.appendChild(footerLinks);
  body.appendChild(footer);

  card.appendChild(body);
  return card;
}

function renderComponents(items) {
  if (!grid) return;
  if (!items || items.length === 0) {
    renderEmpty('No components found matching your query. Be the first to publish one!');
    return;
  }

  if (resultCount) {
    resultCount.textContent = `Showing ${items.length} component${items.length === 1 ? '' : 's'}`;
  }
  if (statTotal) {
    statTotal.textContent = String(items.length);
  }

  grid.textContent = '';
  for (const item of items) {
    const col = createEl('div', 'col-12 col-md-6 col-lg-4');
    col.appendChild(buildComponentCard(item));
    grid.appendChild(col);
  }
}

async function checkHealth() {
  if (!statStatus) return;
  try {
    const res = await fetch(`${API_BASE}/health`);
    if (!res.ok) throw new Error('unhealthy');
    const data = await res.json();
    statStatus.textContent = data.dbState === 1 ? 'Online' : 'DB Offline';
  } catch {
    statStatus.textContent = 'Offline';
  }
}

function matchesFilters(item, q, layer, stack) {
  if (activeSource && item.source !== activeSource) return false;
  if (layer && item.layer !== layer) return false;
  if (stack && !(item.stacks || []).includes(stack)) return false;
  if (q) {
    const needle = q.toLowerCase();
    const haystack = [
      item.name,
      item.title || '',
      item.description || '',
      ...(item.keywords || []),
      ...(item.composes || []),
    ]
      .join(' ')
      .toLowerCase();
    if (!haystack.includes(needle)) return false;
  }
  return true;
}

function getUnifiedItems(apiItems) {
  const byName = new Map();
  for (const item of apiItems || []) {
    byName.set(item.name, { ...item, source: 'registry' });
  }
  const coreItems = Array.isArray(window.BOODOO_CORE_CATALOG) ? window.BOODOO_CORE_CATALOG : [];
  return [...byName.values(), ...coreItems.map((c) => ({ ...c, source: 'core' }))];
}

function updateClearButtonVisibility(hasFilters) {
  if (!clearBtn) return;
  clearBtn.classList.toggle('d-none', !hasFilters);
}

function applyClientFilters() {
  if (!form || !grid) return;
  const fd = new FormData(form);
  const q = String(fd.get('q') || '').trim();
  const layer = String(fd.get('layer') || '');
  const stack = String(fd.get('stack') || '');
  updateActivePill(layer);
  updateClearButtonVisibility(Boolean(q || layer || stack || activeSource));

  const unified = getUnifiedItems(cachedApiItems);
  const filtered = unified.filter((item) => matchesFilters(item, q, layer, stack));
  renderComponents(filtered);
}

function normalizeRegistryItem(doc, versionDocs) {
  if (!doc) return null;
  const versions = Array.isArray(versionDocs)
    ? versionDocs.map((v) => (typeof v === 'string' ? v : v.version)).filter(Boolean)
    : [];
  const latestVerDoc = Array.isArray(versionDocs) && versionDocs.length > 0 ? versionDocs[0] : null;
  const creator = doc.creatorId && typeof doc.creatorId === 'object' ? doc.creatorId : null;
  const minVer = doc.minBoodooVersion || latestVerDoc?.minBoodooVersion || '';
  const maxVer = doc.maxBoodooVersion || latestVerDoc?.maxBoodooVersion || '';
  const boodooVersion =
    doc.boodooVersion ||
    (minVer && maxVer
      ? `${minVer} – ${maxVer}`
      : minVer
        ? `>= ${minVer}`
        : maxVer
          ? `<= ${maxVer}`
          : '');
  let rawFiles = [];
  if (Array.isArray(doc.files) && doc.files.length > 0) {
    rawFiles = doc.files;
  } else if (latestVerDoc?.files && typeof latestVerDoc.files === 'object') {
    rawFiles = Array.isArray(latestVerDoc.files)
      ? latestVerDoc.files
      : Object.keys(latestVerDoc.files);
  }
  const normalizedFiles = rawFiles.map((f) => {
    if (typeof f === 'string') {
      const seg = f.includes('/') ? f.split('/')[0] : '';
      return { path: f, stack: seg || '—', target: '' };
    }
    return {
      path: f.path || '',
      stack: f.stack || (f.path && f.path.includes('/') ? f.path.split('/')[0] : '—'),
      target: f.target || '',
    };
  });
  const VALID_LAYERS = new Set([
    'atom',
    'molecule',
    'organism',
    'page-template',
    'multi-page-template',
    'email-template',
    'other',
  ]);
  const rawLayer = String(doc.layer || doc.category || '')
    .trim()
    .toLowerCase();
  const normalizedLayer = VALID_LAYERS.has(rawLayer) ? rawLayer : 'other';
  return {
    ...doc,
    name: doc.name || doc.slug,
    layer: normalizedLayer,
    stacks: doc.stacks || doc.platforms || [],
    version: doc.version || doc.latestVersion || '0.0.0',
    downloads: typeof doc.downloads === 'number' ? doc.downloads : 0,
    repository: doc.repository || doc.repoUrl || '',
    boodooVersion,
    author:
      doc.author ||
      (creator ? { name: creator.displayName || creator.handle, github: creator.handle } : null),
    versions: versions.length > 0 ? versions : doc.versions || [],
    files: normalizedFiles,
  };
}

async function loadComponents() {
  if (!form || !grid) return;
  const params = new URLSearchParams(new FormData(form));
  for (const [k, v] of [...params.entries()]) {
    if (!v) params.delete(k);
  }
  updateActivePill(params.get('layer') || '');
  try {
    const res = await fetch(`${API_BASE}/api/registry?${params.toString()}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    cachedApiItems = (data.components || []).map((c) => normalizeRegistryItem(c));
  } catch {
    cachedApiItems = [];
    if (statTotal) statTotal.textContent = '—';
  }
  applyClientFilters();
}

if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    loadComponents();
  });

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      form.reset();
      updateActiveSourcePill('');
      updateActivePill('');
      loadComponents();
    });
  }

  pillButtons.forEach((pill) => {
    pill.addEventListener('click', () => {
      const layer = pill.getAttribute('data-layer') || '';
      if (layerSelect) layerSelect.value = layer;
      applyClientFilters();
    });
  });

  sourcePillButtons.forEach((pill) => {
    pill.addEventListener('click', () => {
      updateActiveSourcePill(pill.getAttribute('data-source') || '');
      applyClientFilters();
    });
  });

  checkHealth();
  loadComponents();
}

// Component detail page logic (runs only when #component-detail is present)
const detailRoot = document.getElementById('component-detail');

function renderDetailError(message) {
  if (!detailRoot) return;
  detailRoot.textContent = '';
  const card = createEl('div', 'reg-card p-2 text-center');
  card.appendChild(createEl('h1', 'fs-2xl fw-bold mb-0.5', 'Component not found'));
  card.appendChild(createEl('p', 'text-muted mb-1', message));
  const back = createEl('a', 'btn btn-primary btn-sm', 'Back to Catalog');
  back.href = '/registry/';
  card.appendChild(back);
  detailRoot.appendChild(card);
}

function renderDetail(item) {
  if (!detailRoot) return;
  document.title = `${item.name} — Boodoo Component Registry`;
  detailRoot.textContent = '';

  const hero = createEl('div', 'reg-hero mb-2');
  const topRow = createEl(
    'div',
    'd-flex flex-wrap justify-content-between align-items-start gap-1 mb-0.5'
  );
  const titleWrap = createEl('div');
  const badges = createEl('div', 'd-flex flex-wrap gap-0.5 mb-0.5');
  badges.appendChild(createEl('span', 'badge bg-primary-subtle text-primary', item.layer));
  badges.appendChild(createEl('span', 'badge bg-secondary-subtle', `v${item.version}`));
  if (item.license) {
    badges.appendChild(createEl('span', 'badge bg-secondary-subtle', item.license));
  }
  titleWrap.appendChild(badges);
  titleWrap.appendChild(createEl('h1', 'fs-3xl fw-bold mb-0.5', item.name));
  topRow.appendChild(titleWrap);

  const actions = createEl('div', 'd-flex flex-wrap gap-0.5');
  if (item.repository) {
    const repoBtn = createEl('a', 'btn btn-primary btn-sm', 'GitHub Repository');
    repoBtn.href = item.repository;
    repoBtn.target = '_blank';
    repoBtn.rel = 'noopener';
    actions.appendChild(repoBtn);
  }
  if (item.previewUrl) {
    const previewBtn = createEl('a', 'btn btn-outline-primary btn-sm', 'Live Preview');
    previewBtn.href = item.previewUrl;
    previewBtn.target = '_blank';
    previewBtn.rel = 'noopener';
    actions.appendChild(previewBtn);
  }
  topRow.appendChild(actions);
  hero.appendChild(topRow);

  hero.appendChild(
    createEl('p', 'text-muted fs-base mb-1', item.description || 'No description provided.')
  );

  const installCmd = `npx create-boodoo add ${item.name}`;
  const cmdBox = createEl('div', 'reg-cmd-box');
  cmdBox.appendChild(createEl('code', '', installCmd));
  const copyBtn = createEl('button', 'reg-copy-btn', 'Copy');
  copyBtn.type = 'button';
  copyBtn.setAttribute('data-copy', installCmd);
  copyBtn.setAttribute('aria-label', `Copy install command for ${item.name}`);
  cmdBox.appendChild(copyBtn);
  hero.appendChild(cmdBox);
  detailRoot.appendChild(hero);

  // Metadata strip
  const metaRow = createEl('div', 'row g-1 mb-2');
  const metaItems = [
    ['Installs', String(item.downloads || 0)],
    ['Boodoo Version', item.boodooVersion || '>=1.4.7'],
    ['Author', item.author?.name || item.author?.github || 'Unknown'],
    ['Updated', item.updatedAt ? new Date(item.updatedAt).toLocaleDateString() : '—'],
  ];
  for (const [label, value] of metaItems) {
    const col = createEl('div', 'col-6 col-md-3');
    const stat = createEl('div', 'reg-stat-card');
    stat.appendChild(createEl('p', 'text-muted fs-xs mb-0', label));
    stat.appendChild(createEl('p', 'fs-lg fw-semibold mb-0', value));
    col.appendChild(stat);
    metaRow.appendChild(col);
  }
  detailRoot.appendChild(metaRow);

  // Stacks & Keywords
  const infoGrid = createEl('div', 'row g-1 mb-2');

  const stacksCol = createEl('div', 'col-12 col-md-6');
  const stacksCard = createEl('div', 'reg-card p-1 h-100');
  stacksCard.appendChild(createEl('h2', 'fs-lg fw-semibold mb-0.5', 'Supported Stacks'));
  const stacksList = createEl('div', 'd-flex flex-wrap gap-0.5');
  for (const s of item.stacks || []) {
    stacksList.appendChild(createEl('span', 'badge bg-primary-subtle text-primary', s));
  }
  stacksCard.appendChild(stacksList);
  stacksCol.appendChild(stacksCard);
  infoGrid.appendChild(stacksCol);

  const kwCol = createEl('div', 'col-12 col-md-6');
  const kwCard = createEl('div', 'reg-card p-1 h-100');
  kwCard.appendChild(createEl('h2', 'fs-lg fw-semibold mb-0.5', 'Keywords'));
  const kwList = createEl('div', 'd-flex flex-wrap gap-0.5');
  if (item.keywords && item.keywords.length > 0) {
    for (const kw of item.keywords) {
      kwList.appendChild(createEl('span', 'badge bg-secondary-subtle', kw));
    }
  } else {
    kwList.appendChild(createEl('span', 'text-muted fs-sm', 'None'));
  }
  kwCard.appendChild(kwList);
  kwCol.appendChild(kwCard);
  infoGrid.appendChild(kwCol);
  detailRoot.appendChild(infoGrid);

  // Variants section
  const variantMap =
    item.variants && typeof item.variants === 'object' ? item.variants : null;
  const variantKeys = variantMap ? Object.keys(variantMap) : [];
  if (variantKeys.length > 0) {
    const variantsSection = createEl('div', 'mb-2');
    variantsSection.appendChild(createEl('h2', 'fs-xl fw-bold mb-0.5', 'Variants'));
    const variantsGrid = createEl('div', 'row g-1');
    for (const vKey of variantKeys) {
      const spec = variantMap[vKey] || {};
      const col = createEl('div', 'col-12 col-md-6');
      const vCard = createEl('div', 'reg-card p-1 d-flex flex-column gap-0.5');
      const vHeader = createEl('div', 'd-flex align-items-center justify-content-between gap-0.5');
      vHeader.appendChild(createEl('h3', 'fs-base fw-semibold mb-0', vKey));
      vHeader.appendChild(createEl('span', 'badge bg-secondary-subtle', 'variant'));
      vCard.appendChild(vHeader);
      if (spec.description) {
        vCard.appendChild(createEl('p', 'text-muted fs-sm mb-0', spec.description));
      }
      const vCmd = `npx create-boodoo add ${item.name} --variant ${vKey}`;
      const vCmdBox = createEl('div', 'reg-cmd-box mt-auto');
      vCmdBox.appendChild(createEl('code', '', vCmd));
      const vCopyBtn = createEl('button', 'reg-copy-btn', 'Copy');
      vCopyBtn.type = 'button';
      vCopyBtn.setAttribute('data-copy', vCmd);
      vCopyBtn.setAttribute('aria-label', `Copy install command for ${item.name} ${vKey} variant`);
      vCmdBox.appendChild(vCopyBtn);
      vCard.appendChild(vCmdBox);
      col.appendChild(vCard);
      variantsGrid.appendChild(col);
    }
    variantsSection.appendChild(variantsGrid);
    detailRoot.appendChild(variantsSection);
  }

  // Files table
  const filesSection = createEl('div', 'mb-2');
  filesSection.appendChild(createEl('h2', 'fs-xl fw-bold mb-0.5', 'Included Files'));
  const tableWrap = createEl('div', 'reg-table-wrap');
  const table = createEl('table', 'reg-table');
  const thead = createEl('thead');
  const headRow = createEl('tr');
  for (const colName of ['File Path', 'Stack', 'Target']) {
    headRow.appendChild(createEl('th', '', colName));
  }
  thead.appendChild(headRow);
  table.appendChild(thead);

  const tbody = createEl('tbody');
  for (const f of item.files || []) {
    const tr = createEl('tr');
    const pathTd = createEl('td');
    pathTd.appendChild(createEl('code', '', f.path));
    tr.appendChild(pathTd);
    tr.appendChild(createEl('td', '', f.stack));
    tr.appendChild(createEl('td', 'text-muted', f.target || 'Default'));
    tbody.appendChild(tr);
  }
  table.appendChild(tbody);
  tableWrap.appendChild(table);
  filesSection.appendChild(tableWrap);
  detailRoot.appendChild(filesSection);

  // Versions
  if (item.versions && item.versions.length > 0) {
    const verSection = createEl('div', 'reg-card p-1');
    verSection.appendChild(createEl('h2', 'fs-lg fw-semibold mb-0.5', 'Available Versions'));
    const verList = createEl('div', 'd-flex flex-wrap gap-0.5');
    for (const v of item.versions) {
      const link = createEl(
        'a',
        v === item.version
          ? 'badge bg-primary text-decoration-none'
          : 'badge bg-secondary-subtle text-decoration-none',
        `v${v}`
      );
      link.href = `/registry/component.html?name=${encodeURIComponent(item.name)}&version=${encodeURIComponent(v)}`;
      verList.appendChild(link);
    }
    verSection.appendChild(verList);
    detailRoot.appendChild(verSection);
  }
}

function findLocalComponent(name) {
  const coreItems = Array.isArray(window.BOODOO_CORE_CATALOG) ? window.BOODOO_CORE_CATALOG : [];
  const core = coreItems.find((c) => c.name === name);
  if (core) {
    return {
      ...core,
      version: 'core',
      boodooVersion: '>=1.4.7',
      downloads: 0,
      author: { name: 'Boodoo Framework', github: 'prashmaybe' },
      files: [],
      versions: [],
    };
  }
  return null;
}

async function loadComponentDetail() {
  if (!detailRoot) return;
  const params = new URLSearchParams(window.location.search);
  const name = params.get('name');
  const version = params.get('version');

  if (!name) {
    renderDetailError('No component name was specified in the URL.');
    return;
  }

  try {
    const res = await fetch(`${API_BASE}/api/registry/${encodeURIComponent(name)}`);
    if (res.ok) {
      const data = await res.json();
      if (data.component) {
        renderDetail(normalizeRegistryItem(data.component, data.versions));
        return;
      }
    }
  } catch {
    // Fall through to local catalog fallback below
  }

  const localItem = findLocalComponent(name);
  if (localItem) {
    renderDetail(localItem);
    return;
  }

  renderDetailError(`Component "${name}" could not be found.`);
}

if (detailRoot) {
  loadComponentDetail();
}

// Home page carousels (Popular & New)
const popularCarousel = document.getElementById('popular-carousel');
const newCarousel = document.getElementById('new-carousel');

function renderCarousel(container, items, emptyMessage) {
  if (!container) return;
  const section = container.closest('section');
  container.textContent = '';
  if (!items || items.length === 0) {
    if (section) section.classList.add('d-none');
    return;
  }
  if (section) section.classList.remove('d-none');
  for (const item of items) {
    const slide = createEl('div', 'reg-carousel-item');
    slide.appendChild(buildComponentCard(item));
    container.appendChild(slide);
  }
}

document.addEventListener('click', (event) => {
  const prevBtn = event.target.closest('[data-carousel-prev]');
  const nextBtn = event.target.closest('[data-carousel-next]');
  const btn = prevBtn || nextBtn;
  if (!btn) return;
  const targetId = btn.getAttribute(prevBtn ? 'data-carousel-prev' : 'data-carousel-next');
  const el = targetId ? document.getElementById(targetId) : null;
  if (!el) return;
  const step = Math.max(280, Math.round(el.clientWidth * 0.8));
  el.scrollBy({ left: prevBtn ? -step : step, behavior: 'smooth' });
});

async function loadHomeCarousels() {
  if (!popularCarousel && !newCarousel) return;
  checkHealth();
  let apiItems = [];
  let apiTotal = 0;
  try {
    const res = await fetch(`${API_BASE}/api/registry`);
    if (res.ok) {
      const data = await res.json();
      apiItems = (data.components || []).map((c) => normalizeRegistryItem(c));
      apiTotal = data.count ?? apiItems.length;
    }
  } catch {
    // Fall through to local registry compositions below
  }

  const coreDownloadCounts = {};
  try {
    const coreRes = await fetch(`${API_BASE}/api/registry/core/downloads`);
    if (coreRes.ok) {
      const coreData = await coreRes.json();
      if (coreData && typeof coreData.downloads === 'object') {
        Object.assign(coreDownloadCounts, coreData.downloads);
      }
    }
  } catch {
    // Offline or endpoint not yet deployed — default to 0
  }

  const byName = new Map();
  for (const item of apiItems) {
    byName.set(item.name, { ...item, source: item.source || 'registry' });
  }
  const coreItems = Array.isArray(window.BOODOO_CORE_CATALOG) ? window.BOODOO_CORE_CATALOG : [];
  for (const core of coreItems) {
    const trackedDownloads = coreDownloadCounts[core.name] || 0;
    if (!byName.has(core.name)) {
      byName.set(core.name, {
        ...core,
        source: 'core',
        downloads: trackedDownloads || core.downloads || 0,
      });
    } else {
      const existing = byName.get(core.name);
      byName.set(core.name, {
        ...core,
        ...existing,
        source: 'core',
        downloads: Math.max(existing.downloads || 0, trackedDownloads, core.downloads || 0),
      });
    }
  }

  const items = [...byName.values()];
  if (statTotal) {
    statTotal.textContent = String(Math.max(apiTotal, apiItems.length));
  }

  const popular = [...items].sort((a, b) => (b.downloads || 0) - (a.downloads || 0)).slice(0, 12);

  const newest = [...items]
    .sort(
      (a, b) =>
        new Date(b.createdAt || b.updatedAt || 0) - new Date(a.createdAt || a.updatedAt || 0)
    )
    .slice(0, 12);

  renderCarousel(popularCarousel, popular, 'No popular components yet.');
  renderCarousel(newCarousel, newest, 'No new components yet.');
}

if (popularCarousel || newCarousel) {
  loadHomeCarousels();
}
