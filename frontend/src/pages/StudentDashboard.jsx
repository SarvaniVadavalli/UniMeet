import React, { useCallback, useContext, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import {
  getMyAppointments,
  updateAppointmentAgenda,
  cancelAppointment,
} from "../services/appointmentService";
import { formatFriendlyDate, formatRelativeFuture } from "../utils/dates";
import { downloadAppointmentIcs } from "../utils/ics";
import Avatar from "../components/Avatar";
import Modal from "../components/Modal";
import StatusChip from "../components/StatusChip";
import AppointmentStepper from "../components/AppointmentStepper";
import { CardSkeleton } from "../components/Skeleton";
import ErrorState from "../components/ErrorState";
import toast from "react-hot-toast";

const FILTER_TABS = [
  { key: "ALL", label: "All" },
  { key: "APPROVED", label: "Upcoming" },
  { key: "PENDING", label: "Pending" },
  { key: "PAST", label: "Past" },
];

const StudentDashboard = () => {
  const { user } = useContext(AuthContext);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [filterTab, setFilterTab] = useState("ALL");
  const [editingId, setEditingId] = useState(null);
  const [newAgenda, setNewAgenda] = useState("");
  const [cancelTargetId, setCancelTargetId] = useState(null);
  const location = useLocation();
  const isAppointmentsPage = location.pathname === "/appointments";

  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const data = await getMyAppointments();
      setAppointments(data);
    } catch (err) {
      console.error(err);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  const handleEditClick = (app) => {
    setEditingId(app._id);
    setNewAgenda(app.agenda || "");
  };

  const handleUpdateAgenda = async (id) => {
    try {
      await updateAppointmentAgenda(id, newAgenda);
      toast.success("Agenda updated");
      setEditingId(null);
      fetchAppointments();
    } catch {
      toast.error("Couldn't update agenda. Please try again.");
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancelTargetId) return;
    const id = cancelTargetId;
    setCancelTargetId(null);
    try {
      await cancelAppointment(id);
      toast.success("Appointment cancelled");
      fetchAppointments();
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Couldn't cancel appointment.",
      );
    }
  };

  const firstName = user?.name ? user.name.split(" ")[0] : "there";

  const upcomingApproved = appointments
    .filter((a) => a.status === "APPROVED" && a.slotId?.startTime)
    .sort(
      (a, b) =>
        new Date(a.slotId.startTime).getTime() -
        new Date(b.slotId.startTime).getTime(),
    );

  const nextAppointment =
    upcomingApproved.find(
      (a) => new Date(a.slotId.startTime) >= new Date(),
    ) || upcomingApproved[0];

  const upcomingCount = appointments.filter(
    (a) => a.status === "APPROVED",
  ).length;
  const pendingCount = appointments.filter(
    (a) => a.status === "PENDING",
  ).length;
  const pastCount = appointments.filter(
    (a) =>
      a.status === "COMPLETED" ||
      a.status === "REJECTED" ||
      a.status === "CANCELLED",
  ).length;

  const filteredAppointments = appointments.filter((a) => {
    if (filterTab === "ALL") return true;
    if (filterTab === "PAST") {
      return (
        a.status === "COMPLETED" ||
        a.status === "REJECTED" ||
        a.status === "CANCELLED"
      );
    }
    return a.status === filterTab;
  });

  const tabCount = (key) => {
    if (key === "ALL") return appointments.length;
    if (key === "APPROVED") return upcomingCount;
    if (key === "PENDING") return pendingCount;
    return pastCount;
  };

  return (
    <div className="w-full space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-sm text-on-surface-variant">Hi, {firstName}</p>
          <h1 className="text-3xl md:text-4xl font-semibold text-on-surface mt-0.5">
            {isAppointmentsPage ? "My appointments" : "Your appointments"}
          </h1>
        </div>
        <Link
          to="/browse-faculty"
          className="inline-flex items-center justify-center gap-2 bg-primary text-on-primary rounded-md px-5 h-11 font-medium hover:opacity-90 active:opacity-80 transition-opacity shrink-0"
        >
          <span className="material-symbols-outlined text-lg" aria-hidden="true">
            add
          </span>
          <span>Book appointment</span>
        </Link>
      </header>

      {/* Up next card */}
      {!isAppointmentsPage && !loading && !error && (
        <section className="bg-surface-container-low border border-outline-variant rounded-lg shadow-card p-5 md:p-6">
          <div className="flex items-center justify-between gap-4 mb-3">
            <h2 className="text-sm font-medium text-on-surface-variant">
              Up next
            </h2>
            {nextAppointment && <StatusChip status={nextAppointment.status} />}
          </div>

          {nextAppointment ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <Avatar
                  name={nextAppointment.facultyId?.name || "Faculty"}
                  seed={nextAppointment.facultyId?._id}
                  src={nextAppointment.facultyId?.avatarUrl}
                  role="FACULTY_ROLE"
                  size="md"
                />
                <div className="min-w-0 space-y-0.5">
                  <p className="text-lg font-semibold text-on-surface truncate">
                    {nextAppointment.facultyId?.name || "Faculty"}
                  </p>
                  <p className="text-sm text-on-surface-variant truncate">
                    {nextAppointment.agenda || "No agenda provided"}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <div className="flex items-center gap-2 text-sm font-medium text-on-surface bg-surface-container px-4 py-2.5 rounded-md border border-outline-variant">
                  <span
                    className="material-symbols-outlined text-base text-primary"
                    aria-hidden="true"
                  >
                    event
                  </span>
                  <span>
                    {formatFriendlyDate(nextAppointment.slotId.startTime)}
                  </span>
                  {formatRelativeFuture(nextAppointment.slotId.startTime) && (
                    <span className="text-xs text-on-surface-variant">
                      ({formatRelativeFuture(nextAppointment.slotId.startTime)})
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => downloadAppointmentIcs(nextAppointment)}
                  className="inline-flex items-center gap-1.5 border border-outline-variant text-on-surface hover:bg-surface-container-high rounded-md px-3.5 h-10 text-sm font-medium transition-colors"
                >
                  <span
                    className="material-symbols-outlined text-base"
                    aria-hidden="true"
                  >
                    calendar_add_on
                  </span>
                  <span>Add to calendar</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-base text-on-surface-variant">
                No upcoming approved appointments yet. Find a faculty member to
                book your first one.
              </p>
              <Link
                to="/browse-faculty"
                className="inline-flex items-center justify-center border border-outline-variant text-on-surface hover:bg-surface-container-high rounded-md px-4 h-10 text-sm font-medium transition-colors shrink-0"
              >
                Browse faculty
              </Link>
            </div>
          )}
        </section>
      )}

      {/* Filter tabs + Appointment list */}
      <section className="space-y-4">
        <div
          role="tablist"
          aria-label="Filter appointments"
          className="flex flex-wrap gap-2"
        >
          {FILTER_TABS.map((tab) => {
            const active = filterTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilterTab(tab.key)}
                className={`inline-flex items-center gap-2 h-10 px-4 rounded-full text-sm font-medium border transition-colors ${
                  active
                    ? "bg-primary-container text-on-primary-container border-primary/30"
                    : "bg-surface-container-low text-on-surface-variant border-outline-variant hover:bg-surface-container-high hover:text-on-surface"
                }`}
              >
                <span>{tab.label}</span>
                <span className="text-xs px-1.5 py-0.5 rounded-full bg-surface-container text-on-surface-variant">
                  {tabCount(tab.key)}
                </span>
              </button>
            );
          })}
        </div>

        {loading && <CardSkeleton count={3} />}

        {!loading && error && <ErrorState onRetry={fetchAppointments} />}

        {!loading && !error && filteredAppointments.length === 0 && (
          <div className="bg-surface-container-low border border-outline-variant rounded-lg p-8 text-center space-y-3">
            <p className="text-base text-on-surface-variant">
              No appointments here yet. Find a faculty member to book your first
              one.
            </p>
            <Link
              to="/browse-faculty"
              className="inline-flex items-center justify-center bg-primary text-on-primary rounded-md px-5 h-11 font-medium hover:opacity-90 transition-opacity"
            >
              Browse faculty
            </Link>
          </div>
        )}

        {!loading && !error && filteredAppointments.length > 0 && (
          <div className="space-y-3">
            {filteredAppointments.map((app) => {
              const relative = app.slotId?.startTime
                ? formatRelativeFuture(app.slotId.startTime)
                : "";
              return (
                <div
                  key={app._id}
                  className="bg-surface-container-low border border-outline-variant rounded-lg shadow-card p-5 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-3.5 flex-1 min-w-0">
                      <Avatar
                        name={app.facultyId?.name || "Faculty"}
                        seed={app.facultyId?._id}
                        src={app.facultyId?.avatarUrl}
                        role="FACULTY_ROLE"
                        size="md"
                      />

                      <div className="flex-1 min-w-0 space-y-1">
                        {editingId === app._id ? (
                          <div className="flex flex-wrap gap-2 items-center">
                            <input
                              type="text"
                              className="flex-1 min-w-[200px] bg-surface-container-lowest border border-outline-variant rounded-md h-10 px-3 text-sm text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/30 outline-none"
                              value={newAgenda}
                              onChange={(e) => setNewAgenda(e.target.value)}
                              autoFocus
                            />
                            <button
                              type="button"
                              onClick={() => handleUpdateAgenda(app._id)}
                              className="bg-primary text-on-primary rounded-md px-3 h-10 text-sm font-medium hover:opacity-90"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="border border-outline-variant text-on-surface hover:bg-surface-container-high rounded-md px-3 h-10 text-sm font-medium"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <h3 className="text-base font-semibold text-on-surface truncate">
                              {app.agenda || "No agenda provided"}
                            </h3>
                            {app.status === "PENDING" && (
                              <button
                                type="button"
                                onClick={() => handleEditClick(app)}
                                aria-label="Edit agenda"
                                className="inline-flex h-10 w-10 items-center justify-center rounded-md text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors"
                              >
                                <span
                                  className="material-symbols-outlined text-base"
                                  aria-hidden="true"
                                >
                                  edit
                                </span>
                              </button>
                            )}
                          </div>
                        )}

                        <p className="text-sm text-on-surface-variant">
                          {app.facultyId?.name || "Faculty"} ·{" "}
                          {app.slotId?.type || "Meeting"} ·{" "}
                          {app.slotId
                            ? formatFriendlyDate(app.slotId.startTime)
                            : "Time unavailable"}
                          {relative ? ` (${relative})` : ""}
                        </p>

                        {app.responseNote && (
                          <p className="text-sm text-on-surface-variant bg-surface-container rounded-md px-3 py-2 border border-outline-variant mt-2">
                            <span className="font-medium text-on-surface">
                              Note:{" "}
                            </span>
                            {app.responseNote}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {app.status === "APPROVED" && app.slotId?.startTime && (
                        <button
                          type="button"
                          onClick={() => downloadAppointmentIcs(app)}
                          className="inline-flex items-center gap-1.5 border border-outline-variant text-on-surface hover:bg-surface-container-high rounded-md px-3 h-10 text-xs font-medium transition-colors"
                        >
                          <span
                            className="material-symbols-outlined text-base"
                            aria-hidden="true"
                          >
                            calendar_add_on
                          </span>
                          <span>Add to calendar</span>
                        </button>
                      )}
                      {(app.status === "PENDING" ||
                        app.status === "APPROVED") && (
                        <button
                          type="button"
                          onClick={() => setCancelTargetId(app._id)}
                          className="inline-flex items-center border border-outline-variant text-error hover:bg-error-container/50 rounded-md px-3 h-10 text-xs font-medium transition-colors"
                        >
                          Cancel
                        </button>
                      )}
                      <StatusChip status={app.status} />
                    </div>
                  </div>

                  <div className="pt-3 border-t border-outline-variant">
                    <AppointmentStepper status={app.status} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <Modal
        isOpen={Boolean(cancelTargetId)}
        onClose={() => setCancelTargetId(null)}
        onConfirm={handleConfirmCancel}
        title="Cancel appointment"
        message="Are you sure you want to cancel this appointment? The time slot will become available again."
        confirmText="Cancel appointment"
        cancelText="Keep"
        type="danger"
      />
    </div>
  );
};

export default StudentDashboard;
