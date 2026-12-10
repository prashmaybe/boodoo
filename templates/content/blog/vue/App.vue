<script setup>
import 'boodoo/css';

const props = defineProps({
  variation: { type: String, default: 'minimal' },
});

const posts = [
  {
    id: 1,
    tag: 'Design Systems',
    title: 'Dynamic Theming with CSS Custom Properties',
    excerpt: 'How BooDoo enables runtime re-theming without stylesheet recompilation.',
  },
  {
    id: 2,
    tag: 'Performance',
    title: 'Shipping Zero-Dependency UI Components',
    excerpt: 'Why native ES modules keep bundle sizes small and predictable.',
  },
];
</script>

<template>
  <main class="container py-5" :data-boodoo-theme="props.variation === 'dark' ? 'dark' : undefined">
    <header class="mb-2">
      <h1 class="mb-1">Latest Articles</h1>
      <p class="text-muted mb-0">Engineering notes, design system updates, and tutorials</p>
    </header>
    <div class="row g-4">
      <div v-for="post in posts" :key="post.id" class="col-12 col-md-6">
        <article class="card">
          <div class="card-body">
            <span class="badge bg-primary mb-2">{{ post.tag }}</span>
            <h2 class="h5 mb-2">{{ post.title }}</h2>
            <p class="text-muted small mb-3">{{ post.excerpt }}</p>
            <a href="#article" class="btn btn-outline-primary btn-sm">Read more</a>
          </div>
        </article>
      </div>
    </div>
  </main>
</template>
