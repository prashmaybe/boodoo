// BOODOO — Offcanvas
// Slide-in panel (top/end/bottom/start) with backdrop.

import { BaseComponent } from './base-component.js';
import { createFocusTrap } from './a11y.js';
import {
  getElementFromSelector,
  triggerEvent,
  getTransitionDuration,
  emulateTransitionEnd,
  reflow,
} from './util.js';

export class Offcanvas extends BaseComponent {
  static get NAME() {
    return 'offcanvas';
  }

  static get selector() {
    return '.offcanvas';
  }

  constructor(target, config = {}) {
    super(target, config);
    this._backdrop = null;
    this._releaseFocusTrap = null;
  }

  static toggleVia(source) {
    const target = getElementFromSelector(source);
    if (!target) return;
    const offcanvas = Offcanvas.getOrCreateInstance(target);
    offcanvas.toggle();
  }

  toggle() {
    if (this._isShown) this.hide();
    else this.show();
  }

  show() {
    if (this._isShown) return;
    if (!triggerEvent(this._element, 'boodoo.show.offcanvas')) return;
    this._isShown = true;

    document.body.classList.add('modal-open', 'offcanvas-open');
    document.body.style.overflow = 'hidden';

    this._element.classList.add('showing');
    void reflow(this._element);
    this._element.classList.add('show');
    // force reflow then remove 'showing'
    void reflow(this._element);
    this._element.classList.remove('showing');

    this._createBackdrop();
    this._addKeydownListener();
    this._releaseFocusTrap = createFocusTrap(this._element);
    this._showTimeout = setTimeout(() => {
      if (!this._element) return;
      triggerEvent(this._element, 'boodoo.shown.offcanvas');
    }, 120);
  }

  hide() {
    if (!this._isShown) return;
    if (!triggerEvent(this._element, 'boodoo.hide.offcanvas')) return;
    this._isShown = false;
    this._removeKeydownListener();
    if (this._releaseFocusTrap) {
      this._releaseFocusTrap();
      this._releaseFocusTrap = null;
    }

    this._element.classList.add('hiding');
    this._element.classList.remove('show');
    const duration = getTransitionDuration(this._element);
    emulateTransitionEnd(this._element, duration).then(() => {
      if (this._element) {
        this._element.classList.remove('hiding');
        triggerEvent(this._element, 'boodoo.hidden.offcanvas');
      }
      this._removeBackdrop();
      if (typeof document !== 'undefined' && document.body) {
        document.body.classList.remove('modal-open', 'offcanvas-open');
        document.body.style.overflow = '';
      }
    });
  }

  _createBackdrop() {
    const backdrop = document.createElement('div');
    backdrop.className = 'offcanvas-backdrop fade';
    document.body.appendChild(backdrop);
    this._backdrop = backdrop;
    void reflow(backdrop);
    backdrop.classList.add('show');
    backdrop.addEventListener('click', () => {
      if (this._config.backdrop !== 'static') this.hide();
    });
  }

  _removeBackdrop() {
    if (this._backdrop) {
      const backdrop = this._backdrop;
      backdrop.classList.remove('show');
      this._backdrop = null;
      setTimeout(() => backdrop.parentNode && backdrop.parentNode.removeChild(backdrop), 200);
    }
  }

  _addKeydownListener() {
    this._bindKeydown = (event) => {
      if (event.key === 'Escape' && this._config.keyboard !== false) this.hide();
    };
    document.addEventListener('keydown', this._bindKeydown);
  }

  _removeKeydownListener() {
    if (this._bindKeydown) {
      document.removeEventListener('keydown', this._bindKeydown);
      this._bindKeydown = null;
    }
  }

  dispose() {
    if (this._showTimeout) {
      clearTimeout(this._showTimeout);
      this._showTimeout = null;
    }
    this._removeKeydownListener();
    if (this._releaseFocusTrap) {
      this._releaseFocusTrap();
      this._releaseFocusTrap = null;
    }
    this._removeBackdrop();
    if (this._element) {
      this._element.classList.remove('show', 'showing', 'hiding');
      this._element.setAttribute('aria-hidden', 'true');
    }
    if (typeof document !== 'undefined' && document.body) {
      document.body.classList.remove('modal-open', 'offcanvas-open');
      document.body.style.overflow = '';
    }
    this._isShown = false;
    super.dispose();
  }
}

// Data API
if (typeof document !== 'undefined') {
  document.addEventListener(
    'click',
    (event) => {
      const source = event.target.closest('[data-boodoo-toggle="offcanvas"]');
      if (source) {
        event.preventDefault();
        Offcanvas.toggleVia(source);
      }
      const closer = event.target.closest('[data-boodoo-dismiss="offcanvas"]');
      if (closer) {
        const offcanvas = Offcanvas.getInstance(closer.closest('.offcanvas'));
        if (offcanvas) offcanvas.hide();
      }
    },
    true
  );
}

export default Offcanvas;
