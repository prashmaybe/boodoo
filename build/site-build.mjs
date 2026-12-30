// BOODOO Docs site builder
// Assembles static HTML pages from a shared layout + per-page content
// fragments + a sidebar nav tree. Run: node build/site-build.mjs
//
// Content fragment files live in site/src/**/*.html. Each optional first
// HTML comment carries frontmatter:
//   <!--
//   title: ...
//   description: ...
//   section: components|getting-started|...
//   order: N
//   -->

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const srcDir = path.join(root, 'site', 'src');
const layoutFile = path.join(root, 'site', 'layout.html');
const navFile = path.join(root, 'site', 'data', 'docs-nav.json');
const siteNavFile = path.join(root, 'site', 'data', 'site-nav.json');
const headerNavFile = path.join(root, 'site', 'data', 'header-nav.json');
const versionsFile = path.join(root, 'site', 'data', 'versions.json');
const outDir = path.join(root, 'site', 'docs');
const distDir = path.join(root, 'dist');

// Helper to get formatted file sizes in KB
import zlib from 'node:zlib';

export function getDistSizes() {
  const getKb = (rel) => {
    const file = path.join(distDir, rel);
    if (!fs.existsSync(file)) return '0';
    const bytes = fs.statSync(file).size;
    return Math.round(bytes / 1024).toString();
  };

  const getGzKb = (rel) => {
    const file = path.join(distDir, rel);
    if (!fs.existsSync(file)) return '0';
    const buf = fs.readFileSync(file);
    return (zlib.gzipSync(buf).length / 1024).toFixed(1);
  };

  const getBrKb = (rel) => {
    const file = path.join(distDir, rel);
    if (!fs.existsSync(file)) return '0';
    const buf = fs.readFileSync(file);
    return (zlib.brotliCompressSync(buf).length / 1024).toFixed(1);
  };

  return {
    cssRaw: getKb('css/boodoo.css'),
    cssMin: getKb('css/boodoo.min.css'),
    cssGz: getGzKb('css/boodoo.min.css'),
    cssBr: getBrKb('css/boodoo.min.css'),
    jsRaw: getKb('js/boodoo.js'),
    jsMin: getKb('js/boodoo.min.js'),
    jsGz: getGzKb('js/boodoo.min.js'),
    jsBr: getBrKb('js/boodoo.min.js'),
    jsEsm: getKb('js/boodoo.esm.js'),
    gridRaw: getKb('css/boodoo-grid.css'),
    gridMin: getKb('css/boodoo-grid.min.css'),
    gridGz: getGzKb('css/boodoo-grid.min.css'),
    gridBr: getBrKb('css/boodoo-grid.min.css'),
    rebootRaw: getKb('css/boodoo-reboot.css'),
    rebootMin: getKb('css/boodoo-reboot.min.css'),
    rebootGz: getGzKb('css/boodoo-reboot.min.css'),
    rebootBr: getBrKb('css/boodoo-reboot.min.css'),
    utilsRaw: getKb('css/boodoo-utilities.css'),
    utilsMin: getKb('css/boodoo-utilities.min.css'),
    utilsGz: getGzKb('css/boodoo-utilities.min.css'),
    utilsBr: getBrKb('css/boodoo-utilities.min.css'),
    animRaw: getKb('css/boodoo-animations.css'),
    animMin: getKb('css/boodoo-animations.min.css'),
    animGz: getGzKb('css/boodoo-animations.min.css'),
    animBr: getBrKb('css/boodoo-animations.min.css'),
  };
}

// Helper to provide CDN URLs for all downloadable archives
export function getArchiveCdnUrls(version) {
  const cdnBase = `https://cdn.jsdelivr.net/gh/prashmaybe/budu@main/site/archives`;
  return {
    latestZip: `${cdnBase}/boodoo-latest.zip`,
    frameworkZip: `${cdnBase}/boodoo-v${version}.zip`,
    examplesZip: `${cdnBase}/boodoo-examples-v${version}.zip`,
    starterReact: `${cdnBase}/boodoo-react-vite-starter.zip`,
    starterVue: `${cdnBase}/boodoo-vue-vite-starter.zip`,
    starterNext: `${cdnBase}/boodoo-nextjs-starter.zip`,
    starterHtml: `${cdnBase}/boodoo-html-starter.zip`,
    starterReactNative: `${cdnBase}/boodoo-react-native-starter.zip`,
  };
}

