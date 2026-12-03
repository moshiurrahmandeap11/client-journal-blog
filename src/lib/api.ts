const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:6052/api/v1";

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  errorSources?: Array<{ path: string; message: string }>;
}

let refreshPromise: Promise<boolean> | null = null;

async function attemptTokenRefresh(): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = fetch(`${API_BASE_URL}/auth/refresh-token`, {
      method: "POST",
      credentials: "include",
    })
      .then((res) => res.ok)
      .catch(() => false)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

async function requestWithAuthRetry<T>(
  endpoint: string,
  init: RequestInit,
  retryOnUnauthorized: boolean
): Promise<ApiResponse<T>> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...init,
    credentials: "include",
  });

  if (
