import { useState, useEffect } from 'react';
import { reportApi } from '../api';
import { Loader, formatCurrency, formatDate, StatusBadge } from '../components/UI';
import toast from 'react-hot-toast';
import {
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

const COLORS = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6'];

const today = new Date().toISOString().slice(0, 10);
const yearStart = `${new Date().getFullYear()}-01-01`;

export default function Reports() {
  const [tab, setTab] = useState('revenue');
  const [startDate, setStartDate] = useState(yearStart);
  const [endDate, setEndDate] = useState(today);
  const [revenue, setRevenue] = useState(null);
  const [salesReport, setSalesReport] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [sellerPerf, setSellerPerf] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchRevenue = async () => {
    setLoading(true);
    try {
      const [revRes, salesRes, catRes] = await Promise.all([
        reportApi.getTotalRevenue(startDate, endDate),
        reportApi.getSalesReport(startDate, endDate),
        reportApi.getRevenueByCategory(startDate, endDate),
      ]);
      setRevenue(revRes.data.data.revenue);
      setSalesReport(salesRes.data.data);
      setCategoryData(catRes.data.data);
    } catch (e) { toast.error(e.message); }
    finally { setLoading(false); }
  };

  const fetchTopProducts = async () => {
    setLoading(true);
    try {
      const res = await reportApi.getTopProducts(10);
      setTopProducts(res.data.data);
    } catch (e) { toast.error(e.message); }
    finally { setLoading(false); }
  };

  const fetchSellerPerf = async () => {
    setLoading(true);
    try {
      const res = await reportApi.getSellerPerformance();
      setSellerPerf(res.data.data);
    } catch (e) { toast.error(e.message); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    if (tab === 'revenue') fetchRevenue();
    if (tab === 'products') fetchTopProducts();
    if (tab === 'sellers') fetchSellerPerf();
  }, [tab]);

  const tabs = [
    { key: 'revenue', label: '💰 Revenue Report', desc: 'PL/SQL: get_total_revenue()' },
    { key: 'products', label: '🏆 Top Products', desc: 'Best selling items' },
    { key: 'sellers', label: '🏪 Seller Performance', desc: 'PL/SQL: get_seller_rating()' },
  ];

  return (
    <div>
      <div className="page-header">
        <div><h2>Reports & Analytics</h2><p>Business intelligence powered by PL/SQL procedures and functions</p></div>
      </div>

      {/* Tab Nav */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        {tabs.map(t => (
          <button
            key={t.key}
            className={`btn ${tab === t.key ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Revenue Report Tab */}
      {tab === 'revenue' && (
        <div>
          {/* Date Range */}
          <div className="card" style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', gap: 16, alignItems: 'flex-end', flexWrap: 'wrap' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Start Date</label>
                <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} style={{ width: 160 }} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>End Date</label>
                <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} style={{ width: 160 }} />
              </div>
              <button className="btn btn-primary" onClick={fetchRevenue} disabled={loading}>
                {loading ? '⏳ Loading...' : '🔍 Generate Report'}
              </button>
            </div>
          </div>

          {loading ? <Loader /> : (
            <>
              {/* Revenue Summary Cards */}
              <div className="stat-grid" style={{ marginBottom: 20 }}>
                <div className="stat-card" style={{ '--accent': '#10b981' }}>
                  <div className="stat-icon" style={{ background: 'rgba(16,185,129,0.15)' }}>💰</div>
                  <div className="stat-label">Total Revenue (PL/SQL Function)</div>
                  <div className="stat-value" style={{ fontSize: 22 }}>{formatCurrency(revenue)}</div>
                  <div className="stat-sub">{startDate} → {endDate}</div>
                </div>
                <div className="stat-card" style={{ '--accent': '#6366f1' }}>
                  <div className="stat-icon" style={{ background: 'rgba(99,102,241,0.15)' }}>🧾</div>
                  <div className="stat-label">Transactions</div>
                  <div className="stat-value">{salesReport.length}</div>
                  <div className="stat-sub">Completed payments</div>
                </div>
                <div className="stat-card" style={{ '--accent': '#0ea5e9' }}>
                  <div className="stat-icon" style={{ background: 'rgba(14,165,233,0.15)' }}>📊</div>
                  <div className="stat-label">Avg. Order Value</div>
                  <div className="stat-value" style={{ fontSize: 22 }}>
                    {formatCurrency(salesReport.length > 0 ? revenue / salesReport.length : 0)}
                  </div>
                  <div className="stat-sub">Per transaction</div>
                </div>
              </div>

              {/* Category Revenue Chart */}
              {categoryData.length > 0 && (
                <div className="chart-grid">
                  <div className="chart-card">
                    <h3>📊 Revenue by Category</h3>
                    <ResponsiveContainer width="100%" height={250}>
                      <BarChart data={categoryData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                        <XAxis dataKey="CATEGORY" stroke="#64748b" fontSize={11} />
                        <YAxis stroke="#64748b" fontSize={11} tickFormatter={v => `${(v/1000).toFixed(0)}K`} />
                        <Tooltip
                          contentStyle={{ background: '#1a1d27', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }}
                          formatter={v => ['LKR ' + Number(v).toLocaleString(), 'Revenue']}
                        />
                        <Bar dataKey="REVENUE" fill="#6366f1" radius={[4,4,0,0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="chart-card">
                    <h3>🥧 Category Share</h3>
                    <ResponsiveContainer width="100%" height={250}>
                      <PieChart>
                        <Pie data={categoryData} dataKey="REVENUE" nameKey="CATEGORY" cx="50%" cy="50%" outerRadius={90} label={({name, percent}) => `${name} ${(percent*100).toFixed(0)}%`}>
                          {categoryData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                        </Pie>
                        <Tooltip formatter={v => ['LKR ' + Number(v).toLocaleString()]} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {/* Sales Report Table (Cursor-based report) */}
              <div className="card" style={{ marginTop: 20, padding: 0 }}>
                <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
                  <h3 style={{ fontSize: 15, fontWeight: 600 }}>📋 Sales Detail Report (PL/SQL Cursor: generate_sales_report)</h3>
                </div>
                {salesReport.length === 0 ? (
                  <div style={{ padding: 24, color: 'var(--text-dim)', textAlign: 'center' }}>No sales data for selected period</div>
                ) : (
                  <div className="table-wrapper">
                    <table>
                      <thead>
                        <tr><th>Payment#</th><th>Order#</th><th>Customer</th><th>Amount</th><th>Method</th><th>Date</th></tr>
                      </thead>
                      <tbody>
                        {salesReport.map(r => (
                          <tr key={r.PAYMENT_ID}>
                            <td>#{r.PAYMENT_ID}</td>
                            <td>#{r.ORDER_ID}</td>
                            <td>{r.CUSTOMER_NAME}</td>
                            <td style={{ color: 'var(--success)', fontWeight: 600 }}>{formatCurrency(r.AMOUNT)}</td>
                            <td>{r.METHOD?.replace('_', ' ')}</td>
                            <td>{formatDate(r.PAID_AT)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {/* Top Products Tab */}
      {tab === 'products' && (
        <div>
          {loading ? <Loader /> : (
            <div className="card" style={{ padding: 0 }}>
              <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
                <h3 style={{ fontSize: 15, fontWeight: 600 }}>🏆 Top 10 Best Selling Products</h3>
              </div>
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr><th>Rank</th><th>Product</th><th>Category</th><th>Unit Price</th><th>Units Sold</th><th>Total Revenue</th></tr>
                  </thead>
                  <tbody>
                    {topProducts.map((p, i) => (
                      <tr key={p.PRODUCT_ID}>
                        <td>
                          <span style={{ fontSize: 18 }}>{i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i+1}`}</span>
                        </td>
                        <td><strong>{p.NAME}</strong></td>
                        <td><span className="badge badge-info">{p.CATEGORY}</span></td>
                        <td>{formatCurrency(p.PRICE)}</td>
                        <td><span className="badge badge-primary">{p.UNITS_SOLD} units</span></td>
                        <td style={{ color: 'var(--success)', fontWeight: 700 }}>{formatCurrency(p.REVENUE)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Seller Performance Tab */}
      {tab === 'sellers' && (
        <div>
          {loading ? <Loader /> : (
            <div className="card" style={{ padding: 0 }}>
              <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
                <h3 style={{ fontSize: 15, fontWeight: 600 }}>🏪 Seller Performance (PL/SQL Function: get_seller_rating)</h3>
              </div>
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr><th>Seller</th><th>Email</th><th>Products</th><th>Total Orders</th><th>Revenue</th><th>Rating (PL/SQL)</th></tr>
                  </thead>
                  <tbody>
                    {sellerPerf.map(s => (
                      <tr key={s.SELLER_ID}>
                        <td><strong>{s.NAME}</strong></td>
                        <td style={{ color: 'var(--text-muted)' }}>{s.EMAIL}</td>
                        <td><span className="badge badge-primary">{s.PRODUCT_COUNT || 0}</span></td>
                        <td><span className="badge badge-info">{s.TOTAL_ORDERS || 0}</span></td>
                        <td style={{ color: 'var(--success)', fontWeight: 600 }}>{formatCurrency(s.TOTAL_REVENUE)}</td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span style={{ color: '#fbbf24', fontSize: 16 }}>
                              {'★'.repeat(Math.round(s.RATING || 0))}{'☆'.repeat(5 - Math.round(s.RATING || 0))}
                            </span>
                            <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>{s.RATING || 0}/5</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
