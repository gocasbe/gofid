import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { API_URL, axiosConfig } from '@/lib/axios-config';

// Types de réponse (adapter selon la réponse backend)
export interface AdminDashboardStats {
  totalClients: number;
  totalPointsGiven: number;
  totalPointsUsed: number;
  totalTransactions: number;
  pointsAvailable: number;
  repartition: any; // Replace 'any' with a more specific type if known
  topClients: any;  // Replace 'any' with a more specific type if known
  totalRewardsGiven: number;
}

export interface MonthlyTransactionData {
  id: string;
  client_id: string;
  date: string;
  created_at: string;
  magasin: string;
  magasin_logo: string | null;
  points: string; // e.g. "+10" or "-5"
  type_transaction: string;
  description: string;
  utilisateur: {
    nom: string;
    prenom: string;
    email: string;
  } | null;
}

export const useAdminDashboardStats = () => {
  return useQuery<AdminDashboardStats>({
    queryKey: ['admin-dashboard-stats'],
    queryFn: async () => {
      try {
        const res = await axios.get(`${API_URL}/api/adminStat/dashboard`, axiosConfig());
        console.log("Statistique: ",res.data);
        return res.data ;
      } catch (error: any) {
        // You can customize this error handling as needed
        // For now, throw a more descriptive error for React Query
        throw new Error(
          error?.response?.data?.message ||
          'Erreur lors de la récupération des statistiques du dashboard administrateur.'
        );
      }
    },
  });
};

export const useMonthlyTransactions = (storeId: string | number | undefined) => {
  return useQuery<MonthlyTransactionData[]>({
    queryKey: ['admin-transactions', storeId],
    queryFn: async () => {
      if (!storeId) throw new Error('storeId requis');
      const res = await axios.get(`${API_URL}/api/transactions/store/${storeId}/transactions`, axiosConfig());
      console.log("Transaction: ",res.data);
      return res.data.data;
    },
    enabled: !!storeId,
  });
};