// Single source of truth for component count from docs/ai/component-index.json
export function getComponentCount() {
  const indexPath = path.join(root, 'docs', 'ai', 'component-index.json');
  if (fs.existsSync(indexPath)) {
    try {
      const data = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
      if (Array.isArray(data.components)) return String(data.components.length);
      if (typeof data.totalComponents === 'number') return String(data.totalComponents);
    } catch {
      // fall back below
    }
  }
  return '92';
}

// DRY helper to inject dynamic version, bundle sizes, component count, CDN assets, and archive download URLs
export function injectTemplateTokens(
  content,
  {
    version = VERSION,
    sizes = null,
    cdnUrls = null,
    archiveUrls = null,
    componentCount = null,
  } = {}
) {
  if (typeof content !== 'string') return '';
  const currentSizes = sizes || getDistSizes();
  const currentComponentCount = componentCount || getComponentCount();
  const currentCdn =
    cdnUrls ||
    (fs.existsSync(path.join(root, 'site', 'data', 'cdn-urls.json'))
      ? JSON.parse(fs.readFileSync(path.join(root, 'site', 'data', 'cdn-urls.json'), 'utf8'))
      : {});
  const currentArchives = archiveUrls || getArchiveCdnUrls(version);

  return content
    .replaceAll('{{version}}', version)
    .replaceAll('{{year}}', String(new Date().getFullYear()))
    .replaceAll('{{componentCount}}', currentComponentCount)
    .replaceAll('{{cssRawKb}}', currentSizes.cssRaw)
    .replaceAll('{{cssMinKb}}', currentSizes.cssMin)
    .replaceAll('{{cssGzKb}}', currentSizes.cssGz)
    .replaceAll('{{cssBrKb}}', currentSizes.cssBr)
    .replaceAll('{{jsRawKb}}', currentSizes.jsRaw)
    .replaceAll('{{jsMinKb}}', currentSizes.jsMin)
    .replaceAll('{{jsGzKb}}', currentSizes.jsGz)
    .replaceAll('{{jsBrKb}}', currentSizes.jsBr)
    .replaceAll('{{jsEsmKb}}', currentSizes.jsEsm)
    .replaceAll('{{gridRawKb}}', currentSizes.gridRaw)
    .replaceAll('{{gridMinKb}}', currentSizes.gridMin)
    .replaceAll('{{gridGzKb}}', currentSizes.gridGz)
    .replaceAll('{{gridBrKb}}', currentSizes.gridBr)
    .replaceAll('{{rebootRawKb}}', currentSizes.rebootRaw)
    .replaceAll('{{rebootMinKb}}', currentSizes.rebootMin)
    .replaceAll('{{rebootGzKb}}', currentSizes.rebootGz)
    .replaceAll('{{rebootBrKb}}', currentSizes.rebootBr)
    .replaceAll('{{utilsRawKb}}', currentSizes.utilsRaw)
    .replaceAll('{{utilsMinKb}}', currentSizes.utilsMin)
    .replaceAll('{{utilsGzKb}}', currentSizes.utilsGz)
    .replaceAll('{{utilsBrKb}}', currentSizes.utilsBr)
    .replaceAll('{{animRawKb}}', currentSizes.animRaw)
    .replaceAll('{{animMinKb}}', currentSizes.animMin)
    .replaceAll('{{animGzKb}}', currentSizes.animGz)
    .replaceAll('{{animBrKb}}', currentSizes.animBr)
    .replaceAll('{{cdnCssMin}}', currentCdn.cssMin || '')
    .replaceAll('{{cdnJsRaw}}', currentCdn.jsRaw || '')
    .replaceAll('{{cdnJsMin}}', currentCdn.jsMin || '')
    .replaceAll('{{cdnJsEsm}}', currentCdn.jsEsm || '')
    .replaceAll('{{cdnGridMin}}', currentCdn.gridMin || '')
    .replaceAll('{{cdnRebootMin}}', currentCdn.rebootMin || '')
    .replaceAll('{{cdnUtilsMin}}', currentCdn.utilsMin || '')
    .replaceAll('{{cdnAnimMin}}', currentCdn.animMin || '')
    .replaceAll('{{archiveLatestZip}}', currentArchives.latestZip)
    .replaceAll('{{archiveFrameworkZip}}', currentArchives.frameworkZip)
    .replaceAll('{{archiveExamplesZip}}', currentArchives.examplesZip)
    .replaceAll('{{archiveStarterReact}}', currentArchives.starterReact)
    .replaceAll('{{archiveStarterVue}}', currentArchives.starterVue)
    .replaceAll('{{archiveStarterNext}}', currentArchives.starterNext)
    .replaceAll('{{archiveStarterHtml}}', currentArchives.starterHtml)
    .replaceAll('{{archiveStarterReactNative}}', currentArchives.starterReactNative);
}

