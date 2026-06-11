"use client";

import axios from "axios";

// Utiliser NEXT_PUBLIC_ pour que la variable soit accessible côté client
export const API_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:5000";

export const apiClient = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

apiClient.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("authToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }

  config.headers["Content-Type"] = config.headers["Content-Type"] || "application/json";
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      typeof window !== "undefined" &&
      error?.response?.status === 401 &&
      !window.location.pathname.startsWith("/login")
    ) {
      localStorage.removeItem("authToken");
      localStorage.removeItem("userId");
      localStorage.removeItem("gofid_user");
      document.cookie = "authToken=; path=/; max-age=0; SameSite=Lax";
      document.cookie = "userId=; path=/; max-age=0; SameSite=Lax";
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);

export const axiosConfig = () => {
  // Vérifier si nous sommes côté client
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("authToken");
    return {
      headers: {
        Authorization: token ? `Bearer ${token}` : "",
        "Content-Type": "application/json",
      },
      withCredentials: true,
    };
  }

  // Configuration par défaut côté serveur
  return {
    headers: {
      "Content-Type": "application/json",
    },
  };
};

// Fonction pour récupérer le userId côté client
export const getUserId = (): string | null => {
  if (typeof window !== "undefined") {
    return localStorage.getItem("userId");
  }
  return null;
};
