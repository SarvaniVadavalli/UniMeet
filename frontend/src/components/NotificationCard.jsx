import React from "react";
import { formatDistanceToNow } from "date-fns";

const getNotificationMeta = (notification) => {
  const msg = (notification.message || "").toLowerCase();
  if (msg.includes("cancel")) {
    return {
      icon: "event_busy",
      title: "Appointment cancelled",
      badgeClass: "bg-surface-container-high text-on-surface-variant",
    };
  }
  if (notification.type === "SUCCESS" || msg.includes("approv")) {
    return {
      icon: "check",
      title: "Appointment approved",
      badgeClass: "bg-success-container text-success",
    };
  }
  if (notification.type === "ERROR" || msg.includes("reject")) {
    return {
      icon: "close",
      title: "Request rejected",
      badgeClass: "bg-error-container text-on-error-container",
    };
  }
  if (notification.type === "WARNING" || msg.includes("remind")) {
    return {
      icon: "schedule",
      title: "Reminder",
      badgeClass: "bg-tertiary-container text-on-tertiary-container",
    };
  }
  return {
    icon: "schedule",
    title: "Appointment update",
    badgeClass: "bg-primary-container text-on-primary-container",
  };
};

const NotificationCard = ({ notification, onRead, onOpen }) => {
  const meta = getNotificationMeta(notification);

  return (
    <div
      onClick={() => onOpen && onOpen(notification)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if ((e.key === "Enter" || e.key === " ") && onOpen) {
          e.preventDefault();
          onOpen(notification);
        }
      }}
      className={`p-5 rounded-lg border transition-colors duration-150 cursor-pointer hover:bg-surface-container-high/50 ${
        !notification.read
          ? "bg-surface-container-low border-primary/40 shadow-card"
          : "bg-surface-container-low border-outline-variant opacity-80"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3.5 min-w-0">
          <span
            className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${meta.badgeClass}`}
          >
            <span className="material-symbols-outlined text-lg" aria-hidden="true">
              {meta.icon}
            </span>
          </span>
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <p
                className={`text-sm ${
                  !notification.read
                    ? "font-semibold text-on-surface"
                    : "font-medium text-on-surface-variant"
                }`}
              >
                {meta.title}
              </p>
              <span className="text-xs text-outline">
                {formatDistanceToNow(new Date(notification.createdAt), {
                  addSuffix: true,
                })}
              </span>
            </div>
            <p
              className={`text-sm ${
                !notification.read
                  ? "text-on-surface"
                  : "text-on-surface-variant"
              }`}
            >
              {notification.message}
            </p>
          </div>
        </div>

        {!notification.read && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRead(notification._id);
            }}
            className="inline-flex items-center h-10 px-3 rounded-md text-xs font-medium text-primary hover:bg-surface-container-high shrink-0"
          >
            Mark as read
          </button>
        )}
      </div>
    </div>
  );
};

export default NotificationCard;
