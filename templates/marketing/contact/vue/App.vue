<script setup>
import { ref } from 'vue';
import 'boodoo/css';

const props = defineProps({
  variation: { type: String, default: 'minimal' },
});

const name = ref('');
const email = ref('');
const message = ref('');

function handleSubmit() {
  // Handle contact form submission
}
</script>

<template>
  <main class="container py-5" :data-boodoo-theme="props.variation === 'dark' ? 'dark' : undefined">
    <div class="row g-4 justify-content-center">
      <div class="col-12 col-lg-6">
        <div class="card shadow-sm">
          <div class="card-body p-4">
            <header class="mb-4">
              <span class="badge bg-info mb-2">Avg. reply: 2 hours</span>
              <h1 class="h3 mb-1">Get in touch</h1>
              <p class="text-muted mb-0">
                Have a question? Send us a message and we will respond shortly.
              </p>
            </header>
            <form @submit.prevent="handleSubmit">
              <div class="mb-3">
                <label for="contact-name" class="form-label">Name</label>
                <input
                  id="contact-name"
                  v-model="name"
                  name="name"
                  type="text"
                  class="form-control"
                  placeholder="Your name"
                  required
                />
              </div>
              <div class="mb-3">
                <label for="contact-email" class="form-label">Email</label>
                <input
                  id="contact-email"
                  v-model="email"
                  name="email"
                  type="email"
                  class="form-control"
                  placeholder="you@example.com"
                  required
                />
              </div>
              <div class="mb-3">
                <label for="contact-message" class="form-label">Message</label>
                <textarea
                  id="contact-message"
                  v-model="message"
                  name="message"
                  rows="4"
                  class="form-control"
                  placeholder="Tell us about your project..."
                  required
                />
              </div>
              <button type="submit" class="btn btn-primary w-100">Send message</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>
