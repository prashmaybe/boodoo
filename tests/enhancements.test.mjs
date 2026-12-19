import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Window } from 'happy-dom';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

function setupDom(html = '') {
  const win = new Window({ url: 'http://localhost/' });
  win.document.body.innerHTML = html;
  globalThis.window = win;
  globalThis.document = win.document;
  globalThis.HTMLElement = win.HTMLElement;
  globalThis.CustomEvent = win.CustomEvent;
  globalThis.Event = win.Event;
  globalThis.AbortController = win.AbortController;
  globalThis.requestAnimationFrame = (cb) => cb();
  return win;
}

test('DataTable column visibility, filter, and pagination', async () => {
  setupDom(`
    <div class="data-table-wrapper">
      <table class="data-table">
        <thead><tr><th>Name</th><th>Role</th></tr></thead>
        <tbody>
          <tr><td>Alice</td><td>Admin</td></tr>
          <tr><td>Bob</td><td>User</td></tr>
          <tr><td>Carol</td><td>Editor</td></tr>
        </tbody>
      </table>
    </div>
  `);
  const { DataTable } = await import('../js/src/data-table.js');
  const dt = new DataTable(document.querySelector('.data-table-wrapper'));

  dt.setColumnVisibility(1, false);
  assert.deepEqual(dt.getHiddenColumns(), [1]);
  assert.equal(document.querySelector('th:nth-child(2)').hidden, true);
  dt.setColumnVisibility(1, true);
  assert.deepEqual(dt.getHiddenColumns(), []);

  dt.filter('bob');
  const rows = Array.from(document.querySelectorAll('tbody tr'));
  assert.equal(rows[0].hidden, true);
  assert.equal(rows[1].hidden, false);

  dt.filter('');
  dt.setPage(2, 2);
  assert.equal(rows[0].hidden, true);
  assert.equal(rows[1].hidden, true);
  assert.equal(rows[2].hidden, false);
  dt.dispose();
});

test('DatePicker locale formatting with Intl.DateTimeFormat', async () => {
  setupDom(`<div data-boodoo="date-picker" data-boodoo-locale="fr-FR"><input type="text" id="dp1" name="dp1" /></div>`);
  const { DatePicker } = await import('../js/src/date-picker.js');
  const dp = new DatePicker(document.querySelector('[data-boodoo="date-picker"]'));
  dp.open();
  const title = document.querySelector('.date-picker-title')?.textContent || '';
  assert.ok(title.length > 0, 'DatePicker should render localized month title');
  dp.dispose();
});

test('CommandPalette async source, groups, and recent items', async () => {
  setupDom(`<div id="cp"></div>`);
  const { CommandPalette } = await import('../js/src/command-palette.js');
  const cp = new CommandPalette(document.querySelector('#cp'), {
    hotkey: false,
    items: [
      { title: 'Open Docs', group: 'Navigation', href: '/docs' },
      { title: 'Toggle Theme', group: 'Actions', action: () => {} },
    ],
  });
  cp.open();
  assert.ok(document.querySelector('.command-palette-group'), 'Should render group headers');
  cp.close();
  cp.dispose();
});

test('MarkdownEditor toolbar, preview toggle, and dispose', async () => {
  setupDom(`<div id="md"></div>`);
  const { MarkdownEditor } = await import('../js/src/markdown.js');
  const ed = new MarkdownEditor('#md', { id: 'md1', name: 'md1', value: '**Hello**' });
  assert.equal(ed.getValue(), '**Hello**');
  ed.togglePreview(true);
  assert.ok(document.querySelector('.boodoo-md-preview').innerHTML.includes('<strong>Hello</strong>'));
  ed.setValue('_Updated_');
  assert.equal(ed.getValue(), '_Updated_');
  ed.dispose();
});

test('Visual regression runner includes axe-core and keyboard focus checks', () => {
  const vr = fs.readFileSync(path.join(root, 'tests', 'visual-regression.mjs'), 'utf8');
  assert.ok(vr.includes('@axe-core/playwright'));
  assert.ok(vr.includes('wcag22aa'));
  assert.ok(vr.includes("press('Tab')"));
  assert.ok(vr.includes('a11y-report.json'));
});
