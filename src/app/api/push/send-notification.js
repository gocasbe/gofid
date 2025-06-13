'use client';

import { useEffect } from 'react';
import OneSignal from 'react-onesignal';

export default function OneSignalInitializer() {
  useEffect(() => {
    const initOneSignal = async () => {
      try {
        const isDevelopment = process.env.NODE_ENV === 'development';

        const config = {
          appId: process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID || '',
          allowLocalhostAsSecureOrigin: true,
          serviceWorkerPath: '/OneSignalSDK.sw.js',
          serviceWorkerParam: { scope: '/' },
          notifyButton: {
            enable: true,
            prenotify: true,
            showCredit: false,
            text: {
              'tip.state.unsubscribed': 'S’abonner aux notifications',
              'tip.state.subscribed': 'Vous êtes abonné',
              'tip.state.blocked': 'Notifications bloquées',
              'message.prenotify': 'Cliquez pour vous abonner',
              'message.action.subscribed': 'Merci pour votre abonnement !',
              'message.action.unsubscribed': 'Vous ne recevrez plus de notifications',
            },
          },
        };

        if (isDevelopment) {
          config.subdomainName = 'gofid';
          config.promptOptions = {
            slidedown: {
              prompts: [
                {
                  type: 'push',
                  autoPrompt: true,
                  text: {
                    actionMessage: 'Souhaitez-vous recevoir des notifications ?',
                    acceptButton: 'Accepter',
                    cancelButton: 'Annuler',
                  },
                  delay: {
                    pageViews: 1,
                    timeDelay: 10,
                  },
                },
              ],
            },
          };
        }

        await OneSignal.init(config);
        await OneSignal.Slidedown.promptPush();

        const isSubscribed = await OneSignal.isPushNotificationsEnabled();

        if (isSubscribed) {
          const playerId = await OneSignal.getUserId();
          console.log('✅ Player ID:', playerId);

          if (playerId) {
            // Remplace l'URL par celle de ton backend Express
            await fetch('http://localhost:5000/api/save-player-id', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                playerId,
                // userId: récupéré par cookie/session si tu veux le lier à un utilisateur
              }),
            });
          }
        }
      } catch (error) {
        console.error('Erreur OneSignal :', error);
      }
    };

    initOneSignal();
  }, []);

  return null;
}
