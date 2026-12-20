import { authClient } from "@/lib/auth-client";

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type ApiOptions = RequestInit & { auth?: boolean };

export async function apiFetch<T = unknown>(
  path: string,
  options: ApiOptions = {},
): Promise<T> {
  const { auth = true, headers, ...rest } = options;
  const nextHeaders = new Headers(headers || {});
  if (!(rest.body instanceof FormData) && !nextHeaders.has("Content-Type")) {
    nextHeaders.set("Content-Type", "application/json");
  }
  if (auth) {
    let token: string | undefined;
    try {
      const tokenResult = await authClient.token();
      token = tokenResult.data?.token;
    } catch {
      throw new Error(
        "Unable to reach the authentication server. Please try again.",
      );
    }
    if (!token)
      throw new Error(
        "Your session is not ready or has expired. Please sign in again.",
      );
    nextHeaders.set("Authorization", `Bearer ${token}`);
  }
  let response: Response;
  try {
    response = await fetch(`${API_URL}/api${path}`, {
      ...rest,
      headers: nextHeaders,
      credentials: "include",
      cache: "no-store",
    });
  } catch {
    throw new Error(
      "Unable to reach the server. Please check your connection and try again.",
    );
  }
  const payload = await response.json().catch(() => ({}));
  if (response.status === 401) {
    throw new Error(
      payload.message || "Your session has expired. Please sign in again.",
    );
  }
  if (!response.ok)
    throw new Error(
      payload.message || "Something went wrong. Please try again.",
    );
  return payload as T;
}

export async function publicFetch<T = unknown>(path: string): Promise<T> {
  const response = await fetch(`${API_URL}/api${path}`, { cache: "no-store" });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok)
    throw new Error(payload.message || "Unable to load this page.");
  return payload as T;
}

export function formatMoney(value: number, currency = "BDT") {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

export function formatDate(value?: string | Date) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("en-BD", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }).format(date);
}

export function getRoleHome(role?: string) {
  if (role === "admin") return "/dashboard/admin";
  if (role === "tutor") return "/dashboard/tutor";
  return "/dashboard/student";
}

export function getInitials(name?: string) {
  return (name || "ML")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export function safeRedirectPath(
  raw: string | null | undefined,
  fallback: string,
) {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.startsWith("/\\")
  ) {
    return fallback;
  }
  return trimmed;
}
