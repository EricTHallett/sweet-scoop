import { API_URL } from "./config";

export function logout(): void {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
}

export async function apiFetch<T>(
    path: string,
    options: RequestInit = {}
): Promise<T> {
    const token = localStorage.getItem("token");
    const res = await fetch(`${API_URL}${path}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...options.headers,
        },
    });
    if (res.status === 401 && token) {
        logout();
        window.location.href = "/login";
    }
    return res.json() as Promise<T>;
}