if (!fs.existsSync(layoutFile)) {
  console.error('Missing layout:', layoutFile);
  process.exit(1);
}

const layout = fs.readFileSync(layoutFile, 'utf8');
const nav = JSON.parse(fs.readFileSync(navFile, 'utf8'));

// Collect all content fragments
function walk(dir, base = '') {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('_')) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walk(full, path.posix.join(base, entry.name)));
    } else if (entry.name.endsWith('.html')) {
      const route = path.posix.join(base, entry.name).replace(/\.html$/, '');
      results.push({ full, route });
    }
  }
  return results;
}

function parseFrontmatter(content) {
  const m = content.match(/^<!--([\s\S]*?)-->/) || content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const meta = { title: '', description: '', section: '', order: 999 };
  if (m) {
    for (const line of m[1].split('\n')) {
      const idx = line.indexOf(':');
      if (idx > -1) {
        const key = line.slice(0, idx).trim().toLowerCase();
        const val = line.slice(idx + 1).trim();
        if (key in meta) meta[key] = val;
      }
    }
  }
  // strip the frontmatter comment
  const body = m ? content.slice(m[0].length).trim() : content.trim();
  return { meta, body };
}

// Build sidebar HTML from nav tree + active section
function renderSidebar(sections, activeRoute, titleMap) {
  const activeDepth = activeRoute.split('/').length; // e.g., 'getting-started/introduction' -> 2
  const prefix = '../'.repeat(activeDepth - 1);
  const parts = [];
  for (const section of sections) {
    const items = section.pages.filter((p) => titleMap[p.route]);
    if (!items.length) continue;
    parts.push(`<h6 class="docs-nav-section">${section.title}</h6>`);
    parts.push(`<ul class="docs-nav-list">`);
    for (const item of items) {
      const href =
        item.route === 'index' ? prefix + '../index.html' : prefix + item.route + '.html';
      const active = item.route === activeRoute ? ' class="active"' : '';
      parts.push(`<li><a href="${href}"${active}>${titleMap[item.route]}</a></li>`);
    }
    parts.push(`</ul>`);
  }
  return parts.join('\n');
}

// Render a breadcrumb from the active route
function renderBreadcrumb(sections, activeRoute, title) {
  const activeDepth = activeRoute.split('/').length;
  const prefix = '../'.repeat(activeDepth);
  let sectionTitle = '';
  for (const s of sections) {
    if (s.pages.some((p) => p.route === activeRoute)) sectionTitle = s.title;
  }
  return `
    <nav aria-label="breadcrumb">
      <ol class="breadcrumb">
        <li class="breadcrumb-item"><a href="${prefix}index.html">Home</a></li>
        ${sectionTitle ? `<li class="breadcrumb-item">${sectionTitle}</li>` : ''}
        <li class="breadcrumb-item active" aria-current="page">${title}</li>
      </ol>
    </nav>`;
}

// Render previous/next navigation
function prevNext(sections, activeRoute, titleMap) {
  const activeDepth = activeRoute.split('/').length;
  const prefix = '../'.repeat(activeDepth - 1);
  const flat = [];
  for (const s of sections) {
    for (const p of s.pages) {
      if (!titleMap[p.route]) continue;
      flat.push({ route: p.route, title: titleMap[p.route], section: s.title });
    }
  }
  const idx = flat.findIndex((p) => p.route === activeRoute);
  const prev = idx > 0 ? flat[idx - 1] : null;
  const next = idx < flat.length - 1 ? flat[idx + 1] : null;
  const link = (item) =>
    item
      ? `
    <div class="docs-pager-item">
      <span class="docs-pager-label">${item.section}</span>
      <a class="docs-pager-link" href="${item.route === 'index' ? prefix + '../index.html' : prefix + item.route + '.html'}">${item.title}</a>
    </div>`
      : '<div></div>';
  return `
  <nav class="docs-pager" aria-label="Previous and next navigation">
    ${link(prev)}
    ${link(next)}
  </nav>`;
}

// Safely strip HTML tags recursively until none remain
function stripHtml(str) {
  if (!str) return '';
  let prev;
  let clean = String(str);
  do {
    prev = clean;
    clean = clean.replace(/<[^>]*>/g, '');
  } while (clean !== prev);
  return clean.trim();
}

