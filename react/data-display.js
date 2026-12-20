// =====================================================================
// BOODOO React — Data Display Components
// Badge, Chip, Avatar, EmptyState, Timeline, StepIndicator
// =====================================================================

import React from 'react';

export function Badge({
  variant = 'primary',
  soft = false,
  outline = false,
  pill = false,
  className = '',
  children,
  ...props
}) {
  let variantClass = `badge-${variant}`;
  if (soft) variantClass = `badge-soft-${variant}`;
  else if (outline) variantClass = `badge-outline-${variant}`;

  const fullClassName = ['badge', variantClass, pill ? 'rounded-pill' : '', className]
    .filter(Boolean)
    .join(' ');

  return React.createElement('span', { className: fullClassName, ...props }, children);
}

export function Chip({
  variant = 'light',
  onClose,
  disabled = false,
  className = '',
  closeLabel = 'Remove chip',
  children,
  ...props
}) {
  return React.createElement(
    'span',
    {
      className: ['chip', `chip-${variant}`, disabled ? 'disabled' : '', className]
        .filter(Boolean)
        .join(' '),
      ...props,
    },
    React.createElement('span', { className: 'chip-label' }, children),
    onClose &&
      !disabled &&
      React.createElement(
        'button',
        {
          type: 'button',
          className: 'chip-close',
          'aria-label': closeLabel,
          onClick: onClose,
        },
        '×'
      )
  );
}

export function Avatar({ src, alt = '', initials, size = 'md', status, className = '', ...props }) {
  return React.createElement(
    'div',
    {
      className: ['avatar', `avatar-${size}`, className].filter(Boolean).join(' '),
      ...props,
    },
    src
      ? React.createElement('img', { src, alt, className: 'avatar-img' })
      : React.createElement('span', { className: 'avatar-initials' }, initials),
    status &&
      React.createElement('span', {
        className: ['avatar-indicator', `bg-${status}`].join(' '),
        'aria-hidden': 'true',
      })
  );
}

export function EmptyState({ title, description, icon, action, className = '', ...props }) {
  return React.createElement(
    'div',
    {
      className: ['empty-state', 'text-center', 'p-4', className].filter(Boolean).join(' '),
      ...props,
    },
    icon && React.createElement('div', { className: 'empty-state-icon mb-3 text-muted' }, icon),
    title && React.createElement('h4', { className: 'empty-state-title mb-2' }, title),
    description &&
      React.createElement(
        'p',
        { className: 'empty-state-description text-muted mb-3' },
        description
      ),
    action && React.createElement('div', { className: 'empty-state-action' }, action)
  );
}

export function Timeline({ className = '', children, ...props }) {
  return React.createElement(
    'ul',
    {
      className: ['timeline', className].filter(Boolean).join(' '),
      ...props,
    },
    children
  );
}

export function TimelineItem({ title, time, badge, className = '', children, ...props }) {
  return React.createElement(
    'li',
    {
      className: ['timeline-item', className].filter(Boolean).join(' '),
      ...props,
    },
    badge && React.createElement('div', { className: 'timeline-badge' }, badge),
    React.createElement(
      'div',
      { className: 'timeline-content' },
      (title || time) &&
        React.createElement(
          'div',
          { className: 'timeline-header d-flex justify-content-between mb-1' },
          title && React.createElement('h5', { className: 'timeline-title mb-0' }, title),
          time && React.createElement('small', { className: 'timeline-time text-muted' }, time)
        ),
      children
    )
  );
}

export function StepIndicator({
  steps = [],
  currentStep = 0,
  onStepClick,
  className = '',
  ...props
}) {
  return React.createElement(
    'div',
    {
      className: ['stepper', className].filter(Boolean).join(' '),
      ...props,
    },
    steps.map((step, idx) => {
      const isCompleted = idx < currentStep;
      const isCurrent = idx === currentStep;
      return React.createElement(
        'div',
        {
          key: step.key || idx,
          className: ['step-item', isCompleted ? 'completed' : '', isCurrent ? 'active' : '']
            .filter(Boolean)
            .join(' '),
          onClick: () => onStepClick?.(idx),
        },
        React.createElement('div', { className: 'step-circle' }, isCompleted ? '✓' : idx + 1),
        React.createElement('div', { className: 'step-label' }, step.title || step.label)
      );
    })
  );
}

export const Stepper = StepIndicator;

