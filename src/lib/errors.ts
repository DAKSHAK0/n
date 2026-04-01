import { ValidationError } from "@/lib/validation";

type ErrorLike = {
  code?: string;
  message?: string;
};

export class NotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "NotFoundError";
  }
}

export class ConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConfigurationError";
  }
}

export function isSupabaseSetupError(error: unknown) {
  if (error instanceof ConfigurationError) {
    return true;
  }

  if (typeof error === "object" && error !== null) {
    const code = (error as ErrorLike).code;

    return code === "PGRST205" || code === "42P01";
  }

  return false;
}

export function getErrorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message;
  }

  if (typeof error === "string") {
    return error;
  }

  return "Something went wrong.";
}

export function getErrorStatus(error: unknown) {
  if (error instanceof ValidationError) {
    return 400;
  }

  if (error instanceof NotFoundError) {
    return 404;
  }

  if (error instanceof ConfigurationError) {
    return 503;
  }

  if (typeof error === "object" && error !== null) {
    const code = (error as ErrorLike).code;

    if (code === "PGRST116") {
      return 404;
    }

    if (code === "23503") {
      return 400;
    }
  }

  return 500;
}
