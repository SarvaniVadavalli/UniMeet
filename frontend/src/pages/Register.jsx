import React, { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import BrandLogo from "../components/BrandLogo";

const Register = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [localError, setLocalError] = useState("");

  const { register, loading, error: authError } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError("");
    if (!name || !email || !password) {
      return setLocalError("Please fill in all fields.");
    }
    if (password.length < 6) {
      return setLocalError("Password must be at least 6 characters.");
    }
    try {
      await register({ name, email, password });
      navigate("/student-dashboard");
    } catch {
      // Error is handled in context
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
              Create your student account
            </h1>
            <p className="text-sm text-on-surface-variant mt-1">
              Get started with Unimeet in under a minute. Faculty accounts are
              created by an administrator.
            </p>
          </header>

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
                htmlFor="register-name"
                className="block text-sm font-medium text-on-surface mb-1.5"
              >
                Full name
              </label>
              <input
                id="register-name"
                className="w-full bg-surface-container-lowest border border-outline-variant rounded-md h-11 px-3 text-base text-on-surface placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/30 outline-none"
                placeholder="Alex Rivera"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div>
              <label
                htmlFor="register-email"
                className="block text-sm font-medium text-on-surface mb-1.5"
              >
                Email
              </label>
              <input
                id="register-email"
                className="w-full bg-surface-container-lowest border border-outline-variant rounded-md h-11 px-3 text-base text-on-surface placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/30 outline-none"
                placeholder="you@university.edu"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <label
                htmlFor="register-password"
                className="block text-sm font-medium text-on-surface mb-1.5"
              >
                Password
              </label>
              <input
                id="register-password"
                className="w-full bg-surface-container-lowest border border-outline-variant rounded-md h-11 px-3 text-base text-on-surface placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/30 outline-none"
                placeholder="At least 6 characters"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary text-on-primary rounded-md px-5 h-11 font-medium hover:opacity-90 active:opacity-80 disabled:opacity-50 transition-opacity"
            >
              {loading ? "Creating account…" : "Create account"}
            </button>
          </form>

          <p className="mt-6 text-sm text-on-surface-variant text-center">
            Already have an account?{" "}
            <Link to="/login" className="text-primary font-medium hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
};

export default Register;
