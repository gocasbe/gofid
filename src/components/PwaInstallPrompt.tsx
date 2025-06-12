// components/PwaInstallPrompt.tsx
"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner"; // ou autre lib de toast

export default function PwaInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<Event | null>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e); // stocker l'événement

      toast("Voulez-vous installer l'application ?", {
        action: {
          label: "Installer",
          onClick: () => {
            if ((e as any).prompt) {
              (e as any).prompt(); // déclenche le prompt
            }
          },
        },
      });
    };

    window.addEventListener("beforeinstallprompt", handler as EventListener);

    return () => {
      window.removeEventListener("beforeinstallprompt", handler as EventListener);
    };
  }, []);

  return null;
}
