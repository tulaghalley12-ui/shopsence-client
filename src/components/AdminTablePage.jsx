import React from 'react';

function AdminTablePage({
  title,
  subtitle,
  action,
  children
}) {
  return <>
      <div className="admin-heading">
        <div>
          <span>QUICK SHOP ADMIN</span>
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>
        {action}
      </div>
      <section className="panel admin-panel">{children}</section>
    </>;
}

export default AdminTablePage;
