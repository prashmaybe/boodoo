<script setup>
import 'boodoo/css';

const props = defineProps({
  variation: { type: String, default: 'minimal' },
});
</script>

<template>
  <main
    class="container py-5 text-center"
    :data-boodoo-theme="props.variation === 'dark' ? 'dark' : undefined"
  >
    <span class="badge bg-secondary mb-3">404</span>
    <h1 class="display-5 mb-2">Page not found</h1>
    <p class="text-muted mb-4">The page you are looking for does not exist or has been moved.</p>
    <a href="/" class="btn btn-primary">Go back home</a>
  </main>
</template>
