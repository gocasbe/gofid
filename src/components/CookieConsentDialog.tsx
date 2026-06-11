"use client";

import { useEffect, useState } from "react";
import { Cookie, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  getCookieConsent,
  saveCookieConsent,
} from "@/lib/cookie-consent";

export default function CookieConsentDialog() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(!getCookieConsent());
  }, []);

  if (!visible) {
    return null;
  }

  const acceptAll = () => {
    saveCookieConsent({ preferences: true, notifications: true });
    setVisible(false);
  };

  const refuseOptional = () => {
    saveCookieConsent({ preferences: false, notifications: false });
    setVisible(false);
  };

  return (
    <div className="fixed inset-0 z-[10000] flex items-end justify-center bg-black/35 px-4 py-6 sm:items-center">
      <div className="w-full max-w-lg rounded-lg border border-gray-200 bg-white p-5 shadow-2xl">
        <div className="mb-4 flex items-start gap-3">
          <div className="rounded-full bg-orange-50 p-2 text-orange-600">
            <Cookie className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Préférences de confidentialité
            </h2>
            <p className="mt-1 text-sm leading-6 text-gray-600">
              GOFID utilise les cookies nécessaires pour garder votre session et
              sécuriser la navigation. Avec votre accord, nous activons aussi
              les préférences locales et les notifications push.
            </p>
          </div>
        </div>

        <div className="mb-5 rounded-lg bg-gray-50 p-3 text-sm text-gray-700">
          <div className="flex items-start gap-2">
            <ShieldCheck className="mt-0.5 h-4 w-4 text-green-600" />
            <p>
              Vous pouvez refuser les cookies optionnels. Les fonctions de base
              resteront disponibles, mais les notifications push ne seront pas
              activées sur cet appareil.
            </p>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={refuseOptional}>
            Refuser les optionnels
          </Button>
          <Button type="button" onClick={acceptAll}>
            Accepter
          </Button>
        </div>
      </div>
    </div>
  );
}
