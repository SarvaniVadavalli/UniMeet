import React, { useState, useEffect, useContext } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import BrandLogo from "../components/BrandLogo";

const ROLES = [
  { id: "student", label: "Student" },
  { id: "faculty", label: "Faculty" },
  { id: "admin", label: "Admin" },
];

const Login = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { login, loading, error: authError } = useContext(AuthContext);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const query = new URLSearchParams(location.search);
  const initialRole = query.get("role") || "student";
  const [selectedRole, setSelectedRole] = useState(initialRole);
  const [localError, setLocalError] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const role = params.get("role");
    if (role) setSelectedRole(role);
  }, [location.search]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError("");
    if (!email || !password) {
      return setLocalError("Please enter your email and password.");
    }
    try {
      const userData = await login({ email, password });

      const from = location.state?.from?.pathname;
      if (from) {
        return navigate(from, { replace: true });
      }

      if (userData.role === "STUDENT_ROLE") navigate("/student-dashboard");
      else if (userData.role === "FACULTY_ROLE") navigate("/faculty-dashboard");
      else if (userData.role === "ADMIN_ROLE") navigate("/admin/dashboard");
      else navigate("/");
    } catch {
      // Error handled in context
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 pt-24 pb-12 bg-background">
      <main className="w-full max-w-[420px]">
        <div className="bg-surface-container-low border border-outline-variant rounded-lg shadow-card p-6 sm:p-8">
          <header className="mb-6">
            <div className="flex items-center gap-2.5 mb-3">
              <BrandLogo size={32} />
              <span className="text-lg font-semibold text-on-surface">
                Unimeet
              </span>
            </div>
            <h1 className="text-2xl font-semibold text-on-surface">
              Sign in to Unimeet
            </h1>
            <p className="text-sm text-on-surface-variant mt-1">
              Choose your role and enter your account details.
            </p>
          </header>

          {/* Segmented control */}
          <div
            role="tablist"
            aria-label="Account role"
            className="grid grid-cols-3 gap-1 p-1 mb-6 rounded-md bg-surface-container border border-outline-variant"
          >
            {ROLES.map((r) => {
              const active = selectedRole === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setSelectedRole(r.id);
                    navigate(`/login?role=${r.id}`, { replace: true });
                  }}
                  className={`h-10 rounded-sm text-sm font-medium transition-colors ${
                    active
                      ? "bg-surface-container-low text-primary shadow-card"
                      : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  {r.label}
                </button>
              );
            })}
          </div>

          <form className="space-y-5" onSubmit={handleSubmit}>
            {(localError || authError) && (
              <div className="bg-error-container text-on-error-container rounded-md p-3 text-sm flex items-center gap-2">
                <span className="material-symbols-outlined text-lg" aria-hidden="true">
                  error
                </span>
                <span>{localError || authError}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="login-email"
                className="block text-sm font-medium text-on-surface mb-1.5"
              >
                Email
              </label>
              <input
                id="login-email"
                className="w-full bg-surface-container-lowest border border-outline-variant rounded-md h-11 px-3 text-base text-on-surface placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/30 outline-none"
                placeholder="you@university.edu"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label
                  htmlFor="login-password"
                  className="block text-sm font-medium text-on-surface"
                >
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-sm text-primary hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-md h-11 pl-3 pr-11 text-base text-on-surface placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/30 outline-none"
                  placeholder="Enter your password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-0.5 top-0.5 inline-flex h-10 w-10 items-center justify-center rounded-md text-on-surface-variant hover:text-on-surface"
                >
                  <span className="material-symbols-outlined text-lg" aria-hidden="true">
                    {showPassword ? "visibility_off" : "visibility"}
                  </span>
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary text-on-primary rounded-md px-5 h-11 font-medium hover:opacity-90 active:opacity-80 disabled:opacity-50 transition-opacity"
            >
              {loading ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <p className="mt-6 text-sm text-on-surface-variant text-center">
            New to Unimeet?{" "}
            <Link to="/register" className="text-primary font-medium hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
};

export default Login;
