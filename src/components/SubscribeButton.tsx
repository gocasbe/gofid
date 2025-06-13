// 'use client';
// import OneSignal from 'react-onesignal';

// export default function SubscribeButton() {
//   const handleSubscribe = async () => {
//     const permission = await OneSignal.getNotificationPermission();
//     if (permission === 'default') {
//       // Demande l’abonnement manuellement
//       await OneSignal.showSlidedownPrompt();
//     } else if (permission === 'denied') {
//       alert('Les notifications sont bloquées. Merci de modifier vos paramètres de navigateur.');
//     } else {
//       alert('Vous êtes déjà abonné(e) aux notifications.');
//     }
//   };

//   return (
//     <button
//       onClick={handleSubscribe}
//       className="px-4 py-2 bg-blue-600 text-white rounded-lg shadow-md hover:bg-blue-700"
//     >
//       🔔 S’abonner aux notifications
//     </button>
//   );
// }
