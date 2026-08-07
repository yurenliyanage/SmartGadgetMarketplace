import { NavLink, useLocation } from 'react-router-dom';

const navItems = [
  { section: 'Overview', items: [
    { to: '/', label: 'Dashboard', icon: '📊' },
    { to: '/reports', label: 'Reports', icon: '📈' },
  ]},
  { section: 'Catalog', items: [
    { to: '/products', label: 'Products', icon: '📦' },
    { to: '/sellers', label: 'Sellers', icon: '🏪' },
  ]},
  { section: 'Operations', items: [
    { to: '/customers', label: 'Customers', icon: '👥' },
    { to: '/orders', label: 'Orders', icon: '🛒' },
    { to: '/payments', label: 'Payments', icon: '💳' },
    { to: '/deliveries', label: 'Deliveries', icon: '🚚' },
  ]},
  { section: 'System', items: [
    { to: '/logs', label: 'Activity Logs', icon: '🗄️' },
  ]},
];

export default function Sidebar({ onLogout }) {
  const location = useLocation();

  const handleLogout = async () => {
    try {
      const { authApi } = await import('../api');
      await authApi.logout({ username: 'admin' });
    } catch (e) { console.error('Logout log failed', e); }
    localStorage.removeItem('sg_token');
    onLogout();
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">🛍️</div>
        <div>
          <h1>SmartGadget</h1>
          <span>Marketplace</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((section) => (
          <div key={section.section}>
            <div className="nav-section-title">{section.section}</div>
            {section.items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `nav-item ${isActive ? 'active' : ''}`
                }
              >
                <span className="nav-icon">{item.icon}</span>
                {item.label}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div style={{ marginBottom: 12 }}>
          <button className="btn btn-secondary btn-sm" style={{ width: '100%', borderColor: 'rgba(255,255,255,0.1)' }} onClick={handleLogout}>
            🚪 Logout Admin
          </button>
        </div>
        <div style={{ color: 'var(--success)' }}>🔌 Oracle XE · Connected</div>
        <div style={{ color: 'var(--success)', marginTop: 2 }}>🍃 MongoDB · Connected</div>
        <div style={{ marginTop: 6, color: 'var(--text-muted)' }}>v1.0.0 · Smart Gadget</div>
      </div>
    </aside>
  );
}
