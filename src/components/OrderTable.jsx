import React from 'react';
import Badge from './Badge';

const ORDER_STATUSES = [
  'Order Placed',
  'Payment Confirmed',
  'Preparing',
  'Ready',
  'Out for Delivery',
  'Delivered',
  'Cancelled'
];

function OrderTable({
  orders = [],
  compact = false,
  onStatus,
  loading = false,
  onDelete
}) {
  const displayOrders = compact ? orders.slice(0, 4) : orders;

  if (loading) {
    return (
      <div className={`data-table orders-table ${compact ? "compact" : ""}`} role="status">
        <div style={{ padding: '24px', textAlign: 'center', color: '#666' }}>
          Loading orders...
        </div>
      </div>
    );
  }

  if (!displayOrders || displayOrders.length === 0) {
    return (
      <div className={`data-table orders-table ${compact ? "compact" : ""}`}>
        <div style={{ padding: '24px', textAlign: 'center', color: '#666' }}>
          No orders found.
        </div>
      </div>
    );
  }

  return (
    <div className={`data-table orders-table ${compact ? "compact" : ""}`}>
      <div className="table-head">
        <span>Order ID</span>
        <span>Customer</span>
        <span>Items</span>
        <span>Amount</span>
        <span>Payment</span>
        <span>Status</span>
        {!compact && <span>Actions</span>}
      </div>
      {displayOrders.map((o) => {
        const orderId = o.orderNumber || o[0];
        const customerName = o.customer ? o.customer.name : (o[1] || 'Guest');
        const itemCount = o.items ? `${o.items.reduce((sum, item) => sum + (item.quantity || 1), 0)} items` : (o[2] || '1 item');
        const amount = o.total !== undefined ? `Nu ${o.total.toLocaleString()}` : (o[3] || 'Nu 0');
        const paymentMethod = o.paymentMethod || (o[4] || 'QR Payment');
        const currentStatus = o.orderStatus || o.status || 'Order Placed';

        const getTone = (st) => {
          if (st === 'Delivered') return 'green';
          if (st === 'Ready' || st === 'Out for Delivery') return 'orange';
          if (st === 'Cancelled') return 'red';
          return 'orange';
        };

        return (
          <div className="table-row" key={orderId}>
            <span><b>{orderId}</b></span>
            <span><b>{customerName}</b></span>
            <span><b>{itemCount}</b></span>
            <span><b>{amount}</b></span>
            <span>{paymentMethod}</span>
            <span>
              {onStatus ? (
                <select
                  value={currentStatus}
                  onChange={(e) => onStatus(orderId, e.target.value)}
                  aria-label={`Update status for ${orderId}`}
                >
                  {ORDER_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              ) : (
                <Badge tone={getTone(currentStatus)}>
                  {currentStatus}
                </Badge>
              )}
            </span>
            {!compact && (
              <span className="actions">
                {onStatus && currentStatus !== 'Delivered' && (
                  <button onClick={() => onStatus(orderId, 'Delivered')}>
                    Complete
                  </button>
                )}
                {onDelete && (
                  <button onClick={() => onDelete(orderId)} style={{ color: '#d32f2f' }}>
                    Delete
                  </button>
                )}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default OrderTable;
