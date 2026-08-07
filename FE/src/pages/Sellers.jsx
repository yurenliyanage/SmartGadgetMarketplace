import { useState, useEffect } from 'react';
import { sellerApi } from '../api';
import { Loader, EmptyState, Modal, formatDate } from '../components/UI';
import toast from 'react-hot-toast';

const emptyForm = { name: '', email: '', phone: '', address: '' };

export default function Sellers() {
  const [sellers, setSellers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const res = await sellerApi.getAll();
      setSellers(res.data.data);
    } catch (e) { toast.error(e.message); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm(emptyForm); setShowModal(true); };
  const openEdit = (s) => { setEditing(s); setForm({ name: s.NAME, email: s.EMAIL, phone: s.PHONE || '', address: s.ADDRESS || '' }); setShowModal(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await sellerApi.update(editing.SELLER_ID, form);
        toast.success('Seller updated!');
      } else {
        await sellerApi.create(form);
        toast.success('Seller created!');
      }
      setShowModal(false);
      load();
    } catch (err) { toast.error(err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this seller?')) return;
    try {
      await sellerApi.delete(id);
      toast.success('Seller deleted');
      load();
    } catch (e) { toast.error(e.message); }
  };

  const filtered = sellers.filter(s =>
    s.NAME?.toLowerCase().includes(search.toLowerCase()) ||
    s.EMAIL?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="page-header">
        <div><h2>Sellers</h2><p>Manage marketplace sellers</p></div>
        <button className="btn btn-primary" onClick={openCreate}>+ Add Seller</button>
      </div>

      <div className="toolbar">
        <div className="search-input-wrap">
          <span className="search-icon">🔍</span>
          <input placeholder="Search sellers..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <span style={{ color: 'var(--text-dim)', fontSize: 13 }}>{filtered.length} sellers</span>
      </div>

      <div className="card" style={{ padding: 0 }}>
        {loading ? <Loader /> : filtered.length === 0 ? (
          <EmptyState icon="🏪" title="No sellers found" message="Add your first seller to get started" />
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>ID</th><th>Name</th><th>Email</th><th>Phone</th><th>Products</th><th>Joined</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(s => (
                  <tr key={s.SELLER_ID}>
                    <td style={{ color: 'var(--text-dim)' }}>#{s.SELLER_ID}</td>
                    <td><strong>{s.NAME}</strong></td>
                    <td>{s.EMAIL}</td>
                    <td>{s.PHONE || '—'}</td>
                    <td><span className="badge badge-primary">{s.PRODUCT_COUNT || 0} products</span></td>
                    <td>{formatDate(s.CREATED_AT)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => openEdit(s)}>✏️ Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(s.SELLER_ID)}>🗑️</button>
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
          title={editing ? 'Edit Seller' : 'Add Seller'}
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
                <input required value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Seller name" />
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
                <input value={form.address} onChange={e => setForm({...form, address: e.target.value})} placeholder="Business address" />
              </div>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
