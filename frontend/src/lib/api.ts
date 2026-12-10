export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:8000";

export const DEMO_STORAGE_KEY = "phanore_active_demo";

export function getStoredDemoId(): string {
  if (typeof window === "undefined") return "lux1";
  return localStorage.getItem(DEMO_STORAGE_KEY) || "lux1";
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null,
  demoIdOverride?: string
): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (!headers.has("Content-Type") && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  if (!headers.has("X-Demo-Id")) {
    headers.set("X-Demo-Id", demoIdOverride || getStoredDemoId());
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
    cache: "no-store",
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (body?.detail) {
        message = typeof body.detail === "string" ? body.detail : JSON.stringify(body.detail);
      }
    } catch {
      // ignore json parse failure
    }
    throw new Error(message);
  }

  if (res.status === 204) {
    return undefined as T;
  }
  return res.json() as Promise<T>;
}

export function resolveImageUrl(src?: string | null): string {
  if (!src) return "/images/product-foundation.png";
  const ikEndpoint = process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT?.replace(/\/$/, "");
  if (src.startsWith("http://") || src.startsWith("https://")) {
    return src;
  }
  if (ikEndpoint && src.startsWith("/ik/")) {
    return `${ikEndpoint}${src.replace(/^\/ik/, "")}`;
  }
  return src;
}
