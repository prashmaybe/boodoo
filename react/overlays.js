// =====================================================================
// BOODOO React — Overlays, Modals & Menus
// Dialog, ConfirmDialog, Offcanvas, Dropdown, Tooltip, and Portal
// =====================================================================

import React, { useState, useEffect, useRef, useId } from 'react';
import { createPortal } from 'react-dom';
import { Button } from './buttons.js';

let activeOverlayCount = 0;
const activeOverlayHandlers = [];

function registerOverlay(handler) {
  activeOverlayHandlers.push(handler);
  activeOverlayCount++;
  if (activeOverlayCount === 1 && typeof document !== 'undefined') {
    document.body.classList.add('modal-open');
  }
}

function unregisterOverlay(handler) {
  const idx = activeOverlayHandlers.indexOf(handler);
  if (idx !== -1) {
    activeOverlayHandlers.splice(idx, 1);
  }
  activeOverlayCount = Math.max(0, activeOverlayCount - 1);
  if (activeOverlayCount === 0 && typeof document !== 'undefined') {
    document.body.classList.remove('modal-open');
  }
}

export function Portal({ children, container }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || typeof document === 'undefined') {
    return null;
  }

  const target = container || document.body;
  if (typeof createPortal === 'function') {
    return createPortal(children, target);
  }

  return children;
}

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
  'area[href]',
].join(', ');

export function Dialog({
  open = false,
  onClose,
  title,
  children,
  footer,
  className = '',
  closeLabel = 'Close',
  portal = true,
  portalContainer,
  initialFocusRef,
  ...props
}) {
  const dialogRef = useRef(null);
  const previousActiveElementRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;

    if (typeof document !== 'undefined') {
      previousActiveElementRef.current = document.activeElement;
    }

    const timer = setTimeout(() => {
      if (initialFocusRef && initialFocusRef.current) {
        initialFocusRef.current.focus?.();
      } else if (dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll(FOCUSABLE_SELECTOR);
        if (focusable.length > 0) {
          focusable[0].focus?.();
        } else {
          dialogRef.current.focus?.();
        }
      }
    }, 20);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        const topHandler = activeOverlayHandlers[activeOverlayHandlers.length - 1];
        if (topHandler === handleKeyDown) {
          e.stopPropagation();
          onCloseRef.current?.();
        }
        return;
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(dialogRef.current.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
          (el) => el.offsetWidth > 0 || el.offsetHeight > 0 || el.getClientRects().length > 0
        );
        if (!focusable.length) {
          e.preventDefault();
          dialogRef.current.focus?.();
          return;
        }

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey) {
          if (
            document.activeElement === first ||
            !dialogRef.current.contains(document.activeElement)
          ) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (
            document.activeElement === last ||
            !dialogRef.current.contains(document.activeElement)
          ) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };

    registerOverlay(handleKeyDown);

    if (typeof document !== 'undefined') {
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      unregisterOverlay(handleKeyDown);
      clearTimeout(timer);
      if (typeof document !== 'undefined') {
        document.removeEventListener('keydown', handleKeyDown);
      }
      if (
        previousActiveElementRef.current &&
        typeof previousActiveElementRef.current.focus === 'function'
      ) {
        previousActiveElementRef.current.focus();
      }
    };
  }, [open, initialFocusRef]);

  if (!open) return null;

  const content = React.createElement(
    React.Fragment,
    null,
    React.createElement('div', {
      className: 'modal-backdrop fade show',
      onClick: onClose,
    }),
    React.createElement(
      'div',
      {
        ref: dialogRef,
        role: 'dialog',
        'aria-modal': 'true',
        tabIndex: -1,
        className: ['modal', 'fade', 'show', 'd-block', className].filter(Boolean).join(' '),
        ...props,
      },
      React.createElement(
        'div',
        { className: 'modal-dialog modal-dialog-centered' },
        React.createElement(
          'div',
          { className: 'modal-content' },
          title &&
            React.createElement(
              'div',
              { className: 'modal-header' },
              React.createElement('h5', { className: 'modal-title' }, title),
              onClose &&
                React.createElement('button', {
                  type: 'button',
                  className: 'btn-close',
                  'aria-label': closeLabel,
                  onClick: onClose,
                })
            ),
          React.createElement('div', { className: 'modal-body' }, children),
          footer && React.createElement('div', { className: 'modal-footer' }, footer)
        )
      )
    )
  );

  if (portal) {
    return React.createElement(Portal, { container: portalContainer }, content);
  }

  return content;
}

