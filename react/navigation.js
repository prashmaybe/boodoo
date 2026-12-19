// =====================================================================
// BOODOO React — Navigation Components
// Nav, Navbar, Breadcrumb, Pagination, StickyHeader
// =====================================================================

import React from 'react';

export function Nav({
  items = [],
  activeKey,
  onSelect,
  pills = false,
  vertical = false,
  className = '',
  ...props
}) {
  const navClass = ['nav', pills ? 'nav-pills' : '', vertical ? 'flex-column' : '', className]
    .filter(Boolean)
    .join(' ');

  return React.createElement(
    'ul',
    { className: navClass, ...props },
    items.map((item) => {
      const active = item.key === activeKey;
      return React.createElement(
        'li',
        { className: 'nav-item', key: item.key },
        React.createElement(
          'button',
          {
            type: 'button',
            disabled: item.disabled,
            className: ['nav-link', active ? 'active' : '', item.disabled ? 'disabled' : '']
              .filter(Boolean)
              .join(' '),
            onClick: () => onSelect?.(item.key),
          },
          item.label
        )
      );
    })
  );
}

export function Navbar({ brand, className = '', children, ...props }) {
  return React.createElement(
    'nav',
    {
      className: ['navbar', 'navbar-expand-lg', className].filter(Boolean).join(' '),
      ...props,
    },
    React.createElement(
      'div',
      { className: 'container-fluid' },
      brand && React.createElement('a', { className: 'navbar-brand', href: '#' }, brand),
      children
    )
  );
}

export function Breadcrumb({ items = [], className = '', ...props }) {
  return React.createElement(
    'nav',
    { 'aria-label': 'breadcrumb', className: className || undefined, ...props },
    React.createElement(
      'ol',
      { className: 'breadcrumb' },
      items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return React.createElement(
          'li',
          {
            key: item.key || idx,
            className: ['breadcrumb-item', isLast ? 'active' : ''].filter(Boolean).join(' '),
            'aria-current': isLast ? 'page' : undefined,
          },
          isLast || !item.href
            ? React.createElement('span', null, item.label)
            : React.createElement('a', { href: item.href }, item.label)
        );
      })
    )
  );
}

export function Pagination({
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  className = '',
  ...props
}) {
  return React.createElement(
    'nav',
    { 'aria-label': 'Pagination', className: className || undefined, ...props },
    React.createElement(
      'ul',
      { className: 'pagination' },
      React.createElement(
        'li',
        { className: ['page-item', currentPage <= 1 ? 'disabled' : ''].filter(Boolean).join(' ') },
        React.createElement(
          'button',
          {
            type: 'button',
            className: 'page-link',
            disabled: currentPage <= 1,
            onClick: () => onPageChange?.(currentPage - 1),
          },
          '«'
        )
      ),
      Array.from({ length: totalPages }, (_, i) => {
        const page = i + 1;
        const isActive = page === currentPage;
        return React.createElement(
          'li',
          {
            key: page,
            className: ['page-item', isActive ? 'active' : ''].filter(Boolean).join(' '),
          },
          React.createElement(
            'button',
            {
              type: 'button',
              className: 'page-link',
              onClick: () => onPageChange?.(page),
            },
            page
          )
        );
      }),
      React.createElement(
        'li',
        {
          className: ['page-item', currentPage >= totalPages ? 'disabled' : '']
            .filter(Boolean)
            .join(' '),
        },
        React.createElement(
          'button',
          {
            type: 'button',
            className: 'page-link',
            disabled: currentPage >= totalPages,
            onClick: () => onPageChange?.(currentPage + 1),
          },
          '»'
        )
      )
    )
  );
}

