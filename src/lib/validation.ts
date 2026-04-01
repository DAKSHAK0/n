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

export function getQueryValue(value: string | string[] | undefined) {
  if (Array.isArray(value)) {
    return value[0] ?? "";
  }

  return value ?? "";
}
