/**
 * Boodoo React Native — Native Platform Chrome Components
 * Pure React Native primitives using StyleSheet.create() with zero DOM dependencies.
 */

import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';

export function NativeWindow({ style, children, ...props }) {
  return React.createElement(
    View,
    { style: [styles.window, style], ...props },
    children
  );
}

export function NativeTitlebar({
  platform = 'windows',
  title,
  onClose,
  onMinimize,
  onMaximize,
  style,
  children,
  ...props
}) {
  return React.createElement(
    View,
    { style: [styles.titlebar, style], ...props },
    platform === 'macos' &&
      React.createElement(
        View,
        { style: styles.trafficLights },
        React.createElement(Pressable, {
          accessibilityLabel: 'Close',
          onPress: onClose,
          style: [styles.dot, styles.dotClose],
        }),
        React.createElement(Pressable, {
          accessibilityLabel: 'Minimize',
          onPress: onMinimize,
          style: [styles.dot, styles.dotMinimize],
        }),
        React.createElement(Pressable, {
          accessibilityLabel: 'Zoom',
          onPress: onMaximize,
          style: [styles.dot, styles.dotMaximize],
        })
      ),
    title && React.createElement(Text, { style: styles.titlebarTitle }, title),
    children,
    platform !== 'macos' &&
      React.createElement(
        View,
        { style: styles.controls },
        React.createElement(
          Pressable,
          { accessibilityLabel: 'Minimize', onPress: onMinimize, style: styles.controlBtn },
          React.createElement(Text, { style: styles.controlText }, '—')
        ),
        React.createElement(
          Pressable,
          { accessibilityLabel: 'Maximize', onPress: onMaximize, style: styles.controlBtn },
          React.createElement(Text, { style: styles.controlText }, '▢')
        ),
        React.createElement(
          Pressable,
          { accessibilityLabel: 'Close', onPress: onClose, style: styles.controlBtn },
          React.createElement(Text, { style: styles.controlText }, '✕')
        )
      )
  );
}

export function NativeButton({
  variant = 'default',
  disabled = false,
  onPress,
  style,
  children,
  ...props
}) {
  const isPrimary = variant === 'primary';
  return React.createElement(
    Pressable,
    {
      disabled,
      onPress,
      style: [
        styles.button,
        isPrimary && styles.buttonPrimary,
        disabled && styles.buttonDisabled,
        style,
      ],
      ...props,
    },
    typeof children === 'string'
      ? React.createElement(
          Text,
          { style: [styles.buttonText, isPrimary && styles.buttonPrimaryText] },
          children
        )
      : children
  );
}

export function NativeCard({ style, children, ...props }) {
  return React.createElement(
    View,
    { style: [styles.card, style], ...props },
    children
  );
}

export function NativeSidebar({ title, style, children, ...props }) {
  return React.createElement(
    View,
    { style: [styles.sidebar, style], ...props },
    title && React.createElement(Text, { style: styles.sidebarTitle }, title),
    children
  );
}

export function NativeAppBar({ title, leading, actions, style, ...props }) {
  return React.createElement(
    View,
    { style: [styles.appBar, style], ...props },
    React.createElement(
      View,
      { style: styles.appBarLeading },
      leading,
      title && React.createElement(Text, { style: styles.appBarTitle }, title)
    ),
    actions && React.createElement(View, { style: styles.appBarActions }, actions)
  );
}

export function NativeToolbar({ title, actions, footer, style, children, ...props }) {
  return React.createElement(
    View,
    { style: [styles.window, style], ...props },
    React.createElement(
      View,
      { style: styles.titlebar },
      title && React.createElement(Text, { style: styles.titlebarTitle }, title),
      actions && React.createElement(View, { style: styles.appBarActions }, actions)
    ),
    React.createElement(View, { style: styles.toolbarBody }, children),
    footer && React.createElement(View, { style: styles.toolbarFooter }, footer)
  );
}

const styles = StyleSheet.create({
  window: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#d0d7de',
    backgroundColor: '#ffffff',
    overflow: 'hidden',
  },
  titlebar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#f6f8fa',
    borderBottomWidth: 1,
    borderBottomColor: '#d0d7de',
  },
  titlebarTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2328',
  },
  trafficLights: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  dotClose: {
    backgroundColor: '#ff5f57',
  },
  dotMinimize: {
    backgroundColor: '#febc2e',
  },
  dotMaximize: {
    backgroundColor: '#28c840',
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  controlBtn: {
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  controlText: {
    fontSize: 12,
    color: '#1f2328',
  },
  button: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#d0d7de',
    backgroundColor: '#f6f8fa',
    alignSelf: 'flex-start',
  },
  buttonPrimary: {
    backgroundColor: '#5b2ef2',
    borderColor: '#5b2ef2',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1f2328',
  },
  buttonPrimaryText: {
    color: '#ffffff',
  },
  card: {
    padding: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    backgroundColor: '#ffffff',
  },
  sidebar: {
    width: 200,
    padding: 12,
    backgroundColor: '#f6f8fa',
    borderRightWidth: 1,
    borderRightColor: '#d0d7de',
  },
  sidebarTitle: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    color: '#6b7280',
    marginBottom: 8,
  },
  appBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#f3f4f6',
  },
  appBarLeading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  appBarTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  appBarActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  toolbarBody: {
    padding: 16,
  },
  toolbarFooter: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#f6f8fa',
    borderTopWidth: 1,
    borderTopColor: '#d0d7de',
  },
});