export function StickyHeader({
  title,
  description,
  actions,
  isStuck = false,
  className = '',
  children,
  ...props
}) {
  return React.createElement(
    'header',
    {
      className: ['boodoo-sticky-header', isStuck ? 'boodoo-is-stuck' : '', className]
        .filter(Boolean)
        .join(' '),
      ...props,
    },
    React.createElement(
      'div',
      { className: 'boodoo-header-content' },
      React.createElement(
        'div',
        null,
        React.createElement('h1', { className: 'boodoo-header-title' }, title),
        description &&
          React.createElement('p', { className: 'boodoo-header-description' }, description)
      ),
      actions && React.createElement('div', { className: 'boodoo-header-actions' }, actions)
    ),
    children
  );
}

export function Sidebar({
  brand,
  brandHref = '/',
  onBrandClick,
  badge,
  items = [],
  footerItems = [],
  collapsed = false,
  className = '',
  children,
  ...props
}) {
  const renderLink = (item, extraClass = '') =>
    React.createElement(
      'a',
      {
        key: item.key || item.href || item.label,
        href: item.href || '#',
        onClick: item.onClick,
        className: [
          'sidebar-link rounded px-1 py-0.5 d-flex align-items-center gap-1 text-decoration-none',
          item.active ? 'active fw-semibold' : '',
          extraClass,
        ]
          .filter(Boolean)
          .join(' '),
        title: typeof item.label === 'string' ? item.label : undefined,
      },
      item.icon
        ? React.createElement('i', {
            className: `${item.icon} sidebar-icon`,
            'aria-hidden': 'true',
          })
        : null,
      React.createElement('span', { className: 'sidebar-text sidebar__label' }, item.label)
    );

  return React.createElement(
    'aside',
    {
      className: [
        'sidebar border-end px-0.5 py-1 d-none d-lg-flex flex-column',
        collapsed ? 'sidebar--collapsed' : '',
        className,
      ]
        .filter(Boolean)
        .join(' '),
      ...props,
    },
    brand
      ? React.createElement(
          'div',
          { className: 'd-flex align-items-center justify-content-between mb-2 px-0.5' },
          React.createElement(
            'a',
            {
              href: brandHref,
              onClick: onBrandClick,
              className:
                'sidebar-brand sidebar__brand-text fw-bold fs-xl text-decoration-none text-white',
            },
            brand
          ),
          badge
            ? React.createElement(
                'span',
                { className: 'badge bg-primary rounded-pill sidebar__badge' },
                badge
              )
            : null
        )
      : null,
    React.createElement(
      'nav',
      {
        className: 'sidebar-nav d-flex flex-column gap-1 flex-grow-1',
        'aria-label': 'App navigation',
      },
      items.map((item) => renderLink(item)),
      children,
      footerItems.map((item, idx) => renderLink(item, idx === 0 ? 'mt-auto' : ''))
    )
  );
}

// =====================================================================
// Additional Navigation & Layout Components (1:1 HTML/JS Parity)
// =====================================================================

export function Tabs({ items = [], activeKey, onSelect, pills = false, className = '', ...props }) {
  const [internalKey, setInternalKey] = React.useState(items[0]?.key);
  const currentKey = activeKey !== undefined ? activeKey : internalKey;
  const select = (key) => {
    if (activeKey === undefined) setInternalKey(key);
    onSelect?.(key);
  };
  const activeItem = items.find((i) => i.key === currentKey);

  return React.createElement(
    'div',
    { className: ['tabs', className].filter(Boolean).join(' '), ...props },
    React.createElement(
      'ul',
      { className: ['nav', pills ? 'nav-pills' : 'nav-tabs'].join(' '), role: 'tablist' },
      items.map((item) => {
        const isActive = item.key === currentKey;
        return React.createElement(
          'li',
          { key: item.key, className: 'nav-item', role: 'presentation' },
          React.createElement(
            'button',
            {
              type: 'button',
              role: 'tab',
              'aria-selected': isActive,
              disabled: item.disabled,
              className: ['nav-link', isActive ? 'active' : '', item.disabled ? 'disabled' : '']
                .filter(Boolean)
                .join(' '),
              onClick: () => select(item.key),
            },
            item.label
          )
        );
      })
    ),
    activeItem &&
      activeItem.content !== undefined &&
      React.createElement(
        'div',
        { className: 'tab-content pt-1' },
        React.createElement(
          'div',
          { className: 'tab-pane fade show active', role: 'tabpanel' },
          activeItem.content
        )
      )
  );
}

