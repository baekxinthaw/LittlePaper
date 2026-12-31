'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

type Order = {
  id: string;
  orderNo: string;
  subtotal: number;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  createdAt: string;
  customer: {
    name: string;
    phone: string;
    city: string;
    address: string;
  };
  items: {
    productName: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }[];
};

type Product = {
  id: string;
  sku: string | null;
  name: string;
  category: string;
  description: string;
  imageUrl: string;
  price: number;
  stock: number;
  active: boolean;
};

type SalesReport = {
  totalRevenue: number;
  totalOrders: number;
  paidOrders: number;
  unpaidOrders: number;
  todaySales: number;
  monthlySales: number;
};

type Customer = {
  id: string;
  name: string;
  phone: string;
  city: string;
  address: string;
  createdAt: string;
  _count: { orders: number };
  orders: {
    id: string;
    orderNo: string;
    subtotal: number;
    status: string;
    paymentStatus: string;
    createdAt: string;
  }[];
};

const emptyForm = {
  sku: '',
  name: '',
  category: 'Stationery',
  description: '',
  imageUrl: '',
  price: '0',
  stock: '0',
};

export default function Admin() {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [paymentFilter, setPaymentFilter] = useState('ALL');
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [salesReport, setSalesReport] = useState<SalesReport | null>(null);
  const [reportLoading, setReportLoading] = useState(true);
  const [customerSearch, setCustomerSearch] = useState('');
  const [customersLoading, setCustomersLoading] = useState(true);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  async function loadProducts() {
    setLoading(true);
    try {
      const response = await fetch('/api/admin/products');
      if (!response.ok) throw new Error('Cannot load products');
      setProducts(await response.json());
    } catch {
      setMessage('Product စာရင်း ရယူလို့မရပါ။ ပြန်လည်စမ်းကြည့်ပါ။');
    } finally {
      setLoading(false);
    }
  }

  async function loadOrders() {
    setOrdersLoading(true);
    try {
      const response = await fetch('/api/admin/orders');
      if (!response.ok) throw new Error('Cannot load orders');
      setOrders(await response.json());
    } catch {
      setMessage('Order စာရင်း ရယူလို့မရပါ။');
    } finally {
      setOrdersLoading(false);
    }
  }

  async function loadSalesReport() {
    setReportLoading(true);
    try {
      const response = await fetch('/api/admin/reports/sales');
      if (!response.ok) throw new Error('Cannot load sales report');
      setSalesReport(await response.json());
    } catch {
      setMessage('Sales Report ရယူလို့မရပါ။');
    } finally {
      setReportLoading(false);
    }
  }

  async function loadCustomers(query = customerSearch) {
    setCustomersLoading(true);
    try {
      const response = await fetch(
        `/api/admin/customers?q=${encodeURIComponent(query)}`
      );
      if (!response.ok) throw new Error('Cannot load customers');
      setCustomers(await response.json());
    } catch {
      setMessage('Customer စာရင်း ရယူလို့မရပါ။');
    } finally {
      setCustomersLoading(false);
    }
  }

  async function updateOrder(
    orderId: string,
    field: 'status' | 'paymentStatus',
    value: string
  ) {
    try {
      const response = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [field]: value }),
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Update failed');

      setMessage('Order ပြင်ဆင်ပြီးပါပြီ။');
      await loadOrders();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Update မအောင်မြင်ပါ။');
    }
  }

  useEffect(() => {
    loadProducts();
    loadOrders();
    loadCustomers('');
    loadSalesReport();
  }, []);

  function changeField(field: string, value: string) {
    setForm(current => ({ ...current, [field]: value }));
  }

  function startEdit(product: Product) {
    setEditing(product.id);
    setForm({
      sku: product.sku || '',
      name: product.name,
      category: product.category,
      description: product.description,
      imageUrl: product.imageUrl,
      price: String(product.price),
      stock: String(product.stock),
    });
    setMessage('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function resetForm() {
    setEditing(null);
    setForm(emptyForm);
  }

  async function saveProduct(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage('');

    const payload = {
      ...form,
      price: Number(form.price),
      stock: Number(form.stock),
      sku: form.sku.trim() || null,
    };

    try {
      const response = await fetch(
        editing ? `/api/admin/products/${editing}` : '/api/admin/products',
        {
          method: editing ? 'PATCH' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }
      );

      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Save failed');

      setMessage(editing ? 'Product ပြင်ဆင်ပြီးပါပြီ။' : 'Product အသစ်ထည့်ပြီးပါပြီ။');
      resetForm();
      await loadProducts();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'အမှားတစ်ခု ဖြစ်နေပါတယ်။');
    } finally {
      setSaving(false);
    }
  }

  async function deleteProduct(product: Product) {
    if (!window.confirm(`"${product.name}" ကို ဖျက်မှာ သေချာပါသလား?`)) return;

    try {
      const response = await fetch(`/api/admin/products/${product.id}`, {
        method: 'DELETE',
      });
      const result = await response.json();

      if (response.status === 409) {
        const deactivate = window.confirm(
          'ဒီ Product မှာ Order History ရှိပါတယ်။ ဖျက်မရပါ။ အရောင်းပိတ်ထားမလား?'
        );

        if (deactivate) {
          const update = await fetch(`/api/admin/products/${product.id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ active: false }),
          });
          if (!update.ok) throw new Error('Update failed');
          setMessage('Product ကို အရောင်းပိတ်ပြီးပါပြီ။');
        }
      } else if (!response.ok) {
        throw new Error(result.error || 'Delete failed');
      } else {
        setMessage('Product ဖျက်ပြီးပါပြီ။');
      }

      await loadProducts();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'အမှားတစ်ခု ဖြစ်နေပါတယ်။');
    }
  }

  return (
    <main className="wrap">
      <div className="nav">
        <a className="brand" href="/">Little Paper ♡</a>
        <div style={{ display: 'flex', gap: 16 }}>
          <Link href="/">View shop →</Link>
          <Link href="/api/admin/logout">Logout</Link>
        </div>
      </div>

      <div className="sectionhead">
        <div>
          <div className="eyebrow">Management workspace</div>
          <h2>Admin Dashboard</h2>
        </div>
        <span className="muted">Little Paper</span>
      </div>

      <div className="adminlayout">
        <aside className="panel side">
          <h3 style={{ color: 'var(--navy)' }}>Admin menu</h3>
          <a href="#products">Products</a>
          <a href="#products">Inventory</a>
          <a href="#orders">Orders</a>
          <a href="#payments">Payment Management</a>
          <a href="#sales">Sales Report</a>
          <a href="#customers">Customers</a>
          <a href="#integrations">Integrations</a>
        </aside>

        <section>
          <div className="panel" id="products">
            <h3>{editing ? 'Edit Product' : 'Add New Product'}</h3>

            <form onSubmit={saveProduct} style={{ display: 'grid', gap: 12 }}>
              <label>
                Product Name *
                <input required value={form.name}
                  onChange={e => changeField('name', e.target.value)}
                  placeholder="Product name" />
              </label>

              <label>
                SKU
                <input value={form.sku}
                  onChange={e => changeField('sku', e.target.value)}
                  placeholder="Optional product code" />
              </label>

              <label>
                Category
                <input value={form.category}
                  onChange={e => changeField('category', e.target.value)} />
              </label>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <label>
                  Price (MMK) *
                  <input required type="number" min="0" step="1"
                    value={form.price}
                    onChange={e => changeField('price', e.target.value)} />
                </label>
                <label>
                  Stock *
                  <input required type="number" min="0" step="1"
                    value={form.stock}
                    onChange={e => changeField('stock', e.target.value)} />
                </label>
              </div>

              <label>
                Image URL
                <input value={form.imageUrl}
                  onChange={e => changeField('imageUrl', e.target.value)}
                  placeholder="https://..." />
              </label>

              <label>
                Description
                <textarea rows={3} value={form.description}
                  onChange={e => changeField('description', e.target.value)} />
              </label>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button type="submit" disabled={saving}>
                  {saving ? 'Saving...' : editing ? 'Update Product' : 'Add Product'}
                </button>
                {editing && (
                  <button type="button" onClick={resetForm}>Cancel</button>
                )}
              </div>
            </form>

            {message && <p role="status" style={{ marginTop: 12 }}>{message}</p>}
          </div>

          <div className="panel" style={{ marginTop: 16 }}>
            <div className="sectionhead">
              <h3>Product List ({products.length})</h3>
              <button type="button" onClick={loadProducts}>Refresh</button>
            </div>

            {loading ? <p>Loading products...</p> : products.length === 0 ? (
              <p className="muted">Product မရှိသေးပါ။ အပေါ်မှာ Product အသစ်ထည့်နိုင်ပါတယ်။</p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table className="table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Price</th>
                      <th>Stock</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map(product => (
                      <tr key={product.id}>
                        <td>
                          <strong>{product.name}</strong>
                          <br />
                          <small>{product.category}</small>
                        </td>
                        <td>{product.price.toLocaleString()} MMK</td>
                        <td>{product.stock}</td>
                        <td>{product.active ? 'Active' : 'Inactive'}</td>
                        <td>
                          <div style={{ display: 'flex', gap: 8 }}>
                            <button type="button" onClick={() => startEdit(product)}>
                              Edit
                            </button>
                            <button type="button" onClick={() => deleteProduct(product)}>
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="panel" id="orders" style={{ marginTop: 16 }}>
            <div className="sectionhead">
              <h3>Customer Orders ({orders.length})</h3>
              <button type="button" onClick={loadOrders}>Refresh Orders</button>
            </div>

            {ordersLoading ? <p>Loading orders...</p> : orders.length === 0 ? (
              <p className="muted">Order အသစ် မရှိသေးပါ။</p>
            ) : (
              <div style={{ display: 'grid', gap: 14 }}>
                {orders.map(order => (
                  <div key={order.id} style={{ border: '1px solid var(--line, #ddd)', borderRadius: 12, padding: 14 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                      <strong>{order.orderNo}</strong>
                      <span>{new Date(order.createdAt).toLocaleString()}</span>
                    </div>

                    <p style={{ margin: '8px 0' }}>
                      <strong>{order.customer.name}</strong> · {order.customer.phone}
                      <br />
                      {order.customer.city} · {order.customer.address}
                    </p>

                    <ul>
                      {order.items.map((item, index) => (
                        <li key={index}>
                          {item.productName} × {item.quantity} — {item.lineTotal.toLocaleString()} MMK
                        </li>
                      ))}
                    </ul>

                    <p><strong>Total: {order.subtotal.toLocaleString()} MMK</strong></p>
                    <p>Payment Method: {order.paymentMethod}</p>

                    <div style={{ margin: '12px 0' }}>
                      <Link
                        href={`/admin/invoices/${order.id}`}
                        style={{
                          display: 'inline-block',
                          padding: '9px 16px',
                          borderRadius: 8,
                          background: '#e8f2f9',
                          color: '#365d7a',
                          textDecoration: 'none',
                          fontWeight: 600
                        }}
                      >
                        View Invoice / Receipt
                      </Link>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
                      <label>
                        Order Status
                        <select
                          value={order.status}
                          onChange={e => updateOrder(order.id, 'status', e.target.value)}
                        >
                          <option value="PENDING">Pending</option>
                          <option value="CONFIRMED">Confirmed</option>
                          <option value="PREPARING">Preparing</option>
                          <option value="SHIPPED">Shipped</option>
                          <option value="COMPLETED">Completed</option>
                          <option value="CANCELLED">Cancelled</option>
                        </select>
                      </label>

                      <label>
                        Payment Status
                        <select
                          value={order.paymentStatus}
                          onChange={e => updateOrder(order.id, 'paymentStatus', e.target.value)}
                        >
                          <option value="UNPAID">Unpaid</option>
                          <option value="PAID">Paid</option>
                        </select>
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="panel" id="payments" style={{ marginTop: 16 }}>
            <div className="sectionhead">
              <div>
                <div className="eyebrow">Financial overview</div>
                <h3>Payment Management</h3>
              </div>
              <button type="button" onClick={loadOrders}>
                Refresh Payments
              </button>
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: 12,
              marginTop: 16
            }}>
              <div className="panel">
                <p className="muted">Received Payments</p>
                <h3>{orders.filter(o => o.paymentStatus === 'PAID').reduce((sum, o) => sum + o.subtotal, 0).toLocaleString()} MMK</h3>
              </div>
              <div className="panel">
                <p className="muted">Pending Payments</p>
                <h3>{orders.filter(o => o.paymentStatus !== 'PAID').reduce((sum, o) => sum + o.subtotal, 0).toLocaleString()} MMK</h3>
              </div>
              <div className="panel">
                <p className="muted">Paid Orders</p>
                <h3>{orders.filter(o => o.paymentStatus === 'PAID').length}</h3>
              </div>
              <div className="panel">
                <p className="muted">Unpaid Orders</p>
                <h3>{orders.filter(o => o.paymentStatus !== 'PAID').length}</h3>
              </div>
            </div>

            <label style={{ display: 'block', marginTop: 18 }}>
              Filter Payments
              <select
                value={paymentFilter}
                onChange={e => setPaymentFilter(e.target.value)}
              >
                <option value="ALL">All Payments</option>
                <option value="PAID">Paid</option>
                <option value="UNPAID">Unpaid</option>
                <option value="KPay">KPay</option>
                <option value="WavePay">WavePay</option>
                <option value="COD">COD</option>
              </select>
            </label>

            <div style={{ display: 'grid', gap: 12, marginTop: 16 }}>
              {orders.filter(order => {
                if (paymentFilter === 'ALL') return true;
                if (paymentFilter === 'PAID' || paymentFilter === 'UNPAID') {
                  return order.paymentStatus === paymentFilter;
                }
                return order.paymentMethod.toLowerCase() === paymentFilter.toLowerCase();
              }).length === 0 ? (
                <p className="muted">Payment စာရင်း မရှိသေးပါ။</p>
              ) : (
                orders.filter(order => {
                  if (paymentFilter === 'ALL') return true;
                  if (paymentFilter === 'PAID' || paymentFilter === 'UNPAID') {
                    return order.paymentStatus === paymentFilter;
                  }
                  return order.paymentMethod.toLowerCase() === paymentFilter.toLowerCase();
                }).map(order => (
                  <div key={order.id} style={{
                    border: '1px solid var(--line, #ddd)',
                    borderRadius: 12,
                    padding: 14
                  }}>
                    <div className="sectionhead">
                      <div>
                        <strong>{order.orderNo}</strong>
                        <p className="muted" style={{ margin: '5px 0' }}>
                          {order.customer.name} · {order.customer.phone}
                        </p>
                        <p className="muted" style={{ margin: 0 }}>
                          {order.paymentMethod} · {new Date(order.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <strong>{order.subtotal.toLocaleString()} MMK</strong>
                        <p style={{
                          margin: '6px 0 0',
                          color: order.paymentStatus === 'PAID' ? 'green' : '#b7791f',
                          fontWeight: 600
                        }}>
                          {order.paymentStatus}
                        </p>
                      </div>
                    </div>
                    <label style={{ display: 'block', marginTop: 12 }}>
                      Update Payment Status
                      <select
                        value={order.paymentStatus}
                        onChange={e => updateOrder(order.id, 'paymentStatus', e.target.value)}
                      >
                        <option value="UNPAID">Unpaid</option>
                        <option value="PAID">Paid</option>
                      </select>
                    </label>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="panel" id="sales" style={{ marginTop: 16 }}>
            <div className="sectionhead">
              <div>
                <div className="eyebrow">Business overview</div>
                <h3>Sales Report</h3>
              </div>
              <button type="button" onClick={loadSalesReport}>
                Refresh Report
              </button>
            </div>

            {reportLoading ? (
              <p>Loading Sales Report...</p>
            ) : !salesReport ? (
              <p className="muted">Sales Report ရယူလို့မရပါ။ Refresh လုပ်ကြည့်ပါ။</p>
            ) : (
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
                gap: 12,
                marginTop: 16
              }}>
                {[
                  { label: 'Total Revenue', value: salesReport.totalRevenue, money: true },
                  { label: 'Total Orders', value: salesReport.totalOrders, money: false },
                  { label: 'Paid Orders', value: salesReport.paidOrders, money: false },
                  { label: 'Unpaid Orders', value: salesReport.unpaidOrders, money: false },
                  { label: "Today's Sales", value: salesReport.todaySales, money: true },
                  { label: 'Monthly Sales', value: salesReport.monthlySales, money: true },
                ].map(item => (
                  <div key={item.label} style={{
                    background: 'var(--soft, #edf6fb)',
                    border: '1px solid var(--line, #dceaf2)',
                    borderRadius: 12,
                    padding: 16
                  }}>
                    <p className="muted" style={{ margin: 0 }}>{item.label}</p>
                    <h3 style={{ margin: '10px 0 0', color: 'var(--navy)' }}>
                      {item.value.toLocaleString()} {item.money ? 'MMK' : ''}
                    </h3>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="panel" id="customers" style={{ marginTop: 16 }}>
            <div className="sectionhead">
              <h3>Customers ({customers.length})</h3>
              <button type="button" onClick={() => loadCustomers()}>
                Refresh Customers
              </button>
            </div>

            <input
              value={customerSearch}
              onChange={e => {
                setCustomerSearch(e.target.value);
                loadCustomers(e.target.value);
              }}
              placeholder="Search name, phone or city..."
            />

            {customersLoading ? (
              <p>Loading customers...</p>
            ) : customers.length === 0 ? (
              <p className="muted">Customer မရှိသေးပါ။</p>
            ) : (
              <div style={{ display: 'grid', gap: 12, marginTop: 12 }}>
                {customers.map(customer => (
                  <div
                    key={customer.id}
                    style={{
                      border: '1px solid var(--line, #ddd)',
                      borderRadius: 12,
                      padding: 14,
                    }}
                  >
                    <strong>{customer.name}</strong>
                    <p>
                      Phone: {customer.phone}<br />
                      City: {customer.city}<br />
                      Address: {customer.address || 'မရှိသေးပါ'}
                    </p>
                    <p>
                      Total Orders: {customer._count.orders}
                    </p>
                    <strong>Order History</strong>
                    {customer.orders.length === 0 ? (
                      <p className="muted">Order မရှိသေးပါ။</p>
                    ) : (
                      <ul>
                        {customer.orders.map(order => (
                          <li key={order.id}>
                            {order.orderNo} — {order.subtotal.toLocaleString()} MMK
                            — {order.status} — {order.paymentStatus}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="panel" id="integrations" style={{ marginTop: 16 }}>
            <h3>Integration checklist</h3>
            <p>Loyverse POS — Setup pending</p>
            <p>Google Sheets — Setup pending</p>
            <p>Telegram — Setup pending</p>
          </div>
        </section>
      </div>
    </main>
  );
}
