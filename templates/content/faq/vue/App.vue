<script setup>
import 'boodoo/css';

const props = defineProps({
  variation: { type: String, default: 'minimal' },
});

const faqs = [
  {
    q: 'Does BooDoo have runtime dependencies?',
    a: 'No. Core BooDoo ships zero external runtime dependencies.',
  },
  {
    q: 'Which frameworks are supported?',
    a: 'HTML, React, Vue, Svelte, SolidJS, and React Native.',
  },
];
</script>

<template>
  <main class="container py-5" :data-boodoo-theme="props.variation === 'dark' ? 'dark' : undefined">
    <div class="row justify-content-center">
      <div class="col-12 col-lg-8">
        <header class="text-center mb-5">
          <h1 class="h2 mb-2">Frequently Asked Questions</h1>
          <p class="text-muted mb-0">Everything you need to know about BooDoo</p>
        </header>
        <div v-for="item in faqs" :key="item.q" class="card mb-3">
          <div class="card-body">
            <h2 class="h6 mb-2">{{ item.q }}</h2>
            <p class="text-muted small mb-0">{{ item.a }}</p>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>
