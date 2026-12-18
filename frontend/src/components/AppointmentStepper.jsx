import React from "react";
import { statusLabel } from "../utils/labels";

const AppointmentStepper = ({ status }) => {
  if (status === "REJECTED" || status === "CANCELLED") {
    const isRejected = status === "REJECTED";
    return (
      <div className="flex items-center gap-2 text-xs font-medium">
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full ${
            isRejected
              ? "bg-error-container text-on-error-container"
              : "bg-surface-container-high text-on-surface-variant"
          }`}
        >
          <span className="material-symbols-outlined text-sm" aria-hidden="true">
            {isRejected ? "close" : "event_busy"}
          </span>
          <span>Requested → {statusLabel(status)}</span>
        </span>
      </div>
    );
  }

  const steps = ["Requested", "Approved", "Completed"];
  const activeIndex =
    status === "COMPLETED" ? 2 : status === "APPROVED" ? 1 : 0;

  return (
    <ol
      aria-label="Appointment progress"
      className="flex items-center gap-2 flex-wrap"
    >
      {steps.map((label, idx) => {
        const done = idx <= activeIndex;
        return (
          <li key={label} className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 text-xs font-medium ${
                done ? "text-primary" : "text-outline"
              }`}
            >
              <span
                className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-xs ${
                  done
                    ? "bg-primary text-on-primary"
                    : "border border-outline-variant text-outline"
                }`}
              >
                {done ? (
                  <span
                    className="material-symbols-outlined"
                    style={{ fontSize: 13 }}
                    aria-hidden="true"
                  >
                    check
                  </span>
                ) : (
                  idx + 1
                )}
              </span>
              <span>{label}</span>
            </span>
            {idx < steps.length - 1 && (
              <span
                aria-hidden="true"
                className={`h-px w-4 ${
                  idx < activeIndex ? "bg-primary" : "bg-outline-variant"
                }`}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
};

export default AppointmentStepper;
