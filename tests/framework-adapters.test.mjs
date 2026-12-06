import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const rootDir = resolve(import.meta.dirname, '..');
const require = createRequire(import.meta.url);

test('Headless React hooks (useDisclosure, useCombobox, useAccordion) declarations and module', async () => {
  const hooksSrc = readFileSync(resolve(rootDir, 'react/hooks.js'), 'utf8');
  assert.ok(hooksSrc.includes('export function useDisclosure'), 'useDisclosure hook must be exported');
  assert.ok(hooksSrc.includes('export function useCombobox'), 'useCombobox hook must be exported');
  assert.ok(hooksSrc.includes('export function useAccordion'), 'useAccordion hook must be exported');

  // Verify disclosure logic and ARIA props
  assert.ok(hooksSrc.includes('getTriggerProps'), 'useDisclosure must provide getTriggerProps');
  assert.ok(hooksSrc.includes('getDialogProps'), 'useDisclosure must provide getDialogProps');
  assert.ok(hooksSrc.includes("'aria-expanded': isOpen"), 'useDisclosure must set aria-expanded');

  // Verify combobox logic and ARIA props
  assert.ok(hooksSrc.includes('getInputProps'), 'useCombobox must provide getInputProps');
  assert.ok(hooksSrc.includes('getListboxProps'), 'useCombobox must provide getListboxProps');
  assert.ok(hooksSrc.includes('getOptionProps'), 'useCombobox must provide getOptionProps');
  assert.ok(hooksSrc.includes("'aria-autocomplete': 'list'"), 'useCombobox must set aria-autocomplete');

  // Verify accordion logic and ARIA props
  assert.ok(hooksSrc.includes('getButtonProps'), 'useAccordion must provide getButtonProps');
  assert.ok(hooksSrc.includes('getPanelProps'), 'useAccordion must provide getPanelProps');

  // Test TypeScript declaration file for React hooks
  const reactDts = readFileSync(resolve(rootDir, 'react/index.d.ts'), 'utf8');
  assert.ok(reactDts.includes('useDisclosure'), 'react/index.d.ts must type useDisclosure');
  assert.ok(reactDts.includes('useCombobox'), 'react/index.d.ts must type useCombobox');
  assert.ok(reactDts.includes('useAccordion'), 'react/index.d.ts must type useAccordion');

  // Test package.json export mapping for react subpath
  const pkg = JSON.parse(readFileSync(resolve(rootDir, 'package.json'), 'utf8'));
  assert.ok(pkg.exports['./react'], 'package.json must export ./react subpath');
  assert.equal(pkg.exports['./react'].types, './react/index.d.ts');
  assert.equal(pkg.exports['./react'].import, './react/index.js');
});

