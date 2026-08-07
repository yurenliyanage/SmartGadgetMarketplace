import { useState, useEffect } from 'react';
import { reportApi } from '../api';
import { Loader, formatCurrency, formatDate, StatusBadge } from '../components/UI';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

const COLORS = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6'];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [monthly, setMonthly] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [statsRes, monthlyRes] = await Promise.all([
          reportApi.getDashboard(),
          reportApi.getMonthlyRevenue(new Date().getFullYear()),
        ]);
        setStats(statsRes.data.data);
        setMonthly(monthlyRes.data.data || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <Loader />;

  const statCards = [
    { label: 'Total Revenue', value: formatCurrency(stats?.TOTAL || stats?.totalRevenue), icon: '💰', accent: '#10b981', accentBg: 'rgba(16,185,129,0.15)' },
    { label: 'Total Orders', value: stats?.ORDER_COUNT || 0, icon: '🛒', accent: '#6366f1', accentBg: 'rgba(99,102,241,0.15)' },
    { label: 'Customers', value: stats?.CUSTOMER_COUNT || 0, icon: '👥', accent: '#0ea5e9', accentBg: 'rgba(14,165,233,0.15)' },
    { label: 'Products', value: stats?.PRODUCT_COUNT || 0, icon: '📦', accent: '#f59e0b', accentBg: 'rgba(245,158,11,0.15)' },
    { label: 'Sellers', value: stats?.SELLER_COUNT || 0, icon: '🏪', accent: '#8b5cf6', accentBg: 'rgba(139,92,246,0.15)' },
    { label: 'Pending Orders', value: stats?.PENDING_ORDERS || 0, icon: '⏳', accent: '#ef4444', accentBg: 'rgba(239,68,68,0.15)' },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Dashboard</h2>
          <p>Smart Gadget Marketplace – Overview</p>
        </div>
        <span style={{ color: 'var(--text-dim)', fontSize: 13 }}>
          {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </span>
      </div>

      {/* Stat Cards */}
      <div className="stat-grid">
        {statCards.map((s) => (
          <div className="stat-card" key={s.label} style={{ '--accent': s.accent }}>
            <div className="stat-icon" style={{ background: s.accentBg }}>{s.icon}</div>
            <div className="stat-label">{s.label}</div>
            <div className="stat-value">{s.value}</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="chart-grid">
        {/* Monthly Revenue Area Chart */}
        <div className="chart-card" style={{ gridColumn: '1 / -1' }}>
          <h3>📈 Monthly Revenue {new Date().getFullYear()}</h3>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={monthly}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="MONTH_NAME" stroke="#64748b" fontSize={12} />
              <YAxis stroke="#64748b" fontSize={12} tickFormatter={(v) => `${(v/1000).toFixed(0)}K`} />
              <Tooltip
                contentStyle={{ background: '#1a1d27', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }}
                formatter={(v) => ['LKR ' + Number(v).toLocaleString(), 'Revenue']}
              />
              <Area type="monotone" dataKey="REVENUE" stroke="#6366f1" strokeWidth={2} fill="url(#revGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Orders & Low Stock */}
      <div className="chart-grid">
        <div className="chart-card">
          <h3>🕐 Recent Orders</h3>
          {stats?.recentOrders?.length > 0 ? (
            <div className="table-wrapper" style={{ marginTop: 8 }}>
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Customer</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentOrders.map((o) => (
                    <tr key={o.ORDER_ID}>
                      <td>#{o.ORDER_ID}</td>
                      <td>{o.CUSTOMER_NAME}</td>
                      <td>{formatCurrency(o.TOTAL_AMOUNT)}</td>
                      <td><StatusBadge status={o.STATUS} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <p style={{ color: 'var(--text-dim)', marginTop: 12 }}>No recent orders</p>}
        </div>

        <div className="chart-card">
          <h3>⚠️ Low Stock Products</h3>
          {stats?.lowStockProducts?.length > 0 ? (
            <div className="table-wrapper" style={{ marginTop: 8 }}>
              <table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Stock</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.lowStockProducts.map((p) => (
                    <tr key={p.PRODUCT_ID}>
                      <td style={{ maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.NAME}</td>
                      <td>{p.CATEGORY}</td>
                      <td>
                        <span className={`badge ${p.STOCK_QTY === 0 ? 'badge-danger' : 'badge-warning'}`}>
                          {p.STOCK_QTY}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div style={{ color: 'var(--success)', marginTop: 12 }}>✅ All products well stocked!</div>
          )}
        </div>
      </div>
    </div>
  );
}
