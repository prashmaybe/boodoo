// Generates docs/ai/component-index.json from the actual codebase
// (scss/components/, js/boodoo.js, react/, vue/, react-native/, examples/)
// so the MCP server and AI catalog never drift from the implementation.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const outPath = path.join(root, 'docs', 'ai', 'component-index.json');

// Read existing index to preserve curated descriptions/examples/features where present
let existingMap = new Map();
if (fs.existsSync(outPath)) {
  try {
    const existing = JSON.parse(fs.readFileSync(outPath, 'utf8'));
    for (const comp of existing.components || []) {
      existingMap.set(comp.name.toLowerCase(), comp);
    }
  } catch {
    // Ignore parse errors and regenerate fresh
  }
}

// Discover SCSS component partials
const scssDir = path.join(root, 'scss', 'components');
const scssFiles = fs.existsSync(scssDir)
  ? fs.readdirSync(scssDir).filter((f) => f.startsWith('_') && f.endsWith('.scss'))
  : [];

// Discover JS exports from js/boodoo.js
const jsEntry = fs.readFileSync(path.join(root, 'js', 'boodoo.js'), 'utf8');
const jsExportMatches = [...jsEntry.matchAll(/export\s*\{([^}]+)\}/g)];
const jsExports = new Set();
for (const m of jsExportMatches) {
  for (const name of m[1].split(',')) {
    const clean = name
      .trim()
      .split(/\s+as\s+/)[0]
      .trim();
    if (clean && /^[A-Z]/.test(clean)) {
      jsExports.add(clean);
    }
  }
}

// Discover React, Vue, React Native exports
const reactIndex = fs.existsSync(path.join(root, 'react', 'index.js'))
  ? fs.readFileSync(path.join(root, 'react', 'index.js'), 'utf8')
  : '';
const vueIndex = fs.existsSync(path.join(root, 'vue', 'index.js'))
  ? fs.readFileSync(path.join(root, 'vue', 'index.js'), 'utf8')
  : '';
const rnIndex = fs.existsSync(path.join(root, 'react-native', 'index.js'))
  ? fs.readFileSync(path.join(root, 'react-native', 'index.js'), 'utf8')
  : '';

// Discover examples
const examplesDir = path.join(root, 'examples');
const examplePaths = [];
if (fs.existsSync(examplesDir)) {
  for (const fw of fs.readdirSync(examplesDir)) {
    const fwDir = path.join(examplesDir, fw);
    if (!fs.statSync(fwDir).isDirectory()) continue;
    for (const ex of fs.readdirSync(fwDir)) {
      const exDir = path.join(fwDir, ex);
      if (fs.statSync(exDir).isDirectory()) {
        examplePaths.push(`examples/${fw}/${ex}`);
      }
    }
  }
}

