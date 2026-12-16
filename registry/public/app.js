const form = document.getElementById('filter-form');
const grid = document.getElementById('results-grid');

function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function renderEmpty(message) {
  grid.textContent = '';
  const col = createEl('div', 'col-12');
  const card = createEl('div', 'card');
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
  if (!items || items.length === 0) {
    renderEmpty('No components found matching your query. Be the first to publish one!');
    return;
  }
  grid.textContent = '';
  for (const item of items) {
    const col = createEl('div', 'col-12 col-md-6 col-lg-4');
    const card = createEl('div', 'card shadow-sm');
    const body = createEl('div', 'card-body p-1 d-flex flex-column gap-0.5');

    const header = createEl('div', 'd-flex justify-content-between align-items-start gap-0.5');
    header.appendChild(createEl('h2', 'fs-lg fw-semibold mb-0', item.name));
    header.appendChild(createEl('span', 'badge bg-primary-subtle text-primary', item.layer));
    body.appendChild(header);

    body.appendChild(createEl('p', 'text-muted fs-sm mb-0', item.description));

    const stacksRow = createEl('div', 'd-flex flex-wrap gap-0.5');
    for (const s of item.stacks || []) {
      stacksRow.appendChild(createEl('span', 'badge bg-secondary-subtle', s));
    }
    body.appendChild(stacksRow);

    const cmdBox = createEl('code', 'd-block p-0.5 bg-light rounded fs-xs', `npx create-boodoo add ${item.name}`);
    body.appendChild(cmdBox);

    const footer = createEl('div', 'd-flex justify-content-between align-items-center pt-0.5');
    footer.appendChild(createEl('span', 'text-muted fs-xs', `v${item.version} · ${item.downloads || 0} installs`));
    const repoLink = createEl('a', 'fs-xs', 'GitHub Repo');
    repoLink.href = item.repository;
    repoLink.target = '_blank';
    repoLink.rel = 'noopener';
    footer.appendChild(repoLink);
    body.appendChild(footer);

    card.appendChild(body);
    col.appendChild(card);
    grid.appendChild(col);
  }
}

const API_BASE = (window.__ENV__?.BOODOO_API_URL || window.BOODOO_API_URL || '').replace(/\/+$/, '');

async function loadComponents() {
  const params = new URLSearchParams(new FormData(form));
  for (const [k, v] of [...params.entries()]) {
    if (!v) params.delete(k);
  }
  try {
    const res = await fetch(`${API_BASE}/api/components?${params.toString()}`);
    const data = await res.json();
    renderComponents(data.items || []);
  } catch {
    renderEmpty('Unable to load components. Ensure the registry API and MongoDB are running.');
  }
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  loadComponents();
});

loadComponents();
