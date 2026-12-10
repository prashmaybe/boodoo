<script setup>
import { ref } from 'vue';
import 'boodoo/css';

const props = defineProps({
  variation: { type: String, default: 'minimal' },
});

const fullName = ref('');
const address = ref('');

function handleSubmit() {
  // Place order
}
</script>

<template>
  <main class="container py-5" :data-boodoo-theme="props.variation === 'dark' ? 'dark' : undefined">
    <h1 class="h3 mb-4">Checkout</h1>
    <div class="row g-4">
      <div class="col-12 col-lg-7">
        <div class="card">
          <div class="card-body p-4">
            <h2 class="h5 mb-3">Shipping Details</h2>
            <form @submit.prevent="handleSubmit">
              <div class="mb-3">
                <label for="checkout-name" class="form-label">Full name</label>
                <input
                  id="checkout-name"
                  v-model="fullName"
                  name="fullName"
                  type="text"
                  class="form-control"
                  placeholder="Alex Morgan"
                  required
                />
              </div>
              <div class="mb-3">
                <label for="checkout-address" class="form-label">Street address</label>
                <input
                  id="checkout-address"
                  v-model="address"
                  name="address"
                  type="text"
                  class="form-control"
                  placeholder="123 Market St"
                  required
                />
              </div>
              <button type="submit" class="btn btn-primary w-100">Place Order ($199)</button>
            </form>
          </div>
        </div>
      </div>
      <div class="col-12 col-lg-5">
        <div class="card">
          <div class="card-body p-4">
            <h2 class="h5 mb-3">Order Summary</h2>
            <div class="d-flex justify-content-between mb-2">
              <span>Studio Headphones</span>
              <strong>$199</strong>
            </div>
            <div class="d-flex justify-content-between text-muted small">
              <span>Shipping</span>
              <span>Free</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>
