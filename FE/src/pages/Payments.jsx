import { useState, useEffect } from 'react';
import { paymentApi } from '../api';
import { Loader, EmptyState, StatusBadge, formatCurrency, formatDate } from '../components/UI';
import toast from 'react-hot-toast';

export default function Payments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const res = await paymentApi.getAll();
        setPayments(res.data.data);
      } catch (e) { toast.error(e.message); }
      finally { setLoading(false); }
    })();
  }, []);

  const filtered = payments.filter(p => {
    const matchSearch = String(p.PAYMENT_ID).includes(search) ||
      String(p.ORDER_ID).includes(search) ||
      p.CUSTOMER_NAME?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = !statusFilter || p.STATUS === statusFilter;
    return matchSearch && matchStatus;
  });

  const totalCompleted = filtered.filter(p => p.STATUS === 'COMPLETED').reduce((a, p) => a + Number(p.AMOUNT), 0);

  const methodIcon = { CREDIT_CARD: '💳', DEBIT_CARD: '💳', PAYPAL: '🅿️', BANK_TRANSFER: '🏦', CASH: '💵' };

  return (
    <div>
      <div className="page-header">
        <div><h2>Payments</h2><p>Payment transaction history</p></div>
        <div style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 8, padding: '8px 16px' }}>
          <span style={{ color: 'var(--success)', fontWeight: 700, fontSize: 16 }}>{formatCurrency(totalCompleted)}</span>
          <span style={{ color: 'var(--text-dim)', fontSize: 12, marginLeft: 6 }}>total collected</span>
        </div>
      </div>

      <div className="toolbar">
        <div className="search-input-wrap">
          <span className="search-icon">🔍</span>
          <input placeholder="Search by payment/order ID or customer..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="filter-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          <option value="COMPLETED">Completed</option>
          <option value="PENDING">Pending</option>
          <option value="FAILED">Failed</option>
          <option value="REFUNDED">Refunded</option>
        </select>
        <span style={{ color: 'var(--text-dim)', fontSize: 13 }}>{filtered.length} transactions</span>
      </div>

      <div className="card" style={{ padding: 0 }}>
        {loading ? <Loader /> : filtered.length === 0 ? (
          <EmptyState icon="💳" title="No payments found" />
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Payment ID</th><th>Order ID</th><th>Customer</th><th>Amount</th><th>Method</th><th>Status</th><th>Date</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(p => (
                  <tr key={p.PAYMENT_ID}>
                    <td><strong style={{ color: 'var(--primary-light)' }}>#{p.PAYMENT_ID}</strong></td>
                    <td>Order #{p.ORDER_ID}</td>
                    <td>{p.CUSTOMER_NAME}</td>
                    <td style={{ color: 'var(--success)', fontWeight: 600 }}>{formatCurrency(p.AMOUNT)}</td>
                    <td>
                      <span>{methodIcon[p.METHOD] || '💰'} {p.METHOD?.replace('_', ' ')}</span>
                    </td>
                    <td><StatusBadge status={p.STATUS} /></td>
                    <td>{formatDate(p.PAID_AT)}</td>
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