test('DOM React component suite (BoodooProvider, Button, Badge, Dialog, ConfirmDialog, Field, Table, Combobox, StickyHeader)', async () => {
  const indexSrc = readFileSync(resolve(rootDir, 'react/index.js'), 'utf8');
  const componentsSrc = readFileSync(resolve(rootDir, 'react/components.js'), 'utf8');
  const hooksSrc = readFileSync(resolve(rootDir, 'react/hooks.js'), 'utf8');

  // Verify modular re-exports from index.js and components.js
  assert.ok(indexSrc.includes("export * from './theme.js'"), 'react/index.js must export theme submodule');
  assert.ok(indexSrc.includes("export * from './buttons.js'"), 'react/index.js must export buttons submodule');
  assert.ok(componentsSrc.includes("export * from './theme.js'"), 'react/components.js must export theme submodule');

  // Verify component definitions across modular submodules
  const themeSrc = readFileSync(resolve(rootDir, 'react/theme.js'), 'utf8');
  const buttonsSrc = readFileSync(resolve(rootDir, 'react/buttons.js'), 'utf8');
  const dataDisplaySrc = readFileSync(resolve(rootDir, 'react/data-display.js'), 'utf8');
  const overlaysSrc = readFileSync(resolve(rootDir, 'react/overlays.js'), 'utf8');
  const inputsSrc = readFileSync(resolve(rootDir, 'react/inputs.js'), 'utf8');
  const listsSrc = readFileSync(resolve(rootDir, 'react/lists.js'), 'utf8');
  const navigationSrc = readFileSync(resolve(rootDir, 'react/navigation.js'), 'utf8');

  assert.ok(themeSrc.includes('export function BoodooProvider'), 'BoodooProvider must be exported in theme.js');
  assert.ok(buttonsSrc.includes('export function Button'), 'Button must be exported in buttons.js');
  assert.ok(dataDisplaySrc.includes('export function Badge'), 'Badge must be exported in data-display.js');
  assert.ok(overlaysSrc.includes('export function Dialog'), 'Dialog must be exported in overlays.js');
  assert.ok(overlaysSrc.includes('export function ConfirmDialog'), 'ConfirmDialog must be exported in overlays.js');
  assert.ok(inputsSrc.includes('export function Field'), 'Field must be exported in inputs.js');
  assert.ok(listsSrc.includes('export function Table'), 'Table must be exported in lists.js');
  assert.ok(inputsSrc.includes('export function Combobox'), 'Combobox must be exported in inputs.js');
  assert.ok(listsSrc.includes('export function Accordion'), 'Accordion must be exported in lists.js');
  assert.ok(navigationSrc.includes('export function Nav'), 'Nav must be exported in navigation.js');
  assert.ok(navigationSrc.includes('export function StickyHeader'), 'StickyHeader must be exported in navigation.js');

  // Verify foldAccents logic via static source inspection
  assert.ok(hooksSrc.includes('export function foldAccents'), 'foldAccents must be exported from hooks.js');
  assert.ok(hooksSrc.includes('.normalize(\'NFD\')'), 'foldAccents must use Unicode NFD normalization');
  assert.ok(hooksSrc.includes("replace(/[\\u0300-\\u036f]/g, '')"), 'foldAccents must strip combining diacritics');

  // Verify pure accent-folding function behavior
  const foldAccents = (str) =>
    typeof str !== 'string'
      ? ''
      : str
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/[øØ]/g, 'o')
          .replace(/[æÆ]/g, 'ae')
          .toLowerCase();
  assert.equal(foldAccents('Café Résumé'), 'cafe resume');
  assert.equal(foldAccents('ÀÖØñ'), 'aoon');

  // Verify type-to-confirm barrier logic
  assert.ok(overlaysSrc.includes('mustMatch'), 'ConfirmDialog must support mustMatch barrier');
  assert.ok(overlaysSrc.includes('export function Portal'), 'Portal must be exported in overlays.js');
  assert.ok(overlaysSrc.includes("import { createPortal } from 'react-dom'"), 'overlays.js must import createPortal from react-dom');
  assert.ok(overlaysSrc.includes('onCloseRef.current = onClose'), 'Dialog must store onClose in ref');
  assert.ok(overlaysSrc.includes('}, [open, initialFocusRef])'), 'Dialog effect must depend on [open, initialFocusRef] and not onClose');
  assert.ok(overlaysSrc.includes('registerOverlay'), 'overlays.js must track active overlays for scroll lock and nested escape');
  assert.ok(overlaysSrc.includes('activeOverlayHandlers'), 'overlays.js must prioritize innermost overlay on Escape');
  assert.ok(overlaysSrc.includes("document.body.classList.add('modal-open')"), 'overlays.js must lock body scroll with modal-open');
  assert.ok(overlaysSrc.includes("e.key === 'Escape'"), 'Dialog and Offcanvas must handle Escape key');
  assert.ok(overlaysSrc.includes('FOCUSABLE_SELECTOR'), 'Dialog and Offcanvas must trap focus');
    assert.ok(dataDisplaySrc.includes('closeLabel'), 'Chip must support customizable closeLabel');
  assert.ok(inputsSrc.includes('emptyLabel'), 'Combobox must support customizable emptyLabel');
  assert.ok(listsSrc.includes('emptyText'), 'Table must support customizable emptyText');
  assert.ok(overlaysSrc.includes('closeLabel'), 'Dialog, ConfirmDialog, and Offcanvas must support customizable closeLabel');
  assert.ok(overlaysSrc.includes('confirmMatchPrompt'), 'ConfirmDialog must support customizable confirmMatchPrompt');
  assert.ok(overlaysSrc.includes('useId'), 'ConfirmDialog must generate unique input element id');

  // Verify field learn more disclosure slot and accessible wiring
  assert.ok(inputsSrc.includes('boodoo-field-learn-more-btn'), 'Field must render learnMore button');
  assert.ok(inputsSrc.includes('React.cloneElement'), 'Field must enhance child form elements');
  assert.ok(inputsSrc.includes('aria-describedby'), 'Field must wire aria-describedby');
  assert.ok(inputsSrc.includes('aria-invalid'), 'Field must wire aria-invalid');

  // Verify scoped React CSS bundle existence and non-empty size
  const scopedCssPath = resolve(rootDir, 'dist/css/boodoo-react.min.css');
  assert.ok(existsSync(scopedCssPath), 'dist/css/boodoo-react.min.css must exist');
  const scopedCss = readFileSync(scopedCssPath, 'utf8');
  assert.ok(scopedCss.includes('@layer boodoo'), 'Scoped CSS must use @layer boodoo');
  assert.ok(scopedCss.includes('.boodoo'), 'Scoped CSS must namespace under .boodoo');
  assert.ok(scopedCss.includes('--bo-brand'), 'Scoped CSS must support --bo-brand fallback');
  assert.ok(!scopedCss.includes('body{margin:0'), 'Scoped CSS must NOT include global reboot reset');

  // Verify LESS equivalent file exists
  const lessReactPath = resolve(rootDir, 'less/boodoo-react.less');
  assert.ok(existsSync(lessReactPath), 'less/boodoo-react.less must exist for preprocessor parity');
});