export function VirtualList({
  items = [],
  itemHeight = 48,
  height = '320px',
  className = '',
  children,
  ...props
}) {
  const [scrollTop, setScrollTop] = React.useState(0);

  const totalHeight = items.length * itemHeight;
  const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - 2);
  const endIndex = Math.min(items.length, startIndex + 15);
  const visibleItems = items.slice(startIndex, endIndex);
  const offsetY = startIndex * itemHeight;

  return React.createElement(
    'div',
    {
      className: ['boodoo-virtual-list position-relative overflow-auto', className]
        .filter(Boolean)
        .join(' '),
      style: { height },
      onScroll: (e) => setScrollTop(e.currentTarget.scrollTop),
      ...props,
    },
    React.createElement(
      'div',
      {
        className: 'virtual-list-spacer position-relative w-100',
        style: { height: `${totalHeight}px` },
      },
      React.createElement(
        'div',
        {
          className: 'virtual-list-content position-absolute top-0 start-0 end-0',
          style: { transform: `translateY(${offsetY}px)` },
        },
        visibleItems.map((item, idx) =>
          typeof children === 'function'
            ? children(item, startIndex + idx)
            : React.createElement(
                'div',
                { key: startIndex + idx, className: 'p-2 border-bottom' },
                React.createElement('span', null, String(item))
              )
        )
      )
    )
  );
}