// Safely escape HTML characters
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Build table of contents from headings in body
function renderToc(body) {
  const headings = [];
  const re = /<h([23])[^>]*\bid="([^"]+)"[^>]*>(.*?)<\/h\1>/g;
  let m;
  while ((m = re.exec(body)) !== null) {
    headings.push({ level: Number(m[1]), id: m[2], text: stripHtml(m[3]) });
  }
  if (!headings.length) return '';
  const items = headings
    .map((h) => `<li class="toc-${h.level}"><a href="#${h.id}">${escapeHtml(h.text)}</a></li>`)
    .join('\n');
  return `
    <div class="docs-toc d-none d-lg-block">
      <h6 class="docs-toc-title">On this page</h6>
      <ul>${items}</ul>
    </div>`;
}

// Escape CSS-valid heading IDs
function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

// Build full title map once from all pages
const allPages = [];
for (const s of nav) for (const p of s.pages) allPages.push(p);
const fullTitleMap = {};
allPages.forEach((p) => {
  fullTitleMap[p.route] = p.title;
});
for (const fileDef of walk(srcDir)) {
  const data = parseFrontmatter(fs.readFileSync(fileDef.full, 'utf8'));
  fullTitleMap[path.posix.join(path.relative(srcDir, fileDef.full)).replace(/\.html$/, '')] =
    data.meta.title;
}

const siteNav = fs.existsSync(siteNavFile) ? JSON.parse(fs.readFileSync(siteNavFile, 'utf8')) : [];

const headerNav = fs.existsSync(headerNavFile)
  ? JSON.parse(fs.readFileSync(headerNavFile, 'utf8'))
  : [];

const versionsList = fs.existsSync(versionsFile)
  ? JSON.parse(fs.readFileSync(versionsFile, 'utf8'))
  : [];

export function renderVersionSwitcher(rootPrefix = '', version = VERSION) {
  const archiveItems = versionsList
    .map(
      (v) =>
        `                <li><a class="dropdown-item" href="${v.url}" target="_blank" rel="noopener"><span>v${escapeHtml(v.version)}</span></a></li>`
    )
    .join('\n');
  return `<!-- Version Switcher Dropdown -->
            <div class="dropdown d-inline-block">
              <button class="btn btn-sm btn-outline-secondary dropdown-toggle rounded-pill py-0 px-2 fw-medium"
                type="button" data-boodoo-toggle="dropdown" aria-expanded="false" title="Version Switcher">
                <span>v${escapeHtml(version)}</span>
              </button>
              <ul class="dropdown-menu dropdown-menu-end shadow-sm version-dropdown-menu">
                <li><span class="dropdown-header">Active Release</span></li>
                <li><a class="dropdown-item active d-flex justify-content-between align-items-center gap-0.5 text-nowrap flex-column"
                    href="${rootPrefix}docs/about/changelog.html"><span>v${escapeHtml(version)} (Latest)</span> <span
                      class="badge bg-light text-primary">Current</span></a></li>
                <li>
                  <hr class="dropdown-divider">
                </li>
                <li><span class="dropdown-header">Release Archives</span></li>
${archiveItems}
                <li><a class="dropdown-item" href="https://github.com/prashmaybe/boodoo/releases" target="_blank"
                    rel="noopener"><span>All Releases &rarr;</span></a></li>
              </ul>
            </div>`;
}

export function renderHeaderActions(rootPrefix = '') {
  return headerNav
    .map((item) => {
      const href = item.external ? item.href : `${rootPrefix}${item.href}`;
      const extAttrs = item.external ? ' target="_blank" rel="noopener"' : '';
      const titleAttr = item.title ? ` title="${escapeHtml(item.title)}"` : '';
      return `<a class="btn ${item.variant} btn-sm rounded-pill px-1 d-none d-sm-inline-flex" href="${href}"${extAttrs}${titleAttr}><span>${escapeHtml(item.label)}</span></a>`;
    })
    .join('\n          ');
}

export function renderHeaderActionsMobile(rootPrefix = '') {
  const items = headerNav
    .map((item) => {
      const href = item.external ? item.href : `${rootPrefix}${item.href}`;
      const extAttrs = item.external ? ' target="_blank" rel="noopener"' : '';
      const titleAttr = item.title ? ` title="${escapeHtml(item.title)}"` : '';
      return `              <a class="btn ${item.variant} btn-sm rounded-pill px-2 flex-fill text-center" href="${href}"${extAttrs}${titleAttr}><span>${escapeHtml(item.label)}</span></a>`;
    })
    .join('\n');
  return `<div class="d-flex d-sm-none align-items-center gap-2 pt-2 border-top w-100 mt-2">\n${items}\n            </div>`;
}

