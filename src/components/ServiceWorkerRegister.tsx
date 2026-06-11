"use client";

import { useEffect } from "react";

export default function ServiceWorkerRegister() {
  useEffect(() => {
    if (
      process.env.NODE_ENV !== "production" ||
      process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID ||
      !("serviceWorker" in navigator)
    ) {
      return;
    }

    const registerWorker = async () => {
      try {
        const registration = await navigator.serviceWorker.register("/sw.js", {
          scope: "/",
        });

        registration.update();
      } catch (error) {
        console.error("Erreur lors de l'enregistrement du service worker:", error);
      }
    };

    registerWorker();
  }, []);

  return null;
}
