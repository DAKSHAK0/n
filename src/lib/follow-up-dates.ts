const DAY_IN_MS = 86_400_000;
const FOLLOW_UP_FORMATTER = new Intl.DateTimeFormat("en", {
  timeZone: "UTC",
  month: "short",
  day: "numeric",
  year: "numeric",
});

// Follow-ups are entered without a time. Use UTC calendar days, as the
// relationship scores already do, so badges and labels agree across time zones.
export function getFollowUpDayDifference(
  value: string | null | undefined,
  now = new Date(),
) {
  if (!value) return null;

  const due = Date.parse(value);
  if (!Number.isFinite(due)) return null;

  return Math.floor(due / DAY_IN_MS) - Math.floor(now.getTime() / DAY_IN_MS);
}

export function formatFollowUpRelativeDate(value: string | null | undefined) {
  const days = getFollowUpDayDifference(value);

  if (days === null) return "Not set";
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days === -1) return "Yesterday";
  return days > 0 ? `In ${days} days` : `${Math.abs(days)} days ago`;
}

export function formatFollowUpDate(value: string | null | undefined) {
  if (!value) return "Not set";

  const due = Date.parse(value);
  return Number.isFinite(due) ? FOLLOW_UP_FORMATTER.format(due) : "Not set";
}
