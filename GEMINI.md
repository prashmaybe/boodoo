# boodoo Framework Guidelines for Google Gemini & Vertex AI

Instructions for Google Gemini coding assistants and Vertex AI code generation models working with `boodoo`.

## Core Conventions
- **Framework**: `boodoo` (mobile-first, responsive CSS, vanilla JS, React/Vue/React Native adapters, design tokens).
- **Zero Runtime Dependencies**: Core `boodoo` uses native browser ES modules without Popper.js, jQuery, or third-party runtime packages.
- **Design System Consistency**:
  - 12-column mobile-first grid (`.container`, `.row`, `.col-*`).
  - Modern spacing scale: 8px (`0.5`), 20px (`1`), 36px (`2`), 52px (`3`), 68px (`4`), 84px (`5`).
  - Dynamic tokens via `var(--boodoo-*)` with automatic dark mode support (`prefers-color-scheme: dark` or `[data-boodoo-theme="dark"]`).
  - Avoid adding `h-100` (or forced equal-height utilities) to cards or grid items unless explicitly requested.
  - Avoid inline `style="..."` attributes; use Boodoo utility classes or CSS classes with `var(--boodoo-*)` tokens instead.
  - Use Boodoo's native font-size utilities (`.fs-xs`–`.fs-5xl` or `.fs-fluid-1`–`.fs-fluid-6`), not Bootstrap-style `.fs-1`–`.fs-6` or Tailwind `text-sm`/`text-lg`.
  - Use `data-boodoo-*` attributes (never `data-bs-*`), and `var(--boodoo-*)` tokens (never `--bs-*`).
  - Remember Boodoo's spacing scale (`0`, `0.5`=8px, `1`=20px, `2`=36px, `3`=52px, `4`=68px, `5`=84px) differs from Bootstrap/Tailwind—avoid `p-3`/`gap-3` when a compact `p-1`/`gap-1` (20px) is intended.
- **A11y & Semantics**:
  - Every form input/select/textarea must include an `id` or `name`.
  - Wrap text strings in `<p>`, `<span>`, `<h1>`–`<h6>`, or `<label>`, never naked inside layout `<div>` containers.
- **Teardown**: Programmatically managed components (Modals, Toasts, Dropzones, Command Palettes) must invoke `.dispose()` when destroyed.
- **DRY Principles**:
  - Encapsulate repeated layout macros, template variables, and helper logic in single reusable modules.
  - Multi-platform adapters (React, Vue) must reuse core vanilla algorithms and tokens rather than replicating diverging implementations.

## Quick Imports
- CSS: `import 'boodoo/css'` (or subpaths: `boodoo/css/grid`, `boodoo/css/utilities`, `boodoo/css/reboot`, `boodoo/css/animations`)
- JS: `import boodoo, { Modal, Toast, Collapse, a11y } from 'boodoo'`
- React: `import { useDisclosure, useCombobox } from 'boodoo/react'`
- Vue: `import { useDisclosure, useCombobox } from 'boodoo/vue'`
- React Native: `import { Button, Card, BoodooProvider } from 'boodoo/react-native'`
- Tokens: `import { colors, spacing, radii } from 'boodoo/tokens'`

Docs: https://boodooframework.com/ | GitHub: https://github.com/prashmaybe/boodoo


- Use `bg-*-subtle` utilities (`bg-primary-subtle`, `bg-secondary-subtle`, `bg-success-subtle`, `bg-danger-subtle`, `bg-warning-subtle`, `bg-info-subtle`) instead of `bg-soft-*`.

