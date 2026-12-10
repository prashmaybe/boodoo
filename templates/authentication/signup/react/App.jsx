import { useState } from 'react';
import 'boodoo/css';

export default function SignupTemplate({ variation = 'minimal' }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [terms, setTerms] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
  };

  return (
    <main className="container py-5" data-boodoo-theme={variation === 'dark' ? 'dark' : undefined}>
      <div className="row justify-content-center">
        <div className="col-12 col-md-8 col-lg-5">
          <div className="card shadow-sm">
            <div className="card-body p-4">
              <header className="text-center mb-4">
                <h1 className="h3 mb-1">Create your account</h1>
                <p className="text-muted mb-0">Start building with BooDoo in seconds</p>
              </header>
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label htmlFor="signup-name" className="form-label">
                    Full name
                  </label>
                  <input
                    id="signup-name"
                    name="name"
                    type="text"
                    className="form-control"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Morgan"
                    required
                  />
                </div>
                <div className="mb-3">
                  <label htmlFor="signup-email" className="form-label">
                    Work email
                  </label>
                  <input
                    id="signup-email"
                    name="email"
                    type="email"
                    className="form-control"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alex@company.com"
                    required
                  />
                </div>
                <div className="mb-3">
                  <label htmlFor="signup-password" className="form-label">
                    Password
                  </label>
                  <input
                    id="signup-password"
                    name="password"
                    type="password"
                    className="form-control"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    minLength={8}
                    required
                  />
                </div>
                <div className="form-check mb-3">
                  <input
                    id="signup-terms"
                    name="terms"
                    type="checkbox"
                    className="form-check-input"
                    checked={terms}
                    onChange={(e) => setTerms(e.target.checked)}
                    required
                  />
                  <label htmlFor="signup-terms" className="form-check-label">
                    I agree to the Terms of Service and Privacy Policy
                  </label>
                </div>
                <button type="submit" className="btn btn-primary w-100 mb-3">
                  Create account
                </button>
              </form>
              <p className="text-center text-muted small mb-0">
                <span>Already have an account? </span>
                <a href="#login">Sign in</a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
