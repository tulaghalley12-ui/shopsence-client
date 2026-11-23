import React from 'react';
import Badge from './Badge';

function OrderTable({
  compact = false,
  status,
  onStatus
}) {
  const orders = [
    ["QS-2026-0148", "Nima Ghalley", "3 items", "Nu 710"],
    ["QS-2026-0147", "Wangchuk Rabten", "5 items", "Nu 1,240"],
    ["QS-2026-0146", "Yonten Chogyal", "2 items", "Nu 325"],
    ["QS-2026-0145", "Tshiltrim Jamtsho", "6 items", "Nu 885"]
  ];
  return <div className={`data-table orders-table ${compact ? "compact" : ""}`}>
      <div className="table-head">
        <span>Order ID</span>
        <span>Customer</span>
        <span>Items</span>
        <span>Amount</span>
        <span>Payment</span>
        <span>Status</span>
        {!compact && <span>Actions</span>}
      </div>
      {orders.slice(0, compact ? 4 : 8).map((o, i) => <div className="table-row" key={o[0]}>
          {o.map((v) => <span key={v}>
              <b>{v}</b>
            </span>)}
          <span>{i % 2 ? "QR Payment" : "Direct"}</span>
          <span>
            {i === 0 && onStatus ? <select value={status} onChange={(e) => onStatus(e.target.value)}>
                {[
    "Order Placed",
    "Confirmed",
    "Preparing",
    "Ready",
    "Out for Delivery",
    "Delivered"
  ].map((s) => <option key={s}>{s}</option>)}
              </select> : <Badge tone={i === 2 ? "green" : "orange"}>
                {i === 2 ? "Delivered" : i === 1 ? "Ready" : "Preparing"}
              </Badge>}
          </span>
          {!compact && <span>
              <button onClick={() => onStatus?.("Delivered")}>Update</button>
            </span>}
        </div>)}
    </div>;
}

export default OrderTable;
