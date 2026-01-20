import AsyncStorage from "@react-native-async-storage/async-storage";

export const API_BASE = "http://192.168.1.103:8080";
const TOKEN_KEY = "cc_token";

export type AuthResponse = {
  token: string;
  expiresAt: string;
  userId: number;
  email: string;
};

export async function saveToken(token: string) {
  await AsyncStorage.setItem(TOKEN_KEY, token);
}

export async function getToken() {
  return AsyncStorage.getItem(TOKEN_KEY);
}

export async function clearToken() {
  await AsyncStorage.removeItem(TOKEN_KEY);
}

async function parseJsonSafe(r: Response) {
  const text = await r.text();
  try {
    return text ? JSON.parse(text) : null;
  } catch {
    return text;
  }
}

export async function login(email: string, password: string): Promise<AuthResponse> {
  const r = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const body = await parseJsonSafe(r);
  if (!r.ok) throw new Error(body?.message || body?.error || "Login failed");
  return body as AuthResponse;
}

export async function register(email: string, password: string): Promise<AuthResponse> {
  const r = await fetch(`${API_BASE}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const body = await parseJsonSafe(r);
  if (!r.ok) throw new Error(body?.message || body?.error || "Register failed");
  return body as AuthResponse;
}

export async function authFetch(path: string, init: RequestInit = {}) {
  const token = await getToken();
  const headers: Record<string, string> = {
    ...(init.headers as any),
    "Content-Type": "application/json",
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  return fetch(`${API_BASE}${path}`, { ...init, headers });
}
