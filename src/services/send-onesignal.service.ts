// const axios = require('axios');

// const ONESIGNAL_APP_ID = process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID;
// const ONESIGNAL_API_KEY = process.env.ONESIGNAL_API_KEY;

// const sendOneSignalNotification = async (playerId: string, title: string, message: string, url : string) => {
//   try {
//     const response = await axios.post(
//       'https://onesignal.com/api/v1/notifications',
//       {
//         app_id: ONESIGNAL_APP_ID,
//         include_player_ids: [playerId],
//         headings: { fr: title },
//         contents: { fr: message },
//         url: url
//       },
//       {
//         headers: {
//           Authorization: `Basic ${ONESIGNAL_API_KEY}`,
//           'Content-Type': 'application/json',
//         },
//       }
//     );
//     return response.data;
//   } catch (error: unknown) {
//     if (error instanceof Error) {
//       console.error('Erreur lors de l\'envoi de la notification OneSignal:', error.message);
//     } else if (typeof error === 'object' && error !== null && 'response' in error) {
//       const axiosError = error as { response?: { data: unknown } };
//       console.error('Erreur lors de l\'envoi de la notification OneSignal:', axiosError.response?.data);
//     } else {
//       console.error('Erreur lors de l\'envoi de la notification OneSignal:', error);
//     }
//     throw error;
//   }
// };

// module.exports = {
//   sendOneSignalNotification
// };