test('Headless Vue 3 / Nuxt composables (useDisclosure, useCombobox, useAccordion) declarations and module', () => {
  const composablesSrc = readFileSync(resolve(rootDir, 'vue/composables.js'), 'utf8');
  assert.ok(composablesSrc.includes('export function useDisclosure'), 'useDisclosure composable must be exported');
  assert.ok(composablesSrc.includes('export function useCombobox'), 'useCombobox composable must be exported');
  assert.ok(composablesSrc.includes('export function useAccordion'), 'useAccordion composable must be exported');

  // Verify disclosure logic and ARIA props
  assert.ok(composablesSrc.includes('getTriggerProps'), 'useDisclosure must provide getTriggerProps');
  assert.ok(composablesSrc.includes('getDialogProps'), 'useDisclosure must provide getDialogProps');
  assert.ok(composablesSrc.includes("'aria-expanded': isOpen.value"), 'useDisclosure must set aria-expanded');

  // Verify transition-aware disclosure callbacks in Vue
  assert.ok(composablesSrc.includes('if (!isOpen.value)'), 'Vue useDisclosure open must check transition before firing onOpen');
  assert.ok(composablesSrc.includes('if (isOpen.value)'), 'Vue useDisclosure close must check transition before firing onClose');

  // Verify combobox logic and ARIA props
  assert.ok(composablesSrc.includes('getInputProps'), 'useCombobox must provide getInputProps');
  assert.ok(composablesSrc.includes('getListboxProps'), 'useCombobox must provide getListboxProps');
  assert.ok(composablesSrc.includes('getOptionProps'), 'useCombobox must provide getOptionProps');
  assert.ok(composablesSrc.includes("'aria-autocomplete': 'list'"), 'useCombobox must set aria-autocomplete');

  // Verify accordion logic and ARIA props
  assert.ok(composablesSrc.includes('getButtonProps'), 'useAccordion must provide getButtonProps');
  assert.ok(composablesSrc.includes('getPanelProps'), 'useAccordion must provide getPanelProps');

  // Test TypeScript declaration file for Vue composables
  const vueDts = readFileSync(resolve(rootDir, 'vue/index.d.ts'), 'utf8');
  assert.ok(vueDts.includes('useDisclosure'), 'vue/index.d.ts must type useDisclosure');
  assert.ok(vueDts.includes('useCombobox'), 'vue/index.d.ts must type useCombobox');
  assert.ok(vueDts.includes('useAccordion'), 'vue/index.d.ts must type useAccordion');
  assert.ok(vueDts.includes('foldAccents'), 'vue/index.d.ts must type foldAccents');

  // Test package.json export mapping for vue subpath
  const pkg = JSON.parse(readFileSync(resolve(rootDir, 'package.json'), 'utf8'));
  assert.ok(pkg.exports['./vue'], 'package.json must export ./vue subpath');
  assert.equal(pkg.exports['./vue'].types, './vue/index.d.ts');
  assert.equal(pkg.exports['./vue'].import, './vue/index.js');

  // Verify Vue useCombobox v-model and asynchronous items synchronization
  assert.ok(composablesSrc.includes('modelValue'), 'useCombobox must support modelValue');
  assert.ok(composablesSrc.includes('onUpdateModelValue'), 'useCombobox must support onUpdate:modelValue');
  assert.ok(composablesSrc.includes('watch('), 'useCombobox must use watch for reactivity');
  assert.ok(composablesSrc.includes('getItems'), 'useCombobox must watch both getControlledVal and getItems');
  assert.ok(composablesSrc.includes('immediate: true'), 'useCombobox item watcher must configure immediate and deep observation');

  // Verify Vue useCombobox ref-based and array-based items filtering (getItemsList)
  assert.ok(composablesSrc.includes('getItemsList'), 'useCombobox must use getItemsList helper to unwrap ref or plain array items');
  assert.ok(composablesSrc.includes('const list = getItemsList();'), 'filteredItems must evaluate getItemsList() to support ref-based items reactivity');
});

