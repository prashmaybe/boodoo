<script setup>
import 'boodoo/css';

const props = defineProps({
  variation: { type: String, default: 'minimal' },
});

const stats = [
  { title: '2024', desc: 'Founded with a focus on zero-dependency design systems.' },
  {
    title: '50+ Components',
    desc: 'Accessible UI primitives across HTML, React, Vue, and React Native.',
  },
  { title: 'Open Source', desc: 'MIT-licensed and community-driven from day one.' },
];
</script>

<template>
  <main class="container py-5" :data-boodoo-theme="props.variation === 'dark' ? 'dark' : undefined">
    <header class="text-center mb-5">
      <h1 class="h2 mb-2">Built for modern product teams</h1>
      <p class="lead text-muted mb-0">
        We help developers ship accessible, consistent interfaces without framework lock-in.
      </p>
    </header>
    <div class="row g-4">
      <div v-for="s in stats" :key="s.title" class="col-12 col-md-4">
        <div class="card">
          <div class="card-body">
            <h2 class="h5 mb-1">{{ s.title }}</h2>
            <p class="text-muted mb-0">{{ s.desc }}</p>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>