export function renderTopNav(activeKey = 'docs', rootPrefix = '') {
  const items = siteNav
    .map((item) => {
      const isActive = item.key === activeKey;
      const href =
        activeKey === 'home' && item.href.startsWith('index.html#')
          ? item.href.slice('index.html'.length)
          : `${rootPrefix}${item.href}`;
      return `            <li class="nav-item"><a class="nav-link${isActive ? ' active' : ''}" href="${href}"><span>${escapeHtml(item.label)}</span></a></li>`;
    })
    .join('\n');
  return `<ul class="navbar-nav me-auto mb-0 fw-medium">\n${items}\n          </ul>`;
}

const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const VERSION = pkg.version;
const sizes = getDistSizes();
const cdnUrlsFile = path.join(root, 'site', 'data', 'cdn-urls.json');
const cdnUrls = fs.existsSync(cdnUrlsFile) ? JSON.parse(fs.readFileSync(cdnUrlsFile, 'utf8')) : {};
const archiveUrls = getArchiveCdnUrls(VERSION);

// Build a page
function buildPage(sectionDef, { route, full }) {
  const source = fs.readFileSync(full, 'utf8');
  const { meta, body } = parseFrontmatter(source);
  const title = meta.title;

  // Ensure headings have ids for TOC + anchor links
  const bodyWithIds = body.replace(
    /<(h[23])(\s+[^>]*)?>(.*?)<\/\1>/gis,
    (fullTag, tag, attrs = '', inner) => {
      if (/\sid=/.test(attrs)) return fullTag;
      const text = stripHtml(inner);
      const id = slugify(text);
      if (!id) return fullTag;
      return `<${tag}${attrs} id="${id}">${inner}</${tag}>`;
    }
  );

  const sidebar = renderSidebar(nav, route, fullTitleMap);
  const breadcrumb = renderBreadcrumb(nav, route, title);
  const pager = prevNext(nav, route, fullTitleMap);
  const toc = renderToc(bodyWithIds);
  const hasToc = Boolean(toc.trim());
  const mainColClass = hasToc ? 'col-lg-6 col-xl-7' : 'col-lg-9 col-xl-10';
  const tocAside = hasToc ? `<aside class="col-lg-3 col-xl-3">\n${toc}\n</aside>` : '';

  const activeDepth = route.split('/').length;
  const rootPrefix = '../'.repeat(activeDepth);

  let bodyRendered = injectTemplateTokens(bodyWithIds, {
    version: VERSION,
    sizes,
    cdnUrls,
    archiveUrls,
  });

  const topNav = renderTopNav(
    route === 'getting-started/templates' ? 'templates' : 'docs',
    rootPrefix
  );
  const headerActions = renderHeaderActions(rootPrefix);
  const headerActionsMobile = renderHeaderActionsMobile(rootPrefix);
  const versionSwitcher = renderVersionSwitcher(rootPrefix, VERSION);

  let html = layout
    .replaceAll('{{rootPrefix}}', rootPrefix)
    .replaceAll('{{headerActions}}', headerActions)
    .replaceAll('{{headerActionsMobile}}', headerActionsMobile)
    .replaceAll('{{versionSwitcher}}', versionSwitcher)
    .replaceAll('{{topNav}}', topNav)
    .replaceAll('{{title}}', title)
    .replaceAll('{{description}}', meta.description || `${title} — boodoo docs`)
    .replaceAll('{{sidebar}}', sidebar)
    .replaceAll('{{breadcrumb}}', breadcrumb)
    .replaceAll('{{mainColClass}}', mainColClass)
    .replaceAll('{{tocAside}}', tocAside)
    .replaceAll('{{toc}}', toc)
    .replaceAll('{{content}}', () => bodyRendered)
    .replaceAll('{{prevnext}}', pager)
    .replaceAll('{{docstitle}}', title)
    .replaceAll('{{canonicalUrl}}', `https://boodooframework.com/docs/${route}.html`);

  return injectTemplateTokens(html, { version: VERSION, sizes, cdnUrls, archiveUrls });
}