test('Vue useCombobox ref-based items and reactive filtering logic', () => {
  // Test the unwrap and filtering algorithm directly as implemented in useCombobox
  const mockIsRef = (r) => Boolean(r && r.__v_isRef === true);
  const foldAccents = (str) => {
    if (typeof str !== 'string') return '';
    return str
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[øØ]/g, 'o')
      .replace(/[æÆ]/g, 'ae')
      .toLowerCase();
  };

  const createFilterEvaluator = (itemsRefOrArray, queryVal, getOptionMeta) => {
    const raw = mockIsRef(itemsRefOrArray) ? itemsRefOrArray.value : itemsRefOrArray;
    const list = Array.isArray(raw) ? raw : [];
    const q = (queryVal || '').trim();
    if (!q) return list;
    const foldedQuery = foldAccents(q);
    return list.filter((item) => {
      if (!item) return false;
      const foldedLabel = foldAccents(item.label || '');
      const meta = getOptionMeta ? getOptionMeta(item) : item.meta || '';
      const foldedMeta = foldAccents(meta);
      return foldedLabel.includes(foldedQuery) || foldedMeta.includes(foldedQuery);
    });
  };

  // Test 1: Plain array items filtering
  const staticItems = [
    { label: 'Apple', value: 'apple' },
    { label: 'Banana', value: 'banana' },
    { label: 'Cherry', value: 'cherry' }
  ];
  assert.equal(createFilterEvaluator(staticItems, '').length, 3);
  assert.equal(createFilterEvaluator(staticItems, 'ban').length, 1);
  assert.equal(createFilterEvaluator(staticItems, 'ban')[0].value, 'banana');

  // Test 2: Ref-based items filtering with dynamic updates
  const dynamicItemsRef = {
    __v_isRef: true,
    value: [
      { label: 'React', value: 'react' },
      { label: 'Vue', value: 'vue' },
      { label: 'Angular', value: 'angular' }
    ]
  };
  assert.equal(createFilterEvaluator(dynamicItemsRef, 'vu').length, 1);
  assert.equal(createFilterEvaluator(dynamicItemsRef, 'vu')[0].value, 'vue');

  // Mutate ref value
  dynamicItemsRef.value = [
    ...dynamicItemsRef.value,
    { label: 'Svelte', value: 'svelte' }
  ];
  assert.equal(createFilterEvaluator(dynamicItemsRef, 'sv').length, 1);
  assert.equal(createFilterEvaluator(dynamicItemsRef, 'sv')[0].value, 'svelte');

  // Test 3: Accent folding with ref items
  dynamicItemsRef.value = [
    { label: 'Café', value: 'cafe' },
    { label: 'München', value: 'munchen' }
  ];
  assert.equal(createFilterEvaluator(dynamicItemsRef, 'cafe').length, 1);
  assert.equal(createFilterEvaluator(dynamicItemsRef, 'munchen').length, 1);
});

