// =====================================================================
// BOODOO React — Forms & Input Controls
// Pure React form components adhering strictly to form field element ID rules
// =====================================================================

import React, { useId, useState } from 'react';
import { useCombobox } from './hooks.js';

export function Input({ id: customId, name, type = 'text', size, className = '', ...props }) {
  const generatedId = useId();
  const id = customId || name || generatedId;
  const sizeClass = size ? `form-control-${size}` : '';

  return React.createElement('input', {
    id,
    name: name || id,
    type,
    className: ['form-control', sizeClass, className].filter(Boolean).join(' '),
    ...props,
  });
}

export const TextInput = Input;
export const TextField = Input;

export function Textarea({ id: customId, name, rows = 3, className = '', ...props }) {
  const generatedId = useId();
  const id = customId || name || generatedId;

  return React.createElement('textarea', {
    id,
    name: name || id,
    rows,
    className: ['form-control', className].filter(Boolean).join(' '),
    ...props,
  });
}

export const TextArea = Textarea;

export function Select({
  id: customId,
  name,
  options = [],
  size,
  className = '',
  children,
  ...props
}) {
  const generatedId = useId();
  const id = customId || name || generatedId;
  const sizeClass = size ? `form-select-${size}` : '';

  return React.createElement(
    'select',
    {
      id,
      name: name || id,
      className: ['form-select', sizeClass, className].filter(Boolean).join(' '),
      ...props,
    },
    options.length > 0
      ? options.map((opt) =>
          React.createElement(
            'option',
            { key: opt.value, value: opt.value, disabled: opt.disabled },
            opt.label
          )
        )
      : children
  );
}

export function Checkbox({
  id: customId,
  name,
  label,
  checked,
  defaultChecked,
  onChange,
  disabled = false,
  className = '',
  ...props
}) {
  const generatedId = useId();
  const id = customId || name || generatedId;

  return React.createElement(
    'div',
    { className: ['form-check', className].filter(Boolean).join(' ') },
    React.createElement('input', {
      id,
      name: name || id,
      type: 'checkbox',
      checked,
      defaultChecked,
      disabled,
      onChange,
      className: 'form-check-input',
      ...props,
    }),
    label && React.createElement('label', { className: 'form-check-label', htmlFor: id }, label)
  );
}

export const CheckBox = Checkbox;

export function Radio({
  id: customId,
  name,
  value,
  label,
  checked,
  defaultChecked,
  onChange,
  disabled = false,
  className = '',
  ...props
}) {
  const generatedId = useId();
  const id = customId || `${name}-${value}` || generatedId;

  return React.createElement(
    'div',
    { className: ['form-check', className].filter(Boolean).join(' ') },
    React.createElement('input', {
      id,
      name,
      value,
      type: 'radio',
      checked,
      defaultChecked,
      disabled,
      onChange,
      className: 'form-check-input',
      ...props,
    }),
    label && React.createElement('label', { className: 'form-check-label', htmlFor: id }, label)
  );
}

export const RadioButton = Radio;

export function Switch({
  id: customId,
  name,
  label,
  checked,
  defaultChecked,
  onChange,
  disabled = false,
  className = '',
  ...props
}) {
  const generatedId = useId();
  const id = customId || name || generatedId;

  return React.createElement(
    'div',
    { className: ['form-check', 'form-switch', className].filter(Boolean).join(' ') },
    React.createElement('input', {
      id,
      name: name || id,
      type: 'checkbox',
      role: 'switch',
      checked,
      defaultChecked,
      disabled,
      onChange,
      className: 'form-check-input',
      ...props,
    }),
    label && React.createElement('label', { className: 'form-check-label', htmlFor: id }, label)
  );
}

export const Toggle = Switch;

export function Slider({
  id: customId,
  name,
  min = 0,
  max = 100,
  step = 1,
  value,
  defaultValue,
  onChange,
  className = '',
  ...props
}) {
  const generatedId = useId();
  const id = customId || name || generatedId;

  return React.createElement('input', {
    id,
    name: name || id,
    type: 'range',
    min,
    max,
    step,
    value,
    defaultValue,
    onChange,
    className: ['form-range', className].filter(Boolean).join(' '),
    ...props,
  });
}

export function Rating({
  max = 5,
  value = 0,
  onChange,
  disabled = false,
  className = '',
  ...props
}) {
  return React.createElement(
    'div',
    {
      role: 'radiogroup',
      'aria-label': 'Rating',
      className: ['rating', className].filter(Boolean).join(' '),
      ...props,
    },
    Array.from({ length: max }, (_, i) => {
      const starVal = i + 1;
      const isFilled = starVal <= value;
      return React.createElement(
        'button',
        {
          key: starVal,
          type: 'button',
          role: 'radio',
          'aria-checked': isFilled,
          'aria-label': `${starVal} of ${max} stars`,
          disabled,
          className: ['rating-star', isFilled ? 'active' : ''].filter(Boolean).join(' '),
          onClick: () => onChange?.(starVal),
        },
        '★'
      );
    })
  );
}

