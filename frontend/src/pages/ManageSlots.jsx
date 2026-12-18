import React, { useCallback, useContext, useEffect, useState, useMemo } from "react";
import { format, addHours, isToday, isTomorrow } from "date-fns";
import { AuthContext } from "../context/AuthContext";
import { getMySlots, createSlot, deleteSlot } from "../services/slotService";
import toast from "react-hot-toast";
import Modal from "../components/Modal";
import { CardSkeleton } from "../components/Skeleton";
import ErrorState from "../components/ErrorState";

const SLOT_TYPES = [
  "General Query",
  "Project Discussion",
  "Doubt Clearing",
  "Mentorship",
  "Career Guidance",
];

const ManageSlots = () => {
  const { user } = useContext(AuthContext);
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [slotToDelete, setSlotToDelete] = useState(null);

  const [newSlotDate, setNewSlotDate] = useState("");
  const [newSlotTime, setNewSlotTime] = useState("");
  const [newSlotType, setNewSlotType] = useState("General Query");

  const fetchSlots = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const fetchedSlots = await getMySlots();
      setSlots(fetchedSlots);
    } catch (err) {
      console.error(err);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user && user._id) {
      fetchSlots();
    }
  }, [user, fetchSlots]);

  const handleCreateSlot = async (e) => {
    e.preventDefault();
    if (!newSlotDate || !newSlotTime) {
      toast.error("Please select both a date and a time.");
      return;
    }

    try {
      const startDateTime = new Date(`${newSlotDate}T${newSlotTime}`);
      if (isNaN(startDateTime.getTime())) {
        toast.error("Please choose a valid date and time.");
        return;
      }

      await createSlot({
        startTime: startDateTime,
        endTime: addHours(startDateTime, 1),
        type: newSlotType,
      });

      setNewSlotDate("");
      setNewSlotTime("");
      toast.success("Slot added");
      fetchSlots();
    } catch (err) {
      console.error("Slot Creation Error:", err);
      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Couldn't add slot. Please try again.";
      toast.error(message);
    }
  };

  const handleDeleteSlot = async () => {
    if (!slotToDelete) return;
    setIsModalOpen(false);
    try {
      await deleteSlot(slotToDelete);
      toast.success("Slot deleted");
      fetchSlots();
    } catch (err) {
      console.error(err);
      toast.error("Couldn't delete slot. Please try again.");
    } finally {
      setSlotToDelete(null);
    }
  };

  const slotsByDate = useMemo(() => {
    const groups = {};
    slots.forEach((slot) => {
      const dayKey = format(new Date(slot.startTime), "yyyy-MM-dd");
      if (!groups[dayKey]) groups[dayKey] = [];
      groups[dayKey].push(slot);
    });
    return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));
  }, [slots]);

  const formatDayHeading = (dayKey) => {
    const date = new Date(dayKey + "T00:00:00");
    if (isToday(date)) return "Today";
    if (isTomorrow(date)) return "Tomorrow";
    return format(date, "EEEE, MMM d, yyyy");
  };

  const bookedCount = slots.filter((s) => s.status === "BOOKED").length;

  return (
    <div className="w-full space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-semibold text-on-surface">
            Manage slots
          </h1>
          <p className="text-sm text-on-surface-variant mt-1">
            Add open office-hour windows for students to book.
          </p>
        </div>

        <div className="flex gap-4 text-sm text-on-surface-variant">
          <span>
            <strong className="text-on-surface">{slots.length}</strong> total
            slots
          </span>
          <span>
            <strong className="text-primary">{bookedCount}</strong> booked
          </span>
        </div>
      </header>

      {/* Add slot form */}
      <section className="bg-surface-container-low border border-outline-variant rounded-lg shadow-card p-5 md:p-6">
        <h2 className="text-xl font-semibold text-on-surface mb-4">Add slot</h2>
        <form
          onSubmit={handleCreateSlot}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end"
        >
          <div>
            <label
              htmlFor="slot-date"
              className="block text-sm font-medium text-on-surface mb-1.5"
            >
              Date
            </label>
            <input
              id="slot-date"
              type="date"
              value={newSlotDate}
              onChange={(e) => setNewSlotDate(e.target.value)}
              className="w-full bg-surface-container-lowest border border-outline-variant rounded-md h-11 px-3 text-base text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/30 outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="slot-time"
              className="block text-sm font-medium text-on-surface mb-1.5"
            >
              Start time
            </label>
            <input
              id="slot-time"
              type="time"
              value={newSlotTime}
              onChange={(e) => setNewSlotTime(e.target.value)}
              className="w-full bg-surface-container-lowest border border-outline-variant rounded-md h-11 px-3 text-base text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/30 outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="slot-type"
              className="block text-sm font-medium text-on-surface mb-1.5"
            >
              Session type
            </label>
            <select
              id="slot-type"
              value={newSlotType}
              onChange={(e) => setNewSlotType(e.target.value)}
              className="w-full bg-surface-container-lowest border border-outline-variant rounded-md h-11 px-3 text-base text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/30 outline-none"
            >
              {SLOT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="bg-primary text-on-primary rounded-md px-5 h-11 font-medium hover:opacity-90 active:opacity-80 transition-opacity"
          >
            Add slot
          </button>
        </form>
      </section>

      {/* Slots grouped by date */}
      <section className="space-y-4">
        {loading && <CardSkeleton count={3} />}

        {!loading && error && <ErrorState onRetry={fetchSlots} />}

        {!loading && !error && slotsByDate.length === 0 && (
          <div className="bg-surface-container-low border border-outline-variant rounded-lg p-8 text-center text-sm text-on-surface-variant">
            No slots yet. Use the form above to add your first availability
            window.
          </div>
        )}

        {!loading &&
          !error &&
          slotsByDate.map(([dayKey, daySlots]) => (
            <div
              key={dayKey}
              className="bg-surface-container-low border border-outline-variant rounded-lg shadow-card p-5 space-y-3"
            >
              <h3 className="text-base font-semibold text-on-surface">
                {formatDayHeading(dayKey)}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {daySlots.map((slot) => {
                  const isBooked = slot.status === "BOOKED";
                  return (
                    <div
                      key={slot._id}
                      className="flex items-center justify-between gap-3 p-3.5 rounded-md bg-surface-container border border-outline-variant"
                    >
                      <div className="min-w-0">
                        <p className="text-base font-semibold text-on-surface">
                          {format(new Date(slot.startTime), "h:mm a")}
                        </p>
                        <p className="text-xs text-on-surface-variant truncate">
                          {slot.type || "Meeting"}
                        </p>
                      </div>

                      {isBooked ? (
                        <span className="text-xs font-medium rounded-full px-2.5 py-1 bg-primary-container text-on-primary-container shrink-0">
                          Booked
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setSlotToDelete(slot._id);
                            setIsModalOpen(true);
                          }}
                          aria-label={`Delete slot at ${format(new Date(slot.startTime), "h:mm a")}`}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-md text-on-surface-variant hover:bg-error-container hover:text-error transition-colors shrink-0"
                        >
                          <span
                            className="material-symbols-outlined text-lg"
                            aria-hidden="true"
                          >
                            delete
                          </span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
      </section>

      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSlotToDelete(null);
        }}
        onConfirm={handleDeleteSlot}
        title="Delete slot"
        message="Are you sure you want to delete this open slot? Students will no longer be able to book it."
        confirmText="Delete slot"
        cancelText="Cancel"
        type="danger"
      />
    </div>
  );
};

export default ManageSlots;
