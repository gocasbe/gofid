export const API_URL = process.env.BACKEND_URL;
// // Description: This file contains the configuration for axios requests, including the base URL and headers.
export const axiosConfig = () => {
  const token = localStorage.getItem('authToken');
  return {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  };
};

// export const userId = localStorage.getItem('userId');

// src/lib/axios-config.ts

// ✅ URL de l'API
//export const API_URL = process.env.NEXT_PUBLIC_BACKEND_URL; // assurez-vous que c'est NEXT_PUBLIC_ si utilisé côté client

// ✅ Fonction pour retourner la config axios (headers dynamiques)
// export const getAxiosConfig = () => {
//   if (typeof window !== 'undefined') {
//     const token = localStorage.getItem('authToken');

//     return {
//       headers: {
//         'Authorization': token ? `Bearer ${token}` : '',
//         'Content-Type': 'application/json',
//       },
//     };
//   }

//   // Sinon (serveur), retourner des headers vides ou génériques
//   return {
//     headers: {
//       'Content-Type': 'application/json',
//     },
//   };
// };

// ✅ Fonction pour récupérer le userId côté client
export const getUserId = (): string | null => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('userId');
  }
  return null;
};
