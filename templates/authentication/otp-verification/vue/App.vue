<script setup>
import { ref } from 'vue';
import 'boodoo/css';

const props = defineProps({
  variation: { type: String, default: 'minimal' },
});

const otp = ref('');

function handleSubmit() {
  // Verify OTP
}
</script>

<template>
  <main class="container py-5" :data-boodoo-theme="props.variation === 'dark' ? 'dark' : undefined">
    <div class="row justify-content-center">
      <div class="col-12 col-md-8 col-lg-5">
        <div class="card shadow-sm">
          <div class="card-body p-4">
            <header class="text-center mb-4">
              <h1 class="h3 mb-1">Verify your email</h1>
              <p class="text-muted mb-0">Enter the 6-digit code sent to your inbox</p>
            </header>
            <form @submit.prevent="handleSubmit">
              <div class="mb-3">
                <label for="otp-code" class="form-label">Verification code</label>
                <input
                  id="otp-code"
                  v-model="otp"
                  name="otp"
                  type="text"
                  inputmode="numeric"
                  maxlength="6"
                  class="form-control text-center"
                  placeholder="000000"
                  required
                />
              </div>
              <button type="submit" class="btn btn-primary w-100 mb-3">Verify code</button>
            </form>
            <p class="text-center text-muted small mb-0">
              <span>Didn't receive a code? </span>
              <a href="#resend">Resend</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>
