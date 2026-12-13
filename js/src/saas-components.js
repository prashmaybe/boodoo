import { BaseComponent } from './base-component.js';

/**
 * ApiKeyField — Masked secret input with toggle visibility and copy-to-clipboard support.
 */
export class ApiKeyField extends BaseComponent {
  constructor(element, config = {}) {
    super(element);
    this._config = {
      value: config.value || element.getAttribute('data-boodoo-value') || '',
      masked: config.masked !== undefined ? config.masked : true,
      ...config,
    };
    this._input = element.querySelector('.api-key-field__input');
    this._toggleBtn = element.querySelector('[data-boodoo-toggle="visibility"]');
    this._copyBtn = element.querySelector('[data-boodoo-copy]');

    this._onToggle = this.toggleVisibility.bind(this);
    this._onCopy = this.copy.bind(this);

    if (this._toggleBtn) {
      this._toggleBtn.addEventListener('click', this._onToggle);
    }
    if (this._copyBtn) {
      this._copyBtn.addEventListener('click', this._onCopy);
    }
    this._sync();
  }

  static get NAME() {
    return 'apiKeyField';
  }

  _sync() {
    if (!this._input) return;
    this._input.type = this._config.masked ? 'password' : 'text';
    if (this._config.value) {
      this._input.value = this._config.value;
    }
  }

  toggleVisibility() {
    this._config.masked = !this._config.masked;
    this._sync();
    this._element.dispatchEvent(
      new CustomEvent('boodoo:apikey:toggle', {
        bubbles: true,
        detail: { masked: this._config.masked },
      })
    );
  }

  async copy() {
    const text = this._input ? this._input.value : this._config.value;
    if (navigator.clipboard && text) {
      await navigator.clipboard.writeText(text);
    }
    this._element.dispatchEvent(
      new CustomEvent('boodoo:apikey:copy', {
        bubbles: true,
        detail: { copied: true },
      })
    );
  }

  dispose() {
    if (this._toggleBtn) {
      this._toggleBtn.removeEventListener('click', this._onToggle);
    }
    if (this._copyBtn) {
      this._copyBtn.removeEventListener('click', this._onCopy);
    }
    super.dispose();
  }
}

/**
 * NotificationCenter — Interactive notification bell + dropdown panel with mark-all-read.
 */
export class NotificationCenter extends BaseComponent {
  constructor(element) {
    super(element);
    this._trigger = element.querySelector('.notification-center__trigger');
    this._panel = element.querySelector('.notification-center__panel');
    this._markAllBtn = element.querySelector('[data-boodoo-mark-all-read]');
    this._badge = element.querySelector('.notification-center__badge');

    this._onTrigger = this.toggle.bind(this);
    this._onMarkAll = this.markAllRead.bind(this);
    this._onDocClick = (e) => {
      if (this._panel && !this._element.contains(e.target)) {
        this.close();
      }
    };

    if (this._trigger) {
      this._trigger.addEventListener('click', this._onTrigger);
    }
    if (this._markAllBtn) {
      this._markAllBtn.addEventListener('click', this._onMarkAll);
    }
    document.addEventListener('click', this._onDocClick);
  }

  static get NAME() {
    return 'notificationCenter';
  }

  toggle() {
    if (!this._panel) return;
    const isHidden = this._panel.hasAttribute('hidden');
    if (isHidden) {
      this.open();
    } else {
      this.close();
    }
  }

  open() {
    if (!this._panel) return;
    this._panel.removeAttribute('hidden');
    this._element.dispatchEvent(new CustomEvent('boodoo:notifications:open', { bubbles: true }));
  }

  close() {
    if (!this._panel) return;
    this._panel.setAttribute('hidden', '');
    this._element.dispatchEvent(new CustomEvent('boodoo:notifications:close', { bubbles: true }));
  }

  markAllRead() {
    const unread = this._element.querySelectorAll('.notification-center__item--unread');
    unread.forEach((item) => item.classList.remove('notification-center__item--unread'));
    if (this._badge) {
      this._badge.setAttribute('hidden', '');
    }
    this._element.dispatchEvent(new CustomEvent('boodoo:notifications:readAll', { bubbles: true }));
  }

  dispose() {
    if (this._trigger) {
      this._trigger.removeEventListener('click', this._onTrigger);
    }
    if (this._markAllBtn) {
      this._markAllBtn.removeEventListener('click', this._onMarkAll);
    }
    document.removeEventListener('click', this._onDocClick);
    super.dispose();
  }
}

/**
 * UsageMeter — Quota progress bar with automatic warning/danger thresholds.
 */
export class UsageMeter extends BaseComponent {
  constructor(element, config = {}) {
    super(element);
    this._fill = element.querySelector('.usage-meter__fill');
    const used = Number(config.used ?? element.getAttribute('data-boodoo-used') ?? 0);
    const limit = Number(config.limit ?? element.getAttribute('data-boodoo-limit') ?? 100);
    this.update(used, limit);
  }

  static get NAME() {
    return 'usageMeter';
  }

  update(used, limit) {
    if (!this._fill || limit <= 0) return;
    const pct = Math.min(100, Math.max(0, (used / limit) * 100));
    this._fill.style.width = `${pct}%`;
    this._fill.classList.remove('usage-meter__fill--warning', 'usage-meter__fill--danger');
    if (pct >= 95) {
      this._fill.classList.add('usage-meter__fill--danger');
    } else if (pct >= 80) {
      this._fill.classList.add('usage-meter__fill--warning');
    }
  }
}