export function Scrollspy({ items = [], activeId, className = '', children, ...props }) {
  return React.createElement(
    'nav',
    {
      className: ['scrollspy', 'nav', 'flex-column', className].filter(Boolean).join(' '),
      'aria-label': 'On this page',
      ...props,
    },
    items.map((item) =>
      React.createElement(
        'a',
        {
          key: item.id,
          href: `#${item.id}`,
          className: ['nav-link', item.id === activeId ? 'active' : ''].filter(Boolean).join(' '),
        },
        item.label
      )
    ),
    children
  );
}

export function Dock({ items = [], className = '', ...props }) {
  return React.createElement(
    'nav',
    {
      className: ['fab-dock', 'dock', className].filter(Boolean).join(' '),
      'aria-label': 'Dock navigation',
      ...props,
    },
    items.map((item, idx) =>
      React.createElement(
        'button',
        {
          key: item.id ?? item.key ?? idx,
          type: 'button',
          className: ['dock-item', item.active ? 'active' : ''].filter(Boolean).join(' '),
          'aria-label': item.label,
          title: item.label,
          onClick: item.onClick,
        },
        item.icon && React.createElement('i', { className: item.icon, 'aria-hidden': 'true' }),
        item.label && React.createElement('span', { className: 'dock-label fs-xs' }, item.label)
      )
    )
  );
}

export function Carousel({
  items = [],
  activeIndex: controlledIndex,
  onIndexChange,
  showControls = true,
  showIndicators = true,
  className = '',
  ...props
}) {
  const [internalIndex, setInternalIndex] = React.useState(0);
  const index = controlledIndex !== undefined ? controlledIndex : internalIndex;
  const setIndex = (next) => {
    const safe = items.length ? (next + items.length) % items.length : 0;
    if (controlledIndex === undefined) setInternalIndex(safe);
    onIndexChange?.(safe);
  };

  return React.createElement(
    'div',
    {
      className: ['carousel', 'slide', className].filter(Boolean).join(' '),
      role: 'region',
      'aria-roledescription': 'carousel',
      ...props,
    },
    showIndicators &&
      items.length > 1 &&
      React.createElement(
        'div',
        { className: 'carousel-indicators' },
        items.map((_, i) =>
          React.createElement('button', {
            key: i,
            type: 'button',
            'aria-label': `Slide ${i + 1}`,
            'aria-current': i === index ? 'true' : undefined,
            className: i === index ? 'active' : '',
            onClick: () => setIndex(i),
          })
        )
      ),
    React.createElement(
      'div',
      { className: 'carousel-inner' },
      items.map((item, i) =>
        React.createElement(
          'div',
          {
            key: item.id ?? item.key ?? i,
            className: ['carousel-item', i === index ? 'active' : ''].filter(Boolean).join(' '),
          },
          item.content || item
        )
      )
    ),
    showControls &&
      items.length > 1 &&
      React.createElement(
        React.Fragment,
        null,
        React.createElement(
          'button',
          {
            type: 'button',
            className: 'carousel-control-prev',
            'aria-label': 'Previous slide',
            onClick: () => setIndex(index - 1),
          },
          React.createElement('i', { className: 'hi-chevron-left', 'aria-hidden': 'true' })
        ),
        React.createElement(
          'button',
          {
            type: 'button',
            className: 'carousel-control-next',
            'aria-label': 'Next slide',
            onClick: () => setIndex(index + 1),
          },
          React.createElement('i', { className: 'hi-chevron-right', 'aria-hidden': 'true' })
        )
      )
  );
}
