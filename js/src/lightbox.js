// =====================================================================
// BOODOO JS — Lightbox / Media Zoom Viewer
// Fullscreen media preview with zoom, image cycling, touch swipe, keyboard controls.
// =====================================================================

import { BaseComponent, initDataApi } from './base-component.js';
import { createFocusTrap } from './a11y.js';
import { triggerEvent } from './util.js';

export class Lightbox extends BaseComponent {
  static get NAME() {
    return 'lightbox';
  }

  constructor(target, config = {}) {
    super(target, config);

    this._currentIndex = 0;
    this._galleryItems = [];
    this._releaseFocusTrap = null;
    this._initLightboxDOM();
    this._initEvents();
  }

  _initLightboxDOM() {
    let container = document.getElementById('boodoo-lightbox-viewer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'boodoo-lightbox-viewer';
      container.className = 'lightbox-viewer';
      container.innerHTML = `
        <div class="lightbox-backdrop"></div>
        <div class="lightbox-toolbar">
          <span class="lightbox-counter" id="lightbox-counter"></span>
          <div class="lightbox-toolbar-actions">
            <button type="button" class="lightbox-btn" id="lightbox-zoom-btn" title="Toggle zoom" aria-label="Toggle zoom">
              <i class="hi-zoom-in" aria-hidden="true"></i>
            </button>
            <button type="button" class="lightbox-btn" id="lightbox-close-btn" title="Close" aria-label="Close">
              <i class="hi-x" aria-hidden="true"></i>
            </button>
          </div>
        </div>
        <button type="button" class="lightbox-nav lightbox-prev" id="lightbox-prev-btn" aria-label="Previous">
          <i class="hi-chevron-left" aria-hidden="true"></i>
        </button>
        <div class="lightbox-stage">
          <img class="lightbox-img" id="lightbox-active-img" src="" alt="Enlarged media preview">
          <div class="lightbox-caption" id="lightbox-caption"></div>
        </div>
        <button type="button" class="lightbox-nav lightbox-next" id="lightbox-next-btn" aria-label="Next">
          <i class="hi-chevron-right" aria-hidden="true"></i>
        </button>
      `;
      document.body.appendChild(container);
    }
    this._viewer = container;
    this._activeImg = container.querySelector('#lightbox-active-img');
    this._caption = container.querySelector('#lightbox-caption');
    this._counter = container.querySelector('#lightbox-counter');
  }

  _initEvents() {
    this._element.addEventListener('click', (e) => {
      e.preventDefault();
      this.open();
    });

    const closeBtn = this._viewer.querySelector('#lightbox-close-btn');
    const backdrop = this._viewer.querySelector('.lightbox-backdrop');
    const prevBtn = this._viewer.querySelector('#lightbox-prev-btn');
    const nextBtn = this._viewer.querySelector('#lightbox-next-btn');
    const zoomBtn = this._viewer.querySelector('#lightbox-zoom-btn');

    if (!this._viewer._hasListeners) {
      this._viewer._hasListeners = true;
      closeBtn.addEventListener('click', () => Lightbox.closeActive());
      backdrop.addEventListener('click', () => Lightbox.closeActive());
      prevBtn.addEventListener('click', () => Lightbox.activeInstance?.prev());
      nextBtn.addEventListener('click', () => Lightbox.activeInstance?.next());
      zoomBtn.addEventListener('click', () => Lightbox.activeInstance?.toggleZoom());

      document.addEventListener('keydown', (e) => {
        if (!Lightbox.activeInstance) return;
        if (e.key === 'Escape') Lightbox.closeActive();
        else if (e.key === 'ArrowLeft') Lightbox.activeInstance.prev();
        else if (e.key === 'ArrowRight') Lightbox.activeInstance.next();
      });
    }
  }

  dispose() {
    if (Lightbox.activeInstance === this) {
      Lightbox.closeActive();
    }
    this._galleryItems = [];
    super.dispose();
  }

  _findGallery() {
    const galleryName =
      this._element.getAttribute('data-boodoo-gallery') ||
      this._element.getAttribute('data-gallery');
    if (galleryName) {
      const escapedGallery =
        typeof globalThis.CSS !== 'undefined' && typeof globalThis.CSS.escape === 'function'
          ? globalThis.CSS.escape(galleryName)
          : galleryName.replace(/["\\]/g, '\\$&');
      this._galleryItems = Array.from(
        document.querySelectorAll(
          `[data-boodoo-gallery="${escapedGallery}"], [data-gallery="${escapedGallery}"]`
        )
      );
      this._currentIndex = this._galleryItems.indexOf(this._element);
    } else {
      this._galleryItems = [this._element];
      this._currentIndex = 0;
    }
  }

  open() {
    this._findGallery();
    Lightbox.activeInstance = this;
    this._viewer.classList.add('show');
    document.body.classList.add('lightbox-open');
    this._updateMedia();
    this._releaseFocusTrap = createFocusTrap(this._viewer);
    triggerEvent(this._element, 'boodoo.lightbox.open');
  }

  static closeActive() {
    if (Lightbox.activeInstance) {
      Lightbox.activeInstance.close();
    }
  }

  close() {
    if (this._releaseFocusTrap) {
      this._releaseFocusTrap();
      this._releaseFocusTrap = null;
    }
    this._viewer.classList.remove('show');
    this._viewer.classList.remove('zoomed');
    document.body.classList.remove('lightbox-open');
    Lightbox.activeInstance = null;
    triggerEvent(this._element, 'boodoo.lightbox.close');
  }

  prev() {
    if (this._galleryItems.length <= 1) return;
    this._currentIndex =
      (this._currentIndex - 1 + this._galleryItems.length) % this._galleryItems.length;
    this._updateMedia();
  }

  next() {
    if (this._galleryItems.length <= 1) return;
    this._currentIndex = (this._currentIndex + 1) % this._galleryItems.length;
    this._updateMedia();
  }

  toggleZoom() {
    this._viewer.classList.toggle('zoomed');
  }

  _updateMedia() {
    const item = this._galleryItems[this._currentIndex];
    const src = item.getAttribute('href') || item.getAttribute('data-src') || item.src || '';
    const captionText =
      item.getAttribute('data-caption') ||
      item.getAttribute('alt') ||
      item.getAttribute('title') ||
      '';

    const safeSrc = /^(?:https?:|\/(?![/\\])|data:image\/)/i.test(src.trim()) ? src.trim() : '';
    this._activeImg.src = safeSrc;
    this._caption.textContent = captionText;
    this._caption.style.display = captionText ? 'block' : 'none';

    if (this._galleryItems.length > 1) {
      this._counter.textContent = `${this._currentIndex + 1} / ${this._galleryItems.length}`;
      this._counter.style.display = 'block';
    } else {
      this._counter.style.display = 'none';
    }

    this._viewer.classList.remove('zoomed');
    triggerEvent(this._element, 'boodoo.lightbox.change', { index: this._currentIndex, src });
  }
}

Lightbox.activeInstance = null;
initDataApi(Lightbox, '[data-boodoo="lightbox"], .lightbox-trigger');
