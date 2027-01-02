// Developer / Creator profile page controller
import { API_BASE, createEl } from './dom.js';
import { normalizeRegistryItem } from './api.js';

function getInitials(name, handle) {
  const source = (name || handle || 'D').trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return source.slice(0, 2).toUpperCase();
}

function formatMonthYear(dateValue) {
  if (!dateValue) return '';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

function copyText(text, btn, defaultLabel, copiedLabel) {
  const onDone = () => {
    btn.textContent = copiedLabel;
    btn.classList.add('is-copied');
    setTimeout(() => {
      btn.textContent = defaultLabel;
      btn.classList.remove('is-copied');
    }, 1800);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(onDone).catch(onDone);
  } else {
    onDone();
  }
}

function buildComponentCard(item) {
  const col = createEl('div', 'col-12 col-md-6 col-lg-4');
  const card = createEl('div', 'reg-card p-1 d-flex flex-column gap-0.5');

  const topRow = createEl(
    'div',
    'd-flex flex-wrap justify-content-between align-items-center gap-0.5'
  );
  const badgeRow = createEl('div', 'd-flex flex-wrap gap-0.5');
  badgeRow.appendChild(
    createEl('span', 'badge bg-primary-subtle text-primary', item.layer || 'component')
  );
  badgeRow.appendChild(
    createEl('span', 'badge bg-secondary-subtle', `v${item.version || '1.0.0'}`)
  );
  topRow.appendChild(badgeRow);

  if (item.ratingCount > 0) {
    const ratingBadge = createEl(
      'span',
      'badge bg-warning-subtle text-warning d-inline-flex align-items-center gap-0.5'
    );
    const star = createEl('i', 'hi-star');
    star.setAttribute('aria-hidden', 'true');
    ratingBadge.appendChild(star);
    ratingBadge.appendChild(
      createEl('span', '', `${item.ratingAvg.toFixed(1)} (${item.ratingCount})`)
    );
    topRow.appendChild(ratingBadge);
  }
  card.appendChild(topRow);

  const link = createEl('a', 'fs-lg fw-bold text-decoration-none', item.title || item.name);
  link.href = `/registry/component.html?name=${encodeURIComponent(item.name)}`;
  card.appendChild(link);

  card.appendChild(
    createEl('p', 'text-muted fs-sm mb-0', item.description || 'No description provided.')
  );

  if (item.stacks && item.stacks.length > 0) {
    const stacksRow = createEl('div', 'd-flex flex-wrap gap-0.5');
    for (const s of item.stacks) {
      stacksRow.appendChild(createEl('span', 'badge bg-secondary-subtle fs-xs', s));
    }
    card.appendChild(stacksRow);
  }

  const installCmd = `npx create-boodoo add ${item.name}`;
  const cmdBox = createEl('div', 'reg-cmd-box mt-auto');
  cmdBox.appendChild(createEl('code', '', installCmd));
  const copyBtn = createEl('button', 'reg-copy-btn', 'Copy');
  copyBtn.type = 'button';
  copyBtn.setAttribute('aria-label', `Copy install command for ${item.name}`);
  copyBtn.addEventListener('click', () => copyText(installCmd, copyBtn, 'Copy', 'Copied!'));
  cmdBox.appendChild(copyBtn);
  card.appendChild(cmdBox);

  const foot = createEl('div', 'd-flex justify-content-between align-items-center pt-0.5 gap-0.5');
  if ((item.installs || 0) > 0) {
    foot.appendChild(createEl('span', 'text-muted fs-xs', `${item.installs} installs`));
  } else {
    foot.appendChild(createEl('span', 'text-muted fs-xs', item.category || 'Registry component'));
  }
  const viewBtn = createEl('a', 'btn btn-outline-primary btn-sm', 'View Details');
  viewBtn.href = `/registry/component.html?name=${encodeURIComponent(item.name)}`;
  foot.appendChild(viewBtn);
  card.appendChild(foot);

  col.appendChild(card);
  return col;
}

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

  function renderProfile(creator, rawComponents, stats) {
    const components = (rawComponents || []).map(normalizeRegistryItem);
    const name = creator.displayName || creator.handle || 'Developer';
    document.title = `${name} (@${creator.handle}) — Boodoo Component Registry`;
    root.textContent = '';

    // Aggregate client-side insights from published components
    const layerCounts = new Map();
    const stackSet = new Set();
    let totalRatingWeight = 0;
    let totalRatingCount = 0;
    for (const item of components) {
      const layer = item.layer || 'component';
      layerCounts.set(layer, (layerCounts.get(layer) || 0) + 1);
      for (const s of item.stacks || []) stackSet.add(s);
      if (item.ratingCount > 0) {
        totalRatingWeight += item.ratingAvg * item.ratingCount;
        totalRatingCount += item.ratingCount;
      }
    }
    const avgRating = totalRatingCount > 0 ? totalRatingWeight / totalRatingCount : 0;
    const memberSince = formatMonthYear(creator.createdAt);

    // Breadcrumb
    const crumb = createEl('div', 'mb-1');
    const backLink = createEl(
      'a',
      'fs-sm text-decoration-none d-inline-flex align-items-center gap-0.5'
    );
    backLink.href = '/registry/browse.html';
    const arrow = createEl('i', 'hi-arrow-left');
    arrow.setAttribute('aria-hidden', 'true');
    backLink.appendChild(arrow);
    backLink.appendChild(createEl('span', '', 'Back to Registry'));
    crumb.appendChild(backLink);
    root.appendChild(crumb);

    // Hero card
    const hero = createEl('div', 'reg-hero mb-2');
    const head = createEl(
      'div',
      'd-flex flex-wrap align-items-center justify-content-between gap-1 mb-1'
    );
    const identity = createEl('div', 'd-flex flex-wrap align-items-center gap-1');

    if (creator.avatarUrl) {
      const avatar = createEl('img', 'rounded-circle');
      avatar.src = creator.avatarUrl;
      avatar.alt = `${name} avatar`;
      avatar.width = 72;
      avatar.height = 72;
      identity.appendChild(avatar);
    } else {
      const avatar = createEl(
        'div',
        'rounded-circle bg-primary-subtle text-primary d-flex align-items-center justify-content-center fw-bold fs-xl px-1 py-0.5'
      );
      avatar.appendChild(createEl('span', '', getInitials(name, creator.handle)));
      identity.appendChild(avatar);
    }

    const idWrap = createEl('div');
    const titleRow = createEl('div', 'd-flex flex-wrap align-items-center gap-0.5 mb-0.5');
    titleRow.appendChild(createEl('h1', 'fs-3xl fw-bold mb-0', name));
    if (creator.verified) {
      const badge = createEl(
        'span',
        'badge bg-primary-subtle text-primary d-inline-flex align-items-center gap-0.5'
      );
      const shield = createEl('i', 'hi-check-circle');
      shield.setAttribute('aria-hidden', 'true');
      badge.appendChild(shield);
      badge.appendChild(createEl('span', '', 'Verified Creator'));
      titleRow.appendChild(badge);
    }
    idWrap.appendChild(titleRow);

    const metaLine = createEl('div', 'd-flex flex-wrap align-items-center gap-1 text-muted fs-sm');
    metaLine.appendChild(createEl('span', 'fw-medium', `@${creator.handle}`));
    if (memberSince) {
      metaLine.appendChild(createEl('span', '', `Joined ${memberSince}`));
    }
    idWrap.appendChild(metaLine);
    identity.appendChild(idWrap);
    head.appendChild(identity);

    const links = createEl('div', 'd-flex flex-wrap gap-0.5');
    if (creator.githubUrl) {
      const gh = createEl(
        'a',
        'btn btn-outline-primary btn-sm d-inline-flex align-items-center gap-0.5'
      );
      gh.href = creator.githubUrl;
      gh.target = '_blank';
      gh.rel = 'noopener';
      const ghIcon = createEl('i', 'hi-github');
      ghIcon.setAttribute('aria-hidden', 'true');
      gh.appendChild(ghIcon);
      gh.appendChild(createEl('span', '', 'GitHub'));
      links.appendChild(gh);
    }
    if (creator.website) {
      const site = createEl(
        'a',
        'btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-0.5'
      );
      site.href = creator.website;
      site.target = '_blank';
      site.rel = 'noopener';
      const globeIcon = createEl('i', 'hi-globe');
      globeIcon.setAttribute('aria-hidden', 'true');
      site.appendChild(globeIcon);
      site.appendChild(createEl('span', '', 'Website'));
      links.appendChild(site);
    }
    const shareBtn = createEl('button', 'btn btn-primary btn-sm', 'Share Profile');
    shareBtn.type = 'button';
    shareBtn.addEventListener('click', () =>
      copyText(window.location.href, shareBtn, 'Share Profile', 'Link Copied!')
    );
    links.appendChild(shareBtn);
    head.appendChild(links);
    hero.appendChild(head);

    hero.appendChild(
      createEl(
        'p',
        'text-muted fs-base mb-0',
        creator.bio ||
          `Open-source creator building reusable Boodoo components and templates as @${creator.handle}.`
      )
    );
    root.appendChild(hero);

    // Dynamic stats strip
    const statRow = createEl('div', 'row g-1 mb-2');
    const statItems = [
      ['Published Components', String(stats?.totalComponents ?? components.length)],
    ];
    if ((stats?.totalInstalls ?? 0) > 0) {
      statItems.push(['Total Installs', String(stats.totalInstalls)]);
    }
    if ((stats?.weeklyInstalls ?? 0) > 0) {
      statItems.push(['Weekly Installs', String(stats.weeklyInstalls)]);
    }
    if (totalRatingCount > 0) {
      statItems.push(['Avg Rating', `${avgRating.toFixed(1)} / 5 (${totalRatingCount})`]);
    }
    if (stackSet.size > 0) {
      statItems.push(['Stacks Covered', String(stackSet.size)]);
    }
    for (const [label, value] of statItems) {
      const col = createEl('div', 'col-6 col-md-3');
      const card = createEl('div', 'reg-stat-card');
      card.appendChild(createEl('p', 'text-muted fs-xs mb-0', label));
      card.appendChild(createEl('p', 'fs-xl fw-bold mb-0', value));
      col.appendChild(card);
      statRow.appendChild(col);
    }
    root.appendChild(statRow);

    // Stacks & Technologies bar
    if (stackSet.size > 0) {
      const techCard = createEl(
        'div',
        'reg-card p-1 mb-2 d-flex flex-wrap align-items-center gap-0.5'
      );
      techCard.appendChild(createEl('span', 'text-muted fs-xs fw-semibold me-0.5', 'Stacks:'));
      for (const stack of [...stackSet].sort()) {
        techCard.appendChild(createEl('span', 'badge bg-secondary-subtle', stack));
      }
      root.appendChild(techCard);
    }

    // Published components section with interactive layer filters
    const section = createEl('div');
    const sectionHead = createEl(
      'div',
      'd-flex flex-wrap justify-content-between align-items-center gap-1 mb-1'
    );
    sectionHead.appendChild(
      createEl('h2', 'fs-xl fw-bold mb-0', `Published Components (${components.length})`)
    );
    section.appendChild(sectionHead);

    if (components.length === 0) {
      const empty = createEl('div', 'reg-card p-2 text-center');
      empty.appendChild(
        createEl('p', 'text-muted mb-0', 'This developer has not published any components yet.')
      );
      section.appendChild(empty);
      root.appendChild(section);
      return;
    }

    const grid = createEl('div', 'row g-1');
    let activeLayer = 'all';

    function renderGrid() {
      grid.textContent = '';
      const filtered =
        activeLayer === 'all'
          ? components
          : components.filter((c) => (c.layer || 'component') === activeLayer);
      for (const item of filtered) {
        grid.appendChild(buildComponentCard(item));
      }
    }

    if (layerCounts.size > 1) {
      const filterBar = createEl('div', 'd-flex flex-wrap gap-0.5');
      const entries = [['all', components.length], ...layerCounts.entries()];
      for (const [layer, count] of entries) {
        const label = layer === 'all' ? `All (${count})` : `${layer} (${count})`;
        const btn = createEl(
          'button',
          layer === 'all' ? 'btn btn-primary btn-sm' : 'btn btn-outline-secondary btn-sm',
          label
        );
        btn.type = 'button';
        btn.addEventListener('click', () => {
          activeLayer = layer;
          for (const child of filterBar.children) {
            child.className = 'btn btn-outline-secondary btn-sm';
          }
          btn.className = 'btn btn-primary btn-sm';
          renderGrid();
        });
        filterBar.appendChild(btn);
      }
      sectionHead.appendChild(filterBar);
    }

    renderGrid();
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
