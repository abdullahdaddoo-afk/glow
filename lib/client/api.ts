export class ClientApiError extends Error {
  status: number;
  code: string;
  details?: Array<{ path: string; message: string }>;

  constructor(
    status: number,
    code: string,
    message: string,
    details?: Array<{ path: string; message: string }>,
  ) {
    super(message);
    this.name = "ClientApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export async function apiFetch<T>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  const response = await fetch(path, {
    ...options,
    headers: {
      ...(options?.body ? { "Content-Type": "application/json" } : {}),
      ...(options?.headers ?? {}),
    },
  });

  let payload: {
    data?: T;
    error?: {
      code?: string;
      message?: string;
      details?: Array<{ path: string; message: string }>;
    };
  } = {};

  try {
    payload = await response.json();
  } catch {
    // Non-JSON error responses (e.g. proxy failures) fall through below.
  }

  if (!response.ok) {
    throw new ClientApiError(
      response.status,
      payload.error?.code ?? "REQUEST_FAILED",
      payload.error?.message ?? "Something went wrong. Please try again.",
      payload.error?.details,
    );
  }

  return payload.data as T;
}
