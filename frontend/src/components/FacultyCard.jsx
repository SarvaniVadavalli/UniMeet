import React from "react";
import Avatar from "./Avatar";
import { formatShortFriendlyDate } from "../utils/dates";

const FacultyCard = ({ faculty, isSelected, onClick }) => {
  const expertise = faculty.profile?.expertise || [];
  const visibleExpertise = expertise.slice(0, 3);
  const overflowCount = expertise.length - 3;

  const now = new Date();
  const nextSlot = (faculty.slots || [])
    .filter((s) => s.status === "AVAILABLE" && new Date(s.startTime) >= now)
    .sort((a, b) => new Date(a.startTime) - new Date(b.startTime))[0];

  const rating = faculty.profile?.rating;
  const sessions = faculty.profile?.sessionsCount || faculty.profile?.totalSessions || 0;

  return (
    <button
      type="button"
      onClick={() => onClick(faculty._id)}
      className={`w-full text-left p-5 rounded-lg border transition-colors duration-150 ${
        isSelected
          ? "bg-primary-container/40 border-primary shadow-card"
          : "bg-surface-container-low border-outline-variant shadow-card hover:bg-surface-container-high"
      }`}
    >
      <div className="flex items-start gap-3.5">
        <Avatar
          name={faculty.name}
          seed={faculty._id}
          src={faculty.avatarUrl}
          role="FACULTY_ROLE"
          size="lg"
        />
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold text-base text-on-surface truncate">
            {faculty.name}
          </h3>
          <p className="text-sm text-on-surface-variant truncate">
            {faculty.profile?.title || "Faculty"},{" "}
            {faculty.profile?.department || "General"}
          </p>
          {rating > 0 && (
            <p className="text-xs text-on-surface-variant mt-1 flex items-center gap-1">
              <span
                className="material-symbols-outlined text-tertiary"
                style={{ fontSize: 14 }}
                aria-hidden="true"
              >
                star
              </span>
              <span>
                {Number(rating).toFixed(1)}
                {sessions > 0 ? ` · ${sessions} sessions` : ""}
              </span>
            </p>
          )}
        </div>
      </div>

      {expertise.length > 0 && (
        <div className="mt-3 flex gap-1.5 flex-wrap">
          {visibleExpertise.map((exp, idx) => (
            <span
              key={idx}
              className="text-xs px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-container font-medium"
            >
              {exp}
            </span>
          ))}
          {overflowCount > 0 && (
            <span className="text-xs px-2.5 py-1 rounded-full bg-surface-container-high text-on-surface-variant font-medium">
              +{overflowCount}
            </span>
          )}
        </div>
      )}

      <div className="mt-3 pt-3 border-t border-outline-variant flex items-center gap-1.5 text-xs">
        <span
          className={`material-symbols-outlined text-base ${
            nextSlot ? "text-primary" : "text-outline"
          }`}
          aria-hidden="true"
        >
          schedule
        </span>
        <span
          className={
            nextSlot
              ? "text-on-surface font-medium"
              : "text-on-surface-variant"
          }
        >
          {nextSlot
            ? `Next: ${formatShortFriendlyDate(nextSlot.startTime)}`
            : "No open slots"}
        </span>
      </div>
    </button>
  );
};

export default FacultyCard;