// Build all pages
const files = walk(srcDir);
fs.mkdirSync(outDir, { recursive: true });
let count = 0;
for (const fileDef of files) {
  const outPath = path.join(outDir, fileDef.route + '.html');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const html = buildPage(null, fileDef);
  fs.writeFileSync(outPath, html);
  count++;
}
console.log(`Built ${count} docs pages → site/docs/`);

// Sync top navbar links from site/data/site-nav.json into standalone static pages
function syncStaticSiteNav() {
  const targets = [
    { file: path.join(root, 'site', 'index.html'), activeKey: 'home', rootPrefix: '' },
    {
      file: path.join(root, 'site', 'examples', 'index.html'),
      activeKey: 'examples',
      rootPrefix: '../',
    },
    { file: path.join(root, 'site', '404.html'), activeKey: '', rootPrefix: '/' },
  ];
  const navUlRe = /<ul class="navbar-nav me-auto mb-0 fw-medium">[\s\S]*?<\/ul>/;
  const headerActionsRe =
    /(<button class="theme-toggle-btn"[\s\S]*?<\/button>)([\s\S]*?)(<button class="navbar-toggler)/;
  const mobileActionsRe =
    /<div class="d-flex d-sm-none align-items-center gap-2 pt-2 border-top w-100 mt-2">[\s\S]*?<\/div>/;
  const versionSwitcherRe = /<!-- Version Switcher Dropdown -->[\s\S]*?<\/div>/;
  for (const t of targets) {
    if (!fs.existsSync(t.file)) continue;
    let html = fs.readFileSync(t.file, 'utf8');
    const orig = html;
    if (navUlRe.test(html)) {
      html = html.replace(navUlRe, renderTopNav(t.activeKey, t.rootPrefix));
    }
    if (headerActionsRe.test(html)) {
      html = html.replace(
        headerActionsRe,
        `$1\n          ${renderHeaderActions(t.rootPrefix)}\n          $3`
      );
    }
    if (mobileActionsRe.test(html)) {
      html = html.replace(mobileActionsRe, renderHeaderActionsMobile(t.rootPrefix));
    }
    if (versionSwitcherRe.test(html)) {
      html = html.replace(versionSwitcherRe, renderVersionSwitcher(t.rootPrefix, VERSION));
    }
    if (html !== orig) {
      fs.writeFileSync(t.file, html);
    }
  }
  console.log('Synced top nav and header actions from site/data/*.json into static pages');
}
syncStaticSiteNav();

// Copy static assets (site CSS writes are inline in layout; keep future-proof)
const staticSrc = path.join(root, 'site', 'assets');
const staticDst = path.join(root, 'site', 'docs', 'assets');
if (fs.existsSync(staticSrc)) {
  fs.cpSync(staticSrc, staticDst, { recursive: true });
  console.log('Copied site assets');
}

// Validate search catalog completeness across all documentation pages
const searchJsFile = path.join(staticSrc, 'search.js');
if (fs.existsSync(searchJsFile)) {
  const searchContent = fs.readFileSync(searchJsFile, 'utf8');
  const catalogMatch = searchContent.match(/const CATALOG = (\[[\s\S]*?\n  \];)/);
  if (catalogMatch) {
    const catalog = new Function(`return ${catalogMatch[1]}`)();
    const catalogRoutes = new Set(catalog.map((c) => c.route));
    const missing = files.filter((f) => !catalogRoutes.has(f.route));
    if (missing.length) {
      console.warn(
        `⚠️ Warning: ${missing.length} docs pages missing from search catalog:`,
        missing.map((f) => f.route).join(', ')
      );
    } else {
      console.log(
        `✅ Verified search catalog contains all ${catalogRoutes.size} documentation pages`
      );
    }
  }
}

// Validate component registry completeness
const registryFile = path.join(root, 'registry', 'components.json');
if (fs.existsSync(registryFile)) {
  const registry = JSON.parse(fs.readFileSync(registryFile, 'utf8'));
  const registeredDocs = new Set((registry.components || []).map((c) => c.docs));
  const componentPages = files.filter((f) => f.route.startsWith('components/'));
  const missingFromRegistry = componentPages.filter((f) => !registeredDocs.has(f.route));
  if (missingFromRegistry.length) {
    console.warn(
      `⚠️ Warning: ${missingFromRegistry.length} component pages missing from registry/components.json:`,
      missingFromRegistry.map((f) => f.route).join(', ')
    );
  } else {
    console.log(
      `✅ Verified component registry contains all ${registeredDocs.size} component pages`
    );
  }
}
