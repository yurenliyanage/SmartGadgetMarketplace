import { useState, useEffect } from 'react';
import { customerApi } from '../api';
import { Loader, EmptyState, Modal, formatDate } from '../components/UI';
import toast from 'react-hot-toast';

const emptyForm = { name: '', email: '', phone: '', address: '' };

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const res = await customerApi.getAll();
      setCustomers(res.data.data);
    } catch (e) { toast.error(e.message); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm(emptyForm); setShowModal(true); };
  const openEdit = (c) => {
    setEditing(c);
    setForm({ name: c.NAME, email: c.EMAIL, phone: c.PHONE || '', address: c.ADDRESS || '' });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await customerApi.update(editing.CUSTOMER_ID, form);
        toast.success('Customer updated!');
      } else {
        await customerApi.create(form);
        toast.success('Customer created!');
      }
      setShowModal(false);
      load();
    } catch (err) { toast.error(err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this customer?')) return;
    try {
      await customerApi.delete(id);
      toast.success('Customer deleted');
      load();
    } catch (e) { toast.error(e.message); }
  };

  const filtered = customers.filter(c =>
    c.NAME?.toLowerCase().includes(search.toLowerCase()) ||
    c.EMAIL?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="page-header">
        <div><h2>Customers</h2><p>Manage registered customers</p></div>
        <button className="btn btn-primary" onClick={openCreate}>+ Add Customer</button>
      </div>

      <div className="toolbar">
        <div className="search-input-wrap">
          <span className="search-icon">🔍</span>
          <input placeholder="Search customers..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <span style={{ color: 'var(--text-dim)', fontSize: 13 }}>{filtered.length} customers</span>
      </div>

      <div className="card" style={{ padding: 0 }}>
        {loading ? <Loader /> : filtered.length === 0 ? (
          <EmptyState icon="👥" title="No customers found" />
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>ID</th><th>Name</th><th>Email</th><th>Phone</th><th>Orders</th><th>Joined</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(c => (
                  <tr key={c.CUSTOMER_ID}>
                    <td style={{ color: 'var(--text-dim)' }}>#{c.CUSTOMER_ID}</td>
                    <td><strong>{c.NAME}</strong></td>
                    <td>{c.EMAIL}</td>
                    <td>{c.PHONE || '—'}</td>
                    <td><span className="badge badge-info">{c.ORDER_COUNT || 0} orders</span></td>
                    <td>{formatDate(c.CREATED_AT)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => openEdit(c)}>✏️ Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(c.CUSTOMER_ID)}>🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <Modal
          title={editing ? 'Edit Customer' : 'Add Customer'}
          onClose={() => setShowModal(false)}
          footer={
            <>
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSubmit} disabled={saving}>
                {saving ? 'Saving...' : editing ? 'Update' : 'Create'}
              </button>
            </>
          }
        >
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Name *</label>
                <input required value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Customer name" />
              </div>
              <div className="form-group">
                <label>Email *</label>
                <input required type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="email@example.com" />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Phone</label>
                <input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} placeholder="+94711234567" />
              </div>
              <div className="form-group">
                <label>Address</label>
                <input value={form.address} onChange={e => setForm({...form, address: e.target.value})} placeholder="Delivery address" />
              </div>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
