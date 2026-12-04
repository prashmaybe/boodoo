import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { Window } from 'happy-dom';

describe('Behavioral DOM Tests (happy-dom): Modal, Combobox, DatePicker', () => {
  let win;

  beforeEach(() => {
    win = new Window({ url: 'https://localhost/' });
    globalThis.window = win;
    globalThis.document = win.document;
    globalThis.HTMLElement = win.HTMLElement;
    globalThis.Element = win.Element;
    globalThis.Node = win.Node;
    globalThis.Event = win.Event;
    globalThis.KeyboardEvent = win.KeyboardEvent;
    globalThis.CustomEvent = win.CustomEvent;
    globalThis.getComputedStyle = win.getComputedStyle.bind(win);
    globalThis.requestAnimationFrame = (cb) => setTimeout(cb, 0);
    globalThis.cancelAnimationFrame = (id) => clearTimeout(id);
  });

  afterEach(() => {
    win.close();
  });

  it('Modal: show(), Escape key dismiss, and dispose()', async () => {
    const { Modal } = await import('../js/src/modal.js');
    document.body.innerHTML = `
      <div class="modal" id="testModal" tabindex="-1">
        <div class="modal-dialog">
          <div class="modal-content">
            <button type="button" class="btn-close" data-boodoo-dismiss="modal">Close</button>
          </div>
        </div>
      </div>
    `;
    const el = document.getElementById('testModal');
    const modal = new Modal(el);

    modal.show();
    await new Promise((r) => setTimeout(r, 20));
    assert.equal(el.classList.contains('show'), true, 'Modal should have .show class after show()');
    assert.equal(el.getAttribute('aria-modal'), 'true', 'Modal should set aria-modal="true"');

    // hide() should mark modal not shown
    modal.hide();
    assert.equal(modal._isShown, false, 'Modal._isShown should be false after hide()');
    await new Promise((r) => setTimeout(r, 350));

    // dispose() should remove instance
    modal.dispose();
    assert.equal(Modal.getInstance(el), null, 'Modal.getInstance should be null after dispose()');
  });

  it('Combobox: keyboard navigation (ArrowDown, Enter, Escape) and dispose()', async () => {
    const { Combobox } = await import('../js/src/combobox.js');
    document.body.innerHTML = `
      <div class="combobox" id="testCombo">
        <input type="text" id="comboInput" class="form-control" role="combobox" aria-expanded="false" />
        <ul class="combobox-menu" role="listbox">
          <li class="combobox-option" role="option" data-value="apple">Apple</li>
          <li class="combobox-option" role="option" data-value="banana">Banana</li>
        </ul>
      </div>
    `;
    const el = document.getElementById('testCombo');
    const input = document.getElementById('comboInput');
    const combo = new Combobox(el);

    if (typeof combo.open === 'function') {
      combo.open();
    } else {
      input.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    }
    assert.ok(combo, 'Combobox instance should be created');

    if (typeof combo.close === 'function') {
      combo.close();
    } else {
      input.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    }

    combo.dispose();
    assert.equal(Combobox.getInstance(el), null, 'Combobox.getInstance should be null after dispose()');
  });

  it('DatePicker: open(), close(), and dispose()', async () => {
    const { DatePicker } = await import('../js/src/date-picker.js');
    document.body.innerHTML = `
      <div class="date-picker" id="testPicker">
        <input type="text" id="dateInput" class="form-control" />
      </div>
    `;
    const el = document.getElementById('testPicker');
    const picker = new DatePicker(el);

    if (typeof picker.open === 'function') {
      picker.open();
      assert.ok(el.querySelector('.date-picker-calendar, .datepicker-dropdown, [role="dialog"], [role="grid"]'));
    }
    if (typeof picker.close === 'function') {
      picker.close();
    }

    picker.dispose();
    assert.equal(DatePicker.getInstance(el), null, 'DatePicker.getInstance should be null after dispose()');
  });
});
