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

  const PAGE_SIZE = 12;
  let activeSource = '';
  let cachedApiItems = [];
  let filteredItems = [];
  let renderedCount = 0;
  let sentinelEl = null;
  let loadMoreBtn = null;
  let observer = null;

  if (grid && grid.parentElement) {
    sentinelEl = createEl('div', 'justify-content-center align-items-center py-2 d-none');
    sentinelEl.id = 'scroll-sentinel';
    sentinelEl.hidden = true;
    loadMoreBtn = createEl('button', 'btn btn-outline-primary btn-sm', 'Load more');
    loadMoreBtn.type = 'button';
    loadMoreBtn.addEventListener('click', () => appendNextPage());
    sentinelEl.appendChild(loadMoreBtn);
    grid.parentElement.appendChild(sentinelEl);
  }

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

  function updateCountAndSentinel() {
    const total = filteredItems.length;
    if (resultCount) {
      if (renderedCount < total) {
        resultCount.textContent = `Showing ${renderedCount} of ${total} component${total === 1 ? '' : 's'}`;
      } else {
        resultCount.textContent = `Showing ${total} component${total === 1 ? '' : 's'}`;
      }
    }
    if (sentinelEl) {
      const hasMore = renderedCount < total;
      sentinelEl.hidden = !hasMore;
      sentinelEl.classList.toggle('d-flex', hasMore);
      sentinelEl.classList.toggle('d-none', !hasMore);
    }
    if (loadMoreBtn) {
      loadMoreBtn.hidden = renderedCount >= total;
    }
  }

  function appendNextPage() {
    if (!grid || renderedCount >= filteredItems.length) return;
    const nextBatch = filteredItems.slice(renderedCount, renderedCount + PAGE_SIZE);
    const fragment = document.createDocumentFragment();
    for (const item of nextBatch) {
      const col = createEl('div', 'col-12 col-md-6 col-lg-4');
      col.appendChild(buildComponentCard(item));
      fragment.appendChild(col);
    }
    grid.appendChild(fragment);
    renderedCount += nextBatch.length;
    updateCountAndSentinel();
  }

  function renderEmpty(message) {
    if (!grid) return;
    grid.textContent = '';
    filteredItems = [];
    renderedCount = 0;
    if (sentinelEl) {
      sentinelEl.hidden = true;
      sentinelEl.classList.remove('d-flex');
      sentinelEl.classList.add('d-none');
    }
    if (loadMoreBtn) loadMoreBtn.hidden = true;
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

    if (statTotal) {
      statTotal.textContent = String(items.length);
    }

    filteredItems = items;
    renderedCount = 0;
    grid.textContent = '';
    appendNextPage();
  }

  if (sentinelEl && 'IntersectionObserver' in window) {
    observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          appendNextPage();
        }
      },
      { rootMargin: '200px 0px' }
    );
    observer.observe(sentinelEl);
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
