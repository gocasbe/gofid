import axios from 'axios';
import { API_URL, axiosConfig } from '@/lib/axios-config';
// Configuration de base d'axios
const pointsApi = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur pour ajouter le token d'authentification
pointsApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Générer un QR code pour un client
export const generateClientQRCode = async (userId: any) => {
  try {
    const response = await pointsApi.get(`/points/qrcode/${userId}`);
    return response.data;
  } catch (error: unknown) {
    if (error instanceof Error) {
      throw error.message;
    }
    if (axios.isAxiosError(error) && error.response) {
      throw error.response.data;
    }
    throw 'An unknown error occurred';
  }
};

// Ajouter des points à un client via QR code
export const addPointsByQRCode = async (data: any) => {
  try {
    const response = await pointsApi.post('/points/add-by-qrcode', data);
    return response.data;
  } catch (error: unknown) {
    if (error instanceof Error) {
      throw error.message;
    }
    if (axios.isAxiosError(error) && error.response) {
      throw error.response.data;
    }
    throw 'An unknown error occurred';
  }
};

// Modifier une transaction de points
export const updatePointTransaction = async (transactionId: any, data: any) => {
  try {
    const response = await pointsApi.put(`/points/transaction/${transactionId}`, data);
    return response.data;
  } catch (error: unknown) {
    if (error instanceof Error) {
      throw error.message;
    }
    if (axios.isAxiosError(error) && error.response) {
      throw error.response.data;
    }
    throw 'An unknown error occurred';
  }
};

// Supprimer une transaction de points
export const deletePointTransaction = async (transactionId: any) => {
  try {
    const response = await pointsApi.delete(`/points/transaction/${transactionId}`);
    return response.data;
  } catch (error: unknown) {
    if (error instanceof Error) {
      throw error.message;
    }
    if (axios.isAxiosError(error) && error.response) {
      throw error.response.data;
    }
    throw 'An unknown error occurred';
  }
};

// Exemple d'utilisation des fonctions :

/*
// Générer un QR code
const generateQR = async () => {
  try {
    const result = await generateClientQRCode('user123');
    console.log('QR Code généré:', result);
  } catch (error) {
    console.error('Erreur:', error);
  }
};

// Ajouter des points
const addPoints = async () => {
  try {
    const data = {
      qrData: { userId: 'user123' },
      points: 100,
      magasin_id: 'store123',
      raison: 'Achat effectué'
    };
    const result = await addPointsByQRCode(data);
    console.log('Points ajoutés:', result);
  } catch (error) {
    console.error('Erreur:', error);
  }
};

// Modifier une transaction
const updateTransaction = async () => {
  try {
    const data = {
      points: 150,
      raison: 'Correction du montant'
    };
    const result = await updatePointTransaction('transaction123', data);
    console.log('Transaction modifiée:', result);
  } catch (error) {
    console.error('Erreur:', error);
  }
};

// Supprimer une transaction
const deleteTransaction = async () => {
  try {
    const result = await deletePointTransaction('transaction123');
    console.log('Transaction supprimée:', result);
  } catch (error) {
    console.error('Erreur:', error);
  }
};
*/ 