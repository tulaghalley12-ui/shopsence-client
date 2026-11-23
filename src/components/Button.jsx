import React from 'react';

function Button({
  children,
  onClick,
  variant = "primary",
  disabled = false,
  type = "button"
}) {
  return <button
    type={type}
    className={`button ${variant}`}
    onClick={onClick}
    disabled={disabled}
  >
      {children}
    </button>;
}

export default Button;
