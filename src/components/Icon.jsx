import React from 'react';

const Icon = ({
  name
}) => {
  const paths = {
    search: <>
        <circle cx="11" cy="11" r="6" />
        <path d="m16 16 4 4" />
      </>,
    cart: <>
        <path d="M3 4h2l2 11h10l2-8H6" />
        <circle cx="9" cy="19" r="1" />
        <circle cx="17" cy="19" r="1" />
      </>,
    user: <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21c1-5 4-7 8-7s7 2 8 7" />
      </>,
    arrow: <>
        <path d="m5 12 14 0M14 7l5 5-5 5" />
      </>,
    check: <path d="m5 12 4 4L19 6" />
  };
  return <svg
    className="icon"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
      {paths[name]}
    </svg>;
};

export default Icon;