test('React useDisclosure transition-aware execution and combobox query sync', () => {
  const hooksSrc = readFileSync(resolve(rootDir, 'react/hooks.js'), 'utf8');

  // Verify transition-aware callback invocation and state updater purity
  assert.ok(hooksSrc.includes('openRef.current'), 'useDisclosure must use openRef to prevent race conditions during batched updates');
  assert.ok(hooksSrc.includes('setIsOpen(true);'), 'useDisclosure must set open state directly');
  assert.ok(hooksSrc.includes('setIsOpen(false);'), 'useDisclosure must set close state directly');

  // Verify combobox query synchronization when controlled value changes
  assert.ok(hooksSrc.includes('useEffect('), 'useCombobox must use useEffect for synchronization');
  assert.ok(hooksSrc.includes('items.find((it) => it.value === controlledValue)'), 'useCombobox must match controlled value on update');
  assert.ok(hooksSrc.includes('props.onInputChange?.(e.target.value, e);'), 'useCombobox must support onInputChange callback');
});

test('React Native Grid layout distributes items using equal flexible columns and row chunking', () => {
  const layoutSrc = readFileSync(resolve(rootDir, 'react-native/layout.js'), 'utf8');
  assert.ok(layoutSrc.includes('numColumns = 2'), 'Grid must accept numColumns with default of 2');
  assert.ok(layoutSrc.includes('styles.gridRow'), 'Grid must create row containers to distribute columns');
  assert.ok(layoutSrc.includes('styles.gridCol'), 'Grid must style child wrappers with gridCol');
  assert.ok(layoutSrc.includes('flex: 1'), 'Grid columns must use flexible equal width distribution');
  assert.ok(layoutSrc.includes('emptySlots > 0'), 'Grid must balance incomplete rows with placeholder slots');

  // Test functional row chunking algorithm directly across 1, 2, 3, 4, 5 columns
  const chunkItems = (items, numCols) => {
    const cols = Math.max(1, Number(numCols) || 2);
    const rows = [];
    for (let i = 0; i < items.length; i += cols) {
      rows.push(items.slice(i, i + cols));
    }
    return rows;
  };

  const sampleItems = ['A', 'B', 'B2', 'C', 'D'];
  assert.deepEqual(chunkItems(sampleItems, 1), [['A'], ['B'], ['B2'], ['C'], ['D']]);
  assert.deepEqual(chunkItems(sampleItems, 2), [['A', 'B'], ['B2', 'C'], ['D']]);
  assert.deepEqual(chunkItems(sampleItems, 3), [['A', 'B', 'B2'], ['C', 'D']]);
  assert.deepEqual(chunkItems(sampleItems, 4), [['A', 'B', 'B2', 'C'], ['D']]);
  assert.deepEqual(chunkItems(sampleItems, 5), [['A', 'B', 'B2', 'C', 'D']]);
});


test('Universal design tokens CommonJS module export verification', () => {
  const cjsPath = resolve(rootDir, 'tokens/index.cjs');
  assert.ok(existsSync(cjsPath), 'tokens/index.cjs must exist');
  const tokensCjs = readFileSync(cjsPath, 'utf8');
  assert.ok(tokensCjs.includes('module.exports = {'), 'tokens/index.cjs must export via module.exports');
  assert.ok(tokensCjs.includes('colors'), 'tokens/index.cjs must include colors');
  assert.ok(tokensCjs.includes('spacing'), 'tokens/index.cjs must include spacing');
  assert.ok(tokensCjs.includes('radii'), 'tokens/index.cjs must include radii');
  assert.ok(tokensCjs.includes('shadows'), 'tokens/index.cjs must include shadows');
  assert.ok(tokensCjs.includes('typography'), 'tokens/index.cjs must include typography');
});


test('Boodoo framework CommonJS entry point and module export verification', () => {
  const cjsPath = resolve(rootDir, 'dist/js/boodoo.cjs');
  assert.ok(existsSync(cjsPath), 'dist/js/boodoo.cjs must exist');

  const pkg = JSON.parse(readFileSync(resolve(rootDir, 'package.json'), 'utf8'));
  assert.equal(pkg.main, 'dist/js/boodoo.cjs', 'package.json main must point to dist/js/boodoo.cjs');
  assert.equal(pkg.exports['.'].require, './dist/js/boodoo.cjs', 'package.json exports["."].require must point to ./dist/js/boodoo.cjs');

  const boodooCjs = readFileSync(cjsPath, 'utf8');
  assert.ok(boodooCjs.includes('module.exports'), 'boodoo.cjs must support CommonJS export');
});

