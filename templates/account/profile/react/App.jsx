import 'boodoo/css';

export default function ProfileTemplate({ variation = 'minimal' }) {
  return (
    <main className="container py-5" data-boodoo-theme={variation === 'dark' ? 'dark' : undefined}>
      <div className="row justify-content-center">
        <div className="col-12 col-lg-8">
          <div className="card mb-4">
            <div className="card-body d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
              <div className="d-flex align-items-center gap-3">
                <span className="avatar avatar-lg bg-primary text-white">AM</span>
                <div>
                  <h1 className="h4 mb-1">Alex Morgan</h1>
                  <p className="text-muted mb-0">Product Designer · San Francisco, CA</p>
                </div>
              </div>
              <button type="button" className="btn btn-outline-primary">
                Edit Profile
              </button>
            </div>
          </div>
          <div className="card">
            <div className="card-body">
              <h2 className="h5 mb-2">About</h2>
              <p className="text-muted mb-0">
                Designing accessible, fast, and token-driven interfaces with BooDoo Framework.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
