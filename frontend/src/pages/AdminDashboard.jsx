import React, { useCallback, useContext, useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import { useLocation } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import {
  getGlobalStats,
  getAllUsers,
  createUser,
  getAllAppointments,
  deleteUser,
} from "../services/adminService";
import { getFaculties } from "../services/facultyService";
import { getAllIssues, updateIssueStatus } from "../services/issueService";
import { roleLabel, statusLabel } from "../utils/labels";
import { formatFriendlyDate, isWithinThisWeek } from "../utils/dates";
import Avatar from "../components/Avatar";
import StatusChip from "../components/StatusChip";
import Modal from "../components/Modal";
import { CardSkeleton } from "../components/Skeleton";
import ErrorState from "../components/ErrorState";
import toast from "react-hot-toast";

const AdminDashboard = () => {
  const { user } = useContext(AuthContext);
  const location = useLocation();

  const isUsersView = location.pathname === "/admin/users";
  const isAppointmentsView = location.pathname === "/admin/appointments";
  const isIssuesView = location.pathname === "/admin/issues";

  const [appointments, setAppointments] = useState([]);
  const [allAppointments, setAllAppointments] = useState([]);
  const [faculties, setFaculties] = useState([]);
  const [users, setUsers] = useState([]);
  const [issues, setIssues] = useState([]);
  const [stats, setStats] = useState({
    students: 0,
    faculty: 0,
    appointments: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [statusFilter, setStatusFilter] = useState("ALL");
  const [userSearch, setUserSearch] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState("ALL");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [showCreateUser, setShowCreateUser] = useState(false);
  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    password: "",
    role: "FACULTY_ROLE",
    department: "",
    title: "",
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      if (isUsersView) {
        const data = await getAllUsers();
        setUsers(data);
      } else if (isAppointmentsView) {
        const data = await getAllAppointments();
        setAppointments(data);
      } else if (isIssuesView) {
        const data = await getAllIssues();
        setIssues(data);
      } else {
        const [statsData, appsData, issuesData, facultiesData] =
          await Promise.all([
            getGlobalStats(),
            getAllAppointments(),
            getAllIssues(),
            getFaculties(),
          ]);
        setStats(statsData);
        setAllAppointments(appsData);
        setAppointments(appsData.slice(0, 5));
        setIssues(issuesData);
        setFaculties(facultiesData);
      }
    } catch (err) {
      console.error(err);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [isUsersView, isAppointmentsView, isIssuesView]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleExport = () => {
    const list = isAppointmentsView ? appointments : allAppointments;
    if (list.length === 0) {
      toast.error("No appointments available to export.");
      return;
    }

    const headers = ["ID", "Student", "Faculty", "Date", "Status", "Agenda"];
    const rows = list.map((app) => [
      `"#${app._id.slice(-8).toUpperCase()}"`,
      `"${(app.studentId?.name || "N/A").replace(/"/g, '""')}"`,
      `"${(app.facultyId?.name || "N/A").replace(/"/g, '""')}"`,
      `"${app.slotId ? format(new Date(app.slotId.startTime), "dd MMM yyyy HH:mm") : "N/A"}"`,
      `"${statusLabel(app.status)}"`,
      `"${(app.agenda || "").replace(/"/g, '""')}"`,
    ]);

    const csvContent =
      "\uFEFF" +
      headers.join(",") +
      "\n" +
      rows.map((e) => e.join(",")).join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `unimeet_report_${format(new Date(), "yyyyMMdd_HHmm")}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success("CSV report downloaded");
  };

  const handleUpdateIssue = async (id, status) => {
    try {
      await updateIssueStatus(id, status);
      toast.success("Issue status updated");
      const data = await getAllIssues();
      setIssues(data);
    } catch {
      toast.error("Couldn't update issue status.");
    }
  };

  const handleDeleteUser = async () => {
    if (!userToDelete) return;
    setIsModalOpen(false);
    try {
      await deleteUser(userToDelete);
      toast.success("User deleted");
      const data = await getAllUsers();
      setUsers(data);
    } catch (err) {
      toast.error(err.response?.data?.message || "Couldn't delete user.");
    } finally {
      setUserToDelete(null);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      await createUser(newUser);
      toast.success("User created");
      setShowCreateUser(false);
      setNewUser({
        name: "",
        email: "",
        password: "",
        role: "FACULTY_ROLE",
        department: "",
        title: "",
      });
      const data = await getAllUsers();
      setUsers(data);
    } catch (err) {
      toast.error(err.response?.data?.message || "Couldn't create user.");
    }
  };

  const filteredAppointments = appointments.filter((app) => {
    if (statusFilter === "ALL") return true;
    return app.status === statusFilter;
  });

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const q = userSearch.toLowerCase();
      const matchesText =
        u.name?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q);
      const matchesRole =
        userRoleFilter === "ALL" || u.role === userRoleFilter;
      return matchesText && matchesRole;
    });
  }, [users, userSearch, userRoleFilter]);

  const appointmentsThisWeek = useMemo(
    () =>
      allAppointments.filter(
        (app) => app.slotId?.startTime && isWithinThisWeek(app.slotId.startTime),
      ).length,
    [allAppointments],
  );

  const openReportsCount = useMemo(
    () =>
      issues.filter(
        (i) => i.status === "OPEN" || i.status === "IN_PROGRESS",
      ).length,
    [issues],
  );

  const departmentBars = useMemo(() => {
    const deptByFacultyId = {};
    faculties.forEach((f) => {
      deptByFacultyId[f._id] = f.profile?.department || "General";
    });
    const counts = {};
    allAppointments.forEach((app) => {
      const dept = deptByFacultyId[app.facultyId?._id] || "General";
      counts[dept] = (counts[dept] || 0) + 1;
    });
    const entries = Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
    const max = entries[0]?.[1] || 1;
    return entries.map(([label, value]) => ({
      label,
      value,
      pct: Math.round((value / max) * 100),
    }));
  }, [faculties, allAppointments]);

  const workloadBars = useMemo(() => {
    const counts = {};
    allAppointments.forEach((app) => {
      const name = app.facultyId?.name || "Unknown";
      counts[name] = (counts[name] || 0) + 1;
    });
    const entries = Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
    const max = entries[0]?.[1] || 1;
    return entries.map(([label, value]) => ({
      label,
      value,
      pct: Math.round((value / max) * 100),
    }));
  }, [allAppointments]);

  const pageTitle = isUsersView
    ? "Users"
    : isAppointmentsView
      ? "Appointments"
      : isIssuesView
        ? "Reported problems"
        : "Admin dashboard";

  const pageSubtitle = isUsersView
    ? "Manage student, faculty, and admin accounts."
    : isAppointmentsView
      ? "View all scheduled and requested appointments across departments."
      : isIssuesView
        ? "Review and resolve problems reported by users."
        : `Signed in as ${user?.name || "Admin"}`;

  if (error) {
    return <ErrorState onRetry={fetchData} />;
  }

  return (
    <div className="w-full space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-semibold text-on-surface">
            {pageTitle}
          </h1>
          <p className="text-sm text-on-surface-variant mt-1">{pageSubtitle}</p>
        </div>

        {!isUsersView && !isIssuesView && (
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center justify-center gap-2 border border-outline-variant text-on-surface hover:bg-surface-container-high rounded-md px-4 h-11 text-sm font-medium transition-colors self-start sm:self-auto"
          >
            <span className="material-symbols-outlined text-lg" aria-hidden="true">
              download
            </span>
            <span>Export CSV</span>
          </button>
        )}
      </header>

      {/* Users View */}
      {isUsersView && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-col sm:flex-row gap-3 flex-1">
              <div className="relative flex-1 sm:max-w-xs">
                <span
                  className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-lg"
                  aria-hidden="true"
                >
                  search
                </span>
                <input
                  type="text"
                  placeholder="Search by name or email"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-md h-11 pl-10 pr-3 text-sm text-on-surface placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/30 outline-none"
                />
              </div>
              <select
                aria-label="Filter by role"
                value={userRoleFilter}
                onChange={(e) => setUserRoleFilter(e.target.value)}
                className="bg-surface-container-lowest border border-outline-variant rounded-md h-11 px-3 text-sm text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/30 outline-none sm:w-48"
              >
                <option value="ALL">All roles</option>
                <option value="STUDENT_ROLE">Student</option>
                <option value="FACULTY_ROLE">Faculty</option>
                <option value="ADMIN_ROLE">Admin</option>
              </select>
            </div>
            <button
              type="button"
              onClick={() => setShowCreateUser((v) => !v)}
              className="bg-primary text-on-primary rounded-md px-4 h-11 text-sm font-medium hover:opacity-90 transition-opacity shrink-0"
            >
              {showCreateUser ? "Close form" : "Add faculty / user"}
            </button>
          </div>

          {showCreateUser && (
            <form
              onSubmit={handleCreateUser}
              className="bg-surface-container-low border border-outline-variant rounded-lg shadow-card p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-end"
            >
              <div>
                <label className="block text-sm font-medium text-on-surface mb-1">
                  Full name
                </label>
                <input
                  required
                  type="text"
                  value={newUser.name}
                  onChange={(e) =>
                    setNewUser({ ...newUser, name: e.target.value })
                  }
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-md h-11 px-3 text-sm text-on-surface"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-on-surface mb-1">
                  Email
                </label>
                <input
                  required
                  type="email"
                  value={newUser.email}
                  onChange={(e) =>
                    setNewUser({ ...newUser, email: e.target.value })
                  }
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-md h-11 px-3 text-sm text-on-surface"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-on-surface mb-1">
                  Temporary password
                </label>
                <input
                  required
                  minLength={6}
                  type="password"
                  value={newUser.password}
                  onChange={(e) =>
                    setNewUser({ ...newUser, password: e.target.value })
                  }
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-md h-11 px-3 text-sm text-on-surface"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-on-surface mb-1">
                  Role
                </label>
                <select
                  value={newUser.role}
                  onChange={(e) =>
                    setNewUser({ ...newUser, role: e.target.value })
                  }
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-md h-11 px-3 text-sm text-on-surface"
                >
                  <option value="FACULTY_ROLE">Faculty</option>
                  <option value="STUDENT_ROLE">Student</option>
                </select>
              </div>
              {newUser.role === "FACULTY_ROLE" && (
                <div>
                  <label className="block text-sm font-medium text-on-surface mb-1">
                    Department
                  </label>
                  <input
                    type="text"
                    placeholder="Computer Science"
                    value={newUser.department}
                    onChange={(e) =>
                      setNewUser({ ...newUser, department: e.target.value })
                    }
                    className="w-full bg-surface-container-lowest border border-outline-variant rounded-md h-11 px-3 text-sm text-on-surface"
                  />
                </div>
              )}
              <button
                type="submit"
                className="bg-primary text-on-primary rounded-md px-5 h-11 text-sm font-medium hover:opacity-90"
              >
                Create user
              </button>
            </form>
          )}

          {loading ? (
            <CardSkeleton count={4} />
          ) : (
            <div className="bg-surface-container-low border border-outline-variant rounded-lg shadow-card overflow-hidden">
              <div className="overflow-x-auto max-h-[70vh]">
                <table className="w-full text-left border-collapse">
                  <thead className="sticky top-0 bg-surface-container border-b border-outline-variant z-10">
                    <tr>
                      <th className="py-3 px-4 text-xs font-medium text-on-surface-variant">
                        User
                      </th>
                      <th className="py-3 px-4 text-xs font-medium text-on-surface-variant">
                        Email
                      </th>
                      <th className="py-3 px-4 text-xs font-medium text-on-surface-variant">
                        Role
                      </th>
                      <th className="py-3 px-4 text-xs font-medium text-on-surface-variant">
                        Joined
                      </th>
                      <th className="py-3 px-4 text-xs font-medium text-on-surface-variant text-right">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant">
                    {filteredUsers.length === 0 && (
                      <tr>
                        <td
                          colSpan="5"
                          className="py-8 text-center text-sm text-on-surface-variant"
                        >
                          No users match your filters.
                        </td>
                      </tr>
                    )}
                    {filteredUsers.map((u) => (
                      <tr
                        key={u._id}
                        className="hover:bg-surface-container-high/50 transition-colors"
                      >
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <Avatar
                              name={u.name}
                              seed={u._id}
                              src={u.avatarUrl}
                              role={u.role}
                              size="sm"
                            />
                            <span className="text-sm font-medium text-on-surface">
                              {u.name}
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-sm text-on-surface-variant">
                          {u.email}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`text-xs font-medium rounded-full px-2.5 py-1 ${
                              u.role === "ADMIN_ROLE"
                                ? "bg-primary-container text-on-primary-container"
                                : "bg-secondary-container text-on-secondary-container"
                            }`}
                          >
                            {roleLabel(u.role)}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-sm text-on-surface-variant">
                          {format(new Date(u.createdAt), "MMM d, yyyy")}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          {u.role !== "ADMIN_ROLE" ? (
                            <button
                              type="button"
                              onClick={() => {
                                setUserToDelete(u._id);
                                setIsModalOpen(true);
                              }}
                              aria-label={`Delete ${u.name}`}
                              className="inline-flex h-10 w-10 items-center justify-center rounded-md text-on-surface-variant hover:bg-error-container hover:text-error transition-colors"
                            >
                              <span
                                className="material-symbols-outlined text-lg"
                                aria-hidden="true"
                              >
                                delete
                              </span>
                            </button>
                          ) : (
                            <span className="text-xs text-outline">
                              Protected
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Appointments View */}
      {isAppointmentsView && (
        <section className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {["ALL", "PENDING", "APPROVED", "REJECTED"].map((status) => {
              const active = statusFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`h-10 px-4 rounded-full text-sm font-medium border transition-colors ${
                    active
                      ? "bg-primary-container text-on-primary-container border-primary/30"
                      : "bg-surface-container-low text-on-surface-variant border-outline-variant hover:bg-surface-container-high hover:text-on-surface"
                  }`}
                >
                  {status === "ALL" ? "All" : statusLabel(status)}
                </button>
              );
            })}
          </div>

          {loading ? (
            <CardSkeleton count={4} />
          ) : (
            <div className="bg-surface-container-low border border-outline-variant rounded-lg shadow-card overflow-hidden">
              <div className="overflow-x-auto max-h-[70vh]">
                <table className="w-full text-left border-collapse">
                  <thead className="sticky top-0 bg-surface-container border-b border-outline-variant z-10">
                    <tr>
                      <th className="py-3 px-4 text-xs font-medium text-on-surface-variant">
                        Student
                      </th>
                      <th className="py-3 px-4 text-xs font-medium text-on-surface-variant">
                        Faculty
                      </th>
                      <th className="py-3 px-4 text-xs font-medium text-on-surface-variant">
                        Agenda
                      </th>
                      <th className="py-3 px-4 text-xs font-medium text-on-surface-variant">
                        Date & time
                      </th>
                      <th className="py-3 px-4 text-xs font-medium text-on-surface-variant text-right">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant">
                    {filteredAppointments.length === 0 && (
                      <tr>
                        <td
                          colSpan="5"
                          className="py-8 text-center text-sm text-on-surface-variant"
                        >
                          No appointments match this filter.
                        </td>
                      </tr>
                    )}
                    {filteredAppointments.map((app) => (
                      <tr
                        key={app._id}
                        className="hover:bg-surface-container-high/50 transition-colors"
                      >
                        <td className="py-3.5 px-4 text-sm font-medium text-on-surface">
                          {app.studentId?.name || "—"}
                        </td>
                        <td className="py-3.5 px-4 text-sm text-on-surface-variant">
                          {app.facultyId?.name || "—"}
                        </td>
                        <td className="py-3.5 px-4 text-sm text-on-surface-variant max-w-[220px] truncate">
                          {app.agenda || "No agenda"}
                        </td>
                        <td className="py-3.5 px-4 text-sm text-on-surface-variant">
                          {app.slotId
                            ? formatFriendlyDate(app.slotId.startTime)
                            : "—"}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <StatusChip status={app.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Issues View */}
      {isIssuesView && (
        <section>
          {loading ? (
            <CardSkeleton count={4} />
          ) : (
            <div className="bg-surface-container-low border border-outline-variant rounded-lg shadow-card overflow-hidden">
              <div className="overflow-x-auto max-h-[70vh]">
                <table className="w-full text-left border-collapse">
                  <thead className="sticky top-0 bg-surface-container border-b border-outline-variant z-10">
                    <tr>
                      <th className="py-3 px-4 text-xs font-medium text-on-surface-variant">
                        Reporter
                      </th>
                      <th className="py-3 px-4 text-xs font-medium text-on-surface-variant">
                        Subject
                      </th>
                      <th className="py-3 px-4 text-xs font-medium text-on-surface-variant">
                        Urgency
                      </th>
                      <th className="py-3 px-4 text-xs font-medium text-on-surface-variant text-right">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant">
                    {issues.length === 0 && (
                      <tr>
                        <td
                          colSpan="4"
                          className="py-8 text-center text-sm text-on-surface-variant"
                        >
                          No reported problems.
                        </td>
                      </tr>
                    )}
                    {issues.map((issue) => (
                      <tr
                        key={issue._id}
                        className="hover:bg-surface-container-high/50 transition-colors"
                      >
                        <td className="py-3.5 px-4">
                          <p className="text-sm font-medium text-on-surface">
                            {issue.reporter?.name || "User"}
                          </p>
                          <p className="text-xs text-on-surface-variant">
                            {roleLabel(issue.reporter?.role || "")}
                          </p>
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="text-sm font-medium text-on-surface">
                            {issue.subject}
                          </p>
                          <p className="text-xs text-on-surface-variant">
                            {issue.category}
                          </p>
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`text-xs font-medium rounded-full px-2.5 py-1 ${
                              issue.priority === "CRITICAL" ||
                              issue.priority === "HIGH"
                                ? "bg-error-container text-on-error-container"
                                : "bg-secondary-container text-on-secondary-container"
                            }`}
                          >
                            {issue.priority}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <select
                            aria-label={`Status for ${issue.subject}`}
                            onChange={(e) =>
                              handleUpdateIssue(issue._id, e.target.value)
                            }
                            value={issue.status}
                            className="bg-surface-container-lowest border border-outline-variant rounded-md h-10 px-3 text-sm text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/30 outline-none"
                          >
                            <option value="OPEN">Open</option>
                            <option value="IN_PROGRESS">In progress</option>
                            <option value="RESOLVED">Resolved</option>
                            <option value="CLOSED">Closed</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Overview Dashboard */}
      {!isUsersView && !isAppointmentsView && !isIssuesView && (
        <div className="space-y-6">
          {/* Top row: 4 summary numbers */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-surface-container-low border border-outline-variant rounded-lg shadow-card p-5">
              <p className="text-sm text-on-surface-variant">Users</p>
              <p className="text-3xl font-bold text-on-surface mt-1">
                {loading ? "—" : stats.students + stats.faculty}
              </p>
            </div>
            <div className="bg-surface-container-low border border-outline-variant rounded-lg shadow-card p-5">
              <p className="text-sm text-on-surface-variant">Faculty</p>
              <p className="text-3xl font-bold text-primary mt-1">
                {loading ? "—" : stats.faculty}
              </p>
            </div>
            <div className="bg-surface-container-low border border-outline-variant rounded-lg shadow-card p-5">
              <p className="text-sm text-on-surface-variant">
                Appointments this week
              </p>
              <p className="text-3xl font-bold text-on-surface mt-1">
                {loading ? "—" : appointmentsThisWeek}
              </p>
            </div>
            <div className="bg-surface-container-low border border-outline-variant rounded-lg shadow-card p-5">
              <p className="text-sm text-on-surface-variant">
                Open problem reports
              </p>
              <p className="text-3xl font-bold text-tertiary mt-1">
                {loading ? "—" : openReportsCount}
              </p>
            </div>
          </div>

          {/* Horizontal bar lists: Departments & Faculty workload */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="bg-surface-container-low border border-outline-variant rounded-lg shadow-card p-5 space-y-4">
              <div>
                <h2 className="text-xl font-semibold text-on-surface">
                  Appointments by department
                </h2>
                <p className="text-sm text-on-surface-variant">
                  Total requests across departments
                </p>
              </div>
              {departmentBars.length === 0 ? (
                <p className="text-sm text-on-surface-variant py-4">
                  No department data yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {departmentBars.map((item) => (
                    <div key={item.label} className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span className="font-medium text-on-surface truncate">
                          {item.label}
                        </span>
                        <span className="text-on-surface-variant shrink-0">
                          {item.value}
                        </span>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-surface-container-high overflow-hidden">
                        <div
                          className="h-full rounded-full bg-primary transition-all duration-300"
                          style={{ width: `${item.pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="bg-surface-container-low border border-outline-variant rounded-lg shadow-card p-5 space-y-4">
              <div>
                <h2 className="text-xl font-semibold text-on-surface">
                  Faculty workload
                </h2>
                <p className="text-sm text-on-surface-variant">
                  Appointments per faculty member
                </p>
              </div>
              {workloadBars.length === 0 ? (
                <p className="text-sm text-on-surface-variant py-4">
                  No workload data yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {workloadBars.map((item) => (
                    <div key={item.label} className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span className="font-medium text-on-surface truncate">
                          {item.label}
                        </span>
                        <span className="text-on-surface-variant shrink-0">
                          {item.value}
                        </span>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-surface-container-high overflow-hidden">
                        <div
                          className="h-full rounded-full bg-primary transition-all duration-300"
                          style={{ width: `${item.pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Recent appointments table */}
          <div className="bg-surface-container-low border border-outline-variant rounded-lg shadow-card overflow-hidden">
            <div className="px-5 py-4 border-b border-outline-variant">
              <h2 className="text-xl font-semibold text-on-surface">
                Recent appointments
              </h2>
              <p className="text-sm text-on-surface-variant">
                Latest 5 requests across the university
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-container border-b border-outline-variant">
                  <tr>
                    <th className="py-3 px-4 text-xs font-medium text-on-surface-variant">
                      Student
                    </th>
                    <th className="py-3 px-4 text-xs font-medium text-on-surface-variant">
                      Faculty
                    </th>
                    <th className="py-3 px-4 text-xs font-medium text-on-surface-variant">
                      Date & time
                    </th>
                    <th className="py-3 px-4 text-xs font-medium text-on-surface-variant text-right">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {loading && (
                    <tr>
                      <td
                        colSpan="4"
                        className="py-8 text-center text-sm text-on-surface-variant"
                      >
                        Loading…
                      </td>
                    </tr>
                  )}
                  {!loading && appointments.length === 0 && (
                    <tr>
                      <td
                        colSpan="4"
                        className="py-8 text-center text-sm text-on-surface-variant"
                      >
                        No appointments yet.
                      </td>
                    </tr>
                  )}
                  {!loading &&
                    appointments.map((app) => (
                      <tr
                        key={app._id}
                        className="hover:bg-surface-container-high/50 transition-colors"
                      >
                        <td className="py-3.5 px-4 text-sm font-medium text-on-surface">
                          {app.studentId?.name || "—"}
                        </td>
                        <td className="py-3.5 px-4 text-sm text-on-surface-variant">
                          {app.facultyId?.name || "—"}
                        </td>
                        <td className="py-3.5 px-4 text-sm text-on-surface-variant">
                          {app.slotId
                            ? formatFriendlyDate(app.slotId.startTime)
                            : "—"}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <StatusChip status={app.status} />
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setUserToDelete(null);
        }}
        onConfirm={handleDeleteUser}
        title="Delete user"
        message="Are you sure you want to permanently delete this user and their appointments? This cannot be undone."
        confirmText="Delete user"
        cancelText="Cancel"
        type="danger"
      />
    </div>
  );
};

export default AdminDashboard;
