import React from "react";
import { statusLabel } from "../utils/labels";

const STATUS_STYLES = {
  PENDING: "bg-tertiary-container text-on-tertiary-container",
  APPROVED: "bg-success-container text-success",
  REJECTED: "bg-error-container text-on-error-container",
  COMPLETED: "bg-secondary-container text-on-secondary-container",
  CANCELLED: "bg-surface-container-high text-on-surface-variant",
};

const StatusChip = ({ status, className = "" }) => {
  const style =
    STATUS_STYLES[status] ||
    "bg-surface-container-high text-on-surface-variant";
  return (
    <span
      className={`inline-flex items-center text-xs font-medium rounded-full px-2.5 py-1 ${style} ${className}`}
    >
      {statusLabel(status)}
    </span>
  );
};

export default StatusChip;
