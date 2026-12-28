// =====================================================================
// BOODOO JS — Fullscreen Dialog Component
// Handles mobile & desktop modal full-screen immersive viewports.
// =====================================================================

import { BaseComponent } from './base-component.js';
import { createFocusTrap } from './a11y.js';
import { triggerEvent } from './util.js';

export class DialogFullscreen extends BaseComponent {
  static get NAME() {
    return 'dialogFullscreen';
  }

  constructor(element, config = {}) {
    super(element, config);
    this._isOpen = this._element.classList.contains('show');
    const closeAttr = this._element.getAttribute('data-boodoo-close-button');
    this._showCloseButton =
      this._config.closeButton !== undefined
        ? Boolean(this._config.closeButton)
        : closeAttr !== 'false';
    this._injectedCloseBtn = null;

    if (
      this._showCloseButton &&
      typeof document !== 'undefined' &&
      !this._element.querySelector('[data-boodoo-dismiss="dialog-fullscreen"], .btn-close')
    ) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-close dialog-fullscreen-close';
      btn.setAttribute('data-boodoo-dismiss', 'dialog-fullscreen');
      btn.setAttribute('aria-label', 'Close');
      const header = this._element.querySelector('.dialog-fullscreen-header');
      (header || this._element).appendChild(btn);
      this._injectedCloseBtn = btn;
    }

    this._closeButtons = this._element.querySelectorAll(
      '[data-boodoo-dismiss="dialog-fullscreen"], .btn-close'
    );
    this._onKeyDown = this._onKeyDown.bind(this);
    this._releaseFocusTrap = null;

    this._bindEvents();
  }

  _bindEvents() {
    this._closeButtons.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        this.hide();
      });
    });

    if (typeof document !== 'undefined') {
      document.addEventListener('keydown', this._onKeyDown);
    }
  }

  _onKeyDown(e) {
    if (e.key === 'Escape' && this._isOpen) {
      e.preventDefault();
      this.hide();
    }
  }

  show() {
    if (this._isOpen) return;
    this._isOpen = true;
    this._element.style.display = 'flex';
    this._element.classList.add('show');
    this._element.setAttribute('aria-hidden', 'false');
    if (typeof document !== 'undefined' && document.body) {
      document.body.style.overflow = 'hidden';
    }
    this._releaseFocusTrap = createFocusTrap(this._element);
    triggerEvent(this._element, 'boodoo.shown.dialogfullscreen');
  }

  hide() {
    if (!this._isOpen) return;
    this._isOpen = false;
    if (this._releaseFocusTrap) {
      this._releaseFocusTrap();
      this._releaseFocusTrap = null;
    }
    this._element.classList.remove('show');
    this._element.style.display = 'none';
    this._element.setAttribute('aria-hidden', 'true');
    if (typeof document !== 'undefined' && document.body) {
      document.body.style.overflow = '';
    }
    triggerEvent(this._element, 'boodoo.hidden.dialogfullscreen');
  }

  toggle() {
    if (this._isOpen) {
      this.hide();
    } else {
      this.show();
    }
  }

  dispose() {
    if (this._releaseFocusTrap) {
      this._releaseFocusTrap();
      this._releaseFocusTrap = null;
    }
    if (typeof document !== 'undefined') {
      document.removeEventListener('keydown', this._onKeyDown);
      if (this._isOpen && document.body) {
        document.body.style.overflow = '';
      }
    }
    if (this._injectedCloseBtn && this._injectedCloseBtn.parentNode) {
      this._injectedCloseBtn.parentNode.removeChild(this._injectedCloseBtn);
      this._injectedCloseBtn = null;
    }
    super.dispose();
  }
}

if (typeof document !== 'undefined') {
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-boodoo-toggle="dialog-fullscreen"]');
    if (!trigger) return;
    const selector = trigger.getAttribute('data-boodoo-target') || trigger.getAttribute('href');
    if (!selector || selector === '#') return;
    const target = document.querySelector(selector);
    if (!target) return;
    e.preventDefault();
    DialogFullscreen.getOrCreateInstance(target).toggle();
  });
}

export default DialogFullscreen;
