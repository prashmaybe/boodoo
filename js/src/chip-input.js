// =====================================================================
// BOODOO JS — Chip & Tag Input Component
// Handles removable chips and tag creation upon Enter or comma.
// =====================================================================

import { BaseComponent, initDataApi } from './base-component.js';
import { triggerEvent } from './util.js';

export class ChipInput extends BaseComponent {
  static get NAME() {
    return 'chipInput';
  }

  constructor(element, config = {}) {
    super(element, config);
    this._config = this._getConfig(config, {
      initialChips: [],
      maxChips: Infinity,
      allowDuplicates: false,
      separators: [',', 'Enter'],
      onChange: null,
    });
    this._input = this._element.querySelector('.chip-input-field');
    if (!this._input) {
      const input = document.createElement('input');
      input.type = 'text';
      input.className = 'chip-input-field';
      const baseId = this._element.id || 'chip-input';
      input.id = `${baseId}-field`;
      input.name = `${baseId}-field`;
      const placeholder = this._element.getAttribute('data-placeholder');
      if (placeholder) input.placeholder = placeholder;
      this._element.appendChild(input);
      this._input = input;
    }
    this._bindEvents();
    if (Array.isArray(this._config.initialChips) && this._config.initialChips.length > 0) {
      for (const chipText of this._config.initialChips) {
        this.addChip(chipText);
      }
    }
  }

  _bindEvents() {
    // 1. Remove chip click
    this._onClick = (e) => {
      const removeBtn = e.target.closest('.chip-remove, .tag-remove');
      if (removeBtn) {
        e.preventDefault();
        const chip = removeBtn.closest('.chip, .tag-item');
        if (chip) {
          const text = chip.querySelector('span')
            ? chip.querySelector('span').innerText
            : chip.innerText;
          chip.remove();
          triggerEvent(this._element, 'boodoo.chip.remove', { text, chip });
          if (typeof this._config.onChange === 'function') {
            this._config.onChange(this.getTags());
          }
        }
      } else if (this._input && e.target === this._element) {
        this._input.focus();
      }
    };
    this._element.addEventListener('click', this._onClick);

    // 2. Add chip on configured separators (default: Enter or comma)
    if (this._input) {
      this._onKeydown = (e) => {
        if (this._config.separators.includes(e.key)) {
          e.preventDefault();
          const val = this._input.value.trim().replace(/^,+|,+$/g, '');
          if (val) {
            if (this.addChip(val)) {
              this._input.value = '';
            }
          }
        } else if (e.key === 'Backspace' && !this._input.value) {
          const chips = this._element.querySelectorAll('.chip, .tag-item');
          if (chips.length > 0) {
            const lastChip = chips[chips.length - 1];
            lastChip.remove();
            triggerEvent(this._element, 'boodoo.chip.remove', { chip: lastChip });
            if (typeof this._config.onChange === 'function') {
              this._config.onChange(this.getTags());
            }
          }
        }
      };
      this._input.addEventListener('keydown', this._onKeydown);
    }
  }

  dispose() {
    if (this._onClick && this._element) {
      this._element.removeEventListener('click', this._onClick);
      this._onClick = null;
    }
    if (this._onKeydown && this._input) {
      this._input.removeEventListener('keydown', this._onKeydown);
      this._onKeydown = null;
    }
    this._input = null;
    super.dispose();
  }

  addChip(text, variant = '') {
    const cleanText = String(text ?? '').trim();
    if (!cleanText) return false;

    const currentTags = this.getTags();
    if (currentTags.length >= this._config.maxChips) {
      return false;
    }
    if (
      !this._config.allowDuplicates &&
      currentTags.some((t) => t.toLowerCase() === cleanText.toLowerCase())
    ) {
      return false;
    }

    const isTagInput = this._element.classList.contains('tag-input');
    const chip = document.createElement('span');
    chip.className = isTagInput ? `tag-item ${variant}`.trim() : `chip ${variant}`.trim();

    const labelSpan = document.createElement('span');
    labelSpan.textContent = cleanText;

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = isTagInput ? 'tag-remove' : 'chip-remove';
    removeBtn.setAttribute('aria-label', `Remove ${cleanText}`);
    removeBtn.textContent = '\u00d7';

    chip.appendChild(labelSpan);
    chip.appendChild(removeBtn);

    if (this._input) {
      this._element.insertBefore(chip, this._input);
    } else {
      this._element.appendChild(chip);
    }

    triggerEvent(this._element, 'boodoo.chip.add', { text: cleanText, chip });
    if (typeof this._config.onChange === 'function') {
      this._config.onChange(this.getTags());
    }
    return true;
  }

  getTags() {
    const chips = Array.from(this._element.querySelectorAll('.chip, .tag-item'));
    return chips.map((c) => {
      const span = c.querySelector('span');
      return span ? span.innerText.trim() : c.innerText.replace('×', '').trim();
    });
  }
}

initDataApi(ChipInput, '.chip-input-container, [data-boodoo="chip-input"]');

let chipRemoveHandler = null;

export function initChipRemove() {
  if (typeof document === 'undefined' || document._boodooChipRemoveBound) return;
  document._boodooChipRemoveBound = true;
  chipRemoveHandler = (e) => {
    const removeBtn = e.target.closest('.chip .chip-remove');
    if (removeBtn && !removeBtn.closest('.chip-input-container')) {
      const chip = removeBtn.closest('.chip');
      if (chip) chip.remove();
    }
  };
  document.addEventListener('click', chipRemoveHandler);
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initChipRemove);
  } else {
    initChipRemove();
  }
}
