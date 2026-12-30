// =====================================================================
// BOODOO JS — Web Components / Custom Elements Wrapper
// =====================================================================

import { OTP } from './otp.js';
import { Rating } from './rating.js';
import { Modal } from './modal.js';
import { theme } from './theme.js';

let bdOtpIdCounter = 0;

export function registerCustomElements() {
  if (typeof customElements === 'undefined') return;

  // <bd-theme-toggle>
  if (!customElements.get('bd-theme-toggle')) {
    class BdThemeToggle extends HTMLElement {
      connectedCallback() {
        if (this._initialized) return;
        this._initialized = true;
        this.style.cursor = 'pointer';
        this.innerHTML = this.innerHTML || '<span>🌓 Toggle Theme</span>';
        this._onClick = () => theme.toggle();
        this.addEventListener('click', this._onClick);
      }
      disconnectedCallback() {
        if (this._onClick) {
          this.removeEventListener('click', this._onClick);
          this._onClick = null;
        }
        this._initialized = false;
      }
    }
    customElements.define('bd-theme-toggle', BdThemeToggle);
  }

  // <bd-otp length="4">
  if (!customElements.get('bd-otp')) {
    class BdOtp extends HTMLElement {
      connectedCallback() {
        if (this._initialized) {
          const instance = OTP.getInstance(this);
          if (!instance) {
            OTP.getOrCreateInstance(this);
          }
          return;
        }
        this._initialized = true;
        const prefix = this.id || `bd-otp-${++bdOtpIdCounter}`;
        const length = parseInt(this.getAttribute('length') || '4', 10);
        let inputs = '';
        for (let i = 0; i < length; i++) {
          inputs += `<input type="text" class="form-otp-input" id="${prefix}-digit-${i + 1}" name="otpDigit${i + 1}">`;
        }
        this.className = 'form-otp';
        this.innerHTML = inputs;
        OTP.getOrCreateInstance(this);
      }
      disconnectedCallback() {
        const instance = OTP.getInstance(this);
        if (instance && typeof instance.dispose === 'function') {
          instance.dispose();
        }
      }
    }
    customElements.define('bd-otp', BdOtp);
  }

  // <bd-rating value="4" max="5">
  if (!customElements.get('bd-rating')) {
    class BdRating extends HTMLElement {
      connectedCallback() {
        if (this._initialized) {
          const instance = Rating.getInstance(this);
          if (!instance) {
            Rating.getOrCreateInstance(this);
          }
          return;
        }
        this._initialized = true;
        const max = parseInt(this.getAttribute('max') || '5', 10);
        const value = parseInt(this.getAttribute('value') || '0', 10);
        let stars = '';
        for (let i = 0; i < max; i++) {
          stars += `<span class="rating-star">★</span>`;
        }
        this.className = 'rating';
        this.setAttribute('data-rating-value', value);
        this.innerHTML = stars;
        Rating.getOrCreateInstance(this);
      }
      disconnectedCallback() {
        const instance = Rating.getInstance(this);
        if (instance && typeof instance.dispose === 'function') {
          instance.dispose();
        }
      }
    }
    customElements.define('bd-rating', BdRating);
  }

  if (!customElements.get('bd-modal')) {
    class BdModal extends HTMLElement {
      connectedCallback() {
        this.classList.add('modal');
        this.setAttribute('role', 'dialog');
        this.setAttribute('aria-modal', 'true');
      }
      disconnectedCallback() {
        const instance = Modal.getInstance(this);
        if (instance && typeof instance.dispose === 'function') {
          instance.dispose();
        }
      }
      show() {
        Modal.getOrCreateInstance(this).show();
      }
      hide() {
        const instance = Modal.getInstance(this);
        if (instance) {
          instance.hide();
        }
      }
    }
    customElements.define('bd-modal', BdModal);
  }

  if (!customElements.get('bd-tabs')) {
    class BdTabs extends HTMLElement {
      connectedCallback() {
        this.classList.add('nav', 'nav-tabs');
        this.setAttribute('role', 'tablist');
      }
    }
    customElements.define('bd-tabs', BdTabs);
  }

  if (!customElements.get('bd-toast')) {
    class BdToast extends HTMLElement {
      connectedCallback() {
        this.classList.add('toast');
        this.setAttribute('role', 'status');
        this.setAttribute('aria-live', 'polite');
      }
      show() {
        this.classList.add('show');
      }
      hide() {
        this.classList.remove('show');
      }
    }
    customElements.define('bd-toast', BdToast);
  }

  if (!customElements.get('bd-dropdown')) {
    class BdDropdown extends HTMLElement {
      connectedCallback() {
        this.classList.add('dropdown');
      }
    }
    customElements.define('bd-dropdown', BdDropdown);
  }
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', registerCustomElements);
  } else {
    registerCustomElements();
  }
}
