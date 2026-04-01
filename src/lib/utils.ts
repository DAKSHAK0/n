export function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part.trim())
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function formatDate(value: string | null | undefined, includeTime = false) {
  if (!value) {
    return "Not set";
  }

  const parsed = new Date(value);

  if (Number.isNaN(parsed.valueOf())) {
    return "Not set";
  }

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
    ...(includeTime
      ? {
          hour: "numeric",
          minute: "2-digit",
        }
      : {}),
  }).format(parsed);
}

export function compactLabel(...values: Array<string | null | undefined>) {
  return values.filter(Boolean).join(" / ");
}

export function truncateText(value: string, maxLength = 140) {
  const normalized = value.trim();

  if (normalized.length <= maxLength) {
    return normalized;
  }

  return `${normalized.slice(0, maxLength - 1).trimEnd()}...`;
}

export function formatRelativeDate(value: string | null | undefined) {
  if (!value) {
    return "Not set";
  }

  const parsed = new Date(value);

  if (Number.isNaN(parsed.valueOf())) {
    return "Not set";
  }

  const diffInMs = parsed.getTime() - Date.now();
  const diffInDays = Math.round(diffInMs / (1000 * 60 * 60 * 24));

  if (diffInDays === 0) {
    return "Today";
  }

  if (diffInDays === 1) {
    return "Tomorrow";
  }

  if (diffInDays === -1) {
    return "Yesterday";
  }

  if (diffInDays > 1) {
    return `In ${diffInDays} days`;
  }

  return `${Math.abs(diffInDays)} days ago`;
}

export function daysBetween(from: string, to = new Date().toISOString()) {
  const fromDate = new Date(from);
  const toDate = new Date(to);

  if (Number.isNaN(fromDate.valueOf()) || Number.isNaN(toDate.valueOf())) {
    return 0;
  }

  return Math.floor(
    Math.abs(toDate.getTime() - fromDate.getTime()) / (1000 * 60 * 60 * 24),
  );
}
