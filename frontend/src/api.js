const BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1";

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

// Small fetch wrapper: adds JSON headers + Bearer token, throws ApiError on non-2xx
export async function api(path, { method = "GET", body, token } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError("Network error. Is the server running?", 0);
  }

  let json = null;
  try {
    json = await res.json();
  } catch {
    /* empty body */
  }

  if (!res.ok) {
    const msg = Array.isArray(json?.errors)
      ? json.errors.join(", ")
      : json?.message || "Something went wrong";
    throw new ApiError(msg, res.status);
  }
  return json;
}

// Backend may reply { success, data } or the raw value
export const unwrap = (json) => (json && json.data !== undefined ? json.data : json);
