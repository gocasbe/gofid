"use client"; // Ce composant est un Client Component

import { usePathname } from "next/navigation";
import Header from "@/components/Header";

export default function ClientHeader() {
  const pathname = usePathname();
  const isDashboard = pathname.startsWith("/dashboard");

  if (isDashboard) return null; // Ne pas afficher le Header sur /dashboard

  return <Header />;
}
