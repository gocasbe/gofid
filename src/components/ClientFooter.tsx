"use client"; // Ce composant est un Client Component

import { usePathname } from "next/navigation";
import Footer from "@/components/Footer";

export default function ClientFooter() {
  const pathname = usePathname();
  const isDashboard = pathname.startsWith("/dashboard");

  if (isDashboard) return null; // Ne pas afficher le Header sur /dashboard

  return <Footer />;
}
