import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { loadTemplateCatalog, parseArgs, scaffoldUiTemplate } from '../bin/create-boodoo.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const TEMPLATES_DIR = path.join(ROOT, 'templates');

test('templates/index.json lists all 20 templates with valid files', () => {
  const catalog = loadTemplateCatalog();
  assert.equal(catalog.templates.length, 20);
  assert.equal(catalog.categories.length, 5);

  for (const tpl of catalog.templates) {
    const baseDir = path.join(TEMPLATES_DIR, tpl.path);
    assert.ok(fs.existsSync(path.join(baseDir, 'template.json')), `Missing template.json for ${tpl.id}`);
    assert.ok(fs.existsSync(path.join(baseDir, 'README.md')), `Missing README.md for ${tpl.id}`);
    assert.ok(fs.existsSync(path.join(baseDir, 'html', 'index.html')), `Missing html/index.html for ${tpl.id}`);
    assert.ok(fs.existsSync(path.join(baseDir, 'react', 'App.jsx')), `Missing react/App.jsx for ${tpl.id}`);
    assert.ok(fs.existsSync(path.join(baseDir, 'vue', 'App.vue')), `Missing vue/App.vue for ${tpl.id}`);
  }
});

test('all form controls in templates include id or name attributes', () => {
  const catalog = loadTemplateCatalog();
  const formTagRe = /<(input|select|textarea)\b([^>]*)>/gi;

  for (const tpl of catalog.templates) {
    const files = [
      path.join(TEMPLATES_DIR, tpl.path, 'html', 'index.html'),
      path.join(TEMPLATES_DIR, tpl.path, 'react', 'App.jsx'),
      path.join(TEMPLATES_DIR, tpl.path, 'vue', 'App.vue'),
    ];
    for (const file of files) {
      const content = fs.readFileSync(file, 'utf8');
      let match;
      while ((match = formTagRe.exec(content)) !== null) {
        const attrs = match[2];
        const hasIdOrName = /\b(id|name|htmlFor)\s*=/.test(attrs);
        assert.ok(hasIdOrName, `Form control <${match[1]}> missing id/name in ${file}`);
      }
    }
  }
});

test('create-boodoo CLI parses --platform and scaffolds UI templates', () => {
  const parsed = parseArgs(['my-login', '--template', 'login', '--platform', 'react']);
  assert.equal(parsed.projectName, 'my-login');
  assert.equal(parsed.template, 'login');
  assert.equal(parsed.platform, 'react');

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'boodoo-tpl-'));
  try {
    const result = scaffoldUiTemplate({ targetDir: tmpDir, templateId: 'login', platform: 'react' });
    assert.equal(result.platform, 'react');
    assert.ok(fs.existsSync(path.join(tmpDir, 'App.jsx')));
    assert.ok(fs.existsSync(path.join(tmpDir, 'template.json')));
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
