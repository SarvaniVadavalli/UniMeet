import React, { useContext } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import AppLayout from "./AppLayout";

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useContext(AuthContext);
  const location = useLocation();

  const softProtectedPaths = ["/protocols"];
  const isSoftPath = softProtectedPaths.includes(location.pathname);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-on-surface">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-2 border-outline-variant border-t-primary rounded-full animate-spin" />
          <span className="text-sm text-on-surface-variant">Loading…</span>
        </div>
      </div>
    );
  }

  if (!user && !isSoftPath) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (user && allowedRoles && !allowedRoles.includes(user.role)) {
    const dashboard =
      user.role === "ADMIN_ROLE"
        ? "/admin/dashboard"
        : user.role === "FACULTY_ROLE"
          ? "/faculty-dashboard"
          : "/student-dashboard";
    return <Navigate to={dashboard} replace />;
  }

  return <AppLayout>{children}</AppLayout>;
};

export default ProtectedRoute;
