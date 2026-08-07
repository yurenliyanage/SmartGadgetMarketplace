export function StatusBadge({ status }) {
  const map = {
    PENDING:    'badge-warning',
    PAID:       'badge-blue',
    PROCESSING: 'badge-info',
    SHIPPED:    'badge-primary',
    DELIVERED:  'badge-success',
    CANCELLED:  'badge-danger',
    COMPLETED:  'badge-success',
    FAILED:     'badge-danger',
    REFUNDED:   'badge-gray',
    IN_TRANSIT: 'badge-blue',
    RETURNED:   'badge-danger',
  };
  return (
    <span className={`badge ${map[status] || 'badge-gray'}`}>
      {status?.replace('_', ' ')}
    </span>
  );
}

export function Loader() {
  return (
    <div className="loader-wrap">
      <div className="spinner" />
    </div>
  );
}

export function EmptyState({ icon = '📭', title = 'No data found', message = '' }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">{icon}</div>
      <h3>{title}</h3>
      {message && <p>{message}</p>}
    </div>
  );
}

export function Modal({ title, onClose, children, footer }) {
  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h3>{title}</h3>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: 22, cursor: 'pointer' }}
          >×</button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  );
}

export function formatCurrency(amount) {
  return 'LKR ' + Number(amount || 0).toLocaleString('en-LK', { minimumFractionDigits: 2 });
}

export function formatDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}
