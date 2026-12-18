import {
  format,
  isToday,
  isTomorrow,
  differenceInCalendarDays,
  isWithinInterval,
  startOfDay,
  addDays,
} from "date-fns";

export const formatFriendlyDate = (dateInput) => {
  if (!dateInput) return "Date not available";
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return "Date not available";

  const timePart = format(date, "h:mm a");
  if (isToday(date)) return `Today, ${timePart}`;
  if (isTomorrow(date)) return `Tomorrow, ${timePart}`;
  return `${format(date, "EEE d MMM")}, ${timePart}`;
};

export const formatShortFriendlyDate = (dateInput) => {
  if (!dateInput) return "—";
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return "—";

  const timePart = format(date, "h:mm a");
  if (isToday(date)) return `Today, ${timePart}`;
  if (isTomorrow(date)) return `Tomorrow, ${timePart}`;
  return `${format(date, "EEE, h:mm a")}`;
};

export const formatRelativeFuture = (dateInput) => {
  if (!dateInput) return "";
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return "";
  const diff = differenceInCalendarDays(startOfDay(date), startOfDay(new Date()));
  if (diff === 0) return "today";
  if (diff === 1) return "tomorrow";
  if (diff > 1) return `in ${diff} days`;
  return "";
};

export const isWithinThisWeek = (dateInput) => {
  if (!dateInput) return false;
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return false;
  const now = new Date();
  return isWithinInterval(date, {
    start: now,
    end: addDays(now, 7),
  });
};
