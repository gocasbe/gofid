
// components/PwaInstallPrompt.tsx
"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { PushNotificationManager } from "./PushNotificationManager";

export default function PwaInstallPrompt() {
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    // Detect iOS
    setIsIOS(
      /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream
    );
    // Detect if app is already installed
    setIsStandalone(
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true
    );
  }, []);

  useEffect(() => {
    if (isIOS || isStandalone) return;

    // Android: Listen for beforeinstallprompt
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);

      toast.custom((t) => (
        <div  className="flex flex-col justify-between">
          <div className="mb-4">
          {/* <PushNotificationManager /> */}
          </div>
       
        <div className="p-4 bg-white dark:bg-zinc-900 rounded-lg shadow-lg flex flex-col gap-2 w-[300px]">
          <div className="font-semibold text-lg">Installer l'application</div>
          <div className="text-sm text-zinc-600 dark:text-zinc-300">
            Voulez-vous ajouter cette application à votre écran d'accueil ?
          </div>
          <div className="flex justify-end gap-2 mt-2">
            <button
              onClick={() => {
                toast.dismiss(t);
              }}
              className="px-3 py-1 text-sm rounded bg-gray-200 hover:bg-gray-300 dark:bg-zinc-700 dark:hover:bg-zinc-600"
            >
              Plus tard
            </button>
            <button
              onClick={() => {
                if ((e as any).prompt) {
                  (e as any).prompt();
                }
                toast.dismiss(t);
              }}
              className="px-3 py-1 text-sm rounded bg-orange-500 text-white hover:bg-orange-600"
            >
              Installer
            </button>
          </div>
        </div>
        </div>
      ));
    };

    window.addEventListener("beforeinstallprompt", handler as EventListener);

    return () => {
      window.removeEventListener("beforeinstallprompt", handler as EventListener);
    };
  }, [isIOS, isStandalone]);

  useEffect(() => {
    // iOS: Show custom install instructions if not standalone
    if (isIOS && !isStandalone) {
      toast.custom((t) => (
        <div  className="flex flex-col justify-between">
          <div className="mb-4">
          {/* <PushNotificationManager /> */}
          </div>
        <div className="p-4 bg-white dark:bg-zinc-900 rounded-lg shadow-lg flex flex-col gap-2 w-[300px]">
          <div className="font-semibold text-lg">Installer l'application</div>
          <div className="text-sm text-zinc-600 dark:text-zinc-300">
            Pour installer cette application sur votre appareil iOS, touchez le bouton de partage
            <span role="img" aria-label="share icon"> ⎋ </span>
            puis sélectionnez <b>« Sur l'écran d'accueil »</b>
            <span role="img" aria-label="plus icon"> ➕ </span>.
          </div>
          <div className="flex justify-end gap-2 mt-2">
            <button
              onClick={() => toast.dismiss(t)}
              className="px-3 py-1 text-sm rounded bg-gray-200 hover:bg-gray-300 dark:bg-zinc-700 dark:hover:bg-zinc-600"
            >
              OK
            </button>
          </div>
        </div>
        </div>
      ));
    }
  }, [isIOS, isStandalone]);

  return null;
}
