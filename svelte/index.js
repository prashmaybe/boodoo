// =====================================================================
// BOODOO — Svelte 5 / Svelte 4 Headless Stores & Action Primitives
// Zero-dependency actions and reactive stores for Svelte applications
// =====================================================================

export function foldAccents(str) {
  if (!str) return '';
  return String(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[øØ]/g, 'o')
    .replace(/[æÆ]/g, 'ae')
    .toLowerCase();
}

export function highlightMatches(text, query) {
  const source = String(text ?? '');
  const q = String(query ?? '').trim();
  if (!q) return [{ text: source, match: false }];

  const foldedSource = foldAccents(source).toLowerCase();
  const foldedQuery = foldAccents(q).toLowerCase();
  const segments = [];
  let cursor = 0;

  while (cursor < source.length) {
    const idx = foldedSource.indexOf(foldedQuery, cursor);
    if (idx === -1) {
      segments.push({ text: source.slice(cursor), match: false });
      break;
    }
    if (idx > cursor) {
      segments.push({ text: source.slice(cursor, idx), match: false });
    }
    segments.push({ text: source.slice(idx, idx + foldedQuery.length), match: true });
    cursor = idx + foldedQuery.length;
  }

  return segments;
}

function createWritable(initialValue) {
  let value = initialValue;
  const subscribers = new Set();

  function set(next) {
    value = next;
    subscribers.forEach((fn) => fn(value));
  }

  function update(updater) {
    set(updater(value));
  }

  function subscribe(fn) {
    subscribers.add(fn);
    fn(value);
    return () => subscribers.delete(fn);
  }

  return { subscribe, set, update, get: () => value };
}

// --- Svelte Actions ---

export function disclosure(node, options = {}) {
  let isOpen = Boolean(options.defaultOpen ?? options.open);

  function updateAria() {
    node.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  }

  function toggle() {
    isOpen = !isOpen;
    updateAria();
    node.dispatchEvent(new CustomEvent('boodoo:toggle', { detail: { isOpen } }));
  }

  node.addEventListener('click', toggle);
  updateAria();

  return {
    update(newOptions = {}) {
      if (newOptions.open !== undefined) {
        isOpen = Boolean(newOptions.open);
        updateAria();
      }
    },
    destroy() {
      node.removeEventListener('click', toggle);
    },
  };
}

export function tooltip(node, options = {}) {
  const apply = (opts) => {
    const text = typeof opts === 'string' ? opts : opts?.content || '';
    if (text) {
      node.setAttribute('title', text);
      node.setAttribute('data-boodoo-tooltip', 'true');
    } else {
      node.removeAttribute('title');
      node.removeAttribute('data-boodoo-tooltip');
    }
  };

  apply(options);

  return {
    update(newContent) {
      apply(newContent);
    },
    destroy() {
      node.removeAttribute('title');
      node.removeAttribute('data-boodoo-tooltip');
    },
  };
}

export function clickOutside(node, handler) {
  let currentHandler = handler;

  function onPointerDown(event) {
    if (node && !node.contains(event.target) && !event.defaultPrevented) {
      if (typeof currentHandler === 'function') currentHandler(event);
    }
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('pointerdown', onPointerDown, true);
  }

  return {
    update(newHandler) {
      currentHandler = newHandler;
    },
    destroy() {
      if (typeof document !== 'undefined') {
        document.removeEventListener('pointerdown', onPointerDown, true);
      }
    },
  };
}

