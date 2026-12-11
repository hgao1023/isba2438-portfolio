export function getApiError(data: unknown): string | null {
  if (data !== null && typeof data === "object" && "error" in data) {
    const error = (data as { error: unknown }).error;
    if (typeof error === "string") {
      return error;
    }
  }
  return null;
}
