export const roleLabel = (r) =>
  ({ STUDENT_ROLE: "Student", FACULTY_ROLE: "Faculty", ADMIN_ROLE: "Admin" })[
    r
  ] || r;

export const statusLabel = (s) =>
  ({
    PENDING: "Pending",
    APPROVED: "Approved",
    REJECTED: "Rejected",
    COMPLETED: "Completed",
    CANCELLED: "Cancelled",
  })[s] || s;
