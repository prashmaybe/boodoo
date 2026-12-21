// =====================================================================
// BOODOO JS — Sortable Component
// Zero-dependency drag-and-drop & keyboard-accessible list reordering.
// =====================================================================

import { BaseComponent, initDataApi } from './base-component.js';
import { triggerEvent } from './util.js';

export class Sortable extends BaseComponent {
  static get NAME() {
    return 'sortable';
  }

  constructor(element, config = {}) {
    super(element, config);

    this._itemSelector =
      this._config.itemSelector || '[data-boodoo-sortable-item], .list-group-item, li';
    this._dragged = null;
    this._dragStartIndex = -1;

    this._onDragStart = (e) => {
      const item = e.target.closest(this._itemSelector);
      if (!item || !this._element.contains(item)) return;
      this._dragged = item;
      this._dragStartIndex = this._getItems().indexOf(item);
      item.classList.add('is-dragging');
      if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', String(this._dragStartIndex));
      }
    };

    this._onDragOver = (e) => {
      e.preventDefault();
      if (!this._dragged) return;
      const target = e.target.closest(this._itemSelector);
      if (!target || target === this._dragged || !this._element.contains(target)) return;
      const rect = target.getBoundingClientRect();
      const after = e.clientY > rect.top + rect.height / 2;
      this._element.insertBefore(this._dragged, after ? target.nextSibling : target);
    };

    this._onDragEnd = () => {
      if (!this._dragged) return;
      this._dragged.classList.remove('is-dragging');
      const newIndex = this._getItems().indexOf(this._dragged);
      const oldIndex = this._dragStartIndex;
      this._dragged = null;
      this._dragStartIndex = -1;
      if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
        this._emitChange(oldIndex, newIndex);
      }
    };

    this._onKeyDown = (e) => {
      if (!e.altKey || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
      const item = e.target.closest(this._itemSelector);
      if (!item || !this._element.contains(item)) return;
      e.preventDefault();
      const items = this._getItems();
      const idx = items.indexOf(item);
      if (e.key === 'ArrowUp' && idx > 0) {
        this._element.insertBefore(item, items[idx - 1]);
        item.focus();
        this._emitChange(idx, idx - 1);
      } else if (e.key === 'ArrowDown' && idx < items.length - 1) {
        this._element.insertBefore(item, items[idx + 1].nextSibling);
        item.focus();
        this._emitChange(idx, idx + 1);
      }
    };

    this._getItems().forEach((item) => {
      item.setAttribute('draggable', 'true');
      if (!item.hasAttribute('tabindex')) item.setAttribute('tabindex', '0');
    });

    this._element.addEventListener('dragstart', this._onDragStart);
    this._element.addEventListener('dragover', this._onDragOver);
    this._element.addEventListener('dragend', this._onDragEnd);
    this._element.addEventListener('keydown', this._onKeyDown);
  }

  _getItems() {
    return Array.from(this._element.querySelectorAll(this._itemSelector)).filter(
      (el) => el.parentElement === this._element
    );
  }

  getOrder() {
    return this._getItems().map((el, i) => el.dataset.id || el.textContent.trim() || String(i));
  }

  _emitChange(oldIndex, newIndex) {
    triggerEvent(this._element, 'boodoo:sortable:change', {
      oldIndex,
      newIndex,
      order: this.getOrder(),
    });
  }

  dispose() {
    this._element.removeEventListener('dragstart', this._onDragStart);
    this._element.removeEventListener('dragover', this._onDragOver);
    this._element.removeEventListener('dragend', this._onDragEnd);
    this._element.removeEventListener('keydown', this._onKeyDown);
    super.dispose();
  }
}

initDataApi(Sortable, '[data-boodoo="sortable"]');
export default Sortable;
