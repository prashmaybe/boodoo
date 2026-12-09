<script setup>
import 'boodoo/css';

const props = defineProps({
  variation: { type: String, default: 'minimal' },
});

const metrics = [
  { label: 'Monthly Revenue', value: '$48,290' },
  { label: 'Active Users', value: '12,840' },
  { label: 'Conversion Rate', value: '4.6%' },
];
</script>

<template>
  <div class="container py-4" :data-boodoo-theme="props.variation === 'dark' ? 'dark' : undefined">
    <header class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h1 class="h3 mb-1">Overview</h1>
        <p class="text-muted mb-0">Real-time metrics and recent activity</p>
      </div>
      <button type="button" class="btn btn-primary">New Report</button>
    </header>
    <div class="row g-3 mb-4">
      <div v-for="m in metrics" :key="m.label" class="col-12 col-md-4">
        <div class="card">
          <div class="card-body">
            <p class="text-muted small mb-1">{{ m.label }}</p>
            <h2 class="h4 mb-0">{{ m.value }}</h2>
          </div>
        </div>
      </div>
    </div>
    <div class="card">
      <div class="card-body">
        <h2 class="h5 mb-3">Recent Activity</h2>
        <div class="table-responsive">
          <table class="table">
            <thead>
              <tr>
                <th>Event</th>
                <th>User</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><span>Workspace created</span></td>
                <td><span>alex@company.com</span></td>
                <td><span class="badge bg-success">Completed</span></td>
              </tr>
              <tr>
                <td><span>Subscription upgraded</span></td>
                <td><span>sam@studio.io</span></td>
                <td><span class="badge bg-primary">Active</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>
