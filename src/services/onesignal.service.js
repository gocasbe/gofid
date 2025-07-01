// onesignal.service.js
import OneSignal from 'react-onesignal';
import axios from 'axios';
import { API_URL, axiosConfig } from '@/lib/axios-config';

let oneSignalInitialized = false; // ✅ garde globale pour éviter les doubles init

export const initializeOneSignal = async () => {
  if (typeof window === 'undefined') return; // sécurité SSR
  if (oneSignalInitialized) {
    console.log('ℹ️ OneSignal déjà initialisé.');
    return;
  }

  try {
    await OneSignal.init({
      appId: process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID || "52fe795c-986f-4ea3-8c10-5dae2fa3d255",
      allowLocalhostAsSecureOrigin: true,
      serviceWorkerPath: '/OneSignalSDKWorker.js',
      serviceWorkerUpdaterPath: '/OneSignalSDKUpdaterWorker.js',
      serviceWorkerParam: { scope: '/' },
      notifyButton: {
        enable: true,
        prenotify: true,
        showCredit: false,
        text: {
          'tip.state.unsubscribed': "S'abonner aux notifications",
          'tip.state.subscribed': 'Vous êtes abonné aux notifications',
          'tip.state.blocked': 'Vous avez bloqué les notifications',
          'message.prenotify': 'Cliquez pour vous abonner aux notifications',
          'message.action.subscribed': 'Merci de vous être abonné !',
          'message.action.resubscribed': 'Vous êtes abonné aux notifications',
          'message.action.unsubscribed': 'Vous ne recevrez plus de notifications',
        },
      },
    });

    oneSignalInitialized = true; // ✅ on évite toute future initialisation

    const isEnabled = await OneSignal.isPushNotificationsEnabled();
    if (isEnabled) {
      await trySavingPlayerId();
    }

    OneSignal.addListener('subscriptionChange', async (isSubscribed) => {
      if (isSubscribed) {
        await trySavingPlayerId();
      }
    });

  } catch (error) {
    console.error("❌ Erreur lors de l'initialisation de OneSignal:", error);
  }
};

const trySavingPlayerId = async () => {
  try {
    const deviceState = await OneSignal.getDeviceState();
    const playerId = deviceState?.userId;
    if (playerId) {
      await axios.put(
        `${API_URL}/api/users/update-player-id`,
        { onesignal_player_id: playerId },
        axiosConfig()
      );
      console.info('✅ OneSignal playerId sauvegardé');
    }
  } catch (error) {
    console.error('❌ Erreur lors de la sauvegarde du playerId:', error);
  }
};


// import OneSignal from 'react-onesignal';
// import axios from 'axios';
// import { API_URL, axiosConfig } from '@/lib/axios-config'; // adapter si nécessaire

// let isOneSignalInitialized = false;

// export const initializeOneSignal = async () => {
//   // Prevent multiple initializations
//   if (isOneSignalInitialized) {
//     console.log('OneSignal already initialized, skipping...');
//     return;
//   }

//   try {
//     await OneSignal.init({
//       appId: process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID || "52fe795c-986f-4ea3-8c10-5dae2fa3d255",
//       allowLocalhostAsSecureOrigin: true,
//       serviceWorkerPath: '/OneSignalSDKWorker.js',
//       serviceWorkerUpdaterPath: '/OneSignalSDKUpdaterWorker.js',
//       serviceWorkerParam: { scope: '/' },
//       notifyButton: {
//         enable: true,
//         prenotify: true,
//         showCredit: false,
//         text: {
//           'tip.state.unsubscribed': 'S\'abonner aux notifications',
//           'tip.state.subscribed': 'Vous êtes abonné aux notifications',
//           'tip.state.blocked': 'Vous avez bloqué les notifications',
//           'message.prenotify': 'Cliquez pour vous abonner aux notifications',
//           'message.action.subscribed': 'Merci de vous être abonné !',
//           'message.action.resubscribed': 'Vous êtes abonné aux notifications',
//           'message.action.unsubscribed': 'Vous ne recevrez plus de notifications',
//         },
//       },
//     });

//     isOneSignalInitialized = true;

//     const isEnabled = await OneSignal.isPushNotificationsEnabled();
//     if (isEnabled) {
//       await trySavingPlayerId();
//     }

//     OneSignal.addListener('subscriptionChange', async (isSubscribed) => {
//       if (isSubscribed) {
//         await trySavingPlayerId();
//       }
//     });

//   } catch (error) {
//     console.error("❌ Erreur lors de l'initialisation de OneSignal:", error);
//   }
// }

// const trySavingPlayerId = async () => {
//   try {
//     const deviceState = await OneSignal.getDeviceState();
//     const playerId = deviceState?.userId;
//     if (playerId) {
//       await updateOneSignalPlayerId(playerId);
//     }
//   } catch (error) {
//     console.error('❌ Erreur lors de la récupération du playerId:', error);
//   }
// }

// const updateOneSignalPlayerId = async (playerId) => {
//   try {
//     const response = await axios.put(
//       `${API_URL}/api/users/update-player-id`, // vérifie le nom de l'endpoint
//       { onesignal_player_id: playerId },
//       axiosConfig()
//     );

