// =====================================================================
// BOODOO JS — TimePicker Component
// Accessible, zero-dependency time selector with 12h/24h support,
// configurable step intervals, keyboard navigation, and safe DOM.
// =====================================================================

import { BaseComponent, initDataApi } from './base-component.js';
import { triggerEvent } from './util.js';

function pad2(n) {
  return String(n).padStart(2, '0');
}

function formatTime(hours, minutes, use24h) {
  if (use24h) {
    return `${pad2(hours)}:${pad2(minutes)}`;
  }
  const period = hours >= 12 ? 'PM' : 'AM';
  const h12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${h12}:${pad2(minutes)} ${period}`;
}

export class TimePicker extends BaseComponent {
  static get NAME() {
    return 'timePicker';
  }

  constructor(element, config = {}) {
    super(element, config);

    this._input = this._element.matches('input')
      ? this._element
      : this._element.querySelector('input');

    this._step = Math.max(
      1,
      parseInt(this._config.step || this._element.dataset.boodooStep || '30', 10)
    );
    this._use24h = this._config.use24h ?? this._element.dataset.boodoo24h === 'true';
    this._isOpen = false;
    this._activeIndex = -1;
    this._slots = this._buildSlots();

    this._menu = document.createElement('ul');
    this._menu.className = 'dropdown-menu time-picker-menu';
    this._menu.setAttribute('role', 'listbox');
    this._menu.setAttribute('aria-label', 'Time options');
    this._menu.hidden = true;

    this._renderSlots();
    if (this._element !== this._input) {
      this._element.appendChild(this._menu);
    } else if (this._element.parentNode) {
      this._element.parentNode.insertBefore(this._menu, this._element.nextSibling);
    }

    this._onInputClick = () => this.toggle();
    this._onInputKeydown = (e) => this._handleKeydown(e);
    this._onDocClick = (e) => {
      if (!this._element.contains(e.target) && !this._menu.contains(e.target)) {
        this.hide();
      }
    };

    if (this._input) {
      this._input.setAttribute('aria-haspopup', 'listbox');
      this._input.setAttribute('aria-expanded', 'false');
      this._input.addEventListener('click', this._onInputClick);
      this._input.addEventListener('keydown', this._onInputKeydown);
    }
    document.addEventListener('click', this._onDocClick);
  }

  _buildSlots() {
    const slots = [];
    for (let total = 0; total < 24 * 60; total += this._step) {
      const hours = Math.floor(total / 60);
      const minutes = total % 60;
      slots.push({
        hours,
        minutes,
        value: `${pad2(hours)}:${pad2(minutes)}`,
        label: formatTime(hours, minutes, this._use24h),
      });
    }
    return slots;
  }

  _renderSlots() {
    this._menu.textContent = '';
    this._slots.forEach((slot, idx) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dropdown-item';
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', 'false');
      btn.dataset.value = slot.value;
      btn.textContent = slot.label;
      btn.addEventListener('click', () => this.select(idx));
      li.appendChild(btn);
      this._menu.appendChild(li);
    });
  }

  select(index) {
    const slot = this._slots[index];
    if (!slot) return;
    this._activeIndex = index;
    if (this._input) {
      this._input.value = slot.label;
      this._input.dataset.timeValue = slot.value;
    }
    const items = this._menu.querySelectorAll('[role="option"]');
    items.forEach((el, i) => {
      el.setAttribute('aria-selected', String(i === index));
      el.classList.toggle('active', i === index);
    });
    triggerEvent(this._element, 'boodoo:time:change', {
      value: slot.value,
      label: slot.label,
      hours: slot.hours,
      minutes: slot.minutes,
    });
    this.hide();
  }

  show() {
    if (this._isOpen) return;
    this._isOpen = true;
    this._menu.hidden = false;
    this._menu.classList.add('show');
    if (this._input) this._input.setAttribute('aria-expanded', 'true');
  }

  hide() {
    if (!this._isOpen) return;
    this._isOpen = false;
    this._menu.hidden = true;
    this._menu.classList.remove('show');
    if (this._input) this._input.setAttribute('aria-expanded', 'false');
  }

  toggle() {
    if (this._isOpen) this.hide();
    else this.show();
  }

  _handleKeydown(e) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!this._isOpen) this.show();
      const next = Math.min(this._slots.length - 1, this._activeIndex + 1);
      this._highlight(next);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prev = Math.max(0, this._activeIndex - 1);
      this._highlight(prev);
    } else if (e.key === 'Enter' && this._isOpen && this._activeIndex >= 0) {
      e.preventDefault();
      this.select(this._activeIndex);
    } else if (e.key === 'Escape') {
      this.hide();
    }
  }

  _highlight(index) {
    this._activeIndex = index;
    const items = this._menu.querySelectorAll('[role="option"]');
    items.forEach((el, i) => el.classList.toggle('active', i === index));
    if (items[index]) items[index].scrollIntoView({ block: 'nearest' });
  }

  dispose() {
    if (this._input) {
      this._input.removeEventListener('click', this._onInputClick);
      this._input.removeEventListener('keydown', this._onInputKeydown);
    }
    document.removeEventListener('click', this._onDocClick);
    if (this._menu.parentNode) this._menu.parentNode.removeChild(this._menu);
    super.dispose();
  }
}

initDataApi(TimePicker, '[data-boodoo="time-picker"]');
export default TimePicker;
