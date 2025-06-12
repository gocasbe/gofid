'use client';

import { useEffect } from 'react';
import OneSignal from 'react-onesignal';

export default function OneSignalInitializer() {
  useEffect(() => {
    const initOneSignal = async () => {
      try {
        await OneSignal.init({
          appId: process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID || '',
          allowLocalhostAsSecureOrigin: true,
          notifyButton: {
            enable: true,
            prenotify: true,
            showCredit: false,
            text: {
                'tip.state.unsubscribed': 'Subscribe to notifications',
                'tip.state.subscribed': 'You are subscribed to notifications',
                'tip.state.blocked': 'You have blocked notifications',
                'message.prenotify': 'Click to subscribe to notifications',
                'message.action.subscribed': 'Thanks for subscribing!',
                'message.action.resubscribed': 'You are subscribed to notifications',
                'message.action.unsubscribed': 'You will no longer receive notifications',
                'dialog.blocked.message': '',
                'dialog.blocked.title': '',
                'dialog.main.button.subscribe': '',
                'dialog.main.button.unsubscribe': '',
                'dialog.main.title': '',
                'message.action.subscribing': ''
            },
          },
        });
      } catch (error) {
        console.error('Error initializing OneSignal:', error);
      }
    };

    initOneSignal();
  }, []);

  return null;
} 