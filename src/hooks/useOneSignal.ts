// // src/hooks/useOneSignal.ts

// 'use client';

// import { useEffect } from "react";

// export const useOneSignal = () => {
//   useEffect(() => {
//     if (typeof window !== "undefined" && window.OneSignal) {
//       window.OneSignal.push(() => {
//         window.OneSignal?.getUserId((playerId) => {
//           if (playerId) {
//             console.log(" OneSignal Player ID :", playerId);
//             // Tu peux envoyer ce playerId à ton backend ici
//           } else {
//             console.warn("Aucun Player ID détecté");
//           }
//         });
//       });
//     } else {
//       console.warn("OneSignal non disponible sur window");
//     }
//   }, []);
// };
