import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Link } from "react-router-dom";
import { format, isToday, isTomorrow } from "date-fns";
import { getFaculties, getFacultyById } from "../services/facultyService";
import { createAppointment } from "../services/appointmentService";
import { isWithinThisWeek } from "../utils/dates";
import Avatar from "../components/Avatar";
import FacultyCard from "../components/FacultyCard";
import { CardSkeleton } from "../components/Skeleton";
import ErrorState from "../components/ErrorState";
import toast from "react-hot-toast";

const PURPOSE_CHIPS = [
  "Project guidance",
  "Attendance issue",
  "Career advice",
  "Doubt clearing",
  "Other",
];

const MAX_AGENDA_CHARS = 300;

const FacultyList = () => {
  const [faculties, setFaculties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [selectedFaculty, setSelectedFaculty] = useState(null);
  const [bookingSlot, setBookingSlot] = useState(null);
  const [selectedPurpose, setSelectedPurpose] = useState("");
  const [agenda, setAgenda] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [bookedFacultyName, setBookedFacultyName] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("ALL");
  const [availableThisWeek, setAvailableThisWeek] = useState(false);
  const [dateFilter, setDateFilter] = useState("");

  const fetchFaculties = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const data = await getFaculties();
      setFaculties(data);
    } catch (err) {
      console.error("Error fetching faculty", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFaculties();
  }, [fetchFaculties]);

  const departments = useMemo(() => {
    const set = new Set();
    faculties.forEach((f) => {
      if (f.profile?.department) set.add(f.profile.department);
    });
    return Array.from(set).sort();
  }, [faculties]);

  const filteredFaculties = useMemo(() => {
    return faculties.filter((f) => {
      const q = searchQuery.toLowerCase();
      const nameMatch =
        f.name.toLowerCase().includes(q) ||
        f.profile?.department?.toLowerCase().includes(q);
      const deptMatch =
        departmentFilter === "ALL" ||
        f.profile?.department === departmentFilter;

      const weekMatch =
        !availableThisWeek ||
        Boolean(
          f.slots?.some(
            (slot) =>
              slot.status === "AVAILABLE" && isWithinThisWeek(slot.startTime),
          ),
        );

      if (!dateFilter) return nameMatch && deptMatch && weekMatch;

      const hasSlotsOnDate = f.slots?.some((slot) => {
        const slotDate = format(new Date(slot.startTime), "yyyy-MM-dd");
        return slotDate === dateFilter && slot.status === "AVAILABLE";
      });
      return nameMatch && deptMatch && weekMatch && hasSlotsOnDate;
    });
  }, [faculties, searchQuery, departmentFilter, availableThisWeek, dateFilter]);

  const handleSelectFaculty = async (id) => {
    setBookingSlot(null);
    setBookedFacultyName("");
    try {
      const data = await getFacultyById(id);
      setSelectedFaculty(data);
    } catch (err) {
      console.error(err);
      toast.error("Couldn't load faculty details.");
    }
  };

  const handleSelectPurpose = (purpose) => {
    setSelectedPurpose(purpose);
    const prefix = `${purpose}: `;
    const existingPrefix = PURPOSE_CHIPS.find((p) =>
      agenda.startsWith(`${p}: `),
    );
    if (existingPrefix) {
      setAgenda(prefix + agenda.slice(existingPrefix.length + 2));
    } else if (!agenda.trim()) {
      setAgenda(prefix);
    } else {
      setAgenda(`${prefix}${agenda}`.slice(0, MAX_AGENDA_CHARS));
    }
  };

  const handleBook = async (e) => {
    e.preventDefault();
    if (!bookingSlot) return;
    setSubmitting(true);
    try {
      await createAppointment({
        slotId: bookingSlot._id,
        facultyId: selectedFaculty._id,
        agenda,
      });
      const facName = selectedFaculty.name;
      toast.success(`Request sent to ${facName}`);
      setBookedFacultyName(facName);
      setBookingSlot(null);
      setSelectedPurpose("");
      setAgenda("");
      const updated = await getFacultyById(selectedFaculty._id);
      setSelectedFaculty(updated);
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          "Couldn't book appointment. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const slotsByDay = useMemo(() => {
    if (!selectedFaculty?.slots) return [];
    const groups = {};
    selectedFaculty.slots.forEach((slot) => {
      const dayKey = format(new Date(slot.startTime), "yyyy-MM-dd");
      if (!groups[dayKey]) groups[dayKey] = [];
      groups[dayKey].push(slot);
    });
    return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));
  }, [selectedFaculty]);

  const formatDayHeading = (dayKey) => {
    const date = new Date(dayKey + "T00:00:00");
    if (isToday(date)) return "Today";
    if (isTomorrow(date)) return "Tomorrow";
    return format(date, "EEEE, MMM d");
  };

  if (loading) {
    return (
      <div className="w-full space-y-6">
        <div className="space-y-2">
          <div className="h-8 w-48 rounded bg-surface-container-high animate-pulse" />
          <div className="h-4 w-72 rounded bg-surface-container-high animate-pulse" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4">
            <CardSkeleton count={4} />
          </div>
          <div className="lg:col-span-8">
            <CardSkeleton count={2} />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return <ErrorState onRetry={fetchFaculties} />;
  }

  return (
    <div className="w-full space-y-6 pb-20 md:pb-0">
      <header className="space-y-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-semibold text-on-surface">
            Browse faculty
          </h1>
          <p className="text-sm text-on-surface-variant mt-1">
            Select a faculty member to view open times and request an
            appointment.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px] sm:max-w-xs">
            <span
              className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-lg"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="text"
              placeholder="Search name or department"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-surface-container-lowest border border-outline-variant rounded-md h-11 pl-10 pr-3 text-sm text-on-surface placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/30 outline-none"
            />
          </div>

          <select
            aria-label="Filter by department"
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="bg-surface-container-lowest border border-outline-variant rounded-md h-11 px-3 text-sm text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/30 outline-none"
          >
            <option value="ALL">All departments</option>
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>

          <button
            type="button"
            aria-pressed={availableThisWeek}
            onClick={() => setAvailableThisWeek((v) => !v)}
            className={`h-11 px-4 rounded-md text-sm font-medium border transition-colors ${
              availableThisWeek
                ? "bg-primary-container text-on-primary-container border-primary/40"
                : "bg-surface-container-lowest text-on-surface border-outline-variant hover:bg-surface-container-high"
            }`}
          >
            Available this week
          </button>

          <div className="flex items-center gap-2">
            <input
              type="date"
              aria-label="Filter by date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="bg-surface-container-lowest border border-outline-variant rounded-md h-11 px-3 text-sm text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/30 outline-none"
            />
            {dateFilter && (
              <button
                type="button"
                onClick={() => setDateFilter("")}
                className="border border-outline-variant text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high rounded-md px-3 h-11 text-sm font-medium"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Master list */}
        <div className="lg:col-span-4 space-y-3 max-h-[75vh] overflow-y-auto pr-1">
          {filteredFaculties.map((fac) => (
            <FacultyCard
              key={fac._id}
              faculty={fac}
              isSelected={selectedFaculty?._id === fac._id}
              onClick={handleSelectFaculty}
            />
          ))}
          {filteredFaculties.length === 0 && (
            <div className="bg-surface-container-low border border-outline-variant rounded-lg p-6 text-center space-y-3">
              <p className="text-sm text-on-surface-variant">
                No faculty members match your filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setDepartmentFilter("ALL");
                  setAvailableThisWeek(false);
                  setDateFilter("");
                }}
                className="border border-outline-variant text-on-surface hover:bg-surface-container-high rounded-md px-4 h-10 text-sm font-medium"
              >
                Reset filters
              </button>
            </div>
          )}
        </div>

        {/* Detail + booking view */}
        <div className="lg:col-span-8">
          {selectedFaculty ? (
            <div className="bg-surface-container-low border border-outline-variant rounded-lg shadow-card p-6 space-y-6">
              <div className="flex items-start gap-4">
                <Avatar
                  name={selectedFaculty.name}
                  seed={selectedFaculty._id}
                  src={selectedFaculty.avatarUrl}
                  role="FACULTY_ROLE"
                  size="lg"
                />
                <div className="min-w-0 flex-1">
                  <h2 className="text-2xl font-semibold text-on-surface">
                    {selectedFaculty.name}
                  </h2>
                  <p className="text-sm text-on-surface-variant mt-0.5">
                    {selectedFaculty.profile?.title || "Faculty"},{" "}
                    {selectedFaculty.profile?.department || "General"}
                  </p>
                  {selectedFaculty.profile?.bio && (
                    <p className="text-sm text-on-surface-variant mt-3 leading-relaxed max-w-2xl">
                      {selectedFaculty.profile.bio}
                    </p>
                  )}
                </div>
              </div>

              {bookedFacultyName && (
                <div className="bg-success-container text-success rounded-md p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-sm font-medium">
                    Request sent to {bookedFacultyName}. You'll be notified when
                    they respond.
                  </p>
                  <Link
                    to="/appointments"
                    className="text-sm font-semibold underline shrink-0"
                  >
                    View your appointments
                  </Link>
                </div>
              )}

              <div className="border-t border-outline-variant pt-5 space-y-5">
                <h3 className="text-base font-semibold text-on-surface">
                  Available slots
                </h3>

                {slotsByDay.length > 0 ? (
                  <div className="space-y-4">
                    {slotsByDay.map(([dayKey, daySlots]) => (
                      <div key={dayKey} className="space-y-2">
                        <p className="text-sm font-medium text-on-surface-variant">
                          {formatDayHeading(dayKey)}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {daySlots.map((slot) => {
                            const isPast =
                              new Date(slot.startTime) < new Date();
                            const isBooked = slot.status === "BOOKED";
                            const isAvailable = !isPast && !isBooked;
                            const isSelected = bookingSlot?._id === slot._id;

                            return (
                              <button
                                key={slot._id}
                                type="button"
                                disabled={!isAvailable}
                                onClick={() => {
                                  setBookingSlot(slot);
                                  setBookedFacultyName("");
                                }}
                                className={`h-10 px-4 rounded-full text-sm font-medium border transition-colors ${
                                  !isAvailable
                                    ? "bg-surface-container text-outline border-outline-variant opacity-50 cursor-not-allowed"
                                    : isSelected
                                      ? "bg-primary text-on-primary border-primary"
                                      : "bg-surface-container-lowest text-on-surface border-outline-variant hover:bg-surface-container-high"
                                }`}
                              >
                                {format(new Date(slot.startTime), "h:mm a")}
                                {slot.type ? ` · ${slot.type}` : ""}
                                {isBooked ? " (Booked)" : isPast ? " (Past)" : ""}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-on-surface-variant">
                    No open slots right now. Check back later.
                  </p>
                )}
              </div>

              {/* Booking panel */}
              <form
                onSubmit={handleBook}
                className="border-t border-outline-variant pt-5 space-y-4"
              >
                <div className="space-y-2">
                  <p className="text-sm font-medium text-on-surface">
                    Reason for meeting
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {PURPOSE_CHIPS.map((purpose) => {
                      const active = selectedPurpose === purpose;
                      return (
                        <button
                          key={purpose}
                          type="button"
                          disabled={!bookingSlot}
                          onClick={() => handleSelectPurpose(purpose)}
                          className={`h-9 px-3 rounded-full text-xs font-medium border transition-colors disabled:opacity-50 ${
                            active
                              ? "bg-primary-container text-on-primary-container border-primary/40"
                              : "bg-surface-container text-on-surface-variant border-outline-variant hover:bg-surface-container-high"
                          }`}
                        >
                          {purpose}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label
                      htmlFor="booking-agenda"
                      className="block text-sm font-medium text-on-surface"
                    >
                      Meeting agenda
                    </label>
                    <span className="text-xs text-outline">
                      {agenda.length} / {MAX_AGENDA_CHARS}
                    </span>
                  </div>
                  <textarea
                    id="booking-agenda"
                    rows="3"
                    maxLength={MAX_AGENDA_CHARS}
                    placeholder={
                      bookingSlot
                        ? `What would you like to discuss at ${format(new Date(bookingSlot.startTime), "h:mm a")}?`
                        : "Select a time slot above to request an appointment"
                    }
                    value={agenda}
                    onChange={(e) => setAgenda(e.target.value)}
                    disabled={!bookingSlot}
                    className="w-full bg-surface-container-lowest border border-outline-variant rounded-md p-3 text-base text-on-surface placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/30 outline-none disabled:opacity-60"
                  />
                </div>

                {/* Desktop inline bar + Mobile sticky bottom bar */}
                <div className="md:static fixed bottom-16 left-0 right-0 z-30 bg-surface-container-low md:bg-transparent border-t md:border-t-0 border-outline-variant px-4 py-3 md:p-0 flex items-center justify-between gap-4">
                  <span className="text-sm text-on-surface-variant truncate">
                    {bookingSlot
                      ? `Selected: ${format(new Date(bookingSlot.startTime), "MMM d · h:mm a")}`
                      : "No slot selected"}
                  </span>
                  <button
                    type="submit"
                    disabled={!bookingSlot || submitting}
                    className="bg-primary text-on-primary rounded-md px-5 h-11 font-medium hover:opacity-90 active:opacity-80 disabled:opacity-50 transition-opacity shrink-0"
                  >
                    {submitting ? "Sending…" : "Request appointment"}
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="bg-surface-container-low border border-outline-variant rounded-lg p-12 text-center space-y-2">
              <span
                className="material-symbols-outlined text-3xl text-outline"
                aria-hidden="true"
              >
                person_search
              </span>
              <p className="text-base font-medium text-on-surface">
                Select a faculty member
              </p>
              <p className="text-sm text-on-surface-variant">
                Choose someone from the list to see their available office hours.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FacultyList;
