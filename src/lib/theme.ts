"use client";

export type GofidTheme = "light" | "dark";

const THEME_KEY = "gofid_theme";

export function getStoredTheme(): GofidTheme {
  if (typeof window === "undefined") return "light";
  return localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light";
}

export function applyTheme(theme: GofidTheme) {
  if (typeof document === "undefined") return;
  document.documentElement.classList.toggle("dark", theme === "dark");
  document.documentElement.style.colorScheme = theme;
}

export function saveTheme(theme: GofidTheme) {
  if (typeof window === "undefined") return;
  localStorage.setItem(THEME_KEY, theme);
  applyTheme(theme);
  window.dispatchEvent(new CustomEvent("gofid-theme-change", { detail: theme }));
}

export function toggleTheme() {
  const next = getStoredTheme() === "dark" ? "light" : "dark";
  saveTheme(next);
  return next;
}