export function focusTrap(node, active = true) {
  let isActive = Boolean(active);

  function onKeyDown(event) {
    if (!isActive || event.key !== 'Tab') return;
    const focusable = node.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  node.addEventListener('keydown', onKeyDown);

  return {
    update(nextActive) {
      isActive = Boolean(nextActive);
    },
    destroy() {
      node.removeEventListener('keydown', onKeyDown);
    },
  };
}

// --- Svelte Headless Stores ---

export function createDisclosureStore(options = {}) {
  const store = createWritable(Boolean(options.defaultOpen));

  function open() {
    if (!store.get()) {
      store.set(true);
      if (typeof options.onOpen === 'function') options.onOpen();
    }
  }

  function close() {
    if (store.get()) {
      store.set(false);
      if (typeof options.onClose === 'function') options.onClose();
    }
  }

  function toggle() {
    if (store.get()) close();
    else open();
  }

  return {
    subscribe: store.subscribe,
    open,
    close,
    toggle,
  };
}

export function createComboboxStore(options = {}) {
  const items = Array.isArray(options.items) ? options.items : [];

  function filterItems(query) {
    const q = foldAccents(query).toLowerCase().trim();
    if (!q) return items;
    return items.filter((item) => {
      const label = foldAccents(item?.label ?? '').toLowerCase();
      const meta =
        typeof options.getOptionMeta === 'function'
          ? foldAccents(options.getOptionMeta(item) ?? '').toLowerCase()
          : '';
      return label.includes(q) || meta.includes(q);
    });
  }

  const initialQuery = options.defaultValue ? String(options.defaultValue) : '';
  const store = createWritable({
    query: initialQuery,
    isOpen: false,
    activeIndex: -1,
    selectedValue: options.value ?? options.defaultValue ?? null,
    filteredItems: filterItems(initialQuery),
  });

  function setQuery(query) {
    const q = String(query ?? '');
    store.update((s) => ({
      ...s,
      query: q,
      isOpen: true,
      activeIndex: 0,
      filteredItems: filterItems(q),
    }));
  }

  function setIsOpen(isOpen) {
    store.update((s) => ({ ...s, isOpen: Boolean(isOpen) }));
  }

  function selectItem(item) {
    if (!item) return;
    store.update((s) => ({
      ...s,
      selectedValue: item.value,
      query: item.label ?? '',
      isOpen: false,
      activeIndex: -1,
      filteredItems: filterItems(item.label ?? ''),
    }));
    if (typeof options.onChange === 'function') options.onChange(item.value);
  }

  return {
    subscribe: store.subscribe,
    setQuery,
    setIsOpen,
    selectItem,
  };
}

export function createAccordionStore(options = {}) {
  const allowMultiple = Boolean(options.allowMultiple);
  const initial = Array.isArray(options.defaultExpanded) ? [...options.defaultExpanded] : [];
  const store = createWritable(initial);

  function toggle(key) {
    store.update((keys) => {
      const exists = keys.includes(key);
      if (exists) return keys.filter((k) => k !== key);
      return allowMultiple ? [...keys, key] : [key];
    });
  }

  function isExpanded(key) {
    return store.get().includes(key);
  }

  return {
    subscribe: store.subscribe,
    toggle,
    isExpanded,
  };
}

export function createDirectionStore(initial = 'ltr') {
  const store = createWritable(initial);

  function setDirection(val) {
    store.set(val);
    if (typeof document !== 'undefined' && document.documentElement) {
      if (val === 'auto') document.documentElement.removeAttribute('dir');
      else document.documentElement.setAttribute('dir', val);
    }
  }

  function toggleDirection() {
    setDirection(store.get() === 'rtl' ? 'ltr' : 'rtl');
  }

  return {
    subscribe: store.subscribe,
    setDirection,
    toggleDirection,
  };
}

export function createTimeSlots(step = 30, use24h = false) {
  const slots = [];
  const stepMins = Math.max(1, Number(step) || 30);
  for (let total = 0; total < 24 * 60; total += stepMins) {
    const h = Math.floor(total / 60);
    const m = total % 60;
    const value = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    const label = use24h
      ? value
      : `${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
    slots.push({ value, label });
  }
  return slots;
}

export function getKpiCardProps(trendTone = 'success') {
  return {
    cardClass: 'card p-3',
    badgeClass: `badge bg-${trendTone}`,
  };
}

export const createDisclosure = createDisclosureStore;
