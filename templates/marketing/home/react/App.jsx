import 'boodoo/css';

const FEATURES = [
  {
    title: 'Zero Dependencies',
    desc: 'Pure native ES modules and CSS custom properties with no third-party bloat.',
  },
  {
    title: 'Dynamic Theming',
    desc: 'Customize tokens at runtime with automatic dark mode support.',
  },
  {
    title: 'Accessible by Default',
    desc: 'Built to WCAG 2.2 AA standards with keyboard navigation and ARIA support.',
  },
];

export default function HomeTemplate({ variation = 'minimal' }) {
  return (
    <div data-boodoo-theme={variation === 'dark' ? 'dark' : undefined}>
      <header className="container py-5 text-center">
        <span className="badge bg-primary mb-3">New Release</span>
        <h1 className="display-5 mb-3">Ship faster with BooDoo</h1>
        <p className="lead text-muted mb-4">
          One design system across HTML, React, Vue, and React Native with zero runtime
          dependencies.
        </p>
        <div className="d-flex justify-content-center gap-2">
          <a href="#get-started" className="btn btn-primary">
            Get Started
          </a>
          <a href="#docs" className="btn btn-outline-secondary">
            Read Docs
          </a>
        </div>
      </header>
      <section className="container py-5">
        <div className="row g-4">
          {FEATURES.map((f) => (
            <div key={f.title} className="col-12 col-md-4">
              <div className="card">
                <div className="card-body">
                  <h2 className="h5 mb-2">{f.title}</h2>
                  <p className="text-muted mb-0">{f.desc}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
