import { useState } from 'react';
import 'boodoo/css';

export default function CheckoutTemplate({ variation = 'minimal' }) {
  const [fullName, setFullName] = useState('');
  const [address, setAddress] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
  };

  return (
    <main className="container py-5" data-boodoo-theme={variation === 'dark' ? 'dark' : undefined}>
      <h1 className="h3 mb-4">Checkout</h1>
      <div className="row g-4">
        <div className="col-12 col-lg-7">
          <div className="card">
            <div className="card-body p-4">
              <h2 className="h5 mb-3">Shipping Details</h2>
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label htmlFor="checkout-name" className="form-label">
                    Full name
                  </label>
                  <input
                    id="checkout-name"
                    name="fullName"
                    type="text"
                    className="form-control"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Alex Morgan"
                    required
                  />
                </div>
                <div className="mb-3">
                  <label htmlFor="checkout-address" className="form-label">
                    Street address
                  </label>
                  <input
                    id="checkout-address"
                    name="address"
                    type="text"
                    className="form-control"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="123 Market St"
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary w-100">
                  Place Order ($199)
                </button>
              </form>
            </div>
          </div>
        </div>
        <div className="col-12 col-lg-5">
          <div className="card">
            <div className="card-body p-4">
              <h2 className="h5 mb-3">Order Summary</h2>
              <div className="d-flex justify-content-between mb-2">
                <span>Studio Headphones</span>
                <strong>$199</strong>
              </div>
              <div className="d-flex justify-content-between text-muted small">
                <span>Shipping</span>
                <span>Free</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
