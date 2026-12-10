<script setup>
import 'boodoo/css';

const props = defineProps({
  variation: { type: String, default: 'minimal' },
});

const items = [
  {
    id: 1,
    title: 'Deployment succeeded',
    desc: 'Production build v1.4.0 is now live.',
    unread: true,
    time: 'Just now',
  },
  {
    id: 2,
    title: 'New team member',
    desc: 'Sam joined your workspace.',
    unread: false,
    time: '2h ago',
  },
];
</script>

<template>
  <main class="container py-5" :data-boodoo-theme="props.variation === 'dark' ? 'dark' : undefined">
    <div class="row justify-content-center">
      <div class="col-12 col-lg-8">
        <header class="d-flex justify-content-between align-items-center mb-4">
          <h1 class="h3 mb-0">Notifications</h1>
          <button type="button" class="btn btn-outline-secondary btn-sm">Mark all as read</button>
        </header>
        <div class="card">
          <div class="card-body">
            <div
              v-for="(item, idx) in items"
              :key="item.id"
              :class="[
                'd-flex',
                'justify-content-between',
                'align-items-start',
                idx < items.length - 1 ? 'pb-3 mb-3 border-bottom' : '',
              ]"
            >
              <div>
                <h2 class="h6 mb-1">{{ item.title }}</h2>
                <p class="text-muted small mb-0">{{ item.desc }}</p>
              </div>
              <span v-if="item.unread" class="badge bg-primary">New</span>
              <small v-else class="text-muted">{{ item.time }}</small>
            </div>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>
