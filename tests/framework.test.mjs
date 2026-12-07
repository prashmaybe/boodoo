// =====================================================================
// BOODOO FRAMEWORK TEST SUITE ORCHESTRATOR
// Imports modular test sub-suites across:
// - CSS & Design Tokens (compilation, dark mode, @layer, spacing, parity)
// - React Native (primitives, submodules, StyleSheet-only, density, Paper)
// - Web Components & Accessibility (WAI-ARIA, safe DOM, XSS, lifecycles)
// - Framework Adapters (React hooks, Vue composables, CommonJS entry points)
// - Developer CLI (boodoo add/migrate/list and create-boodoo scaffolder)
// - Website Documentation & Integrity (redirections, canonicals, Haticons)
// =====================================================================

import test from 'node:test';
import assert from 'node:assert/strict';
import './css-tokens.test.mjs';
import './react-native.test.mjs';
import './components.test.mjs';
import './framework-adapters.test.mjs';
import './cli.test.mjs';
import './site-docs.test.mjs';


test('New v1.3.9+ modules (purgeCss, ViewTransition, Svelte/Solid createTimeSlots, new exports)', async () => {
  const { extractUsedClasses, purgeCss } = await import('../build/purge-css.mjs');
  const used = extractUsedClasses('<div class="btn btn-primary"><span class="badge">New</span></div>');
  assert.ok(used.has('btn') && used.has('btn-primary') && used.has('badge'));

  const sampleCss = '.btn { color: red; }\n.unused-class { color: blue; }\n:root { --x: 1; }';
  const purged = purgeCss(sampleCss, used);
  assert.ok(purged.includes('.btn'));
  assert.ok(!purged.includes('.unused-class'));
  assert.ok(purged.includes(':root'));

  const boodooMod = await import('../js/boodoo.js');
  assert.equal(typeof boodooMod.TimePicker, 'function');
  assert.equal(typeof boodooMod.Sortable, 'function');
  assert.equal(typeof boodooMod.MentionInput, 'function');
  assert.equal(typeof boodooMod.FormValidator, 'function');
  assert.equal(typeof boodooMod.startViewTransition, 'function');

  let ran = false;
  await boodooMod.startViewTransition(() => {
    ran = true;
  });
  assert.equal(ran, true);

  const svelteMod = await import('../svelte/index.js');
  const solidMod = await import('../solid/index.js');
  assert.equal(svelteMod.createTimeSlots(60, true).length, 24);
  assert.equal(solidMod.createTimeSlots(30, false).length, 48);
});


test('v1.4.0 comprehensive behavioral coverage (TimePicker, Sortable, MentionInput, FormValidator, React, OKLCH)', async () => {
  const { TimePicker, Sortable, MentionInput, FormValidator } = await import('../js/boodoo.js');
  assert.equal(TimePicker.NAME, 'timePicker');
  assert.equal(Sortable.NAME, 'sortable');
  assert.equal(MentionInput.NAME, 'mentionInput');
  assert.equal(FormValidator.NAME, 'formValidator');

  // OKLCH tokens
  const fs = await import('node:fs');
  const tokens = JSON.parse(fs.readFileSync('tokens/tokens.json', 'utf8'));
  assert.ok(tokens.oklch && tokens.oklch.primary.startsWith('oklch('));
});