export const Modal = Dialog;

export function ConfirmDialog({
  open = false,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  mustMatch,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  description,
  children,
  confirmVariant = 'danger',
  confirmMatchPrompt,
  id: customId,
  closeLabel = 'Close',
  portal = true,
  portalContainer,
  ...props
}) {
  const [typed, setTyped] = useState('');
  const canConfirm = !mustMatch || typed.trim() === mustMatch.trim();
  const generatedId = useId();
  const inputId = customId || `boodoo-confirm-match-${generatedId.replace(/:/g, '')}`;

  const handleClose = () => {
    setTyped('');
    onClose?.();
  };

  const handleConfirm = () => {
    if (canConfirm) {
      setTyped('');
      onConfirm?.();
    }
  };

  if (!open) return null;

  const matchPrompt = confirmMatchPrompt
    ? typeof confirmMatchPrompt === 'function'
      ? confirmMatchPrompt(mustMatch)
      : confirmMatchPrompt
    : [
        'Please type ',
        React.createElement('strong', { key: 'mustMatch' }, mustMatch),
        ' to confirm:',
      ];

  return React.createElement(
    Dialog,
    {
      open,
      onClose: handleClose,
      title,
      closeLabel,
      portal,
      portalContainer,
      footer: React.createElement(
        React.Fragment,
        null,
        React.createElement(
          Button,
          { variant: 'secondary', outline: true, onClick: handleClose },
          cancelText
        ),
        React.createElement(
          Button,
          {
            variant: confirmVariant,
            disabled: !canConfirm,
            onClick: handleConfirm,
          },
          confirmText
        )
      ),
      ...props,
    },
    description && React.createElement('p', { className: 'text-muted mb-3' }, description),
    children,
    mustMatch &&
      React.createElement(
        'div',
        { className: 'mt-3' },
        React.createElement(
          'label',
          { className: 'form-label fw-medium', htmlFor: inputId },
          matchPrompt
        ),
        React.createElement('input', {
          id: inputId,
          name: inputId,
          type: 'text',
          className: 'form-control',
          value: typed,
          onChange: (e) => setTyped(e.target.value),
          placeholder: mustMatch,
          autoComplete: 'off',
        })
      )
  );
}

export function Offcanvas({
  open = false,
  onClose,
  title,
  placement = 'start',
  className = '',
  closeLabel = 'Close',
  children,
  ...props
}) {
  const offcanvasRef = useRef(null);
  const previousActiveElementRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;

    if (typeof document !== 'undefined') {
      previousActiveElementRef.current = document.activeElement;
    }

    const timer = setTimeout(() => {
      if (offcanvasRef.current) {
        const focusable = offcanvasRef.current.querySelectorAll(FOCUSABLE_SELECTOR);
        if (focusable.length > 0) {
          focusable[0].focus?.();
        } else {
          offcanvasRef.current.focus?.();
        }
      }
    }, 20);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        const topHandler = activeOverlayHandlers[activeOverlayHandlers.length - 1];
        if (topHandler === handleKeyDown) {
          e.stopPropagation();
          onCloseRef.current?.();
        }
        return;
      }

      if (e.key === 'Tab' && offcanvasRef.current) {
        const focusable = Array.from(
          offcanvasRef.current.querySelectorAll(FOCUSABLE_SELECTOR)
        ).filter(
          (el) => el.offsetWidth > 0 || el.offsetHeight > 0 || el.getClientRects().length > 0
        );
        if (!focusable.length) {
          e.preventDefault();
          offcanvasRef.current.focus?.();
          return;
        }

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey) {
          if (
            document.activeElement === first ||
            !offcanvasRef.current.contains(document.activeElement)
          ) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (
            document.activeElement === last ||
            !offcanvasRef.current.contains(document.activeElement)
          ) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };

    registerOverlay(handleKeyDown);

    if (typeof document !== 'undefined') {
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      unregisterOverlay(handleKeyDown);
      clearTimeout(timer);
      if (typeof document !== 'undefined') {
        document.removeEventListener('keydown', handleKeyDown);
      }
      if (
        previousActiveElementRef.current &&
        typeof previousActiveElementRef.current.focus === 'function'
      ) {
        previousActiveElementRef.current.focus();
      }
    };
  }, [open]);

  if (!open) return null;

  return React.createElement(
    React.Fragment,
    null,
    React.createElement('div', {
      className: 'offcanvas-backdrop fade show',
      onClick: onClose,
    }),
    React.createElement(
      'div',
      {
        ref: offcanvasRef,
        className: ['offcanvas', `offcanvas-${placement}`, 'show', className]
          .filter(Boolean)
          .join(' '),
        tabIndex: -1,
        role: 'dialog',
        'aria-modal': 'true',
        ...props,
      },
      title &&
        React.createElement(
          'div',
          { className: 'offcanvas-header' },
          React.createElement('h5', { className: 'offcanvas-title' }, title),
          onClose &&
            React.createElement('button', {
              type: 'button',
              className: 'btn-close text-reset',
              'aria-label': closeLabel,
              onClick: onClose,
            })
        ),
      React.createElement('div', { className: 'offcanvas-body' }, children)
    )
  );
}

