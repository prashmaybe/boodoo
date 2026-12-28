// Developer / Creator profile page controller
import { API_BASE, createEl } from './dom.js';
import { normalizeRegistryItem } from './api.js';

function initCreatorPage() {
  const root = document.getElementById('creator-profile');
  if (!root) return;

  function renderError(message) {
    root.textContent = '';
    const card = createEl('div', 'reg-card p-2 text-center');
    card.appendChild(createEl('h1', 'fs-2xl fw-bold mb-0.5', 'Developer not found'));
    card.appendChild(createEl('p', 'text-muted mb-1', message));
    const back = createEl('a', 'btn btn-primary btn-sm', 'Back to Registry');
    back.href = '/registry/';
    card.appendChild(back);
    root.appendChild(card);
  }

  function renderProfile(creator, components, stats) {
    const name = creator.displayName || creator.handle || 'Developer';
    document.title = `${name} (@${creator.handle}) — Boodoo Component Registry`;
    root.textContent = '';

    const hero = createEl('div', 'reg-hero mb-2');
    const head = createEl(
      'div',
      'd-flex flex-wrap align-items-center justify-content-between gap-1 mb-0.5'
    );
    const idWrap = createEl('div');
    const titleRow = createEl('div', 'd-flex flex-wrap align-items-center gap-0.5 mb-0.5');
    titleRow.appendChild(createEl('h1', 'fs-3xl fw-bold mb-0', name));
    if (creator.verified) {
      titleRow.appendChild(createEl('span', 'badge bg-primary-subtle text-primary', 'Verified'));
    }
    idWrap.appendChild(titleRow);
    idWrap.appendChild(createEl('p', 'text-muted fs-sm mb-0', `@${creator.handle}`));
    head.appendChild(idWrap);

    const links = createEl('div', 'd-flex flex-wrap gap-0.5');
    if (creator.githubUrl) {
      const gh = createEl('a', 'btn btn-outline-primary btn-sm', 'GitHub');
      gh.href = creator.githubUrl;
      gh.target = '_blank';
      gh.rel = 'noopener';
      links.appendChild(gh);
    }
    if (creator.website) {
      const site = createEl('a', 'btn btn-outline-secondary btn-sm', 'Website');
      site.href = creator.website;
      site.target = '_blank';
      site.rel = 'noopener';
      links.appendChild(site);
    }
    head.appendChild(links);
    hero.appendChild(head);

    if (creator.bio) {
      hero.appendChild(createEl('p', 'text-muted fs-base mb-0', creator.bio));
    }
    root.appendChild(hero);

    // Aggregate stats
    const statRow = createEl('div', 'row g-1 mb-2');
    const statItems = [
      ['Published Components', String(stats?.totalComponents ?? components.length)],
      ['Total Installs', String(stats?.totalInstalls ?? 0)],
      ['Weekly Installs', String(stats?.weeklyInstalls ?? 0)],
    ];
    for (const [label, value] of statItems) {
      const col = createEl('div', 'col-12 col-md-4');
      const card = createEl('div', 'reg-stat-card');
      card.appendChild(createEl('p', 'text-muted fs-xs mb-0', label));
      card.appendChild(createEl('p', 'fs-lg fw-semibold mb-0', value));
      col.appendChild(card);
      statRow.appendChild(col);
    }
    root.appendChild(statRow);

    // Published components grid (linked back to component detail pages)
    const section = createEl('div');
    section.appendChild(createEl('h2', 'fs-xl fw-bold mb-1', 'Published Components'));
    if (!components || components.length === 0) {
      section.appendChild(
        createEl('p', 'text-muted', 'This developer has not published any components yet.')
      );
      root.appendChild(section);
      return;
    }

    const grid = createEl('div', 'row g-1');
    for (const raw of components) {
      const item = normalizeRegistryItem(raw);
      const col = createEl('div', 'col-12 col-md-6 col-lg-4');
      const card = createEl('div', 'reg-card p-1 d-flex flex-column gap-0.5');
      const badgeRow = createEl('div', 'd-flex flex-wrap gap-0.5');
      badgeRow.appendChild(createEl('span', 'badge bg-primary-subtle text-primary', item.layer));
      badgeRow.appendChild(createEl('span', 'badge bg-secondary-subtle', `v${item.version}`));
      card.appendChild(badgeRow);

      const link = createEl('a', 'fs-lg fw-semibold text-decoration-none', item.title || item.name);
      link.href = `/registry/component.html?name=${encodeURIComponent(item.name)}`;
      card.appendChild(link);

      card.appendChild(
        createEl('p', 'text-muted fs-sm mb-0', item.description || 'No description provided.')
      );

      const foot = createEl(
        'div',
        'd-flex justify-content-between align-items-center mt-auto pt-0.5'
      );
      foot.appendChild(createEl('span', 'text-muted fs-xs', `${item.installs || 0} installs`));
      const viewBtn = createEl('a', 'btn btn-outline-primary btn-sm', 'View');
      viewBtn.href = `/registry/component.html?name=${encodeURIComponent(item.name)}`;
      foot.appendChild(viewBtn);
      card.appendChild(foot);

      col.appendChild(card);
      grid.appendChild(col);
    }
    section.appendChild(grid);
    root.appendChild(section);
  }

  async function loadProfile() {
    const params = new URLSearchParams(window.location.search);
    const handle = params.get('handle');
    if (!handle) {
      renderError('No developer handle was specified in the URL.');
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/api/creators/${encodeURIComponent(handle)}`);
      if (!res.ok) throw new Error('Developer not found.');
      const data = await res.json();
      renderProfile(data.creator, data.components || [], data.stats || {});
    } catch (err) {
      renderError(err.message || `Could not load profile for "@${handle}".`);
    }
  }

  loadProfile();
}

initCreatorPage();
