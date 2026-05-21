//"use client";

// Utiliser NEXT_PUBLIC_ pour que la variable soit accessible côté client
export const API_URL = process.env.NEXT_PUBLIC_BACKEND_URL

export const axiosConfig = () => {
  // Vérifier si nous sommes côté client
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('authToken');
    return {
      headers: {
        'Authorization': token ? `Bearer ${token}` : '',
        'Content-Type': 'application/json'
      },
      withCredentials: true
    };
  }
  
  // Configuration par défaut côté serveur
  return {
    headers: {
      'Content-Type': 'application/json'
    }
  };
};

// Fonction pour récupérer le userId côté client
export const getUserId = (): string | null => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('userId');
  }
  return null;
};
