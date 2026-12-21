// =====================================================================
// BOODOO React — Native Platform Chrome Components
// Windows 11, macOS, iOS, iPadOS, Android Material 3, Linux Adwaita, Photon
// =====================================================================

import React from 'react';

const PLATFORM_CLASS_MAP = {
  windows: 'native-win',
  macos: 'native-mac',
  ios: 'native-ios',
  ipados: 'native-ipados',
  android: 'native-android',
  linux: 'native-linux',
  photon: 'native-photon',
};

export function NativeWindow({ platform = 'windows', className = '', children, ...props }) {
  const platformClass = PLATFORM_CLASS_MAP[platform] || 'native-win';
  const innerClass =
    platform === 'ios'
      ? 'native-ios-container'
      : platform === 'android'
        ? 'native-android-container'
        : platform === 'ipados'
          ? 'native-split-view'
          : platform === 'photon'
            ? 'window-content'
            : 'native-window';

  return React.createElement(
    'div',
    { className: [platformClass, className].filter(Boolean).join(' '), ...props },
    platform === 'photon'
      ? children
      : React.createElement('div', { className: innerClass }, children)
  );
}

export function NativeTitlebar({
  platform = 'windows',
  title,
  onClose,
  onMinimize,
  onMaximize,
  className = '',
  children,
  ...props
}) {
  if (platform === 'macos') {
    return React.createElement(
      'header',
      { className: ['native-titlebar', className].filter(Boolean).join(' '), ...props },
      React.createElement(
        'div',
        { className: 'native-traffic-lights' },
        React.createElement('span', {
          className: 'native-dot dot-close',
          title: 'Close',
          onClick: onClose,
        }),
        React.createElement('span', {
          className: 'native-dot dot-minimize',
          title: 'Minimize',
          onClick: onMinimize,
        }),
        React.createElement('span', {
          className: 'native-dot dot-maximize',
          title: 'Zoom',
          onClick: onMaximize,
        })
      ),
      title && React.createElement('span', { className: 'native-titlebar-title' }, title),
      children
    );
  }

  if (platform === 'linux') {
    return React.createElement(
      'header',
      { className: ['native-headerbar', className].filter(Boolean).join(' '), ...props },
      React.createElement('div', { className: 'native-header-controls' }, children),
      title && React.createElement('span', { className: 'native-header-title' }, title),
      React.createElement(
        'div',
        { className: 'native-header-controls' },
        React.createElement(
          'button',
          { type: 'button', className: 'native-window-close', title: 'Close', onClick: onClose },
          '✕'
        )
      )
    );
  }

  return React.createElement(
    'header',
    { className: ['native-titlebar', className].filter(Boolean).join(' '), ...props },
    title && React.createElement('span', { className: 'native-titlebar-title' }, title),
    children,
    React.createElement(
      'div',
      { className: 'native-titlebar-controls' },
      React.createElement(
        'button',
        {
          type: 'button',
          className: 'native-titlebar-btn',
          'aria-label': 'Minimize',
          onClick: onMinimize,
        },
        '—'
      ),
      React.createElement(
        'button',
        {
          type: 'button',
          className: 'native-titlebar-btn',
          'aria-label': 'Maximize',
          onClick: onMaximize,
        },
        '▢'
      ),
      React.createElement(
        'button',
        {
          type: 'button',
          className: 'native-titlebar-btn native-titlebar-close',
          'aria-label': 'Close',
          onClick: onClose,
        },
        '✕'
      )
    )
  );
}

export function NativeButton({
  variant = 'default',
  disabled = false,
  className = '',
  type = 'button',
  children,
  ...props
}) {
  const variantClass =
    variant === 'primary'
      ? 'native-btn-primary'
      : variant === 'subtle'
        ? 'native-btn-subtle'
        : variant === 'tonal'
          ? 'native-btn-tonal'
          : '';

  return React.createElement(
    'button',
    {
      type,
      disabled,
      className: ['native-btn', variantClass, className].filter(Boolean).join(' '),
      ...props,
    },
    children
  );
}

export function NativeCard({ className = '', children, ...props }) {
  return React.createElement(
    'div',
    { className: ['native-card', className].filter(Boolean).join(' '), ...props },
    children
  );
}

export function NativeSidebar({ title, className = '', children, ...props }) {
  return React.createElement(
    'aside',
    { className: ['native-sidebar', className].filter(Boolean).join(' '), ...props },
    title && React.createElement('h6', { className: 'native-sidebar-title' }, title),
    children
  );
}

export function NativeAppBar({ title, leading, actions, className = '', ...props }) {
  return React.createElement(
    'header',
    { className: ['native-appbar', className].filter(Boolean).join(' '), ...props },
    React.createElement(
      'div',
      { className: 'native-appbar-leading' },
      leading,
      title && React.createElement('span', { className: 'native-appbar-title' }, title)
    ),
    actions && React.createElement('div', { className: 'native-appbar-actions' }, actions)
  );
}

export function NativeToolbar({ title, actions, footer, className = '', children, ...props }) {
  return React.createElement(
    'div',
    { className: ['native-photon-shell', className].filter(Boolean).join(' '), ...props },
    React.createElement(
      'header',
      { className: 'toolbar-header' },
      title && React.createElement('span', { className: 'title' }, title),
      actions && React.createElement('div', { className: 'toolbar-actions' }, actions)
    ),
    React.createElement('div', { className: 'window-content' }, children),
    footer && React.createElement('footer', { className: 'toolbar-footer' }, footer)
  );
}
