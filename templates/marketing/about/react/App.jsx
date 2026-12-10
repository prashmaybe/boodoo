import 'boodoo/css';

const STATS = [
  { title: '2024', desc: 'Founded with a focus on zero-dependency design systems.' },
  {
    title: '50+ Components',
    desc: 'Accessible UI primitives across HTML, React, Vue, and React Native.',
  },
  { title: 'Open Source', desc: 'MIT-licensed and community-driven from day one.' },
];

export default function AboutTemplate({ variation = 'minimal' }) {
  return (
    <main className="container py-5" data-boodoo-theme={variation === 'dark' ? 'dark' : undefined}>
      <header className="text-center mb-5">
        <h1 className="h2 mb-2">Built for modern product teams</h1>
        <p className="lead text-muted mb-0">
          We help developers ship accessible, consistent interfaces without framework lock-in.
        </p>
      </header>
      <div className="row g-4">
        {STATS.map((s) => (
          <div key={s.title} className="col-12 col-md-4">
            <div className="card">
              <div className="card-body">
                <h2 className="h5 mb-1">{s.title}</h2>
                <p className="text-muted mb-0">{s.desc}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
