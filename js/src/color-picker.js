// =====================================================================
// BOODOO JS — ColorPicker Component
// Zero-dependency accessible color picker with swatch presets, hex/rgb
// validation, optional EyeDropper API support, and safe DOM.
// =====================================================================

import { BaseComponent, initDataApi } from './base-component.js';
import { triggerEvent } from './util.js';

const DEFAULT_SWATCHES = [
  '#7c3aed',
  '#6366f1',
  '#3b82f6',
  '#06b6d4',
  '#10b981',
  '#f59e0b',
  '#ef4444',
  '#ec4899',
  '#111827',
  '#6b7280',
];

function isValidHex(hex) {
  return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(String(hex || '').trim());
}

export class ColorPicker extends BaseComponent {
  static get NAME() {
    return 'colorPicker';
  }

  constructor(element, config = {}) {
    super(element, config);

    this._swatches = Array.isArray(this._config.swatches)
      ? this._config.swatches
      : DEFAULT_SWATCHES;
    this._value = isValidHex(this._config.value)
      ? this._config.value
      : this._element.dataset.boodooValue || '#7c3aed';

    this._input = this._element.querySelector('input[type="text"], input[type="color"], input');
    this._panel = document.createElement('div');
    this._panel.className = 'color-picker-panel card p-2';
    this._panel.setAttribute('role', 'group');
    this._panel.setAttribute('aria-label', 'Color swatches');

    this._renderSwatches();
    this._element.appendChild(this._panel);

    this._onInputChange = (e) => {
      const val = e.target.value.trim();
      if (isValidHex(val)) {
        this.setValue(val, false);
      }
    };

    if (this._input) {
      this._input.value = this._value;
      this._input.addEventListener('input', this._onInputChange);
    }
  }

  _renderSwatches() {
    this._panel.textContent = '';
    const grid = document.createElement('div');
    grid.className = 'd-flex flex-wrap gap-1';

    this._swatches.forEach((color) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-sm color-picker-swatch';
      btn.style.backgroundColor = color;
      btn.style.width = '1.75rem';
      btn.style.height = '1.75rem';
      btn.setAttribute('aria-label', `Select color ${color}`);
      btn.setAttribute('aria-pressed', String(color.toLowerCase() === this._value.toLowerCase()));
      btn.addEventListener('click', () => this.setValue(color));
      grid.appendChild(btn);
    });

    if (typeof window !== 'undefined' && typeof window.EyeDropper === 'function') {
      const eyeBtn = document.createElement('button');
      eyeBtn.type = 'button';
      eyeBtn.className = 'btn btn-sm btn-outline-secondary';
      eyeBtn.textContent = 'Pick';
      eyeBtn.setAttribute('aria-label', 'Pick color from screen');
      eyeBtn.addEventListener('click', () => this.pickFromScreen());
      grid.appendChild(eyeBtn);
    }

    this._panel.appendChild(grid);
  }

  async pickFromScreen() {
    if (typeof window === 'undefined' || typeof window.EyeDropper !== 'function') return null;
    try {
      const dropper = new window.EyeDropper();
      const result = await dropper.open();
      if (result && result.sRGBHex) {
        this.setValue(result.sRGBHex);
        return result.sRGBHex;
      }
    } catch {
      // User cancelled eyedropper
    }
    return null;
  }

  getValue() {
    return this._value;
  }

  setValue(color, syncInput = true) {
    if (!isValidHex(color)) return;
    this._value = color;
    if (syncInput && this._input) {
      this._input.value = color;
    }
    this._panel.querySelectorAll('.color-picker-swatch').forEach((btn) => {
      const pressed = btn.getAttribute('aria-label') === `Select color ${color}`;
      btn.setAttribute('aria-pressed', String(pressed));
    });
    triggerEvent(this._element, 'boodoo:color:change', { value: color });
  }

  dispose() {
    if (this._input) {
      this._input.removeEventListener('input', this._onInputChange);
    }
    if (this._panel.parentNode) this._panel.parentNode.removeChild(this._panel);
    super.dispose();
  }
}

initDataApi(ColorPicker, 'color-picker');
export default ColorPicker;
