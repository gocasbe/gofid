// 'use client';

// import { useEffect, useState } from 'react';
// import OneSignal from 'react-onesignal';
// import { toast } from 'sonner';
// import { useUserNotifications, useUpdateNotificationStatus } from '@/services/alert.apis';
// import { Notification } from '@/types/types.interface';

// interface NotificationData {
//   url?: string;
// }

// export const useOneSignalNotifications = () => {
//   const [isSubscribed, setIsSubscribed] = useState(false);
//   const {
//     data: notificationsData,
//     isLoading,
//     isError,
//     refetch,
//   } = useUserNotifications();

//   const notifications: Notification[] = Array.isArray(notificationsData) ? notificationsData : [];
//   const updateStatus = useUpdateNotificationStatus();

//   useEffect(() => {
//     const initializeNotifications = async () => {
//       try {
//         // Vérifier si l'utilisateur est abonné
//         const isPushSupported = await OneSignal.Notifications.isPushSupported();
//         if (isPushSupported) {
//           const permission = await OneSignal.Notifications.permission;
//           setIsSubscribed(permission);
//         }

//         // Configurer les écouteurs d'événements
//         OneSignal.Notifications.addEventListener('click', (event) => {
//           const data = event.notification.additionalData as NotificationData;
//           if (data?.url) {
//             window.open(data.url, '_blank');
//           }
//         });

//         OneSignal.Notifications.addEventListener('foregroundWillDisplay', (event) => {
//           const notification = event.notification;
//           const data = notification.additionalData as NotificationData;
          
//           // Afficher une notification toast
//           toast(notification.title, {
//             description: notification.body,
//             action: {
//               label: 'Voir',
//               onClick: () => {
//                 if (data?.url) {
//                   window.open(data.url, '_blank');
//                 }
//               },
//             },
//           });

//           // Rafraîchir la liste des notifications
//           refetch();
//         });
//       } catch (error) {
//         console.error('Error initializing OneSignal notifications:', error);
//       }
//     };

//     initializeNotifications();

//     return () => {
//       // Nettoyer les écouteurs lors du démontage
//       OneSignal.Notifications.removeEventListener('click', () => {});
//       OneSignal.Notifications.removeEventListener('foregroundWillDisplay', () => {});
//     };
//   }, [refetch]);

//   const subscribeToNotifications = async () => {
//     try {
//       await OneSignal.Notifications.requestPermission();
//       const permission = await OneSignal.Notifications.permission;
//       setIsSubscribed(permission);
//     } catch (error) {
//       console.error('Error subscribing to notifications:', error);
//     }
//   };

//   const unsubscribeFromNotifications = async () => {
//     try {
//       await OneSignal.User.PushSubscription.optOut();
//       setIsSubscribed(false);
//     } catch (error) {
//       console.error('Error unsubscribing from notifications:', error);
//     }
//   };

//   return {
//     notifications,
//     isLoading,
//     isError,
//     isSubscribed,
//     subscribeToNotifications,
//     unsubscribeFromNotifications,
//     refetch,
//     updateStatus,
//   };
// }; 