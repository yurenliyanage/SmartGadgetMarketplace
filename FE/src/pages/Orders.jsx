import { useState, useEffect } from 'react';
import { orderApi, customerApi, productApi, paymentApi } from '../api';
import { Loader, EmptyState, Modal, StatusBadge, formatCurrency, formatDate } from '../components/UI';
import toast from 'react-hot-toast';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showPlaceModal, setShowPlaceModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showPayModal, setShowPayModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [payMethod, setPayMethod] = useState('CREDIT_CARD');
  const [saving, setSaving] = useState(false);

  // Place Order form
  const [placeForm, setPlaceForm] = useState({
    customer_id: '',
    items: [{ product_id: '', quantity: 1 }]
  });

  const load = async () => {
    try {
      const [oRes, cRes, pRes] = await Promise.all([
        orderApi.getAll(), customerApi.getAll(), productApi.getAll()
      ]);
      setOrders(oRes.data.data);
      setCustomers(cRes.data.data);
      setProducts(pRes.data.data);
    } catch (e) { toast.error(e.message); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const viewDetail = async (id) => {
    try {
      const res = await orderApi.getById(id);
      setSelectedOrder(res.data.data);
      setShowDetailModal(true);
    } catch (e) { toast.error(e.message); }
  };

  const openPayModal = (order) => {
    setSelectedOrder(order);
    setPayMethod('CREDIT_CARD');
    setShowPayModal(true);
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        customer_id: Number(placeForm.customer_id),
        items: placeForm.items.map(i => ({ product_id: Number(i.product_id), quantity: Number(i.quantity) }))
      };
      await orderApi.place(payload);
      toast.success('Order placed successfully!');
      setShowPlaceModal(false);
      setPlaceForm({ customer_id: '', items: [{ product_id: '', quantity: 1 }] });
      load();
    } catch (err) { toast.error(err.message); }
    finally { setSaving(false); }
  };

  const handleProcessPayment = async () => {
    if (!selectedOrder) return;
    setSaving(true);
    try {
      await paymentApi.process({ order_id: selectedOrder.ORDER_ID, method: payMethod });
      toast.success('Payment processed! Delivery auto-created.');
      setShowPayModal(false);
      load();
    } catch (err) { toast.error(err.message); }
    finally { setSaving(false); }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await orderApi.updateStatus(id, status);
      toast.success('Status updated');
      load();
    } catch (e) { toast.error(e.message); }
  };

  const addItem = () => setPlaceForm(f => ({ ...f, items: [...f.items, { product_id: '', quantity: 1 }] }));
  const removeItem = (idx) => setPlaceForm(f => ({ ...f, items: f.items.filter((_, i) => i !== idx) }));
  const updateItem = (idx, field, val) => {
    setPlaceForm(f => {
      const items = [...f.items];
      items[idx] = { ...items[idx], [field]: val };
      return { ...f, items };
    });
  };

  const filtered = orders.filter(o => {
    const matchSearch = String(o.ORDER_ID).includes(search) || o.CUSTOMER_NAME?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = !statusFilter || o.STATUS === statusFilter;
    return matchSearch && matchStatus;
  });

  const STATUSES = ['PENDING','PAID','PROCESSING','SHIPPED','DELIVERED','CANCELLED'];

  return (
    <div>
      <div className="page-header">
        <div><h2>Orders</h2><p>Manage customer orders</p></div>
        <button className="btn btn-primary" onClick={() => setShowPlaceModal(true)}>+ Place Order</button>
      </div>

      <div className="toolbar">
        <div className="search-input-wrap">
          <span className="search-icon">🔍</span>
          <input placeholder="Search by ID or customer..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="filter-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <span style={{ color: 'var(--text-dim)', fontSize: 13 }}>{filtered.length} orders</span>
      </div>

      <div className="card" style={{ padding: 0 }}>
        {loading ? <Loader /> : filtered.length === 0 ? (
          <EmptyState icon="🛒" title="No orders found" />
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Order ID</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th>Date</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(o => (
                  <tr key={o.ORDER_ID}>
                    <td><strong style={{ color: 'var(--primary-light)' }}>#{o.ORDER_ID}</strong></td>
                    <td>{o.CUSTOMER_NAME}</td>
                    <td><span className="badge badge-gray">{o.ITEM_COUNT || 0} items</span></td>
                    <td style={{ color: 'var(--success)', fontWeight: 600 }}>{formatCurrency(o.TOTAL_AMOUNT)}</td>
                    <td><StatusBadge status={o.STATUS} /></td>
                    <td>{formatDate(o.ORDER_DATE)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => viewDetail(o.ORDER_ID)}>👁️ View</button>
                        {o.STATUS === 'PENDING' && (
                          <button className="btn btn-success btn-sm" onClick={() => openPayModal(o)}>💳 Pay</button>
                        )}
                        <select
                          style={{ fontSize: 11, padding: '4px 8px', borderRadius: 6, background: 'var(--bg-dark)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}
                          value={o.STATUS}
                          onChange={e => handleStatusChange(o.ORDER_ID, e.target.value)}
                        >
                          {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Place Order Modal */}
      {showPlaceModal && (
        <Modal
          title="🛒 Place New Order"
          onClose={() => setShowPlaceModal(false)}
          footer={
            <>
              <button className="btn btn-secondary" onClick={() => setShowPlaceModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handlePlaceOrder} disabled={saving}>
                {saving ? 'Placing...' : 'Place Order'}
              </button>
            </>
          }
        >
          <form onSubmit={handlePlaceOrder}>
            <div className="form-group">
              <label>Customer *</label>
              <select required value={placeForm.customer_id} onChange={e => setPlaceForm({...placeForm, customer_id: e.target.value})}>
                <option value="">Select customer...</option>
                {customers.map(c => <option key={c.CUSTOMER_ID} value={c.CUSTOMER_ID}>{c.NAME} ({c.EMAIL})</option>)}
              </select>
            </div>

            <div style={{ marginBottom: 8 }}>
              <label style={{ display: 'block', marginBottom: 8 }}>Order Items *</label>
              {placeForm.items.map((item, idx) => (
                <div key={idx} style={{ display: 'flex', gap: 8, marginBottom: 8, alignItems: 'center' }}>
                  <select
                    required
                    style={{ flex: 2 }}
                    value={item.product_id}
                    onChange={e => updateItem(idx, 'product_id', e.target.value)}
                  >
                    <option value="">Select product...</option>
                    {products.map(p => (
                      <option key={p.PRODUCT_ID} value={p.PRODUCT_ID}>
                        {p.NAME} – {formatCurrency(p.PRICE)} (Stock: {p.STOCK_QTY})
                      </option>
                    ))}
                  </select>
                  <input
                    type="number" min="1" required
                    style={{ width: 70 }}
                    value={item.quantity}
                    onChange={e => updateItem(idx, 'quantity', e.target.value)}
                    placeholder="Qty"
                  />
                  {placeForm.items.length > 1 && (
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => removeItem(idx)}>✕</button>
                  )}
                </div>
              ))}
              <button type="button" className="btn btn-secondary btn-sm" onClick={addItem}>+ Add Item</button>
            </div>
          </form>
        </Modal>
      )}

      {/* Order Detail Modal */}
      {showDetailModal && selectedOrder && (
        <Modal title={`Order #${selectedOrder.ORDER_ID} Details`} onClose={() => setShowDetailModal(false)}>
          <div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-dim)' }}>Customer</div>
              <div style={{ fontWeight: 600 }}>{selectedOrder.CUSTOMER_NAME}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{selectedOrder.CUSTOMER_EMAIL}</div>
            </div>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-dim)' }}>Status</div>
              <StatusBadge status={selectedOrder.STATUS} />
            </div>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-dim)' }}>Total</div>
              <div style={{ fontWeight: 700, color: 'var(--success)' }}>{formatCurrency(selectedOrder.TOTAL_AMOUNT)}</div>
            </div>
          </div>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr><th>Product</th><th>Category</th><th>Qty</th><th>Unit Price</th><th>Subtotal</th></tr>
              </thead>
              <tbody>
                {selectedOrder.items?.map(item => (
                  <tr key={item.ITEM_ID}>
                    <td>{item.PRODUCT_NAME}</td>
                    <td><span className="badge badge-info">{item.CATEGORY}</span></td>
                    <td>{item.QUANTITY}</td>
                    <td>{formatCurrency(item.UNIT_PRICE)}</td>
                    <td style={{ fontWeight: 600 }}>{formatCurrency(item.QUANTITY * item.UNIT_PRICE)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Modal>
      )}

      {/* Payment Modal */}
      {showPayModal && selectedOrder && (
        <Modal
          title={`💳 Process Payment – Order #${selectedOrder.ORDER_ID}`}
          onClose={() => setShowPayModal(false)}
          footer={
            <>
              <button className="btn btn-secondary" onClick={() => setShowPayModal(false)}>Cancel</button>
              <button className="btn btn-success" onClick={handleProcessPayment} disabled={saving}>
                {saving ? 'Processing...' : `Pay ${formatCurrency(selectedOrder.TOTAL_AMOUNT)}`}
              </button>
            </>
          }
        >
          <div className="form-group">
            <label>Payment Method</label>
            <select value={payMethod} onChange={e => setPayMethod(e.target.value)}>
              <option value="CREDIT_CARD">💳 Credit Card</option>
              <option value="DEBIT_CARD">💳 Debit Card</option>
              <option value="PAYPAL">🅿️ PayPal</option>
              <option value="BANK_TRANSFER">🏦 Bank Transfer</option>
              <option value="CASH">💵 Cash</option>
            </select>
          </div>
          <div style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 8, padding: 12, marginTop: 8 }}>
            <div style={{ color: 'var(--success)', fontSize: 13 }}>
              ✅ After payment, a delivery record will be <strong>automatically created</strong> by the database trigger.
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
