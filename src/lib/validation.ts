export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

export function normalizeOptionalText(value: unknown) {
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function requireText(value: unknown, fieldName: string) {
  const normalized = normalizeOptionalText(value);

  if (!normalized) {
    throw new ValidationError(`${fieldName} is required.`);
  }

  return normalized;
}

export function normalizeDate(value: unknown) {
  const normalized = normalizeOptionalText(value);

  if (!normalized) {
    return null;
  }

  const parsed = new Date(
    normalized.length === 10 ? `${normalized}T00:00:00` : normalized,
  );

  if (Number.isNaN(parsed.valueOf())) {
    throw new ValidationError("Please provide a valid date.");
  }

  return parsed.toISOString();
}

export function normalizeFollowUpDate(value: unknown) {
  if (value != null && typeof value !== "string") {
    throw new ValidationError("Please provide a valid date.");
  }

  const normalized = normalizeOptionalText(value);
  if (!normalized) return null;

  if (/^\d{4}-\d{2}-\d{2}$/.test(normalized)) {
    const iso = normalizeDate(`${normalized}T00:00:00Z`);
    if (!iso || iso.slice(0, 10) !== normalized) {
      throw new ValidationError("Please provide a valid date.");
    }
    return iso;
  }

  // Preserve timestamp inputs already accepted by the API.
  return normalizeDate(normalized);
}

export function getQueryValue(value: string | string[] | undefined) {
  if (Array.isArray(value)) {
    return value[0] ?? "";
  }

  return value ?? "";
}