export const Drawer = Offcanvas;

export function Dropdown({ trigger, items = [], open, onToggle, className = '', ...props }) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isOpen = open !== undefined ? open : internalOpen;

  const toggle = () => {
    if (onToggle) onToggle(!isOpen);
    else setInternalOpen(!isOpen);
  };

  return React.createElement(
    'div',
    {
      className: ['dropdown', isOpen ? 'show' : '', className].filter(Boolean).join(' '),
      ...props,
    },
    React.createElement(
      'div',
      {
        onClick: toggle,
        'aria-expanded': isOpen,
        className: 'dropdown-trigger',
      },
      trigger
    ),
    isOpen &&
      React.createElement(
        'ul',
        { className: 'dropdown-menu show' },
        items.map((item, idx) =>
          item.divider
            ? React.createElement(
                'li',
                { key: idx },
                React.createElement('hr', { className: 'dropdown-divider' })
              )
            : React.createElement(
                'li',
                { key: item.key || idx },
                React.createElement(
                  'button',
                  {
                    type: 'button',
                    disabled: item.disabled,
                    className: ['dropdown-item', item.disabled ? 'disabled' : '']
                      .filter(Boolean)
                      .join(' '),
                    onClick: () => {
                      item.onClick?.();
                      toggle();
                    },
                  },
                  item.label
                )
              )
        )
      )
  );
}

export function Tooltip({ content, children, placement = 'top', className = '', ...props }) {
  const [visible, setVisible] = useState(false);

  return React.createElement(
    'div',
    {
      className: ['tooltip-wrapper', 'position-relative', 'd-inline-block', className]
        .filter(Boolean)
        .join(' '),
      onMouseEnter: () => setVisible(true),
      onMouseLeave: () => setVisible(false),
      onFocus: () => setVisible(true),
      onBlur: () => setVisible(false),
      ...props,
    },
    children,
    visible &&
      React.createElement(
        'div',
        {
          role: 'tooltip',
          className: ['tooltip', `bs-tooltip-${placement}`, 'show'].join(' '),
          style: {
            position: 'absolute',
            bottom: placement === 'top' ? '100%' : undefined,
            top: placement === 'bottom' ? '100%' : undefined,
            left: '50%',
            transform: 'translateX(-50%)',
            pointerEvents: 'none',
            zIndex: 1070,
          },
        },
        React.createElement('div', { className: 'tooltip-inner' }, content)
      )
  );
}

// =====================================================================
// Additional Overlay & Interactive Components (1:1 HTML/JS Parity)
// =====================================================================

