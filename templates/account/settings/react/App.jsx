import { useState } from 'react';
import 'boodoo/css';

export default function SettingsTemplate({ variation = 'minimal' }) {
  const [displayName, setDisplayName] = useState('Alex Morgan');
  const [email, setEmail] = useState('alex@company.com');
  const [notifications, setNotifications] = useState(true);

  const handleSubmit = (e) => {
    e.preventDefault();
  };

  return (
    <main className="container py-5" data-boodoo-theme={variation === 'dark' ? 'dark' : undefined}>
      <div className="row justify-content-center">
        <div className="col-12 col-lg-8">
          <header className="mb-4">
            <h1 className="h3 mb-1">Account Settings</h1>
            <p className="text-muted mb-0">Manage your profile and notification preferences</p>
          </header>
          <div className="card">
            <div className="card-body p-4">
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label htmlFor="settings-display-name" className="form-label">
                    Display name
                  </label>
                  <input
                    id="settings-display-name"
                    name="displayName"
                    type="text"
                    className="form-control"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label htmlFor="settings-email" className="form-label">
                    Email address
                  </label>
                  <input
                    id="settings-email"
                    name="email"
                    type="email"
                    className="form-control"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="form-check form-switch mb-4">
                  <input
                    id="settings-notifications"
                    name="notifications"
                    type="checkbox"
                    className="form-check-input"
                    checked={notifications}
                    onChange={(e) => setNotifications(e.target.checked)}
                  />
                  <label htmlFor="settings-notifications" className="form-check-label">
                    Email me product updates and security alerts
                  </label>
                </div>
                <button type="submit" className="btn btn-primary">
                  Save changes
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
