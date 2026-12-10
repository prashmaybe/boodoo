import { useState } from 'react';
import 'boodoo/css';

export default function ContactTemplate({ variation = 'minimal' }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
  };

  return (
    <main className="container py-5" data-boodoo-theme={variation === 'dark' ? 'dark' : undefined}>
      <div className="row g-4 justify-content-center">
        <div className="col-12 col-lg-6">
          <div className="card shadow-sm">
            <div className="card-body p-4">
              <header className="mb-4">
                <span className="badge bg-info mb-2">Avg. reply: 2 hours</span>
                <h1 className="h3 mb-1">Get in touch</h1>
                <p className="text-muted mb-0">
                  Have a question? Send us a message and we will respond shortly.
                </p>
              </header>
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label htmlFor="contact-name" className="form-label">
                    Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    className="form-control"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    required
                  />
                </div>
                <div className="mb-3">
                  <label htmlFor="contact-email" className="form-label">
                    Email
                  </label>
                  <input
                    id="contact-email"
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
                  <label htmlFor="contact-message" className="form-label">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    className="form-control"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us about your project..."
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary w-100">
                  Send message
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
