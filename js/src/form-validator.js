// =====================================================================
// BOODOO JS — FormValidator Engine
// Zero-dependency form validation tied to .is-valid/.is-invalid classes,
// ARIA attributes, and custom rule schemas.
// =====================================================================

import { BaseComponent, initDataApi } from './base-component.js';
import { triggerEvent } from './util.js';

function isValidEmail(val) {
  if (!val || val.length > 254 || /\s/.test(val)) return false;
  const at = val.indexOf('@');
  if (at <= 0 || at !== val.lastIndexOf('@')) return false;
  const domain = val.slice(at + 1);
  const dot = domain.indexOf('.');
  return dot > 0 && dot < domain.length - 1 && !domain.endsWith('.');
}

export class FormValidator extends BaseComponent {
  static get NAME() {
    return 'formValidator';
  }

  constructor(element, config = {}) {
    super(element, config);

    this._rules = this._config.rules || {};
    this._liveValidate = this._config.live !== false;

    this._onSubmit = (e) => {
      if (!this.validate()) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    this._onInput = (e) => {
      if (!this._liveValidate) return;
      const field = e.target;
      if (field && field.matches && field.matches('input, select, textarea')) {
        this.validateField(field);
      }
    };

    this._element.setAttribute('novalidate', 'true');
    this._element.addEventListener('submit', this._onSubmit);
    this._element.addEventListener('input', this._onInput);
  }

  _getFields() {
    return Array.from(this._element.querySelectorAll('input, select, textarea')).filter(
      (el) => !el.disabled && el.type !== 'hidden' && el.type !== 'submit' && el.type !== 'button'
    );
  }

  validateField(field) {
    if (!field) return true;
    const key = field.name || field.id;
    const rule = (key && this._rules[key]) || {};
    const val = (field.value || '').trim();
    let error = '';

    if ((field.required || rule.required) && !val) {
      error = rule.requiredMessage || 'This field is required.';
    } else if (val && (field.type === 'email' || rule.email) && !isValidEmail(val)) {
      error = rule.emailMessage || 'Please enter a valid email address.';
    } else if (val && rule.minLength && val.length < rule.minLength) {
      error = rule.minLengthMessage || `Minimum length is ${rule.minLength} characters.`;
    } else if (val && rule.maxLength && val.length > rule.maxLength) {
      error = rule.maxLengthMessage || `Maximum length is ${rule.maxLength} characters.`;
    } else if (val && rule.pattern && !new RegExp(rule.pattern).test(val)) {
      error = rule.patternMessage || 'Invalid format.';
    } else if (typeof rule.validator === 'function') {
      const res = rule.validator(val, field, this._element);
      if (res !== true && typeof res === 'string') error = res;
      else if (res === false) error = 'Invalid value.';
    }

    const valid = error === '';
    field.classList.toggle('is-valid', valid);
    field.classList.toggle('is-invalid', !valid);
    field.setAttribute('aria-invalid', String(!valid));

    const feedback = field.parentElement
      ? field.parentElement.querySelector('.invalid-feedback')
      : null;
    if (feedback && !valid) {
      feedback.textContent = error;
    }
    return valid;
  }

  validate() {
    const fields = this._getFields();
    let allValid = true;
    const errors = [];

    fields.forEach((field) => {
      const ok = this.validateField(field);
      if (!ok) {
        allValid = false;
        errors.push({ field, name: field.name || field.id || '' });
      }
    });

    triggerEvent(this._element, allValid ? 'boodoo:form:valid' : 'boodoo:form:invalid', {
      valid: allValid,
      errors,
    });
    return allValid;
  }

  reset() {
    this._getFields().forEach((field) => {
      field.classList.remove('is-valid', 'is-invalid');
      field.removeAttribute('aria-invalid');
    });
  }

  dispose() {
    this._element.removeEventListener('submit', this._onSubmit);
    this._element.removeEventListener('input', this._onInput);
    super.dispose();
  }
}

initDataApi(FormValidator, '[data-boodoo="form-validator"]');
export default FormValidator;
