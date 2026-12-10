import { useState } from 'react';
import 'boodoo/css';

export default function LoginTemplate({ variation = 'minimal' }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);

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
                <h1 className="h3 mb-1">Welcome back</h1>
                <p className="text-muted mb-0">Sign in to your account to continue</p>
              </header>
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label htmlFor="login-email" className="form-label">
                    Email address
                  </label>
                  <input
                    id="login-email"
                    name="email"
                    type="email"
                    className="form-control"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                  />
                </div>
                <div className="mb-3">
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <label htmlFor="login-password" className="form-label mb-0">
                      Password
                    </label>
                    <a href="#forgot-password" className="small">
                      Forgot password?
                    </a>
                  </div>
                  <input
                    id="login-password"
                    name="password"
                    type="password"
                    className="form-control"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                  />
                </div>
                <div className="form-check mb-3">
                  <input
                    id="login-remember"
                    name="remember"
                    type="checkbox"
                    className="form-check-input"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                  />
                  <label htmlFor="login-remember" className="form-check-label">
                    Remember me for 30 days
                  </label>
                </div>
                <button type="submit" className="btn btn-primary w-100 mb-3">
                  Sign in
                </button>
              </form>
              <p className="text-center text-muted small mb-0">
                <span>Don't have an account? </span>
                <a href="#signup">Create one</a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
