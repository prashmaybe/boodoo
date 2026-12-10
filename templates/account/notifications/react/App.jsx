import 'boodoo/css';

const ITEMS = [
  {
    id: 1,
    title: 'Deployment succeeded',
    desc: 'Production build v1.4.0 is now live.',
    unread: true,
    time: 'Just now',
  },
  {
    id: 2,
    title: 'New team member',
    desc: 'Sam joined your workspace.',
    unread: false,
    time: '2h ago',
  },
];

export default function NotificationsTemplate({ variation = 'minimal' }) {
  return (
    <main className="container py-5" data-boodoo-theme={variation === 'dark' ? 'dark' : undefined}>
      <div className="row justify-content-center">
        <div className="col-12 col-lg-8">
          <header className="d-flex justify-content-between align-items-center mb-4">
            <h1 className="h3 mb-0">Notifications</h1>
            <button type="button" className="btn btn-outline-secondary btn-sm">
              Mark all as read
            </button>
          </header>
          <div className="card">
            <div className="card-body">
              {ITEMS.map((item, idx) => (
                <div
                  key={item.id}
                  className={`d-flex justify-content-between align-items-start ${idx < ITEMS.length - 1 ? 'pb-3 mb-3 border-bottom' : ''}`}
                >
                  <div>
                    <h2 className="h6 mb-1">{item.title}</h2>
                    <p className="text-muted small mb-0">{item.desc}</p>
                  </div>
                  {item.unread ? (
                    <span className="badge bg-primary">New</span>
                  ) : (
                    <small className="text-muted">{item.time}</small>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
