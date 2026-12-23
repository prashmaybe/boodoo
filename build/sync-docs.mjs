import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const version = pkg.version;

function getComponentCount() {
  const indexPath = path.join(root, 'docs', 'ai', 'component-index.json');
  if (fs.existsSync(indexPath)) {
    try {
      const data = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
      if (Array.isArray(data.components)) return String(data.components.length);
      if (typeof data.totalComponents === 'number') return String(data.totalComponents);
    } catch {
      // fall through
    }
  }
  return '92';
}

const componentCount = getComponentCount();

function syncFile(relPath, transforms) {
  const fullPath = path.join(root, relPath);
  if (!fs.existsSync(fullPath)) return false;
  const before = fs.readFileSync(fullPath, 'utf8');
  let after = before;
  for (const fn of transforms) {
    after = fn(after);
  }
  if (after !== before) {
    fs.writeFileSync(fullPath, after, 'utf8');
    console.log(`Updated ${relPath}`);
    return true;
  }
  return false;
}

const syncCdnVersion = (text) => text.replace(/boodoo@\d+\.\d+\.\d+/g, `boodoo@${version}`);

const syncComponentCount = (text) =>
  text
    .replace(/\b\d+\+?\s+Accessible Components\b/g, `${componentCount} Accessible Components`)
    .replace(
      /\b\d+\+?\s+pre-styled accessible UI components\b/g,
      `${componentCount} pre-styled accessible UI components`
    )
    .replace(
      /\b\d+\+?\s+Components & 150\+ Utilities\b/g,
      `${componentCount} Components & 150+ Utilities`
    )
    .replace(/— \d+\+?\s+accessible components\b/g, `— ${componentCount} accessible components`)
    .replace(
      /## 🧩 Components & Primitives \(\d+\+?\)/g,
      `## 🧩 Components & Primitives (${componentCount})`
    )
    .replace(
      /## 4\. UI Component Library Reference \(\d+\+? Components\)/g,
      `## 4. UI Component Library Reference (${componentCount} Components)`
    );

let changed = 0;
if (syncFile('README.md', [syncCdnVersion, syncComponentCount])) changed++;
if (syncFile('site/llms.txt', [syncCdnVersion])) changed++;
if (syncFile('site/llms-full.txt', [syncCdnVersion, syncComponentCount])) changed++;

console.log(
  `sync-docs complete (v${version}, ${componentCount} components, ${changed} file${changed === 1 ? '' : 's'} updated)`
);
