import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';

const dom = new JSDOM('<!DOCTYPE html><html><body></body></html>', {
  url: 'https://boodooframework.com/',
  pretendToBeVisual: true,
});

// Bind DOM globals before importing boodoo modules
globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.HTMLElement = dom.window.HTMLElement;
globalThis.Element = dom.window.Element;
globalThis.Node = dom.window.Node;
globalThis.CustomEvent = dom.window.CustomEvent;
globalThis.Event = dom.window.Event;
globalThis.KeyboardEvent = dom.window.KeyboardEvent;
globalThis.MouseEvent = dom.window.MouseEvent;
globalThis.getComputedStyle = dom.window.getComputedStyle.bind(dom.window);
globalThis.requestAnimationFrame = (cb) => setTimeout(cb, 0);
globalThis.cancelAnimationFrame = (id) => clearTimeout(id);

if (!globalThis.navigator) {
  Object.defineProperty(globalThis, 'navigator', {
    value: dom.window.navigator,
    configurable: true,
  });
}

const boodoo = await import('../js/boodoo.js');
const {
  Alert,
  Banner,
  Button,
  Collapse,
  Accordion,
  Modal,
  Dropdown,
  Toast,
  Tooltip,
  Popover,
  Offcanvas,
  FormValidator,
  a11y,
} = boodoo;

test('Alert: close(), getOrCreateInstance(), and dispose()', () => {
  document.body.innerHTML = `
    <div id="alert1" class="alert alert-primary show">
      <span>Hello</span>
      <button type="button" class="btn-close" data-boodoo-dismiss="alert"></button>
    </div>
  `;
  const el = document.getElementById('alert1');
  const instance = Alert.getOrCreateInstance(el);
  assert.ok(instance);
  assert.equal(Alert.getInstance(el), instance);

  instance.close();
  instance.dispose();
  assert.equal(Alert.getInstance(el), null);
});

test('Banner: close() and dispose()', () => {
  document.body.innerHTML = `
    <div id="banner1" class="banner show">
      <p>Notice</p>
      <button type="button" data-boodoo-dismiss="banner">Close</button>
    </div>
  `;
  const el = document.getElementById('banner1');
  const banner = Banner.getOrCreateInstance(el);
  assert.ok(banner);
  banner.close();
  banner.dispose();
  assert.equal(Banner.getInstance(el), null);
});

test('Button: toggle() and dispose()', () => {
  document.body.innerHTML = `<button id="btn1" type="button" class="btn btn-primary" data-boodoo-toggle="button">Toggle</button>`;
  const el = document.getElementById('btn1');
  const btn = Button.getOrCreateInstance(el);
  assert.equal(el.classList.contains('active'), false);
  btn.toggle();
  assert.equal(el.classList.contains('active'), true);
  assert.equal(el.getAttribute('aria-pressed'), 'true');
  btn.toggle();
  assert.equal(el.classList.contains('active'), false);
  assert.equal(el.getAttribute('aria-pressed'), 'false');
  btn.dispose();
});

test('Collapse: show(), hide(), toggle(), and dispose()', async () => {
  document.body.innerHTML = `
    <div id="acc1" class="accordion">
      <div class="accordion-item">
        <button type="button" class="accordion-button" data-boodoo-toggle="collapse" data-boodoo-target="#col1">Item 1</button>
        <div id="col1" class="accordion-collapse collapse">
          <div class="accordion-body"><p>Body 1</p></div>
        </div>
      </div>
    </div>
  `;
  const colEl = document.getElementById('col1');
  const collapse = Collapse.getOrCreateInstance(colEl, { toggle: false });
  collapse.show();
  await new Promise((r) => setTimeout(r, 20));
  collapse.hide();
  await new Promise((r) => setTimeout(r, 20));
  collapse.toggle();
  await new Promise((r) => setTimeout(r, 20));
  collapse.dispose();
  assert.equal(Collapse.getInstance(colEl), null);
});

test('Modal: show(), hide(), toggle(), and dispose()', async () => {
  document.body.innerHTML = `
    <div id="modal1" class="modal" tabindex="-1">
      <div class="modal-dialog">
        <div class="modal-content">
          <button type="button" class="btn-close" data-boodoo-dismiss="modal"></button>
        </div>
      </div>
    </div>
  `;
  const el = document.getElementById('modal1');
  const modal = Modal.getOrCreateInstance(el);
  modal.show();
  await new Promise((r) => setTimeout(r, 20));
  modal.hide();
  await new Promise((r) => setTimeout(r, 20));
  modal.toggle();
  await new Promise((r) => setTimeout(r, 20));
  modal.dispose();
  assert.equal(Modal.getInstance(el), null);
});

test('Dropdown: show(), hide(), toggle(), and dispose()', () => {
  document.body.innerHTML = `
    <div class="dropdown">
      <button id="dd1" type="button" class="btn dropdown-toggle" data-boodoo-toggle="dropdown">Menu</button>
      <ul class="dropdown-menu"><li><a class="dropdown-item" href="#a">A</a></li></ul>
    </div>
  `;
  const el = document.getElementById('dd1');
  const dd = Dropdown.getOrCreateInstance(el);
  dd.show();
  dd.hide();
  dd.toggle();
  dd.dispose();
});

test('Toast, Tooltip, Popover, Offcanvas: lifecycle and dispose()', () => {
  document.body.innerHTML = `
    <div id="toast1" class="toast"><div class="toast-body">Saved</div></div>
    <button id="tip1" type="button" data-boodoo-title="Tooltip text">Tip</button>
    <button id="pop1" type="button" data-boodoo-title="Pop" data-boodoo-content="Body">Pop</button>
    <div id="off1" class="offcanvas"><div class="offcanvas-body"><p>Nav</p></div></div>
  `;
  const toast = Toast.getOrCreateInstance(document.getElementById('toast1'), { autohide: false });
  toast.show();
  toast.hide();
  toast.dispose();

  const tip = Tooltip.getOrCreateInstance(document.getElementById('tip1'));
  tip.show();
  tip.hide();
  tip.dispose();

  const pop = Popover.getOrCreateInstance(document.getElementById('pop1'));
  pop.show();
  pop.hide();
  pop.dispose();

  const off = Offcanvas.getOrCreateInstance(document.getElementById('off1'));
  off.show();
  off.hide();
  off.dispose();
});

test('FormValidator: validate(), reset(), and dispose()', () => {
  document.body.innerHTML = `
    <form id="form1" novalidate>
      <input id="email" name="email" type="email" required value="" />
      <button type="submit">Submit</button>
    </form>
  `;
  const form = document.getElementById('form1');
  const validator = FormValidator.getOrCreateInstance(form);
  assert.equal(validator.validate(), false);

  document.getElementById('email').value = 'user@example.com';
  assert.equal(validator.validate(), true);
  validator.reset();
  validator.dispose();
});

test('a11y helpers: announce() and trapFocus()', () => {
  document.body.innerHTML = `
    <div id="trap">
      <button id="b1" type="button">First</button>
      <button id="b2" type="button">Last</button>
    </div>
  `;
  if (a11y && typeof a11y.announce === 'function') {
    a11y.announce('Saved successfully', 'polite');
  }
  if (a11y && typeof a11y.trapFocus === 'function') {
    const release = a11y.trapFocus(document.getElementById('trap'));
    if (typeof release === 'function') release();
  }
});
