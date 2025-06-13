// // // === layout.tsx (racine) ===
// import type { Metadata } from "next";
// import localFont from "next/font/local";
// import { Toaster } from "sonner";
// import Providers from "./provider";
// import "./globals.css";
// const Inter = localFont({
//   src: "./fonts/Inter.ttf",
//   variable: "--font-inter",
//   weight: "100 900",
// });

// export const metadata: Metadata = {
//   title: "GoFid - Programme de Fidélité",
//   description: "Programme de fidélité innovant pour les commerces",
// };

// export default function RootLayout({
//   children,
// }: Readonly<{ children: React.ReactNode }>) {
//   return (

//     <html lang="fr">
//       <meta
//         name="viewport"
//         content="width=device-width, initial-scale=1, maximum-scale=1"
//       />
//       <body className={`${Inter.className} antialiased`}>
//         <Toaster position="bottom-right" />
//         <Providers>
//           {children}
//         </Providers>
//       </body>
//     </html>
//   );
// }



// import type { Metadata } from "next";
// import localFont from "next/font/local";
// import { Toaster } from "sonner";
// import Providers from "./provider";
// import "./globals.css";

// const Inter = localFont({
//   src: "./fonts/Inter.ttf",
//   variable: "--font-inter",
//   weight: "100 900",
// });

// export const metadata: Metadata = {
//   title: "GoFid - Programme de Fidélité",
//   description: "Programme de fidélité innovant pour les commerces",
//   themeColor: "#000000", // requis pour PWA
//   icons: {
//     icon: "/icons/icon-192x192.png",
//     apple: "/icons/icon-192x192.png",
//   },
//   manifest: "/manifest.json",
// };

// export default function RootLayout({
//   children,
// }: Readonly<{ children: React.ReactNode }>) {
//   return (
//     <html lang="fr" className={Inter.className}>
//       <head>
//         <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
//         <meta name="mobile-web-app-capable" content="yes" />
//         <meta name="apple-mobile-web-app-capable" content="yes" />
//         <meta name="apple-mobile-web-app-status-bar-style" content="black" />
//         <link rel="manifest" href="/manifest.json" />
//         <link rel="apple-touch-icon" href="/icons/icon-192x192.png" />
//         <meta name="theme-color" content="#000000" />
//       </head>
//       <body className="antialiased">
//         <Toaster position="bottom-right" />
//         <Providers>
//           {children}
//         </Providers>
//       </body>
//     </html>
//   );
// }


import type { Metadata } from "next";
import localFont from "next/font/local";
import { Toaster } from "sonner";
import Providers from "./provider";
import "./globals.css";
//import OneSignalInitializer from "@/components/OneSignalInitializer";
import PwaInstallPrompt from "@/components/PwaInstallPrompt";

const Inter = localFont({
  src: "./fonts/Inter.ttf",
  variable: "--font-inter",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "GoFid - Programme de Fidélité",
  description: "Programme de fidélité innovant pour les commerces",
  manifest: "/manifest.json",
  icons: {
    icon: "/images/logoMaduka.png",
    apple: "/images/logoMaduka.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" className={Inter.className}>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black" />
        <link rel="manifest" href="/manifest.json" />
        <link rel="apple-touch-icon" href="/images/logoMaduka.png" />
        <meta name="theme-color" content="#000000" />
      </head>
      <body>
        <Toaster position="bottom-right" />
        <PwaInstallPrompt />
        <Providers>{children}</Providers>
        {/* <OneSignalInitializer /> */}
      </body>
    </html>
  );
}
