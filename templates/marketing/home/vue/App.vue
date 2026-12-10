<script setup>
import 'boodoo/css';

const props = defineProps({
  variation: { type: String, default: 'minimal' },
});

const features = [
  {
    title: 'Zero Dependencies',
    desc: 'Pure native ES modules and CSS custom properties with no third-party bloat.',
  },
  {
    title: 'Dynamic Theming',
    desc: 'Customize tokens at runtime with automatic dark mode support.',
  },
  {
    title: 'Accessible by Default',
    desc: 'Built to WCAG 2.2 AA standards with keyboard navigation and ARIA support.',
  },
];
</script>

<template>
  <div :data-boodoo-theme="props.variation === 'dark' ? 'dark' : undefined">
    <header class="container py-5 text-center">
      <span class="badge bg-primary mb-3">New Release</span>
      <h1 class="display-5 mb-3">Ship faster with BooDoo</h1>
      <p class="lead text-muted mb-4">
        One design system across HTML, React, Vue, and React Native with zero runtime dependencies.
      </p>
      <div class="d-flex justify-content-center gap-2">
        <a href="#get-started" class="btn btn-primary">Get Started</a>
        <a href="#docs" class="btn btn-outline-secondary">Read Docs</a>
      </div>
    </header>
    <section class="container py-5">
      <div class="row g-4">
        <div v-for="f in features" :key="f.title" class="col-12 col-md-4">
          <div class="card">
            <div class="card-body">
              <h2 class="h5 mb-2">{{ f.title }}</h2>
              <p class="text-muted mb-0">{{ f.desc }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
