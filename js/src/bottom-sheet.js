// BOODOO — Bottom Sheet
// Mobile drawer sheet sliding from the bottom with unified pointer/drag gestures,
// velocity-aware swipe-to-dismiss, backdrop, focus trapping, and lifecycle teardown.

import { BaseComponent } from './base-component.js';
import { getElementFromSelector, triggerEvent, reflow } from './util.js';
import { createFocusTrap } from './a11y.js';

const NAME = 'bottomSheet';
const SELECTOR = '.bottom-sheet';
const BACKDROP_CLASS = 'bottom-sheet-backdrop';
const SHOW_CLASS = 'show';
const DRAGGING_CLASS = 'is-dragging';

const DEFAULT_CONFIG = {
  backdrop: true,
  keyboard: true,
  scrollLock: true,
  drag: true,
  dismissThreshold: 120,
  velocityThreshold: 0.5,
  backdropDuration: 280,
};

export class BottomSheet extends BaseComponent {
  static get NAME() {
    return NAME;
  }

  static get selector() {
    return SELECTOR;
  }

  static get Default() {
    return DEFAULT_CONFIG;
  }

  constructor(target, config = {}) {
    super(target, { ...DEFAULT_CONFIG, ...config });
    this._config = { ...DEFAULT_CONFIG, ...this._config };

    this._backdrop = null;
    this._backdropTimer = null;
    this._releaseFocusTrap = null;
    this._isShown = this._element.classList.contains(SHOW_CLASS);
    this._prevBodyOverflow = null;
    this._lastFocused = null;

    // Drag gesture state
    this._isDragging = false;
    this._activePointerId = null;
    this._startY = 0;
    this._currentY = 0;
    this._lastY = 0;
    this._lastTime = 0;
    this._velocity = 0;

    // Bound listeners for clean teardown
    this._handleEl = null;
    this._onKeydown = this._handleKeydown.bind(this);
    this._onBackdropClick = this._handleBackdropClick.bind(this);
    this._onPointerDown = this._handlePointerDown.bind(this);
    this._onPointerMove = this._handlePointerMove.bind(this);
    this._onPointerUp = this._handlePointerUp.bind(this);

    this._initGestures();
  }

  static toggleVia(source) {
    const target = getElementFromSelector(source);
    if (!target) return;
    const sheet = BottomSheet.getOrCreateInstance(target);
    sheet.toggle();
  }

  toggle() {
    if (this._isShown) this.hide();
    else this.show();
  }

  show() {
    if (this._isShown) return;
    if (!triggerEvent(this._element, 'boodoo.show.bottomSheet')) return;

    this._isShown = true;
    this._lastFocused =
      typeof document !== 'undefined' ? document.activeElement : null;

    if (this._config.backdrop) {
      this._createBackdrop();
    }

    this._element.setAttribute('role', 'dialog');
    this._element.setAttribute('aria-modal', 'true');
    this._element.removeAttribute('aria-hidden');
    this._element.style.transform = '';
    void reflow(this._element);
    this._element.classList.add(SHOW_CLASS);

    if (this._config.scrollLock) {
      this._lockBodyScroll();
    }

    this._releaseFocusTrap = createFocusTrap(this._element);

    if (this._config.keyboard && typeof document !== 'undefined') {
      document.addEventListener('keydown', this._onKeydown);
    }

    triggerEvent(this._element, 'boodoo.shown.bottomSheet');
  }

  hide() {
    if (!this._isShown) return;
    if (!triggerEvent(this._element, 'boodoo.hide.bottomSheet')) return;

    this._isShown = false;
    this._cancelActiveDrag();

    this._element.classList.remove(SHOW_CLASS);
    this._element.classList.remove(DRAGGING_CLASS);
    this._element.removeAttribute('aria-modal');
    this._element.setAttribute('aria-hidden', 'true');
    this._element.style.transform = '';

    if (typeof this._releaseFocusTrap === 'function') {
      this._releaseFocusTrap();
      this._releaseFocusTrap = null;
    }

    if (typeof document !== 'undefined') {
      document.removeEventListener('keydown', this._onKeydown);
    }

    this._removeBackdrop();

    if (this._config.scrollLock) {
      this._unlockBodyScroll();
    }

    if (this._lastFocused && typeof this._lastFocused.focus === 'function') {
      this._lastFocused.focus();
      this._lastFocused = null;
    }

    triggerEvent(this._element, 'boodoo.hidden.bottomSheet');
  }

  _handleKeydown(event) {
    if (event.key === 'Escape' && this._isShown) {
      event.preventDefault();
      this.hide();
    }
  }

  _handleBackdropClick() {
    if (this._isShown) {
      this.hide();
    }
  }

  _lockBodyScroll() {
    if (typeof document === 'undefined' || !document.body) return;
    if (this._prevBodyOverflow === null) {
      this._prevBodyOverflow = document.body.style.overflow;
    }
    document.body.style.overflow = 'hidden';
  }

  _unlockBodyScroll() {
    if (typeof document === 'undefined' || !document.body) return;
    if (!document.querySelector(`${SELECTOR}.${SHOW_CLASS}`)) {
      document.body.style.overflow = this._prevBodyOverflow || '';
      this._prevBodyOverflow = null;
    }
  }

  _clearBackdropTimer() {
    if (this._backdropTimer) {
      clearTimeout(this._backdropTimer);
      this._backdropTimer = null;
    }
  }