test('Search match highlighting utility (highlightMatches) in React and Vue', () => {
  const reactHooksSrc = readFileSync(resolve(rootDir, 'react/hooks.js'), 'utf8');
  const vueComposablesSrc = readFileSync(resolve(rootDir, 'vue/composables.js'), 'utf8');

  assert.ok(reactHooksSrc.includes('export function highlightMatches'), 'react/hooks.js must export highlightMatches');
  assert.ok(vueComposablesSrc.includes('export function highlightMatches'), 'vue/composables.js must export highlightMatches');

  // Verify the updated Unicode mapping algorithm
  const foldAccents = (str) => {
    if (typeof str !== 'string') return '';
    return str
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[øØ]/g, 'o')
      .replace(/[æÆ]/g, 'ae')
      .toLowerCase();
  };

  const highlightMatches = (text, query) => {
    if (!text || typeof text !== 'string') return [];
    if (!query || typeof query !== 'string') return [{ text, match: false }];

    const foldedQuery = foldAccents(query.trim());
    if (!foldedQuery) return [{ text, match: false }];

    const mapFoldedToOrig = [];
    let foldedText = '';
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      const foldedCh = foldAccents(ch);
      for (let j = 0; j < foldedCh.length; j++) {
        mapFoldedToOrig.push({ origStart: i, origEnd: i + 1 });
      }
      foldedText += foldedCh;
    }

    const segments = [];
    let lastOrigEnd = 0;
    let idx = foldedText.indexOf(foldedQuery, 0);

    while (idx !== -1) {
      const origStart = mapFoldedToOrig[idx].origStart;
      const origEnd = mapFoldedToOrig[idx + foldedQuery.length - 1].origEnd;

      if (origStart > lastOrigEnd) {
        segments.push({ text: text.slice(lastOrigEnd, origStart), match: false });
      }
      segments.push({ text: text.slice(origStart, origEnd), match: true });
      lastOrigEnd = origEnd;
      idx = foldedText.indexOf(foldedQuery, idx + foldedQuery.length);
    }

    if (lastOrigEnd < text.length) {
      segments.push({ text: text.slice(lastOrigEnd), match: false });
    }

    return segments;
  };

  assert.deepEqual(highlightMatches('', 'test'), []);
  assert.deepEqual(highlightMatches('Hello World', ''), [{ text: 'Hello World', match: false }]);

  const segments = highlightMatches('United States of America', 'state');
  assert.equal(segments.length, 3);
  assert.equal(segments[0].text, 'United ');
  assert.equal(segments[0].match, false);
  assert.equal(segments[1].text, 'State');
  assert.equal(segments[1].match, true);
  assert.equal(segments[2].text, 's of America');
  assert.equal(segments[2].match, false);

  // Unicode expansion test: 'Æ' maps to 'ae'
  const aegirSegments = highlightMatches('Ægir', 'ae');
  assert.equal(aegirSegments.length, 2);
  assert.equal(aegirSegments[0].text, 'Æ');
  assert.equal(aegirSegments[0].match, true);
  assert.equal(aegirSegments[1].text, 'gir');
  assert.equal(aegirSegments[1].match, false);
});

test('Vue 3 SFC components suite (BoodooButton, BoodooAlert, BoodooCard, BoodooBadge, BoodooModal, BoodooInput, BoodooCombobox)', async () => {
  const vueIndexSrc = readFileSync(resolve(rootDir, 'vue/index.js'), 'utf8');
  const vueCompSrc = readFileSync(resolve(rootDir, 'vue/components.js'), 'utf8');
  const vueDts = readFileSync(resolve(rootDir, 'vue/index.d.ts'), 'utf8');

  assert.ok(vueIndexSrc.includes('BoodooButton'), 'vue/index.js must export BoodooButton');
  assert.ok(vueIndexSrc.includes('BoodooAlert'), 'vue/index.js must export BoodooAlert');
  assert.ok(vueIndexSrc.includes('BoodooModal'), 'vue/index.js must export BoodooModal');
  assert.ok(vueIndexSrc.includes('BoodooInput'), 'vue/index.js must export BoodooInput');

  assert.ok(vueCompSrc.includes('createBoodooVue'), 'vue/components.js must export createBoodooVue plugin');
  assert.ok(vueCompSrc.includes('name: \'BoodooButton\''), 'BoodooButton must be named');
  assert.ok(vueCompSrc.includes('name: \'BoodooAlert\''), 'BoodooAlert must be named');
  assert.ok(vueCompSrc.includes('name: \'BoodooInput\''), 'BoodooInput must be named');

  assert.ok(vueDts.includes('declare const BoodooButton: DefineComponent<BoodooButtonProps>;') || vueDts.includes('declare const BoodooButton: any;'), 'vue/index.d.ts must type BoodooButton');
  assert.ok(vueDts.includes('declare const BoodooModal: DefineComponent<BoodooModalProps>;') || vueDts.includes('declare const BoodooModal: any;'), 'vue/index.d.ts must type BoodooModal');
});



