import { useState, useEffect } from 'react';
import { deliveryApi } from '../api';
import { Loader, EmptyState, StatusBadge, formatDate } from '../components/UI';
import toast from 'react-hot-toast';

export default function Deliveries() {
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const load = async () => {
    try {
      const res = await deliveryApi.getAll();
      setDeliveries(res.data.data);
    } catch (e) { toast.error(e.message); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleStatusUpdate = async (id, status) => {
    try {
      await deliveryApi.updateStatus(id, status);
      toast.success('Delivery status updated');
      load();
    } catch (e) { toast.error(e.message); }
  };

  const filtered = deliveries.filter(d => {
    const matchSearch = String(d.DELIVERY_ID).includes(search) ||
      String(d.ORDER_ID).includes(search) ||
      d.CUSTOMER_NAME?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = !statusFilter || d.STATUS === statusFilter;
    return matchSearch && matchStatus;
  });

  const STATUSES = ['PENDING', 'SHIPPED', 'IN_TRANSIT', 'DELIVERED', 'RETURNED'];

  const statusIcon = { PENDING: '📦', SHIPPED: '🚚', IN_TRANSIT: '🛣️', DELIVERED: '✅', RETURNED: '↩️' };

  return (
    <div>
      <div className="page-header">
        <div><h2>Deliveries</h2><p>Track shipments and delivery status</p></div>
        <div style={{ display: 'flex', gap: 12 }}>
          {['PENDING', 'SHIPPED', 'IN_TRANSIT', 'DELIVERED'].map(s => (
            <div key={s} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 20 }}>{statusIcon[s]}</div>
              <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>
                {deliveries.filter(d => d.STATUS === s).length} {s.replace('_', ' ').toLowerCase()}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="toolbar">
        <div className="search-input-wrap">
          <span className="search-icon">🔍</span>
          <input placeholder="Search by delivery/order ID or customer..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="filter-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          {STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
        </select>
        <span style={{ color: 'var(--text-dim)', fontSize: 13 }}>{filtered.length} deliveries</span>
      </div>

      <div className="card" style={{ padding: 0 }}>
        {loading ? <Loader /> : filtered.length === 0 ? (
          <EmptyState icon="🚚" title="No deliveries found" message="Deliveries are auto-created when an order is paid" />
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>ID</th><th>Order ID</th><th>Customer</th><th>Address</th><th>Status</th><th>Shipped</th><th>Delivered</th><th>Update Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(d => (
                  <tr key={d.DELIVERY_ID}>
                    <td><strong style={{ color: 'var(--primary-light)' }}>#{d.DELIVERY_ID}</strong></td>
                    <td>Order #{d.ORDER_ID}</td>
                    <td>{d.CUSTOMER_NAME}</td>
                    <td style={{ maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text-muted)' }}>
                      {d.ADDRESS}
                    </td>
                    <td><StatusBadge status={d.STATUS} /></td>
                    <td>{formatDate(d.SHIPPED_AT)}</td>
                    <td>{formatDate(d.DELIVERED_AT)}</td>
                    <td>
                      <select
                        style={{ fontSize: 11, padding: '4px 8px', borderRadius: 6, background: 'var(--bg-dark)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}
                        value={d.STATUS}
                        onChange={e => handleStatusUpdate(d.DELIVERY_ID, e.target.value)}
                      >
                        {STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