  _createBackdrop() {
    if (typeof document === 'undefined' || !document.body) return;
    this._clearBackdropTimer();

    if (this._backdrop) {
      this._backdrop.style.pointerEvents = '';
      this._backdrop.classList.add(SHOW_CLASS);
      return;
    }

    const backdrop = document.createElement('div');
    backdrop.className = BACKDROP_CLASS;
    backdrop.addEventListener('click', this._onBackdropClick);
    document.body.appendChild(backdrop);
    void reflow(backdrop);
    backdrop.classList.add(SHOW_CLASS);
    this._backdrop = backdrop;
  }

  _removeBackdrop() {
    this._clearBackdropTimer();
    const backdrop = this._backdrop;
    this._backdrop = null;

    if (backdrop) {
      backdrop.classList.remove(SHOW_CLASS);
      backdrop.style.pointerEvents = 'none';
      backdrop.removeEventListener('click', this._onBackdropClick);
      if (backdrop.parentNode) {
        backdrop.parentNode.removeChild(backdrop);
      }
    }

    if (typeof document !== 'undefined' && !document.querySelector(`${SELECTOR}.${SHOW_CLASS}`)) {
      document.querySelectorAll(`.${BACKDROP_CLASS}`).forEach((el) => {
        el.classList.remove(SHOW_CLASS);
        el.style.pointerEvents = 'none';
        el.removeEventListener('click', this._onBackdropClick);
        if (el.parentNode) {
          el.parentNode.removeChild(el);
        }
      });
    }
  }

  _initGestures() {
    if (!this._config.drag) return;
    this._handleEl =
      this._element.querySelector('.bottom-sheet-handle-wrap') ||
      this._element.querySelector('.bottom-sheet-header') ||
      this._element;

    if (this._handleEl && typeof this._handleEl.addEventListener === 'function') {
      this._handleEl.addEventListener('pointerdown', this._onPointerDown);
    }
  }

  _handlePointerDown(event) {
    if (!this._isShown || this._isDragging) return;
    // Ignore non-primary mouse buttons
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    // Ignore interactions with buttons/links/inputs inside header
    if (event.target && event.target.closest('button, a, input, select, textarea')) return;

    this._isDragging = true;
    this._activePointerId = event.pointerId;
    this._startY = event.clientY;
    this._currentY = event.clientY;
    this._lastY = event.clientY;
    this._lastTime = performance.now();
    this._velocity = 0;

    this._element.classList.add(DRAGGING_CLASS);

    if (typeof window !== 'undefined') {
      window.addEventListener('pointermove', this._onPointerMove);
      window.addEventListener('pointerup', this._onPointerUp);
      window.addEventListener('pointercancel', this._onPointerUp);
    }
  }

  _handlePointerMove(event) {
    if (!this._isDragging || event.pointerId !== this._activePointerId) return;

    const now = performance.now();
    const dt = now - this._lastTime;
    if (dt > 0) {
      this._velocity = (event.clientY - this._lastY) / dt;
    }
    this._lastY = event.clientY;
    this._lastTime = now;
    this._currentY = event.clientY;

    const delta = this._currentY - this._startY;
    if (delta > 0) {
      this._element.style.transform = `translateY(${delta}px)`;
    } else {
      // Subtle rubber-band resistance when dragging upward
      const resisted = Math.max(-24, delta * 0.15);
      this._element.style.transform = `translateY(${resisted}px)`;
    }
  }

  _handlePointerUp(event) {
    if (!this._isDragging || event.pointerId !== this._activePointerId) return;

    const delta = this._currentY - this._startY;
    const velocity = this._velocity;
    this._cancelActiveDrag();

    const shouldDismiss =
      delta > this._config.dismissThreshold ||
      (velocity > this._config.velocityThreshold && delta > 30);

    if (shouldDismiss) {
      this.hide();
    } else {
      this._element.style.transform = '';
    }
  }

  _cancelActiveDrag() {
    this._isDragging = false;
    this._activePointerId = null;
    this._velocity = 0;
    this._element.classList.remove(DRAGGING_CLASS);

    if (typeof window !== 'undefined') {
      window.removeEventListener('pointermove', this._onPointerMove);
      window.removeEventListener('pointerup', this._onPointerUp);
      window.removeEventListener('pointercancel', this._onPointerUp);
    }
  }

  dispose() {
    this._cancelActiveDrag();

    if (this._isShown) {
      this._isShown = false;
      this._element.classList.remove(SHOW_CLASS);
      this._element.removeAttribute('aria-modal');
      this._element.style.transform = '';
    }

    if (typeof this._releaseFocusTrap === 'function') {
      this._releaseFocusTrap();
      this._releaseFocusTrap = null;
    }

    if (typeof document !== 'undefined') {
      document.removeEventListener('keydown', this._onKeydown);
    }

    if (this._handleEl) {
      this._handleEl.removeEventListener('pointerdown', this._onPointerDown);
      this._handleEl = null;
    }

    this._removeBackdrop(true);

    if (this._config.scrollLock) {
      this._unlockBodyScroll();
    }

    this._lastFocused = null;
    super.dispose();
  }
}

// Data API
if (typeof document !== 'undefined') {
  document.addEventListener(
    'click',
    (event) => {
      const source = event.target.closest('[data-boodoo-toggle="bottom-sheet"]');
      if (source) {
        event.preventDefault();
        BottomSheet.toggleVia(source);
        return;
      }
      const closer = event.target.closest('[data-boodoo-dismiss="bottom-sheet"]');
      if (closer) {
        const sheetEl = closer.closest(SELECTOR);
        if (sheetEl) {
          const sheet = BottomSheet.getOrCreateInstance(sheetEl);
          sheet.hide();
        }
      }
    },
    true
  );
}

export default BottomSheet;
