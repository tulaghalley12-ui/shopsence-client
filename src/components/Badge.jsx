import React from 'react';

function Badge({
  children,
  tone = "green"
}) {
  return <span className={`badge ${tone}`}>{children}</span>;
}

export default Badge;
