// Home page carousels controller (Popular & New)
import { createEl } from './dom.js';
import { checkHealth, fetchCoreDownloads, fetchRegistryList } from './api.js';
import { buildComponentCard } from './cards.js';

function renderCarousel(container, items) {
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

export function initHomeCarousels() {
  const popularCarousel = document.getElementById('popular-carousel');
  const newCarousel = document.getElementById('new-carousel');
  if (!popularCarousel && !newCarousel) return;

  const statTotal = document.getElementById('stat-total');
  const statCore = document.getElementById('stat-core');
  const statStatus = document.getElementById('stat-status');

  if (statCore && Array.isArray(window.BOODOO_CORE_CATALOG)) {
    statCore.textContent = String(window.BOODOO_CORE_CATALOG.length);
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

  async function load() {
    checkHealth(statStatus);
    let apiItems = [];
    let apiTotal = 0;
    try {
      const result = await fetchRegistryList();
      apiItems = result.components;
      apiTotal = result.count;
    } catch {
      // Fall through to local catalog below
    }

    const coreDownloadCounts = await fetchCoreDownloads();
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

    renderCarousel(popularCarousel, popular);
    renderCarousel(newCarousel, newest);
  }

  load();
}
