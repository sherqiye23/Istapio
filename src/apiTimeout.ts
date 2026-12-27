export const API_TIMEOUT_MS = 10_000;
export const timeoutMessage = `The server did not respond within ${API_TIMEOUT_MS / 1000} seconds.`;

export function mutationError(error: unknown, fallback: string) {
  const result = error as { status?: string; data?: { detail?: string } };
  return result?.status === "TIMEOUT_ERROR"
    ? timeoutMessage
    : result?.data?.detail || fallback;
}