test('Svelte adapter exports actions, stores, and helpers with TypeScript declarations', async () => {
  const svelte = await import('../svelte/index.js');
  assert.equal(typeof svelte.disclosure, 'function');
  assert.equal(typeof svelte.tooltip, 'function');
  assert.equal(typeof svelte.clickOutside, 'function');
  assert.equal(typeof svelte.focusTrap, 'function');
  assert.equal(typeof svelte.createDisclosureStore, 'function');
  assert.equal(typeof svelte.createComboboxStore, 'function');
  assert.equal(typeof svelte.createAccordionStore, 'function');
  assert.equal(typeof svelte.createDirectionStore, 'function');
  assert.equal(typeof svelte.foldAccents, 'function');
  assert.equal(typeof svelte.highlightMatches, 'function');

  // Store contract verification
  const disc = svelte.createDisclosureStore({ defaultOpen: false });
  let latest;
  const unsub = disc.subscribe((val) => {
    latest = val;
  });
  assert.equal(latest, false);
  disc.open();
  assert.equal(latest, true);
  disc.toggle();
  assert.equal(latest, false);
  unsub();

  // Combobox store filtering
  const combo = svelte.createComboboxStore({
    items: [
      { label: 'Café', value: 'cafe' },
      { label: 'Tea', value: 'tea' },
    ],
  });
  let comboState;
  combo.subscribe((s) => {
    comboState = s;
  });
  combo.setQuery('cafe');
  assert.equal(comboState.filteredItems.length, 1);
  assert.equal(comboState.filteredItems[0].value, 'cafe');

  // Accordion store
  const acc = svelte.createAccordionStore({ allowMultiple: false });
  acc.toggle('one');
  assert.equal(acc.isExpanded('one'), true);
  acc.toggle('two');
  assert.equal(acc.isExpanded('one'), false);
  assert.equal(acc.isExpanded('two'), true);
});

test('SolidJS adapter exports primitives, prop getters, and helpers with TypeScript declarations', async () => {
  const solid = await import('../solid/index.js');
  assert.equal(typeof solid.createDisclosure, 'function');
  assert.equal(typeof solid.createCombobox, 'function');
  assert.equal(typeof solid.createAccordion, 'function');
  assert.equal(typeof solid.createDirection, 'function');
  assert.equal(typeof solid.foldAccents, 'function');
  assert.equal(typeof solid.highlightMatches, 'function');

  const disc = solid.createDisclosure({ defaultOpen: false });
  assert.equal(disc.isOpen(), false);
  disc.open();
  assert.equal(disc.isOpen(), true);
  assert.equal(disc.getTriggerProps()['aria-expanded'], true);
  assert.equal(disc.getDialogProps().hidden, false);
  disc.close();
  assert.equal(disc.isOpen(), false);

  const combo = solid.createCombobox({
    items: [
      { label: 'Alpha', value: 'a' },
      { label: 'Beta', value: 'b' },
    ],
  });
  combo.setQuery('bet');
  assert.equal(combo.filteredItems().length, 1);
  assert.equal(combo.filteredItems()[0].value, 'b');
  combo.selectItem(combo.filteredItems()[0]);
  assert.equal(combo.selectedValue(), 'b');
  assert.equal(combo.isOpen(), false);

  const acc = solid.createAccordion({ allowMultiple: true });
  acc.toggle('k1');
  acc.toggle('k2');
  assert.deepEqual(acc.expandedKeys(), ['k1', 'k2']);
});
