import React, { useContext, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import Footer from "./Footer";

const AppLayout = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { user } = useContext(AuthContext);
  const location = useLocation();

  const dashboardPath =
    user?.role === "ADMIN_ROLE"
      ? "/admin/dashboard"
      : user?.role === "FACULTY_ROLE"
        ? "/faculty-dashboard"
        : "/student-dashboard";

  const middleNav =
    user?.role === "ADMIN_ROLE"
      ? { to: "/admin/users", icon: "group", label: "Users" }
      : user?.role === "FACULTY_ROLE"
        ? { to: "/manage-slots", icon: "event_available", label: "Slots" }
        : { to: "/browse-faculty", icon: "search", label: "Faculty" };

  const mobileTabClass = (path) =>
    `flex flex-col items-center justify-center gap-0.5 min-w-[64px] h-11 px-3 rounded-md text-xs font-medium transition-colors ${
      location.pathname === path
        ? "bg-primary-container text-on-primary-container"
        : "text-on-surface-variant hover:text-on-surface"
    }`;

  return (
    <div className="bg-background text-on-background font-body min-h-screen flex flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[200] focus:bg-primary focus:text-on-primary focus:px-4 focus:py-2 focus:rounded-md focus:text-sm focus:font-medium"
      >
        Skip to main content
      </a>

      <Navbar onMenuClick={() => setIsSidebarOpen((o) => !o)} />

      <div className="flex flex-1">
        <Sidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        <main
          id="main-content"
          className="flex-1 md:pl-64 pt-16 pb-20 md:pb-0 min-h-screen flex flex-col"
        >
          <div className="p-4 sm:p-6 md:p-8 max-w-7xl mx-auto w-full flex-1 space-y-6">
            {children}
          </div>

          <Footer />
        </main>
      </div>

      {user && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden fixed bottom-0 left-0 w-full bg-surface-container-low border-t border-outline-variant flex justify-around items-center h-16 px-2 z-40"
        >
          <Link to={dashboardPath} className={mobileTabClass(dashboardPath)}>
            <span className="material-symbols-outlined text-xl" aria-hidden="true">
              dashboard
            </span>
            <span>Dashboard</span>
          </Link>
          <Link to={middleNav.to} className={mobileTabClass(middleNav.to)}>
            <span className="material-symbols-outlined text-xl" aria-hidden="true">
              {middleNav.icon}
            </span>
            <span>{middleNav.label}</span>
          </Link>
          <Link to="/notifications" className={mobileTabClass("/notifications")}>
            <span className="material-symbols-outlined text-xl" aria-hidden="true">
              notifications
            </span>
            <span>Alerts</span>
          </Link>
        </nav>
      )}
    </div>
  );
};

export default AppLayout;
