import React, { useCallback, useContext, useEffect, useState, useMemo } from "react";
import { AuthContext } from "../context/AuthContext";
import {
  getMyAppointments,
  updateAppointmentStatus,
} from "../services/appointmentService";
import { statusLabel } from "../utils/labels";
import toast from "react-hot-toast";
import AppointmentCard from "../components/AppointmentCard";
import Modal from "../components/Modal";
import { GridCardSkeleton } from "../components/Skeleton";
import ErrorState from "../components/ErrorState";

const FILTERS = ["PENDING", "APPROVED", "COMPLETED", "REJECTED", "ALL"];

const AppointmentHistory = () => {
  const { user } = useContext(AuthContext);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [filter, setFilter] = useState("PENDING");
  const [responseNotes, setResponseNotes] = useState({});
  const [rejectTargetId, setRejectTargetId] = useState(null);

  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const fetched = await getMyAppointments();
      setAppointments(fetched);
    } catch (err) {
      console.error(err);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user && user._id) {
      fetchAppointments();
    }
  }, [user, fetchAppointments]);

  const executeStatusUpdate = async (id, status) => {
    try {
      const note = responseNotes[id] || "";
      await updateAppointmentStatus(id, status, note);
      toast.success(`Request ${statusLabel(status).toLowerCase()}`);
      fetchAppointments();
    } catch (err) {
      console.error(err);
      const message =
        err.response?.data?.message || "Couldn't update request status.";
      toast.error(message);
    }
  };

  const handleUpdateStatus = (id, status) => {
    if (status === "REJECTED") {
      setRejectTargetId(id);
      return;
    }
    executeStatusUpdate(id, status);
  };

  const handleConfirmReject = async () => {
    if (!rejectTargetId) return;
    const id = rejectTargetId;
    setRejectTargetId(null);
    await executeStatusUpdate(id, "REJECTED");
  };

  const filteredApps = useMemo(() => {
    const list = appointments.filter(
      (a) => filter === "ALL" || a.status === filter,
    );
    return [...list].sort((a, b) => {
      if (a.status === "PENDING" && b.status !== "PENDING") return -1;
      if (a.status !== "PENDING" && b.status === "PENDING") return 1;
      return 0;
    });
  }, [appointments, filter]);

  return (
    <div className="w-full space-y-6">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-semibold text-on-surface">
            Appointment requests
          </h1>
          <p className="text-sm text-on-surface-variant mt-1">
            Review and respond to student meeting requests.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter requests"
          className="flex flex-wrap gap-2"
        >
          {FILTERS.map((f) => {
            const active = filter === f;
            return (
              <button
                key={f}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(f)}
                className={`h-10 px-4 rounded-full text-sm font-medium border transition-colors ${
                  active
                    ? "bg-primary-container text-on-primary-container border-primary/30"
                    : "bg-surface-container-low text-on-surface-variant border-outline-variant hover:bg-surface-container-high hover:text-on-surface"
                }`}
              >
                {f === "ALL" ? "All" : statusLabel(f)}
              </button>
            );
          })}
        </div>
      </header>

      {loading && <GridCardSkeleton count={6} />}

      {!loading && error && <ErrorState onRetry={fetchAppointments} />}

      {!loading && !error && filteredApps.length === 0 && (
        <div className="bg-surface-container-low border border-outline-variant rounded-lg p-12 text-center space-y-3">
          <p className="text-sm text-on-surface-variant">
            No {filter === "ALL" ? "" : statusLabel(filter).toLowerCase()}{" "}
            appointment requests right now.
          </p>
          {filter !== "ALL" && (
            <button
              type="button"
              onClick={() => setFilter("ALL")}
              className="border border-outline-variant text-on-surface hover:bg-surface-container-high rounded-md px-4 h-10 text-sm font-medium"
            >
              Show all requests
            </button>
          )}
        </div>
      )}

      {!loading && !error && filteredApps.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredApps.map((app) => (
            <AppointmentCard
              key={app._id}
              appointment={app}
              showActions={true}
              onUpdateStatus={handleUpdateStatus}
              responseNote={responseNotes[app._id]}
              onNoteChange={(id, note) =>
                setResponseNotes({ ...responseNotes, [id]: note })
              }
            />
          ))}
        </div>
      )}

      <Modal
        isOpen={Boolean(rejectTargetId)}
        onClose={() => setRejectTargetId(null)}
        onConfirm={handleConfirmReject}
        title="Reject appointment request"
        message="Are you sure you want to reject this request? The student will be notified."
        confirmText="Reject request"
        cancelText="Cancel"
        type="danger"
      />
    </div>
  );
};

export default AppointmentHistory;
