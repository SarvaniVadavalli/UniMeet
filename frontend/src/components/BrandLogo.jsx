import React from "react";

const BrandLogo = ({ size = 28, className = "" }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 48 48"
    fill="none"
    aria-hidden="true"
    className={`shrink-0 ${className}`}
  >
    <rect width="48" height="48" rx="12" fill="var(--primary)" />
    <rect
      x="17"
      y="10"
      width="14"
      height="6"
      rx="2"
      fill="var(--primary-container)"
    />
    <path
      d="M14 17v10c0 5.523 4.477 10 10 10s10-4.477 10-10V17"
      stroke="var(--on-primary)"
      strokeWidth="4.2"
      strokeLinecap="round"
    />
  </svg>
);

export default BrandLogo;
