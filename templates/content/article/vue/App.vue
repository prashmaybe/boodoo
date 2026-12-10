<script setup>
import 'boodoo/css';

const props = defineProps({
  variation: { type: String, default: 'minimal' },
});
</script>

<template>
  <main class="container py-5" :data-boodoo-theme="props.variation === 'dark' ? 'dark' : undefined">
    <div class="row justify-content-center">
      <article class="col-12 col-lg-8">
        <header class="mb-4">
          <span class="badge bg-primary mb-2">Engineering</span>
          <h1 class="h2 mb-2">Dynamic Theming with CSS Custom Properties</h1>
          <p class="text-muted small mb-0">By Alex Morgan · 5 min read</p>
        </header>
        <p class="lead mb-3">
          Design tokens let you share a single source of truth across web and mobile platforms.
        </p>
        <p class="text-muted mb-0">
          By binding components directly to CSS custom properties, theme overrides cascade
          immediately at runtime without rebuilding stylesheets.
        </p>
      </article>
    </div>
  </main>
</template>
