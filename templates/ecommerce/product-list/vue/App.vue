<script setup>
import { computed, ref } from 'vue';
import 'boodoo/css';

const props = defineProps({
  variation: { type: String, default: 'minimal' },
});

const sort = ref('featured');
const products = [
  {
    id: 1,
    category: 'Audio',
    name: 'Studio Headphones',
    desc: 'Wireless noise-canceling over-ear headphones.',
    price: 199,
  },
  {
    id: 2,
    category: 'Accessories',
    name: 'Mechanical Keyboard',
    desc: 'Compact 75% wireless tactile keyboard.',
    price: 149,
  },
  {
    id: 3,
    category: 'Desk',
    name: 'Minimalist Desk Lamp',
    desc: 'Adjustable warm-to-cool LED task light.',
    price: 79,
  },
];

const sorted = computed(() => {
  return [...products].sort((a, b) => {
    if (sort.value === 'price-asc') return a.price - b.price;
    if (sort.value === 'price-desc') return b.price - a.price;
    return 0;
  });
});
</script>

<template>
  <main class="container py-5" :data-boodoo-theme="props.variation === 'dark' ? 'dark' : undefined">
    <header class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h1 class="h3 mb-1">Catalog</h1>
        <p class="text-muted mb-0">Explore our latest collection</p>
      </div>
      <div>
        <label for="product-sort" class="visually-hidden">Sort products</label>
        <select id="product-sort" v-model="sort" name="sort" class="form-select">
          <option value="featured">Featured</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
        </select>
      </div>
    </header>
    <div class="row g-4">
      <div v-for="p in sorted" :key="p.id" class="col-12 col-sm-6 col-lg-4">
        <div class="card">
          <div class="card-body d-flex flex-column">
            <span class="badge bg-secondary align-self-start mb-2">{{ p.category }}</span>
            <h2 class="h5 mb-1">{{ p.name }}</h2>
            <p class="text-muted small mb-3">{{ p.desc }}</p>
            <div class="d-flex justify-content-between align-items-center mt-auto">
              <strong class="h5 mb-0">${{ p.price }}</strong>
              <button type="button" class="btn btn-primary btn-sm">Add to cart</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>
