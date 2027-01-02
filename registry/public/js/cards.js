// Component card builders (core & registry items)
import { createEl } from './dom.js';

export function buildCoreComponentCard(item) {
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
  const installCmd =
    item.installCmd || (coreSlug ? `npx create-boodoo add ${coreSlug}` : 'npm install boodoo');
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

export function buildComponentCard(item) {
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
  const installCount = item.downloads || item.installs || 0;
  footer.appendChild(
    createEl(
      'span',
      'text-muted fs-xs',
      installCount > 0
        ? `v${item.version || '1.0.0'} · ${installCount} installs`
        : `v${item.version || '1.0.0'}`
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
