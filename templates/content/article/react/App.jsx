import 'boodoo/css';

export default function ArticleTemplate({ variation = 'minimal' }) {
  return (
    <main className="container py-5" data-boodoo-theme={variation === 'dark' ? 'dark' : undefined}>
      <div className="row justify-content-center">
        <article className="col-12 col-lg-8">
          <header className="mb-4">
            <span className="badge bg-primary mb-2">Engineering</span>
            <h1 className="h2 mb-2">Dynamic Theming with CSS Custom Properties</h1>
            <p className="text-muted small mb-0">By Alex Morgan · 5 min read</p>
          </header>
          <p className="lead mb-3">
            Design tokens let you share a single source of truth across web and mobile platforms.
          </p>
          <p className="text-muted mb-0">
            By binding components directly to CSS custom properties, theme overrides cascade
            immediately at runtime without rebuilding stylesheets.
          </p>
        </article>
      </div>
    </main>
  );
}
