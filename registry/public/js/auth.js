// Auth UI for Boodoo Component Registry (Sign in / Register modal + navbar button)
import { API_BASE } from './dom.js';

const TOKEN_KEY = 'boodoo_registry_token';
const CREATOR_KEY = 'boodoo_registry_creator';

export function getAuthToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function getAuthCreator() {
  try {
    const raw = localStorage.getItem(CREATOR_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function setAuthSession(token, creator) {
  try {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(CREATOR_KEY, JSON.stringify(creator));
  } catch {
    // ignore storage quota errors
  }
  window.dispatchEvent(new CustomEvent('boodoo:registry-auth-changed', { detail: { creator } }));
}

export function clearAuthSession() {
  try {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(CREATOR_KEY);
  } catch {
    // ignore
  }
  window.dispatchEvent(
    new CustomEvent('boodoo:registry-auth-changed', { detail: { creator: null } })
  );
}

function createAuthDialog() {
  const existing = document.getElementById('reg-auth-dialog');
  if (existing) return existing;

  const dialog = document.createElement('dialog');
  dialog.id = 'reg-auth-dialog';
  dialog.className = 'reg-auth-dialog shadow-lg rounded-3';
  dialog.setAttribute('aria-labelledby', 'reg-auth-title');
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) {
      dialog.close();
    }
  });

  const body = document.createElement('div');
  body.className = 'card-body p-2';

  const header = document.createElement('div');
  header.className = 'd-flex align-items-center justify-content-between mb-1';
  const title = document.createElement('h2');
  title.id = 'reg-auth-title';
  title.className = 'fs-lg fw-bold mb-0';
  title.textContent = 'Sign in to Registry';
  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'btn btn-sm btn-outline-secondary';
  closeBtn.setAttribute('aria-label', 'Close');
  const closeIcon = document.createElement('i');
  closeIcon.className = 'hi-close';
  closeIcon.setAttribute('aria-hidden', 'true');
  closeBtn.appendChild(closeIcon);
  closeBtn.addEventListener('click', () => dialog.close());
  header.append(title, closeBtn);

  const errorBox = document.createElement('div');
  errorBox.id = 'reg-auth-error';
  errorBox.className = 'alert alert-danger py-0.5 px-1 fs-sm d-none mb-1';
  errorBox.setAttribute('role', 'alert');

  const form = document.createElement('form');
  form.id = 'reg-auth-form';
  form.className = 'd-flex flex-column gap-1';

  const emailGroup = document.createElement('div');
  const emailLabel = document.createElement('label');
  emailLabel.htmlFor = 'reg-auth-email';
  emailLabel.className = 'form-label fs-sm mb-0.5';
  emailLabel.textContent = 'Email';
  const emailInput = document.createElement('input');
  emailInput.id = 'reg-auth-email';
  emailInput.name = 'email';
  emailInput.type = 'email';
  emailInput.required = true;
  emailInput.className = 'form-control';
  emailInput.placeholder = 'you@example.com';
  emailGroup.append(emailLabel, emailInput);

  const passGroup = document.createElement('div');
  const passLabel = document.createElement('label');
  passLabel.htmlFor = 'reg-auth-password';
  passLabel.className = 'form-label fs-sm mb-0.5';
  passLabel.textContent = 'Password';
  const passInput = document.createElement('input');
  passInput.id = 'reg-auth-password';
  passInput.name = 'password';
  passInput.type = 'password';
  passInput.required = true;
  passInput.className = 'form-control';
  passInput.placeholder = 'Enter password';
  passGroup.append(passLabel, passInput);

  const submitBtn = document.createElement('button');
  submitBtn.type = 'submit';
  submitBtn.className = 'btn btn-primary w-100 mt-0.5';
  submitBtn.textContent = 'Sign in';

  form.append(emailGroup, passGroup, submitBtn);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorBox.classList.add('d-none');
    errorBox.textContent = '';
    submitBtn.disabled = true;
    try {
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: emailInput.value.trim(),
          password: passInput.value,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Sign in failed');
      }
      setAuthSession(data.token, data.creator);
      form.reset();
      dialog.close();
    } catch (err) {
      errorBox.textContent = err.message || 'Sign in failed';
      errorBox.classList.remove('d-none');
    } finally {
      submitBtn.disabled = false;
    }
  });

  body.append(header, errorBox, form);
  dialog.appendChild(body);
  document.body.appendChild(dialog);
  return dialog;
}

function renderNavAuth(container) {
  container.textContent = '';
  const creator = getAuthCreator();
  const token = getAuthToken();

  if (creator && token) {
    const profileLink = document.createElement('a');
    profileLink.href = `/registry/creator.html?handle=${encodeURIComponent(creator.handle || '')}`;
    profileLink.className =
      'btn btn-sm btn-outline-primary d-inline-flex align-items-center gap-0.5';
    const userIcon = document.createElement('i');
    userIcon.className = 'hi-user';
    userIcon.setAttribute('aria-hidden', 'true');
    const nameSpan = document.createElement('span');
    nameSpan.textContent = creator.displayName || creator.handle || 'Account';
    profileLink.append(userIcon, nameSpan);

    const logoutBtn = document.createElement('button');
    logoutBtn.type = 'button';
    logoutBtn.className = 'btn btn-sm btn-outline-secondary';
    logoutBtn.textContent = 'Log out';
    logoutBtn.addEventListener('click', () => clearAuthSession());

    container.append(profileLink, logoutBtn);
    return;
  }

  const loginBtn = document.createElement('button');
  loginBtn.type = 'button';
  loginBtn.id = 'reg-login-btn';
  loginBtn.className = 'btn btn-sm btn-primary d-inline-flex align-items-center gap-0.5';
  const loginIcon = document.createElement('i');
  loginIcon.className = 'hi-user';
  loginIcon.setAttribute('aria-hidden', 'true');
  const loginLabel = document.createElement('span');
  loginLabel.textContent = 'Sign in';
  loginBtn.append(loginIcon, loginLabel);
  loginBtn.addEventListener('click', () => {
    const dialog = createAuthDialog();
    dialog.showModal();
  });

  container.appendChild(loginBtn);
}

export function initAuthUI() {
  const navActions = document.querySelector('.reg-nav-actions');
  if (!navActions) return;

  let slot = document.getElementById('reg-auth-slot');
  if (!slot) {
    slot = document.createElement('span');
    slot.id = 'reg-auth-slot';
    slot.className = 'd-inline-flex align-items-center gap-0.5';
    navActions.appendChild(slot);
  }

  renderNavAuth(slot);
  window.addEventListener('boodoo:registry-auth-changed', () => renderNavAuth(slot));
}