export function CommandPalette({
  open = false,
  onClose,
  items = [],
  onSelect,
  placeholder = 'Type a command or search...',
  id = 'boodoo-command-palette-input',
  className = '',
  emptyText = 'No results found.',
  portal = true,
  ...props
}) {
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (!open) {
      setQuery('');
      return;
    }
    const timer = setTimeout(() => inputRef.current?.focus?.(), 20);
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    if (typeof document !== 'undefined') document.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(timer);
      if (typeof document !== 'undefined') document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const q = query.trim().toLowerCase();
  const filtered = q
    ? items.filter((it) =>
        `${it.label || ''} ${it.group || ''} ${it.keywords || ''}`.toLowerCase().includes(q)
      )
    : items;

  const node = React.createElement(
    'div',
    {
      className: ['command-palette-backdrop', 'show', className].filter(Boolean).join(' '),
      role: 'dialog',
      'aria-modal': 'true',
      'aria-label': 'Command palette',
      onClick: (e) => {
        if (e.target === e.currentTarget) onClose?.();
      },
      ...props,
    },
    React.createElement(
      'div',
      { className: 'command-palette' },
      React.createElement(
        'div',
        { className: 'command-palette-header d-flex align-items-center gap-0.5' },
        React.createElement('i', { className: 'hi-search text-muted', 'aria-hidden': 'true' }),
        React.createElement('input', {
          ref: inputRef,
          id,
          name: id,
          type: 'search',
          className: 'command-palette-input form-control border-0',
          placeholder,
          value: query,
          onChange: (e) => setQuery(e.target.value),
        }),
        React.createElement('button', {
          type: 'button',
          className: 'btn-close',
          'aria-label': 'Close command palette',
          onClick: onClose,
        })
      ),
      React.createElement(
        'div',
        { className: 'command-palette-body', role: 'listbox' },
        filtered.length === 0
          ? React.createElement(
              'p',
              { className: 'command-palette-empty text-muted text-center p-1 mb-0' },
              emptyText
            )
          : filtered.map((item, idx) =>
              React.createElement(
                'button',
                {
                  key: item.id ?? item.key ?? idx,
                  type: 'button',
                  role: 'option',
                  className:
                    'command-palette-item w-100 text-start d-flex align-items-center justify-content-between',
                  onClick: () => {
                    onSelect?.(item);
                    onClose?.();
                  },
                },
                React.createElement(
                  'span',
                  { className: 'd-flex align-items-center gap-0.5' },
                  item.icon &&
                    React.createElement('i', { className: item.icon, 'aria-hidden': 'true' }),
                  React.createElement('span', null, item.label)
                ),
                item.shortcut && React.createElement('kbd', { className: 'kbd' }, item.shortcut)
              )
            )
      )
    )
  );

  return portal ? React.createElement(Portal, null, node) : node;
}

export function BottomSheet({
  open = false,
  onClose,
  title,
  children,
  footer,
  className = '',
  portal = true,
  ...props
}) {
  useEffect(() => {
    if (!open || typeof document === 'undefined') return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const node = React.createElement(
    'div',
    {
      className: ['bottom-sheet-backdrop', 'show'].join(' '),
      onClick: (e) => {
        if (e.target === e.currentTarget) onClose?.();
      },
    },
    React.createElement(
      'div',
      {
        className: ['bottom-sheet', 'show', className].filter(Boolean).join(' '),
        role: 'dialog',
        'aria-modal': 'true',
        'aria-label': typeof title === 'string' ? title : 'Bottom sheet',
        ...props,
      },
      React.createElement('div', { className: 'bottom-sheet-handle', 'aria-hidden': 'true' }),
      title &&
        React.createElement(
          'div',
          { className: 'bottom-sheet-header d-flex align-items-center justify-content-between' },
          React.createElement('h5', { className: 'bottom-sheet-title mb-0' }, title),
          React.createElement('button', {
            type: 'button',
            className: 'btn-close',
            'aria-label': 'Close',
            onClick: onClose,
          })
        ),
      React.createElement('div', { className: 'bottom-sheet-body' }, children),
      footer && React.createElement('div', { className: 'bottom-sheet-footer' }, footer)
    )
  );

  return portal ? React.createElement(Portal, null, node) : node;
}

export function ContextMenu({ items = [], onSelect, className = '', children, ...props }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open || typeof document === 'undefined') return;
    const close = () => setOpen(false);
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('click', close);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', close);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return React.createElement(
    'div',
    {
      className: ['context-menu-wrapper', 'position-relative', className].filter(Boolean).join(' '),
      onContextMenu: (e) => {
        e.preventDefault();
        setOpen(true);
      },
      ...props,
    },
    children,
    open &&
      React.createElement(
        'ul',
        { className: 'context-menu dropdown-menu show', role: 'menu' },
        items.map((item, idx) =>
          item.divider
            ? React.createElement(
                'li',
                { key: idx },
                React.createElement('hr', { className: 'dropdown-divider' })
              )
            : React.createElement(
                'li',
                { key: item.id ?? item.key ?? idx, role: 'none' },
                React.createElement(
                  'button',
                  {
                    type: 'button',
                    role: 'menuitem',
                    disabled: item.disabled,
                    className: ['dropdown-item', item.danger ? 'text-danger' : '']
                      .filter(Boolean)
                      .join(' '),
                    onClick: () => {
                      setOpen(false);
                      onSelect?.(item);
                    },
                  },
                  item.icon &&
                    React.createElement('i', {
                      className: `${item.icon} me-0.5`,
                      'aria-hidden': 'true',
                    }),
                  React.createElement('span', null, item.label)
                )
              )
        )
      )
  );
}

