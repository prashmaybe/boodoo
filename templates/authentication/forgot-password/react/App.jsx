import { useState } from 'react';
import 'boodoo/css';

export default function ForgotPasswordTemplate({ variation = 'minimal' }) {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <main className="container py-5" data-boodoo-theme={variation === 'dark' ? 'dark' : undefined}>
      <div className="row justify-content-center">
        <div className="col-12 col-md-8 col-lg-5">
          <div className="card shadow-sm">
            <div className="card-body p-4">
              <header className="text-center mb-4">
                <h1 className="h3 mb-1">Reset your password</h1>
                <p className="text-muted mb-0">
                  Enter your email and we will send you a reset link
                </p>
              </header>
              {sent ? (
                <div className="alert alert-success mb-3" role="status">
                  <p className="mb-0">Check your inbox for a password reset link.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label htmlFor="forgot-email" className="form-label">
                      Email address
                    </label>
                    <input
                      id="forgot-email"
                      name="email"
                      type="email"
                      className="form-control"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      required
                    />
                  </div>
                  <button type="submit" className="btn btn-primary w-100 mb-3">
                    Send reset link
                  </button>
                </form>
              )}
              <p className="text-center text-muted small mb-0">
                <a href="#login">Back to sign in</a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
