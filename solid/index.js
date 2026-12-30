// =====================================================================
// BOODOO — SolidJS Primitives & Headless Signals
// Zero-dependency reactive signals and state controllers for Solid apps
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

export function createDisclosure(options = {}) {
  let isOpenState = Boolean(options.defaultOpen);
  const listeners = new Set();

  function notify() {
    listeners.forEach((fn) => fn(isOpenState));
  }

  function open() {
    if (!isOpenState) {
      isOpenState = true;
      notify();
      if (typeof options.onOpen === 'function') options.onOpen();
    }
  }

  function close() {
    if (isOpenState) {
      isOpenState = false;
      notify();
      if (typeof options.onClose === 'function') options.onClose();
    }
  }

  function toggle() {
    if (isOpenState) close();
    else open();
  }

  return {
    isOpen() {
      return isOpenState;
    },
    open,
    close,
    toggle,
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    getTriggerProps(props = {}) {
      return {
        ...props,
        'aria-expanded': isOpenState,
        onClick: (e) => {
          toggle();
          if (typeof props.onClick === 'function') props.onClick(e);
        },
      };
    },
    getDialogProps(props = {}) {
      return {
        ...props,
        role: 'dialog',
        'aria-modal': 'true',
        hidden: !isOpenState,
      };
    },
  };
}

export function createCombobox(options = {}) {
  const items = Array.isArray(options.items) ? options.items : [];
  let queryState = options.defaultValue ? String(options.defaultValue) : '';
  let isOpenState = false;
  let activeIndexState = -1;
  let selectedValueState = options.value ?? options.defaultValue ?? null;
  const listeners = new Set();

  function getFiltered() {
    const q = foldAccents(queryState).toLowerCase().trim();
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

  function snapshot() {
    return {
      query: queryState,
      isOpen: isOpenState,
      activeIndex: activeIndexState,
      selectedValue: selectedValueState,
      filteredItems: getFiltered(),
    };
  }

  function notify() {
    const state = snapshot();
    listeners.forEach((fn) => fn(state));
  }

  function setQuery(val) {
    queryState = String(val ?? '');
    isOpenState = true;
    activeIndexState = 0;
    notify();
  }

  function setIsOpen(val) {
    isOpenState = Boolean(val);
    notify();
  }

  function selectItem(item) {
    if (!item) return;
    selectedValueState = item.value;
    queryState = item.label ?? '';
    isOpenState = false;
    activeIndexState = -1;
    notify();
    if (typeof options.onChange === 'function') options.onChange(item.value);
  }

  return {
    query: () => queryState,
    setQuery,
    isOpen: () => isOpenState,
    setIsOpen,
    activeIndex: () => activeIndexState,
    selectedValue: () => selectedValueState,
    filteredItems: getFiltered,
    selectItem,
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    getInputProps(props = {}) {
      return {
        ...props,
        role: 'combobox',
        'aria-expanded': isOpenState,
        'aria-autocomplete': 'list',
        value: queryState,
        onInput: (e) => {
          setQuery(e?.target?.value ?? '');
          if (typeof props.onInput === 'function') props.onInput(e);
        },
        onKeyDown: (e) => {
          const list = getFiltered();
          if (e?.key === 'ArrowDown') {
            e.preventDefault?.();
            isOpenState = true;
            activeIndexState = list.length ? (activeIndexState + 1) % list.length : -1;
            notify();
          } else if (e?.key === 'ArrowUp') {
            e.preventDefault?.();
            isOpenState = true;
            activeIndexState = list.length
              ? (activeIndexState - 1 + list.length) % list.length
              : -1;
            notify();
          } else if (e?.key === 'Enter' && isOpenState && activeIndexState >= 0) {
            e.preventDefault?.();
            if (list[activeIndexState]) selectItem(list[activeIndexState]);
          } else if (e?.key === 'Escape') {
            isOpenState = false;
            notify();
          }
          if (typeof props.onKeyDown === 'function') props.onKeyDown(e);
        },
      };
    },
    getListboxProps(props = {}) {
      return {
        ...props,
        role: 'listbox',
        hidden: !isOpenState,
      };
    },
    getOptionProps(item, index, props = {}) {
      return {
        ...props,
        role: 'option',
        'aria-selected': selectedValueState === item?.value,
        'data-active': activeIndexState === index ? 'true' : 'false',
        onClick: (e) => {
          selectItem(item);
          if (typeof props.onClick === 'function') props.onClick(e);
        },
      };
    },
  };
}

export function createAccordion(options = {}) {
  const allowMultiple = Boolean(options.allowMultiple);
  let expanded = new Set(Array.isArray(options.defaultExpanded) ? options.defaultExpanded : []);
  const listeners = new Set();

  function notify() {
    const keys = Array.from(expanded);
    listeners.forEach((fn) => fn(keys));
  }

  function isExpanded(key) {
    return expanded.has(key);
  }

  function toggle(key) {
    if (expanded.has(key)) {
      expanded.delete(key);
    } else {
      if (!allowMultiple) expanded = new Set();
      expanded.add(key);
    }
    notify();
  }

  return {
    expandedKeys: () => Array.from(expanded),
    isExpanded,
    toggle,
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    getButtonProps(key, props = {}) {
      return {
        ...props,
        'aria-expanded': isExpanded(key),
        onClick: (e) => {
          toggle(key);
          if (typeof props.onClick === 'function') props.onClick(e);
        },
      };
    },
    getPanelProps(key, props = {}) {
      return {
        ...props,
        role: 'region',
        hidden: !isExpanded(key),
      };
    },
  };
}

export function createDirection(initial = 'ltr') {
  let directionState = initial;
  const listeners = new Set();

  function notify() {
    listeners.forEach((fn) => fn(directionState));
  }

  function setDirection(val) {
    directionState = val;
    if (typeof document !== 'undefined' && document.documentElement) {
      if (val === 'auto') document.documentElement.removeAttribute('dir');
      else document.documentElement.setAttribute('dir', val);
    }
    notify();
  }

  function toggleDirection() {
    setDirection(directionState === 'rtl' ? 'ltr' : 'rtl');
  }

  return {
    direction: () => directionState,
    isRtl: () => directionState === 'rtl',
    setDirection,
    toggleDirection,
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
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
