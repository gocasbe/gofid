

import type { Metadata } from "next";
import localFont from "next/font/local";
import Script from "next/script";
import { Toaster } from "sonner";
import Providers from "./provider";
import "./globals.css";
import PwaInstallPrompt from "@/components/PushNotification/PwaInstallPrompt";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";
import CookieConsentDialog from "@/components/CookieConsentDialog";
import ThemeBootstrap from "@/components/ThemeBootstrap";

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

 
  
  // useOneSignal();
  return (
    <html lang="fr" className={Inter.className}>
      <head>
      <script
        dangerouslySetInnerHTML={{
          __html:
            "try{var t=localStorage.getItem('gofid_theme');if(t==='dark'){document.documentElement.classList.add('dark');document.documentElement.style.colorScheme='dark';}}catch(e){}",
        }}
      />
      <Script src="https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js" strategy="afterInteractive" />
      <meta name="apple-mobile-web-app-capable" content="yes" />
      <meta name="apple-mobile-web-app-status-bar-style" content="default" />
      <meta name="apple-mobile-web-app-title" content="Gofid" />
      <link rel="apple-touch-icon" href="/images/logoMaduka.png" />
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
       
          {/* <PushNotificationManager /> */}
       
    
        <PwaInstallPrompt />
        <ServiceWorkerRegister />
        <ThemeBootstrap />
        <CookieConsentDialog />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
