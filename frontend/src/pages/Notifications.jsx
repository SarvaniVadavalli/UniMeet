import React, { useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { isToday } from "date-fns";
import { AuthContext } from "../context/AuthContext";
import {
  getMyNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from "../services/notificationService";
import toast from "react-hot-toast";
import NotificationCard from "../components/NotificationCard";
import { CardSkeleton } from "../components/Skeleton";
import ErrorState from "../components/ErrorState";

const Notifications = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const data = await getMyNotifications();
      setNotifications(data);
    } catch (err) {
      console.error("Error fetching notifications:", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const handleRead = async (id) => {
    try {
      await markNotificationRead(id);
      fetchNotifications();
    } catch {
      toast.error("Couldn't update notification.");
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsRead();
      fetchNotifications();
      toast.success("All notifications marked as read");
    } catch {
      toast.error("Couldn't update notifications.");
    }
  };

  const handleOpenNotification = async (notification) => {
    if (!notification.read) {
      try {
        await markNotificationRead(notification._id);
      } catch {
        // ignore read error on navigation
      }
    }
    if (user?.role === "FACULTY_ROLE") {
      navigate("/appointment-requests");
    } else if (user?.role === "ADMIN_ROLE") {
      navigate("/admin/appointments");
    } else {
      navigate("/appointments");
    }
  };

  const { todayList, earlierList } = useMemo(() => {
    const today = [];
    const earlier = [];
    notifications.forEach((n) => {
      if (n.createdAt && isToday(new Date(n.createdAt))) {
        today.push(n);
      } else {
        earlier.push(n);
      }
    });
    return { todayList: today, earlierList: earlier };
  }, [notifications]);

  const emptyDestination =
    user?.role === "FACULTY_ROLE"
      ? { to: "/manage-slots", label: "Manage slots" }
      : user?.role === "ADMIN_ROLE"
        ? { to: "/admin/dashboard", label: "Back to dashboard" }
        : { to: "/browse-faculty", label: "Browse faculty" };

  return (
    <div className="w-full space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-semibold text-on-surface">
            Notifications
          </h1>
          <p className="text-sm text-on-surface-variant mt-1">
            Updates on your appointment requests and schedule changes.
          </p>
        </div>

        {notifications.some((n) => !n.read) && (
          <button
            type="button"
            onClick={handleMarkAllRead}
            className="border border-outline-variant text-on-surface hover:bg-surface-container-high rounded-md px-4 h-10 text-sm font-medium transition-colors self-start sm:self-auto"
          >
            Mark all as read
          </button>
        )}
      </header>

      {loading && <CardSkeleton count={4} />}

      {!loading && error && <ErrorState onRetry={fetchNotifications} />}

      {!loading && !error && notifications.length === 0 && (
        <div className="bg-surface-container-low border border-outline-variant rounded-lg p-12 text-center space-y-3">
          <span
            className="material-symbols-outlined text-3xl text-outline"
            aria-hidden="true"
          >
            notifications_none
          </span>
          <p className="text-base font-medium text-on-surface">
            No notifications yet
          </p>
          <p className="text-sm text-on-surface-variant">
            Updates about your appointments will appear here.
          </p>
          <Link
            to={emptyDestination.to}
            className="inline-flex items-center justify-center bg-primary text-on-primary rounded-md px-5 h-11 text-sm font-medium hover:opacity-90 transition-opacity"
          >
            {emptyDestination.label}
          </Link>
        </div>
      )}

      {!loading && !error && notifications.length > 0 && (
        <div className="space-y-6">
          {todayList.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-sm font-medium text-on-surface-variant">
                Today
              </h2>
              <div className="space-y-3">
                {todayList.map((notif) => (
                  <NotificationCard
                    key={notif._id}
                    notification={notif}
                    onRead={handleRead}
                    onOpen={handleOpenNotification}
                  />
                ))}
              </div>
            </section>
          )}

          {earlierList.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-sm font-medium text-on-surface-variant">
                Earlier
              </h2>
              <div className="space-y-3">
                {earlierList.map((notif) => (
                  <NotificationCard
                    key={notif._id}
                    notification={notif}
                    onRead={handleRead}
                    onOpen={handleOpenNotification}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};

export default Notifications;
