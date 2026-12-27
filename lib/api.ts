// Browser helper for this app's own JSON routes.

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code?: string
  ) {
    super(message);
  }
}

export async function api<T = unknown>(path: string, method = "GET", body?: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(
      navigator.onLine
        ? "Unable to reach the server. Please try again."
        : "No internet connection. Please check your network and try again.",
      0
    );
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const fallback =
      response.status === 429
        ? "Too many requests. Please wait a minute and try again."
        : "Something went wrong. Please try again.";
    throw new ApiError(data?.error ?? fallback, response.status, data?.code);
  }
  return data as T;
}

export function errorMessage(error: unknown) {
  return error instanceof ApiError ? error.message : "Something went wrong. Please try again.";
}

// Earlier versions kept skin data in the browser. It now lives in the account.
export function clearLegacyStorage() {
  sessionStorage.removeItem("derma_user_name");
  localStorage.removeItem("derma_user_profile");
  localStorage.removeItem("derma_scans_history");
}
