// === layout.tsx (racine) ===
import type { Metadata } from "next";
import localFont from "next/font/local";
import { Toaster } from "sonner";
//import ClientFooter from "@/components/ClientFooter";
import Providers from "./provider";
import "./globals.css";
const Inter = localFont({
  src: "./fonts/Inter.ttf",
  variable: "--font-inter",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "GoFid - Programme de Fidélité",
  description: "Programme de fidélité innovant pour les commerces",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Utiliser useState pour garantir une seule instance de QueryClient côté client
  return (

    <html lang="fr">
      <meta
        name="viewport"
        content="width=device-width, initial-scale=1, maximum-scale=1"
      />
      <body className={`${Inter.className} antialiased`}>
        <Toaster position="bottom-right" />
        <Providers>
          {children}
        </Providers>
        {/* <ClientFooter /> */}
      </body>
    </html>
  );
}