<script setup>
import { ref } from 'vue';
import 'boodoo/css';

const props = defineProps({
  variation: { type: String, default: 'minimal' },
});

const name = ref('');
const email = ref('');
const password = ref('');
const terms = ref(false);

function handleSubmit() {
  // Handle signup submission
}
</script>

<template>
  <main class="container py-5" :data-boodoo-theme="props.variation === 'dark' ? 'dark' : undefined">
    <div class="row justify-content-center">
      <div class="col-12 col-md-8 col-lg-5">
        <div class="card shadow-sm">
          <div class="card-body p-4">
            <header class="text-center mb-4">
              <h1 class="h3 mb-1">Create your account</h1>
              <p class="text-muted mb-0">Start building with BooDoo in seconds</p>
            </header>
            <form @submit.prevent="handleSubmit">
              <div class="mb-3">
                <label for="signup-name" class="form-label">Full name</label>
                <input
                  id="signup-name"
                  v-model="name"
                  name="name"
                  type="text"
                  class="form-control"
                  placeholder="Alex Morgan"
                  required
                />
              </div>
              <div class="mb-3">
                <label for="signup-email" class="form-label">Work email</label>
                <input
                  id="signup-email"
                  v-model="email"
                  name="email"
                  type="email"
                  class="form-control"
                  placeholder="alex@company.com"
                  required
                />
              </div>
              <div class="mb-3">
                <label for="signup-password" class="form-label">Password</label>
                <input
                  id="signup-password"
                  v-model="password"
                  name="password"
                  type="password"
                  class="form-control"
                  placeholder="At least 8 characters"
                  minlength="8"
                  required
                />
              </div>
              <div class="form-check mb-3">
                <input
                  id="signup-terms"
                  v-model="terms"
                  name="terms"
                  type="checkbox"
                  class="form-check-input"
                  required
                />
                <label for="signup-terms" class="form-check-label"
                  >I agree to the Terms of Service and Privacy Policy</label
                >
              </div>
              <button type="submit" class="btn btn-primary w-100 mb-3">Create account</button>
            </form>
            <p class="text-center text-muted small mb-0">
              <span>Already have an account? </span>
              <a href="#login">Sign in</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>
