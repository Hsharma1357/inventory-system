import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { getOrders, getOrder, createOrder, deleteOrder, getCustomers, getProducts } from "../api";

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [showDetail, setShowDetail] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [customerId, setCustomerId] = useState("");
  const [items, setItems] = useState([{ product_id: "", quantity: 1 }]);
  const [saving, setSaving] = useState(false);

  const load = () => {
    getOrders().then((r) => setOrders(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    getCustomers().then((r) => setCustomers(r.data));
    getProducts().then((r) => setProducts(r.data));
  }, []);

  const addItem = () => setItems([...items, { product_id: "", quantity: 1 }]);
  const removeItem = (i) => setItems(items.filter((_, idx) => idx !== i));
  const updateItem = (i, field, val) => {
    const updated = [...items];
    updated[i] = { ...updated[i], [field]: val };
    setItems(updated);
  };

  const handleCreate = async () => {
    if (!customerId) { toast.error("Select a customer"); return; }
    if (items.some((it) => !it.product_id)) { toast.error("Select product for all items"); return; }
    if (items.some((it) => parseInt(it.quantity) < 1)) { toast.error("Quantity must be at least 1"); return; }
    setSaving(true);
    try {
      await createOrder({
        customer_id: parseInt(customerId),
        items: items.map((it) => ({ product_id: parseInt(it.product_id), quantity: parseInt(it.quantity) })),
      });
      toast.success("Order created successfully");
      setShowCreate(false);
      setCustomerId("");
      setItems([{ product_id: "", quantity: 1 }]);
      load();
      getProducts().then((r) => setProducts(r.data));
    } catch (e) {
      toast.error(e.response?.data?.detail || "Error creating order");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Cancel this order? Stock will be restored.")) return;
    try {
      await deleteOrder(id);
      toast.success("Order cancelled");
      load();
      getProducts().then((r) => setProducts(r.data));
    } catch (e) {
      toast.error("Error cancelling order");
    }
  };

  const openDetail = async (id) => {
    const r = await getOrder(id);
    setShowDetail(r.data);
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Orders</h1>
        <p className="page-subtitle">Track and manage customer orders</p>
      </div>

      <div className="card">
        <div className="section-header">
          <span className="section-title">{orders.length} Orders</span>
          <button className="btn btn-primary" onClick={() => setShowCreate(true)}>+ New Order</button>
        </div>
        {loading ? (
          <div className="loader">Loading…</div>
        ) : orders.length === 0 ? (
          <div className="empty-state">No orders yet.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>#</th><th>Customer</th><th>Total</th><th>Status</th><th>Date</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td style={{ fontFamily: "var(--mono)", color: "var(--text-muted)" }}>#{o.id}</td>
                    <td>{o.customer?.name ?? `Customer #${o.customer_id}`}</td>
                    <td style={{ fontFamily: "var(--mono)" }}>₹{o.total_amount.toFixed(2)}</td>
                    <td><span className={`badge ${o.status === "pending" ? "badge-amber" : "badge-green"}`}>{o.status}</span></td>
                    <td style={{ color: "var(--text-muted)", fontSize: 12 }}>{new Date(o.created_at).toLocaleDateString()}</td>
                    <td style={{ display: "flex", gap: 8 }}>
                      <button className="btn btn-ghost" onClick={() => openDetail(o.id)}>View</button>
                      <button className="btn btn-danger" onClick={() => handleDelete(o.id)}>Cancel</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Modal */}
      {showCreate && (
        <div className="modal-backdrop" onClick={() => setShowCreate(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-title">New Order</div>
            <div className="form-group" style={{ marginBottom: 20 }}>
              <label>Customer</label>
              <select value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
                <option value="">Select customer…</option>
                {customers.map((c) => <option key={c.id} value={c.id}>{c.name} — {c.email}</option>)}
              </select>
            </div>
            <div style={{ marginBottom: 8, fontSize: 12, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.6px" }}>Order Items</div>
            {items.map((item, i) => (
              <div className="item-row" key={i}>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Product</label>
                  <select value={item.product_id} onChange={(e) => updateItem(i, "product_id", e.target.value)}>
                    <option value="">Select…</option>
                    {products.map((p) => <option key={p.id} value={p.id}>{p.name} (stock: {p.quantity}) — ₹{p.price}</option>)}
                  </select>
                </div>
                <div className="form-group" style={{ flex: "0 0 90px" }}>
                  <label>Qty</label>
                  <input type="number" min="1" value={item.quantity} onChange={(e) => updateItem(i, "quantity", e.target.value)} />
                </div>
                {items.length > 1 && (
                  <button className="btn btn-danger" style={{ marginBottom: 0, alignSelf: "flex-end" }} onClick={() => removeItem(i)}>✕</button>
                )}
              </div>
            ))}
            <button className="btn btn-ghost" style={{ marginBottom: 16 }} onClick={addItem}>+ Add Item</button>
            <div className="form-actions">
              <button className="btn btn-primary" onClick={handleCreate} disabled={saving}>
                {saving ? "Placing…" : "Place Order"}
              </button>
              <button className="btn btn-ghost" onClick={() => setShowCreate(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {showDetail && (
        <div className="modal-backdrop" onClick={() => setShowDetail(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-title">Order #{showDetail.id}</div>
            <div style={{ marginBottom: 16, color: "var(--text-muted)", fontSize: 13 }}>
              Customer: <strong style={{ color: "var(--text)" }}>{showDetail.customer?.name}</strong><br />
              Email: {showDetail.customer?.email}<br />
              Date: {new Date(showDetail.created_at).toLocaleString()}
            </div>
            <table style={{ width: "100%", fontSize: 13 }}>
              <thead>
                <tr>
                  <th style={{ textAlign: "left", padding: "8px 0", color: "var(--text-muted)", borderBottom: "1px solid var(--border)" }}>Product</th>
                  <th style={{ textAlign: "right", padding: "8px 0", color: "var(--text-muted)", borderBottom: "1px solid var(--border)" }}>Qty</th>
                  <th style={{ textAlign: "right", padding: "8px 0", color: "var(--text-muted)", borderBottom: "1px solid var(--border)" }}>Unit</th>
                  <th style={{ textAlign: "right", padding: "8px 0", color: "var(--text-muted)", borderBottom: "1px solid var(--border)" }}>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {showDetail.items.map((it) => (
                  <tr key={it.id}>
                    <td style={{ padding: "8px 0", borderBottom: "1px solid var(--border)" }}>{it.product?.name ?? `Product #${it.product_id}`}</td>
                    <td style={{ textAlign: "right", padding: "8px 0", borderBottom: "1px solid var(--border)" }}>{it.quantity}</td>
                    <td style={{ textAlign: "right", padding: "8px 0", fontFamily: "var(--mono)", borderBottom: "1px solid var(--border)" }}>₹{it.unit_price.toFixed(2)}</td>
                    <td style={{ textAlign: "right", padding: "8px 0", fontFamily: "var(--mono)", borderBottom: "1px solid var(--border)" }}>₹{(it.quantity * it.unit_price).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 16, fontSize: 18, fontWeight: 600, fontFamily: "var(--mono)", color: "var(--accent)" }}>
              Total: ₹{showDetail.total_amount.toFixed(2)}
            </div>
            <div className="form-actions" style={{ marginTop: 20 }}>
              <button className="btn btn-ghost" onClick={() => setShowDetail(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
