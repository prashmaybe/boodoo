<script setup>
import { ref } from 'vue';
import 'boodoo/css';

const props = defineProps({
  variation: { type: String, default: 'minimal' },
});

const email = ref('');
const sent = ref(false);

function handleSubmit() {
  sent.value = true;
}
</script>

<template>
  <main class="container py-5" :data-boodoo-theme="props.variation === 'dark' ? 'dark' : undefined">
    <div class="row justify-content-center">
      <div class="col-12 col-md-8 col-lg-5">
        <div class="card shadow-sm">
          <div class="card-body p-4">
            <header class="text-center mb-4">
              <h1 class="h3 mb-1">Reset your password</h1>
              <p class="text-muted mb-0">Enter your email and we will send you a reset link</p>
            </header>
            <div v-if="sent" class="alert alert-success mb-3" role="status">
              <p class="mb-0">Check your inbox for a password reset link.</p>
            </div>
            <form v-else @submit.prevent="handleSubmit">
              <div class="mb-3">
                <label for="forgot-email" class="form-label">Email address</label>
                <input
                  id="forgot-email"
                  v-model="email"
                  name="email"
                  type="email"
                  class="form-control"
                  placeholder="you@example.com"
                  required
                />
              </div>
              <button type="submit" class="btn btn-primary w-100 mb-3">Send reset link</button>
            </form>
            <p class="text-center text-muted small mb-0">
              <a href="#login">Back to sign in</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>
