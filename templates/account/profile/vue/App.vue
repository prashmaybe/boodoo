<script setup>
import 'boodoo/css';

const props = defineProps({
  variation: { type: String, default: 'minimal' },
});
</script>

<template>
  <main class="container py-5" :data-boodoo-theme="props.variation === 'dark' ? 'dark' : undefined">
    <div class="row justify-content-center">
      <div class="col-12 col-lg-8">
        <div class="card mb-4">
          <div
            class="card-body d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3"
          >
            <div class="d-flex align-items-center gap-3">
              <span class="avatar avatar-lg bg-primary text-white">AM</span>
              <div>
                <h1 class="h4 mb-1">Alex Morgan</h1>
                <p class="text-muted mb-0">Product Designer · San Francisco, CA</p>
              </div>
            </div>
            <button type="button" class="btn btn-outline-primary">Edit Profile</button>
          </div>
        </div>
        <div class="card">
          <div class="card-body">
            <h2 class="h5 mb-2">About</h2>
            <p class="text-muted mb-0">
              Designing accessible, fast, and token-driven interfaces with BooDoo Framework.
            </p>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>
