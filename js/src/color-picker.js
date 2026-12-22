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

    this._hexInput = this._element.querySelector('.color-picker-hex, input[type="text"]');
    this._nativeInput = this._element.querySelector('.color-picker-native, input[type="color"]');
    this._input =
      this._hexInput ||
      this._nativeInput ||
      this._element.querySelector('input[type="text"], input[type="color"], input');

    this._existingSwatches = Array.from(this._element.querySelectorAll('.color-swatch'));
    this._panel = null;
    this._onSwatchClick = (e) => {
      const swatch = e.target.closest('.color-swatch');
      if (!swatch || !this._element.contains(swatch)) return;
      const color = swatch.dataset.color || swatch.getAttribute('data-color');
      if (isValidHex(color)) {
        this.setValue(color);
      }
    };

    if (this._existingSwatches.length > 0) {
      this._element.addEventListener('click', this._onSwatchClick);
    } else {
      this._panel = document.createElement('div');
      this._panel.className = 'color-picker-panel card p-2';
      this._panel.setAttribute('role', 'group');
      this._panel.setAttribute('aria-label', 'Color swatches');
      this._renderSwatches();
      this._element.appendChild(this._panel);
    }

    this._onHexInputChange = (e) => {
      const val = e.target.value.trim();
      if (isValidHex(val)) {
        this.setValue(val, 'hex');
      }
    };

    this._onNativeInputChange = (e) => {
      const val = e.target.value.trim();
      if (isValidHex(val)) {
        this.setValue(val, 'native');
      }
    };

    if (this._hexInput) {
      this._hexInput.value = this._value;
      this._hexInput.addEventListener('input', this._onHexInputChange);
    }
    if (this._nativeInput) {
      this._nativeInput.value = this._normalizeHex6(this._value);
      this._nativeInput.addEventListener('input', this._onNativeInputChange);
    }
    if (!this._hexInput && !this._nativeInput && this._input) {
      this._input.value = this._value;
      this._input.addEventListener('input', this._onHexInputChange);
    }
    this._syncSwatches(this._value);
  }

  _normalizeHex6(hex) {
    const trimmed = String(hex || '').trim();
    if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed;
    if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
      return '#' + trimmed[1] + trimmed[1] + trimmed[2] + trimmed[2] + trimmed[3] + trimmed[3];
    }
    return trimmed;
  }

  _syncSwatches(color) {
    const lower = String(color || '').toLowerCase();
    const norm = this._normalizeHex6(lower).toLowerCase();
    this._existingSwatches.forEach((btn) => {
      const btnColor = String(
        btn.dataset.color || btn.getAttribute('data-color') || ''
      ).toLowerCase();
      const match = btnColor === lower || this._normalizeHex6(btnColor).toLowerCase() === norm;
      btn.classList.toggle('selected', match);
      btn.setAttribute('aria-pressed', String(match));
    });
    if (this._panel) {
      this._panel.querySelectorAll('.color-picker-swatch').forEach((btn) => {
        const pressed =
          (btn.getAttribute('aria-label') || '').toLowerCase() === `select color ${lower}`;
        btn.setAttribute('aria-pressed', String(pressed));
      });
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

  setValue(color, source = null) {
    if (!isValidHex(color)) return;
    this._value = color;
    const syncHex = source !== 'hex' && source !== false;
    const syncNative = source !== 'native' && source !== false;

    if (syncHex && this._hexInput) {
      this._hexInput.value = color;
    }
    if (syncNative && this._nativeInput) {
      this._nativeInput.value = this._normalizeHex6(color);
    }
    if (!this._hexInput && !this._nativeInput && source !== false && this._input) {
      this._input.value = color;
    }
    this._syncSwatches(color);
    triggerEvent(this._element, 'boodoo:color:change', { value: color });
  }

  dispose() {
    if (this._existingSwatches && this._existingSwatches.length > 0) {
      this._element.removeEventListener('click', this._onSwatchClick);
    }
    if (this._hexInput) {
      this._hexInput.removeEventListener('input', this._onHexInputChange);
    }
    if (this._nativeInput) {
      this._nativeInput.removeEventListener('input', this._onNativeInputChange);
    }
    if (!this._hexInput && !this._nativeInput && this._input) {
      this._input.removeEventListener('input', this._onHexInputChange);
    }
    if (this._panel && this._panel.parentNode) this._panel.parentNode.removeChild(this._panel);
    super.dispose();
  }
}

initDataApi(ColorPicker, '[data-boodoo="color-picker"]');
export default ColorPicker;
