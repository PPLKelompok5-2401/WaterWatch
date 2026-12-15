/**
 * HTTP Client Frontend -> Backend API Gateway Python (Port 5000 / Cloudflare Tunnel)
 * Semua request dikirim langsung ke Backend Microservices Python (TiDB Cloud / SQLite).
 */
export const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/$/, "");

export function getAuthToken(): string | null {
  return localStorage.getItem("waterwatch_token");
}

export async function apiRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    "ngrok-skip-browser-warning": "true",
    ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  let res: Response;
  try {
    res = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error(
      `Tidak dapat terhubung ke server backend (${API_URL}). Pastikan backend WaterWatch sedang berjalan.`
    );
  }

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    const message = errBody.detail || errBody.error || `Permintaan gagal (HTTP ${res.status})`;
    if (res.status === 401 && endpoint !== "/api/login" && endpoint !== "/api/register") {
      localStorage.removeItem("waterwatch_token");
      localStorage.removeItem("waterwatch_user");
    }
    throw new Error(message);
  }

  if (res.status === 204) {
    return undefined as T;
  }
  return res.json();
}
