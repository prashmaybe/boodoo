// Shared UI helpers (mobile nav + copy buttons)
(function initSharedUI() {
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
const statStatus = document.getElementById('stat-status');
const layerSelect = document.getElementById('layer-select');
const clearBtn = document.getElementById('clear-filters');
const pillButtons = document.querySelectorAll('.reg-pill[data-layer]');

const API_BASE = (window.__ENV__?.BOODOO_API_URL || window.BOODOO_API_URL || '').replace(/\/+$/, '');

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
    const card = createEl('div', 'reg-card h-100');
    const body = createEl('div', 'card-body p-1 d-flex flex-column gap-0.5 h-100');

    const header = createEl('div', 'd-flex justify-content-between align-items-start gap-0.5');
    header.appendChild(createEl('h3', 'fs-lg fw-semibold mb-0', item.name));
    header.appendChild(createEl('span', 'badge bg-primary-subtle text-primary', item.layer));
    body.appendChild(header);

    body.appendChild(createEl('p', 'text-muted fs-sm mb-0', item.description || 'No description provided.'));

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

    const footer = createEl('div', 'd-flex justify-content-between align-items-center pt-0.5');
    footer.appendChild(createEl('span', 'text-muted fs-xs', `v${item.version} · ${item.downloads || 0} installs`));
    if (item.repository) {
      const repoLink = createEl('a', 'fs-xs', 'GitHub Repo');
      repoLink.href = item.repository;
      repoLink.target = '_blank';
      repoLink.rel = 'noopener';
      footer.appendChild(repoLink);
    }
    body.appendChild(footer);

    card.appendChild(body);
    col.appendChild(card);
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

async function loadComponents() {
  if (!form || !grid) return;
  const params = new URLSearchParams(new FormData(form));
  for (const [k, v] of [...params.entries()]) {
    if (!v) params.delete(k);
  }
  updateActivePill(params.get('layer') || '');
  try {
    const res = await fetch(`${API_BASE}/api/components?${params.toString()}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    renderComponents(data.items || []);
  } catch {
    if (statTotal) statTotal.textContent = '—';
    renderEmpty('Unable to load components. Ensure the registry API and MongoDB are running.');
  }
}

if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    loadComponents();
  });

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      form.reset();
      updateActivePill('');
      loadComponents();
    });
  }

  pillButtons.forEach((pill) => {
    pill.addEventListener('click', () => {
      const layer = pill.getAttribute('data-layer') || '';
      if (layerSelect) layerSelect.value = layer;
      loadComponents();
    });
  });

  checkHealth();
  loadComponents();
}
