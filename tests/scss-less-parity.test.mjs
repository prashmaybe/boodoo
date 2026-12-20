import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const ROOT = path.resolve(process.cwd());
const SCSS_DIR = path.join(ROOT, 'scss');
const LESS_DIR = path.join(ROOT, 'less');

function listPartials(baseDir, subdir, ext) {
  const dir = path.join(baseDir, subdir);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(ext))
    .map((f) => f.slice(0, -ext.length))
    .sort();
}

test('SCSS and LESS have 1:1 partial file parity for components, forms, and content', () => {
  for (const subdir of ['components', 'forms', 'content']) {
    const scssFiles = new Set(listPartials(SCSS_DIR, subdir, '.scss'));
    const lessFiles = new Set(listPartials(LESS_DIR, subdir, '.less'));

    const onlyScss = [...scssFiles].filter((f) => !lessFiles.has(f));
    const onlyLess = [...lessFiles].filter((f) => !scssFiles.has(f));

    assert.deepEqual(
      onlyScss,
      [],
      `Missing LESS partials in less/${subdir}/: ${onlyScss.join(', ')}`
    );
    assert.deepEqual(
      onlyLess,
      [],
      `Extra LESS partials in less/${subdir}/ not in scss/${subdir}/: ${onlyLess.join(', ')}`
    );
  }
});

test('SCSS and LESS compiled outputs both exist and contain core component selectors', () => {
  const scssCssPath = path.join(ROOT, 'dist', 'css', 'boodoo.css');
  const lessCssPath = path.join(ROOT, 'dist', 'css', 'boodoo.less.css');

  assert.ok(fs.existsSync(scssCssPath), 'dist/css/boodoo.css must exist');
  assert.ok(fs.existsSync(lessCssPath), 'dist/css/boodoo.less.css must exist');

  const scssCss = fs.readFileSync(scssCssPath, 'utf8');
  const lessCss = fs.readFileSync(lessCssPath, 'utf8');

  for (const selector of [
    '.form-switch',
    '.pricing-card',
    '.usage-meter',
    '.api-key-field',
    '.notification-center',
    '.avatar-group',
    '.boodoo-md-editor',
  ]) {
    assert.ok(scssCss.includes(selector), `SCSS output missing ${selector}`);
    assert.ok(lessCss.includes(selector), `LESS output missing ${selector}`);
  }
});
