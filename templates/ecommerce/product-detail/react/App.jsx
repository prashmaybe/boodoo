import { useState } from 'react';
import 'boodoo/css';

export default function ProductDetailTemplate({ variation = 'minimal' }) {
  const [color, setColor] = useState('obsidian');
  const [quantity, setQuantity] = useState(1);

  const handleAdd = (e) => {
    e.preventDefault();
  };

  return (
    <main className="container py-5" data-boodoo-theme={variation === 'dark' ? 'dark' : undefined}>
      <div className="row g-5 align-items-start">
        <div className="col-12 col-md-6">
          <div className="card">
            <div className="card-body text-center py-5">
              <p className="text-muted mb-0">Product Preview</p>
            </div>
          </div>
        </div>
        <div className="col-12 col-md-6">
          <span className="badge bg-success mb-2">In Stock</span>
          <h1 className="h2 mb-2">Studio Headphones</h1>
          <p className="h3 text-primary mb-3">$199</p>
          <p className="text-muted mb-4">
            Active noise cancellation, 40-hour battery life, and ultra-soft memory foam ear
            cushions.
          </p>
          <form onSubmit={handleAdd}>
            <div className="mb-3">
              <label htmlFor="product-color" className="form-label">
                Color
              </label>
              <select
                id="product-color"
                name="color"
                className="form-select"
                value={color}
                onChange={(e) => setColor(e.target.value)}
              >
                <option value="obsidian">Obsidian Black</option>
                <option value="silver">Silver Frost</option>
              </select>
            </div>
            <div className="mb-4">
              <label htmlFor="product-qty" className="form-label">
                Quantity
              </label>
              <input
                id="product-qty"
                name="quantity"
                type="number"
                className="form-control"
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                min={1}
                max={10}
              />
            </div>
            <button type="submit" className="btn btn-primary w-100">
              Add to Cart
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
