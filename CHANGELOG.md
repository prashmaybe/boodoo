# Changelog

All notable changes to the **boodoo** framework will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.5.0] - 2027-01-02

### Fixed
- **Registry UI & Vulnerability Fixes (`registry/`, `registry-api/`)**:
  - Resolved security vulnerabilities and polished the Registry UI (#101).
  - Inlined CSS in the `srcdoc` live preview, added the Google Analytics tag, and included registry pages in the sitemap (#99).

### Changed
- **Dependency Updates**:
  - Bumped dev dependencies `ws` (#100) and `minimatch` (#98).
- **Version Bump**:
  - Bumped framework version to `1.5.0` across packages, docs, templates, and AI specs.

---

## [1.4.9] - 2026-12-30

### Fixed
- **Registry API OAuth Security (`registry-api/src/routes/auth.ts`)**:
  - Made `GOOGLE_CLIENT_ID` audience verification mandatory for Google ID tokens and enforced `email_verified` on both `idToken` and `accessToken` (`userinfo`) verification paths before account lookup/linking.
  - Replaced raw `res.status(500).json({ error: (err as Error).message })` responses with server-side logging and generic `{ error: 'Internal server error' }` responses.
- **Accessibility & Contrast (`site/`)**:
  - Achieved 0 color-contrast violations across light and dark visual snapshots on home and studio pages.
  - Restored literal alphas in CSS and used non-inverting tokens for dark mode contrast overrides.
  - Added `tabindex` to scrollable `<pre>` blocks and improved dark mode contrast for badges, table code elements, muted text, and outline buttons.
- **TypeScript Declarations (`js/boodoo.d.ts`)**:
  - Removed duplicate `ApiKeyField`, `NotificationCenter`, and `UsageMeter` exports and switched to `declare class`.
- **Docs Sizing Examples (`site/src/utilities/sizing.html`)**:
  - Added `demo-container-h10` to the height utility example wrapper so `h-25`, `h-50`, `h-75`, and `h-100` render relative to an explicit parent height.

### Changed
- **Dynamic Theme Tokens (`scss/`, `less/`, `react-native/`)**:
  - Converted static color literals to configurable CSS custom properties across core theme and native styles.
- **Site, Templates & Bundle Sync (`site/`, `templates/`, `scss/`, `less/`, `README.md`)**:
  - Extracted embedded site CSS and centralized site color tokens.
  - Updated breadcrumb styles (`_breadcrumb.scss` / `_breadcrumb.less`), docs pages (`layout.html`, `index.html`, `button-group`, `toasts`, `floating-bar`, `avatar`, `placeholder`, `tooltips`, `images`, `elevation`, `ratio`, `overflow`, `templates`, `saas-components`), and Prettier formatting across templates and CLI.
  - Updated `README.md` bundle sizes, `site/archives/archives.json`, `CHANGELOG.md`, and `site/src/about/changelog.html` for `1.4.9`.

---

## [1.4.8] - 2026-12-28

### Added
- **Registry Live Preview & Modular Frontend (`registry/public/js/`)**:
  - Added toggleable live preview (`preview.js`) and modularized registry frontend JavaScript into `api.js`, `cards.js`, `carousels.js`, `catalog.js`, `detail.js`, `dom.js`, and `preview.js` (#94).
- **Pre-commit Hook (`.githooks/pre-commit`)**:
  - Added a pre-commit hook running ESLint and Prettier checks, and renamed `prepare` to `hooks:install` so `npm pack` output stays clean (#94).

### Fixed
- **`.random-delay` Sass Parse Error (`scss/_utilities.scss`, `less/_utilities.less`, `tests/css-tokens.test.mjs`)**:
  - Replaced `unquote("random(0s, 1s)")` / `~"random(0s, 1s)"` with `var(--boodoo-random-delay, 0s)` across SCSS and LESS and updated the CSS tokens parity test assertion.

### Changed
- Bumped `mongodb` dependency (#93).
- Added missing `v1.4.7` entry to `site/src/about/changelog.html` and synced package and metadata versions to `1.4.8`.

---

## [1.4.7] - 2026-12-23

### Fixed
- **Registry API Security & Reliability (`registry-api/`)**:
  - Added server-side token verification for Google (`tokeninfo` / `userinfo`) and GitHub (`/user` + `/user/emails`) in `POST /oauth/:provider`.
  - Refused hardcoded `JWT_SECRET` dev fallback when `NODE_ENV === 'production'`.
  - Added `try/catch` error handling across `registry`, `creators`, and `auth` routes, plus JSON `404` and global error handlers in `server.ts`.
  - Enforced 8-character minimum password length on `POST /register` and resolved OAuth handle collisions.
  - Removed unused `requestedVersion` variable in `GET /:slug/install`.
- **Registry Layer Validation (`registry-api/`, `registry/public/app.js`)**:
  - Enforced the 7 canonical Boodoo registry layers (`atom`, `molecule`, `organism`, `page-template`, `multi-page-template`, `email-template`, `other`) and replaced `'general'`/`'community'` fallbacks with `'other'`.
- **Registry Component Detail Repo Link (`registry/public/app.js`)**:
  - Mapped `repoUrl` to `repository` in `normalizeRegistryItem()` so GitHub repository links render on catalog cards and `component.html`.

### Changed
- Bumped package and metadata versions to `1.4.7`.

---

## [1.4.6] - 2026-12-23

### Fixed
- **Registry API Proxy & Health (`registry-api/src/server.ts`)**:
  - Enabled `app.set('trust proxy', 1)` so `express-rate-limit` accurately identifies clients behind a reverse proxy without throwing `ERR_ERL_UNEXPECTED_X_FORWARDED_FOR`.
  - Added `dbState: mongoose.connection.readyState` to `GET /health` so the registry frontend displays accurate database status (`Online` / `DB Offline`).
- **Registry Endpoint Alignment (`registry/public/app.js`, `bin/registry-cli.mjs`, `registry/README.md`, `registry/public/faq.html`, `registry/public/how-to.html`)**:
  - Updated all frontend, CLI, and documentation calls from deprecated `/api/components` to the mounted `/api/registry` routes.
  - Added `normalizeRegistryItem()` in `registry/public/app.js` to map `registry-api` response fields (`slug`, `category`, `platforms`, `latestVersion`, `creatorId`) consistently across list, carousel, and detail views.

### Changed
- **Dynamic Version & Component Count (`build/site-build.mjs`, `build/sync-docs.mjs`)**:
  - Added `getComponentCount()` in `build/site-build.mjs` reading from `docs/ai/component-index.json` and exposed `{{componentCount}}` in `injectTemplateTokens()`.
  - Added `build/sync-docs.mjs` to automatically sync `version` from `package.json` and `componentCount` into `README.md`, `site/llms.txt`, and `site/llms-full.txt`.
  - Updated stale `50+` component counts to `92` across `README.md`, `site/src/about/production-readiness.html`, and `site/llms-full.txt`, and replaced hardcoded `1.4.5` CDN URLs in `site/src/getting-started/rtl.html` with `{{version}}`.
  - Bumped package and metadata versions to `1.4.6` across `package.json`, `docs/ai/component-index.json`, `mcp/server.mjs`, `registry/public/app.js`, `registry/components.json`, `registry/template/registry.json`, `site/archives/archives.json`, `site/data/cdn-urls.json`, `site/data/versions.json`, and `site/sw.js`.

---

## [1.4.5] - 2026-12-22

### Added
- **Component Registry Variant Support (`bin/registry-cli.mjs`, `registry-api/`)**:
  - Added optional `variants` field (`Record<string, { description?: string; files: string[] }>`) to the `Component` Mongoose schema, validator payload, and `POST /` / `GET /:slug/install` routes.
  - Added `--variant <name>` flag and interactive variant picker (with an `all` option) to `npx create-boodoo add`.
  - Components without `variants` continue to install their default `files` directly.
  - Added explicit error handling when an invalid variant name/selection is passed (both for components with `variants` and components without `variants`).
- **Built-in Templates & Examples in `create-boodoo`**:
  - Exposed all Boodoo `templates/` (`template:<id>`) and `examples/` (`example:<category>/<name>`) in `create-boodoo list`, `search`, and `add`.

### Changed
- **Documentation (`registry/public/how-to.html`, `site/src/getting-started/create-boodoo.html`, `site/src/registry/cli.html`)**:
  - Documented `--variant` CLI usage, interactive variant selection, and the optional `variants` field in the sample `registry.json` manifest.
  - Expanded the `create-boodoo` CLI docs to cover all 20 project templates, `--platform`, registry commands, component variants, and built-in `template:` / `example:` installs with examples.

---

## [1.4.4] - 2026-12-21

### Added
- **Native Platform Chrome Components (`react/native.js`, `react-native/native.js`)**:
  - Added `NativeWindow`, `NativeTitlebar`, `NativeButton`, `NativeCard`, `NativeSidebar`, `NativeAppBar`, and `NativeToolbar` for Windows 11, macOS, iOS, iPadOS, Android Material 3, Linux Adwaita, and Photon.
  - Pure React Native equivalents built with `View`, `Text`, `Pressable`, and `StyleSheet.create()`.
- **Advanced React Components (`react/advanced.js`)**:
  - Added `ChatBubble`, `AIStream`, `FilterPill`, `FilterBar`, `KanbanBoard`, `KanbanColumn`, `KanbanCard`, and `BackToTop`.
- **Component Registry & External Components (`registry/`, `registry-api/`)**:
  - Added the `list` command to the registry CLI for listing published components.
  - Added tutorial and CLI documentation pages and cleaned up the registry UI/docs.
  - Added `admin` role support (`CreatorRole`) in `registry-api` so admins can perform owner operations (publish new versions, unpublish/remove) on any registry component.
  - Added live role verification via `isAdmin()` in `registry-api/src/middleware/auth.ts` and exposed `role` in JWT payloads and auth responses.
- **1:1 React Parity & LESS Parity**:
  - Added missing React components and HTML-equivalent aliases for 1:1 parity.
  - Ported `_saas-components` to LESS and added SCSS/LESS parity CI testing.
  - Added HTML/React snippet tabs and Haticons browser icons in documentation.
- **JSON-Driven Navigation**:
  - Added `site/data/site-nav.json`, `site/data/header-nav.json`, and `site/data/versions.json` synced across docs and static pages during `npm run site`.

### Changed
- **Haticons CDN Bump**: Upgraded Haticons CDN to `1.0.4` across docs, site, registry, CLI, and templates.
- **Registry Cleanup & Security**:
  - Scoped `registry/tsconfig.json` to `src/index.ts` and removed unused legacy backend files (`src/middleware`, `src/models`, `src/routes`) from the frontend `registry/` package.
  - Simplified registry footer links, removed API health links, and removed `registry/detail.html` and its references.
  - Fixed `npm audit` vulnerabilities in root and `registry/`.

### Fixed
- **Component & CSS Fixes**:
  - Fixed `.btn-close` and `.btn-close-white` SVG data URL encoding (`%23000` / `%23fff`) so close icons render properly in modals, alerts, toasts, and offcanvas.
  - Fixed `.btn-icon` icon color inheritance (`color: inherit; fill: currentColor;`) so Haticons display properly on primary and colored icon buttons.
  - Fixed `.bg-*-subtle` helper utilities to apply the matching emphasis text color so text remains visible on light subtle backgrounds.
  - Fixed `ScrollSpy` container scrolling to attach listeners to the spied element when not `body`/`documentElement`, use container-relative coordinates, and properly handle `data-boodoo-offset="0"`.
- **Documentation & React Snippets**:
  - Replaced placeholder `<Component />` React snippets across component docs pages (`buttons`, `button-group`, `card`, `chip`, `collapse`, `combobox`, `command-palette`, `context-menu`, `data-table`, `dropdowns`, `empty-state`, `kbd`, `lightbox`, `list-group`, `modal`, `navbar`, `navs`, `offcanvas`, `pagination`, `placeholder`, `popovers`, `progress`, `rating`, `scrollspy`, `segmented-control`, `skeleton`, `speed-dial`, `spinners`, `splitter`, `stepper`, `timeline`, `toasts`, `tooltips`, `tree-view`, `ripple`, `native`, `modern-components`, `extended-components`, `ai-prompt`, `dock`, `kpi-card`, `advanced-components`, `api-key-field`, `bento-grid`, `box`, `chip-input`, `clipboard`, `color-swatch-picker`, `confirm-dialog`, `dialog-fullscreen`, `divider`, `field`, `floating-bar`, `form-validator`, `icon-button`, `image-compare`, `markdown-editor`, `mention-input`, `saas-components`, `sortable`, `stat-widget`, `sticky-header`, `surface`, `time-picker`, `tour`, `view-transition`, `virtual-list`) with accurate, working `boodoo/react` examples.
  - Fixed unclosed `<section>` and missing page header in `virtual-list.html`.
- **Component Auto-Init & Exports**: Fixed `initDataApi` selectors for `TimePicker`, `Sortable`, `MentionInput`, and `FormValidator`; exported `MarkdownEditor` in the main bundle and `js/boodoo.d.ts` (and removed duplicate declaration); added `clipboard.writeText()` alias; added delegated toggle and configurable default close button on `DialogFullscreen`; added `data-boodoo-items` support on `MentionInput`.
- **Styles & Theme**: Constrained `.time-picker-menu` and `.mention-menu` with scrollable max-height in SCSS & LESS, fixed `.image-compare` default block width, and fixed dark theme contrast issues.
- **Tests & CI**: Guarded `document` in `DialogFullscreen`, matched `cleanText` in `ChipInput` test, and formatted files for CI checks.

## [1.4.3] - 2026-12-19

### Added
- **Component Registry & API (`registry/`, `registry-api/`)**:
  - Added the community Component Registry API (`registry-api/`) with Node.js/TypeScript/MongoDB, schema definitions, CLI support, and creator authentication.
  - Added the standalone frontend-only Component Registry site (`registry/`) calling `registry-api` via `window.__ENV__.BOODOO_API_URL`.
  - Added registry detail pages, theme toggle, carousels, separate documentation/browse pages, footer copyright, responsive layouts, and aligned branding/theme (logos, icons, fonts, colors) with the main Boodoo website.
  - Added seed script for 18 Boodoo starter repositories.
  - Added Component Registry documentation, homepage index page, and `archives.json` distribution metadata for v1.4.3.
- **1:1 HTML/JS & React Component Parity**:
  - Achieved 1:1 HTML/JS and React component parity with docs and search entries.
  - Added `ApiKeyField` and `Sidebar` React components.
  - Updated `docs-nav.json` to include all 77 components.
- **Component Enhancements**:
  - Enhanced `DataTable`, `DatePicker`, `CommandPalette`, and `MarkdownEditor` along with updated documentation and visual regression coverage.
- **CLI Presets & AI Rules Command**:
  - Added `astro`, `sveltekit`, `tauri`, `capacitor`, and `chrome-extension` presets to `create-boodoo`.
  - Shipped AI/IDE rules in the npm package and added the `boodoo rules` CLI command.
- **Accessibility & Visual Regression CI**:
  - Added `BottomSheet` focus trap and WCAG AA contrast token tests.
  - Added Playwright web visual snapshots with GitHub Artifacts, scoped to UI and token paths.
  - Added Svelte, Solid, and React Native adapter checks in CI.
  - Wired `test:cli` and `test:dom` into `npm test` and added Node 24 CI testing.
  - Added jsdom component tests, SCSS/LESS CI checks, and modern SCSS emphasis rules.
- **SEO & Metadata**:
  - Added extended Open Graph, Twitter Card, and `CollectionPage` JSON-LD tags.

### Changed
- **Haticons Upgrade**: Upgraded `haticons` dependency version.
- **Documentation, Archives & Sitemap**: Updated dropdown, lightbox, empty-state, and component docs, styles, archives, and sitemap.

### Fixed
- **Switch Off-State Nozzle**: Made the switch off-state nozzle visible in both SCSS and LESS.
- **Bento Grid & Tap Target**: Balanced bento grid documentation and scoped the 44px minimum tap target to mobile/tablet breakpoints.
- **Mobile Navigation**: Fixed mobile nav hamburger icon and placement on both the docs and registry sites.

## [1.4.2] - 2026-12-12

### Added
- **SaaS Components & HTML Auto-Init**: Added SaaS components, HTML `data-boodoo-*` auto-initialization, and accompanying documentation.
- **React Data Display & Dropzone Form Template**: Added React data display components and a Dropzone form template.
- **MCP Server Documentation**: Added `mcp/README.md` and a dedicated MCP server site index page.
- **AI & LLM Framework-Clash Rules**: Documented Boodoo-specific conventions in `GEMINI.md`, `CLAUDE.md`, `llms.txt`, and `mcp/README.md` to prevent Bootstrap/Tailwind hallucinations:
  - Use Boodoo's native font-size utilities (`.fs-xs`–`.fs-5xl` or `.fs-fluid-1`–`.fs-fluid-6`), not Bootstrap `.fs-1`–`.fs-6` or Tailwind `text-sm`/`text-lg`.
  - Use `data-boodoo-*` attributes and `var(--boodoo-*)` tokens (never `data-bs-*` or `--bs-*`).
  - Avoid adding `h-100` (or forced equal-height utilities) to cards or grid items unless explicitly requested.
  - Note Boodoo's larger spacing scale (`0.5`=8px, `1`=20px, `2`=36px, `3`=52px, `4`=68px, `5`=84px) and prefer `p-1`/`gap-1` for compact spacing.
- **CLI & Windows Scaffold Tests**: Added CLI version and Windows scaffolding tests in `tests/cli.test.mjs`.

### Fixed
- **CLI Version Derivation**: Fixed CLI version reporting to derive dynamically from `package.json`.
- **Font-Size Utilities & Haticons Enforcement**: Updated `.fs-*` classes to Boodoo native utilities (`.fs-xs`–`.fs-5xl`) and enforced `haticons` (`<i class="hi-...">`) across templates and examples.

### Changed
- **Documentation & Snippets Sync**: Synced all HTML code snippets with demo examples, updated AI CDN docs, cleaned up the npm guide, and updated site examples and context-menu documentation.

## [1.4.1] - 2026-12-09

### Added
- **BooDoo UI Templates (`templates/`)**: Added 20 production-oriented, responsive UI templates across 5 categories (`authentication`, `marketing`, `ecommerce`, `account`, `content`) with HTML, React, and Vue implementations, live variation switchers (`Minimal`, `Dark`, `Split`, `Creative`), and theme-switching support.
- **`create-boodoo` CLI Template Support**: Added `--platform` flag and `scaffoldUiTemplate()` / `loadTemplateCatalog()` in `bin/create-boodoo.mjs`.
- **Documentation & Preview**: Added `getting-started/templates` documentation page with live preview buttons, sidebar navigation, search catalog entry, and home page link.
- **MCP Stock Image Rule**: Added approved royalty-free stock image providers (`pexels.com`, `unsplash.com`, `pixabay.com`, `kaboompics.com`) in `mcp/README.md`.

## [1.4.0] - 2026-12-07

### Added
- **New Vanilla JS Components**: `TimePicker`, `Sortable`, `MentionInput`, `FormValidator`, and `ViewTransition` (`startViewTransition`) with full TypeScript declarations in `js/boodoo.d.ts`.
- **Expanded Custom Elements**: Added `<bd-modal>`, `<bd-tabs>`, `<bd-toast>`, and `<bd-dropdown>` in `js/src/custom-elements.js`.
- **OKLCH Wide-Gamut Tokens**: Added `oklch` semantic color tokens in `tokens/tokens.json`.
- **Zero-Dependency CSS Purger**: Added `build/purge-css.mjs` (`boodooPurgePlugin`, `purgeCss`, `extractUsedClasses`).
- **Print & Forced-Colors Accessibility**: Added `@media print` and `@media (forced-colors: active)` rules across SCSS and LESS.
- **React & React Native Expansion**: Added `TimePickerInput`, `ColorSwatchPicker`, `RatingInput`, `KpiCard`, `Timeline`, and `TimelineItem` to `boodoo/react`, plus `RatingInput`, `ColorSwatchPicker`, and `KpiCard` (`StyleSheet.create()` only) to `boodoo/react-native`.
- **Svelte & SolidJS Parity**: Added `createTimeSlots` and `getKpiCardProps` with `.d.ts` declarations.
- **CLI & Documentation**: Registered `time-picker`, `sortable`, `mention-input`, and `form-validator` in `bin/boodoo.mjs` and added docs pages + search catalog entries.

## [1.3.9] - 2026-12-06

### Added & Improved
- **Svelte & Solid Framework Adapters**: Expanded `svelte/index.js`, `svelte/index.d.ts`, `solid/index.js`, and `solid/index.d.ts` with full component, hook/primitive, and TypeScript declaration support, backed by `tests/framework-adapters.test.mjs`.
- **Enhanced `create-boodoo` CLI**: Expanded `bin/create-boodoo.mjs` scaffolding templates, added `site/src/getting-started/create-boodoo.html` documentation, and updated `tests/cli.test.mjs`.
- **Documentation & Site Updates**: Updated `README.md`, `site/index.html`, `site/layout.html`, `site/sitemap.xml`, `site/data/docs-nav.json`, `site/assets/search.js`, and getting-started/about pages.

## [1.3.8] - 2026-12-04

### Changed & Improved
- **Code-Generated AI Component Index**: Added `build/ai-index-build.mjs` to generate `docs/ai/component-index.json` directly from the codebase (72 components) so MCP `search_components` stays in sync.
- **Tree-Shakeable JS Subpath Exports**: Added `"./js/*"` subpath export in `package.json` for direct per-component ES module imports (e.g. `boodoo/js/modal`).
- **Adapter & Token Cleanup**: Removed experimental `svelte`/`solid` stub exports from `package.json` and aligned React Native `Button` with `theme.colors.white` and `theme.colors.primarySoft` tokens.
- **Behavioral DOM Tests**: Added `happy-dom` behavioral tests for `Modal`, `Combobox`, and `DatePicker` in `tests/components-dom.test.mjs`.

## [1.3.7] - 2026-12-04
### Added
- **Modern CSS Features (SCSS & LESS Parity)**: Added 16 new CSS utilities and custom-property helpers across `scss/_utilities.scss` and `less/_utilities.less`: `margin-trim` (`.margin-trim-*`), `symbols()` (`.list-symbols-*`), `progress()` (`.progress-fn`), `light-dark()` image backgrounds (`.bg-light-dark`), `alpha()` (`.bg-alpha-50`, `.color-alpha`), `random()` (`.random-delay`), `text-overflow` (`.text-overflow-clip`, `.text-overflow-ellipsis`, `.text-overflow-fade`), `scroll-snap: both` (`.snap-both-proximity`), `sibling-index()` & `sibling-count()` (`.stagger-sibling`, `.sibling-progress`), gap decorations (`.gap-rule`, `.column-rule-sm`, `.row-rule-sm`), `contrast-color()` (`.text-contrast`), `shape()` (`.clip-shape`), `corner-shape` (`.corner-round`, `.corner-squircle`, `.corner-scoop`, `.corner-bevel`, `.corner-notch`), CSS Anchor Positioning (`.anchor-name`, `.anchor-target`, `.anchor-top`, `.anchor-bottom`, `.anchor-left`, `.anchor-right`), video pseudo-classes (`.video-state:playing`, `:paused`, `:seeking`, `:buffering`, `:stalled`, `:muted`, `:volume-locked`), and `text-decoration-inset` (`.underline-inset-*`).

## [1.3.6] - 2026-12-02
### Added
- **Homepage Developer & AI Cost-Savings Overhaul**: Added direct `npm` package links, `npx create-boodoo` CLI tab, live runtime `--boodoo-primary` theme switcher, 1-click copyable MCP config (Cursor, Claude, Windsurf), interactive modular subpath bundle size calculator, 4-platform code switcher (HTML/JS, React, Vue, React Native), `npx boodoo migrate` callout, and framework comparison matrix.

## [1.3.5] - 2026-11-23

### Fixed & Security Hardening
- **Markdown XSS Protection (`js/src/markdown.js`, `react/data-display.js`, `vue/components.js`)**:
  - Sanitized and escaped raw HTML tags and attribute event handlers across vanilla, React, and Vue Markdown components.
  - Protected code blocks, inline code, and validated hyperlinks (`http`, `https`, `mailto`, relative, anchor) using safe placeholder interpolation.
- **Package Manifest & Adapter Distribution (`package.json`, `vue/index.js`, `vue/index.d.ts`)**:
  - Added `svelte/` and `solid/` directories to npm `files` allowlist so published packages include the advertised adapters.
  - Verified and ensured full export parity for the Vue 3 component suite and `createBoodooVue()` in `vue/index.js` and `vue/index.d.ts`.
- **DatePicker Calendar Navigation & Timezone Safety (`js/src/date-picker.js`)**:
  - Replaced UTC-midnight ISO string date parsing with local calendar date-only parsing (`parseLocalDate`) to prevent negative UTC timezone date shifts.
  - Added ARIA grid keyboard arrow navigation (`ArrowUp`, `ArrowDown`, `ArrowLeft`, `ArrowRight`, `Home`, `End`) across calendar cells.
- **DataTable Virtualization Data-Driven State (`js/src/data-table.js`)**:
  - Connected Select All and row selection to stable row ID sets (`_selectedRowIds`) across virtualized windows so offscreen rows are preserved.
  - Added full-dataset sorting hook (`options.onSort`) support for virtualized table collections.
- **VirtualList Container Teardown (`js/src/virtual-list.js`)**:
  - Stored original inner DOM markup and restored container content cleanly upon invoking `dispose()`.
- **Vue 3 SFC Wrappers Reactive Synchronization (`vue/components.js`)**:
  - Fixed `BoodooCombobox` controlled-prop synchronization using reactive `toRef` bindings for `items` and `modelValue`.
  - Added reactive `watch` synchronizer to `BoodooTabs` for external parent `modelValue` updates.
  - Separated and merged `attrs.class` properly to prevent custom CSS classes from stripping framework base styles.
  - Replaced random math IDs with deterministic incrementing IDs for SSR hydration safety.
- **React Hooks & Mobile Primitives (`react/hooks.js`, `vue/composables.js`, `react-native/layout.js`)**:
  - Fixed `highlightMatches` Unicode offset mapping for length-changing folded characters (e.g. `Æ` -> `ae`).
  - Guarded `useDisclosure` callbacks against race conditions during batched synchronous calls via ref tracking.
  - Removed redundant `boxSizing: 'border-box'` property from `react-native/layout.js` Grid styles to ensure compatibility with React Native `>=0.71.0`.

---

## [1.3.4] - 2026-11-22

### Added
- **React, Solid, and Svelte Component Suites & Package Exports (`react/`, `solid/`, `svelte/`)**:
  - Added native first-party component adapters: `BoodooVirtualList` and `BoodooMarkdown` for React (`boodoo/react`).
  - Added official SolidJS adapters (`boodoo/solid`) and Svelte 5 component wrappers (`boodoo/svelte`) with TypeScript declarations.
  - Added interactive in-browser **Contrast Checker** (`getting-started/contrast-checker.html`) for WCAG 2.2 AA/AAA compliance checking.
  - Added PWA capabilities with `site.webmanifest` and service worker (`sw.js`).
- **Core Performance & Content Primitives (`js/src/virtual-list.js`, `js/src/markdown.js`, `js/src/gestures.js`, `js/src/icon.js`)**:
  - `VirtualList`: Zero-dependency windowing container capable of rendering 10,000+ items with smooth scrolling and dynamic spacers.
  - `Markdown`: Safe, zero-runtime Markdown renderer with XSS sanitization, heading mapping, code block formatting, and link protocol validation.
  - `Gestures`: Lightweight touch and pointer gesture handlers including `attachSwipe` (swipe-to-dismiss) and `attachPullToRefresh`.
  - `Icon`: Framework-agnostic SVG icon renderer for Haticons with accessibility attributes.
- **Vue 3 Component Suite Parity Expansion (`vue/components.js`, `vue/index.js`, `vue/index.d.ts`)**:
  - Expanded Vue 3 suite with `BoodooAccordion`, `BoodooAccordionItem`, `BoodooOffcanvas`, `BoodooDropdown`, `BoodooTabs`, `BoodooToast`, `BoodooSpinner`, `BoodooProgress`, `BoodooBreadcrumb`, `BoodooAvatar`, `BoodooKbd`, `BoodooVirtualList`, and `BoodooMarkdown`.
- **Dedicated Component Documentation & Search Catalog**:
  - Added dedicated documentation pages for `ChipInput`, `Clipboard`, `ImageCompare`, `PasswordMeter`, `Tour`, `FloatingBar`, `DialogFullscreen`, `VirtualList`, and `Markdown`.
  - Added interactive **Theme Studio** (`getting-started/theme-studio.html`) and live in-browser **REPL / Playground** (`getting-started/playground.html`).
  - Added **Modern Framework Guides** (`getting-started/modern-frameworks.html`) for Svelte 5, SolidJS, Astro, Remix, and Angular.
  - Synchronized sitewide search catalog across 151 documentation pages.

### Changed
- **Framework & CDN Distribution Synchronization**:
  - Bumped version to 1.3.4 across `package.json`, `package-lock.json`, `README.md`, `bin/create-boodoo.mjs`, `bin/boodoo.mjs`, `site/data/cdn-urls.json`, `site/archives/archives.json`, `docs/ai/component-index.json`, `tokens/figma-tokens.json`, `mcp/server.mjs`, `llms.txt`, and `llms-full.txt`.
  - Updated real-time production asset sizes (~550 KB min CSS / ~139 KB min JS, ~76.6 KB gzip CSS / ~33.2 KB gzip JS).

---

## [1.3.3] - 2026-11-21

### Added
- **Accessible DatePicker & DateRangePicker Component (`scss/components/_date-picker.scss`, `less/components/_date-picker.less`, `js/src/date-picker.js`)**:
  - Zero-dependency calendar popover supporting single date and date range selections (`start - end`).
  - Full keyboard accessibility, month navigation, today preset, and clear actions.
  - Complete SCSS and LESS preprocessor styling parity with dark-mode theme token bindings.
- **DataTable DOM Virtualization (`js/src/data-table.js`)**:
  - High-performance windowed virtual scrolling via `table.virtualize({ totalRows, rowHeight, buffer, renderRow })`.
  - Capable of rendering 10,000+ rows smoothly with minimal DOM nodes and adaptive spacer rows.
- **Vue 3 SFC Core Component Suite (`vue/components.js`, `vue/index.js`, `vue/index.d.ts`)**:
  - Added first-class Vue 3 component wrappers: `BoodooButton`, `BoodooAlert`, `BoodooCard`, `BoodooBadge`, `BoodooModal`, `BoodooInput`, `BoodooCombobox`, and `createBoodooVue()` plugin installer.
  - Strict compliance with form field `id`/`name` rules and semantic text wrapping.
- **Figma Tokens Sync Tooling (`tools/figma-tokens-sync.mjs`, `tokens/figma-tokens.json`)**:
  - Added automated token exporter translating `tokens/tokens.json` to Figma Tokens / Tokens Studio format.
  - Exposed `./tokens/figma` package export in `package.json`.

### Changed
- **Framework & CDN Distribution Synchronization**:
  - Bumped version to 1.3.3 across `package.json`, `package-lock.json`, `README.md`, `bin/create-boodoo.mjs`, `bin/boodoo.mjs`, `site/data/cdn-urls.json`, `site/archives/archives.json`, `docs/ai/component-index.json`, `llms.txt`, and `llms-full.txt`.

---

## [1.3.2] - 2026-11-13

### Added
- **MCP Server Token Query & Linting Tools (`mcp/server.mjs`)**:
  - Added `get_design_token` tool allowing AI assistants to query token values by name or path (e.g. `colors.primary`, `spacing.1`).
  - Added `validate_component_usage` tool providing an automated architectural & a11y linter for code snippets.
- **Search Highlighting Utility (`react/hooks.js`, `vue/composables.js`)**:
  - Exported pure `highlightMatches(text, query)` helper across React and Vue adapters to split matched and unmatched segments for search dropdowns.
- **CLI AI Flag & JSON Listing (`bin/boodoo.mjs`, `bin/create-boodoo.mjs`)**:
  - Added `npx boodoo list --json` flag for machine-readable tooling integration.
  - Added `--ai` flag to `create-boodoo` project scaffolder to automatically provision `.cursor/rules/boodoo.mdc` and `CLAUDE.md`.

### Fixed
- **MCP Server Path Traversal Protection (`mcp/server.mjs`)**:
  - Secured `get_component_example` tool by strictly validating framework targets against an allowlist (`vanilla-js`, `react`, `vue`, `react-native`) and rejecting directory traversal characters (`..`, `/`, `\`) in component names.
  - Verified path containment using `path.resolve` to ensure requests can never escape `examples/`.
- **Vue Headless Combobox Ref-based Filtering (`vue/composables.js`)**:
  - Fixed `filteredItems` and initial item selection to correctly evaluate and unwrap both reactive `ref` arrays (`ref([...])`) and plain JavaScript arrays.
  - Added full test coverage for reactive dynamic mutations and accent folding on ref-based combobox item lists.

### Changed
- **Release Verification Pipeline & Packed Tarball Validation (`package.json`, `tests/package-smoke.test.mjs`)**:
  - Included AI validation (`npm run test:ai`) into mandatory `npm test` and `prepublishOnly` gates.
  - Added automated test 15 to `tests/package-smoke.test.mjs` running `npm pack --dry-run --json` to assert essential files are included while strictly excluding internal folders (`tests/`, `build/`, `site/`, `.github/`, `mcp/`).
- **Framework & CDN Distribution Synchronization**:
  - Synchronized v1.3.2 release manifests across `package.json`, `package-lock.json`, `README.md`, `bin/create-boodoo.mjs`, `site/data/cdn-urls.json`, `site/archives/archives.json`, `site/examples/starters/react-native-mobile/README.md`, `.github/ISSUE_TEMPLATE/bug_report.yml`, `docs/ai/component-index.json`, `mcp/server.mjs`, and `site/llms.txt`.
  - Rebuilt zip distribution archives (`boodoo-v1.3.2.zip`, `boodoo-examples-v1.3.2.zip`) and updated npm export documentation in `site/src/getting-started/npm.html`.
  - Updated real-time compression metrics for compiled production bundles (`boodoo.min.css`: ~543 KB min, ~75.9 KB gzip, ~51.4 KB brotli; `boodoo.min.js`: ~123 KB min, ~29.0 KB gzip, ~24.9 KB brotli; `boodoo.js`: ~207 KB raw, ~37.9 KB gzip, ~31.3 KB brotli) across `README.md` and documentation benchmarks.

---

## [1.3.1] - 2026-11-12

### Added
- **RTL (Right-to-Left) Language Support (`scss/_rtl.scss`, `less/_rtl.less`, `js/src/rtl.js`, `react/theme.js`, `vue/composables.js`)**:
  - Full bidirectional text and layout support across Web, React (`useDirection`, `BoodooProvider`), Vue (`useDirection`), Angular, Electron, and React Native.
  - CSS logical properties and automated utility mirroring for directional spacing, margins, padding, floats, and text alignment.
- **AI & LLM Compatibility Suite (`/llms.txt`, `/llms-full.txt`, `docs/ai/`, `mcp/`, `examples/`)**:
  - **Machine-Readable LLM Specifications**: Published canonical `/llms.txt` (sitemap & index) and `/llms-full.txt` (full component & API architectural specification) at domain root.
  - **Component Catalogue & Schema**: Added `docs/ai/component-index.json` indexing 50+ components, classes, supported frameworks, and WCAG accessibility standards.
  - **Built-In Model Context Protocol (MCP) Server**: Added zero-dependency stdio JSON-RPC MCP server (`mcp/server.mjs`) enabling AI coding assistants to search components, inspect documentation, query tokens, and read working examples.
  - **Native IDE Agent Rules**: Configured native rules and instruction files across major AI developer environments: Cursor (`.cursor/rules/boodoo.mdc`), GitHub Copilot (`.github/copilot-instructions.md`), Claude (`CLAUDE.md`), Gemini (`GEMINI.md`), Windsurf (`.windsurfrules`), and Cline (`.clinerules`).
  - **Runnable Examples Library**: Built comprehensive `examples/` directory featuring runnable, verified snippets across Vanilla JS, React, Vue 3, React Native, and responsive dashboard layouts.
  - **Automated AI CI Checks & Evaluation Benchmarks**: Added `.github/workflows/ai-docs-check.yml`, `tests/ai-docs-validation.test.mjs`, and `tests/ai-benchmark.test.mjs` ensuring zero documentation drift.
  - **AI Crawler & Bot Policies**: Updated `robots.txt` and `site/robots.txt` with dedicated permissions for AI search engines and crawler agents (GPTBot, ClaudeBot, PerplexityBot, Google-Extended).

### Fixed
- **Background Page Scroll Lock Behind Native HTML5 Dialogs (`scss/components/_modal.scss`, `less/components/_modal.less`)**:
  - Integrated `body:has(dialog.modal[open])` and `body:has(dialog.modal-dialog[open])` alongside `.modal-open` in SCSS and LESS stylesheets, preventing background body scrolling when HTML5 native `<dialog>` elements are opened via `.showModal()`.
  - Added `overscroll-behavior: contain` to `dialog.modal`, `dialog.modal-dialog`, and their `::backdrop` pseudo-elements to block scroll-chaining from bubbling touch gestures or scrollwheels to the underlying page.

### Changed
- **Framework & CDN Distribution Synchronization**:
  - Synchronized v1.3.1 release manifests across `package.json`, `package-lock.json`, `README.md`, `bin/create-boodoo.mjs`, `site/data/cdn-urls.json`, `site/archives/archives.json`, `site/examples/starters/react-native-mobile/README.md`, `.github/ISSUE_TEMPLATE/bug_report.yml`, and `site/llms.txt`.
  - Re-measured and validated distribution asset footprint benchmarks and compression metrics (`boodoo.min.css`: ~543 KB min, ~75.9 KB gzip, ~51.4 KB brotli; `boodoo.min.js`: ~123 KB min, ~29.0 KB gzip, ~24.9 KB brotli) across `README.md` and documentation portals.

---

## [1.3.0] - 2026-11-10

### Fixed
- **React Overlays Portal Resolution in Modern Bundlers (`react/overlays.js`, `package.json`)**:
  - Replaced runtime dynamic global `window.ReactDOM` / `require('react-dom')` lookup with direct static `import { createPortal } from 'react-dom'`.
  - Added `react-dom` (`>=18.0.0`) to `peerDependencies` and `peerDependenciesMeta` (optional) in `package.json` and `package-lock.json`, preventing clipping and layout trapping inside sticky headers or overflow parents across modern bundlers (e.g., Vite).
- **ConfirmDialog and Dialog Focus Reset During Keystrokes (`react/overlays.js`)**:
  - Stabilized `Dialog` and `Offcanvas` open effects by referencing `onClose` via a persistent ref (`onCloseRef.current = onClose`) and removing `onClose` from the effect dependency array `[open, initialFocusRef]`.
  - Resolved the bug where typing into `ConfirmDialog` or components passing inline `onClose={() => ...}` re-triggered the open effect on every keystroke, resetting focus back to the close button or trigger.
- **Body Scroll Locking & Nested Overlay Escape Stacking (`react/overlays.js`)**:
  - Added automatic background body scroll lock (`modal-open` class toggled on `document.body` based on active overlay count) when `Dialog` or `Offcanvas` opens.
  - Implemented top-of-stack Escape routing so that when multiple dialogs are open on top of each other, pressing Escape dismisses only the topmost active overlay rather than all stacked overlays at once.

### Changed
- **Framework & CDN Distribution Synchronization**:
  - Synchronized v1.3.0 release manifests across `package.json`, `package-lock.json`, `README.md`, `bin/create-boodoo.mjs`, `site/data/cdn-urls.json`, `site/archives/archives.json`, `site/examples/starters/react-native-mobile/README.md`, `.github/ISSUE_TEMPLATE/bug_report.yml`, and `site/llms.txt`.
  - Re-measured and validated distribution asset footprint benchmarks and compression metrics (`boodoo.min.css`: ~539 KB min, ~75.1 KB gzip, ~51.0 KB brotli; `boodoo.min.js`: ~122 KB min, ~28.8 KB gzip, ~24.7 KB brotli) across README.md and documentation portals.

---

## [1.2.9] - 2026-11-09

### Added
- **React Overlays Keyboard Accessibility, Focus Trapping & Portal Layer (`react/overlays.js`, `react/index.d.ts`)**:
  - Implemented complete keyboard accessibility for `Dialog`, `ConfirmDialog`, and `Offcanvas`: auto-focuses first interactive element (or container) upon open, restores focus to the previously active element upon close, and traps focus using cyclic `Tab` / `Shift+Tab`.
  - Added global `Escape` key listener on open overlays to trigger `onClose` cleanly.
  - Added universal `Portal` component (rendering to `document.body` or custom `container` when `react-dom` is available) and integrated `portal: true` into `Dialog` and `ConfirmDialog` to prevent overflow clipping by sticky headers or container bounds.
- **Translatable Text Strings & Internationalization Props (`react/overlays.js`, `react/feedback.js`, `react/inputs.js`, `react/lists.js`, `react/data-display.js`, `react/index.d.ts`)**:
  - Added customizable dismiss/close props across all interactive components: `closeLabel` on `Dialog`, `ConfirmDialog`, `Offcanvas`, `Toast`, `Alert`, `Banner`, and `Chip`.
  - Added `clearLabel` and `emptyLabel` props to `Combobox` (customizing clear button aria-label and empty state search feedback).
  - Added `emptyText` prop to `Table` for customizable zero-state table messages.
  - Added `confirmMatchPrompt` prop to `ConfirmDialog` accepting custom translation strings, formatted JSX nodes, or functions `(mustMatch) => ReactNode`.
  - Added `label` prop to `Spinner` (defaulting to `'Loading...'`) to enable full i18n support for screen-reader announcements in French, Spanish, English, etc.
- **Unique Form Element Identification in `ConfirmDialog` (`react/overlays.js`)**:
  - Replaced hardcoded `boodoo-confirm-match-input` with React `useId()` and custom `id` prop support to prevent collision when multiple dialogs exist in DOM.
- **React Native Interactive Snack Showcase (`site/src/getting-started/react-native-interactive.html`)**:
  - Embedded full interactive Expo Snack workspace showcasing all React Native components and primitives live on web, iOS, and Android emulators.
  - Made mobile starter snippets fully self-contained with embedded presets to ensure error-free compilation in Snackager.
- **Sitewide Google Analytics Integration (`site/layout.html`, `site/404.html`, `site/index.html`, `site/examples/index.html`)**:
  - Deployed official Google Analytics 4 (`gtag.js`) tag across all public documentation pages, landing templates, 404 handler, and example portals.
- **GitHub Community Standards & Issue Templates (`.github/`, `CODE_OF_CONDUCT.md`, `SECURITY.md`)**:
  - Added structured GitHub issue forms (`bug_report.yml`, `feature_request.yml`), custom configuration (`config.yml`), pull request template (`PULL_REQUEST_TEMPLATE.md`), and Contributor Covenant Code of Conduct.

### Fixed
- **Dependency Security Vulnerability (Dependabot Alert #60)**:
  - Resolved Dependabot alert 60 by overriding `minimatch` dependency and updating development toolchain dependencies.

### Changed
- **Framework & CDN Distribution Synchronization**:
  - Synchronized v1.2.9 release manifests across `package.json`, `package-lock.json`, `README.md`, `bin/create-boodoo.mjs`, `site/data/cdn-urls.json`, `site/archives/archives.json`, `site/examples/starters/react-native-mobile/README.md`, `.github/ISSUE_TEMPLATE/bug_report.yml`, and `site/llms.txt`.

---

## [1.2.8] - 2026-11-05

### Added
- **React Public Barrel Runtime Export & Parity Testing (`tests/package-smoke.test.mjs`, `react/index.js`)**:
  - Direct assertions on `react/index.js` verifying that public named barrel exports (`Button`, `Dialog`, `Input`, `Card`, `useDisclosure`, `useCombobox`) cleanly re-export all 12 modular submodules and correspond to TypeScript declarations.
- **Full Release Verification Pipeline in `prepublishOnly` (`package.json`)**:
  - Bound `prepublishOnly` to `npm test` so that the complete build, site generation, unit test suite, and package smoke verification must pass before publishing.
- **Package Release Engineering Assertion Suite (`tests/package-smoke.test.mjs`)**:
  - Added automated test 14 validating `prepublishOnly` binding, `package-lock.json` lockfileVersion 3 compliance, and `react-native >=0.71.0` peer requirement integrity.
- **Grid Layout Row Chunking Algorithmic Test Matrix (`tests/framework-adapters.test.mjs`)**:
  - Added algorithmic verification for 1, 2, 3, 4, and 5 column layouts testing item chunking, row balancing, and empty slot filling.

### Fixed
- **React Native Flexbox Gap Minimum Peer Dependency (`package.json`, `package-lock.json`)**:
  - Raised React Native minimum peer dependency from `>=0.70.0` to `>=0.71.0` to ensure native support for Flexbox `gap` across `HStack`, `VStack`, and `Grid`.
- **React Native `Grid` Layout & Gap Overflow Calculation (`react-native/layout.js`, `tests/framework-adapters.test.mjs`)**:
  - Refactored `Grid` to compute shared row chunks with flexible equal column widths (`flex: 1`), properly absorbing inter-column gaps without overflow or percentage basis wrapping bugs on iOS and Android while preserving zero inline styles (`StyleSheet`-only).
- **Standard Lockfile Format Regeneration (`package-lock.json`)**:
  - Standardized `package-lock.json` to npm standard format `lockfileVersion: 3`, supporting clean, reproducible `npm ci` installs across Node 20 and Node 22.
- **Vue `useCombobox` Asynchronous Items Synchronization (`vue/composables.js`, `tests/framework-adapters.test.mjs`)**:
  - Enhanced watcher in `useCombobox` to observe both controlled value and items collection changes, synchronizing the displayed text query immediately when asynchronous items arrive.
- **React & Vue `useDisclosure` Transition-Aware Callback Execution (`react/hooks.js`, `vue/composables.js`, `tests/framework-adapters.test.mjs`)**:
  - Updated `open()` and `close()` to check current state before firing callbacks, preventing redundant `onOpen` or `onClose` calls when the disclosure is already open or closed.

### Changed
- **Framework & CDN Distribution Synchronization**:
  - Synchronized v1.2.8 release manifests across `package.json`, `package-lock.json`, `README.md`, `bin/create-boodoo.mjs`, `site/data/cdn-urls.json`, `site/archives/archives.json`, and `site/llms.txt`.

---

## [1.2.7] - 2026-11-05

### Added
- **React Runtime Parity Assertion Test (`tests/package-smoke.test.mjs`)**:
  - Added automated test 12 verifying full export parity between `react/index.d.ts` declarations and `react/*.js` submodule runtime exports.
- **React Native Paper TypeScript Definitions (`react-native/paper.d.ts`, `package.json`)**:
  - Added dedicated TypeScript definitions for `boodoo/paper` (`./paper` subpath export) with MD3 theme types (`BoodooPaperTheme`, `BoodooPaperThemeColors`).

### Fixed
- **React `useDisclosure` Callback Purity (`react/hooks.js`)**:
  - Removed state updater side-effect invocations; `onOpen` and `onClose` are now called safely outside `setIsOpen` to preserve React Strict Mode purity.
- **React `useCombobox` Controlled Query Sync & Input Callback (`react/hooks.js`)**:
  - Added `useEffect` hook to synchronize displayed query text when controlled `value` changes dynamically.
  - Added `props.onInputChange?.(val, e)` callback hook in `getInputProps` to clearly separate text query changes from selected value callbacks.
- **Vue `useCombobox` Controlled `v-model` Support (`vue/composables.js`, `vue/index.d.ts`)**:
  - Supported `modelValue` and `onUpdate:modelValue` (`v-model`), maintaining two-way reactivity with reactive refs and preserving uncontrolled fallback.
- **React Native `Grid` Column Distribution (`react-native/layout.js`)**:
  - Fixed `Grid` to respect `numColumns`, calculating item basis and wrapping children in responsive column elements without violating the zero-inline-styles rule.
- **React Native TypeScript Prop Interfaces (`react-native/index.d.ts`)**:
  - Replaced overly permissive `ComponentType<any>` with typed prop interfaces for `Button`, `TextInput`, `Card`, `Dialog`, `Modal`, `Checkbox`, `Switch`, `Select`, `Grid`, `Text`, `Heading`, `Badge`, `Chip`, `Alert`, and `Progress`.

### Changed
- **Documentation Portal & UI Polish (`site/`, `site/examples/`)**:
  - Refined layout paddings and container structure across Component Studio and Admin Dashboard examples.
  - Enhanced semantic text wrapping and accessibility structure across documentation guides (`about/`, `getting-started/`, `components/`).
  - Updated design principles, comparison guides (Bootstrap, Foundation, Material, Tailwind), and migration documentation.
- **Scaffolder & CLI Templates (`bin/create-boodoo.mjs`)**:
  - Tightened form layout spacing in starter scaffold templates.
  - Bumped default framework dependency to v1.2.7 across all project generators.
- **Framework & CDN Distribution Synchronization**:
  - Synchronized v1.2.7 release manifests across `package.json`, `package-lock.json`, `README.md`, `site/data/cdn-urls.json`, `site/archives/archives.json`, and `site/llms.txt`.

---

## [1.2.6] - 2026-11-04

### Added
- **Modular DOM React Component Kit (`boodoo/react`, `react/*`, `react/index.d.ts`)**:
  - Published pure DOM React component architecture structured into dedicated modular submodules mirroring mobile counterparts:
    - `react/buttons.js`: `Button`, `IconButton`, `ButtonGroup`.
    - `react/data-display.js`: `Badge`, `Avatar`, `Chip`, `Tag`, `Divider`, `Kbd`.
    - `react/feedback.js`: `Alert`, `Spinner`, `Progress`, `Skeleton`.
    - `react/inputs.js`: `Input`, `Textarea`, `Select`, `Checkbox`, `Radio`, `Switch`, `Field`, `Combobox`, `OtpInput`, `RatingInput`.
    - `react/layout.js`: `Container`, `Row`, `Col`, `Stack`, `Grid`.
    - `react/lists.js`: `ListGroup`, `Table`.
    - `react/navigation.js`: `Nav`, `Tabs`, `Pagination`, `Breadcrumb`, `StickyHeader`.
    - `react/overlays.js`: `Dialog`, `ConfirmDialog`, `Modal`, `Drawer`, `Tooltip`, `Popover`.
    - `react/surfaces.js`: `Card`, `Accordion`.
    - `react/theme.js`: `BoodooProvider`, `useTheme`, `useDensity`.
    - `react/typography.js`: `Heading`, `Text`.
  - Zero React Native or DOM-hijacking script dependencies on the React web path: pure React rendering with full support for controlled and uncontrolled patterns.
  - Complete TypeScript declarations emitted in `react/index.d.ts` covering all components, props, hooks, and context utilities.
- **Admin & Enterprise Primitives (`react/inputs.js`, `react/overlays.js`, `react/navigation.js`)**:
  - `Field`: Accessible form control wrapper supporting `label`, `description`, `error`, `required` indicator, and expandable "Learn more" disclosure slot with full `<label for>` association.
  - `ConfirmDialog`: Action barrier dialog requiring user input matching a confirmation phrase (`mustMatch`) before confirming destructive workflows.
  - `StickyHeader`: Responsive top banner that docks and compacts on scroll, providing slots for title, description, badge metadata, and action triggers.
- **Controlled & Expandable Table Component (`react/lists.js`)**:
  - Implemented declarative column sorting via React state (`sortColumn`, `sortDirection`, `onSort`) with WAI-ARIA `aria-sort` indicators.
  - Added expandable companion detail rows (`expandedRowRender`, `expandedKeys`) rendered directly within the virtual React DOM tree without DOM manipulation.
- **Accent-Insensitive Combobox & Context Meta (`react/hooks.js`, `react/inputs.js`)**:
  - Added diacritic-folding search via `foldAccents()` for accent-insensitive search queries (e.g. searching "jose" matches "José").
  - Added secondary context subtitle line support via `getOptionMeta()` and `item.meta` (`combobox-item-meta`).
  - Implemented controlled and uncontrolled selection modes, ARIA listbox semantics, and keyboard navigation (`ArrowUp`, `ArrowDown`, `Enter`, `Escape`).
- **Scoped React Stylesheets (`boodoo/css/react`, `scss/boodoo-react.scss`, `less/boodoo-react.less`)**:
  - Generated scoped stylesheet `dist/css/boodoo-react.min.css` namespaced under `@layer boodoo` and `.boodoo`.
  - Excludes root/element reboot resets to allow safe drop-in embedding within existing host web apps (Next.js, Vite, Remix, CRA, Astro) without style bleeding.
- **Dynamic Host Variable Bridging (`react/theme.js`, `scss/boodoo-react.scss`, `less/boodoo-react.less`)**:
  - Bridged host application CSS variables (`--bo-brand`, `--bo-surface`, `--bo-text`, `--bo-radius`, `--bo-border`) into Boodoo theme tokens without stylesheet recompilation.
- **Compact Density Scale (`data-density="compact"`, `scss/boodoo-react.scss`, `less/boodoo-react.less`)**:
  - Added compact density mode via `density="compact"` on `BoodooProvider` or `[data-density="compact"]`, tightening row heights, form padding, font sizes, and spacing for data-dense backoffices and analytics screens.
- **Interactive Component Studio & Documentation (`site/examples/studio/index.html`, `site/src/getting-started/react.html`)**:
  - Built interactive live Component Studio demo page showcasing React buttons, forms, tables, comboboxes, cards, and modal dialogs with real-time theme and density switching.
  - Added official React Component Kit documentation guide at `/docs/getting-started/react.html` with Next.js App Router and Vite integration walkthroughs.
- **CLI Starter Template 11: React Admin Dashboard (`bin/create-boodoo.mjs`)**:
  - Added template option `11) React Admin Dashboard` supporting both TypeScript (`--ts`) and JavaScript scaffolds powered by Vite ^5.4, React ^18.3, and Boodoo DOM Kit.

### Changed
- **Modular Subpath Package Export (`package.json`)**:
  - Added `"./css/react"` package subpath export pointing to `dist/css/boodoo-react.min.css`.
  - Re-exported all modular React submodules from `boodoo/react` (`react/index.js`).
- **Build Pipeline Optimization (`package.json`)**:
  - Added `css:react` compilation tasks across Sass and Less to compile `scss/boodoo-react.scss` and `less/boodoo-react.less`.
- **Documentation Navigation & Search Index (`site/data/docs-nav.json`, `site/assets/search.js`, `site/sitemap.xml`)**:
  - Indexed React Component Kit documentation in navigation sidebar, sitewide modal search catalog, sitemap, and LLM reference docs (`site/llms.txt`).

### Fixed
- **Form Field Accessibility Compliance (`react/inputs.js`)**:
  - Enforced automatic unique ID generation via React `useId()` when `id` is omitted across `Input`, `Textarea`, `Select`, `Checkbox`, `Radio`, and `Switch`, guaranteeing strict adherence to the form control identification and `<label for>` association rules.
- **Accordion Toggle Event Cancellation Guard (`react/hooks.js`)**:
  - Fixed `useAccordion` button handler to respect `e.defaultPrevented` before toggling expanded state, preventing unintentional collapses when child controls are clicked.
- **Accordion State Evaluation Purity (`react/hooks.js`)**:
  - Resolved stale panel display evaluation by reading from active helper `isExpanded(key)` rather than direct set references.
- **Combobox Controlled Selection Sync (`react/hooks.js`)**:
  - Corrected internal state synchronization when `value` prop is controlled externally, ensuring input display query matches selected option labels dynamically.

---

## [1.2.5] - 2026-11-03

### Added
- **Production Readiness & Enterprise SLA Dashboard (`site/src/about/production-readiness.html`, `site/sitemap.xml`)**:
  - Published a dedicated Production Readiness & Enterprise SLA documentation dashboard at `/docs/about/production-readiness.html`.
  - Added enterprise support SLA tier commitments: Enterprise Tier (99.9% uptime, <1 hr critical response), Team Tier (99.5%, <4 hr response), and Community Tier (best-effort, public issue tracker).
  - Integrated real-time verified production readiness metrics: 100% test pass rate (37/37 test suites), 0 external runtime dependencies, WCAG 2.2 Level AA accessibility compliance, and MIT open-source licensing.
  - Published the 14-Point Production Component Quality Checklist standard governing API design, accessibility, multi-platform parity, lifecycle teardown, and security.
  - Added cross-framework architectural comparison matrix benchmarking Boodoo against Bootstrap 5, Tailwind CSS v3/v4, and Material UI across bundle size, build requirements, SSR safety, and mobile native primitives.
- **Automated Production Readiness & Sitemap Tests (`tests/site-docs.test.mjs`, `site/sitemap.xml`)**:
  - Added automated test assertion in `tests/site-docs.test.mjs` verifying production readiness documentation route presence, HTTPS canonical URL integrity, navigation metadata, and sitemap synchronization.
- **esbuild Bundling & Source Maps Pipeline (`build/js-bundle.mjs`)**:
  - Integrated `esbuild` for multi-format JavaScript artifact generation, producing pure ESM (`dist/js/boodoo.esm.js`), CommonJS (`dist/js/boodoo.cjs`), and browser UMD (`dist/js/boodoo.js`) bundles with true `.map` source maps.
  - Automated `.d.ts` TypeScript declaration emission directly to `dist/js/boodoo.d.ts` upon build completion.
- **Automated Public API Parity Enforcement (`tests/package-smoke.test.mjs`)**:
  - Added automated test #11 in `tests/package-smoke.test.mjs` strictly asserting export parity across the 45-symbol public API across source entry (`js/boodoo.js`), ESM bundle (`dist/js/boodoo.esm.js`), CommonJS bundle (`dist/js/boodoo.cjs`), and TypeScript declarations (`dist/js/boodoo.d.ts`).
- **Comprehensive Runtime Component Lifecycle Test Suite (`tests/components.test.mjs`)**:
  - Added 282 lines of automated tests verifying:
    - Auto-init idempotency and re-entry protection (`document._boodooAutoInit`).
    - Tooltip native `title` attribute caching, removal during activation, and restoration on `dispose()`.
    - WAI-ARIA radio group semantics, `aria-checked` states, and arrow key navigation for Rating components.
    - DataTable companion expandable detail row (`.data-table-row-detail`) preservation during column sorting and comprehensive `dispose()` listener teardown.
    - Full lifecycle teardowns across `BottomSheet`, `Carousel`, `ChipInput`, `ContextMenu`, `Sidebar`, and `DataTable`.
    - Custom Elements `connectedCallback` re-entry guard.
    - Command Palette scoped shortcut binding (`_bindShortcut` / `_unbindShortcut`) and protocol allowlist navigation.
- **Sass & Less Modular Preprocessor Subpath Exports (`package.json`)**:
  - Exposed modular subpath exports for preprocessors (`./scss`, `./scss/*`, `./less`, `./less/*`), supporting standard package-specifier imports in build tooling without deep relative file paths.
- **Automated Linting & Formatting Tooling (`eslint.config.js`, `.prettierrc`, `.prettierignore`)**:
  - Added ESLint 9 flat configuration covering all maintained ECMAScript modules across `js/`, `bin/`, `build/`, `tokens/`, `react/`, `vue/`, and `react-native/`.
  - Added Prettier configuration with ignore patterns and integrated `npm run lint` and `npm run format` scripts into the CI workflow.

### Changed
- **High-Performance JavaScript Minification & Footprint Reduction (`dist/js/boodoo.min.js`, `README.md`)**:
  - Replaced legacy regex minification with industrial-grade `esbuild` syntax lowering and identifier mangling.
  - Reduced production minified bundle `dist/js/boodoo.min.js` from ~179 KB to ~113 KB (~27.1 KB gzip / ~23.4 KB brotli), achieving a 35% reduction in production transfer footprint.
  - Updated all performance benchmark tables in `README.md`, `site/src/about/production-readiness.html`, and documentation portals.
- **Unified Late-Load Lifecycle & Data API Architecture (`js/src/base-component.js`, `js/src/*`)**:
  - Enhanced `initDataApi` in `js/src/base-component.js` with SSR-safe checks and fallback when `document.readyState === 'loading'`.
  - Migrated 10 late-loaded interactive components (`ContextMenu`, `DataTable`, `OTP`, `Rating`, `ChipInput`, `ImageCompare`, `FloatingBar`, `PasswordMeter`, `Sidebar`, `TreeView`) to route through `initDataApi`, providing guaranteed auto-initialization in Single Page Applications, dynamic imports, async script injection, and client-side hydration (Next.js, Astro, Vite).
- **TypeScript Declaration Architecture & Clean Export Mapping (`js/boodoo.d.ts`, `react-native/index.d.ts`)**:
  - Refactored `js/boodoo.d.ts` to use internal `declare class` declarations paired with a single consolidated named `export { ... }` block, eliminating duplicate export collisions in TypeScript consumers and bundlers.
  - Refined React Native component prop interfaces and type definitions in `react-native/index.d.ts`.
- **Headless Module Resolution Hardening (`package.json`)**:
  - Hardened headless subpath exports (`./react`, `./vue`, `./react-native`) as ESM-only entry points with dedicated TypeScript declarations, removing invalid CJS fallback conditions.
  - Streamlined `sideEffects` whitelist strictly to stylesheets (`*.css`, `*.scss`, `*.less`), guaranteeing tree-shaking purity for consumer bundlers.
- **Preprocessor Tooling & Build Modernization (`package.json`, `less/_root.less`)**:
  - Replaced ad-hoc network-fetching `npx` Less runner in `css:less` with local `lessc` executable matching devDependency `less ^4.9.0`.
  - Eliminated Less 4.9.0 preprocessor variable deprecation warnings in `less/_root.less`.
- **Documentation & Brand Consistency Synchronization (`site/src/about/overview.html`, `site/src/about/brand.html`, `site/archives/archives.json`)**:
  - Synchronized component inventory figures across documentation and branding to the verified 50+ built-in components and 150+ utility classes standard.
  - Updated official brand guidelines, color palettes, vector asset previews, and downloadable archive configurations.

### Fixed
- **Component Lifecycle Teardown & Event Listener Cleanup (Zero Memory Leaks)**:
  - **`BottomSheet` (`js/src/bottom-sheet.js`)**: Implemented complete `dispose()` override unbinding document `keydown`, window `touchmove`/`touchend`, window `mousemove`/`mouseup`, and touchstart/mousedown handlers, clearing internal element references.
  - **`Carousel` (`js/src/carousel.js`)**: Implemented comprehensive `dispose()` override clearing pending slide animation timeouts (`_slideTimeout`), interval cycles, indicator click listeners, previous/next control handlers, hover mouseenter/mouseleave listeners, keyboard navigation, and touch swipe handlers.
  - **`DataTable` (`js/src/data-table.js`)**: Implemented full `dispose()` override detaching column header sort listeners, select-all checkbox change listeners, table click and change delegation handlers, and nulling table element references.
  - **`ChipInput` (`js/src/chip-input.js`)**: Implemented `dispose()` override unbinding input keydown, blur, and container click handlers, nulling element references.
  - **`Sidebar` (`js/src/sidebar.js`)**: Implemented `dispose()` override removing collapse toggles, backdrop elements, window resize listeners, and resetting body classes.
  - **`ContextMenu` (`js/src/context-menu.js`)**: Implemented `dispose()` override unbinding contextmenu trigger listeners and document click dismiss handlers; scoped fallback menu resolution (`querySelector` / `closest`) with console warning for unresolved targets.
  - **`Offcanvas` (`js/src/offcanvas.js`)**: Cleared pending transition timeouts (`_showTimeout`) in `dispose()` and added element existence guards inside `emulateTransitionEnd` callbacks to prevent modifying disposed instances.
- **DataTable Detail Row Preservation During Column Sorting (`js/src/data-table.js`)**:
  - Resolved bug where sorting tabular data displaced or orphaned expandable detail rows (`.data-table-row-detail`). The sorting algorithm now captures companion detail rows and appends them immediately following their parent row during DOM reordering.
- **Tooltip Original Title Caching & Restoration (`js/src/tooltip.js`)**:
  - Fixed native browser tooltip collision by caching the original `title` attribute in `_originalTitle` and stripping `title` from the DOM element during tooltip activation, then cleanly restoring the attribute upon component `dispose()`.
- **Rating Component WCAG 2.2 AA Accessibility & Roving Focus (`js/src/rating.js`)**:
  - Fixed missing accessible semantics: added `role="radiogroup"` to the container, `role="radio"` and `aria-checked` to individual stars, and roving tabindex (`tabindex="0"` on the active star, `-1` on inactive stars).
  - Added full keyboard control supporting `ArrowRight` / `ArrowUp` to increment rating and `ArrowLeft` / `ArrowDown` to decrement rating with boundary clamping and live event emission.
- **Command Palette Shortcut Leak & Safe Navigation Scheme Allowlist (`js/src/command-palette.js`)**:
  - Fixed unconstrained global shortcut listener that hijacked `Ctrl+K`/`Cmd+K` unconditionally on script load. Replaced with instance-level named handlers (`_bindShortcut` / `_unbindShortcut`) managed through explicit initialization.
  - Added protocol validation allowlisting safe schemes (`https:`, `http:`, `/`, `#`, `mailto:`) before mutating `window.location`, preventing unsafe `javascript:` execution.
- **Custom Elements Double-Initialization Prevention (`js/src/custom-elements.js`)**:
  - Added re-entry guard (`this._initialized`) inside `connectedCallback()` across custom web components to prevent redundant re-initialization when elements are moved or reattached within the DOM.
- **Scrollspy `aria-current` Deactivation Bug (`js/src/scrollspy.js`)**:
  - Replaced invalid `setAttribute('aria-current', null)` (which serialized as the string `"null"`, leaving the attribute active) with standard `removeAttribute('aria-current')`.
- **Global Runtime Auto-Init Idempotency Guard (`js/boodoo.js`, `js/src/base-component.js`)**:
  - Guarded `autoInit()` with `document._boodooAutoInit` to prevent duplicate global document listener registrations when the script bundle is re-evaluated or included multiple times.
  - Added `typeof document.addEventListener === 'function'` check in `initDataApi` for SSR and synthetic test environments.
- **Screen-Reader Live Region Alert Role (`js/src/a11y.js`)**:
  - Updated `a11y.announce` assertive announcements to set `role="alert"` while retaining `role="status"` for polite announcements, ensuring immediate screen-reader invocation.
- **Dead Code and Build Artifact Cleanup (`js/src/carousel.js`, `js/boodoo.js`)**:
  - Removed obsolete empty global click listener in `carousel.js` and redundant `base-component.js` import in `boodoo.js`.
  - Pruned root stray artifacts (`test-out.css.map`, `scratch/modularize-less.mjs`) and untracked generated `site/docs/` from git.

### Security
- **Publishing & CDN Credential Protection (`build/cdn-upload.mjs`)**:
  - Removed committed fallback API credentials, enforcing mandatory `CDN_APP_ID` and `CDN_APP_SECRET` environment variables with fail-fast validation in release automation.
- **CI Least-Privilege Hardening (`.github/workflows/ci.yml`)**:
  - Enforced explicit top-level `permissions: { contents: read }` across GitHub Actions workflows, adhering to the principle of least privilege for the default `GITHUB_TOKEN`.
- **Safe HTML Entity Encoding & Popover XSS Hardening (`js/src/util.js`, `js/src/tooltip.js`)**:
  - Hardened `sanitizeHtml` to perform strict meta-character entity encoding (`&`, `<`, `>`, `"`, `'`), eliminating CodeQL alerts regarding multi-character sanitization bypasses.
  - Hardened `Popover.prototype.setContent` to sanitize HTML content prior to DOM insertion.
- **Documentation Search Safe Relative Navigation (`site/assets/search.js`)**:
  - Refactored documentation search modal results from dynamic `onclick` mutations of `window.location.href` to semantic, accessible `<a>` elements with verified relative path attributes.

## [1.2.4] - 2026-11-01

### Added
- **Official Haticons Suite Adoption (`site/`, `scss/_helpers.scss`, `less/_helpers.less`, `README.md`)**:
  - Adopted Haticons as the official icon toolkit companion for Boodoo, providing 569+ pixel-crafted, high-fidelity vector icons with zero external runtime dependencies.
  - Embedded official Haticons stylesheet CDN (`https://cdn.jsdelivr.net/npm/haticons@1.0.7/dist/css/haticons.min.css`) and font preloads across documentation layout, landing page, and starters.
  - Enhanced SCSS (`scss/_helpers.scss`) and LESS (`less/_helpers.less`) with automatic styling support for `hi-*` font icon classes (`line-height: 1`, `font-style: normal`) via `.icon` prefix and child selectors.
  - Added `.alert-icon` flex layout and vertical centering parity in LESS (`less/components/_alerts.less`) mirroring SCSS.
- **Dedicated Icons Documentation & Interactive Explorer (`site/src/content/icons.html`, `site/docs/content/icons.html`)**:
  - Published comprehensive Icons documentation under Content section (`/docs/content/icons.html`).
  - Built an interactive icon catalog featuring real-time search, category filtering, click-to-copy HTML snippets (`<i class="hi-*"></i>`), SVG markup, and Unicode glyph codes.
  - Documented icon sizing utilities (`icon-xs` through `icon-2xl`), responsive styling, CSS custom property theming (`var(--boodoo-primary)`), and component integration (buttons, badges, alerts, navs).
  - Added `Icons` route with a `New` badge to the documentation navigation tree (`site/data/docs-nav.json`).
- **Modular Test Suite Architecture (`tests/`, `tests/framework.test.mjs`)**:
  - Refactored the monolithic 2,216-line test suite into 6 specialized, decoupled test modules under `tests/`:
    - `tests/css-tokens.test.mjs` (16 tests): SCSS/LESS preprocessor compilation, CSS variable bindings, `@layer` resets, table/pagination theming, theme gray-scale inversion, spacing scale, and token parity.
    - `tests/react-native.test.mjs` (10 tests): Pure native primitives, 13 submodule exports, zero inline styles (`StyleSheet.create()` enforcement), density spacing engine, Paper theme presets, and charts.
    - `tests/components.test.mjs` (10 tests): Modal focus management, Toast, Dropzone, CommandPalette, SpeedDial, WAI-ARIA accessibility suite, safe DOM XSS sanitization, and Chart lifecycle execution.
    - `tests/framework-adapters.test.mjs` (4 tests): Headless React hooks (`useDisclosure`, `useCombobox`, `useAccordion`), Vue composables, CommonJS entry point, and CJS design tokens.
    - `tests/cli.test.mjs` (5 tests): Developer CLI (`boodoo add/migrate/list/help`) and `create-boodoo` project scaffolder across all 10 templates (JS and TS) with complete edge coverage.
    - `tests/site-docs.test.mjs` (3 tests): www-to-non-www redirection rules, 100% canonical URL integrity, legal pages (Privacy & Terms), and official Haticons CDN integration.
  - Updated `tests/framework.test.mjs` as the master test runner and orchestrator that imports all 6 modules, preserving backward compatibility with `npm test` while enabling targeted sub-suite execution (e.g., `node --test tests/cli.test.mjs`).
- **100.00% Code Coverage Achievement (`tests/cli.test.mjs`, `package.json`, `bin/create-boodoo.mjs`)**:
  - Achieved 100.00% line coverage and 100.00% function coverage across all target CLI and runtime code (`bin/boodoo.mjs`, `bin/create-boodoo.mjs`, `tokens/index.js`, and `react-native/paper.js`).
  - Added exhaustive boundary and edge tests for `bin/boodoo.mjs` covering missing argument fallbacks, SCSS-only component injection, non-existent directories, skipped directory paths (`.git`, `node_modules`, `dist`), unknown migration sources, unknown CLI commands, and child process spawn interception.
  - Added exhaustive branch and option coverage for `bin/create-boodoo.mjs` verifying all 10 starter templates in both JavaScript and TypeScript modes, flag parsing (`--ts`, `--js`, alias maps), interactive readline prompts, and existing directory collision handling.
  - Added `/* node:coverage disable/enable */` pragmas to `bin/create-boodoo.mjs` around the direct CLI execution block so functions can be cleanly imported and unit tested without process exits.
  - Updated `"test:coverage"` script in `package.json` to include `bin/create-boodoo.mjs`.
- **Automated Haticons Parity & Integrity Verification (`tests/site-docs.test.mjs`, `tests/css-tokens.test.mjs`)**:
  - Added automated test suite verifying Haticons integration: checks SCSS/LESS compiled `.icon` and `.alert-icon` rules, sizing tokens, documentation route presence, navigation configuration, CDN link integrity, and consistent 569+ icon count across all documentation surfaces.
- **React Native Submodules Syntax & Duplicate Export Validation (`tests/react-native.test.mjs`)**:
  - Added automated test assertion verifying zero duplicate top-level exports and clean declarations across all 13 React Native submodules.
- **React Native Export Deduplication & Bundler Integrity Rule (`.agents/AGENTS.md`)**:
  - Codified architectural standard in `.agents/AGENTS.md` mandating strict export uniqueness and Metro/Hermes compatibility across mobile submodules.

### Security
- **CodeQL & GitHub Code-Scanning Hardening**:
  - **CI Workflow Permissions (`.github/workflows/ci.yml`)**: Explicitly configured top-level `permissions: { contents: read }` to adhere to the principle of least privilege for `GITHUB_TOKEN`.
  - **Safe HTML Sanitization & Popover XSS Hardening (`js/src/util.js`, `js/src/tooltip.js`)**: Added zero-dependency `sanitizeHtml` utility with recursive tag stripping and event-handler sanitization; hardened `Popover.prototype.setContent` to sanitize HTML content before DOM insertion and enhanced `dispose()` to deregister all event listeners.
  - **Documentation Search Safe Navigation (`site/assets/search.js`, `site/docs/assets/search.js`)**: Refactored search result items to render as semantic, accessible `<a>` links with validated static relative URLs, eliminating dynamic `window.location.href` mutation from untrusted DOM attributes.
  - **Table of Contents Sanitization & Heading Anchors (`build/site-build.mjs`)**: Replaced single-pass regex tag stripping in `renderToc` and `buildPage` with recursive `stripHtml` and HTML entity escaping, eliminating multi-character sanitization bypasses.
  - **URL Verification Test Assertions (`tests/site-docs.test.mjs`)**: Updated Haticons URL checks to assert against full HTML attribute patterns (`href="..."`, `(...)`) rather than ambiguous bare domain substrings.

### Changed
- **Test Runner Orchestration (`tests/framework.test.mjs`, `package.json`)**:
  - Restructured framework testing architecture to compose isolated, decoupled test modules via `import` statements rather than maintaining a monolithic runner, reducing CI debugging friction and test execution overhead.
- **Universal Documentation & Landing Page Icon Modernization (`site/`, `site/src/`, `site/docs/`, `site/examples/`)**:
  - Replaced legacy emoji glyphs and ad-hoc inline SVGs with official semantic Haticons (`<i class="hi-*"></i>`) across all component documentation pages (alerts, KPI cards, sidebar, steppers, timelines, tree-views, dropzones, pickers, electron, platforms, and mobile examples).
  - Enhanced the landing page (`site/index.html`) with a dedicated `#icons` showcase section, interactive search preview, category tags, and instant copy buttons.
  - Added Haticons resource link in the global documentation footer (`site/layout.html`).
- **Template & Starter Modernization (`bin/create-boodoo.mjs`, `site/examples/starters/`)**:
  - Updated Electron and web starters generated by `create-boodoo` to embed the official Haticons stylesheet CDN and use modern semantic icon classes (`hi-chart`, `hi-folder`, `hi-settings`, `hi-home`, `hi-close`).
  - Updated mobile starter documentation and dependencies in `site/examples/starters/react-native-mobile/README.md`.
- **Framework & Package Version Alignment**:
  - Bumped latest framework version to v1.2.4 across package manifests (`package.json`, `package-lock.json`), CLI scaffolders (`bin/create-boodoo.mjs`), starters, archive manifests (`site/archives/archives.json`), and the documentation portal.

### Fixed
- **React Native Data Display Metro Bundling Deduplication (`react-native/data-display.js`)**:
  - Removed redundant duplicate component declarations (`EmptyState`, `TimelineItem`, `Timeline`, `StepIndicator`, and `StepperWizard`) appended after `LineChart`.
  - Resolved Metro/Babel bundling error (`SyntaxError: Identifier 'EmptyState' has already been declared`) encountered during Android and iOS Hermes bytecode compilation (`npx expo export`).
- **CLI Direct Execution and Scaffolding Test Isolation (`bin/create-boodoo.mjs`, `bin/boodoo.mjs`)**:
  - Fixed premature process termination in test environments by isolating direct CLI execution behind Node coverage pragmas in `bin/create-boodoo.mjs` and parameterizing child process spawning in `bin/boodoo.mjs`.
  - Resolved directory collision crashes in `create-boodoo` tests by isolating temporary directory lifecycles.
- **Official Haticons Count Alignment across Documentation (`README.md`, `site/`)**:
  - Aligned all icon count references across `README.md`, documentation pages, and website copy to strictly reflect the official 569+ icons in the Haticons suite.
- **Dropzone File Line Ending Normalization (`js/src/dropzone.js`)**:
  - Normalized line endings and sanitized preview element text interpolation.

---

## [1.2.3] - 2026-10-30

### Added
- **Modular LESS Architecture & 1:1 SCSS Feature Parity (`less/`)**:
  - Restructured the Less preprocessor distribution from a single monolithic file into a fully modular partial architecture mirroring `scss/` 1:1.
  - Core partials: `less/_variables.less`, `less/_mixins.less`, `less/_root.less`, `less/_reboot.less`, `less/_grid.less`, `less/_helpers.less`, `less/_utilities.less`, `less/_animations.less`, and `less/mixins/_utility-api.less`.
  - Content partials: `less/content/` (`_typography.less`, `_images.less`, `_tables.less`, `_figures.less`).
  - Forms partials: `less/forms/` (`_control.less`, `_select.less`, `_layout.less`, `_checks.less`, `_range.less`, `_range-dual.less`, `_input-group.less`, `_floating-labels.less`, `_otp.less`, `_dropzone.less`, `_pickers.less`, `_validation.less`).
  - Components partials: 52 modular partials in `less/components/` encompassing all framework components (accordion, modal, buttons, card, navbar, offcanvas, alerts, badge, dropdown, etc.).
  - Standalone modular subpath entry points: `less/boodoo-grid.less`, `less/boodoo-reboot.less`, `less/boodoo-utilities.less`, and `less/boodoo-animations.less`.
  - Master entry point `less/boodoo.less` cleanly orchestrates all modules with zero syntax deprecations and compiles to `dist/css/boodoo.less.css`.
- **React Native Spacing Customization & Multi-Density Engine (`react-native/`)**:
  - Resolved bloated mobile padding and margins across all React Native primitives (`buttons.js`, `inputs.js`, `surfaces.js`, `lists.js`, `feedback.js`, `data-display.js`, `navigation.js`, `overlays.js`).
  - Added runtime density customization via `setThemeSpacing()` and `createSpacing()` for compact, default, and expansive layouts.
  - Enforced zero inline style literals (`style={{`) with 100% `StyleSheet.create()` encapsulation across all mobile components.
- **create-boodoo TypeScript & JavaScript Starter Scaffolding (`bin/create-boodoo.mjs`)**:
  - Added interactive and CLI flag (`--ts` / `--js`) choice across all 10 starter app templates (Next.js, Vite React, Vue, Svelte, Angular, Astro, Solid, Electron, React Native, HTML5).
- **Server-Side `www` to non-`www` Redirection (`site/.htaccess`, `site/_redirects`)**:
  - Implemented permanent 301 rewrite rules in `.htaccess` and `_redirects` to redirect all incoming `www.*` requests and insecure HTTP traffic directly to canonical non-www `https://boodooframework.com`.
- **Comprehensive Canonical URL & Open Graph Standardization (`site/`, `site/examples/`, `site/404.html`)**:
  - Standardized `<link rel="canonical">` and `<meta property="og:url">` across 100% of website pages (146 deployable routes total: landing page, 404 page, all 129 docs pages, and all 15 example pages).
  - Added full Open Graph metadata and valid canonical tags to all standalone example templates (`album`, `blog`, `checkout`, `cover`, `dashboard`, `features`, `heroes`, `navbar-fixed`, `pricing`, `sign-in`, `starter`, `html-starter`, `react-vite`, `vue-vite`).
  - Updated `build/sitemap-build.mjs` to dynamically index all example pages alongside documentation pages with exact 1:1 canonical parity.
- **Repository Hygiene & Deployment Build Output Exclusion (`.gitignore`)**:
  - Removed the compiled `www/` distribution directory from repository source control and added `www/` to `.gitignore` to keep the codebase lean and free of redundant static build output.
- **Automated Redirection & Canonical Testing (`tests/framework.test.mjs`)**:
  - Added test assertions enforcing 100% canonical URL coverage, non-www canonical format, HTTPS protocol enforcement, and web-server rewrite rules on every build.

### Changed
- **Framework & Package Version Alignment**:
  - Bumped latest framework version to v1.2.3 across package manifests, CLI scaffolders, starters, and documentation site.

---

## [1.2.2] - 2026-10-24

### Added
- **Global Documentation Search Modal (`site/assets/search.js`, `site/layout.html`, `build/site-build.mjs`)**:
  - Implemented an interactive client-side documentation search dialog accessible via `Ctrl+K` / `Cmd+K` keyboard shortcuts or the `/` shortcut key.
  - Category-based filtering across Components, Layout, Forms, Utilities, and Content with real-time keyword matching and title highlighting.
  - Full keyboard navigation with `ArrowUp`, `ArrowDown`, `Enter`, and `Escape` support, plus auto-focus and mobile touch handling.
- **Framework Migration & Adoption Guides**:
  - Added dedicated, comprehensive migration documentation pages for developers transitioning to Boodoo:
    - [Migrate from Bootstrap](site/src/about/migrate-from-bootstrap.html) (`site/src/about/migrate-from-bootstrap.html`): Direct mapping of grid, utility classes, buttons, modals, and responsive breakpoints.
    - [Migrate from Tailwind CSS](site/src/about/migrate-from-tailwind.html) (`site/src/about/migrate-from-tailwind.html`): Class translation table, design token binding comparison, and zero-build workflow benefits.
    - [Migrate from React Native Paper](site/src/about/migrate-from-react-native-paper.html) (`site/src/about/migrate-from-react-native-paper.html`): Mobile primitive mapping, pure native architecture, and cross-platform token sharing.
- **Reproducible Performance & Compression Benchmarks (`site/src/about/production-readiness.html`)**:
  - Added independent benchmark verification snippets and updated asset breakdown tables with verified Gzip and Brotli compression metrics across standalone stylesheets (`boodoo-grid`, `boodoo-reboot`, `boodoo-animations`, `boodoo.min.js`).

### Changed
- **Documentation Build Pipeline Optimization**:
  - Hoisted title map construction, compiled asset size calculations, and CDN archive URL resolution outside per-page loop in `build/site-build.mjs`, dramatically accelerating full docs generation to sub-second execution.
  - Dynamically injected active search index catalog generation directly into the site build artifact pipeline.
- **Framework & Package Version Alignment**:
  - Bumped latest framework version to v1.2.2 across package manifests, CLI scaffolders, starters, and documentation site.

### Fixed
- **CI Test Suite Peer Dependency Resolution (`.github/workflows/ci.yml`)**:
  - Ensured automated installation of optional React and Vue peer dependencies before executing package smoke tests in CI environments.
- **Search Catalog Route & Cross-Directory Prefix Resolution**:
  - Fixed relative path calculation in `site/assets/search.js` so documentation links resolve reliably across root, nested subdirectories, and example pages.

---

## [1.2.1] - 2026-10-21

### Added
- **Native Zero-Dependency Chart Component (`js/src/chart.js`, `scss/components/_chart.scss`, `less/boodoo.less`, `dist/`)**:
  - Ultra-lightweight data visualizations inspired by Chart.js with **zero external dependencies**.
  - Supports **Bar Charts**, **Continuous Line Charts**, **Donut Charts**, and **Pie Charts**.
  - Responsive canvas scaling with high-DPI (Retina) device pixel ratio awareness.
  - Interactive hover tooltips with automatic dark mode awareness and token bindings.
  - Direct integration with Boodoo theme color tokens (`--boodoo-primary`, `--boodoo-info`, `--boodoo-success`, `--boodoo-warning`, `--boodoo-danger`, `--boodoo-secondary`).
  - TypeScript definitions added to `js/boodoo.d.ts` and emitted into `dist/js/boodoo.d.ts`.
- **Pure React Native Chart Suite (`react-native/data-display.js`, `react-native/index.js`, `react-native/index.d.ts`)**:
  - `BarChart`: Pure native mobile bar chart with responsive heights and theme palette styling.
  - `DonutChart`: Pure native mobile donut / circular progress stat chart with segment legend.
  - Zero DOM dependencies, complying with Boodoo React Native modular architecture rules.
- **CLI & Documentation Support**:
  - Added `chart` component to `npx boodoo add chart` in `bin/boodoo.mjs`.
  - Added interactive documentation page `site/src/components/chart.html` with real-time rendered examples.
- **Comprehensive Unit & Smoke Tests (`tests/framework.test.mjs`, `tests/package-smoke.test.mjs`)**:
  - Added unit test suite verifying canvas rendering, type transitions (bar, line, donut), hover hit testing, and lifecycle `dispose()` cleanup.
  - Added package smoke assertions verifying `Chart` constructor availability across CommonJS, ESM, and TypeScript declaration bundles.
  - Upgraded test suite coverage to 37 passed tests.

### Changed
- **Consistent Brand Logo Identity**:
  - Unified all brand icons, logos, banners, and Open Graph assets with the modern official Boodoo logo across all formats (`svg`, `png` at 16px, 32px, 48px, 64px, 128px, 180px, 192px, 256px, 512px, transparent, and dark variants).
  - Synchronized brand assets across documentation sites, archive distributions, and repository root.
- **NPM Package Health Score Enhancements**:
  - Added `typings` field alias to `package.json` for enhanced compatibility with package health and quality analyzers.
  - Declared `c8` and `@types/node` in `devDependencies` to optimize automated test discovery analyzers.
  - Synchronized `package-lock.json` with active dependencies and verified clean security audit.

### Fixed
- **CodePen Interactive Example Guard (`site/layout.html`)**:
  - Resolved `ReferenceError: boodoo is not defined` when opening documentation examples in CodePen by injecting resilient CDN script tags and attaching a DOMContentLoaded initialization guard.

---

## [1.2.0] - 2026-10-19

### Added
- **Modular Subpath CSS Exports (`package.json`)**:
  - Added dedicated subpath exports for standalone stylesheets: `"./css/grid"`, `"./css/utilities"`, `"./css/reboot"`, and `"./css/animations"` alongside `"./css"`.
  - Enables consumers to import individual modules without loading the full framework stylesheet.
- **Architectural Rules Governance (`.agents/AGENTS.md`)**:
  - Enforced **Package Hygiene & Tarball Purity Rule**: Verified absence of stray build artifacts in `dist/css` and confirmed exclusion of internal test suites from published tarball.
  - Enforced **Modular Subpath CSS Exports Rule**: Standardized first-class subpath imports for modular stylesheets.
  - Enforced **Adaptive Spacing Scale Integrity Rule**: Codified adaptive spacer token overrides without mutating core framework step proportions.
- **Dynamic CSS Custom Property Theming for Alerts (`scss/components/_alerts.scss`, `less/boodoo.less`)**:
  - Upgraded alerts across SCSS and Less to dynamic CSS custom properties (`var(--boodoo-primary-text-emphasis, ...)`, `var(--boodoo-primary-bg-subtle, ...)`, `var(--boodoo-primary-border-subtle, ...)`) with backward-compatible fallbacks.
  - Full parity implemented across all 8 theme color variants (`primary`, `secondary`, `success`, `info`, `warning`, `danger`, `light`, `dark`).
- **Package Hygiene & Smoke Assertions (`tests/package-smoke.test.mjs`)**:
  - Added automated CI assertions verifying all modular CSS subpath exports resolve on disk.
  - Added verification that `dist/css/test_out.css` does not exist and `tests/` is excluded from `package.json` `files`.
  - Added automated tests verifying alert variables consume dynamic CSS custom properties.

### Changed
- **Package Distribution Optimization**:
  - Pruned `tests/` from `package.json` `files` array to ensure a pure, minimal distribution tarball.
  - Updated CLI scaffolder version to `1.2.0` in `bin/create-boodoo.mjs`.

---

## [1.1.9] - 2026-10-19

### Added
- **Advanced Components Suite (`scss/components/_advanced-components.scss`, `less/boodoo.less`, `js/src/advanced-components.js`, `dist/`)**:
  - **Chat Message Bubble & Streaming AI Container (`.chat-thread`, `.chat-bubble`, `.ai-stream`, `.ai-cursor`)**: Generative AI messaging container with incoming/outgoing bubbles, sender metadata, and animated stream cursor.
  - **Filter Bar & Dimension Query Builder (`.filter-bar`, `.filter-pill`, `FilterBar`)**: Multi-dimensional search and tag filter bar with active/removable pills, reset triggers, and event callbacks.
  - **Kanban / Pipeline Board (`.kanban-board`, `.kanban-column`, `.kanban-card`)**: Responsive multi-stage pipeline and task workflow board with column badges and priority chips.
  - **Bento Grid Layout Presets (`.bento-grid`, `.bento-item`, `.bento-col-span-*`, `.bento-row-span-*`)**: Dynamic CSS Grid dashboard layout system for modern SaaS apps and KPI presentations.
  - **Transfer List / Dual Listbox (`.transfer-list`, `.transfer-panel`, `.transfer-controls`, `TransferList`)**: Dual listbox selector for bidirectional item transfer with selection toggling and counter badges.
  - **Audio Player Widget (`.audio-player`, `.audio-controls`, `.audio-waveform`, `.audio-wave-bar`)**: Media playback widget with interactive simulated waveform bars and elapsed time trackers.
  - **Color Picker Popover (`.color-picker`, `.color-swatch-grid`, `.color-swatch`, `ColorPicker`)**: Compact swatch palette and hex color picker with dynamic color updates.
  - **Scroll-to-Top Floating Button (`.back-to-top`, `BackToTop`)**: Viewport-aware scroll button with smooth deceleration back to top.
- **Production Readiness & Enterprise Governance (Review Implementation)**:
  - **Security Policy (`SECURITY.md`)**: Documented supported release windows, private reporting process (`boodoo@pebblebenders.com`), SLAs, and security design principles (DOM XSS prevention, protocol allowlist, zero runtime dependencies).
  - **Contribution Standards & 14-Point Quality Checklist (`CONTRIBUTING.md`)**: Published the 14-point production component quality checklist across API & behavior, accessibility (WCAG 2.2 AA target), engineering safety, and multi-platform release criteria.
  - **Automated Package Artifact Smoke Test (`tests/package-smoke.test.mjs`)**: Verified all package exports, CommonJS and ESM bundles, TypeScript definitions, and tokens mapping as a consumer smoke test in CI.
  - **Production Readiness Dashboard (`site/src/about/production-readiness.html`)**: Interactive dashboard with multi-platform compatibility matrix, 14-point quality standards, exact verified bundle measurements, and Pebble Benders enterprise advisory support.
  - **Positioning & Comparison Balance**: Reframed framework positioning to *"One design system. Multiple platforms. No unnecessary lock-in."* across `site/index.html`, `site/src/about/vs-bootstrap.html`, and `site/src/about/vs-tailwind.html`.
- **Architectural Framework Governance Rules (`.agents/AGENTS.md`)**:
  - Enforced permanent framework rules: **Production Component Quality Checklist Rule (14-Point Standard)**, **Zero Runtime Dependency Guarantee Rule**, **Single Design Token Source of Truth Rule**, and **Cross-Documentation Consistency & Production Parity Rule**.
- **CommonJS Distribution Parity**:
  - Emitted `dist/js/boodoo.cjs` alongside ESM and UMD builds, resolving Yarn & CommonJS consumer import compatibility.
- **React Native Parity**:
  - Added `ChatBubble`, `AIStream`, and `FilterPill` primitives to `react-native/data-display.js` and `react-native/index.js` with TypeScript definitions in `react-native/index.d.ts`.
- **SCSS and LESS Dual Parity**:
  - Full parity implemented across both SCSS (`scss/components/_advanced-components.scss`) and LESS (`less/boodoo.less`).
- **Boodoo CLI**:
  - Registered all 8 new components in `COMPONENT_MAP` within `bin/boodoo.mjs`.
  - Bumped CLI scaffolder version to `1.1.9` in `bin/create-boodoo.mjs`.

---

## [1.1.8] - 2026-10-18

### Added
- **Extended Components Suite (`scss/components/_extended-components.scss`, `less/boodoo.less`, `js/src/*`, `dist/`)**:
  - **Stat / Metric Widget (`.stat-widget`, `.stat-header`, `.stat-value`, `.stat-trend`)**: Modern dashboard metric card with customizable trend pill badges, icon containers, and interactive hover elevation states.
  - **Activity Feed & Notification Center (`.activity-feed`, `.notification-feed`, `.feed-item`, `.unread`)**: Multi-item event stream and alert notification list with avatar slots, unread highlight bars, and action triggers.
  - **Mega Menu Layout (`.mega-menu`, `.mega-menu-panel`, `.mega-menu-grid`)**: Full-width header navigation flyout with multi-column categorised link grids and header sections.
  - **Breadcrumb with Nested Dropdown (`.breadcrumb-item.dropdown`, `.breadcrumb-dropdown-toggle`)**: Contextual breadcrumb navigation supporting inline popover and dropdown menus for hierarchy exploration.
  - **Floating Action Button Dock (`.fab-dock`, `FABDock`)**: Fixed-position expandable multi-action dock with smooth stagger pop-in micro-animations, keyboard ESC navigation, and click-outside dismissal.
  - **Fullscreen Immersive Dialog (`.dialog-fullscreen`, `DialogFullscreen`)**: Native mobile-style and desktop full-viewport modal dialogs with smooth sliding entrance, body scroll lock, and ESC key handling.
  - **Guided Tour / Product Walkthrough (`.tour-popover`, `Tour`)**: Interactive step-by-step onboarding walkthroughs with target highlighting, step indicators, progress dots, and keyboard navigation.
- **React Native Parity**:
  - Exported `StatWidget` primitive in `react-native/surfaces.js` and `react-native/index.js` with pure native primitives and full theme integration.
- **SCSS and LESS Dual Parity**:
  - All new component styling primitives implemented across both SCSS (`scss/components/_extended-components.scss`) and LESS (`less/boodoo.less`) with zero syntax errors.
- **CLI & TypeScript Declarations**:
  - Registered components in Boodoo CLI (`npx boodoo add stat-widget`, `npx boodoo add fab-dock`, etc.).
  - Added comprehensive TypeScript definitions (`FABDock`, `DialogFullscreen`, `Tour`) in `js/boodoo.d.ts` and `dist/js/boodoo.d.ts`.

---

## [1.1.7] - 2026-10-18

### Added
- **Modern UI Component Suite (`scss/components/_modern-components.scss`, `less/boodoo.less`, `js/src/*`, `dist/`)**:
  - **Tag / Token Input (`.tag-input`, `.tag-item`, `.tag-remove`, `ChipInput`)**: Interactive multi-token keyboard and mouse tag input with removable chips, backspace navigation, and autocomplete alignment.
  - **Floating Bulk Action Bar (`.floating-bar`, `FloatingBar`)**: Contextual floating action bar anchored to the bottom viewport with transition animations, selected counter bindings, and dismiss actions for bulk data operations.
  - **Image Comparison Slider (`.image-compare`, `ImageCompare`)**: High-performance touch and drag split slider allowing interactive side-by-side or overlaid comparison of images and graphic assets.
  - **Password Strength Meter (`.password-meter`, `PasswordMeter`)**: Real-time password evaluation with dynamic score indicators, strength meters (Weak, Fair, Good, Strong), and custom target bindings.
  - **Diff & Code Comparison Viewer (`.diff-viewer`, `.diff-table`, `.diff-add`, `.diff-del`)**: Monospace code diff layout with distinct line additions, deletions, hunk headers, and gutter line numbering.
  - **Metric Sparkline & Micro-Charts (`.sparkline`, `.sparkline-bar`)**: CSS and SVG micro-trendline and inline bar sparklines for dashboard metrics and KPI cards.
  - **Copy-to-Clipboard Code Snippet Box (`.code-copy-box`, `.code-copy-btn`)**: Dark-themed code presentation box with integrated floating copy button and syntax container.
  - **Mobile Swipe-to-Action List Item (`.swipe-action-item`, `.swipe-action-reveal`)**: Native-feeling touch swipe actions reveal pattern for mobile web applications.
- **SCSS and LESS Dual Preprocessor Parity**:
  - Full functional and selector parity implemented across SCSS and LESS (`less/boodoo.less`) with zero syntax deprecations.
- **TypeScript Definitions (`js/boodoo.d.ts`, `dist/js/boodoo.d.ts`)**:
  - Added full typings for `FloatingBar`, `ImageCompare`, and `PasswordMeter`.

---

## [1.1.6] - 2026-10-18

### Added
- **Headless Vue 3 & Nuxt Composables (`vue/composables.js`, `vue/index.js`, `vue/index.d.ts`, `boodoo/vue`)**:
  - Implemented declarative Vue 3 / Nuxt composables mirroring `boodoo/react`:
    - `useDisclosure`: Headless reactive dialog, drawer, and modal state management returning `isOpen`, `open()`, `close()`, `toggle()`, `getTriggerProps()`, and `getDialogProps()`.
    - `useCombobox`: Reactive autocomplete query and keyboard navigation (ArrowUp, ArrowDown, Enter, Escape) with W3C ARIA active-descendant support.
    - `useAccordion`: Single- and multi-panel reactive expand/collapse coordination with `getButtonProps()` and `getPanelProps()`.
  - Added full TypeScript definitions (`vue/index.d.ts`) and configured `./vue` subpath export in `package.json`.
- **Continuous Integration Pipeline & README Status Badges (`.github/workflows/ci.yml`, `README.md`)**:
  - Configured GitHub Actions matrix CI testing against Node.js 20 and 22 LTS on `push` and `pull_request` events.
  - Validates full compilation (`npm run build`) and passes test suites (`npm run test:unit`) with zero regressions.
  - Added official CI status badge, npm version, monthly downloads, and MIT license shields to the README.
- **Native CSS Modern Primitives Polish (`scss/components/_native.scss`, `less/boodoo.less`, `site/src/components/native.html`)**:
  - Expanded and refined native modern web primitives including CSS Anchor Positioning (`anchor()`, `position-anchor`), Scroll-Driven Animations (`animation-timeline`), Container Queries (`@container`), and native Popover/Dialog transitions.
  - Achieved strict feature parity across both SCSS and LESS preprocessor bundles (`less/boodoo.less`).

### Fixed & Enhanced
- **Global Ripple Event Delegation & Affordance (`js/src/ripple.js`, `scss/components/_ripple.scss`, `tests/framework.test.mjs`)**:
  - Enhanced ripple effects to support global pointer delegation on surfaces with `data-boodoo-ripple` or `.has-ripple` across dynamically inserted DOM elements.
  - Ensured explicit cursor and pointer affordances on interactive ripple triggers.
- **Form Color Swatch Aspect Ratio (`scss/forms/_pickers.scss`, `less/boodoo.less`)**:
  - Fixed color picker swatch items to strictly preserve a 1:1 circular aspect ratio with `border-radius: 50%` and `aspect-ratio: 1 / 1`.
- **Documentation Container Boundaries & Overflow (`site/src/utilities/display.html`, `site/src/components/banner.html`, `site/src/components/toasts.html`, `scss/_animations.scss`)**:
  - Fixed demo container height bounds for stacked toasts, centered announcement pills, and resolved container overflow in display utility previews.
  - Fixed infinite spinning utility class styling and SCSS animation keyframe alignment.
- **Build Pipeline Script Robustness (`package.json`)**:
  - Switched CSS build scripts from `npx --no-install sass` to standard npm binary execution `sass`. This eliminates unexpected npx interactive cancellation during fresh installs and CI pipelines.
- **Scaffolding CLI Alignment (`bin/create-boodoo.mjs`)**:
  - Bumped `create-boodoo` project generator version default to `1.1.6`.
- **Documentation & README Size Tracking**:
  - Aligned static performance table in `README.md` to match actual compiled asset measurements (`502 KB` / `~70 KB` gzip CSS, `~133 KB` / `~25 KB` gzip minified JS, `~145 KB` raw JS).

---

## [1.1.5] - 2026-10-17

### Added
- **Headless React Hooks (`react/hooks.js`, `react/index.js`, `react/index.d.ts`, `boodoo/react`)**:
  - Introduced first-party declarative headless React hooks for seamless integration in Next.js, Remix, Vite, and React tree apps:
    - `useDisclosure`: Declarative modal/dialog/drawer state management with `getTriggerProps()` and `getDialogProps()`.
    - `useCombobox`: Autocomplete filter state, keyboard active-descendant tracking, and ARIA listbox bindings with `getInputProps()`, `getListboxProps()`, and `getOptionProps()`.
    - `useAccordion`: Single- and multi-panel expand/collapse state with `getButtonProps()` and `getPanelProps()`.
  - Added TypeScript declarations (`react/index.d.ts`) and exported via the `"boodoo/react"` package subpath.
- **WAI-ARIA Accessibility & Screen-Reader Suite (`js/src/a11y.js`, `boodoo.a11y`)**:
  - `a11y.announce(message, politeness)`: Screen-reader dynamic announcement via persistent, visually hidden `aria-live="polite"` and `aria-live="assertive"` status regions.
  - `a11y.setRovingTabindex(items, activeIndex)`: W3C roving tabindex coordinator across interactive lists, comboboxes, tree views, and toolbars.
  - `a11y.createFocusTrap(container, options)`: Full keyboard focus trapping for dialogs, modals, and offcanvas with automatic focus return on teardown.
- **WAI-ARIA Patterns on Complex Components (`js/src/combobox.js`, `js/src/tree-view.js`)**:
  - **Combobox**: Updated to W3C ARIA 1.2 Combobox specification (`role="combobox"`, `role="listbox"`, `role="option"`, `aria-autocomplete="list"`, `aria-activedescendant`, `aria-selected`, and `aria-expanded`).
  - **TreeView**: Full WAI-ARIA tree structure (`role="tree"`, `role="treeitem"`, `role="group"`) with arrow-key roving focus and Left/Right arrow expand/collapse keybindings.
- **Competitive Architecture Comparison Matrix (`site/index.html`)**:
  - Added a deep comparison table on the website landing page contrasting Boodoo against Bootstrap 5, Tailwind CSS, Material UI (MUI), and Foundation across 8 architectural metrics.

### Security & Governance
- **Protected Main Branch Rule Enforced (`.agents/AGENTS.md`)**:
  - Enforced a rule prohibiting direct pushes to `main`. All changes must be developed in feature/release branches and merged via Pull Requests.

---

## [1.1.4] - 2026-10-16

### Security
- **Dependabot Security Resolution across Starter Templates (`site/examples/starters/`, `www/examples/starters/`)**:
  - Upgraded Next.js in starters to `^15.5.28` (along with `react` and `react-dom` to `^19.0.0`), resolving critical RCE, SSRF, Cache Poisoning, and DoS vulnerabilities (GHSA-v6wh-96g9-6wx3, CVE-2026-53632, CVE-2026-53633, CVE-2026-53634).
  - Upgraded Vite to `^6.4.4` in `react-vite` and `vue-vite` starters, resolving Windows UNC path NTLM disclosure, path traversal in optimized deps `.map` handling, and `server.fs.deny` bypass vulnerabilities.
  - Closed all 58 repository Dependabot security alerts.
- **Public API XSS Vulnerability Elimination (`js/src/util.js`, `js/boodoo.js`, `js/src/chip-input.js`, `js/src/command-palette.js`, `js/src/dropzone.js`, `js/src/tooltip.js`)**:
  - Implemented lightweight, dependency-free `escapeHtml(str)` utility to entity-encode untrusted characters (`&`, `<`, `>`, `"`, `'`).
  - **Toast (`boodoo.toast`)**: Sanitized both `title` and `message` strings before DOM rendering.
  - **Chip Input (`ChipInput.addChip`)**: Switched from vulnerable `innerHTML` interpolation to safe DOM element creation using `labelSpan.textContent = text`.
  - **Command Palette (`CommandPalette._renderResults`, `CommandPalette._handleSelect`)**: Escaped all user-supplied search items, titles, and keyboard shortcuts; added strict URL protocol validation (`https:`, `http:`, `/`, `#`, `mailto:`) preventing `javascript:` protocol execution.
  - **Dropzone (`Dropzone._showPreview`)**: Converted from string interpolation to safe DOM element creation with `img.alt = file.name` and automatic `URL.revokeObjectURL()` resource cleanup.
  - **Popover (`Popover.setContent`)**: Content is now assigned safely via `textContent` by default; only evaluates as HTML if explicit `{ html: true }` configuration is enabled.

### Added
- **Complete TypeScript Declaration Surface (`dist/js/boodoo.d.ts`, `tokens/index.d.ts`, `react-native/index.d.ts`, `package.json`)**:
  - Authored first-class `.d.ts` type definition files across all framework entrypoints.
  - Added root and subpath `"types"` exports in `package.json` for `.`, `./tokens`, and `./react-native`.
  - Added CommonJS token exports (`tokens/index.cjs`) for universal Node.js tooling compatibility.
- **Component-Namespaced Registry (`js/src/base-component.js`)**:
  - Re-architected `BaseComponent` registry to namespace by `Map<ComponentClass, Map<Element, Instance>>`.
  - Multiple components (such as `Tooltip` and `Dropdown`) can now attach to the same DOM element without colliding or overwriting each other.
- **True JS Minification & Dynamic Build Banner (`build/js-bundle.mjs`)**:
  - Added dedicated JavaScript minification stage generating genuine compressed bundles (`boodoo.min.js`) rather than raw duplicates.
  - Dynamically reads framework version from `package.json` for accurate header banners.
- **Behavioral & Security Unit Testing Suite (`tests/framework.test.mjs`)**:
  - Added test suites for `Modal` instance initialization, focus trapping, multi-component isolation, and complete `dispose()` lifecycle clean-up.
  - Added regression test suites validating `escapeHtml`, `ChipInput` DOM safety, `Dropzone` object URL revocation, `CommandPalette` non-intrusive listeners, and `.d.ts` declaration file existence.

### Fixed & Enhanced
- **Interactive Component Lifecycle Teardown (`js/src/modal.js`, `js/src/offcanvas.js`, `js/src/speed-dial.js`, `js/src/command-palette.js`)**:
  - **Modal**: Added `role="dialog"`, `aria-modal="true"`, and full `dispose()` method unbinding Escape and Tab keydown listeners, removing wheel scroll guards, and detaching backdrops.
  - **Offcanvas**: Complete `dispose()` cleaning up keydown and backdrop click listeners.
  - **SpeedDial**: Complete `dispose()` cleaning up document click-outside and keydown triggers.
  - **CommandPalette**: Non-intrusive `Ctrl+K` listener registration that avoids intercepting shortcuts unless initialized or triggered in DOM.
- **Brand Token Unification Across Web and Mobile (`tokens/tokens.json`, `tokens/index.js`, `tokens/index.cjs`, `react-native/theme.js`, `react-native/paper.js`, `scss/_root.scss`, `less/boodoo.less`)**:
  - Unified all token palettes to match the canonical brand scale:
    - Primary: Brand Violet (`#7c3aed`)
    - Secondary: Brand Indigo (`#5b21e6`, replacing cyan `#06b6d4`)
    - Success: `#1c9e50`
    - Danger: `#e11d48`
    - Info: `#0ea5e9`
    - Dark / Base: Deep Indigo (`#17135f`, replacing slate `#0f172a`)
    - Neutrals: Unified Foundation grays (`#f7f8fb` to `#11143d`)
  - Web CSS, React Native themes, and React Native Paper MD3 presets now share an identical system of record.
- **Event Listener Leak Prevention in Dismiss Triggers (`js/src/util.js`)**:
  - Replaced repetitive capturing click listeners in `enableDismissTrigger` with a single delegated document listener managing all dismissible components.
- **CLI Scaffolder Updates (`bin/create-boodoo.mjs`)**:
  - Bumped CLI template dependency pin to `1.1.4`.
  - Replaced deep internal stylesheet imports with canonical `import 'boodoo/css';`.

---

## [1.1.3] - 2026-10-16

### Added
- **Full Modular React Native UI Component Suite (`react-native/`, subpath `boodoo/react-native`)**:
  - Re-architected native mobile framework from a monolithic file into 12 clean, tree-shakeable, dedicated submodules with zero DOM dependencies and 100% pure React Native primitives (`View`, `Text`, `StyleSheet`, `Pressable`, `TextInput`, `Modal`):
    - **`typography.js`** (2 components):
      - `Text`: Universal typography primitive supporting Paper variants (`displayLarge`, `headlineMedium`, `titleLarge`, `bodyMedium`, `labelSmall`), React Native Elements heading flags (`h1`–`h4`), UI Kitten `category` presets, and custom colors.
      - `Heading`: Layout heading component with levels 1 through 6, semantic sizes, and automatic font weight scaling.
    - **`layout.js`** (9 components):
      - `Box`: Fundamental layout container with theme-aware padding, margin, surface colors, borders, and rounded corners.
      - `HStack` / `XStack`: Horizontal flex container with customizable child spacing gap, alignment, and flex-wrap.
      - `VStack` / `YStack`: Vertical flex layout stack supporting configurable child element spacing.
      - `Center`: Centering flexbox wrapper aligning items along both axes.
      - `ZStack`: Absolute-positioned depth stacking container for overlays, floating badges, and hero elements.
      - `Pressable`: Interactive responsive touch wrapper with opacity feedback and theme-driven states.
      - `Grid`: Multi-column native layout grid primitive with column count configuration and gutters.
    - **`buttons.js`** (5 components):
      - `Button`: Cross-platform button compatible with React Native Paper (`mode="contained|outlined|text|elevated"`), RNE UI (`title`, `type="solid|outline|clear"`), UI Kitten (`status="primary|success|warning|danger|info"`), and Wix UI Lib, with loading spinner and disabled states.
      - `ButtonGroup`: Multi-segment button array for option selection with active highlights.
      - `IconButton`: Circular or rounded touchable icon trigger with custom background tints.
      - `FAB`: Floating Action Button supporting extended labels, surface elevation, and fixed screen positioning.
      - `SegmentedButtons`: iOS and Material segmented pill selector with mutually exclusive or multi-toggle states.
    - **`surfaces.js`** (6 components):
      - `Card`: Content card with optional subcomponents (`Card.Content`, `Card.Cover`, `Card.Actions`, `Card.Title`) and hover/press feedback.
      - `Surface`: Elevated surface container consuming theme elevation tokens and dark-mode surface inverters.
      - `Divider` / `Separator`: Horizontal and vertical hairline dividers supporting inset margins and subhead labels.
      - `PricingCard`: RNE UI-inspired subscription tier card with price tags, feature bullet lists, and CTA triggers.
      - `Tile`: Image-backed content tile with overlay captions and touch callbacks.
    - **`inputs.js`** (20 components):
      - `TextInput` / `Input` / `TextField`: Cross-platform text entry supporting Paper outlined/flat modes, RNE UI error messages, icons, left/right accessories, and disabled states.
      - `Textarea` / `TextArea`: Multi-line text field with min-height constraints and scroll handling.
      - `Searchbar` / `SearchBar`: Search input with clear button, debounced query handling, and search icon slot.
      - `HelperText`: Sub-field validation and instructional micro-copy supporting error and info modes.
      - `Checkbox` / `CheckBox`: Material and agnostic checkbox toggle with checked, unchecked, and indeterminate icons.
      - `RadioButton` / `Radio` / `RadioGroup`: Mutual exclusion option groups with accessible selection events.
      - `Switch` / `Toggle`: Platform-native toggle switch with theme color bindings.
      - `Slider`: Range slider with thumb interaction, step intervals, and min/max limits.
      - `Stepper`: Numeric step increment/decrement control with tactile touch buttons.
      - `Select` / `Picker`: Native dropdown selector supporting modal picker dialogs and option lists.
      - `ToggleButton`: Standalone binary toggle button with selected styling.
    - **`data-display.js`** (3 components):
      - `Chip`: Compact interactive token with avatar slots, close triggers, and selected pills.
      - `Badge`: Notification and status badge supporting numerical counters and dot indicators.
      - `Avatar`: User avatar supporting image URIs (`Avatar.Image`), initials text (`Avatar.Text`), and icons (`Avatar.Icon`).
    - **`feedback.js`** (9 components):
      - `ActivityIndicator` / `Spinner`: Animated loading indicators with theme color mapping and size controls.
      - `ProgressBar` / `Progress`: Linear meter bar with indeterminate and determinate percentage values.
      - `Skeleton`: Content placeholder shimmer loader for cards, text blocks, and avatars.
      - `Alert`: Semantic alert banner supporting `info`, `success`, `warning`, and `danger` variants.
      - `Banner`: Collapsible top banner with action triggers and illustration slot.
      - `Toast` / `Snackbar`: Ephemeral bottom notification with dismiss button and timer autohide.
    - **`lists.js`** (4 components):
      - `List`: Grouped list container with section titles (`List.Section`, `List.Subheader`).
      - `ListItem`: Flexible row component with left icon/avatar, title, subtitle, right accessory, and accordion support (`List.Accordion`).
      - `DataTable` / `Table`: Native tabular data layout supporting `DataTable.Header`, `DataTable.Row`, `DataTable.Cell`, and `DataTable.Pagination`.
    - **`navigation.js`** (7 components):
      - `Appbar` / `Header`: Top screen bar with title, back navigation action (`Appbar.BackAction`), and action icons (`Appbar.Action`).
      - `TopNavigation`: UI Kitten-style header layout with accessory slots.
      - `Drawer`: Slide-over navigation panel with section links and user profile slots.
      - `BottomNavigation`: Mobile bottom tab bar with icon, active indicator pill, and badge notifications.
      - `Tabs`: Scrollable or fixed horizontal tab strips for view switching.
      - `PageControl`: Carousel and onboarding pagination dot indicator.
    - **`overlays.js`** (13 components):
      - `Dialog` / `AlertDialog`: Accessible modal alerts with title, body content, and action confirmations.
      - `Modal` / `Overlay`: Fullscreen or centered overlay dialogs with backdrop dimming and dismiss callbacks.
      - `BottomSheet` / `Actionsheet` / `ActionSheet` / `Sheet`: Bottom-docked sliding sheet with swipe-to-dismiss gesture support and drag handles.
      - `Menu`: Contextual anchor-positioned popup list.
      - `Popover`: Anchored floating callout balloon with arrow indicator.
      - `Tooltip`: Hover/long-press micro-copy helper bubble.
      - `Portal`: Host-agnostic React portal layer for rendering overlays outside parent hierarchy.
      - `TouchableRipple`: Material Design ink ripple touch feedback container.
    - **`theme.js`** & **`paper.js`**:
      - `BoodooProvider`, `useTheme`, `defaultLightTheme`, and `defaultDarkTheme` context providers.
      - `boodooPaperLightTheme` and `boodooPaperDarkTheme` Material Design 3 (MD3) preset adapters directly consumable by React Native Paper's `<PaperProvider theme={boodooPaperLightTheme}>`.
- **Enterprise Application Shell & Layout Utilities (`scss/_helpers.scss`, `less/boodoo.less`)**:
  - `.shell-header`: Sticky top bar with `var(--boodoo-zindex-sticky, 1020)` z-index mapping, body background, and subtle border.
  - `.shell-sidebar`: Full viewport-height (`100vh`) scrolling navigation sidebar.
  - `.shell-pad`, `.shell-pad-sm`, `.shell-pad-lg`: Responsive internal shell padding scale for dashboards.
  - `.bg-login-gradient`: Multi-stop diagonal mesh gradient for login, onboarding, and auth screens.
  - `.bg-hero-gradient`: Top-radial spotlight ambient gradient for landing pages and marketing banners.
  - `.feature-card`: Interactive elevated feature card with hover translateY lift, border-color transition, and dynamic shadow.
  - `.form-section`, `.form-section-title`, `.form-section-desc`: Grouped card wrappers for enterprise multi-step forms.
- **Responsive CSS Grid Auto Columns & Layout Templates (`scss/_grid.scss`, `less/boodoo.less`)**:
  - Gutter Bridge: Added full `--boodoo-gutter-x` and `--boodoo-gutter-y` support across `.grid` containers.
  - Auto-Fit & Auto-Fill utilities: `.grid-auto-fill`, `.grid-auto-fit`, `.grid-auto-fill-sm/md/lg`, `.grid-auto-fit-sm/md/lg` allowing dynamic card grids without media query boilerplate.
  - Enterprise Grid Templates: `.grid-cols-tier` (pricing columns), `.grid-cols-search` (filter bar layouts), `.grid-cols-line` (key-value audit logs), `.grid-cols-simulation` (data telemetry layouts).
- **SaaS Role Badges & Navigation Active Bar (`scss/components/_badge.scss`, `scss/components/_nav.scss`, `less/boodoo.less`)**:
  - 8 Semantic Role Badges: Added `.badge-role-admin`, `.badge-role-member`, `.badge-role-viewer`, `.badge-role-owner`, `.badge-role-billing`, `.badge-role-guest`, `.badge-role-developer`, and `.badge-role-security` with soft tint backgrounds and themed text.
  - Navigation Active Bars: Added `.nav-active-bar` with `.nav-active-bar-start` (vertical sidebar 3px indicator line) and `.nav-active-bar-bottom` (horizontal tab underline).
  - Max-Height Table Scrolling: Added `.table-scroll-max` paired with `.table-scroll-sm` (240px), `.table-scroll-md` (380px), `.table-scroll-lg` (520px), and `.table-scroll-xl` (680px).
- **Dynamic CodePen Snippet Landing Logic (`site/layout.html`)**:
  - Enhanced CodePen integration to automatically land users in the appropriate editor panel based on the code type:
    - Pure JavaScript snippets open directly in the **JS editor** (`editors: '001'`).
    - CSS/Sass snippets open directly in the **CSS editor** (`editors: '010'`).
    - HTML and component templates open directly in the **HTML editor** (`editors: '100'`).

### Fixed
- **Standard Cross-Browser `appearance` Property (`scss/_reboot.scss`, `less/boodoo.less`)**:
  - Fixed vendor-prefix compliance by adding standard `appearance: none;` alongside `-webkit-appearance: none;` across search cancel buttons and form decoration resets.
- **Dark Mode Gray Scale Step Flattening Defect (`scss/_root.scss`, `less/boodoo.less`)**:
  - Fixed dark mode gray scale mapping where `--boodoo-gray-800` previously flattened into the same value as `--boodoo-gray-900`.
  - Inverted `--boodoo-gray-800` to `#ececf4` (light gray-200) and `--boodoo-gray-900` to `#f7f8fb` (light gray-100) across both `@media (prefers-color-scheme: dark)` and `[data-boodoo-theme="dark"]`.
- **Runtime CSS Custom Property Theming Across Components (`scss/components/*`, `less/boodoo.less`)**:
  - Replaced compile-time hardcoded Sass color literals with runtime dynamic custom property bindings:
    - `.avatar`: Binds `--boodoo-avatar-bg` to `var(--boodoo-primary)` and `--boodoo-avatar-color` to `var(--boodoo-white)`.
    - `.badge`: Binds `background-color` to `var(--boodoo-primary)`, soft badges bind to `var(--boodoo-primary-subtle)`, and outline borders consume `var(--boodoo-primary)`.
    - `.card-clickable`: Hover borders dynamically bind to `var(--boodoo-primary)`.
    - `.nav`: Active links and pills dynamically bind to `var(--boodoo-primary)`.
    - `.dropdown-item.active`: Dynamically binds to `var(--boodoo-dropdown-link-active-bg, var(--boodoo-primary))`.
    - `.navbar-nav .nav-link.active`: Dynamically binds to `var(--boodoo-primary)`.
- **Dynamic CSS Custom Properties for Utilities, Links, Headings, and Solid Buttons (`scss/_maps.scss`, `scss/_reboot.scss`, `scss/components/_buttons.scss`)**:
  - `.text-primary` and `.bg-primary` compile to `var(--boodoo-primary) !important;`.
  - `.text-muted` compiles to `var(--boodoo-text-muted, var(--boodoo-gray-600, #6c757d)) !important;`.
  - `a` hyperlinks consume `var(--boodoo-link-color)` and `var(--boodoo-link-hover-color)`.
  - Headings `h1`–`h6` consume `var(--boodoo-heading-color)` and `var(--boodoo-h1-font-size)` through `var(--boodoo-h6-font-size)`.
  - Solid `.btn-primary` and palette variants bind `--boodoo-btn-bg` and `--boodoo-btn-border` to `var(--boodoo-#{$name})` using `color-mix(...)` for hover and active state transitions.
- **Sticky Helpers Sticky Z-Index Flexibility (`scss/_helpers.scss`, `scss/_utilities.scss`, `less/boodoo.less`)**:
  - `.sticky-top`, `.sticky-bottom`, and `.sticky-lg-top` now bind to `var(--boodoo-zindex-sticky, 1020)` for flexible stacking context control.
- **Spacing Scale Documentation & Token Alignment (`CHANGELOG.md`, `tokens/tokens.json`, `tests/framework.test.mjs`)**:
  - Corrected changelog discrepancies to accurately reflect the actual compiled generous modern spacing scale (`0 = 0`, `0.5 = 8px`, `1 = 20px`, `2 = 36px`, `3 = 52px`, `4 = 68px`, `5 = 84px`) while providing `createSpacing()` for Bootstrap 4/8/16/24/48px density.

---

## [1.1.2] - 2026-10-16

### Added
- **New Component: Dock / App Shelf (`.dock`, `scss/components/_dock.scss`, `less/boodoo.less`)**:
  - macOS & iPadOS-inspired floating app shelf and persistent bottom navigation bar.
  - Features glassmorphism background (`backdrop-filter: blur(...)`), customizable icon magnification effects, active app dot indicators (`.dock-dot`), badge support, separator dividers (`.dock-divider`), and positioning variants (`.dock-bottom`, `.dock-top`, `.dock-start`, `.dock-end`).
  - Fully responsive with auto-scrolling overflow on narrow viewports.
  - Published comprehensive interactive documentation and code examples in `docs/components/dock.html`.
- **New Component: KPI Stat Card (`.kpi-card`, `scss/components/_kpi-card.scss`, `less/boodoo.less`)**:
  - Dashboard analytics metric card for SaaS, e-commerce, and admin backends.
  - Built-in slots for metric value (`.kpi-value`), label (`.kpi-label`), trend indicator pills (`.kpi-trend.kpi-trend-up`, `.kpi-trend.kpi-trend-down`, `.kpi-trend-neutral`), visual icon wrappers (`.kpi-icon`), and mini progress tracking bars (`.kpi-progress`).
  - Supports variant styles including `.kpi-card-gradient`, `.kpi-card-bordered`, and glassmorphic elevations with full dark mode token adaptation.
  - Published interactive documentation with realistic SaaS dashboard metrics in `docs/components/kpi-card.html`.
- **New Component: AI Prompt & Chat Input (`.ai-prompt`, `scss/components/_ai-prompt.scss`, `less/boodoo.less`)**:
  - Purpose-built conversational input interface for generative AI, LLM assistants, and chat applications.
  - Includes auto-expanding textarea container, action triggers (`.ai-prompt-btn`, `.ai-prompt-btn-stop`), quick suggestion chips/prompts row (`.ai-prompt-chips`), token/character counter (`.ai-prompt-counter`), model selector dropdown slot, and attachment action buttons.
  - Interactive status states: streaming mode (`.ai-prompt-streaming`), focus ring animations, and disabled states.
  - Published interactive documentation in `docs/components/ai-prompt.html`.
- **Full SCSS and LESS Feature & Component Parity (`scss/`, `less/boodoo.less`, `tests/framework.test.mjs`)**:
  - Implemented 100% component parity between SCSS and LESS distributions across all 44 components.
  - Added full LESS implementations for:
    - `.dock` (App shelf / macOS-style floating dock)
    - `.kpi-card` (Dashboard KPI metrics with trend badges and progress indicators)
    - `.ai-prompt` (AI chat inputs, prompt suggestion chips, stop/send action triggers)
    - `.banner` (Dismissible header/footer notification banners)
    - `.bottom-sheet` (Mobile drawer and touch-friendly action sheets)
    - `.chip` (Tag inputs, filter pills, removable badges)
    - `.command-palette` (Search & quick command launcher)
    - `.context-menu` (Right-click popup menus)
    - `.data-table` (Sortable, filterable responsive tables)
    - `.dropzone` (Drag-and-drop file uploaders)
    - `.empty-state` (First-time user & empty search indicators)
    - `.kbd` (Styled keyboard shortcut keys)
    - `.lightbox` (Fullscreen modal media viewports)
    - `.otp-input` (SMS/2FA code verification digit groups)
    - `.rating` (Star and numeric rating indicators)
    - `.segmented-control` (iOS-style switchable pill tabs)
    - `.speed-dial` (Material Floating Action Button menus)
    - `.splitter` (Docking, resizable pane layouts)
    - `.stepper` (Multi-step wizards and checkout trackers)
    - `.timeline` (Chronological activity & audit logs)
    - `.tree-view` (Nested file and organizational hierarchy trees)
  - Established permanent **Dual-Source Feature Parity Rule** in project guidelines (`.agents/AGENTS.md`) enforced via automated unit tests.
- **Documentation Navigation Auto-Focus & Centering (`site/layout.html`, `site/assets/docs.css`)**:
  - On page load and navigation, active sidebar links (`.docs-nav-list li a.active`) automatically calculate their offset and scroll into view (`sidebar.scrollTop`) centered within the visible viewport.
  - Added enhanced active state styling with a 3px primary indicator bar, gradient highlight pill, and `:focus-visible` accessibility rings.
- **Automated Unit Testing & Component Validation Suite (`tests/framework.test.mjs`, `package.json`)**:
  - Added 11 automated test suites covering CSS bundle generation, `@layer` omission, spacing scales, CSS variable color bindings, token parity, accessibility focus rings/reduced motion, React Native exports, and complete SCSS/LESS parity verification.
  - Integrated `npm run test:unit` directly into `npm test`.

### Fixed
- **Material Comparison Floating Button (`site/src/about/vs-material.html`)**:
  - Fixed floating action button escaping the example card on `vs-material.html` by applying `.position-static` to the inline demonstration button.
- **Spacing Scale Architecture & Customization (`scss/_variables.scss`, `site/src/utilities/spacing.html`)**:
  - Documented and validated the default generous modern spacing scale: `0` (0), `0.5` (0.5rem = 8px), `1` (1.25rem = 20px), `2` (2.25rem = 36px), `3` (3.25rem = 52px), `4` (4.25rem = 68px), and `5` (5.25rem = 84px), engineered for comfortable SaaS card and section breathing room.
  - Added comprehensive documentation and developer guides for customizing spacing to a compact Bootstrap scale (`1 = 0.25rem`, `3 = 1rem`, `5 = 3rem`) or any custom density via CSS variables (`--boodoo-spacer-*`), SCSS `$boodoo-spacers`, LESS `@boodoo-spacer`, and `boodoo/tokens` JavaScript / React Native APIs.
- **Dynamic Component CSS Variable Theming & Dark Mode Inversion (`scss/_root.scss`, `scss/content/_tables.scss`, `scss/components/*`)**:
  - Replaced hardcoded compile-time Sass color literals in `.table`, `.btn-outline-*`, `.pagination`, `.list-group`, and `.avatar` with dynamic CSS custom properties (`var(--boodoo-...)`).
  - Dark mode rules (`@media (prefers-color-scheme: dark)` and `[data-boodoo-theme="dark"]`) now dynamically invert the entire gray-scale palette (`--boodoo-gray-100` through `--boodoo-gray-900`) and surface tokens (`--boodoo-light`, `--boodoo-dark`), allowing immediate runtime re-theming across components.
  - Converted table striped and hover background formulas to use CSS `color-mix(...)` driven by CSS custom properties.
  - Refactored `.accordion-button::after` caret icon to use CSS `mask-image` with `var(--boodoo-accordion-icon-color, currentColor)` and active background colors, eliminating static hex color fills.
- **CSS Cascade Layers Specificity Trap Removed (`scss/_root.scss`)**:
  - Removed empty `@layer reset, tokens, components, utilities;` declaration that erroneously caused consumer layered CSS to lose specificity battles against unlayered framework styles.
- **Modular Core CSS Bundle Surface (`scss/boodoo.scss`)**:
  - Excluded uncompiled native platform skins (`@import "components/native";`) from the core framework distribution, keeping the compiled web bundle lean and strictly standard-compliant.

---

## [1.1.1] - 2026-10-13

### Added
- **React Native Mobile Component Suite (`react-native/index.js`, subpath `boodoo/react-native`)**:
  - Pure native mobile components for iOS & Android without DOM dependencies: `BoodooProvider`, `Button`, `Card`, `Badge`, `Text`, `TextInput`, and `useTheme`.
  - Built with pure React Native `StyleSheet` primitives — 0 external packages, zero native linking, Expo Go compatible.
- **React Native Paper Theme Adapter (`react-native/paper.js`, subpath `boodoo/paper`)**:
  - Drop-in MD3 Light and Dark theme presets (`boodooPaperLightTheme`, `boodooPaperDarkTheme`) enabling existing React Native Paper projects to immediately inherit Boodoo's brand aesthetics without migrating components.
- **Universal Design Tokens (`tokens/index.js`, `tokens/tokens.json`, subpath `boodoo/tokens`)**:
  - Exported complete token system (colors, spacing, radii, typography, elevation shadows) as modular JavaScript and JSON constants for cross-platform sharing across Web, Desktop, and Mobile.
- **Complete Framework Migration Suite**:
  - Added dedicated, step-by-step migration guides and class mappings for all major alternatives:
    1. [Migrate from Bootstrap](site/src/about/migrate-from-bootstrap.html)
    2. [Migrate from Tailwind CSS](site/src/about/migrate-from-tailwind.html)
    3. [Migrate from Foundation](site/src/about/migrate-from-foundation.html)
    4. [Migrate from Material Design](site/src/about/migrate-from-material.html)
    5. [Migrate from React Native Paper](site/src/about/migrate-from-react-native-paper.html)
  - Added bidirectional cross-linking between all "vs" comparison pages and migration guides.
- **Expo Mobile Starter Scaffold (`bin/create-boodoo.mjs`)**:
  - Added template 10 (`React Native Mobile (Expo SDK 51 + Boodoo Native UI)`) to `npx create-boodoo`.
- **boodoo vs React Native Paper Guide (`site/src/about/vs-react-native-paper.html`)**:
  - Published comprehensive architectural comparison, performance breakdown, and zero-risk two-phase migration roadmap.
- **React Native Mobile Starter Zip Archive**:
  - Generates standalone `boodoo-react-native-starter.zip` accessible via CDN template variables and downloadable from documentation and starter guides.

---

## [1.1.0] - 2026-10-11

### Added
- **Motion & Animation Utilities (`scss/_animations.scss`)**:
  - Expanded keyframe animation utilities including `.anim-pulse`, `.anim-bounce`, `.anim-ping`, `.anim-spin`, `.anim-fade-in`, `.anim-slide-up`, and transition speed helpers (`.anim-fast`, `.anim-slow`).
  - Added dedicated interactive documentation page (`docs/motion/animations.html`) showcasing animated preview cards, replay controls, duration modifiers, easing functions, and code examples.
- **Announcement Banner Component (`scss/components/_banner.scss`, `js/src/banner.js`)**:
  - New `.banner` component supporting dismissible headers/footers, fixed positioning (`.banner-fixed-top`, `.banner-fixed-bottom`), full color palettes, actions, and auto-dismiss JavaScript integration.
  - Published comprehensive Banner documentation page (`docs/components/banner.html`).
- **Enhanced Dropzone & File Pickers (`js/src/dropzone.js`, `scss/components/_dropzone.scss`)**:
  - Drag-and-drop file upload component with visual feedback, progress indicators, preview thumbnail generation, and multi-file validation.
- **Dynamic Asset Sizing & Remote Archive Architecture**:
  - Replaced hardcoded package and archive download sizes across documentation with dynamic template injection variables.
  - Migrated zip release distribution assets to CDN endpoints (`cdn.jsdelivr.net`) keeping the core repository lightweight.
- **create-boodoo Tech Stack & Version Indicators**:
  - Enhanced `create-boodoo` CLI (`bin/create-boodoo.mjs`) template selection prompt with explicit technology stack versions across all 9 scaffolds:
    1. **HTML5 + Sass Starter**: HTML5, Sass ^1.77.0, Boodoo v1.1.0
    2. **Vite + Vanilla**: Vite ^5.0.0, Vanilla JS, Boodoo v1.1.0
    3. **Next.js / React**: Next.js ^14.2.0, React ^18.3.0, Boodoo v1.1.0
    4. **Electron Desktop App**: Electron ^32.0.0, Node.js, Boodoo v1.1.0
    5. **Angular Starter**: Angular ^18.0.0, TypeScript ~5.4.2, RxJS ~7.8.0, Boodoo v1.1.0
    6. **Cordova & PhoneGap Mobile**: Cordova Hybrid, Mobile WebView, Boodoo v1.1.0
    7. **Meteor.js Full-Stack App**: Meteor.js ^2.0.0, Blaze ReactiveVar, Boodoo v1.1.0
    8. **Photon Desktop UI**: Electron ^32.0.0, Photon UI CSS, Boodoo v1.1.0
    9. **React Native Web**: React ^18.3.0, React Native Web ^0.19.0, Vite ^5.0.0, Boodoo v1.1.0

### Fixed & Improved
- **Code & Template Sanitization**:
  - Audited inline styling and text wrapping across all documentation snippets and component layouts, ensuring strict adherence to semantic typography and framework standards.
- **Documentation & Navigation Consistency**:
  - Refined site navigation indexes, sitemap generation, and cross-framework comparison pages.

---

## [1.0.9] - 2026-10-06

### Added
- **Multi-Platform & Framework Expansion (Angular, Cordova, PhoneGap, Meteor, Photon, React Native)**:
  - **`create-boodoo` Scaffolder Suite**: Expanded `bin/create-boodoo.mjs` to 9 production-ready starter templates:
    1. Vanilla HTML5 + Sass
    2. Vite + Vanilla
    3. Next.js / React
    4. Electron Desktop App
    5. Angular Starter (Standalone Components + Boodoo CSS & scripts)
    6. Cordova & PhoneGap Hybrid Mobile App (`config.xml`, `deviceready` lifecycle, viewport safe-area styling)
    7. Meteor.js Full-Stack App (Reactive templates + Boodoo components)
    8. Photon Desktop UI (Classic macOS & Electron desktop panes, toolbar, segmented buttons, tab bars)
    9. React Native Web (Universal web & mobile architecture)
  - **Photon Native UI Primitives**: Added `.native-photon` styling suite in `scss/components/_native.scss` supporting `.toolbar-header`, `.toolbar-footer`, `.pane-group`, `.pane`, `.pane-sidebar`, `.nav-group`, `.tab-group`, and native macOS/Electron push buttons.
  - **Cordova & PhoneGap Lifecycle Support**: Integrated Cordova/PhoneGap `deviceready` event hook directly into Boodoo JS `autoInit()`.
  - **Platforms & Frameworks Guide**: Published `site/src/getting-started/platforms.html` with step-by-step code samples and configuration for Angular, Cordova/PhoneGap, Meteor, Photon, and React Native Web.
  - **Interactive CodePen Integration**: Added one-click "CodePen" launch buttons beside the "Copy" action for all component and demo documentation code snippets across the website, pre-filling external Boodoo CDN stylesheets and scripts with live runnable HTML/CSS/JS payloads.

---

## [1.0.8] - 2026-09-30

### Added
- **Electron Desktop Application Integration & Scaffolding**:
  - **`create-boodoo` Scaffolder Template**: Added option `4) Electron Desktop App (Cross-Platform Native UI)` to `bin/create-boodoo.mjs`, producing a ready-to-run Electron app with frameless custom titlebars, window controls, IPC event bridge, responsive sidebar, and Boodoo component demo.
  - **Comprehensive Electron Documentation**: Added official guide (`site/src/getting-started/electron.html`) covering setup, frameless window drag mechanics (`-webkit-app-region: drag`), IPC window controls, CSP configurations, and recommended desktop components (Splitter, Command Palette, Native UI tokens, Data Table).
  - **Browser & Runtime Support Expansion**: Documented verified desktop runtime compatibility (Electron, Tauri, WebView2, Capacitor) in `site/src/getting-started/browser-support.html` and `README.md`.

### Fixed
- **Leverage Browser Caching & Static Asset Cache-Control**:
  - Implemented comprehensive `mod_expires` and `mod_headers` directives in `.htaccess`, setting 1-year immutable caching (`max-age=31536000, public, immutable`) for CSS, JS, SVGs, WebP/PNG, icons, and web fonts.
- **Eliminate Render-Blocking Resources & Webfont Load Optimization**:
  - Configured font stylesheet preloading and asynchronous loading (`media="print" onload="this.media='all'"`) with `<noscript>` fallback across all site pages and templates.
  - Retained `&display=swap` to prevent invisible text during webfont download.
  - Added the `defer` attribute to framework scripts (`boodoo.js` and `search.js`) to unblock main thread HTML parsing.
- **Cumulative Layout Shift (CLS) Prevention**:
  - Added explicit `width="32"` and `height="32"` attributes to all navbar brand images (`boodoo-icon.svg`) across landing, documentation layouts, 404, and example templates.
- **Accessibility & Form Control Identification**:
  - Added explicit semantic `name`, `type`, and `<label for="...">` associations to interactive showcase controls in compliance with framework accessibility rules.

---

## [1.0.7] - 2026-09-30

### Added
- **New Interactive UI Components**:
  - **Combobox / Autocomplete Select (`Combobox`, `[data-boodoo="combobox"]`)**: Full keyboard navigation (Arrow Up/Down, Enter, Esc), dynamic fuzzy filtering, clear button (`[data-boodoo-combobox-clear]`), and programmatic instance API (`js/src/combobox.js`, `scss/components/_combobox.scss`).
  - **Resizable Splitter & Docking Panes (`Splitter`, `[data-boodoo="splitter"]`)**: Horizontal and vertical orientation draggable divider (`.splitter-gutter`) with pointer capture, keyboard step resizing, and bounded min/max sizes (`js/src/splitter.js`, `scss/components/_splitter.scss`).
  - **Speed Dial / FAB Action Menu (`SpeedDial`, `.fab-menu`)**: Expandable floating action menu with staggered actions, micro-interactions, click and hover triggers (`js/src/speed-dial.js`, `scss/components/_speed-dial.scss`).
  - **Lightbox / Media Zoom Viewer (`Lightbox`, `[data-boodoo="lightbox"]`)**: Fullscreen gallery preview with swipe/cycling navigation, image zoom toggle, counter, caption, and backdrop blur (`js/src/lightbox.js`, `scss/components/_lightbox.scss`).
- **Emerging Web Platform Primitives**:
  - **CSS Anchor Positioning**: Declarative tethering for popovers, dropdowns, and tooltips using `position-anchor`, `top: anchor(bottom)`, `left: anchor(center)`, and `position-try-options: flip-block, flip-inline` (`scss/components/_popover.scss`, `scss/components/_tooltip.scss`, `scss/components/_dropdown.scss`).
  - **Native Scroll-Driven Animations**: Zero-JS scroll indicators and viewport reveals utilizing `animation-timeline: scroll()` and `animation-timeline: view()` (`.scroll-progress-bar`, `.scroll-reveal`, `.scroll-shrink-header` in `scss/_animations.scss`).
  - **CSS `@starting-style` & Discrete Transitions**: Modern top-layer transitions animating `display` and `overlay` properties smoothly from `display: none` on native `<dialog>` and `[popover]` without JavaScript timers (`scss/components/_modal.scss`, `scss/components/_popover.scss`).
- **Developer Tooling & Ecosystem**:
  - **`create-boodoo` Scaffolding CLI**: Interactive CLI (`npx create-boodoo` / `bin/create-boodoo.mjs`) to jumpstart projects with templates for Vanilla HTML5/Sass, Vite + Boodoo, and Next.js / React.
  - **Official VS Code Extension**: Full IntelliSense autocomplete and snippet pack for layout, components, custom properties, and anchor positioning (`tools/vscode-boodoo/`).
  - **Icon Token System**: Unified SVG icon sizing tokens (`.icon`, `.icon-xs` through `.icon-2xl`) that automatically scale with typography and theme color inheritance (`scss/_helpers.scss`, `less/boodoo.less`).

---

## [1.0.6] - 2026-09-27

### Added
- **Full JavaScript Component Exports in ESM & Bundles**:
  - Exported all components and utilities from ESM bundle and core entry (`build/js-bundle.mjs`, `js/boodoo.js`), including `Alert`, `BottomSheet`, `Button`, `ChipInput`, `Collapse`, `CommandPalette`, `ContextMenu`, `DataTable`, `Dropdown`, `Modal`, `Offcanvas`, `OTP`, `Popover`, `Rating`, `ScrollSpy`, `Sidebar`, `Stepper`, `Tab`, `Toast`, `Tooltip`, `TreeView`, `Carousel`, `clipboard`, `initDataApi`, `initRipple`, `registerCustomElements`, and `theme`.

### Fixed
- **Dismiss Trigger Event Propagation & Selector Resolution**:
  - Enhanced `enableDismissTrigger` (`js/src/util.js`, `js/boodoo.js`) to accurately locate dismiss trigger controls (`[data-boodoo-dismiss]`), resolve parent component containers via component selectors or fallback names, support both `.hide()` and `.close()` handlers, and ensure accurate dismiss handling for `Alert`, `BottomSheet`, and `Toast`.
- **Alert Component Dismissal**:
  - Broadened `Alert.selector` to target `[data-boodoo-alert], .alert` and removed hard dependency on `.show` presence in `hide()` to support dismiss animations reliably (`js/src/alert.js`).
- **Toast Initialization & Dismissal**:
  - Added dedicated global click listener for `[data-boodoo-dismiss="toast"]` with capture phase to reliably close active toasts.
  - Automatically instantiate and track pre-rendered toasts (`.toast.show[data-boodoo-delay]`, `.toast[data-boodoo-autohide="true"]`) during DOMContentLoaded/load (`js/src/toast.js`).
- **Documentation Strict Text Wrapping Compliance**:
  - Wrapped text nodes inside semantic elements (`<span>`) in documentation examples (`site/src/components/alerts.html`, `site/src/components/toasts.html`) in compliance with project rules.

---

## [1.0.5] - 2026-09-26

### Added
- **Modern CSS Native Primitives**:
  - **Container Queries (`@container`)**: Added `@mixin container-up` and `@mixin container-down` mixins (`scss/_mixins.scss`), `.card-container`, and `.card-responsive` (`scss/components/_card.scss`) for viewport-independent component reorganization.
  - **Native `<dialog>` & `[popover]` Integration**: Full zero-JS styling support for native HTML5 `<dialog class="modal">` with `::backdrop` and `[popover].popover` with `:popover-open` (`scss/components/_modal.scss`, `scss/components/_popover.scss`).
  - **Modern CSS `:has()` Parent Selectors**: Native state-based parent reactivity without JS watchers, including `.form-group:has(.form-control:invalid)` / `:valid` (`scss/forms/_validation.scss`) and `.card:has(.badge-*)` / `.card:has(input:checked)` (`scss/components/_card.scss`).
  - **CSS Cascade Layers (`@layer`)**: Added `@layer reset, tokens, components, utilities;` across the design token hierarchy in `scss/_root.scss` to eliminate specificity collisions.
- **Dual-Engine "Class-First + Data-Attribute" Styling**:
  - Semantic HTML defaults for `button[role="button"]`, `input[type="*"]:not([class])`, and `select:not([class])` (`scss/components/_buttons.scss`, `scss/forms/_control.scss`, `scss/forms/_select.scss`).
  - Attribute-driven variants and sizes: `[data-boodoo-variant]`, `[data-size="lg|sm|block"]`, `[data-boodoo-button]`, `[data-boodoo-input]`, and `[data-boodoo-select]`.
  - Zero-Build Utility Mode mapping CSS custom properties dynamically (`.b-var-pad`, `.b-var-gap`, `.b-var-bg`, `.b-var-color`, `.b-var-radius`, `.b-var-w`, `.b-var-h` in `scss/_utilities.scss`).
- **High-Impact Component Additions & Enhancements**:
  - **Floating Action Buttons (FAB)**: Added Material-inspired `.btn-fab`, `.fab-extended`, `.fab-sm`, and corner placement classes (`.fab-bottom-end`, `.fab-bottom-start`, `.fab-top-end`).
  - **Interactive Stepper & Multi-step Wizard**: Added vanilla JavaScript `Stepper` component (`js/src/stepper.js`) with linear step validation, tab container activation (`data-boodoo-target`), programmatic API (`goTo`, `next`, `prev`, `reset`), and click navigation.
  - **Smart Toast Notifications with Progress Bar**: Integrated animated countdown indicator bar (`.toast-progress`) and automatic duration binding into `Toast` component (`js/src/toast.js`, `scss/components/_toasts.scss`).
- **Interactive Documentation & Playground**:
  - **Interactive Theme Builder GUI**: Real-time color picker, border radius, and typography customizer with live component sandbox and instant CSS custom properties export snippet on `site/src/getting-started/theme.html`.
  - Comprehensive documentation and interactive live examples for Container Queries, `:has()` selectors, Native `<dialog>`, Native Popover, FAB, and Stepper Wizard.

### Fixed
- **Disabled Form Controls Cursor**:
  - Added `cursor: not-allowed;` to `:disabled` states for `.form-control` and `.form-select` in both Sass (`scss/forms/_control.scss`, `scss/forms/_select.scss`) and Less (`less/boodoo.less`).


## [1.0.4] - 2026-09-26

### Added
- **Data Table / Data Grid Component (`DataTable`)**:
  - Interactive table suite supporting sortable column headers (`.sortable`, `.sort-asc`, `.sort-desc`), row selection checkboxes with select-all indeterminate synchronization, expandable detail drawer rows (`.data-table-expandable-row`, `.data-table-row-detail`), sticky headers (`.data-table-sticky`), and dense/compact variations (`.data-table-compact`, `.data-table-dense`).
  - Source SCSS (`scss/components/_data-table.scss`), Less styling (`less/boodoo.less`), and vanilla JS module (`js/src/data-table.js`).
- **Sidebar & Drawer Component (`Sidebar`)**:
  - Persistent and collapsible desktop multi-level navigation sidebar (`.sidebar`, `.sidebar-collapsed`, `.sidebar-dark`) with nested submenu toggling (`data-boodoo-toggle="sidebar-submenu"`), badge integration, and header/footer scaffolds.
  - Source SCSS (`scss/components/_sidebar.scss`), Less styling (`less/boodoo.less`), and vanilla JS module (`js/src/sidebar.js`).
- **Dropzone & File Upload Enhancement**:
  - Drag-and-drop file upload container with invisible file input overlay, `.file-list` preview cards, file format icons, progress bars, and file action buttons (`scss/forms/_dropzone.scss`, `less/boodoo.less`).
- **Context Menu Component (`ContextMenu`)**:
  - Right-click floating menu (`.context-menu`, `data-boodoo-toggle="context-menu"`) with dynamic cursor positioning, viewport collision protection, keyboard shortcuts, and ESC/outside-click dismissal (`scss/components/_context-menu.scss`, `js/src/context-menu.js`).
- **Color Picker & Date/Time Wrappers**:
  - Enhanced UI skins for native inputs: `.form-color-picker` with live hex readout badge and preview swatch, `.form-picker-group` with integrated calendar/clock icons, and `.form-date-range` (`scss/forms/_pickers.scss`, `less/boodoo.less`).
- **Empty State Component**:
  - Visual placeholder pattern (`.empty-state`, `.empty-state-card`, `.empty-state-sm`) with circular icon badges, headings, descriptive text, action button groups, and contextual status variants (`.empty-state-icon-success`, `.empty-state-icon-warning`, `.empty-state-icon-danger`).
- **Chips & Tag Input Component (`ChipInput`)**:
  - Interactive chips and tags (`.chip`, `.chip-remove`, `.chip-primary`, etc.) and dynamic `.chip-input-container` supporting tag creation on `Enter`/comma and deletion on `Backspace` (`scss/components/_chip.scss`, `js/src/chip-input.js`).

### Fixed
- **Floating Labels Autofill & Pre-touch State**:
  - Added support for `:-webkit-autofill` and `:autofill` states on `.form-control` and `.form-control-plaintext` within `.form-floating`.
  - Resolved an issue where browser-autofilled credentials or values prior to user interaction/focus would cause input text and floating labels to collide/overlap.
  - Added `.form-floating` support to `less/boodoo.less` with parity for autofill and textarea elements.

## [1.0.3] - 2026-09-19

### Added
- **Bottom Sheet Component (`BottomSheet`)**:
  - Full mobile-first sliding drawer sheet with drag/swipe-down-to-dismiss touch gestures, spring physics, and keyboard navigation (`Escape`).
  - SCSS/Less styling (`scss/components/_bottom-sheet.scss`, `less/boodoo.less`) with backdrop blurring, responsive max-width, height variants (`.bottom-sheet-full`, `.bottom-sheet-half`), and handle grab states.
  - Interactive declarative data API via `data-boodoo-toggle="bottom-sheet"` and `data-boodoo-dismiss="bottom-sheet"`.
  - Comprehensive documentation and interactive demo at `site/src/components/bottom-sheet.html` and `www/docs/components/bottom-sheet.html`.
- **Segmented Control Component**:
  - Apple/macOS-styled interactive pill toggles (`.segmented-control`, `.segmented-item`) supporting size modifiers (`.segmented-control-sm`, `.segmented-control-lg`) and full-width blocks (`.segmented-control-block`).
  - Seamless light and dark mode color token mapping.
  - Documentation and interactive preview at `site/src/components/segmented-control.html` and `www/docs/components/segmented-control.html`.
- **Keyboard Keycaps Component (`<kbd>`)**:
  - Tactile 3D shortcut keycaps (`.kbd`, `.kbd-xs`, `.kbd-sm`, `.kbd-lg`, `.kbd-group`) with monospace typography and dark-mode adaptation.
  - Documentation and examples at `site/src/components/kbd.html` and `www/docs/components/kbd.html`.
- **Split Buttons**:
  - Added `.btn-split` and `.btn-split-toggle` classes for grouped action-dropdown trigger combinations.
- **Enhanced Programmatic Toast API**:
  - Convenience helper methods on `boodoo.toast`: `boodoo.toast.success()`, `boodoo.toast.danger()` / `boodoo.toast.error()`, `boodoo.toast.warning()`, and `boodoo.toast.info()`.
  - Auto-cleanup removing toast elements from DOM upon completion of hide transitions.

### Changed
- **Form Accessibility & Field Identification**:
  - Added explicit `id` and `name` attributes to all form controls, `<input>`, `<select>`, `<textarea>`, OTP components, and Command Palette search inputs across the framework and documentation to strictly comply with WCAG accessibility standards and autofill specifications.
- **Text Wrapping and Container Purity**:
  - Cleaned up documentation templates and component snippets across `site/src/` to ensure raw text nodes are always wrapped in semantic inline elements (`<span>`, `<p>`, `<strong>`, `<label>`) rather than bare container blocks (`<div>`, `<section>`).
- **Synchronized Less Styling**:
  - Updated `less/boodoo.less` to mirror modern SCSS component additions, variables, and color token parity.
- **Documentation & Site Polish**:
  - Added dedicated navigation entries and live interactive documentation for Bottom Sheet, Segmented Control, and Kbd.
  - Updated sitemap and docs navigation indexes (`www/sitemap.xml`, `www/assets/data/docs-nav.json`).

---

## [1.0.2] - 2026-08-25

### Added
- Comprehensive component documentation and interactive examples across all core widgets.
- Core utilities for layout, spacing, flexbox, CSS Grid, animations, and typography.
- Automated static site generator and sitemap builder.
- Dynamic asset size tracking for build pipelines.

---

## [1.0.1] - 2026-08-25

### Added
- Initial automated sitemap generation.
- Automated project rules and publish workflow documentation.
- Brand asset lockup and design token specifications.

---

## [1.0.0] - 2026-08-25

### Added
- Initial release of boodoo framework.
- Core SCSS and Less compilation pipelines.
- 12-column responsive flexbox grid and utility classes.
- Vanilla JavaScript component library with zero runtime dependencies.
- CDN and npm distribution setup.
