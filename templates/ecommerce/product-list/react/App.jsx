import { useState } from 'react';
import 'boodoo/css';

const PRODUCTS = [
  {
    id: 1,
    category: 'Audio',
    name: 'Studio Headphones',
    desc: 'Wireless noise-canceling over-ear headphones.',
    price: 199,
  },
  {
    id: 2,
    category: 'Accessories',
    name: 'Mechanical Keyboard',
    desc: 'Compact 75% wireless tactile keyboard.',
    price: 149,
  },
  {
    id: 3,
    category: 'Desk',
    name: 'Minimalist Desk Lamp',
    desc: 'Adjustable warm-to-cool LED task light.',
    price: 79,
  },
];

export default function ProductListTemplate({ variation = 'minimal' }) {
  const [sort, setSort] = useState('featured');

  const sorted = [...PRODUCTS].sort((a, b) => {
    if (sort === 'price-asc') return a.price - b.price;
    if (sort === 'price-desc') return b.price - a.price;
    return 0;
  });

  return (
    <main className="container py-5" data-boodoo-theme={variation === 'dark' ? 'dark' : undefined}>
      <header className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="h3 mb-1">Catalog</h1>
          <p className="text-muted mb-0">Explore our latest collection</p>
        </div>
        <div>
          <label htmlFor="product-sort" className="visually-hidden">
            Sort products
          </label>
          <select
            id="product-sort"
            name="sort"
            className="form-select"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="featured">Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </header>
      <div className="row g-4">
        {sorted.map((p) => (
          <div key={p.id} className="col-12 col-sm-6 col-lg-4">
            <div className="card">
              <div className="card-body d-flex flex-column">
                <span className="badge bg-secondary align-self-start mb-2">{p.category}</span>
                <h2 className="h5 mb-1">{p.name}</h2>
                <p className="text-muted small mb-3">{p.desc}</p>
                <div className="d-flex justify-content-between align-items-center mt-auto">
                  <strong className="h5 mb-0">${p.price}</strong>
                  <button type="button" className="btn btn-primary btn-sm">
                    Add to cart
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
