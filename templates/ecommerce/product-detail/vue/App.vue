<script setup>
import { ref } from 'vue';
import 'boodoo/css';

const props = defineProps({
  variation: { type: String, default: 'minimal' },
});

const color = ref('obsidian');
const quantity = ref(1);

function handleAdd() {
  // Handle add to cart
}
</script>

<template>
  <main class="container py-5" :data-boodoo-theme="props.variation === 'dark' ? 'dark' : undefined">
    <div class="row g-5 align-items-start">
      <div class="col-12 col-md-6">
        <div class="card">
          <div class="card-body text-center py-5">
            <p class="text-muted mb-0">Product Preview</p>
          </div>
        </div>
      </div>
      <div class="col-12 col-md-6">
        <span class="badge bg-success mb-2">In Stock</span>
        <h1 class="h2 mb-2">Studio Headphones</h1>
        <p class="h3 text-primary mb-3">$199</p>
        <p class="text-muted mb-4">
          Active noise cancellation, 40-hour battery life, and ultra-soft memory foam ear cushions.
        </p>
        <form @submit.prevent="handleAdd">
          <div class="mb-3">
            <label for="product-color" class="form-label">Color</label>
            <select id="product-color" v-model="color" name="color" class="form-select">
              <option value="obsidian">Obsidian Black</option>
              <option value="silver">Silver Frost</option>
            </select>
          </div>
          <div class="mb-4">
            <label for="product-qty" class="form-label">Quantity</label>
            <input
              id="product-qty"
              v-model.number="quantity"
              name="quantity"
              type="number"
              class="form-control"
              min="1"
              max="10"
            />
          </div>
          <button type="submit" class="btn btn-primary w-100">Add to Cart</button>
        </form>
      </div>
    </div>
  </main>
</template>
