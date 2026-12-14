const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001/api";
export function getToken() { return localStorage.getItem("plantihome_token"); }
export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
 const headers = new Headers(options.headers);
 if (!(options.body instanceof FormData)) headers.set("Content-Type", "application/json");
 const token = getToken(); if (token) headers.set("Authorization", `Bearer ${token}`);
 const response = await fetch(`${API_URL}${path}`, { ...options, headers });
 if (!response.ok) { const error = await response.json().catch(() => ({})); throw new Error(error.message || `Error HTTP ${response.status}`); }
 if (response.status === 204) return undefined as T;
 return response.json() as Promise<T>;
}
export { API_URL };
