import 'boodoo/css';

const CATEGORIES = [
  { name: 'Audio', desc: 'Headphones and speakers' },
  { name: 'Keyboards', desc: 'Mechanical and wireless' },
  { name: 'Lighting', desc: 'Task lamps and ambient bars' },
];

export default function ShopHomeTemplate({ variation = 'minimal' }) {
  return (
    <main className="container py-5" data-boodoo-theme={variation === 'dark' ? 'dark' : undefined}>
      <header className="card mb-5">
        <div className="card-body p-5 text-center">
          <span className="badge bg-primary mb-2">Season Drop</span>
          <h1 className="display-6 mb-2">Everyday Workspace Essentials</h1>
          <p className="text-muted mb-4">Thoughtfully designed hardware and desk accessories.</p>
          <a href="#catalog" className="btn btn-primary">
            Shop Collection
          </a>
        </div>
      </header>
      <div className="row g-4">
        {CATEGORIES.map((c) => (
          <div key={c.name} className="col-12 col-md-4">
            <div className="card">
              <div className="card-body">
                <h2 className="h5 mb-1">{c.name}</h2>
                <p className="text-muted mb-0">{c.desc}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
