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

export function ApiKeyField({
  id: customId,
  label,
  value,
  onCopy,
  className = '',
  ...props
}) {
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
