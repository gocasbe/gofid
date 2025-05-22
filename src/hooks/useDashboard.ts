import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { API_URL, axiosConfig } from '@/lib/axios-config';

// Types
interface DashboardStats {
  totalClients: number;
  pointsDistribues: number;
  transactions: number;
  chiffreAffaires: number;
}

interface Transaction {
  id: string;
  client: string;
  magasin: string;
  points: number;
  type: string;
  date: string;
  statut: string;
}

interface TopClient {
  id: string;
  nom: string;
  niveau: string;
  points: number;
  transactions: number;
  derniereActivite: string;
}

interface Store {
  id: string;
  nom: string;
  adresse: string;
  performance: number;
  clients: number;
  points: number;
  chiffreAffaires: number;
}

// Clés de query
const QUERY_KEYS = {
  dashboardStats: ['dashboard', 'stats'],
  recentTransactions: ['dashboard', 'transactions'],
  topClients: ['dashboard', 'top-clients'],
  storePerformance: ['dashboard', 'store-performance'],
};

// Hooks
export const useDashboardStats = () => {
  return useQuery<DashboardStats>({
    queryKey: QUERY_KEYS.dashboardStats,
    queryFn: async () => {
      const response = await axios.get(`${API_URL}/api/dashboard/stats`, axiosConfig());
      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useRecentTransactions = () => {
  return useQuery<Transaction[]>({
    queryKey: QUERY_KEYS.recentTransactions,
    queryFn: async () => {
      const response = await axios.get(`${API_URL}/api/dashboard/transactions`, axiosConfig());
      return response.data;
    },
    staleTime: 1 * 60 * 1000, // 1 minute
  });
};

export const useTopClients = () => {
  return useQuery<TopClient[]>({
    queryKey: QUERY_KEYS.topClients,
    queryFn: async () => {
      const response = await axios.get(`${API_URL}/api/dashboard/top-clients`, axiosConfig());
      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useStorePerformance = () => {
  return useQuery<Store[]>({
    queryKey: QUERY_KEYS.storePerformance,
    queryFn: async () => {
      const response = await axios.get(`${API_URL}/api/dashboard/store-performance`, axiosConfig());
      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}; 