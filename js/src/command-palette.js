// =====================================================================
// BOODOO JS — Command Palette
// =====================================================================

import { BaseComponent, initDataApi } from './base-component.js';
import { createFocusTrap } from './a11y.js';
import { escapeHtml } from './util.js';

let commandPaletteCounter = 0;

export class CommandPalette extends BaseComponent {
  static get NAME() {
    return 'commandPalette';
  }

  constructor(element, config = {}) {
    super(element, config);
    this._config = this._getConfig(config, {
      hotkey: true,
      items: config.items || [],
      source: typeof config.source === 'function' ? config.source : null,
      maxRecent: Number.isFinite(config.maxRecent) ? config.maxRecent : 5,
      recentKey: config.recentKey || null,
    });
    this._items = this._config.items || [];
    this._recentItems = this._loadRecent();
    this._abortController = null;
    this._isOpen = false;
    this._selectedIndex = 0;
    this._releaseFocusTrap = null;
    this._buildUI();
    this._bindEvents();
    if (this._config.hotkey !== false) {
      this._bindShortcut();
    }
  }

  _buildUI() {
    if (!this._element.querySelector('.command-palette-input')) {
      commandPaletteCounter += 1;
      const inputId = `commandPaletteInput-${commandPaletteCounter}`;
      this._element.classList.add('command-palette-backdrop');
      this._element.innerHTML = `
        <div class="command-palette" role="dialog" aria-modal="true">
          <div class="command-palette-header">
            <span class="text-secondary me-2">🔍</span>
            <input type="text" class="command-palette-input" id="${inputId}" name="commandPaletteQuery" placeholder="Type a command or search..." autofocus>
          </div>
          <ul class="command-palette-results"></ul>
          <div class="command-palette-footer">
            <span>Navigation: <kbd>↑</kbd> <kbd>↓</kbd> to select</span>
            <span><kbd>Esc</kbd> to close</span>
          </div>
        </div>
      `;
    }

    this._input = this._element.querySelector('.command-palette-input');
    this._results = this._element.querySelector('.command-palette-results');
  }

