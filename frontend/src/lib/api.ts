import { getToken } from "./auth";

const configuredApiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
const API_URL = `${configuredApiUrl.replace(/\/$/, "").replace(/\/api\/v1$/, "")}/api/v1`;

interface ApiOptions extends RequestInit {
  auth?: boolean;
}

export async function apiFetch<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const { auth = true, headers, ...rest } = options;

  const finalHeaders: HeadersInit = {
    "Content-Type": "application/json",
    ...headers,
  };

  if (auth) {
    const token = getToken();
    if (token) {
      (finalHeaders as Record<string, string>).Authorization = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...rest,
    credentials: "include",
    headers: finalHeaders,
  });
  const json = await response.json();

  if (!response.ok) {
    throw new Error(json.message || "Error al comunicarse con el servidor");
  }

  return json.data as T;
}

// Ejemplo de uso por módulo, listo para expandir:
export const api = {
  auth: {
    login: (email: string, password: string) =>
      apiFetch<{ token: string; user: unknown }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
        auth: false,
      }),
    register: (name: string, email: string, password: string) =>
      apiFetch<{ token: string; user: unknown }>("/auth/register", {
        method: "POST",
        body: JSON.stringify({ name, email, password }),
        auth: false,
      }),
  },
  dashboard: {
    summary: () => apiFetch("/dashboard/summary"),
  },
  properties: {
    list: () => apiFetch("/properties"),
    getById: (id: string) => apiFetch(`/properties/${id}`),
    create: (data: unknown) =>
      apiFetch("/properties", { method: "POST", body: JSON.stringify(data) }),
    update: (id: string, data: unknown) =>
      apiFetch(`/properties/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    remove: (id: string) => apiFetch(`/properties/${id}`, { method: "DELETE" }),
  },
  tenants: {
    list: () => apiFetch("/tenants"),
    getById: (id: string) => apiFetch(`/tenants/${id}`),
    create: (data: unknown) =>
      apiFetch("/tenants", { method: "POST", body: JSON.stringify(data) }),
    update: (id: string, data: unknown) =>
      apiFetch(`/tenants/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    remove: (id: string) => apiFetch(`/tenants/${id}`, { method: "DELETE" }),
  },
  payments: {
    list: () => apiFetch("/payments"),
    getById: (id: string) => apiFetch(`/payments/${id}`),
    create: (data: unknown) =>
      apiFetch("/payments", { method: "POST", body: JSON.stringify(data) }),
    update: (id: string, data: unknown) =>
      apiFetch(`/payments/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    remove: (id: string) => apiFetch(`/payments/${id}`, { method: "DELETE" }),
  },
};
