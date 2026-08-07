import { useState, useEffect } from 'react';
import { productApi, sellerApi } from '../api';
import { Loader, EmptyState, Modal, formatCurrency } from '../components/UI';
import toast from 'react-hot-toast';

const emptyForm = { seller_id: '', name: '', category: '', description: '', price: '', stock_qty: '' };

const CATEGORIES = ['Smartphone', 'Laptop', 'Tablet', 'Headphones', 'Smartwatch', 'Accessories', 'Gaming', 'Drone', 'Camera'];

export default function Products() {
  const [products, setProducts] = useState([]);
  const [sellers, setSellers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const [viewProduct, setViewProduct] = useState(null);

  const load = async (searchQuery = '') => {
    try {
      const [pRes, sRes] = await Promise.all([
        productApi.getAll(searchQuery ? { search: searchQuery } : undefined), 
        sellerApi.getAll()
      ]);
      setProducts(pRes.data.data);
      setSellers(sRes.data.data);
    } catch (e) { toast.error(e.message); }
    finally { setLoading(false); }
  };

  // Debounced search for the backend
  useEffect(() => {
    const timer = setTimeout(() => {
      load(search);
    }, 800);
    return () => clearTimeout(timer);
  }, [search]);

  const openCreate = () => { setEditing(null); setForm(emptyForm); setShowModal(true); };
  const openEdit = (p) => {
    setEditing(p);
    setForm({
      seller_id: p.SELLER_ID, name: p.NAME, category: p.CATEGORY,
      description: p.DESCRIPTION || '', price: p.PRICE, stock_qty: p.STOCK_QTY
    });
    setShowModal(true);
  };

  const handleView = async (id) => {
    try {
      // Hitting the backend endpoint purely to trigger the PRODUCT_VIEW log
      const res = await productApi.getById(id);
      setViewProduct(res.data.data);
    } catch (e) { toast.error(e.message); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, price: Number(form.price), stock_qty: Number(form.stock_qty), seller_id: Number(form.seller_id) };
      if (editing) {
        await productApi.update(editing.PRODUCT_ID, payload);
        toast.success('Product updated!');
      } else {
        await productApi.create(payload);
        toast.success('Product created!');
      }
      setShowModal(false);
      load();
    } catch (err) { toast.error(err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return;
    try {
      await productApi.delete(id);
      toast.success('Product deleted');
      load();
    } catch (e) { toast.error(e.message); }
  };

  const filtered = products.filter(p => {
    const matchSearch = p.NAME?.toLowerCase().includes(search.toLowerCase()) || p.SELLER_NAME?.toLowerCase().includes(search.toLowerCase());
    const matchCat = !catFilter || p.CATEGORY === catFilter;
    return matchSearch && matchCat;
  });

  const categories = [...new Set(products.map(p => p.CATEGORY))];

  return (
    <div>
      <div className="page-header">
        <div><h2>Products</h2><p>Manage gadget product listings</p></div>
        <button className="btn btn-primary" onClick={openCreate}>+ Add Product</button>
      </div>

      <div className="toolbar">
        <div className="search-input-wrap">
          <span className="search-icon">🔍</span>
          <input placeholder="Search products..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="filter-select" value={catFilter} onChange={e => setCatFilter(e.target.value)}>
          <option value="">All Categories</option>
          {categories.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <span style={{ color: 'var(--text-dim)', fontSize: 13 }}>{filtered.length} products</span>
      </div>

      <div className="card" style={{ padding: 0 }}>
        {loading ? <Loader /> : filtered.length === 0 ? (
          <EmptyState icon="📦" title="No products found" />
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>ID</th><th>Name</th><th>Category</th><th>Seller</th><th>Price</th><th>Stock</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(p => (
                  <tr key={p.PRODUCT_ID}>
                    <td style={{ color: 'var(--text-dim)' }}>#{p.PRODUCT_ID}</td>
                    <td>
                      <strong>{p.NAME}</strong>
                      {p.DESCRIPTION && (
                        <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 2, maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {p.DESCRIPTION}
                        </div>
                      )}
                    </td>
                    <td><span className="badge badge-info">{p.CATEGORY}</span></td>
                    <td>{p.SELLER_NAME}</td>
                    <td style={{ color: 'var(--success)', fontWeight: 600 }}>{formatCurrency(p.PRICE)}</td>
                    <td>
                      <span className={`badge ${p.STOCK_QTY === 0 ? 'badge-danger' : p.STOCK_QTY < 10 ? 'badge-warning' : 'badge-success'}`}>
                        {p.STOCK_QTY} units
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => handleView(p.PRODUCT_ID)}>👁️ View</button>
                        <button className="btn btn-secondary btn-sm" onClick={() => openEdit(p)}>✏️ Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p.PRODUCT_ID)}>🗑️</button>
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
          title={editing ? 'Edit Product' : 'Add Product'}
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
            <div className="form-group">
              <label>Product Name *</label>
              <input required value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="e.g. Samsung Galaxy S24" />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Seller *</label>
                <select required value={form.seller_id} onChange={e => setForm({...form, seller_id: e.target.value})}>
                  <option value="">Select seller...</option>
                  {sellers.map(s => <option key={s.SELLER_ID} value={s.SELLER_ID}>{s.NAME}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Category *</label>
                <select required value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
                  <option value="">Select category...</option>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Price (LKR) *</label>
                <input required type="number" min="0" value={form.price} onChange={e => setForm({...form, price: e.target.value})} placeholder="e.g. 249900" />
              </div>
              <div className="form-group">
                <label>Stock Qty *</label>
                <input required type="number" min="0" value={form.stock_qty} onChange={e => setForm({...form, stock_qty: e.target.value})} placeholder="e.g. 50" />
              </div>
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Product description..." />
            </div>
          </form>
        </Modal>
      )}

      {viewProduct && (
        <Modal title="Product Details" onClose={() => setViewProduct(null)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ fontSize: 24, fontWeight: 700 }}>{viewProduct.NAME}</div>
            <div><span className="badge badge-info">{viewProduct.CATEGORY}</span></div>
            <div style={{ color: 'var(--success)', fontSize: 20, fontWeight: 600 }}>{formatCurrency(viewProduct.PRICE)}</div>
            <div style={{ color: 'var(--text-dim)' }}>{viewProduct.DESCRIPTION || 'No description provided.'}</div>
            <div style={{ marginTop: 12, padding: 12, background: 'var(--bg-dark)', borderRadius: 8 }}>
              <div style={{ marginBottom: 4 }}><strong>Stock:</strong> {viewProduct.STOCK_QTY} units</div>
              <div><strong>Seller:</strong> {viewProduct.SELLER_NAME || viewProduct.SELLER_ID}</div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
