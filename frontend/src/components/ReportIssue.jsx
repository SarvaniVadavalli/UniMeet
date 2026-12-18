import React, { useState } from "react";
import { reportIssue } from "../services/issueService";
import toast from "react-hot-toast";

const ReportIssue = ({ onClose }) => {
  const [formData, setFormData] = useState({
    subject: "",
    description: "",
    category: "OTHER",
    priority: "MEDIUM",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await reportIssue(formData);
      toast.success("Problem reported. An admin will review it.");
      setFormData({
        subject: "",
        description: "",
        category: "OTHER",
        priority: "MEDIUM",
      });
      if (onClose) onClose();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Couldn't submit your report. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-surface-container-low border border-outline-variant rounded-lg shadow-card p-6 md:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-on-surface">
          Report a problem
        </h1>
        <p className="text-sm text-on-surface-variant mt-1">
          Let the admin team know if something isn't working or if you need help
          with an appointment.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label
            htmlFor="issue-subject"
            className="block text-sm font-medium text-on-surface mb-1.5"
          >
            Subject
          </label>
          <input
            id="issue-subject"
            type="text"
            required
            placeholder="Brief summary of the problem"
            value={formData.subject}
            onChange={(e) =>
              setFormData({ ...formData, subject: e.target.value })
            }
            className="w-full bg-surface-container-lowest border border-outline-variant rounded-md h-11 px-3 text-base text-on-surface placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/30 outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="issue-category"
              className="block text-sm font-medium text-on-surface mb-1.5"
            >
              Category
            </label>
            <select
              id="issue-category"
              value={formData.category}
              onChange={(e) =>
                setFormData({ ...formData, category: e.target.value })
              }
              className="w-full bg-surface-container-lowest border border-outline-variant rounded-md h-11 px-3 text-base text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/30 outline-none cursor-pointer"
            >
              <option value="TECHNICAL">Technical bug</option>
              <option value="APPOINTMENT">Appointment issue</option>
              <option value="BEHAVIORAL">Conduct</option>
              <option value="OTHER">Other</option>
            </select>
          </div>
          <div>
            <label
              htmlFor="issue-priority"
              className="block text-sm font-medium text-on-surface mb-1.5"
            >
              Urgency
            </label>
            <select
              id="issue-priority"
              value={formData.priority}
              onChange={(e) =>
                setFormData({ ...formData, priority: e.target.value })
              }
              className="w-full bg-surface-container-lowest border border-outline-variant rounded-md h-11 px-3 text-base text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/30 outline-none cursor-pointer"
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="CRITICAL">Urgent</option>
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="issue-description"
            className="block text-sm font-medium text-on-surface mb-1.5"
          >
            Details
          </label>
          <textarea
            id="issue-description"
            required
            rows="4"
            placeholder="Describe what happened and what you were trying to do…"
            value={formData.description}
            onChange={(e) =>
              setFormData({ ...formData, description: e.target.value })
            }
            className="w-full bg-surface-container-lowest border border-outline-variant rounded-md p-3 text-base text-on-surface placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/30 outline-none resize-y"
          />
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-2">
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="border border-outline-variant text-on-surface hover:bg-surface-container-high rounded-md px-5 h-11 font-medium transition-colors"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={isSubmitting}
            className="bg-primary text-on-primary rounded-md px-5 h-11 font-medium hover:opacity-90 active:opacity-80 disabled:opacity-50 transition-opacity"
          >
            {isSubmitting ? "Sending…" : "Submit report"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ReportIssue;
