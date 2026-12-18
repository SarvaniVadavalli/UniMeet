import React, { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import authService from "../services/authService";
import toast from "react-hot-toast";

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      return toast.error("Passwords do not match.");
    }
    if (password.length < 6) {
      return toast.error("Password must be at least 6 characters.");
    }

    setLoading(true);
    try {
      await authService.resetPassword(token, password);
      toast.success("Password updated");
      navigate("/login");
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          "Couldn't reset password. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 pt-24 pb-12 bg-background">
      <main className="w-full max-w-[420px]">
        <div className="bg-surface-container-low border border-outline-variant rounded-lg shadow-card p-6 sm:p-8">
          <header className="mb-6">
            <h1 className="text-2xl font-semibold text-on-surface">
              Set a new password
            </h1>
            <p className="text-sm text-on-surface-variant mt-1">
              Choose a password with at least 6 characters.
            </p>
          </header>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="reset-password"
                className="block text-sm font-medium text-on-surface mb-1.5"
              >
                New password
              </label>
              <input
                id="reset-password"
                className="w-full bg-surface-container-lowest border border-outline-variant rounded-md h-11 px-3 text-base text-on-surface placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/30 outline-none"
                type="password"
                placeholder="Enter new password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div>
              <label
                htmlFor="reset-confirm"
                className="block text-sm font-medium text-on-surface mb-1.5"
              >
                Confirm password
              </label>
              <input
                id="reset-confirm"
                className="w-full bg-surface-container-lowest border border-outline-variant rounded-md h-11 px-3 text-base text-on-surface placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/30 outline-none"
                type="password"
                placeholder="Re-enter new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary text-on-primary rounded-md px-5 h-11 font-medium hover:opacity-90 active:opacity-80 disabled:opacity-50 transition-opacity"
            >
              {loading ? "Resetting…" : "Update password"}
            </button>
          </form>

          <p className="mt-6 text-sm text-center">
            <Link to="/login" className="text-primary font-medium hover:underline">
              Back to sign in
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
};

export default ResetPassword;