//     if (response.status === 200) {
//       console.info('✅ Player ID OneSignal enregistré.');
//     } else {
//       console.warn('⚠️ Problème lors de lenregistrement du player ID.');
//     }
//   } catch (error) {
//     console.error('❌ Erreur lors de la mise à jour du player ID:', error);
//   }
// };


// // Récupère l'App ID OneSignal injecté dans le HTML
// const ONESIGNAL_APP_ID = typeof window !== 'undefined' ? window.NEXT_PUBLIC_ONESIGNAL_APP_ID : undefined;

// export const initializeOneSignal = async () => {
//     try {
//       await OneSignal.init({
//         appId: ONESIGNAL_APP_ID,
//         allowLocalhostAsSecureOrigin: true,
//         serviceWorkerPath: '/OneSignalSDKWorker.js',
//         serviceWorkerUpdaterPath: '/OneSignalSDKUpdaterWorker.js',
//         serviceWorkerParam: { scope: '/' },
//         notifyButton: {
//           enable: true,
//           prenotify: true,
//           showCredit: false,
//           text: {
//             'tip.state.unsubscribed': 'S\'abonner aux notifications',
//             'tip.state.subscribed': 'Vous êtes abonné aux notifications',
//             'tip.state.blocked': 'Vous avez bloqué les notifications',
//             'message.prenotify': 'Cliquez pour vous abonner aux notifications',
//             'message.action.subscribed': 'Merci de vous être abonné !',
//             'message.action.resubscribed': 'Vous êtes abonné aux notifications',
//             'message.action.unsubscribed': 'Vous ne recevrez plus de notifications',
//           },
//         },
//       });
  
//       // Attendre que OneSignal soit prêt
//       await OneSignal.isPushNotificationsEnabled();
  
//       const deviceState = await OneSignal.getDeviceState();
//       if (deviceState?.userId) {
//         await updateOneSignalPlayerId(deviceState.userId);
//       }
  
//       OneSignal.addListener('subscriptionChange', async (isSubscribed) => {
//         if (isSubscribed) {
//           const deviceState = await OneSignal.getDeviceState();
//           if (deviceState?.userId) {
//             await updateOneSignalPlayerId(deviceState.userId);
//           }
//         }
//       });
//     } catch (error) {
//       console.error("Erreur lors de l'initialisation de OneSignal:", error);
//     }
//   };
  
//   const updateOneSignalPlayerId = async (playerId) => {
//     try {
//       const response = await axios.put(
//         `${API_URL}/api/users/updade-player-id`,
//         { onesignal_player_id: playerId },
//         axiosConfig()
//       );
  
//       if (response.status !== 200) {
//         throw new Error('Erreur lors de la mise à jour du player ID');
//       }
//     } catch (error) {
//       console.error('Erreur lors de la mise à jour du player ID:', error);
//     }
//   };
  

// import OneSignal from 'react-onesignal';
// import { API_URL } from '@/types/types.interface';
// import 'axios'
// import { axiosConfig } from '@/lib/axios-config';
// const ONESIGNAL_APP_ID = process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID;

// export const initializeOneSignal = async () => {
//   try {
//     await OneSignal.init({
//       appId: ONESIGNAL_APP_ID,
//       allowLocalhostAsSecureOrigin: true,
//       serviceWorkerPath: '/OneSignalSDKWorker.js',
//       serviceWorkerParam: { scope: '/' },
//       notifyButton: {
//         enable: true,
//         prenotify: true,
//         showCredit: false,
//         text: {
//           'tip.state.unsubscribed': 'S\'abonner aux notifications',
//           'tip.state.subscribed': 'Vous êtes abonné aux notifications',
//           'tip.state.blocked': 'Vous avez bloqué les notifications',
//           'message.prenotify': 'Cliquez pour vous abonner aux notifications',
//           'message.action.subscribed': 'Merci de vous être abonné !',
//           'message.action.resubscribed': 'Vous êtes abonné aux notifications',
//           'message.action.unsubscribed': 'Vous ne recevrez plus de notifications',
//           'dialog.blocked.message': '',
//           'dialog.blocked.title': '',
//           'dialog.main.button.subscribe': '',
//           'dialog.main.button.unsubscribe': '',
//           'dialog.main.title': '',
//           'message.action.subscribing': ''
//         },
//       },
//     });

//     // Obtenir le player ID
//     const deviceState = await OneSignal.getDeviceState();
//     if (deviceState?.userId) {
//       // Envoyer le player ID au backend
//       await updateOneSignalPlayerId(deviceState.userId);
//     }

//     // Écouter les changements de player ID
//     OneSignal.addListener('subscriptionChange', async (isSubscribed) => {
//       if (isSubscribed) {
//         const deviceState = await OneSignal.getDeviceState();
//         if (deviceState?.userId) {
//           await updateOneSignalPlayerId(deviceState.userId);
//         }
//       }
//     });
//   } catch (error) {
//     console.error('Erreur lors de l\'initialisation de OneSignal:', error);
//   }
// };

// const updateOneSignalPlayerId = async (playerId) => {
//   try {
//     const response = await axios.put(`${API_URL}/api/users/updade-player-id`, 
//       { onesignal_player_id: playerId },axiosConfig()
//     );

//     if (!response.ok) {
//       throw new Error('Erreur lors de la mise à jour du player ID');
//     }
//   } catch (error) {
//     console.error('Erreur lors de la mise à jour du player ID:', error);
//   }
// };