export function Markdown({ content = '', className = '', ...props }) {
  // Safe dynamic client/SSR Markdown rendering with XSS sanitization
  function escapeText(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  const raw = String(content || '').replace(/\r\n/g, '\n');
  const safeLines = raw.split('\n').map((line) => {
    const trimmed = line.trim();
    if (/^### (.*$)/i.test(trimmed)) {
      const heading = trimmed.replace(/^###\s+/, '');
      return `<h3><span>${escapeText(heading)}</span></h3>`;
    }
    if (/^## (.*$)/i.test(trimmed)) {
      const heading = trimmed.replace(/^##\s+/, '');
      return `<h2><span>${escapeText(heading)}</span></h2>`;
    }
    if (/^# (.*$)/i.test(trimmed)) {
      const heading = trimmed.replace(/^#\s+/, '');
      return `<h1><span>${escapeText(heading)}</span></h1>`;
    }
    let escaped = escapeText(line);
    escaped = escaped.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    escaped = escaped.replace(/\*(.*?)\*/g, '<em>$1</em>');
    return `<p><span>${escaped}</span></p>`;
  });

  return React.createElement('div', {
    className: ['boodoo-markdown', className].filter(Boolean).join(' '),
    dangerouslySetInnerHTML: {
      __html: safeLines.join('\n'),
    },
    ...props,
  });
}

export function MarkdownEditor({
  id = 'boodoo-markdown-editor',
  name,
  value = '',
  onChange,
  placeholder = 'Write Markdown here...',
  rows = 6,
  className = '',
  ...props
}) {
  const [tab, setTab] = React.useState('write');

  return React.createElement(
    'div',
    {
      className: ['boodoo-markdown-editor', 'border', 'rounded', className]
        .filter(Boolean)
        .join(' '),
      ...props,
    },
    React.createElement(
      'div',
      { className: 'd-flex gap-0.5 p-0.5 border-bottom bg-body-secondary' },
      React.createElement(
        'button',
        {
          type: 'button',
          className: ['btn', 'btn-sm', tab === 'write' ? 'btn-primary' : 'btn-ghost']
            .filter(Boolean)
            .join(' '),
          onClick: () => setTab('write'),
        },
        'Write'
      ),
      React.createElement(
        'button',
        {
          type: 'button',
          className: ['btn', 'btn-sm', tab === 'preview' ? 'btn-primary' : 'btn-ghost']
            .filter(Boolean)
            .join(' '),
          onClick: () => setTab('preview'),
        },
        'Preview'
      )
    ),
    tab === 'write'
      ? React.createElement('textarea', {
          id,
          name: name || id,
          rows,
          className: 'form-control border-0 rounded-0 font-monospace',
          placeholder,
          value,
          onChange,
        })
      : React.createElement(
          'div',
          { className: 'p-1' },
          React.createElement(Markdown, { content: value })
        )
  );
}

export function Icon({ name = '', size = 20, className = '', label = '', ...props }) {
  return React.createElement(
    'span',
    {
      className: ['boodoo-icon-wrapper', className].filter(Boolean).join(' '),
      'aria-hidden': !label ? 'true' : undefined,
      'aria-label': label || undefined,
      role: label ? 'img' : undefined,
      style: {
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: `${size}px`,
        height: `${size}px`,
      },
      ...props,
    },
    React.createElement('i', { className: `hi hi-${name}` })
  );
}

export function KpiCard({ label, value, trend, trendTone = 'success', className = '', ...props }) {
  return React.createElement(
    'div',
    { className: `card p-3 ${className}`.trim(), ...props },
    React.createElement('span', { className: 'text-muted small' }, label),
    React.createElement(
      'div',
      { className: 'd-flex align-items-baseline justify-content-between mt-1' },
      React.createElement('strong', { className: '' }, value),
      trend != null && React.createElement('span', { className: `badge bg-${trendTone}` }, trend)
    )
  );
}

// =====================================================================
// Additional Data Display & Utility Components (1:1 HTML/JS Parity)
// =====================================================================

export function DataTable({
  columns = [],
  data = [],
  searchable = false,
  id = 'boodoo-datatable-search',
  emptyText = 'No matching records found.',
  className = '',
  ...props
}) {
  const [query, setQuery] = React.useState('');
  const [sortKey, setSortKey] = React.useState(null);
  const [sortDir, setSortDir] = React.useState('asc');

  const q = query.trim().toLowerCase();
  let rows = q
    ? data.filter((row) =>
        columns.some((c) =>
          String(row[c.key] ?? '')
            .toLowerCase()
            .includes(q)
        )
      )
    : [...data];

  if (sortKey) {
    rows.sort((a, b) => {
      const av = a[sortKey] ?? '';
      const bv = b[sortKey] ?? '';
      const cmp = String(av).localeCompare(String(bv), undefined, { numeric: true });
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  return React.createElement(
    'div',
    { className: ['data-table', className].filter(Boolean).join(' '), ...props },
    searchable &&
      React.createElement('input', {
        id,
        name: id,
        type: 'search',
        className: 'form-control mb-1',
        placeholder: 'Search table...',
        value: query,
        onChange: (e) => setQuery(e.target.value),
      }),
    React.createElement(
      'div',
      { className: 'table-responsive' },
      React.createElement(
        'table',
        { className: 'table table-hover' },
        React.createElement(
          'thead',
          null,
          React.createElement(
            'tr',
            null,
            columns.map((col) =>
              React.createElement(
                'th',
                {
                  key: col.key,
                  scope: 'col',
                  className: col.sortable ? 'cursor-pointer' : undefined,
                  onClick: col.sortable ? () => toggleSort(col.key) : undefined,
                },
                React.createElement('span', null, col.label),
                col.sortable &&
                  sortKey === col.key &&
                  React.createElement('i', {
                    className:
                      sortDir === 'asc' ? 'hi-chevron-up ms-0.5' : 'hi-chevron-down ms-0.5',
                    'aria-hidden': 'true',
                  })
              )
            )
          )
        ),
        React.createElement(
          'tbody',
          null,
          rows.length === 0
            ? React.createElement(
                'tr',
                null,
                React.createElement(
                  'td',
                  { colSpan: Math.max(1, columns.length), className: 'text-center text-muted' },
                  emptyText
                )
              )
            : rows.map((row, idx) =>
                React.createElement(
                  'tr',
                  { key: row.id ?? row.key ?? idx },
                  columns.map((col) =>
                    React.createElement(
                      'td',
                      { key: col.key },
                      col.render ? col.render(row[col.key], row) : row[col.key]
                    )
                  )
                )
              )
        )
      )
    )
  );
}

export function Chart({ type = 'bar', data = [], label = 'Chart', className = '', ...props }) {
  const max = Math.max(1, ...data.map((d) => Number(d.value) || 0));
  return React.createElement(
    'div',
    {
      className: ['boodoo-chart', `boodoo-chart-${type}`, className].filter(Boolean).join(' '),
      role: 'img',
      'aria-label': label,
      ...props,
    },
    React.createElement(
      'div',
      { className: 'd-flex align-items-end gap-0.5' },
      data.map((d, idx) =>
        React.createElement(
          'div',
          { key: d.label ?? idx, className: 'd-flex flex-column align-items-center flex-grow-1' },
          React.createElement('span', { className: 'fs-xs text-muted' }, d.value),
          React.createElement('div', {
            className: 'boodoo-chart-bar bg-primary w-100 rounded-top',
            style: { height: `${Math.max(4, Math.round(((Number(d.value) || 0) / max) * 120))}px` },
          }),
          React.createElement('span', { className: 'fs-xs text-muted mt-0.5' }, d.label)
        )
      )
    )
  );
}

export function TreeView({ nodes = [], onSelect, className = '', ...props }) {
  const renderNode = (node, idx) => {
    const hasChildren = Array.isArray(node.children) && node.children.length > 0;
    return React.createElement(
      'li',
      { key: node.id ?? node.key ?? idx, className: 'tree-item', role: 'treeitem' },
      React.createElement(
        'button',
        {
          type: 'button',
          className: 'tree-node btn btn-link text-decoration-none p-0',
          onClick: () => onSelect?.(node),
        },
        node.icon &&
          React.createElement('i', { className: `${node.icon} me-0.5`, 'aria-hidden': 'true' }),
        React.createElement('span', null, node.label)
      ),
      hasChildren &&
        React.createElement(
          'ul',
          { className: 'tree-children', role: 'group' },
          node.children.map(renderNode)
        )
    );
  };

  return React.createElement(
    'ul',
    { className: ['tree-view', className].filter(Boolean).join(' '), role: 'tree', ...props },
    nodes.map(renderNode)
  );
}

export function ImageCompare({
  beforeSrc,
  afterSrc,
  beforeAlt = 'Before',
  afterAlt = 'After',
  value: controlledValue,
  onChange,
  id = 'boodoo-image-compare',
  className = '',
  ...props
}) {
  const [internalValue, setInternalValue] = React.useState(50);
  const pos = controlledValue !== undefined ? controlledValue : internalValue;
  const setPos = (v) => {
    if (controlledValue === undefined) setInternalValue(v);
    onChange?.(v);
  };

  return React.createElement(
    'div',
    {
      className: ['image-compare', 'position-relative', className].filter(Boolean).join(' '),
      ...props,
    },
    afterSrc &&
      React.createElement('img', {
        src: afterSrc,
        alt: afterAlt,
        className: 'image-compare-after w-100',
      }),
    beforeSrc &&
      React.createElement(
        'div',
        { className: 'image-compare-before', style: { width: `${pos}%` } },
        React.createElement('img', { src: beforeSrc, alt: beforeAlt })
      ),
    React.createElement('input', {
      id,
      name: id,
      type: 'range',
      min: 0,
      max: 100,
      value: pos,
      'aria-label': 'Compare images slider',
      className: 'image-compare-slider form-range',
      onChange: (e) => setPos(Number(e.target.value)),
    })
  );
}

export function Sortable({ items = [], renderItem, className = '', ...props }) {
  return React.createElement(
    'ul',
    { className: ['sortable-list', 'list-group', className].filter(Boolean).join(' '), ...props },
    items.map((item, idx) =>
      React.createElement(
        'li',
        {
          key: item.id ?? item.key ?? idx,
          className: 'list-group-item sortable-item d-flex align-items-center gap-0.5',
          draggable: true,
        },
        React.createElement('i', {
          className: 'hi-grip-vertical text-muted',
          'aria-hidden': 'true',
        }),
        renderItem
          ? renderItem(item, idx)
          : React.createElement('span', null, item.label ?? String(item))
      )
    )
  );
}

export function ClipboardButton({
  text = '',
  label = 'Copy',
  copiedLabel = 'Copied!',
  className = '',
  onCopied,
  ...props
}) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      }
      setCopied(true);
      onCopied?.(text);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
  };

  return React.createElement(
    'button',
    {
      type: 'button',
      className: ['btn', 'btn-outline-secondary', 'btn-sm', 'clipboard-btn', className]
        .filter(Boolean)
        .join(' '),
      onClick: handleCopy,
      ...props,
    },
    React.createElement('i', {
      className: copied ? 'hi-check me-0.5' : 'hi-copy me-0.5',
      'aria-hidden': 'true',
    }),
    React.createElement('span', null, copied ? copiedLabel : label)
  );
}

export const Clipboard = ClipboardButton;

export function Kbd({ className = '', children, ...props }) {
  return React.createElement(
    'kbd',
    { className: ['kbd', className].filter(Boolean).join(' '), ...props },
    children
  );
}
