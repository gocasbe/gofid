import axios from "axios";
import { API_URL, axiosConfig } from "@/lib/axios-config";
import { hasNotificationConsent } from "@/lib/cookie-consent";

let oneSignalInitPromise = null;

const getState = () => {
  window.__gofidOneSignal = window.__gofidOneSignal || {
    initialized: false,
    appId: null,
    listenerRegistered: false,
  };
  return window.__gofidOneSignal;
};

const getSubscriptionId = (OneSignal) =>
  OneSignal?.User?.PushSubscription?.id ||
  OneSignal?.User?.PushSubscription?._id ||
  null;

const saveSubscriptionId = async (OneSignal) => {
  const token = localStorage.getItem("authToken");
  if (!token) return;

  const subscriptionId = getSubscriptionId(OneSignal);
  if (!subscriptionId) return;

  await axios.put(
    `${API_URL}/api/users/update-player-id`,
    { onesignal_player_id: subscriptionId },
    axiosConfig(),
  );
};

const configureOneSignal = async (OneSignal, appId) => {
  const state = getState();

  if (state.initialized) {
    await saveSubscriptionId(OneSignal);
    return;
  }

  await OneSignal.init({
    appId,
    serviceWorkerPath: "/OneSignalSDKWorker.js",
    serviceWorkerUpdaterPath: "/OneSignalSDKUpdaterWorker.js",
    serviceWorkerParam: { scope: "/" },
    allowLocalhostAsSecureOrigin: true,
    notifyButton: {
      enable: true,
      showCredit: false,
      prenotify: true,
      text: {
        "tip.state.unsubscribed": "S'abonner aux notifications",
        "tip.state.subscribed": "Vous êtes abonné aux notifications",
        "tip.state.blocked": "Vous avez bloqué les notifications",
        "message.prenotify": "Cliquez pour vous abonner aux notifications",
        "message.action.subscribed": "Merci de vous être abonné !",
        "message.action.resubscribed": "Vous êtes abonné aux notifications",
        "message.action.unsubscribed": "Vous ne recevrez plus de notifications",
      },
    },
  });

  state.initialized = true;
  state.appId = appId;

  await saveSubscriptionId(OneSignal);

  if (!state.listenerRegistered && OneSignal?.User?.PushSubscription) {
    state.listenerRegistered = true;
    OneSignal.User.PushSubscription.addEventListener("change", async () => {
      try {
        await saveSubscriptionId(OneSignal);
      } catch (error) {
        console.error("Erreur lors de la sauvegarde OneSignal:", error);
      }
    });
  }
};

export const initializeOneSignal = async () => {
  if (typeof window === "undefined") return;

  const appId = process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID;
  if (!appId) return;
  if (!hasNotificationConsent()) return;

  const state = getState();
  if (state.appId && state.appId !== appId) {
    console.warn("OneSignal ignoré: AppID différente déjà initialisée.");
    return;
  }

  if (oneSignalInitPromise) {
    return oneSignalInitPromise;
  }

  window.OneSignalDeferred = window.OneSignalDeferred || [];

  oneSignalInitPromise = new Promise((resolve) => {
    window.OneSignalDeferred.push(async (OneSignal) => {
      try {
        await configureOneSignal(OneSignal, appId);
      } catch (error) {
        const message = error?.message || String(error);
        if (message.includes("SDK already initialized")) {
          state.initialized = true;
          await saveSubscriptionId(OneSignal);
        } else if (message.includes("AppID doesn't match existing apps")) {
          console.warn("OneSignal utilise déjà une autre AppID dans ce navigateur.");
        } else {
          console.error("Erreur lors de l'initialisation de OneSignal:", error);
        }
      } finally {
        oneSignalInitPromise = null;
        resolve();
      }
    });
  });

  return oneSignalInitPromise;
};