export function DialogFullscreen({
  open = false,
  onClose,
  title,
  children,
  footer,
  className = '',
  portal = true,
  ...props
}) {
  if (!open) return null;
  const node = React.createElement(
    Dialog,
    {
      open,
      onClose,
      title,
      footer,
      portal: false,
      className: ['modal-fullscreen', 'dialog-fullscreen', className].filter(Boolean).join(' '),
      ...props,
    },
    children
  );
  return portal ? React.createElement(Portal, null, node) : node;
}

export function Popover({
  title,
  content,
  placement = 'top',
  trigger = 'click',
  open: controlledOpen,
  onOpenChange,
  className = '',
  children,
  ...props
}) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const isOpen = controlledOpen !== undefined ? controlledOpen : uncontrolledOpen;
  const setOpen = (next) => {
    if (controlledOpen === undefined) setUncontrolledOpen(next);
    onOpenChange?.(next);
  };

  return React.createElement(
    'span',
    {
      className: ['popover-wrapper', 'position-relative', 'd-inline-block', className]
        .filter(Boolean)
        .join(' '),
      onMouseEnter: trigger === 'hover' ? () => setOpen(true) : undefined,
      onMouseLeave: trigger === 'hover' ? () => setOpen(false) : undefined,
      ...props,
    },
    React.createElement(
      'span',
      {
        onClick: trigger === 'click' ? () => setOpen(!isOpen) : undefined,
      },
      children
    ),
    isOpen &&
      React.createElement(
        'div',
        {
          className: ['popover', `bs-popover-${placement}`, 'show'].join(' '),
          role: 'tooltip',
        },
        title && React.createElement('h3', { className: 'popover-header' }, title),
        React.createElement('div', { className: 'popover-body' }, content)
      )
  );
}

export function Lightbox({
  open = false,
  onClose,
  src,
  alt = '',
  caption,
  items = [],
  activeIndex = 0,
  onIndexChange,
  className = '',
  portal = true,
  ...props
}) {
  useEffect(() => {
    if (!open || typeof document === 'undefined') return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
      if (items.length > 1 && e.key === 'ArrowRight')
        onIndexChange?.((activeIndex + 1) % items.length);
      if (items.length > 1 && e.key === 'ArrowLeft')
        onIndexChange?.((activeIndex - 1 + items.length) % items.length);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose, items.length, activeIndex, onIndexChange]);

  if (!open) return null;
  const current = items.length > 0 ? items[activeIndex] || {} : { src, alt, caption };

  const node = React.createElement(
    'div',
    {
      className: ['lightbox', 'show', className].filter(Boolean).join(' '),
      role: 'dialog',
      'aria-modal': 'true',
      'aria-label': current.alt || 'Image lightbox',
      onClick: (e) => {
        if (e.target === e.currentTarget) onClose?.();
      },
      ...props,
    },
    React.createElement('button', {
      type: 'button',
      className: 'lightbox-close btn-close btn-close-white',
      'aria-label': 'Close lightbox',
      onClick: onClose,
    }),
    items.length > 1 &&
      React.createElement(
        'button',
        {
          type: 'button',
          className: 'lightbox-prev btn btn-icon',
          'aria-label': 'Previous image',
          onClick: () => onIndexChange?.((activeIndex - 1 + items.length) % items.length),
        },
        React.createElement('i', { className: 'hi-chevron-left', 'aria-hidden': 'true' })
      ),
    React.createElement(
      'figure',
      { className: 'lightbox-figure mb-0' },
      current.src &&
        React.createElement('img', {
          src: current.src,
          alt: current.alt || '',
          className: 'lightbox-img',
        }),
      current.caption &&
        React.createElement('figcaption', { className: 'lightbox-caption' }, current.caption)
    ),
    items.length > 1 &&
      React.createElement(
        'button',
        {
          type: 'button',
          className: 'lightbox-next btn btn-icon',
          'aria-label': 'Next image',
          onClick: () => onIndexChange?.((activeIndex + 1) % items.length),
        },
        React.createElement('i', { className: 'hi-chevron-right', 'aria-hidden': 'true' })
      )
  );

  return portal ? React.createElement(Portal, null, node) : node;
}