function toTitleCase(slug) {
  return slug
    .replace(/^_/, '')
    .replace(/\.scss$/, '')
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function toPascalCase(slug) {
  return slug
    .replace(/^_/, '')
    .replace(/\.scss$/, '')
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join('');
}

const categoryMap = {
  modal: 'overlay',
  offcanvas: 'overlay',
  'bottom-sheet': 'overlay',
  'dialog-fullscreen': 'overlay',
  dialog: 'overlay',
  lightbox: 'overlay',
  popover: 'overlay',
  tooltip: 'overlay',
  'command-palette': 'overlay',
  'context-menu': 'overlay',
  toast: 'feedback',
  toasts: 'feedback',
  alert: 'feedback',
  alerts: 'feedback',
  banner: 'feedback',
  progress: 'feedback',
  skeleton: 'feedback',
  spinner: 'feedback',
  spinners: 'feedback',
  dropdown: 'navigation',
  dropdowns: 'navigation',
  nav: 'navigation',
  navbar: 'navigation',
  breadcrumb: 'navigation',
  breadcrumbs: 'navigation',
  pagination: 'navigation',
  sidebar: 'navigation',
  'mega-menu': 'navigation',
  stepper: 'navigation',
  tabs: 'navigation',
  'back-to-top': 'navigation',
  accordion: 'disclosure',
  collapse: 'disclosure',
  carousel: 'media',
  'audio-player': 'media',
  'image-compare': 'media',
  chart: 'data-display',
  'data-table': 'data-display',
  tables: 'data-display',
  'stat-widget': 'data-display',
  'activity-feed': 'data-display',
  'chat-thread': 'data-display',
  'kanban-board': 'data-display',
  'tree-view': 'data-display',
  'virtual-list': 'data-display',
  timeline: 'data-display',
  avatar: 'data-display',
  badge: 'data-display',
  badges: 'data-display',
  card: 'layout',
  cards: 'layout',
  'bento-grid': 'layout',
  splitter: 'layout',
  'floating-bar': 'layout',
  'fab-dock': 'layout',
  'speed-dial': 'layout',
  buttons: 'forms',
  button: 'forms',
  'button-group': 'forms',
  'chip-input': 'forms',
  'color-picker': 'forms',
  combobox: 'forms',
  'date-picker': 'forms',
  dropzone: 'forms',
  'filter-bar': 'forms',
  otp: 'forms',
  'password-meter': 'forms',
  rating: 'forms',
  'transfer-list': 'forms',
  markdown: 'content',
  tour: 'onboarding',
};

const components = [];
const seenSlugs = new Set();

for (const file of scssFiles) {
  const slug = file.replace(/^_/, '').replace(/\.scss$/, '');
  seenSlugs.add(slug);
  const title = toTitleCase(slug);
  const pascal = toPascalCase(slug);
  const existing = existingMap.get(title.toLowerCase()) || existingMap.get(slug.toLowerCase());

  const frameworks = new Set(['css']);
  const jsExport = jsExports.has(pascal)
    ? pascal
    : jsExports.has(pascal.replace(/s$/, ''))
      ? pascal.replace(/s$/, '')
      : null;
  if (jsExport) frameworks.add('vanilla-js');
  if (reactIndex.includes(pascal) || (jsExport && reactIndex.includes(jsExport))) {
    frameworks.add('react');
  }
  if (vueIndex.includes(pascal) || (jsExport && vueIndex.includes(jsExport))) {
    frameworks.add('vue');
  }
  if (rnIndex.includes(pascal) || (jsExport && rnIndex.includes(jsExport))) {
    frameworks.add('react-native');
  }

  const matchedExamples = examplePaths.filter(
    (ex) => ex.endsWith(`/${slug}`) || ex.endsWith(`/${slug.replace(/s$/, '')}`)
  );

  components.push({
    name: existing?.name || title,
    category: existing?.category || categoryMap[slug] || 'component',
    frameworks: existing?.frameworks || [...frameworks],
    cssClasses: existing?.cssClasses || [`.${slug}`],
    jsExport: existing?.jsExport ?? jsExport,
    documentation:
      existing?.documentation || `https://boodooframework.com/docs/components/${slug}.html`,
    features: existing?.features || ['CSS custom properties', 'dark mode', 'WCAG 2.2 AA'],
    examples: existing?.examples || matchedExamples,
  });
}

// Also add JS-only components not backed by a dedicated SCSS partial
for (const exp of jsExports) {
  const slug = exp.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
  if (seenSlugs.has(slug) || seenSlugs.has(`${slug}s`)) continue;
  const existing = existingMap.get(exp.toLowerCase()) || existingMap.get(slug);
  components.push({
    name: existing?.name || exp,
    category: existing?.category || categoryMap[slug] || 'component',
    frameworks: existing?.frameworks || ['vanilla-js'],
    cssClasses: existing?.cssClasses || [`.${slug}`],
    jsExport: exp,
    documentation:
      existing?.documentation || `https://boodooframework.com/docs/components/${slug}.html`,
    features: existing?.features || ['vanilla ES module', 'dispose() lifecycle'],
    examples: existing?.examples || [],
  });
}

components.sort((a, b) => a.name.localeCompare(b.name));

const output = {
  version: pkg.version,
  framework: 'boodoo',
  canonicalUrl: 'https://boodooframework.com/',
  generatedAt: new Date().toISOString(),
  components,
};

fs.writeFileSync(outPath, JSON.stringify(output, null, 2) + '\n', 'utf8');
console.log(`Generated ${outPath} with ${components.length} components (v${pkg.version})`);
