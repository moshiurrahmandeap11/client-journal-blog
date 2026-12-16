import { prepareUploadFormData } from "./imageToWebp";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:6052/api/v1";

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  meta?: PaginationMeta;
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

async function fetchWithAuthRetry(
  endpoint: string,
  init: RequestInit,
  retryOnUnauthorized: boolean
): Promise<Response> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...init,
    credentials: "include",
  });

  if (
    response.status === 401 &&
    retryOnUnauthorized &&
    !endpoint.startsWith("/auth/login") &&
    !endpoint.startsWith("/auth/register") &&
    !endpoint.startsWith("/auth/refresh-token")
  ) {
    const refreshed = await attemptTokenRefresh();
    if (refreshed) {
      return fetchWithAuthRetry(endpoint, init, false);
    }
  }

  return response;
}

function extractErrorMessage<T>(payload?: ApiResponse<T>): string {
  const details = (payload?.errorSources ?? [])
    .map((item) => item?.message?.trim())
    .filter((msg): msg is string => Boolean(msg));
  const uniqueDetails = Array.from(new Set(details));

  if (
    uniqueDetails.length > 0 &&
    (uniqueDetails.length > 1 || uniqueDetails[0] !== payload?.message)
  ) {
    return uniqueDetails.join(" · ");
  }

  return payload?.message || "Request failed";
}

async function requestWithAuthRetry<T>(
  endpoint: string,
  init: RequestInit,
  retryOnUnauthorized: boolean
): Promise<ApiResponse<T>> {
  const response = await fetchWithAuthRetry(endpoint, init, retryOnUnauthorized);
  const payload = (await response.json()) as ApiResponse<T>;

  if (!response.ok) {
    throw new Error(extractErrorMessage(payload));
  }

  return payload;
}

export async function apiFetchBlob(
  endpoint: string,
  retryOnUnauthorized = true
): Promise<Blob> {
  const response = await fetchWithAuthRetry(
    endpoint,
    { method: "GET" },
    retryOnUnauthorized
  );

  if (!response.ok) {
    let message = "Failed to load file";
    try {
      const errJson = (await response.json()) as ApiResponse<unknown>;
      message = extractErrorMessage(errJson);
    } catch {
      // Ignore non-JSON error body
    }
    throw new Error(message);
  }

  return response.blob();
}

export async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {},
  retryOnUnauthorized = true
): Promise<ApiResponse<T>> {
  return requestWithAuthRetry<T>(
    endpoint,
    {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
    },
    retryOnUnauthorized
  );
}

export async function apiUpload<T>(
  endpoint: string,
  formData: FormData,
  method: "POST" | "PATCH" | "PUT" = "PATCH",
  retryOnUnauthorized = true
): Promise<ApiResponse<T>> {
  const preparedBody = await prepareUploadFormData(formData);
  return requestWithAuthRetry<T>(
    endpoint,
    {
      method,
      body: preparedBody,
    },
    retryOnUnauthorized
  );
}
