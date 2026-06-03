import React, { useEffect, useState } from "react";
import { getDashboard } from "../api";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboard()
      .then((r) => setData(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page"><div className="loader">Loading dashboard…</div></div>;

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">Overview of your inventory system</p>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-label">Total Products</div>
          <div className="stat-value">{data?.total_products ?? 0}</div>
        </div>
        <div className="stat-card blue">
          <div className="stat-label">Total Customers</div>
          <div className="stat-value">{data?.total_customers ?? 0}</div>
        </div>
        <div className="stat-card amber">
          <div className="stat-label">Total Orders</div>
          <div className="stat-value">{data?.total_orders ?? 0}</div>
        </div>
        <div className="stat-card red">
          <div className="stat-label">Low Stock Items</div>
          <div className="stat-value">{data?.low_stock_products?.length ?? 0}</div>
        </div>
      </div>

      <div className="card">
        <div className="section-header">
          <span className="section-title">Low Stock Products</span>
          <span className="badge badge-red">≤ 10 units</span>
        </div>
        {data?.low_stock_products?.length === 0 ? (
          <div className="empty-state">All products are well-stocked ✓</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Quantity</th>
                </tr>
              </thead>
              <tbody>
                {data?.low_stock_products?.map((p) => (
                  <tr key={p.id}>
                    <td>{p.name}</td>
                    <td><span className="badge badge-blue">{p.sku}</span></td>
                    <td><span className="badge badge-red">{p.quantity}</span></td>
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
