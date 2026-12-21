// =====================================================================
// BOODOO JS — MentionInput Component
// Zero-dependency @mention and /command autocomplete for inputs/textareas.
// =====================================================================

import { BaseComponent, initDataApi } from './base-component.js';
import { triggerEvent } from './util.js';

export class MentionInput extends BaseComponent {
  static get NAME() {
    return 'mentionInput';
  }

  constructor(element, config = {}) {
    super(element, config);

    this._input = this._element.matches('input, textarea')
      ? this._element
      : this._element.querySelector('input, textarea');

    this._trigger = this._config.trigger || this._element.dataset.boodooTrigger || '@';
    let initialItems = Array.isArray(this._config.items) ? this._config.items : [];
    if (!initialItems.length && this._element.dataset.boodooItems) {
      const raw = this._element.dataset.boodooItems.trim();
      if (raw.startsWith('[')) {
        try {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) initialItems = parsed;
        } catch {
          // ignore malformed JSON
        }
      } else {
        initialItems = raw
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
      }
    }
    this._items = initialItems;
    this._filtered = [];
    this._activeIndex = 0;
    this._isOpen = false;
    this._tokenStart = -1;

    this._menu = document.createElement('ul');
    this._menu.className = 'dropdown-menu mention-menu';
    this._menu.setAttribute('role', 'listbox');
    this._menu.hidden = true;

    if (this._element !== this._input) {
      this._element.appendChild(this._menu);
    } else if (this._element.parentNode) {
      this._element.parentNode.insertBefore(this._menu, this._element.nextSibling);
    }

    this._onInput = () => this._handleInput();
    this._onKeydown = (e) => this._handleKeydown(e);
    this._onDocClick = (e) => {
      if (!this._element.contains(e.target) && !this._menu.contains(e.target)) {
        this.hide();
      }
    };

    if (this._input) {
      this._input.addEventListener('input', this._onInput);
      this._input.addEventListener('keydown', this._onKeydown);
    }
    document.addEventListener('click', this._onDocClick);
  }

  setItems(items) {
    this._items = Array.isArray(items) ? items : [];
  }

  _handleInput() {
    if (!this._input) return;
    const pos = this._input.selectionStart ?? this._input.value.length;
    const before = this._input.value.slice(0, pos);
    const triggerIdx = before.lastIndexOf(this._trigger);

    if (triggerIdx === -1 || (triggerIdx > 0 && !/\s/.test(before[triggerIdx - 1]))) {
      this.hide();
      return;
    }

    const query = before.slice(triggerIdx + this._trigger.length);
    if (/\s/.test(query)) {
      this.hide();
      return;
    }

    this._tokenStart = triggerIdx;
    const q = query.toLowerCase();
    this._filtered = this._items.filter((item) => {
      const label = typeof item === 'string' ? item : item.label || item.value || '';
      return label.toLowerCase().includes(q);
    });

    if (this._filtered.length === 0) {
      this.hide();
      return;
    }

    this._activeIndex = 0;
    this._renderMenu();
    this.show();
  }

  _renderMenu() {
    this._menu.textContent = '';
    this._filtered.forEach((item, idx) => {
      const label = typeof item === 'string' ? item : item.label || item.value;
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `dropdown-item${idx === this._activeIndex ? ' active' : ''}`;
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', String(idx === this._activeIndex));
      btn.textContent = label;
      btn.addEventListener('click', () => this.select(idx));
      li.appendChild(btn);
      this._menu.appendChild(li);
    });
  }

  select(index) {
    const item = this._filtered[index];
    if (!item || !this._input) return;
    const value = typeof item === 'string' ? item : item.value || item.label;
    const pos = this._input.selectionStart ?? this._input.value.length;
    const before = this._input.value.slice(0, this._tokenStart);
    const after = this._input.value.slice(pos);
    const inserted = `${this._trigger}${value} `;
    this._input.value = before + inserted + after;
    const nextPos = before.length + inserted.length;
    if (typeof this._input.setSelectionRange === 'function') {
      this._input.setSelectionRange(nextPos, nextPos);
    }
    triggerEvent(this._element, 'boodoo:mention:select', { item, value });
    this.hide();
  }

  _handleKeydown(e) {
    if (!this._isOpen) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      this._activeIndex = (this._activeIndex + 1) % this._filtered.length;
      this._renderMenu();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      this._activeIndex = (this._activeIndex - 1 + this._filtered.length) % this._filtered.length;
      this._renderMenu();
    } else if (e.key === 'Enter' || e.key === 'Tab') {
      e.preventDefault();
      this.select(this._activeIndex);
    } else if (e.key === 'Escape') {
      this.hide();
    }
  }

  show() {
    this._isOpen = true;
    this._menu.hidden = false;
    this._menu.classList.add('show');
  }

  hide() {
    this._isOpen = false;
    this._menu.hidden = true;
    this._menu.classList.remove('show');
  }

  dispose() {
    if (this._input) {
      this._input.removeEventListener('input', this._onInput);
      this._input.removeEventListener('keydown', this._onKeydown);
    }
    document.removeEventListener('click', this._onDocClick);
    if (this._menu.parentNode) this._menu.parentNode.removeChild(this._menu);
    super.dispose();
  }
}

initDataApi(MentionInput, '[data-boodoo="mention-input"]');
export default MentionInput;
