// Sandboxed live preview builder for registry components
import { createEl } from './dom.js';

export function isSafePreviewUrl(url) {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/')) return true;
  try {
    const parsed = new URL(trimmed, window.location.origin);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function buildSrcdocFromFiles(fileContents, theme) {
  if (!fileContents || typeof fileContents !== 'object') return null;
  const entries = Object.entries(fileContents);
  const htmlEntry =
    entries.find(([k]) => /^html\/.*\.html?$/i.test(k)) ||
    entries.find(([k]) => /\.html?$/i.test(k));
  if (!htmlEntry || typeof htmlEntry[1] !== 'string') return null;

  const cssParts = entries
    .filter(([k, v]) => /\.css$/i.test(k) && typeof v === 'string')
    .map(([, v]) => v);

  const rawHtml = htmlEntry[1];
  const isFullDoc = /<!doctype\s+html|<html[\s>]/i.test(rawHtml);
  const effectiveTheme = theme === 'dark' ? 'dark' : 'light';

  if (isFullDoc) {
    let doc = rawHtml;
    // Strip relative stylesheet links since srcdoc cannot resolve them; inline all CSS files instead.
    doc = doc.replace(
      /<link\b[^>]*rel=["']stylesheet["'][^>]*href=["'](?!https?:|\/\/|data:)[^"']*["'][^>]*\/?>/gi,
      ''
    );
    if (cssParts.length > 0) {
      const styleBlock = `<style>\n${cssParts.join('\n')}\n</style>`;
      if (/<\/head>/i.test(doc)) {
        doc = doc.replace(/<\/head>/i, `${styleBlock}\n</head>`);
      } else {
        doc = `${styleBlock}\n${doc}`;
      }
    }
    return doc;
  }

  return `<!doctype html>
<html lang="en" data-boodoo-theme="${effectiveTheme}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/boodoo/dist/css/boodoo.min.css" />
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/haticons@1.0.7/dist/css/haticons.min.css" />
  <style>
    html, body { margin: 0; padding: 0; min-height: 100%; }
    body {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-start;
      justify-content: center;
      gap: 1.5rem;
      padding: 2rem;
      background: var(--boodoo-body-bg, ${effectiveTheme === 'dark' ? '#090d16' : '#f8fafc'});
      color: var(--boodoo-body-color, ${effectiveTheme === 'dark' ? '#f8fafc' : '#0f172a'});
    }
    ${cssParts.join('\n')}
  </style>
</head>
<body>
${rawHtml}
</body>
</html>`;
}

export function hasPreview(item) {
  if (isSafePreviewUrl(item.previewUrl)) return true;
  if (item.fileContents && typeof item.fileContents === 'object') {
    return Object.keys(item.fileContents).some((k) => /\.html?$/i.test(k));
  }
  return false;
}

export function buildPreviewSection(item) {
  const safeUrl = isSafePreviewUrl(item.previewUrl) ? item.previewUrl.trim() : null;
  let previewTheme = document.documentElement.getAttribute('data-boodoo-theme') || 'light';
  const initialSrcdoc = safeUrl ? null : buildSrcdocFromFiles(item.fileContents, previewTheme);
  if (!safeUrl && !initialSrcdoc) return null;

  const section = createEl('div', 'mb-2');
  section.id = 'component-preview';

  const header = createEl(
    'div',
    'd-flex flex-wrap justify-content-between align-items-center gap-0.5 mb-0.5'
  );
  header.appendChild(createEl('h2', 'fs-xl fw-bold mb-0', 'Live Preview'));

  const controls = createEl('div', 'd-flex flex-wrap align-items-center gap-0.5');

  const frameWrap = createEl('div', 'reg-preview-frame-wrap is-desktop');
  const iframe = createEl('iframe', 'reg-preview-iframe');
  iframe.title = `${item.name} live preview`;
  iframe.loading = 'lazy';
  iframe.setAttribute('referrerpolicy', 'no-referrer');
  if (safeUrl) {
    iframe.src = safeUrl;
    iframe.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms');
  } else {
    iframe.srcdoc = initialSrcdoc;
    iframe.setAttribute('sandbox', 'allow-scripts');
  }

  const viewports = [
    { key: 'desktop', label: 'Desktop', icon: 'hi-monitor', className: 'is-desktop' },
    { key: 'tablet', label: 'Tablet', icon: 'hi-tablet', className: 'is-tablet' },
    { key: 'mobile', label: 'Mobile', icon: 'hi-smartphone', className: 'is-mobile' },
  ];

  const vpGroup = createEl('div', 'btn-group');
  vpGroup.setAttribute('role', 'group');
  vpGroup.setAttribute('aria-label', 'Preview viewport size');

  const vpButtons = [];
  for (const vp of viewports) {
    const isDefault = vp.key === 'desktop';
    const btn = createEl(
      'button',
      `btn btn-sm ${isDefault ? 'btn-primary active' : 'btn-outline-secondary'} d-inline-flex align-items-center gap-0.5`
    );
    btn.type = 'button';
    btn.title = vp.label;
    btn.setAttribute('aria-label', `${vp.label} viewport`);
    btn.setAttribute('aria-pressed', String(isDefault));
    const icon = createEl('i', vp.icon);
    icon.setAttribute('aria-hidden', 'true');
    btn.appendChild(icon);
    btn.appendChild(createEl('span', 'd-none d-sm-inline', vp.label));
    btn.addEventListener('click', () => {
      frameWrap.classList.remove('is-desktop', 'is-tablet', 'is-mobile');
      frameWrap.classList.add(vp.className);
      for (const b of vpButtons) {
        const active = b === btn;
        b.classList.toggle('btn-primary', active);
        b.classList.toggle('active', active);
        b.classList.toggle('btn-outline-secondary', !active);
        b.setAttribute('aria-pressed', String(active));
      }
    });
    vpButtons.push(btn);
    vpGroup.appendChild(btn);
  }
  controls.appendChild(vpGroup);

  if (!safeUrl) {
    const themeBtn = createEl(
      'button',
      'btn btn-sm btn-outline-secondary d-inline-flex align-items-center'
    );
    themeBtn.type = 'button';
    themeBtn.title = 'Toggle preview theme';
    themeBtn.setAttribute('aria-label', 'Toggle preview theme');
    const themeIcon = createEl('i', previewTheme === 'dark' ? 'hi-sun' : 'hi-moon');
    themeIcon.setAttribute('aria-hidden', 'true');
    themeBtn.appendChild(themeIcon);
    themeBtn.addEventListener('click', () => {
      previewTheme = previewTheme === 'dark' ? 'light' : 'dark';
      themeIcon.className = previewTheme === 'dark' ? 'hi-sun' : 'hi-moon';
      const nextDoc = buildSrcdocFromFiles(item.fileContents, previewTheme);
      if (nextDoc) iframe.srcdoc = nextDoc;
    });
    controls.appendChild(themeBtn);
  }

  const reloadBtn = createEl(
    'button',
    'btn btn-sm btn-outline-secondary d-inline-flex align-items-center'
  );
  reloadBtn.type = 'button';
  reloadBtn.title = 'Reload preview';
  reloadBtn.setAttribute('aria-label', 'Reload preview');
  const reloadIcon = createEl('i', 'hi-refresh');
  reloadIcon.setAttribute('aria-hidden', 'true');
  reloadBtn.appendChild(reloadIcon);
  reloadBtn.addEventListener('click', () => {
    if (safeUrl) {
      iframe.src = safeUrl;
    } else {
      const nextDoc = buildSrcdocFromFiles(item.fileContents, previewTheme);
      if (nextDoc) iframe.srcdoc = nextDoc;
    }
  });
  controls.appendChild(reloadBtn);

  if (safeUrl) {
    const openLink = createEl(
      'a',
      'btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-0.5'
    );
    openLink.href = safeUrl;
    openLink.target = '_blank';
    openLink.rel = 'noopener noreferrer';
    openLink.title = 'Open preview in new tab';
    openLink.setAttribute('aria-label', 'Open preview in new tab');
    const openIcon = createEl('i', 'hi-external-link');
    openIcon.setAttribute('aria-hidden', 'true');
    openLink.appendChild(openIcon);
    openLink.appendChild(createEl('span', 'd-none d-sm-inline', 'Open'));
    controls.appendChild(openLink);
  }

  const card = createEl('div', 'card overflow-hidden');
  const stage = createEl('div', 'reg-preview-stage bg-body-tertiary p-1');
  frameWrap.appendChild(iframe);
  stage.appendChild(frameWrap);
  card.appendChild(stage);

  let isExpanded = false;
  section.classList.add('d-none');

  const toggleBtn = createEl(
    'button',
    'btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-0.5'
  );
  toggleBtn.type = 'button';
  toggleBtn.title = 'Hide preview';
  toggleBtn.setAttribute('aria-label', 'Hide preview');
  const toggleIcon = createEl('i', 'hi-close');
  toggleIcon.setAttribute('aria-hidden', 'true');
  const toggleLabel = createEl('span', 'd-none d-sm-inline', 'Close');
  toggleBtn.appendChild(toggleIcon);
  toggleBtn.appendChild(toggleLabel);

  const listeners = new Set();
  function setVisible(next) {
    isExpanded = Boolean(next);
    section.classList.toggle('d-none', !isExpanded);
    for (const fn of listeners) fn(isExpanded);
  }

  toggleBtn.addEventListener('click', () => setVisible(false));
  controls.appendChild(toggleBtn);

  header.appendChild(controls);
  section.appendChild(header);
  section.appendChild(card);

  section.setPreviewVisible = setVisible;
  section.isPreviewVisible = () => isExpanded;
  section.onPreviewToggle = (fn) => listeners.add(fn);

  return section;
}
