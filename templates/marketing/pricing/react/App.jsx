import 'boodoo/css';

const PLANS = [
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

export default function PricingTemplate({ variation = 'minimal' }) {
  return (
    <main className="container py-5" data-boodoo-theme={variation === 'dark' ? 'dark' : undefined}>
      <header className="text-center mb-5">
        <h1 className="h2 mb-2">Simple, transparent pricing</h1>
        <p className="text-muted mb-0">Start free and scale as your team grows.</p>
      </header>
      <div className="row g-4">
        {PLANS.map((plan) => (
          <div key={plan.name} className="col-12 col-md-4">
            <div className={`card ${plan.featured ? 'border-primary' : ''}`}>
              <div className="card-body d-flex flex-column">
                {plan.featured && (
                  <span className="badge bg-primary align-self-start mb-2">Popular</span>
                )}
                <h2 className="h5 mb-1">{plan.name}</h2>
                <p className="h2 mb-3">{plan.price}</p>
                <p className="text-muted mb-4">{plan.desc}</p>
                <button
                  type="button"
                  className={`btn ${plan.featured ? 'btn-primary' : 'btn-outline-primary'} mt-auto`}
                >
                  {plan.cta}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
