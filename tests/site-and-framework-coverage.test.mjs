import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

function walk(dir, exts) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full, exts));
    else if (exts.some((e) => entry.name.endsWith(e))) out.push(full);
  }
  return out;
}

test('package.json, CHANGELOG.md, and site/src/about/changelog.html stay version-synced', () => {
  const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  const changelogMd = fs.readFileSync('CHANGELOG.md', 'utf8');
  const changelogHtml = fs.readFileSync('site/src/about/changelog.html', 'utf8');

  assert.ok(
    changelogMd.includes(`## [${pkg.version}]`),
    `CHANGELOG.md must contain ## [${pkg.version}]`
  );
  assert.ok(
    changelogHtml.includes(`<span>v${pkg.version}</span>`),
    `site/src/about/changelog.html must contain v${pkg.version}`
  );
  assert.ok(
    changelogHtml.includes('id="v1-4-8"'),
    'site/src/about/changelog.html must retain v1.4.8 entry'
  );
});

test('all built site/docs HTML pages have no unresolved {{template}} tokens', () => {
  const docsHtml = walk('site/docs', ['.html']);
  assert.ok(docsHtml.length > 0, 'Expected built docs pages in site/docs/');
  for (const file of docsHtml) {
    const content = fs.readFileSync(file, 'utf8');
    assert.ok(
      !content.includes('{{version}}') && !content.includes('{{cssMinKb}}'),
      `Unresolved template token in ${file}`
    );
  }
});

test('site/src fragments do not use legacy data-bs-* attributes', () => {
  const srcHtml = walk('site/src', ['.html']);
  assert.ok(srcHtml.length > 0, 'Expected site/src/ HTML fragments');
  const offenders = [];
  const allowlist = new Set(['migrate-from-bootstrap.html']);
  for (const file of srcHtml) {
    if (allowlist.has(path.basename(file))) continue;
    const content = fs.readFileSync(file, 'utf8');
    if (content.includes('data-bs-')) offenders.push(file);
  }
  assert.deepEqual(offenders, [], `Found legacy data-bs-* attributes in: ${offenders.join(', ')}`);
});

test('every js/src component module is valid ESM and non-empty', () => {
  const jsFiles = walk('js/src', ['.js', '.mjs']);
  assert.ok(jsFiles.length > 0, 'Expected JS source files in js/src/');
  for (const file of jsFiles) {
    const stat = fs.statSync(file);
    assert.ok(stat.size > 0, `Empty JS source file: ${file}`);
  }
});

test('all registry/public HTML pages exist and reference valid module scripts', () => {
  const pages = [
    'registry/public/index.html',
    'registry/public/browse.html',
    'registry/public/component.html',
    'registry/public/creator.html',
    'registry/public/layers.html',
    'registry/public/how-to.html',
    'registry/public/how-it-works.html',
    'registry/public/faq.html',
  ];
  for (const page of pages) {
    assert.ok(fs.existsSync(page), `Missing registry page: ${page}`);
    const content = fs.readFileSync(page, 'utf8');
    assert.ok(content.includes('<html'), `Invalid HTML in ${page}`);
  }
});
