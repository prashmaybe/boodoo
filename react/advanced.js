// =====================================================================
// BOODOO React — Advanced Components
// ChatBubble, AIStream, FilterBar, FilterPill, KanbanBoard,
// TransferList, AudioPlayer, and BackToTop
// =====================================================================

import React from 'react';

export function ChatBubble({
  direction = 'incoming',
  author,
  time,
  className = '',
  children,
  ...props
}) {
  return React.createElement(
    'div',
    {
      className: ['chat-bubble', direction, className].filter(Boolean).join(' '),
      ...props,
    },
    (author || time) &&
      React.createElement(
        'div',
        { className: 'chat-bubble-header' },
        author && React.createElement('span', { className: 'chat-bubble-author' }, author),
        time && React.createElement('span', { className: 'chat-bubble-time' }, time)
      ),
    React.createElement('div', { className: 'chat-bubble-body' }, children)
  );
}

export function AIStream({ streaming = true, className = '', children, ...props }) {
  return React.createElement(
    'div',
    {
      className: ['ai-stream', className].filter(Boolean).join(' '),
      ...props,
    },
    children,
    streaming && React.createElement('span', { className: 'ai-cursor', 'aria-hidden': 'true' })
  );
}

export function FilterPill({
  label,
  active = false,
  onClick,
  onRemove,
  className = '',
  children,
  ...props
}) {
  return React.createElement(
    'span',
    {
      className: ['filter-pill', active ? 'active' : '', className].filter(Boolean).join(' '),
      onClick,
      ...props,
    },
    React.createElement('span', null, label ?? children),
    onRemove &&
      React.createElement(
        'button',
        {
          type: 'button',
          className: 'filter-pill-remove',
          'aria-label': `Remove ${label || 'filter'}`,
          onClick: (e) => {
            e.stopPropagation();
            onRemove();
          },
        },
        '×'
      )
  );
}

export function FilterBar({
  searchValue = '',
  onSearchChange,
  onReset,
  placeholder = 'Search resources...',
  id = 'boodoo-filter-search',
  className = '',
  children,
  ...props
}) {
  return React.createElement(
    'div',
    {
      className: ['filter-bar', className].filter(Boolean).join(' '),
      ...props,
    },
    onSearchChange &&
      React.createElement(
        'div',
        { className: 'filter-search' },
        React.createElement('input', {
          id,
          name: id,
          type: 'text',
          className: 'form-control form-control-sm',
          placeholder,
          value: searchValue,
          onChange: onSearchChange,
        })
      ),
    React.createElement('div', { className: 'filter-pills' }, children),
    onReset &&
      React.createElement(
        'div',
        { className: 'filter-actions' },
        React.createElement(
          'button',
          {
            type: 'button',
            className: 'btn btn-sm btn-outline-secondary filter-clear-btn',
            onClick: onReset,
          },
          'Reset filters'
        )
      )
  );
}

export function KanbanBoard({ className = '', children, ...props }) {
  return React.createElement(
    'div',
    { className: ['kanban-board', className].filter(Boolean).join(' '), ...props },
    children
  );
}

export function KanbanColumn({ title, count, className = '', children, ...props }) {
  return React.createElement(
    'div',
    { className: ['kanban-column', className].filter(Boolean).join(' '), ...props },
    React.createElement(
      'div',
      { className: 'kanban-column-header' },
      React.createElement('span', { className: 'kanban-column-title' }, title),
      count !== undefined &&
        React.createElement('span', { className: 'badge badge-secondary' }, count)
    ),
    React.createElement('div', { className: 'kanban-column-body' }, children)
  );
}

export function KanbanCard({ title, meta, className = '', children, ...props }) {
  return React.createElement(
    'div',
    { className: ['kanban-card', className].filter(Boolean).join(' '), ...props },
    title &&
      React.createElement(
        'div',
        { className: 'kanban-card-title' },
        React.createElement('p', null, title)
      ),
    children,
    meta && React.createElement('div', { className: 'kanban-card-meta' }, meta)
  );
}

export function BackToTop({
  label = 'Back to top',
  visible = true,
  onClick,
  className = '',
  ...props
}) {
  if (!visible) return null;
  const handleClick =
    onClick ||
    (() => {
      if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
    });

  return React.createElement(
    'button',
    {
      type: 'button',
      'aria-label': label,
      className: ['btn', 'btn-primary', 'back-to-top', 'show', className].filter(Boolean).join(' '),
      onClick: handleClick,
      ...props,
    },
    React.createElement('i', { className: 'hi-arrow-up', 'aria-hidden': 'true' })
  );
}
