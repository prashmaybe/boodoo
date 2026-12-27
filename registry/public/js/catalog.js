// Catalog / browse page controller
import { createEl } from './dom.js';
import { checkHealth, fetchRegistryList, getUnifiedItems } from './api.js';
import { buildComponentCard } from './cards.js';

export function initCatalogPage() {
  const form = document.getElementById('filter-form');
  if (!form) return;

  const grid = document.getElementById('results-grid');
  const resultCount = document.getElementById('result-count');
  const statTotal = document.getElementById('stat-total');
  const statCore = document.getElementById('stat-core');
  const statStatus = document.getElementById('stat-status');
  const layerSelect = document.getElementById('layer-select');
  const clearBtn = document.getElementById('clear-filters');
  const pillButtons = document.querySelectorAll('.reg-pill[data-layer]');
  const sourcePillButtons = document.querySelectorAll('.reg-pill[data-source]');

  let activeSource = '';
  let cachedApiItems = [];

  if (statCore && Array.isArray(window.BOODOO_CORE_CATALOG)) {
    statCore.textContent = String(window.BOODOO_CORE_CATALOG.length);
  }

  function updateActivePill(layerValue) {
    pillButtons.forEach((pill) => {
      const isActive = (pill.getAttribute('data-layer') || '') === (layerValue || '');
      pill.classList.toggle('is-active', isActive);
      pill.setAttribute('aria-pressed', String(isActive));
    });
  }

  function updateActiveSourcePill(sourceValue) {
    activeSource = sourceValue || '';
    sourcePillButtons.forEach((pill) => {
      const isActive = (pill.getAttribute('data-source') || '') === activeSource;
      pill.classList.toggle('is-active', isActive);
      pill.setAttribute('aria-pressed', String(isActive));
    });
  }

  function updateClearButtonVisibility(hasFilters) {
    if (!clearBtn) return;
    clearBtn.classList.toggle('d-none', !hasFilters);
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
      col.appendChild(buildComponentCard(item));
      grid.appendChild(col);
    }
  }

  function applyClientFilters() {
    if (!grid) return;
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

  async function loadComponents() {
    try {
      const { components } = await fetchRegistryList();
      cachedApiItems = components;
    } catch {
      cachedApiItems = [];
    }
    applyClientFilters();
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    applyClientFilters();
  });

  form.addEventListener('change', () => {
    applyClientFilters();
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

  checkHealth(statStatus);
  loadComponents();
}