  _bindEvents() {
    // Backdrop click
    this._onBackdropClick = (e) => {
      if (e.target === this._element) {
        this.close();
      }
    };
    this._element.addEventListener('click', this._onBackdropClick);

    // Input filter
    this._onInput = (e) => {
      this._filter(e.target.value);
    };
    this._input.addEventListener('input', this._onInput);

    // Keyboard navigation
    this._onInputKeydown = (e) => {
      const items = Array.from(this._results.querySelectorAll('.command-palette-item'));
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        this._selectedIndex = (this._selectedIndex + 1) % (items.length || 1);
        this._updateSelection(items);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        this._selectedIndex = (this._selectedIndex - 1 + items.length) % (items.length || 1);
        this._updateSelection(items);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const selected = items[this._selectedIndex];
        if (selected) {
          selected.click();
        }
      } else if (e.key === 'Escape') {
        this.close();
      }
    };
    this._input.addEventListener('keydown', this._onInputKeydown);
  }

  _loadRecent() {
    if (!this._config.recentKey) return [];
    try {
      const raw = window.localStorage?.getItem(this._config.recentKey);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  _recordRecent(item) {
    if (!item || !item.title || this._config.maxRecent <= 0) return;
    const next = [
      { ...item, group: 'Recent' },
      ...this._recentItems.filter((r) => r.title !== item.title),
    ].slice(0, this._config.maxRecent);
    this._recentItems = next;
    if (this._config.recentKey) {
      try {
        window.localStorage?.setItem(
          this._config.recentKey,
          JSON.stringify(
            next.map(({ title, subtitle, href, shortcut, icon }) => ({
              title,
              subtitle,
              href,
              shortcut,
              icon,
            }))
          )
        );
      } catch {
        // Ignore storage quota / privacy mode errors
      }
    }
  }

  async _filter(query = '') {
    const q = query.toLowerCase().trim();

    if (this._config.source) {
      if (this._abortController) this._abortController.abort();
      this._abortController = new AbortController();
      const { signal } = this._abortController;
      this._results.innerHTML = `<li class="command-palette-loading p-1 text-center text-secondary" role="status"><span>Searching…</span></li>`;
      try {
        const remote = await this._config.source(q, signal);
        if (signal.aborted || !this._results) return;
        const list = Array.isArray(remote) ? remote : [];
        this._renderResults(list);
        this._selectedIndex = 0;
        const items = Array.from(this._results.querySelectorAll('.command-palette-item'));
        this._updateSelection(items);
        return;
      } catch (err) {
        if ((err && err.name === 'AbortError') || !this._results) return;
        this._results.innerHTML = `<li class="command-palette-error p-1 text-center text-danger" role="alert"><span>Failed to load results</span></li>`;
        return;
      }
    }

    const filtered = this._items.filter((item) => {
      if (!item) return false;
      const title = String(item.title ?? '').toLowerCase();
      return (
        title.includes(q) ||
        (item.subtitle && String(item.subtitle).toLowerCase().includes(q)) ||
        (item.group && String(item.group).toLowerCase().includes(q))
      );
    });

    const combined =
      !q && this._recentItems.length ? [...this._recentItems, ...filtered] : filtered;

    this._renderResults(combined);
    this._selectedIndex = 0;
    const items = Array.from(this._results.querySelectorAll('.command-palette-item'));
    this._updateSelection(items);
  }

  _renderResults(items) {
    if (!items.length) {
      this._results.innerHTML = `<li class="p-1 text-center text-secondary"><span>No results found</span></li>`;
      return;
    }

    let lastGroup = null;
    const htmlParts = [];
    items.forEach((item, index) => {
      if (item.group && item.group !== lastGroup) {
        lastGroup = item.group;
        htmlParts.push(
          `<li class="command-palette-group px-1 py-0.5 fs-xs fw-semibold text-secondary text-uppercase" role="presentation"><span>${escapeHtml(item.group)}</span></li>`
        );
      }
      const safeTitle = escapeHtml(item.title);
      const safeShortcut = item.shortcut ? escapeHtml(item.shortcut) : '';
      const iconHtml = item.icon ? `<span>${escapeHtml(item.icon)}</span>` : '';
      htmlParts.push(`
      <li class="command-palette-item" data-index="${index}">
        <div class="command-palette-item-title">
          ${iconHtml}
          <span>${safeTitle}</span>
        </div>
        ${safeShortcut ? `<span class="command-palette-item-shortcut"><kbd>${safeShortcut}</kbd></span>` : ''}
      </li>
    `);
    });
    this._results.innerHTML = htmlParts.join('');

    this._results.querySelectorAll('.command-palette-item').forEach((el, index) => {
      el.addEventListener('click', () => {
        const item = items[index];
        this._recordRecent(item);
        if (item && item.action) {
          item.action();
        } else if (item && item.href) {
          const href = String(item.href).trim();
          // Safe navigation: only allow single-slash relative paths, http, https, hash, or mailto
          if (/^(?:https?:|\/(?![/\\])|#|mailto:)/i.test(href)) {
            window.location.href = href;
          }
        }
        this.close();
      });
    });
  }

  _updateSelection(items) {
    items.forEach((el, idx) => {
      el.classList.toggle('active', idx === this._selectedIndex);
    });
  }

  open() {
    if (this._releaseFocusTrap) {
      this._releaseFocusTrap();
      this._releaseFocusTrap = null;
    }
    this._element.classList.add('show');
    this._isOpen = true;
    this._filter('');
    this._releaseFocusTrap = createFocusTrap(this._element, { initialFocus: this._input });
  }

  close() {
    if (this._abortController) {
      this._abortController.abort();
      this._abortController = null;
    }
    if (this._releaseFocusTrap) {
      this._releaseFocusTrap();
      this._releaseFocusTrap = null;
    }
    this._element.classList.remove('show');
    this._isOpen = false;
    if (this._input) this._input.value = '';
  }

  toggle() {
    if (this._isOpen) this.close();
    else this.open();
  }

  setItems(items) {
    this._items = Array.isArray(items) ? items : [];
    if (this._isOpen && this._input) this._filter(this._input.value);
  }

  _bindShortcut() {
    this._onShortcutKeydown = (e) => {
      if ((e.ctrlKey || e.metaKey) && typeof e.key === 'string' && e.key.toLowerCase() === 'k') {
        const modal = document.querySelector(
          '.command-palette-backdrop, [data-boodoo="command-palette"]'
        );
        if (modal === this._element) {
          e.preventDefault();
          this.toggle();
        }
      }
    };
    document.addEventListener('keydown', this._onShortcutKeydown);
  }

  _unbindShortcut() {
    if (this._onShortcutKeydown) {
      document.removeEventListener('keydown', this._onShortcutKeydown);
      this._onShortcutKeydown = null;
    }
  }

  dispose() {
    if (this._abortController) {
      this._abortController.abort();
      this._abortController = null;
    }
    if (this._releaseFocusTrap) {
      this._releaseFocusTrap();
      this._releaseFocusTrap = null;
    }
    this._unbindShortcut();
    if (this._onBackdropClick && this._element) {
      this._element.removeEventListener('click', this._onBackdropClick);
      this._onBackdropClick = null;
    }
    if (this._onInput && this._input) {
      this._input.removeEventListener('input', this._onInput);
      this._onInput = null;
    }
    if (this._onInputKeydown && this._input) {
      this._input.removeEventListener('keydown', this._onInputKeydown);
      this._onInputKeydown = null;
    }
    if (this._element) {
      this._element.classList.remove('show');
    }
    this._isOpen = false;
    this._input = null;
    this._results = null;
    super.dispose();
  }

  static initDefault(options = {}) {
    if (typeof document === 'undefined') return;
    let modal = document.querySelector(
      '.command-palette-backdrop, [data-boodoo="command-palette"]'
    );
    if (!modal) {
      modal = document.createElement('div');
      document.body.appendChild(modal);
    }
    return CommandPalette.getOrCreateInstance(modal, options);
  }
}

initDataApi(CommandPalette, '.command-palette-backdrop, [data-boodoo="command-palette"]');
