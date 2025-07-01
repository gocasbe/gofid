// "use client";
// import OneSignal from "react-onesignal";
// import { useEffect } from "react";

// export default function OneSignalInitializer() {
//   useEffect(() => {
//     OneSignal.init({
//       appId: "52fe795c-986f-4ea3-8c10-5dae2fa3d255",
//       notifyButton: {
//         enable: true,
//         prenotify: true,
//         showCredit: false,
//         text: {
//           'tip.state.unsubscribed': 'Recevez les notifications',
//           'tip.state.subscribed': "Vous êtes abonné aux notifications",
//           'tip.state.blocked': "Vous avez bloqué les notifications",
//           'message.prenotify': "Cliquez pour vous abonner aux notifications",
//           'message.action.subscribed': "Merci pour votre abonnement !",
//           "dialog.blocked.message": "",
//           "dialog.blocked.title": "",
//           "dialog.main.button.subscribe": "",
//           "dialog.main.button.unsubscribe": "",
//           "dialog.main.title": "",
//           "message.action.resubscribed": "",
//           "message.action.subscribing": "",
//           "message.action.unsubscribed": ""
//         }
//       },
//       allowLocalhostAsSecureOrigin: true,
//     });

    
//   }, []);
//   return null;
// }