import 'boodoo/css';

const METRICS = [
  { label: 'Monthly Revenue', value: '$48,290' },
  { label: 'Active Users', value: '12,840' },
  { label: 'Conversion Rate', value: '4.6%' },
];

export default function DashboardTemplate({ variation = 'minimal' }) {
  return (
    <div className="container py-4" data-boodoo-theme={variation === 'dark' ? 'dark' : undefined}>
      <header className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="h3 mb-1">Overview</h1>
          <p className="text-muted mb-0">Real-time metrics and recent activity</p>
        </div>
        <button type="button" className="btn btn-primary">
          New Report
        </button>
      </header>
      <div className="row g-3 mb-4">
        {METRICS.map((m) => (
          <div key={m.label} className="col-12 col-md-4">
            <div className="card">
              <div className="card-body">
                <p className="text-muted small mb-1">{m.label}</p>
                <h2 className="h4 mb-0">{m.value}</h2>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="card">
        <div className="card-body">
          <h2 className="h5 mb-3">Recent Activity</h2>
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Event</th>
                  <th>User</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <span>Workspace created</span>
                  </td>
                  <td>
                    <span>alex@company.com</span>
                  </td>
                  <td>
                    <span className="badge bg-success">Completed</span>
                  </td>
                </tr>
                <tr>
                  <td>
                    <span>Subscription upgraded</span>
                  </td>
                  <td>
                    <span>sam@studio.io</span>
                  </td>
                  <td>
                    <span className="badge bg-primary">Active</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
