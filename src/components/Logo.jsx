import React from 'react';
// import logo from '../assets/monotonic-logo.png';

function Logo({ onClick }) {
  return <button
    className="logo-button"
    onClick={onClick}
    aria-label="Quick Shop home"
  >
      <span>QUICK SHOP</span>
    </button>;
}

export default Logo;