export const StarRating = Rating;

export function Field({
  label,
  id: customId,
  required = false,
  description,
  error,
  learnMore,
  children,
  className = '',
}) {
  const generatedId = useId();
  const id = customId || generatedId;
  const [showLearnMore, setShowLearnMore] = useState(false);

  const descId = description ? `${id}-desc` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [descId, errorId].filter(Boolean).join(' ') || undefined;

  let enhancedChildren = children;
  if (React.isValidElement(children)) {
    const childProps = children.props || {};
    enhancedChildren = React.cloneElement(children, {
      id: childProps.id || id,
      'aria-describedby':
        [childProps['aria-describedby'], describedBy].filter(Boolean).join(' ') || undefined,
      'aria-invalid':
        childProps['aria-invalid'] !== undefined ? childProps['aria-invalid'] : Boolean(error),
      'aria-required':
        childProps['aria-required'] !== undefined
          ? childProps['aria-required']
          : required || undefined,
    });
  }

  return React.createElement(
    'div',
    { className: ['boodoo-field', className].filter(Boolean).join(' ') },
    label &&
      React.createElement(
        'div',
        { className: 'boodoo-field-label-row' },
        React.createElement(
          'label',
          { className: 'boodoo-field-label', htmlFor: id },
          label,
          required && React.createElement('span', { className: 'boodoo-field-required' }, '*')
        ),
        learnMore &&
          React.createElement(
            'button',
            {
              type: 'button',
              className: 'boodoo-field-learn-more-btn',
              'aria-expanded': showLearnMore,
              onClick: () => setShowLearnMore((prev) => !prev),
            },
            showLearnMore ? 'Hide info' : 'Learn more'
          )
      ),
    showLearnMore &&
      learnMore &&
      React.createElement('div', { className: 'boodoo-field-learn-more-content' }, learnMore),
    enhancedChildren,
    description &&
      !error &&
      React.createElement('p', { id: descId, className: 'boodoo-field-description' }, description),
    error && React.createElement('p', { id: errorId, className: 'boodoo-field-error' }, error)
  );
}

export function Combobox({
  items = [],
  value,
  defaultValue = '',
  onChange,
  placeholder = 'Select option...',
  getOptionMeta,
  disabled = false,
  className = '',
  id: customId,
  name,
  clearLabel = 'Clear input',
  emptyLabel = 'No matches found',
  ...props
}) {
  const generatedId = useId();
  const inputId = customId || name || generatedId;

  const { query, setQuery, isOpen, filteredItems, getInputProps, getListboxProps, getOptionProps } =
    useCombobox({
      items,
      value,
      defaultValue,
      onChange,
      getOptionMeta,
    });

  return React.createElement(
    'div',
    {
      className: ['combobox', className].filter(Boolean).join(' '),
      ...props,
    },
    React.createElement(
      'div',
      { className: 'combobox-input-wrapper' },
      React.createElement('input', {
        ...getInputProps({
          id: inputId,
          name: name || inputId,
          disabled,
          placeholder,
          className: 'form-control combobox-input',
        }),
      }),
      query &&
        !disabled &&
        React.createElement(
          'button',
          {
            type: 'button',
            className: 'combobox-clear',
            'aria-label': clearLabel,
            onClick: () => {
              setQuery('');
              if (value !== undefined) onChange?.('');
            },
          },
          '×'
        )
    ),
    isOpen &&
      React.createElement(
        'ul',
        {
          ...getListboxProps({
            className: 'combobox-menu show',
          }),
        },
        filteredItems.length === 0
          ? React.createElement('li', { className: 'combobox-empty d-block' }, emptyLabel)
          : filteredItems.map((item, idx) => {
              const meta = getOptionMeta ? getOptionMeta(item) : item.meta;
              return React.createElement(
                'li',
                {
                  key: item.id || item.value || idx,
                  ...getOptionProps(item, idx, {
                    className: 'combobox-item',
                  }),
                },
                React.createElement(
                  'div',
                  null,
                  React.createElement('span', { className: 'combobox-item-label' }, item.label),
                  meta && React.createElement('span', { className: 'combobox-item-meta' }, meta)
                )
              );
            })
      )
  );
}

