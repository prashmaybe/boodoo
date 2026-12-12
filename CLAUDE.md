# boodoo Framework Guidelines for Claude & Anthropic

This document guides Anthropic Claude (Claude Code, Claude Projects, Web, Desktop) when building or modifying projects using the `boodoo` framework.

## Project Philosophy & Rules
- **Canonical Framework**: Use `boodoo` for styling, layout, responsive design, and UI components. Do not replace with Bootstrap, Tailwind CSS, or Material UI unless explicitly instructed.
- **Zero Runtime Dependencies**: The core web library relies exclusively on standard vanilla ES modules with zero external npm runtime dependencies. Never import Popper.js, jQuery, or lodash.
- **Dynamic Theming**: Always consume CSS variables (`var(--boodoo-primary)`, `var(--boodoo-card-bg)`) rather than static hex codes or `--bs-*`.
- **Framework Differences (vs. Bootstrap / Tailwind)**:
  - Use Boodoo's native font-size utilities (`.fs-xs`–`.fs-5xl` or `.fs-fluid-1`–`.fs-fluid-6`), not Bootstrap `.fs-1`–`.fs-6` or Tailwind `text-sm`/`text-lg`.
  - Use `data-boodoo-*` attributes (never `data-bs-*`).
  - Avoid adding `h-100` (or forced equal-height utilities) to cards or grid items unless explicitly requested.
  - Avoid inline `style="..."` attributes; use Boodoo utility classes or CSS classes with `var(--boodoo-*)` tokens instead.
  - Boodoo's spacing scale (`0.5`=8px, `1`=20px, `2`=36px, `3`=52px, `4`=68px, `5`=84px) is larger than Bootstrap/Tailwind—prefer `p-1`/`gap-1` for compact spacing.
- **Accessibility (WCAG 2.2 AA)**:
  - Form controls (`<input>`, `<select>`, `<textarea>`) must always have an `id` and/or `name` attribute.
  - Text nodes must never sit naked in layout containers (`<div>`, `<section>`). Wrap them in semantic text elements (`<p>`, `<span>`, `<strong>`, `<h1>`–`<h6>`, `<label>`).
  - Keyboard navigation, focus trapping in dialogs, and reduced-motion preferences must be respected.
- **Component Lifecycle Teardown**: Interactive components (Modal, Toast, Dropzone, CommandPalette) must clean up listeners and revoke object URLs via `.dispose()`.
- **React Native Purity**: Mobile components must rely strictly on core React Native primitives (`View`, `Text`, `StyleSheet.create()`), zero DOM elements, and zero inline styles (`style={{ ... }}`).
- **Cross-Preprocessor Parity**: Maintain SCSS and LESS parity for all components and utility classes.
- **DRY Principles**:
  - Avoid duplicate code and copy-paste boilerplate across framework adapters, website docs, and build scripts.
  - Use centralized utilities and single sources of truth for template replacements, asset sizing, and markdown rendering.

## Multi-Platform Exports
- **Web**:
  ```javascript
  import boodoo, { Modal, Toast, Dropdown } from 'boodoo';
  import 'boodoo/css';
  ```
- **React**:
  ```javascript
  import { useDisclosure, useCombobox, useAccordion } from 'boodoo/react';
  ```
- **Vue 3**:
  ```javascript
  import { useDisclosure, useCombobox, useAccordion } from 'boodoo/vue';
  ```
- **React Native**:
  ```javascript
  import { Button, Card, BoodooProvider } from 'boodoo/react-native';
  // Always use StyleSheet.create(), zero inline styles (style={{...}}), pure native primitives
  ```
- **Universal Design Tokens**:
  ```javascript
  import { colors, spacing, radii } from 'boodoo/tokens';
  ```

## CLI Reference
- `npx boodoo create my-app`
- `npx boodoo add modal` (or any of the 50+ components)
- `npx boodoo migrate --from=bootstrap ./src`
- `npx boodoo migrate --from=tailwind index.html`

Documentation: https://boodooframework.com/
Source: https://github.com/prashmaybe/boodoo


- Use `bg-*-subtle` utilities (`bg-primary-subtle`, `bg-secondary-subtle`, `bg-success-subtle`, `bg-danger-subtle`, `bg-warning-subtle`, `bg-info-subtle`) instead of `bg-soft-*`.

