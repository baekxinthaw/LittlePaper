'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';

type InvoiceOrder = {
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

export default function InvoicePage() {
  const params = useParams();
  const id = params.id as string;

  const [order, setOrder] = useState<InvoiceOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadInvoice() {
      try {
        const response = await fetch('/api/admin/orders');
        if (!response.ok) throw new Error('Invoice ရယူလို့မရပါ။');

        const orders: InvoiceOrder[] = await response.json();
        const found = orders.find(item => item.id === id);

        if (!found) throw new Error('Order မတွေ့ပါ။');
        setOrder(found);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error ဖြစ်နေပါတယ်။');
      } finally {
        setLoading(false);
      }
    }

    loadInvoice();
  }, [id]);

  if (loading) return <main className="wrap"><p>Loading Invoice...</p></main>;
  if (error || !order) return <main className="wrap"><p>{error || 'Order မတွေ့ပါ။'}</p></main>;

  return (
    <main className="wrap" style={{ maxWidth: 760 }}>
      <div className="no-print" style={{ display: 'flex', gap: 12, margin: '20px 0' }}>
        <button onClick={() => window.print()}>Print / Save PDF</button>
        <button onClick={() => window.location.href = '/admin'}>Back to Admin</button>
      </div>

      <div style={{
        background: '#fff',
        color: '#263746',
        border: '1px solid #dce7ef',
        borderRadius: 16,
        padding: 32
      }}>
        <div style={{ textAlign: 'center', borderBottom: '2px solid #dceaf2', paddingBottom: 20 }}>
          <h1 style={{ color: '#537b98', marginBottom: 6 }}>Little Paper</h1>
          <p>Stationery & Gift</p>
          <h2>INVOICE / RECEIPT</h2>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, margin: '24px 0' }}>
          <div>
            <strong>Invoice No:</strong>
            <p>{order.orderNo}</p>
            <strong>Date:</strong>
            <p>{new Date(order.createdAt).toLocaleString()}</p>
          </div>
          <div>
            <strong>Customer:</strong>
            <p>{order.customer.name}</p>
            <p>{order.customer.phone}</p>
            <p>{order.customer.city}</p>
            <p>{order.customer.address}</p>
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#edf5fa' }}>
                <th style={{ padding: 10, textAlign: 'left' }}>Product</th>
                <th style={{ padding: 10 }}>Qty</th>
                <th style={{ padding: 10, textAlign: 'right' }}>Price</th>
                <th style={{ padding: 10, textAlign: 'right' }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item, index) => (
                <tr key={index} style={{ borderBottom: '1px solid #dce7ef' }}>
                  <td style={{ padding: 10 }}>{item.productName}</td>
                  <td style={{ padding: 10, textAlign: 'center' }}>{item.quantity}</td>
                  <td style={{ padding: 10, textAlign: 'right' }}>{item.unitPrice.toLocaleString()}</td>
                  <td style={{ padding: 10, textAlign: 'right' }}>{item.lineTotal.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 style={{ textAlign: 'right', marginTop: 24 }}>
          Total: {order.subtotal.toLocaleString()} MMK
        </h2>

        <div style={{ borderTop: '1px solid #dce7ef', paddingTop: 16, marginTop: 20 }}>
          <p><strong>Payment Method:</strong> {order.paymentMethod}</p>
          <p><strong>Payment Status:</strong> {order.paymentStatus}</p>
          <p><strong>Order Status:</strong> {order.status}</p>
        </div>

        <p style={{ textAlign: 'center', marginTop: 36, color: '#537b98' }}>
          Thank you for shopping with Little Paper ♡
        </p>
      </div>

      <style jsx global>{`
        @media print {
          body { background: white !important; }
          .no-print { display: none !important; }
          main.wrap { max-width: 100% !important; padding: 0 !important; }
        }
      `}</style>
    </main>
  );
}
