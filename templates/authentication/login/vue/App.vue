<script setup>
import { ref } from 'vue';
import 'boodoo/css';

const props = defineProps({
  variation: { type: String, default: 'minimal' },
});

const email = ref('');
const password = ref('');
const remember = ref(false);

function handleSubmit() {
  // Handle login submission
}
</script>

<template>
  <main class="container py-5" :data-boodoo-theme="props.variation === 'dark' ? 'dark' : undefined">
    <div class="row justify-content-center">
      <div class="col-12 col-md-8 col-lg-5">
        <div class="card shadow-sm">
          <div class="card-body p-4">
            <header class="text-center mb-4">
              <h1 class="h3 mb-1">Welcome back</h1>
              <p class="text-muted mb-0">Sign in to your account to continue</p>
            </header>
            <form @submit.prevent="handleSubmit">
              <div class="mb-3">
                <label for="login-email" class="form-label">Email address</label>
                <input
                  id="login-email"
                  v-model="email"
                  name="email"
                  type="email"
                  class="form-control"
                  placeholder="you@example.com"
                  required
                />
              </div>
              <div class="mb-3">
                <div class="d-flex justify-content-between align-items-center mb-1">
                  <label for="login-password" class="form-label mb-0">Password</label>
                  <a href="#forgot-password" class="small">Forgot password?</a>
                </div>
                <input
                  id="login-password"
                  v-model="password"
                  name="password"
                  type="password"
                  class="form-control"
                  placeholder="Enter your password"
                  required
                />
              </div>
              <div class="form-check mb-3">
                <input
                  id="login-remember"
                  v-model="remember"
                  name="remember"
                  type="checkbox"
                  class="form-check-input"
                />
                <label for="login-remember" class="form-check-label">Remember me for 30 days</label>
              </div>
              <button type="submit" class="btn btn-primary w-100 mb-3">Sign in</button>
            </form>
            <p class="text-center text-muted small mb-0">
              <span>Don't have an account? </span>
              <a href="#signup">Create one</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>
