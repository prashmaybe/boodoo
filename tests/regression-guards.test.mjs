import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { addComponent, runMigration } from '../bin/boodoo.mjs';

const root = path.resolve(import.meta.dirname, '..');

test('BoodooGlobal in js/boodoo.d.ts matches default boodoo object and toast.error', () => {
  const jsSrc = fs.readFileSync(path.join(root, 'js/boodoo.js'), 'utf8');
  const dtsSrc = fs.readFileSync(path.join(root, 'js/boodoo.d.ts'), 'utf8');

  const globalMatch = jsSrc.match(/const boodoo = \{([\s\S]*?)\n\};/);
  const dtsMatch = dtsSrc.match(/export interface BoodooGlobal \{([\s\S]*?)\n\}/);
  assert.ok(globalMatch, 'Could not find const boodoo = { ... } in js/boodoo.js');
  assert.ok(dtsMatch, 'Could not find export interface BoodooGlobal { ... } in js/boodoo.d.ts');

  const jsKeys = [...globalMatch[1].matchAll(/^\s*(\w+),?\s*$/gm)].map((m) => m[1]);
  const dtsKeys = [...dtsMatch[1].matchAll(/^\s*(\w+)\s*:/gm)].map((m) => m[1]);

  const missingInDts = jsKeys.filter((k) => !dtsKeys.includes(k));
  const extraInDts = dtsKeys.filter((k) => !jsKeys.includes(k) && k !== 'toast');

  assert.deepEqual(missingInDts, [], `BoodooGlobal missing in js/boodoo.d.ts: ${missingInDts.join(', ')}`);
  assert.deepEqual(extraInDts, [], `BoodooGlobal has extra keys not on default boodoo object: ${extraInDts.join(', ')}`);

  if (jsSrc.includes('boodoo.toast.error')) {
    assert.match(dtsMatch[1], /\berror\s*\(/, 'BoodooGlobal.toast is missing error()');
  }
});

test('less/_root.less dark mode does not use self-referential var(--boodoo-gray-*)', () => {
  const lessRoot = fs.readFileSync(path.join(root, 'less/_root.less'), 'utf8');
  const darkBlock = lessRoot.slice(lessRoot.indexOf('prefers-color-scheme: dark'));
  assert.ok(darkBlock.length > 0, 'less/_root.less must define dark mode');
  const badRefs = darkBlock.match(/--boodoo-(?:body-bg|body-color|body-secondary-bg|body-tertiary-bg|border-color|card-bg|dropdown-bg|dropdown-border-color|form-control-bg|form-control-border-color):\s*var\(--boodoo-gray-/g);
  assert.equal(badRefs, null, `Found self-referential dark-mode gray token(s) in less/_root.less: ${badRefs}`);
});

test('CLI addComponent copies transitive local JS dependencies', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'boodoo-guard-'));
  try {
    const res = addComponent('modal', tmp);
    assert.ok(res.files.some((f) => f.endsWith('modal.js')), 'modal.js should be copied');
    assert.ok(res.files.some((f) => f.endsWith('base-component.js')), 'base-component.js dependency should be copied');
    assert.ok(res.files.some((f) => f.endsWith('util.js')), 'util.js dependency should be copied');
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('CLI Tailwind codemod converts flex flex-col to d-flex flex-column', () => {
  const { output } = runMigration('<div class="flex flex-col"></div>', 'tailwind');
  assert.equal(output, '<div class="d-flex flex-column"></div>');
});

test('bin/create-boodoo.mjs uses fileURLToPath instead of raw URL pathname', () => {
  const src = fs.readFileSync(path.join(root, 'bin/create-boodoo.mjs'), 'utf8');
  assert.equal(src.includes('new URL(import.meta.url).pathname'), false, 'Use fileURLToPath(import.meta.url) for cross-platform paths with spaces');
});

test('SCSS and LESS compiled bundles have zero class parity gap', () => {
  const stripComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '');
  const scssCss = stripComments(fs.readFileSync(path.join(root, 'dist/css/boodoo.css'), 'utf8'));
  const lessCss = stripComments(fs.readFileSync(path.join(root, 'dist/css/boodoo.less.css'), 'utf8'));
  const re = /\.([a-zA-Z_-][a-zA-Z0-9_\\/-]*)/g;
  const scssClasses = new Set([...scssCss.matchAll(re)].map((m) => m[1]));
  const lessClasses = new Set([...lessCss.matchAll(re)].map((m) => m[1]));

  const missingInLess = [...scssClasses].filter((c) => !lessClasses.has(c));
  assert.deepEqual(
    missingInLess,
    [],
    `Found ${missingInLess.length} SCSS class(es) missing from dist/css/boodoo.less.css (run npm run css:less): ${missingInLess.slice(0, 20).join(', ')}`
  );
});
