"use client";

import { API_URL, apiClient } from "@/lib/axios-config";

export type AuthUser = {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  type_utilisateur: "CLIENT" | "ADMIN" | "SUPER_ADMIN" | "CAISSIER";
  photo_profil?: string | null;
  store_id?: number | null;
  sku?: string | null;
};

const TOKEN_KEY = "authToken";
const USER_ID_KEY = "userId";
const USER_KEY = "gofid_user";
const LAST_ROUTE_KEY = "gofid_last_route";
const SESSION_MAX_AGE = 60 * 60 * 24 * 365;

function writeCookie(name: string, value: string, maxAge = SESSION_MAX_AGE) {
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}; SameSite=Lax`;
}

function deleteCookie(name: string) {
  document.cookie = `${name}=; path=/; max-age=0; SameSite=Lax`;
}

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function saveSession(token: string, user: AuthUser) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_ID_KEY, String(user.id));
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  writeCookie(TOKEN_KEY, token);
  writeCookie(USER_ID_KEY, String(user.id));
}

export function getStoredUser(): AuthUser | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function clearSession() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_ID_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(LAST_ROUTE_KEY);
  deleteCookie(TOKEN_KEY);
  deleteCookie(USER_ID_KEY);
}

export function saveLastRoute(pathname: string) {
  if (typeof window === "undefined") return;
  const publicRoutes = ["/", "/login", "/register", "/forgot-password", "/reset-password"];
  if (publicRoutes.some((route) => pathname === route || pathname.startsWith(`${route}?`))) {
    return;
  }
  localStorage.setItem(LAST_ROUTE_KEY, pathname);
}

export function getLastRoute() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(LAST_ROUTE_KEY);
}

export function getHomeForRole(role?: AuthUser["type_utilisateur"]) {
  if (role === "ADMIN" || role === "SUPER_ADMIN") return "/admin/dashboard";
  if (role === "CAISSIER") return "/admin/add-points";
  return "/dashboard";
}

export async function verifyStoredSession() {
  const token = getToken();
  if (!token) return null;

  const response = await apiClient.get(`${API_URL}/api/auth/verify-token`);
  const user = response.data?.user as AuthUser | undefined;
  if (!user) return null;

  saveSession(token, user);
  return response.data;
}
