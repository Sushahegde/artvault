import { clearToken, getToken } from "./auth";
import type {
  AdminStats,
  Artwork,
  ArtworkDetails,
  CommissionAdmin,
  CommissionCreated,
  CommissionRequest,
  CommissionStatus,
  CommissionTracking,
  LoginResponse,
  Page,
} from "./types";

export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080").replace(/\/$/, "");

/** An error from the API, with the per-field validation messages when there are any. */
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public fieldErrors: Record<string, string> = {},
  ) {
    super(message);
  }
}

type RequestOptions = Omit<RequestInit, "body"> & { auth?: boolean; body?: BodyInit | object };

async function request<T>(path: string, { auth, body, ...init }: RequestOptions = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (auth) {
    const token = getToken();
    if (token) headers.set("Authorization", `Bearer ${token}`);
  }
  let payload: BodyInit | undefined;
  if (body instanceof FormData) {
    payload = body; // the browser sets the multipart Content-Type with its boundary
  } else if (body !== undefined) {
    headers.set("Content-Type", "application/json");
    payload = JSON.stringify(body);
  }

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { ...init, headers, body: payload, cache: "no-store" });
  } catch {
    throw new ApiError(0, "Can't reach the ArtVault server. Check that the backend is running on " + API_URL + ".");
  }

  if (res.status === 401 && auth) clearToken();
  if (!res.ok) {
    let problem: { detail?: string; errors?: Record<string, string> } | null = null;
    try {
      problem = await res.json();
    } catch {
      // not JSON
    }
    const fallback = res.status === 401 ? "Your session has expired. Log in again." : `Request failed (${res.status})`;
    throw new ApiError(res.status, problem?.detail ?? fallback, problem?.errors ?? {});
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

function query(params: Record<string, string | number | boolean | undefined | null>) {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== "" && v !== false) q.set(k, String(v));
  }
  const s = q.toString();
  return s ? `?${s}` : "";
}

// ---------- public ----------

export const api = {
  listArtworks: (p: { tag?: string; featured?: boolean; page?: number; size?: number } = {}) =>
    request<Page<Artwork>>(`/api/artworks${query(p)}`),

  getArtwork: (id: number | string) => request<Artwork>(`/api/artworks/${id}`),

  listTags: () => request<string[]>("/api/tags"),

  createCommission: (body: CommissionRequest) =>
    request<CommissionCreated>("/api/commissions", { method: "POST", body }),

  trackCommission: (code: string, email: string) =>
    request<CommissionTracking>(`/api/commissions/track${query({ code, email })}`),

  login: (email: string, password: string) =>
    request<LoginResponse>("/api/auth/login", { method: "POST", body: { email, password } }),

  // ---------- admin ----------

  stats: () => request<AdminStats>("/api/admin/stats", { auth: true }),

  createArtwork: (form: FormData) =>
    request<Artwork>("/api/admin/artworks", { method: "POST", body: form, auth: true }),

  updateArtwork: (id: number, details: ArtworkDetails) =>
    request<Artwork>(`/api/admin/artworks/${id}`, { method: "PUT", body: details, auth: true }),

  replaceImage: (id: number, image: File) => {
    const form = new FormData();
    form.append("image", image);
    return request<Artwork>(`/api/admin/artworks/${id}/image`, { method: "POST", body: form, auth: true });
  },

  deleteArtwork: (id: number) => request<void>(`/api/admin/artworks/${id}`, { method: "DELETE", auth: true }),

  listCommissions: (p: { status?: CommissionStatus | ""; page?: number } = {}) =>
    request<Page<CommissionAdmin>>(`/api/admin/commissions${query(p)}`, { auth: true }),

  updateCommissionStatus: (
    id: number,
    body: { status: CommissionStatus; quotedPrice?: number | null; artistNote?: string | null },
  ) => request<CommissionAdmin>(`/api/admin/commissions/${id}/status`, { method: "PATCH", body, auth: true }),
};
