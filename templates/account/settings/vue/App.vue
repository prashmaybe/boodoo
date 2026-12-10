<script setup>
import { ref } from 'vue';
import 'boodoo/css';

const props = defineProps({
  variation: { type: String, default: 'minimal' },
});

const displayName = ref('Alex Morgan');
const email = ref('alex@company.com');
const notifications = ref(true);

function handleSubmit() {
  // Save settings
}
</script>

<template>
  <main class="container py-5" :data-boodoo-theme="props.variation === 'dark' ? 'dark' : undefined">
    <div class="row justify-content-center">
      <div class="col-12 col-lg-8">
        <header class="mb-4">
          <h1 class="h3 mb-1">Account Settings</h1>
          <p class="text-muted mb-0">Manage your profile and notification preferences</p>
        </header>
        <div class="card">
          <div class="card-body p-4">
            <form @submit.prevent="handleSubmit">
              <div class="mb-3">
                <label for="settings-display-name" class="form-label">Display name</label>
                <input
                  id="settings-display-name"
                  v-model="displayName"
                  name="displayName"
                  type="text"
                  class="form-control"
                  required
                />
              </div>
              <div class="mb-3">
                <label for="settings-email" class="form-label">Email address</label>
                <input
                  id="settings-email"
                  v-model="email"
                  name="email"
                  type="email"
                  class="form-control"
                  required
                />
              </div>
              <div class="form-check form-switch mb-4">
                <input
                  id="settings-notifications"
                  v-model="notifications"
                  name="notifications"
                  type="checkbox"
                  class="form-check-input"
                />
                <label for="settings-notifications" class="form-check-label"
                  >Email me product updates and security alerts</label
                >
              </div>
              <button type="submit" class="btn btn-primary">Save changes</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>
