import 'boodoo/css';

const FAQS = [
  {
    q: 'Does BooDoo have runtime dependencies?',
    a: 'No. Core BooDoo ships zero external runtime dependencies.',
  },
  {
    q: 'Which frameworks are supported?',
    a: 'HTML, React, Vue, Svelte, SolidJS, and React Native.',
  },
];

export default function FaqTemplate({ variation = 'minimal' }) {
  return (
    <main className="container py-5" data-boodoo-theme={variation === 'dark' ? 'dark' : undefined}>
      <div className="row justify-content-center">
        <div className="col-12 col-lg-8">
          <header className="text-center mb-5">
            <h1 className="h2 mb-2">Frequently Asked Questions</h1>
            <p className="text-muted mb-0">Everything you need to know about BooDoo</p>
          </header>
          {FAQS.map((item) => (
            <div key={item.q} className="card mb-3">
              <div className="card-body">
                <h2 className="h6 mb-2">{item.q}</h2>
                <p className="text-muted small mb-0">{item.a}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
