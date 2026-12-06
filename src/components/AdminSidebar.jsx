import React from 'react';
import Logo from './Logo';

const AdminSidebar = ({
  page,
  go,
  onLogout
}) => {
  const links = [
    ["Dashboard", "admin-dashboard"],
    ["Products", "admin-products"],
    ["Prices", "admin-prices"],
    ["Inventory", "admin-inventory"],
    ["Orders", "admin-orders"],
    ["Categories", "admin-categories"]
  ];
  return (
    <aside className="admin-sidebar">
      <Logo onClick={() => go("admin-dashboard")} />
      <p>ADMIN CONSOLE</p>
      {links.map(([label, target]) => (
        <button
          className={page === target ? "active" : ""}
          onClick={() => go(target)}
          key={target}
        >
          {label}
        </button>
      ))}
      <button onClick={() => go("home")}>Back to shop</button>
      <button onClick={() => {
        if (onLogout) onLogout();
        go("admin-login");
      }}>
        Logout
      </button>
    </aside>
  );
};

export default AdminSidebar;
