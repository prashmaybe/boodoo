<script setup>
import 'boodoo/css';

const props = defineProps({
  variation: { type: String, default: 'minimal' },
});

const plans = [
  {
    name: 'Starter',
    price: '$0',
    desc: 'For personal projects and prototypes.',
    cta: 'Get Started',
    featured: false,
  },
  {
    name: 'Pro',
    price: '$29',
    desc: 'For growing teams shipping production apps.',
    cta: 'Start Free Trial',
    featured: true,
  },
  {
    name: 'Enterprise',
    price: '$99',
    desc: 'Dedicated support, SSO, and custom SLAs.',
    cta: 'Contact Sales',
    featured: false,
  },
];
</script>

<template>
  <main class="container py-5" :data-boodoo-theme="props.variation === 'dark' ? 'dark' : undefined">
    <header class="text-center mb-5">
      <h1 class="h2 mb-2">Simple, transparent pricing</h1>
      <p class="text-muted mb-0">Start free and scale as your team grows.</p>
    </header>
    <div class="row g-4">
      <div v-for="plan in plans" :key="plan.name" class="col-12 col-md-4">
        <div :class="['card', plan.featured ? 'border-primary' : '']">
          <div class="card-body d-flex flex-column">
            <span v-if="plan.featured" class="badge bg-primary align-self-start mb-2">Popular</span>
            <h2 class="h5 mb-1">{{ plan.name }}</h2>
            <p class="h2 mb-3">{{ plan.price }}</p>
            <p class="text-muted mb-4">{{ plan.desc }}</p>
            <button
              type="button"
              :class="['btn', plan.featured ? 'btn-primary' : 'btn-outline-primary', 'mt-auto']"
            >
              {{ plan.cta }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>
