import React, { useContext } from "react";
import { Link, useLocation } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { roleLabel } from "../utils/labels";
import Avatar from "./Avatar";
import BrandLogo from "./BrandLogo";
import ThemeToggle from "./ThemeToggle";

const Sidebar = ({ isOpen = false, onClose = () => {} }) => {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();

  const handleLogout = () => {
    onClose();
    logout();
  };

  const getDashboardLink = () => {
    if (!user) return "/";
    if (user.role === "STUDENT_ROLE") return "/student-dashboard";
    if (user.role === "FACULTY_ROLE") return "/faculty-dashboard";
    if (user.role === "ADMIN_ROLE") return "/admin/dashboard";
    return "/";
  };

  const isInfoPage = location.pathname === "/protocols";

  const linkClass = (path) =>
    location.pathname === path
      ? "flex items-center gap-3 px-3 h-11 rounded-md bg-primary-container text-on-primary-container font-medium text-sm transition-colors duration-150"
      : "flex items-center gap-3 px-3 h-11 rounded-md text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface font-medium text-sm transition-colors duration-150";

  const navContent = (
    <>
      <div className="flex-1 px-3 space-y-1 overflow-y-auto">
        {isInfoPage ? (
          <>
            <Link to="/" onClick={onClose} className={linkClass("/")}>
              <span className="material-symbols-outlined text-xl" aria-hidden="true">
                home
              </span>
              <span>Back to home</span>
            </Link>
            {user && (
              <Link
                to={getDashboardLink()}
                onClick={onClose}
                className={linkClass(getDashboardLink())}
              >
                <span className="material-symbols-outlined text-xl" aria-hidden="true">
                  dashboard
                </span>
                <span>Dashboard</span>
              </Link>
            )}
            <Link
              to="/protocols"
              onClick={onClose}
              className={linkClass("/protocols")}
            >
              <span className="material-symbols-outlined text-xl" aria-hidden="true">
                help_outline
              </span>
              <span>How it works</span>
            </Link>
          </>
        ) : (
          <>
            <Link
              to={getDashboardLink()}
              onClick={onClose}
              className={linkClass(getDashboardLink())}
            >
              <span className="material-symbols-outlined text-xl" aria-hidden="true">
                dashboard
              </span>
              <span>Dashboard</span>
            </Link>

            {user?.role === "STUDENT_ROLE" && (
              <>
                <Link
                  to="/browse-faculty"
                  onClick={onClose}
                  className={linkClass("/browse-faculty")}
                >
                  <span className="material-symbols-outlined text-xl" aria-hidden="true">
                    search
                  </span>
                  <span>Browse faculty</span>
                </Link>
                <Link
                  to="/appointments"
                  onClick={onClose}
                  className={linkClass("/appointments")}
                >
                  <span className="material-symbols-outlined text-xl" aria-hidden="true">
                    event
                  </span>
                  <span>My appointments</span>
                </Link>
              </>
            )}

            {user?.role === "FACULTY_ROLE" && (
              <>
                <Link
                  to="/manage-slots"
                  onClick={onClose}
                  className={linkClass("/manage-slots")}
                >
                  <span className="material-symbols-outlined text-xl" aria-hidden="true">
                    event_available
                  </span>
                  <span>Manage slots</span>
                </Link>
                <Link
                  to="/appointment-requests"
                  onClick={onClose}
                  className={linkClass("/appointment-requests")}
                >
                  <span className="material-symbols-outlined text-xl" aria-hidden="true">
                    assignment
                  </span>
                  <span>Appointment requests</span>
                </Link>
              </>
            )}

            {user?.role === "ADMIN_ROLE" && (
              <>
                <Link
                  to="/admin/users"
                  onClick={onClose}
                  className={linkClass("/admin/users")}
                >
                  <span className="material-symbols-outlined text-xl" aria-hidden="true">
                    group
                  </span>
                  <span>Users</span>
                </Link>
                <Link
                  to="/admin/appointments"
                  onClick={onClose}
                  className={linkClass("/admin/appointments")}
                >
                  <span className="material-symbols-outlined text-xl" aria-hidden="true">
                    event_note
                  </span>
                  <span>Appointments</span>
                </Link>
                <Link
                  to="/admin/issues"
                  onClick={onClose}
                  className={linkClass("/admin/issues")}
                >
                  <span className="material-symbols-outlined text-xl" aria-hidden="true">
                    report_problem
                  </span>
                  <span>Reported problems</span>
                </Link>
              </>
            )}
          </>
        )}
      </div>

      <div className="px-3 pt-4 border-t border-outline-variant space-y-1">
        <div className="px-3 py-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            {user && (
              <Avatar
                name={user.name}
                seed={user._id}
                src={user.avatarUrl}
                role={user.role}
                size="md"
              />
            )}
            <div className="min-w-0">
              <p className="text-sm font-semibold text-on-surface truncate">
                {user ? user.name : ""}
              </p>
              <p className="text-xs font-medium text-on-surface-variant">
                {user ? roleLabel(user.role) : "Guest"}
              </p>
            </div>
          </div>
          <ThemeToggle />
        </div>

        {user?.role !== "ADMIN_ROLE" && (
          <Link
            to="/report-issue"
            onClick={onClose}
            className={linkClass("/report-issue")}
          >
            <span className="material-symbols-outlined text-xl" aria-hidden="true">
              bug_report
            </span>
            <span>Report a problem</span>
          </Link>
        )}

        <Link
          to="/settings"
          onClick={onClose}
          className={linkClass("/settings")}
        >
          <span className="material-symbols-outlined text-xl" aria-hidden="true">
            settings
          </span>
          <span>Settings</span>
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 h-11 rounded-md text-error hover:bg-error-container/50 font-medium text-sm transition-colors duration-150"
        >
          <span className="material-symbols-outlined text-xl" aria-hidden="true">
            logout
          </span>
          <span>Sign out</span>
        </button>
      </div>
    </>
  );

  return (
    <>
      <aside className="hidden md:flex fixed left-0 top-0 h-screen w-64 flex-col pt-20 pb-4 z-40 bg-surface-container-low border-r border-outline-variant">
        {navContent}
      </aside>

      {isOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative w-64 max-w-[80vw] h-full bg-surface-container-low border-r border-outline-variant flex flex-col pt-4 pb-4 z-10 shadow-pop">
            <div className="px-4 pb-3 mb-2 border-b border-outline-variant flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-lg font-semibold text-on-surface">
                <BrandLogo size={24} />
                <span>Unimeet</span>
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close navigation menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-md text-on-surface-variant hover:bg-surface-container-high"
              >
                <span className="material-symbols-outlined" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
};

export default Sidebar;
