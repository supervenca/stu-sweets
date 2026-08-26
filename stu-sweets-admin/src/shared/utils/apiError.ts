import axios from "axios";

interface ApiErrorPayload {
  error?: string;
  details?: Record<string, string[] | undefined>;
}

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as ApiErrorPayload | undefined;

    if (
      error.response?.status === 401 &&
      (data?.error === "Invalid or expired token" ||
        data?.error === "Unauthorized")
    ) {
      return "Your session has expired, please re-login.";
    }

    if (data?.details) {
      const fieldMessages = Object.entries(data.details).flatMap(
        ([field, messages]) =>
          (messages ?? []).filter((m): m is string => Boolean(m)).map((m) => `${field}: ${m}`)
      );
      if (fieldMessages.length) return fieldMessages.join("; ");
    }

    if (data?.error) return data.error;
  }

  if (error instanceof Error) return error.message;

  return fallback;
}