export function FloatingBar({
  open = true,
  position = 'bottom',
  className = '',
  children,
  ...props
}) {
  if (!open) return null;
  return React.createElement(
    'div',
    {
      className: ['floating-bar', `floating-bar-${position}`, 'show', className]
        .filter(Boolean)
        .join(' '),
      role: 'region',
      'aria-label': 'Floating action bar',
      ...props,
    },
    children
  );
}

export function SpeedDial({
  actions = [],
  icon = 'hi-add-circle',
  label = 'Quick actions',
  open: controlledOpen,
  onOpenChange,
  className = '',
  ...props
}) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const isOpen = controlledOpen !== undefined ? controlledOpen : uncontrolledOpen;
  const setOpen = (next) => {
    if (controlledOpen === undefined) setUncontrolledOpen(next);
    onOpenChange?.(next);
  };

  return React.createElement(
    'div',
    {
      className: ['speed-dial', isOpen ? 'show' : '', className].filter(Boolean).join(' '),
      ...props,
    },
    isOpen &&
      React.createElement(
        'div',
        { className: 'speed-dial-actions', role: 'menu' },
        actions.map((action, idx) =>
          React.createElement(
            'button',
            {
              key: action.id ?? action.key ?? idx,
              type: 'button',
              role: 'menuitem',
              className: 'speed-dial-action btn btn-light btn-sm',
              'aria-label': action.label,
              title: action.label,
              onClick: () => {
                setOpen(false);
                action.onClick?.();
              },
            },
            action.icon &&
              React.createElement('i', { className: action.icon, 'aria-hidden': 'true' }),
            React.createElement('span', { className: 'speed-dial-label' }, action.label)
          )
        )
      ),
    React.createElement(
      'button',
      {
        type: 'button',
        className: 'speed-dial-trigger btn btn-primary fab',
        'aria-expanded': isOpen,
        'aria-label': label,
        onClick: () => setOpen(!isOpen),
      },
      React.createElement('i', { className: icon, 'aria-hidden': 'true' })
    )
  );
}

export function Tour({
  open = false,
  steps = [],
  currentStep = 0,
  onStepChange,
  onClose,
  onFinish,
  className = '',
  ...props
}) {
  if (!open || steps.length === 0) return null;
  const step = steps[currentStep] || steps[0];
  const isFirst = currentStep === 0;
  const isLast = currentStep >= steps.length - 1;

  return React.createElement(
    'div',
    {
      className: ['tour-popover', 'card', 'shadow-lg', className].filter(Boolean).join(' '),
      role: 'dialog',
      'aria-modal': 'false',
      'aria-label': step.title || 'Guided tour',
      ...props,
    },
    React.createElement(
      'div',
      { className: 'card-body' },
      React.createElement(
        'div',
        { className: 'd-flex align-items-center justify-content-between mb-0.5' },
        React.createElement('h6', { className: 'tour-title mb-0' }, step.title),
        React.createElement('button', {
          type: 'button',
          className: 'btn-close',
          'aria-label': 'Close tour',
          onClick: onClose,
        })
      ),
      step.content &&
        React.createElement('p', { className: 'tour-content text-muted mb-1' }, step.content),
      React.createElement(
        'div',
        { className: 'd-flex align-items-center justify-content-between gap-0.5' },
        React.createElement(
          'span',
          { className: 'fs-xs text-muted' },
          `${currentStep + 1} / ${steps.length}`
        ),
        React.createElement(
          'div',
          { className: 'd-flex gap-0.5' },
          !isFirst &&
            React.createElement(
              Button,
              {
                variant: 'outline-secondary',
                size: 'sm',
                onClick: () => onStepChange?.(currentStep - 1),
              },
              'Back'
            ),
          React.createElement(
            Button,
            {
              variant: 'primary',
              size: 'sm',
              onClick: () => {
                if (isLast) {
                  onFinish?.();
                  onClose?.();
                } else {
                  onStepChange?.(currentStep + 1);
                }
              },
            },
            isLast ? 'Done' : 'Next'
          )
        )
      )
    )
  );
}
