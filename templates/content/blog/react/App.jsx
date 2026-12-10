import 'boodoo/css';

const POSTS = [
  {
    id: 1,
    tag: 'Design Systems',
    title: 'Dynamic Theming with CSS Custom Properties',
    excerpt: 'How BooDoo enables runtime re-theming without stylesheet recompilation.',
  },
  {
    id: 2,
    tag: 'Performance',
    title: 'Shipping Zero-Dependency UI Components',
    excerpt: 'Why native ES modules keep bundle sizes small and predictable.',
  },
];

export default function BlogTemplate({ variation = 'minimal' }) {
  return (
    <main className="container py-5" data-boodoo-theme={variation === 'dark' ? 'dark' : undefined}>
      <header className="mb-5">
        <h1 className="h2 mb-1">Latest Articles</h1>
        <p className="text-muted mb-0">Engineering notes, design system updates, and tutorials</p>
      </header>
      <div className="row g-4">
        {POSTS.map((post) => (
          <div key={post.id} className="col-12 col-md-6">
            <article className="card">
              <div className="card-body">
                <span className="badge bg-primary mb-2">{post.tag}</span>
                <h2 className="h5 mb-2">{post.title}</h2>
                <p className="text-muted small mb-3">{post.excerpt}</p>
                <a href="#article" className="btn btn-outline-primary btn-sm">
                  Read more
                </a>
              </div>
            </article>
          </div>
        ))}
      </div>
    </main>
  );
}
