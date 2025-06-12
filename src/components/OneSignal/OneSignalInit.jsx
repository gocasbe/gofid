'use client';

import { useEffect } from 'react';

export default function OneSignalInit() {
  useEffect(() => {
    if (typeof window !== 'undefined') {
      // Charger le script de OneSignal
      const script = document.createElement("script");
      script.src = "https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js";
      script.defer = true;
      document.head.appendChild(script);

      window.OneSignalDeferred = window.OneSignalDeferred || [];
      window.OneSignalDeferred.push(async function (OneSignal) {
        await OneSignal.init({
          appId: "52fe795c-986f-4ea3-8c10-5dae2fa3d255",
          safari_web_id: "", // si tu cibles Safari
          notifyButton: {
            enable: true, // bouton de permission dans le coin bas
          },
        });
      });
    }
  }, []);

  return null;
}
