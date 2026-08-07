import { useState, useEffect } from 'react';
import { logsApi } from '../api';
import { Loader, EmptyState, formatDate } from '../components/UI';
import toast from 'react-hot-toast';

const actionIcons = {
  LOGIN: '🔑',
  LOGOUT: '🚪',
  PRODUCT_VIEW: '👁️',
  SEARCH_QUERY: '🔍',
  ORDER_PLACED: '🛒',
  PAYMENT_ATTEMPT: '💳',
  DELIVERY_UPDATE: '🚚'
};

const actionColors = {
  LOGIN: 'var(--success)',
  LOGOUT: 'var(--text-dim)',
  PRODUCT_VIEW: 'var(--info)',
  SEARCH_QUERY: 'var(--primary)',
  ORDER_PLACED: 'var(--warning)',
  PAYMENT_ATTEMPT: 'var(--success)',
  DELIVERY_UPDATE: 'var(--primary-light)'
};

export default function ActivityLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadLogs = async () => {
    try {
      const res = await logsApi.getAll();
      setLogs(res.data.data);
    } catch (e) {
      toast.error('Failed to load logs. Is MongoDB running?');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
    const interval = setInterval(loadLogs, 10000); // Poll every 10s
    return () => clearInterval(interval);
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Activity Logs (MongoDB)</h2>
          <p>Real-time event tracking powered by Mongoose NoSQL</p>
        </div>
        <button className="btn btn-secondary" onClick={loadLogs}>🔄 Refresh</button>
      </div>

      <div className="card" style={{ padding: 0 }}>
        {loading ? <Loader /> : logs.length === 0 ? (
          <EmptyState icon="🗄️" title="No activity yet" message="Interact with the system to see MongoDB logs" />
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Event</th>
                  <th>User</th>
                  <th>Details (JSON)</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {logs.map(log => (
                  <tr key={log._id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: 20 }}>{actionIcons[log.action] || '⚡'}</span>
                        <span style={{ color: actionColors[log.action] || '#fff', fontWeight: 600 }}>
                          {log.action.replace('_', ' ')}
                        </span>
                      </div>
                    </td>
                    <td>{log.user}</td>
                    <td>
                      <pre style={{ 
                        margin: 0, 
                        background: 'rgba(0,0,0,0.2)', 
                        padding: '6px 10px', 
                        borderRadius: 6,
                        fontSize: 11,
                        color: 'var(--primary-light)'
                      }}>
                        {JSON.stringify(log.details, null, 2)}
                      </pre>
                    </td>
                    <td style={{ color: 'var(--text-dim)' }}>
                      {new Date(log.timestamp).toLocaleString('en-GB')}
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
