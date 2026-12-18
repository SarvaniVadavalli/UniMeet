import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import authService from "../services/authService";
import toast from "react-hot-toast";

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return toast.error("Please enter your email address.");

    setLoading(true);
    try {
      const data = await authService.forgotPassword(email);
      if (data.token) {
        toast.success("Reset link ready. Redirecting…");
        setTimeout(() => {
          navigate(`/reset-password/${data.token}`);
        }, 1000);
      } else {
        setSubmitted(true);
      }
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          "Couldn't process that request. Please try again.",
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
              Reset your password
            </h1>
            <p className="text-sm text-on-surface-variant mt-1">
              Enter your email address and we'll help you reset your password.
            </p>
          </header>

          {!submitted ? (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="forgot-email"
                  className="block text-sm font-medium text-on-surface mb-1.5"
                >
                  Email
                </label>
                <input
                  id="forgot-email"
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-md h-11 px-3 text-base text-on-surface placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/30 outline-none"
                  placeholder="you@university.edu"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-primary text-on-primary rounded-md px-5 h-11 font-medium hover:opacity-90 active:opacity-80 disabled:opacity-50 transition-opacity"
              >
                {loading ? "Sending…" : "Continue"}
              </button>
            </form>
          ) : (
            <div className="py-4 space-y-3">
              <div className="flex items-center gap-2 text-primary font-medium">
                <span className="material-symbols-outlined" aria-hidden="true">
                  mail
                </span>
                <span>Check your email</span>
              </div>
              <p className="text-sm text-on-surface-variant">
                If an account exists for{" "}
                <span className="font-medium text-on-surface">{email}</span>,
                you'll receive instructions to reset your password.
              </p>
            </div>
          )}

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

export default ForgotPassword;
