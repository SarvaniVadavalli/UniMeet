import React from "react";

const HUES = [215, 250, 280, 330, 350, 25, 165, 190];

const hash = (s = "") => {
  let h = 0;
  for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
};

export const getInitials = (name = "") => {
  const parts = name
    .replace(/^(dr|prof|mr|mrs|ms)\.?\s+/i, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!parts.length) return "?";
  const first = parts[0][0] || "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
};

const SIZES = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-14 w-14 text-lg",
  xl: "h-24 w-24 text-3xl",
};

/**
 * <Avatar name="Asha Rao" seed={user._id} role={user.role} size="md" />
 * `src` is optional so a future profile-photo upload drops straight in.
 */
const Avatar = ({ name, seed, src, role, size = "md", className = "" }) => {
  const hue = HUES[hash(seed || name) % HUES.length];
  const isFaculty = role === "FACULTY_ROLE";

  return (
    <span
      role="img"
      aria-label={name || "User"}
      style={{ "--h": hue }}
      className={`avatar relative inline-flex shrink-0 select-none items-center justify-center rounded-full font-semibold ${SIZES[size]} ${className}`}
    >
      {src ? (
        <img
          src={src}
          alt=""
          className="h-full w-full rounded-full object-cover"
        />
      ) : (
        getInitials(name)
      )}
      {isFaculty && (
        <span
          aria-hidden="true"
          className="absolute -bottom-0.5 -right-0.5 grid h-5 w-5 place-items-center rounded-full bg-primary text-on-primary ring-2 ring-surface-container-low"
        >
          <span className="material-symbols-outlined" style={{ fontSize: 14 }}>
            school
          </span>
        </span>
      )}
    </span>
  );
};

export default Avatar;
