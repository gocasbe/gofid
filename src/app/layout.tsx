import type { Metadata } from "next";
import localFont from "next/font/local";
import { Toaster } from "@/components/ui/toaster"; 
// import ClientHeader from "@/components/ClientHeader";
import ClientFooter from "@/components/ClientFooter";
import "./globals.css";


const Inter = localFont({
  src: "./fonts/Inter.ttf",
  variable: "--font-inter",
  weight: "100 900",
});

export const metadata: Metadata = {
 title: 'GoFid - Programme de Fidélité',
  description: 'Programme de fidélité innovant pour les commerces',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${Inter.className} antialiased`}>
      {/* <ClientHeader /> */}
        {children}
      <Toaster />
      <ClientFooter />
      </body>
    </html>
  );
}
