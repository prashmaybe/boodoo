import { useState } from 'react';
import 'boodoo/css';

export default function OtpVerificationTemplate({ variation = 'minimal' }) {
  const [otp, setOtp] = useState('');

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
                <h1 className="h3 mb-1">Verify your email</h1>
                <p className="text-muted mb-0">Enter the 6-digit code sent to your inbox</p>
              </header>
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label htmlFor="otp-code" className="form-label">
                    Verification code
                  </label>
                  <input
                    id="otp-code"
                    name="otp"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    className="form-control text-center"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="000000"
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary w-100 mb-3">
                  Verify code
                </button>
              </form>
              <p className="text-center text-muted small mb-0">
                <span>Didn't receive a code? </span>
                <a href="#resend">Resend</a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
