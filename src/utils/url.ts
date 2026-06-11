"use client";

// Utiliser NEXT_PUBLIC_ pour que la variable soit accessible côté client
export const API_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:5000";
