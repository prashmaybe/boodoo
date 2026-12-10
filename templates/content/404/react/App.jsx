import 'boodoo/css';

export default function NotFoundTemplate({ variation = 'minimal' }) {
  return (
    <main
      className="container py-5 text-center"
      data-boodoo-theme={variation === 'dark' ? 'dark' : undefined}
    >
      <span className="badge bg-secondary mb-3">404</span>
      <h1 className="display-5 mb-2">Page not found</h1>
      <p className="text-muted mb-4">
        The page you are looking for does not exist or has been moved.
      </p>
      <a href="/" className="btn btn-primary">
        Go back home
      </a>
    </main>
  );
}
