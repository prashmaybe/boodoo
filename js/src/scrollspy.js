// BOODOO — Scrollspy
// Highlights nav links based on scroll position.

import { BaseComponent } from './base-component.js';
import { getElementFromSelector, throttle } from './util.js';

export class ScrollSpy extends BaseComponent {
  static get NAME() {
    return 'scrollspy';
  }

  static get selector() {
    return '[data-boodoo-spy="scroll"]';
  }

  constructor(target, config = {}) {
    super(target, config);
    this._config = this._getConfig(config, {
      target: null,
      offset: 10,
      rootMargin: '0px 0px -40% 0px',
    });
    this._nav = null;
    this._links = [];
    this._sections = [];
    this._active = null;

    const navSelector = this._element.getAttribute('data-boodoo-target') || this._config.target;
    if (navSelector) {
      this._nav = document.querySelector(navSelector) || getElementFromSelector(this._element);
    }
    if (!this._nav) return;
    this._links = Array.from(this._nav.querySelectorAll('a[href^="#"]')).filter(
      (a) => a.getAttribute('href') !== '#' && document.querySelector(a.getAttribute('href'))
    );
    this._sections = this._links.map((a) => document.querySelector(a.getAttribute('href')));

    const offsetAttr = this._element.getAttribute('data-boodoo-offset');
    this._offset = offsetAttr !== null ? Number(offsetAttr) || 0 : (this._config.offset ?? 10);

    this._isWindow =
      this._element === document.body || this._element === document.documentElement;
    this._scrollTarget = this._isWindow ? window : this._element;

    this._bound = throttle(() => this._onScroll(), 100);
    this._scrollTarget.addEventListener('scroll', this._bound, { passive: true });
    this._onScroll();
  }

  _onScroll() {
    const sections = this._sections.filter(Boolean);
    if (!sections.length) return;
    let current = null;

    if (this._isWindow) {
      const pos = window.scrollY + this._offset;
      for (let i = 0; i < sections.length; i++) {
        if (sections[i].offsetTop <= pos) {
          current = sections[i];
        }
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 5) {
        current = sections[sections.length - 1];
      }
    } else {
      const container = this._element;
      const containerTop = container.getBoundingClientRect().top;
      const pos = container.scrollTop + this._offset + 1;
      for (let i = 0; i < sections.length; i++) {
        const relTop = sections[i].getBoundingClientRect().top - containerTop + container.scrollTop;
        if (relTop <= pos) {
          current = sections[i];
        }
      }
      if (container.scrollTop + container.clientHeight >= container.scrollHeight - 5) {
        current = sections[sections.length - 1];
      }
    }

    if (current === this._active) return;
    this._active = current;

    // Deactivate all
    this._links.forEach((a) => {
      a.classList.remove('active');
      a.removeAttribute('aria-current');
    });

    if (current) {
      const idx = sections.indexOf(current);
      const link = this._links[idx];
      if (link) {
        link.classList.add('active');
        link.setAttribute('aria-current', 'true');
        const li = link.parentElement;
        if (li && li.classList.contains('nav-item')) {
          // scroll the nav into view (for sidebar)
          if (link.scrollIntoViewIfNeeded)
            link.scrollIntoViewIfNeeded({ behavior: 'smooth', block: 'nearest' });
        }
      }
    }
  }

  dispose() {
    if (this._scrollTarget && this._bound) {
      this._scrollTarget.removeEventListener('scroll', this._bound);
    }
    this._links.forEach((a) => {
      a.classList.remove('active');
      a.removeAttribute('aria-current');
    });
    this._links = [];
    this._sections = [];
    this._active = null;
    super.dispose();
  }
}

// Data API
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initScrollSpy);
  } else {
    initScrollSpy();
  }
}

function initScrollSpy() {
  document.querySelectorAll(ScrollSpy.selector).forEach((el) => {
    if (!ScrollSpy.getInstance(el)) ScrollSpy.getOrCreateInstance(el);
  });
}

export default ScrollSpy;
