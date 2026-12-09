<script setup>
import 'boodoo/css';

const props = defineProps({
  variation: { type: String, default: 'minimal' },
});

const categories = [
  { name: 'Audio', desc: 'Headphones and speakers' },
  { name: 'Keyboards', desc: 'Mechanical and wireless' },
  { name: 'Lighting', desc: 'Task lamps and ambient bars' },
];
</script>

<template>
  <main class="container py-5" :data-boodoo-theme="props.variation === 'dark' ? 'dark' : undefined">
    <header class="card mb-5">
      <div class="card-body p-5 text-center">
        <span class="badge bg-primary mb-2">Season Drop</span>
        <h1 class="display-6 mb-2">Everyday Workspace Essentials</h1>
        <p class="text-muted mb-4">Thoughtfully designed hardware and desk accessories.</p>
        <a href="#catalog" class="btn btn-primary">Shop Collection</a>
      </div>
    </header>
    <div class="row g-4">
      <div v-for="c in categories" :key="c.name" class="col-12 col-md-4">
        <div class="card">
          <div class="card-body">
            <h2 class="h5 mb-1">{{ c.name }}</h2>
            <p class="text-muted mb-0">{{ c.desc }}</p>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>
