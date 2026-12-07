// =====================================================================
// BOODOO — Zero-Dependency CSS Purger & Vite Plugin
// Scans HTML/JSX/Vue/Svelte templates for used classes and removes
// unused single-class rules from compiled Boodoo CSS bundles.
// =====================================================================

import fs from 'node:fs';
import path from 'node:path';

export function extractUsedClasses(content) {
  const classes = new Set();
  const attrRegex = /(?:class|className)\s*=\s*["'`]([^"'`]+)["'`]/g;
  let match;
  while ((match = attrRegex.exec(content)) !== null) {
    match[1].split(/\s+/).forEach((cls) => {
      if (cls) classes.add(cls.trim());
    });
  }
  return classes;
}

export function purgeCss(css, usedClasses, safelist = []) {
  const safe = new Set([...usedClasses, ...safelist]);
  // Keep @rules, :root, html, body, and element selectors; filter simple .class { ... } rules
  return css.replace(/^\s*\.([a-zA-Z0-9_-]+)\s*\{[^}]*\}\s*$/gm, (full, cls) => {
    return safe.has(cls) ? full : '';
  });
}

export function boodooPurgePlugin(options = {}) {
  const {
    content = ['src/**/*.html', 'src/**/*.jsx', 'src/**/*.tsx', 'src/**/*.vue', 'src/**/*.svelte'],
    safelist = ['show', 'active', 'disabled', 'is-valid', 'is-invalid', 'fade'],
  } = options;

  return {
    name: 'boodoo-purge-css',
    enforce: 'post',
    generateBundle(_outputOptions, bundle) {
      const used = new Set();
      for (const pattern of content) {
        const baseDir = path.resolve(process.cwd(), pattern.split('*')[0] || '.');
        if (fs.existsSync(baseDir) && fs.statSync(baseDir).isDirectory()) {
          for (const entry of fs.readdirSync(baseDir, { withFileTypes: true })) {
            if (entry.isFile()) {
              const txt = fs.readFileSync(path.join(baseDir, entry.name), 'utf8');
              extractUsedClasses(txt).forEach((c) => used.add(c));
            }
          }
        }
      }
      for (const file of Object.values(bundle)) {
        if (
          file.type === 'asset' &&
          file.fileName.endsWith('.css') &&
          typeof file.source === 'string'
        ) {
          file.source = purgeCss(file.source, used, safelist);
        }
      }
    },
  };
}

export default boodooPurgePlugin;
