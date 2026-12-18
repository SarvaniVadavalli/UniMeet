import React from "react";
import Avatar from "./Avatar";
import StatusChip from "./StatusChip";
import AppointmentStepper from "./AppointmentStepper";
import { formatFriendlyDate, formatRelativeFuture } from "../utils/dates";

const AppointmentCard = ({
  appointment,
  onUpdateStatus,
  showActions,
  responseNote,
  onNoteChange,
}) => {
  const isPending = appointment.status === "PENDING";
  const isApproved = appointment.status === "APPROVED";
  const relative = appointment.slotId?.startTime
    ? formatRelativeFuture(appointment.slotId.startTime)
    : "";

  return (
    <div className="bg-surface-container-low border border-outline-variant rounded-lg shadow-card p-5 flex flex-col justify-between gap-4">
      <div className="space-y-3">
        <div className="flex justify-between items-start gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Avatar
              name={appointment.studentId?.name || "Student"}
              seed={appointment.studentId?._id}
              src={appointment.studentId?.avatarUrl}
              role="STUDENT_ROLE"
              size="md"
            />
            <div className="min-w-0">
              <h3 className="text-base font-semibold text-on-surface truncate">
                {appointment.studentId?.name || "Student"}
              </h3>
              {appointment.studentId?.email && (
                <p className="text-xs text-on-surface-variant truncate">
                  {appointment.studentId.email}
                </p>
              )}
            </div>
          </div>
          <StatusChip status={appointment.status} />
        </div>

        <p className="text-sm text-on-surface-variant">
          {appointment.agenda || "No agenda provided"}
        </p>

        <div className="flex items-center gap-2 text-sm text-on-surface">
          <span
            className="material-symbols-outlined text-base text-outline"
            aria-hidden="true"
          >
            calendar_today
          </span>
          <span>
            {appointment.slotId
              ? formatFriendlyDate(appointment.slotId.startTime)
              : "Date not available"}
          </span>
          {relative && (
            <span className="text-xs text-on-surface-variant">
              ({relative})
            </span>
          )}
        </div>

        <AppointmentStepper status={appointment.status} />
      </div>

      {showActions && (
        <div className="pt-4 border-t border-outline-variant">
          {isPending ? (
            <div className="flex flex-col gap-3">
              <input
                type="text"
                placeholder="Add a note for the student (optional)"
                value={responseNote || ""}
                onChange={(e) => onNoteChange(appointment._id, e.target.value)}
                className="w-full bg-surface-container-lowest border border-outline-variant rounded-md h-11 px-3 text-sm text-on-surface placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/30 outline-none"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onUpdateStatus(appointment._id, "APPROVED")}
                  className="flex-1 bg-primary text-on-primary rounded-md px-4 h-11 text-sm font-medium hover:opacity-90 active:opacity-80 transition-opacity"
                >
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateStatus(appointment._id, "REJECTED")}
                  className="flex-1 border border-outline-variant text-error hover:bg-error-container/50 rounded-md px-4 h-11 text-sm font-medium transition-colors"
                >
                  Reject
                </button>
              </div>
            </div>
          ) : isApproved ? (
            <div className="flex flex-col gap-3">
              <input
                type="text"
                placeholder="Add a closing note (optional)"
                value={responseNote || ""}
                onChange={(e) => onNoteChange(appointment._id, e.target.value)}
                className="w-full bg-surface-container-lowest border border-outline-variant rounded-md h-11 px-3 text-sm text-on-surface placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/30 outline-none"
              />
              <button
                type="button"
                onClick={() => onUpdateStatus(appointment._id, "COMPLETED")}
                className="w-full border border-outline-variant text-on-surface hover:bg-surface-container-high rounded-md px-4 h-11 text-sm font-medium transition-colors"
              >
                Mark completed
              </button>
            </div>
          ) : (
            <div className="text-sm text-on-surface-variant">
              {appointment.responseNote ? (
                <p>Note: {appointment.responseNote}</p>
              ) : (
                <p className="text-xs text-outline">No response note</p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AppointmentCard;
