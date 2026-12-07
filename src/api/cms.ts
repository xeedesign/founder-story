export interface FounderStory {
  id: string;
  slug: string;
  title: string;
  founderName: string;
  founderRole: string;
  company: string;
  location: string;
  fundingStage: string;
  category: string;
  videoUrl: string;
  thumbnailUrl: string;
  duration: string;
  summary: string;
  keyTakeaways: string[];
  tags: string[];
  featured: boolean;
  status: "published" | "draft";
  views: number;
  createdAt: string;
  updatedAt: string;
}

export interface FounderPayload {
  title: string;
  founderName: string;
  founderRole: string;
  company: string;
  location: string;
  fundingStage: string;
  category: string;
  videoUrl: string;
  thumbnailUrl: string;
  duration: string;
  summary: string;
  keyTakeaways: string[];
  tags: string[];
  featured: boolean;
  status: "published" | "draft";
}

export interface Subscriber {
  id: string;
  email: string;
  createdAt: string;
}

export type LeadStatus = "new" | "contacted" | "qualified" | "closed";

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  service: string;
  track: string;
  sourceSite: string;
  sourceUrl: string;
  status: LeadStatus;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

const TOKEN_KEY = "founder_cms_token";
const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

async function apiFetch<T>(url: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers);
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  if (options.body && !(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(`${API_BASE}${url}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const cmsApi = {
  checkAuth: () => apiFetch<{ authenticated: boolean }>("/api/auth/me"),

  login: async (password: string) => {
    const res = await apiFetch<{ token: string; expiresAt: number }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ password }),
    });
    setStoredToken(res.token);
    return res;
  },

  logout: async () => {
    try {
      await apiFetch("/api/auth/logout", { method: "POST" });
    } finally {
      setStoredToken(null);
    }
  },

  listFounders: (params?: { category?: string; search?: string; includeDrafts?: boolean }) => {
    const qs = new URLSearchParams();
    if (params?.category && params.category !== "All") qs.set("category", params.category);
    if (params?.search) qs.set("search", params.search);
    if (params?.includeDrafts) qs.set("includeDrafts", "1");
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return apiFetch<{ items: FounderStory[]; total: number }>(`/api/founders${suffix}`);
  },

  createFounder: (payload: FounderPayload) =>
    apiFetch<{ item: FounderStory }>("/api/founders", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  updateFounder: (id: string, payload: Partial<FounderPayload>) =>
    apiFetch<{ item: FounderStory }>(`/api/founders/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  deleteFounder: (id: string) =>
    apiFetch<{ deleted: string }>(`/api/founders/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }),

  recordView: (id: string) =>
    apiFetch<{ views: number }>(`/api/founders/${encodeURIComponent(id)}/view`, {
      method: "POST",
    }),

  subscribeNewsletter: (email: string) =>
    apiFetch<{ ok: boolean; alreadySubscribed?: boolean }>("/api/subscribers", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),

  listSubscribers: () =>
    apiFetch<{ items: Subscriber[]; total: number }>("/api/subscribers"),

  listLeads: (status?: string) => {
    const qs = status && status !== "all" ? `?status=${encodeURIComponent(status)}` : "";
    return apiFetch<{ items: Lead[]; total: number }>(`/api/leads${qs}`);
  },

  updateLead: (id: string, payload: { status?: LeadStatus; notes?: string }) =>
    apiFetch<{ lead: Lead }>(`/api/leads/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  deleteLead: (id: string) =>
    apiFetch<{ deleted: string }>(`/api/leads/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }),
};

/** Extract YouTube video ID if the URL is a YouTube link. */
export function getYouTubeId(url: string): string | null {
  const match = (url || "").trim().match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/
  );
  return match ? match[1] : null;
}

/** Auto-derive a YouTube thumbnail URL when thumbnailUrl is omitted. */
export function getYouTubeThumbnail(url: string): string {
  const id = getYouTubeId(url);
  return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : "";
}

/** Resolve YouTube / Vimeo / direct MP4 video embed info. */
export function getVideoSource(url: string): { kind: "youtube" | "vimeo" | "video"; src: string } {
  const trimmed = (url || "").trim();

  // YouTube
  const ytId = getYouTubeId(trimmed);
  if (ytId) {
    return { kind: "youtube", src: `https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0` };
  }

  // Vimeo
  const vimeoMatch = trimmed.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch) {
    return { kind: "vimeo", src: `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1` };
  }

  return { kind: "video", src: trimmed };
}
