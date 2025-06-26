import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { axiosConfig, User, UpdateUserInfoPayload, UpdatePasswordPayload } from '../types/types.interface';

import { API_URL } from '../lib/axios-config'; // Assurez-vous que le chemin est correct


export const useAllUsers = () => {
  return useQuery<User[]>({
    queryKey: ['users'],
    queryFn: async () => {
      const res = await axios.get(`${API_URL}/api/users`, axiosConfig());
      // Assurez-vous que la réponse contient bien un tableau
      return res.data?.users || res.data || []; // Adaptez selon la structure de votre API
    }
  });
};

export const useUserById = (id: string | undefined) => {
  return useQuery<User>({
    queryKey: ['user', id],
    queryFn: async () => {
      const res = await axios.get(`${API_URL}/api/users/${id}`, axiosConfig());
      return res.data;
    },
   enabled: !!id
  });
};

export const useAdminInfoById = (id: string | undefined) => {
  return useQuery<User>({
    queryKey: ['admin-info', id],
    queryFn: async () => {
      if (!id) throw new Error('ID requis');
      const res = await axios.get(`${API_URL}/api/users/${id}/phone-email`, axiosConfig());
      return res.data;
    },
    enabled: !!id
  });
};
export const useUpdateUserInfo = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, userData }: UpdateUserInfoPayload) =>
      axios.put(`${API_URL}/api/users/${id}/update-info`, userData, axiosConfig()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
    }
  });
};

export const useUpdatePassword = () => {
  return useMutation({
    // passwordData doit contenir { ancien_mot_de_passe, nouveau_mot_de_passe }
    mutationFn: async ({ id, ancien_mot_de_passe, nouveau_mot_de_passe }: { id: string | number, ancien_mot_de_passe: string, nouveau_mot_de_passe: string }) => {
      const payload = {
        ancien_mot_de_passe,
        nouveau_mot_de_passe
      };
      const res = await axios.put(`${API_URL}/api/users/${id}/password`, payload, axiosConfig());
      return res.data;
    }
  });
};

export const useUserTransactionCount = (id: string | undefined) => {
  return useQuery<number>({
    queryKey: ['user', id, 'transactions'],
    queryFn: async () => {
      const res = await axios.get(`${API_URL}/api/users/${id}/number_transactions`, axiosConfig());
      return res.data;
    },
    enabled: !!id
  });
};

export const useUserPoints = (id: string | undefined) => {
  return useQuery<number>({
    queryKey: ['user', id, 'points'],
    queryFn: async () => {
      const res = await axios.get(`${API_URL}/api/users/${id}/points`, axiosConfig());
      return res.data;
    },
    enabled: !!id
  });
};

type TransactionHistoryItem = {
  // Define the properties based on your API response, for example:
  id: string;
  date: string;
  amount: number;
  description: string;
  // Add other fields as needed
};

export const useTransactionHistory = (id: string | null) => {
  return useQuery<TransactionHistoryItem[]>({
    queryKey: ['user', id, 'history'],
    queryFn: async () => {
      const res = await axios.get(`${API_URL}/api/users/history/${id}`, axiosConfig());
      return res.data;
    },
    enabled: !!id
  });
};


// interface UseTransactionsParams {
//     clientId: string;
//     magasinId?: string;
// }

// export const useTransactionHistory = ({ clientId, magasinId }: UseTransactionsParams) => {
//     return useQuery<TransactionResponse>({
//         queryKey: ['transactions', clientId, magasinId],
//         queryFn: async () => {
//             const params = new URLSearchParams();
//             if (magasinId) {
//                 params.append('magasin_id', magasinId);
//             }

//             const response = await axios.get(
//                 `${API_URL}/api/transactions/history/${clientId}?${params}`,
//                 {
//                     headers: {
//                         Authorization: `Bearer ${localStorage.getItem('token')}`
//                     }
//                 }
//             );
//             return response.data;
//         },
//         enabled: !!clientId
//     });
// };