export function TimePickerInput({
  id,
  name,
  value = '',
  onChange,
  step = 30,
  use24h = false,
  className = '',
  ...props
}) {
  const slots = [];
  const stepMins = Math.max(1, Number(step) || 30);
  for (let total = 0; total < 24 * 60; total += stepMins) {
    const h = Math.floor(total / 60);
    const m = total % 60;
    const val = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    const label = use24h
      ? val
      : `${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
    slots.push({ val, label });
  }
  return React.createElement(
    'select',
    {
      id: id || name || 'boodoo-time-picker',
      name: name || id || 'time',
      className: `form-select ${className}`.trim(),
      value,
      onChange: (e) => onChange && onChange(e.target.value, e),
      ...props,
    },
    React.createElement('option', { value: '' }, 'Select time'),
    slots.map((s) => React.createElement('option', { key: s.val, value: s.val }, s.label))
  );
}

export function ColorSwatchPicker({
  colors = ['#7c3aed', '#6366f1', '#3b82f6', '#10b981', '#f59e0b', '#ef4444'],
  value = '#7c3aed',
  onChange,
  className = '',
  ...props
}) {
  return React.createElement(
    'div',
    { className: `d-flex flex-wrap gap-1 ${className}`.trim(), role: 'group', ...props },
    colors.map((color) =>
      React.createElement('button', {
        key: color,
        type: 'button',
        className: `btn btn-sm ${color === value ? 'active' : ''}`.trim(),
        style: { backgroundColor: color, width: '1.75rem', height: '1.75rem' },
        'aria-label': `Select color ${color}`,
        'aria-pressed': color === value,
        onClick: () => onChange && onChange(color),
      })
    )
  );
}

export function RatingInput({
  value = 0,
  max = 5,
  onChange,
  readOnly = false,
  className = '',
  ...props
}) {
  return React.createElement(
    'div',
    { className: `d-inline-flex gap-1 ${className}`.trim(), role: 'radiogroup', ...props },
    Array.from({ length: max }, (_, i) => {
      const star = i + 1;
      const filled = star <= value;
      return React.createElement(
        'button',
        {
          key: star,
          type: 'button',
          className: `btn btn-sm ${filled ? 'text-warning' : 'text-muted'}`.trim(),
          disabled: readOnly,
          'aria-label': `Rate ${star} of ${max}`,
          'aria-checked': filled,
          onClick: () => !readOnly && onChange && onChange(star),
        },
        filled ? '★' : '☆'
      );
    })
  );
}

export function ApiKeyField({ id: customId, label, value, onCopy, className = '', ...props }) {
  const generatedId = useId();
  const id = customId || generatedId;
  const [visible, setVisible] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Fallback if clipboard API is unavailable
    }
    if (onCopy) onCopy(value);
  };

  return React.createElement(
    'div',
    { className: ['mb-3', className].filter(Boolean).join(' ') },
    label
      ? React.createElement(
          'label',
          { htmlFor: id, className: 'form-label small fw-semibold' },
          label
        )
      : null,
    React.createElement(
      'div',
      { className: 'input-group' },
      React.createElement('input', {
        id,
        type: visible ? 'text' : 'password',
        className: 'form-control api-key-field__input font-monospace small',
        value,
        readOnly: true,
        ...props,
      }),
      React.createElement(
        'button',
        {
          type: 'button',
          className: 'btn btn-outline-secondary',
          onClick: () => setVisible((v) => !v),
          'aria-label': visible ? 'Hide' : 'Show',
          title: visible ? 'Hide' : 'Show',
        },
        React.createElement('i', {
          className: visible ? 'hi-hide' : 'hi-eye',
          'aria-hidden': 'true',
        })
      ),
      React.createElement(
        'button',
        {
          type: 'button',
          className: 'btn btn-outline-secondary',
          onClick: handleCopy,
          'aria-label': 'Copy API key',
          title: 'Copy API key',
        },
        React.createElement('i', {
          className: 'hi-copy',
          'aria-hidden': 'true',
        })
      )
    )
  );
}

// =====================================================================
// Additional Input & Form Components (1:1 HTML/JS Parity)
// =====================================================================

export function ChipInput({
  id = 'boodoo-chip-input',
  name,
  value = [],
  onChange,
  placeholder = 'Add tag and press Enter...',
  disabled = false,
  className = '',
  ...props
}) {
  const [draft, setDraft] = useState('');

  const addChip = (raw) => {
    const label = raw.trim();
    if (!label || value.includes(label)) return;
    onChange?.([...value, label]);
    setDraft('');
  };

  const removeChip = (idx) => {
    onChange?.(value.filter((_, i) => i !== idx));
  };

  return React.createElement(
    'div',
    {
      className: [
        'chip-input',
        'form-control',
        'd-flex',
        'flex-wrap',
        'align-items-center',
        'gap-0.5',
        className,
      ]
        .filter(Boolean)
        .join(' '),
      ...props,
    },
    value.map((chip, idx) =>
      React.createElement(
        'span',
        {
          key: `${chip}-${idx}`,
          className: 'chip chip-light d-inline-flex align-items-center gap-0.5',
        },
        React.createElement('span', null, chip),
        !disabled &&
          React.createElement(
            'button',
            {
              type: 'button',
              className: 'chip-close',
              'aria-label': `Remove ${chip}`,
              onClick: () => removeChip(idx),
            },
            '×'
          )
      )
    ),
    React.createElement('input', {
      id,
      name: name || id,
      type: 'text',
      className: 'chip-input-field border-0 flex-grow-1',
      value: draft,
      placeholder,
      disabled,
      onChange: (e) => setDraft(e.target.value),
      onKeyDown: (e) => {
        if (e.key === 'Enter' || e.key === ',') {
          e.preventDefault();
          addChip(draft);
        } else if (e.key === 'Backspace' && !draft && value.length > 0) {
          removeChip(value.length - 1);
        }
      },
    })
  );
}

export function MentionInput({
  id = 'boodoo-mention-input',
  name,
  value = '',
  onChange,
  mentions = [],
  trigger = '@',
  placeholder = 'Type @ to mention...',
  rows = 3,
  className = '',
  ...props
}) {
  const [showList, setShowList] = useState(false);
  const [filter, setFilter] = useState('');

  const filtered = mentions.filter((m) =>
    `${m.label || m.name || m}`.toLowerCase().includes(filter.toLowerCase())
  );

  const handleChange = (e) => {
    const val = e.target.value;
    onChange?.(e);
    const idx = val.lastIndexOf(trigger);
    if (idx !== -1 && (idx === 0 || /\s/.test(val[idx - 1]))) {
      const q = val.slice(idx + 1);
      if (!/\s/.test(q)) {
        setFilter(q);
        setShowList(true);
        return;
      }
    }
    setShowList(false);
  };

  const insertMention = (item) => {
    const label = item.label || item.name || String(item);
    const idx = value.lastIndexOf(trigger);
    const next =
      idx !== -1 ? `${value.slice(0, idx)}${trigger}${label} ` : `${value}${trigger}${label} `;
    onChange?.({ target: { value: next, name: name || id } });
    setShowList(false);
  };

  return React.createElement(
    'div',
    { className: ['mention-input', 'position-relative', className].filter(Boolean).join(' ') },
    React.createElement('textarea', {
      id,
      name: name || id,
      rows,
      className: 'form-control',
      value,
      placeholder,
      onChange: handleChange,
      ...props,
    }),
    showList &&
      filtered.length > 0 &&
      React.createElement(
        'ul',
        { className: 'mention-dropdown dropdown-menu show w-100', role: 'listbox' },
        filtered.map((item, idx) =>
          React.createElement(
            'li',
            { key: item.id ?? idx, role: 'none' },
            React.createElement(
              'button',
              {
                type: 'button',
                role: 'option',
                className: 'dropdown-item',
                onClick: () => insertMention(item),
              },
              React.createElement('span', null, item.label || item.name || String(item))
            )
          )
        )
      )
  );
}

export function Dropzone({
  id = 'boodoo-dropzone-input',
  name,
  accept,
  multiple = false,
  disabled = false,
  onFiles,
  label = 'Drop files here or click to browse',
  hint,
  className = '',
  ...props
}) {
  const [dragging, setDragging] = useState(false);

  return React.createElement(
    'label',
    {
      htmlFor: id,
      className: ['dropzone', dragging ? 'drag-over' : '', disabled ? 'disabled' : '', className]
        .filter(Boolean)
        .join(' '),
      onDragOver: (e) => {
        e.preventDefault();
        if (!disabled) setDragging(true);
      },
      onDragLeave: () => setDragging(false),
      onDrop: (e) => {
        e.preventDefault();
        setDragging(false);
        if (!disabled && e.dataTransfer?.files?.length) onFiles?.(Array.from(e.dataTransfer.files));
      },
      ...props,
    },
    React.createElement('input', {
      id,
      name: name || id,
      type: 'file',
      className: 'visually-hidden',
      accept,
      multiple,
      disabled,
      onChange: (e) => {
        if (e.target.files?.length) onFiles?.(Array.from(e.target.files));
      },
    }),
    React.createElement('i', {
      className: 'hi-upload fs-2xl text-muted mb-0.5',
      'aria-hidden': 'true',
    }),
    React.createElement('p', { className: 'mb-0 fw-medium' }, label),
    hint && React.createElement('small', { className: 'text-muted' }, hint)
  );
}

export function OtpInput({
  id = 'boodoo-otp',
  name,
  length = 6,
  value = '',
  onChange,
  disabled = false,
  className = '',
  ...props
}) {
  const chars = Array.from({ length }, (_, i) => value[i] || '');

  const handleDigit = (idx, raw) => {
    const digit = raw.replace(/\D/g, '').slice(-1);
    const next = [...chars];
    next[idx] = digit;
    onChange?.(next.join(''));
  };

  return React.createElement(
    'div',
    {
      className: ['otp-input', 'd-flex', 'gap-0.5', className].filter(Boolean).join(' '),
      role: 'group',
      'aria-label': 'One-time password',
      ...props,
    },
    chars.map((ch, idx) =>
      React.createElement('input', {
        key: idx,
        id: `${id}-${idx}`,
        name: `${name || id}-${idx}`,
        type: 'text',
        inputMode: 'numeric',
        maxLength: 1,
        disabled,
        value: ch,
        'aria-label': `Digit ${idx + 1}`,
        className: 'form-control text-center otp-digit',
        onChange: (e) => handleDigit(idx, e.target.value),
      })
    )
  );
}

export function PasswordMeter({ value = '', className = '', ...props }) {
  let score = 0;
  if (value.length >= 8) score++;
  if (/[A-Z]/.test(value)) score++;
  if (/[0-9]/.test(value)) score++;
  if (/[^A-Za-z0-9]/.test(value)) score++;

  const labels = ['Very weak', 'Weak', 'Fair', 'Good', 'Strong'];
  const variants = ['danger', 'danger', 'warning', 'info', 'success'];
  const pct = (score / 4) * 100;

  return React.createElement(
    'div',
    { className: ['password-meter', className].filter(Boolean).join(' '), ...props },
    React.createElement(
      'div',
      {
        className: 'progress',
        role: 'progressbar',
        'aria-valuenow': score,
        'aria-valuemin': 0,
        'aria-valuemax': 4,
      },
      React.createElement('div', {
        className: `progress-bar bg-${variants[score]}`,
        style: { width: `${pct}%` },
      })
    ),
    React.createElement(
      'small',
      { className: `text-${variants[score]} mt-0.5 d-block` },
      value ? labels[score] : 'Enter a password'
    )
  );
}

export function DatePicker({
  id = 'boodoo-date-picker',
  name,
  value,
  onChange,
  min,
  max,
  disabled = false,
  className = '',
  ...props
}) {
  return React.createElement('input', {
    id,
    name: name || id,
    type: 'date',
    className: ['form-control', 'date-picker', className].filter(Boolean).join(' '),
    value,
    min,
    max,
    disabled,
    onChange,
    ...props,
  });
}

export function ColorPicker({
  id = 'boodoo-color-picker',
  name,
  value = '#6366f1',
  onChange,
  disabled = false,
  className = '',
  ...props
}) {
  return React.createElement(
    'div',
    {
      className: ['color-picker', 'd-inline-flex', 'align-items-center', 'gap-0.5', className]
        .filter(Boolean)
        .join(' '),
    },
    React.createElement('input', {
      id,
      name: name || id,
      type: 'color',
      className: 'form-control form-control-color',
      value,
      disabled,
      onChange,
      ...props,
    }),
    React.createElement('span', { className: 'fs-sm text-muted font-monospace' }, value)
  );
}

export function FormValidator({
  onSubmit,
  noValidate = true,
  className = '',
  validated = false,
  children,
  ...props
}) {
  return React.createElement(
    'form',
    {
      noValidate,
      className: ['form-validator', validated ? 'was-validated' : '', className]
        .filter(Boolean)
        .join(' '),
      onSubmit,
      ...props,
    },
    children
  );
}

export function InputGroup({ size, className = '', children, ...props }) {
  return React.createElement(
    'div',
    {
      className: ['input-group', size ? `input-group-${size}` : '', className]
        .filter(Boolean)
        .join(' '),
      ...props,
    },
    children
  );
}

export function FloatingLabel({
  controlId,
  label,
  className = '',
  children,
  ...props
}) {
  return React.createElement(
    'div',
    {
      className: ['form-floating', className].filter(Boolean).join(' '),
      ...props,
    },
    children,
    label
      ? React.createElement('label', { htmlFor: controlId }, label)
      : null
  );
}

export const Range = Slider;
export const TimePicker = TimePickerInput;
