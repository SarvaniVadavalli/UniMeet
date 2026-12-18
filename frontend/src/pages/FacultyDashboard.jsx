import React, { useCallback, useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { getMySlots } from "../services/slotService";
import { getMyAppointments } from "../services/appointmentService";
import { getFacultyById, updateMyProfile } from "../services/facultyService";
import { formatFriendlyDate, formatRelativeFuture } from "../utils/dates";
import Avatar from "../components/Avatar";
import { CardSkeleton } from "../components/Skeleton";
import ErrorState from "../components/ErrorState";
import toast from "react-hot-toast";

const FacultyDashboard = () => {
  const { user } = useContext(AuthContext);
  const [slots, setSlots] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [editMode, setEditMode] = useState(false);

  const [editForm, setEditForm] = useState({
    bio: "",
    department: "",
    title: "",
    expertise: "",
  });

  const fetchData = useCallback(async () => {
    if (!user?._id) return;
    setLoading(true);
    setError(false);
    try {
      const [fetchedSlots, fetchedApps, fetchedProf] = await Promise.all([
        getMySlots(),
        getMyAppointments(),
        getFacultyById(user._id),
      ]);
      setSlots(fetchedSlots);
      setAppointments(fetchedApps);
      setProfile(fetchedProf.profile);
      setEditForm({
        bio: fetchedProf.profile?.bio || "",
        department: fetchedProf.profile?.department || "",
        title: fetchedProf.profile?.title || "",
        expertise: fetchedProf.profile?.expertise
          ? fetchedProf.profile.expertise.join(", ")
          : "",
      });
    } catch (err) {
      console.error(err);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user && user._id) {
      fetchData();
    }
  }, [user, fetchData]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      const expArray = editForm.expertise
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
      await updateMyProfile({
        bio: editForm.bio,
        department: editForm.department,
        title: editForm.title,
        expertise: expArray,
      });
      toast.success("Profile updated");
      setEditMode(false);
      fetchData();
    } catch (err) {
      console.error(err);
      toast.error("Couldn't save changes. Please try again.");
    }
  };

  const upcomingAppointments = appointments
    .filter((a) => a.status === "APPROVED" && a.slotId)
    .sort((a, b) => new Date(a.slotId.startTime) - new Date(b.slotId.startTime))
    .slice(0, 5);

  const pendingCount = appointments.filter(
    (a) => a.status === "PENDING",
  ).length;
  const bookedCount = slots.filter((s) => s.status === "BOOKED").length;
  const completedCount = appointments.filter(
    (a) => a.status === "COMPLETED",
  ).length;

  if (error) {
    return <ErrorState onRetry={fetchData} />;
  }

  return (
    <div className="w-full space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Avatar
            name={user?.name}
            seed={user?._id}
            src={user?.avatarUrl}
            role="FACULTY_ROLE"
            size="lg"
          />
          <div>
            <h1 className="text-3xl md:text-4xl font-semibold text-on-surface">
              Welcome, {user?.name}
            </h1>
            <div className="flex flex-wrap gap-2 mt-1.5">
              <span className="text-xs font-medium rounded-full px-3 py-1 bg-secondary-container text-on-secondary-container">
                {profile?.department || "Department not set"}
              </span>
              <span className="text-xs font-medium rounded-full px-3 py-1 bg-surface-container-high text-on-surface-variant">
                {profile?.title || "Faculty"}
              </span>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/manage-slots"
            className="inline-flex items-center justify-center border border-outline-variant text-on-surface hover:bg-surface-container-high rounded-md px-4 h-11 text-sm font-medium transition-colors"
          >
            Manage slots
          </Link>
          <Link
            to="/appointment-requests"
            className="inline-flex items-center justify-center bg-primary text-on-primary rounded-md px-5 h-11 text-sm font-medium hover:opacity-90 active:opacity-80 transition-opacity"
          >
            Review requests
          </Link>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-surface-container-low border border-outline-variant rounded-lg shadow-card p-5">
              <p className="text-sm text-on-surface-variant">Total slots</p>
              <p className="text-3xl font-bold text-on-surface mt-1">
                {loading ? "—" : slots.length}
              </p>
            </div>
            <div className="bg-surface-container-low border border-outline-variant rounded-lg shadow-card p-5">
              <p className="text-sm text-on-surface-variant">Booked</p>
              <p className="text-3xl font-bold text-primary mt-1">
                {loading ? "—" : bookedCount}
              </p>
            </div>
            <div className="bg-surface-container-low border border-outline-variant rounded-lg shadow-card p-5">
              <p className="text-sm text-on-surface-variant">Pending</p>
              <p className="text-3xl font-bold text-tertiary mt-1">
                {loading ? "—" : pendingCount}
              </p>
            </div>
            <div className="bg-surface-container-low border border-outline-variant rounded-lg shadow-card p-5">
              <p className="text-sm text-on-surface-variant">Completed</p>
              <p className="text-3xl font-bold text-success mt-1">
                {loading ? "—" : completedCount}
              </p>
            </div>
          </div>

          <section className="bg-surface-container-low border border-outline-variant rounded-lg shadow-card p-5 md:p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold text-on-surface">
                Upcoming appointments
              </h2>
              <Link
                to="/appointment-requests"
                className="text-sm font-medium text-primary hover:underline"
              >
                View all
              </Link>
            </div>

            {loading && <CardSkeleton count={3} />}

            {!loading && upcomingAppointments.length === 0 && (
              <div className="py-6 text-center space-y-3">
                <p className="text-sm text-on-surface-variant">
                  No upcoming approved appointments. Open new slots so students
                  can book time with you.
                </p>
                <Link
                  to="/manage-slots"
                  className="inline-flex items-center justify-center border border-outline-variant text-on-surface hover:bg-surface-container-high rounded-md px-4 h-10 text-sm font-medium"
                >
                  Add open slots
                </Link>
              </div>
            )}

            {!loading && upcomingAppointments.length > 0 && (
              <div className="divide-y divide-outline-variant">
                {upcomingAppointments.map((app) => {
                  const relative = formatRelativeFuture(app.slotId.startTime);
                  return (
                    <div
                      key={app._id}
                      className="py-4 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <Avatar
                          name={app.studentId?.name || "Student"}
                          seed={app.studentId?._id}
                          src={app.studentId?.avatarUrl}
                          role="STUDENT_ROLE"
                          size="md"
                        />
                        <div className="min-w-0">
                          <p className="text-base font-medium text-on-surface truncate">
                            {app.studentId?.name || "Student"}
                          </p>
                          <p className="text-sm text-on-surface-variant truncate">
                            {app.agenda || "No agenda provided"}
                          </p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-sm font-medium text-on-surface">
                          {formatFriendlyDate(app.slotId.startTime)}
                        </p>
                        {relative && (
                          <p className="text-xs text-on-surface-variant">
                            {relative}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Right column: faculty profile */}
        <div className="lg:col-span-4">
          <section className="bg-surface-container-low border border-outline-variant rounded-lg shadow-card p-5 md:p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold text-on-surface">
                Faculty profile
              </h2>
              <button
                type="button"
                onClick={() => setEditMode(!editMode)}
                className="inline-flex items-center h-10 px-3 rounded-md text-sm font-medium text-primary hover:bg-surface-container-high transition-colors"
              >
                {editMode ? "Cancel" : "Edit"}
              </button>
            </div>

            {editMode ? (
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div>
                  <label
                    htmlFor="fac-dept"
                    className="block text-sm font-medium text-on-surface mb-1"
                  >
                    Department
                  </label>
                  <input
                    id="fac-dept"
                    className="w-full bg-surface-container-lowest border border-outline-variant rounded-md h-11 px-3 text-sm text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/30 outline-none"
                    placeholder="Computer Science"
                    value={editForm.department}
                    onChange={(e) =>
                      setEditForm({ ...editForm, department: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label
                    htmlFor="fac-title"
                    className="block text-sm font-medium text-on-surface mb-1"
                  >
                    Title
                  </label>
                  <input
                    id="fac-title"
                    className="w-full bg-surface-container-lowest border border-outline-variant rounded-md h-11 px-3 text-sm text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/30 outline-none"
                    placeholder="Associate Professor"
                    value={editForm.title}
                    onChange={(e) =>
                      setEditForm({ ...editForm, title: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label
                    htmlFor="fac-bio"
                    className="block text-sm font-medium text-on-surface mb-1"
                  >
                    Bio
                  </label>
                  <textarea
                    id="fac-bio"
                    rows="3"
                    className="w-full bg-surface-container-lowest border border-outline-variant rounded-md p-3 text-sm text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/30 outline-none"
                    placeholder="Share your office hours focus or advising topics"
                    value={editForm.bio}
                    onChange={(e) =>
                      setEditForm({ ...editForm, bio: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label
                    htmlFor="fac-expertise"
                    className="block text-sm font-medium text-on-surface mb-1"
                  >
                    Areas of expertise (comma-separated)
                  </label>
                  <input
                    id="fac-expertise"
                    className="w-full bg-surface-container-lowest border border-outline-variant rounded-md h-11 px-3 text-sm text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/30 outline-none"
                    placeholder="Algorithms, Machine Learning"
                    value={editForm.expertise}
                    onChange={(e) =>
                      setEditForm({ ...editForm, expertise: e.target.value })
                    }
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-primary text-on-primary rounded-md px-5 h-11 text-sm font-medium hover:opacity-90 active:opacity-80 transition-opacity"
                >
                  Save changes
                </button>
              </form>
            ) : (
              <div className="space-y-4">
                <p className="text-sm text-on-surface-variant leading-relaxed">
                  {profile?.bio ||
                    "Add a short bio so students know what topics you advise on."}
                </p>

                {profile?.expertise?.length > 0 && (
                  <div className="border-t border-outline-variant pt-4">
                    <p className="text-xs font-medium text-on-surface-variant mb-2">
                      Areas of expertise
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {profile.expertise.map((exp, i) => (
                        <span
                          key={i}
                          className="text-xs font-medium rounded-full px-2.5 py-1 bg-secondary-container text-on-secondary-container"
                        >
                          {exp}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};

export default FacultyDashboard;
