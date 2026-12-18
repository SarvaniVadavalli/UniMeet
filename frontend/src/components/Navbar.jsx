import React, { useContext, useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import { toast } from "react-hot-toast";
import { AuthContext } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import {
  getMyNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from "../services/notificationService";
import { globalSearch } from "../services/searchService";
import { roleLabel } from "../utils/labels";
import Avatar from "./Avatar";
import BrandLogo from "./BrandLogo";
import ThemeToggle from "./ThemeToggle";

const THEME_OPTIONS = [
  { id: "light", label: "Light", icon: "light_mode" },
  { id: "dark", label: "Dark", icon: "dark_mode" },
  { id: "system", label: "System", icon: "contrast" },
];

const Navbar = ({ onMenuClick }) => {
  const { user, logout } = useContext(AuthContext);
  const { preference, setThemePreference } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const notifRef = useRef(null);

  const [showAccountMenu, setShowAccountMenu] = useState(false);
  const accountRef = useRef(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const searchRef = useRef(null);

  useEffect(() => {
    let intervalId;
    if (user) {
      fetchNotifications();
      intervalId = setInterval(() => {
        fetchNotifications(true);
      }, 30000);
    }
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [user]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSearchDropdown(false);
      }
      if (accountRef.current && !accountRef.current.contains(event.target)) {
        setShowAccountMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (searchQuery.trim().length === 0) {
        setSearchResults([]);
        setIsSearching(false);
        return;
      }
      setIsSearching(true);
      try {
        const results = await globalSearch(searchQuery);
        setSearchResults(results);
        setShowSearchDropdown(true);
      } catch (error) {
        console.error("Search failed", error);
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const fetchNotifications = async (silent = true) => {
    try {
      const data = await getMyNotifications();
      setNotifications(data);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      if (!silent) toast.error("Couldn't load notifications.");
    }
  };

  const handleReadNotification = async (id) => {
    try {
      await markNotificationRead(id);
      fetchNotifications();
    } catch (error) {
      console.error("Error marking notification read:", error);
      toast.error("Couldn't mark notification as read.");
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsRead();
      fetchNotifications();
      toast.success("All notifications marked as read");
    } catch (error) {
      console.error("Error marking all as read:", error);
      toast.error("Couldn't update notifications.");
    }
  };

  const getDashboardPath = () => {
    if (!user) return "/";
    if (user.role === "ADMIN_ROLE") return "/admin/dashboard";
    if (user.role === "FACULTY_ROLE") return "/faculty-dashboard";
    return "/student-dashboard";
  };

  const isInfoPage = location.pathname === "/protocols";
  const unreadCount = notifications.filter((n) => !n.read).length;

  const navLinkClass = (path) =>
    `inline-flex items-center h-10 px-2 text-sm font-medium transition-colors duration-150 ${
      location.pathname === path
        ? "text-primary border-b-2 border-primary"
        : "text-on-surface-variant hover:text-on-surface"
    }`;

  return (
    <nav className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-4 sm:px-6 h-16 bg-surface-container-low border-b border-outline-variant">
      <div className="flex items-center gap-3 sm:gap-6">
        {user && onMenuClick && (
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Open navigation menu"
            className="md:hidden inline-flex h-11 w-11 items-center justify-center rounded-md text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors"
          >
            <span className="material-symbols-outlined" aria-hidden="true">
              menu
            </span>
          </button>
        )}

        <Link
          to="/"
          className="inline-flex items-center gap-2.5 h-10 text-xl font-semibold tracking-tight text-on-surface hover:text-primary transition-colors"
        >
          <BrandLogo size={28} />
          <span>Unimeet</span>
        </Link>

        {user && !isInfoPage && (
          <div className="hidden md:flex items-center">
            <div className="relative" ref={searchRef}>
              <span
                className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-lg"
                aria-hidden="true"
              >
                search
              </span>
              <input
                className="bg-surface-container-lowest border border-outline-variant rounded-md h-10 pl-10 pr-4 w-64 text-sm text-on-surface placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/30 outline-none transition-colors"
                placeholder="Search faculty…"
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (e.target.value.length > 0) setShowSearchDropdown(true);
                }}
                onFocus={() => {
                  if (searchQuery.length > 0) setShowSearchDropdown(true);
                }}
              />

              {showSearchDropdown && searchQuery.length > 0 && (
                <div className="absolute top-full left-0 mt-2 w-80 bg-surface-container-low border border-outline-variant rounded-lg shadow-pop z-50 overflow-hidden max-h-96 overflow-y-auto">
                  <div className="px-4 py-2.5 border-b border-outline-variant bg-surface-container flex justify-between items-center">
                    <h3 className="text-xs font-medium text-on-surface-variant">
                      Search results
                    </h3>
                    {isSearching && (
                      <span className="text-xs text-primary">Searching…</span>
                    )}
                  </div>

                  {!isSearching && searchResults.length === 0 && (
                    <div className="p-6 text-center text-sm text-on-surface-variant">
                      No matching faculty found
                    </div>
                  )}

                  {!isSearching &&
                    searchResults.map((category, catIdx) => (
                      <div key={catIdx} className="py-1">
                        <div className="px-4 py-1.5 text-xs font-medium text-on-surface-variant bg-surface-container">
                          {category.type === "faculty"
                            ? "Faculty"
                            : category.type}
                        </div>
                        <div className="divide-y divide-outline-variant">
                          {category.results.map((item, idx) => (
                            <button
                              type="button"
                              key={idx}
                              className="w-full text-left px-4 py-2.5 hover:bg-surface-container-high cursor-pointer transition-colors flex justify-between items-center"
                              onClick={() => {
                                setShowSearchDropdown(false);
                                setSearchQuery("");
                                if (category.type === "faculty")
                                  navigate("/browse-faculty");
                              }}
                            >
                              <div>
                                <p className="text-sm font-medium text-on-surface">
                                  {item.name}
                                </p>
                                <p className="text-xs text-on-surface-variant mt-0.5">
                                  {item.department || "Faculty"}
                                </p>
                              </div>
                              <span
                                className="material-symbols-outlined text-outline text-base"
                                aria-hidden="true"
                              >
                                arrow_forward
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {user && !isInfoPage && (
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              aria-label="Notifications"
              onClick={() => {
                setShowNotifications(!showNotifications);
                if (!showNotifications) fetchNotifications(false);
              }}
              className={`inline-flex h-10 w-10 items-center justify-center rounded-md transition-colors relative ${
                showNotifications
                  ? "bg-primary-container text-on-primary-container"
                  : "text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
              }`}
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                notifications
              </span>
              {unreadCount > 0 && (
                <span className="absolute top-2 right-2 w-2 h-2 bg-error rounded-full" />
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 bg-surface-container-low border border-outline-variant rounded-lg shadow-pop z-50 overflow-hidden">
                <div className="px-4 py-3 border-b border-outline-variant bg-surface-container flex justify-between items-center">
                  <h3 className="text-sm font-semibold text-on-surface">
                    Notifications
                  </h3>
                  <span className="text-xs text-on-surface-variant">
                    {unreadCount} unread
                  </span>
                </div>
                <div className="max-h-96 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="p-6 text-center text-sm text-on-surface-variant">
                      No new notifications
                    </div>
                  ) : (
                    <div className="divide-y divide-outline-variant">
                      {notifications.map((notif) => (
                        <div
                          key={notif._id}
                          onClick={() => {
                            if (!notif.read) handleReadNotification(notif._id);
                            setShowNotifications(false);
                            navigate("/notifications");
                          }}
                          className={`p-4 hover:bg-surface-container-high cursor-pointer transition-colors ${
                            !notif.read ? "bg-primary-container/30" : ""
                          }`}
                        >
                          <div className="flex justify-between items-start gap-2 mb-1">
                            <span
                              className={`text-xs font-medium ${
                                notif.type === "SUCCESS"
                                  ? "text-success"
                                  : notif.type === "ERROR" ||
                                      notif.type === "WARNING"
                                    ? "text-error"
                                    : "text-primary"
                              }`}
                            >
                              {notif.type === "SUCCESS"
                                ? "Confirmed"
                                : notif.type === "ERROR"
                                  ? "Alert"
                                  : notif.type === "WARNING"
                                    ? "Notice"
                                    : "Update"}
                            </span>
                            <span className="text-xs text-outline">
                              {formatDistanceToNow(new Date(notif.createdAt), {
                                addSuffix: true,
                              })}
                            </span>
                          </div>
                          <p
                            className={`text-sm ${
                              !notif.read
                                ? "text-on-surface font-medium"
                                : "text-on-surface-variant"
                            }`}
                          >
                            {notif.message}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="px-4 py-2.5 bg-surface-container border-t border-outline-variant flex justify-between items-center">
                  <Link
                    to="/notifications"
                    onClick={() => setShowNotifications(false)}
                    className="inline-flex items-center h-10 text-xs font-medium text-primary hover:underline"
                  >
                    View all
                  </Link>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={handleMarkAllRead}
                      className="inline-flex items-center h-10 text-xs font-medium text-on-surface-variant hover:text-on-surface transition-colors"
                    >
                      Mark all read
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {!user && <ThemeToggle />}

        {user ? (
          <div className="relative" ref={accountRef}>
            <button
              type="button"
              onClick={() => setShowAccountMenu((o) => !o)}
              aria-haspopup="menu"
              aria-expanded={showAccountMenu}
              aria-label="Account menu"
              className="inline-flex items-center gap-2 h-10 pl-1 pr-2 rounded-full hover:bg-surface-container-high transition-colors"
            >
              <Avatar
                name={user.name}
                seed={user._id}
                src={user.avatarUrl}
                role={user.role}
                size="sm"
              />
              <span
                className="material-symbols-outlined text-lg text-on-surface-variant"
                aria-hidden="true"
              >
                expand_more
              </span>
            </button>

            {showAccountMenu && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-64 bg-surface-container-low border border-outline-variant rounded-lg shadow-pop z-50 overflow-hidden"
              >
                <div className="px-4 py-3 border-b border-outline-variant bg-surface-container">
                  <p className="text-sm font-semibold text-on-surface truncate">
                    {user.name}
                  </p>
                  <p className="text-xs text-on-surface-variant">
                    {roleLabel(user.role)}
                  </p>
                </div>

                <div className="p-1.5 space-y-0.5">
                  <Link
                    to={getDashboardPath()}
                    role="menuitem"
                    onClick={() => setShowAccountMenu(false)}
                    className="flex items-center gap-2.5 px-3 h-10 rounded-md text-sm text-on-surface hover:bg-surface-container-high transition-colors"
                  >
                    <span className="material-symbols-outlined text-lg text-on-surface-variant" aria-hidden="true">
                      person
                    </span>
                    <span>Profile</span>
                  </Link>
                  <Link
                    to="/settings"
                    role="menuitem"
                    onClick={() => setShowAccountMenu(false)}
                    className="flex items-center gap-2.5 px-3 h-10 rounded-md text-sm text-on-surface hover:bg-surface-container-high transition-colors"
                  >
                    <span className="material-symbols-outlined text-lg text-on-surface-variant" aria-hidden="true">
                      settings
                    </span>
                    <span>Settings</span>
                  </Link>
                </div>

                <div className="px-3 py-2.5 border-t border-outline-variant space-y-2">
                  <p className="text-xs font-medium text-on-surface-variant">
                    Theme
                  </p>
                  <div className="grid grid-cols-3 gap-1 p-1 rounded-md bg-surface-container border border-outline-variant">
                    {THEME_OPTIONS.map((opt) => {
                      const active = preference === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setThemePreference(opt.id)}
                          className={`inline-flex items-center justify-center gap-1 h-8 rounded-sm text-xs font-medium transition-colors ${
                            active
                              ? "bg-surface-container-low text-primary shadow-card"
                              : "text-on-surface-variant hover:text-on-surface"
                          }`}
                        >
                          <span
                            className="material-symbols-outlined"
                            style={{ fontSize: 15 }}
                            aria-hidden="true"
                          >
                            {opt.icon}
                          </span>
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="p-1.5 border-t border-outline-variant">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setShowAccountMenu(false);
                      logout();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 h-10 rounded-md text-sm text-error hover:bg-error-container/50 transition-colors"
                  >
                    <span className="material-symbols-outlined text-lg" aria-hidden="true">
                      logout
                    </span>
                    <span>Sign out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-2 sm:gap-4">
            <Link to="/" className={navLinkClass("/")}>
              Home
            </Link>
            <Link to="/protocols" className={navLinkClass("/protocols")}>
              How it works
            </Link>
            <Link to="/login" className={navLinkClass("/login")}>
              Sign in
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center justify-center bg-primary text-on-primary rounded-md px-4 h-10 text-sm font-medium hover:opacity-90 active:opacity-80 transition-opacity"
            >
              Get started
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
