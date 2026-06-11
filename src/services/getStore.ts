/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios, { AxiosError } from 'axios';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { Store, StoreCreateDTO } from '@/types/types.interface';
import { API_URL, axiosConfig } from '@/lib/axios-config';

// Types spécifiques pour les réponses API
interface ApiResponse<T> {
  message: string;
  data?: T;
  store?: T;
  error?: string;
}

// Clés de query constantes
const QUERY_KEYS = {
  stores: ['stores'] as const,
  store: (id: string) => ['store', id] as const,
  adminStores: (userId: string) => ['stores', 'admin', userId] as const,
};

// export const getUserStores2 = async (): Promise<Store[]> => {
//   const userId = getUserId();
//   if (!userId) {
//     throw new Error('User ID is not available');
//   }else{
//     console.log('User ID:', userId);
//   }
//   try {
//     const response = await axios.get(`${API_URL}/api/stores/user/${userId}`, axiosConfig());
//     return response.data;
//   } catch (error) {
//     console.error('Erreur lors de la récupération des magasins:', error);
//     throw error;
//   }
// };

export const getUserStores = async (userId: string): Promise<Store[]> => {

  const options = {
    method: 'GET',
    url: `${API_URL}/api/stores/user/${userId}`,
    ...axiosConfig()
  };

  try {
    const response = await axios.request(options);
    // console.log(response.data);
    return response.data;
  } catch (error) {
    console.error(error);
    throw error;
  }
};

/**
 * Hook pour récupérer tous les magasins
 */
export const useStores = () => {
  return useQuery<Store[], AxiosError>({
    queryKey: QUERY_KEYS.stores,
    queryFn: async () => {
      try {
        const response = await axios.get<ApiResponse<Store[]>>(`${API_URL}/api/stores`, axiosConfig());
        return response.data.data || [];
      } catch (error) {
        const axiosError = error as AxiosError<ApiResponse<null>>;
        const errorMessage = axiosError.response?.data?.message || 'Erreur lors de la récupération des magasins';
        toast.error('Erreur de récupération', {
          description: errorMessage,
          duration: 5000,
          position: 'top-right',
        });
        throw error;
      }
    },
  });
};

/**
 * Hook pour récupérer un magasin par son ID
 */
export const useStoreById = (id: string | undefined) => {
  return useQuery<Store, AxiosError>({
    queryKey: QUERY_KEYS.store(id || ''),
    queryFn: async () => {
      try {
        const response = await axios.get<ApiResponse<Store>>(`${API_URL}/api/stores/${id}`, axiosConfig());
        return (response.data.store || response.data.data) as Store;
      } catch (error) {
        const axiosError = error as AxiosError<ApiResponse<null>>;
        const errorMessage = axiosError.response?.data?.message || `Erreur lors de la récupération du magasin ${id}`;
        toast.error('Erreur', {
          description: errorMessage,
          duration: 5000,
          position: 'top-right',
        });
        throw error;
      }
    },
    enabled: !!id,
  });
};

/**
 * Hook pour créer un nouveau magasin
 */
export const useCreateStore = () => {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation<Store, AxiosError, StoreCreateDTO>({
    mutationFn: async (data) => {
      try {
        const response = await axios.post<ApiResponse<Store>>(`${API_URL}/api/stores`, data, axiosConfig());
        return response.data.data as Store;
      } catch (error) {
        const axiosError = error as AxiosError<ApiResponse<null>>;
        const errorMessage = axiosError.response?.data?.message || 'Erreur lors de la création du magasin';
        toast.error('Erreur', {
          description: errorMessage,
          duration: 5000,
          position: 'top-right',
        });
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.stores });
      toast.success('Succès', {
        description: 'Magasin créé avec succès',
        duration: 3000,
        position: 'top-right',
        icon: '✅',
      });
    },
  });
};

/**
 * Hook pour mettre à jour un magasin
 */
export const useUpdateStore = () => {
  const queryClient = useQueryClient();

  return useMutation<Store, AxiosError, { id: string; data: Partial<StoreCreateDTO> }>({
    mutationFn: async ({ id, data }) => {
      try {
        const response = await axios.put<ApiResponse<Store>>(`${API_URL}/api/stores/${id}`, data, axiosConfig());
        return (response.data.store || response.data.data) as Store;
      } catch (error) {
        const axiosError = error as AxiosError<ApiResponse<null>>;
        const errorMessage = axiosError.response?.data?.message || 'Erreur lors de la mise à jour du magasin';
        toast.error('Erreur', {
          description: errorMessage,
          duration: 5000,
          position: 'top-right',
        });
        throw error;
      }
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.stores });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.store(variables.id) });
      toast.success('Succès', {
        description: 'Magasin mis à jour avec succès',
        duration: 3000,
        position: 'top-right',
        icon: '✅',
      });
    },
  });
};

/**
 * Hook pour supprimer un magasin
 */
export const useDeleteStore = () => {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation<void, AxiosError, string>({
    mutationFn: async (id) => {
      try {
        await axios.delete(`${API_URL}/api/stores/${id}`, axiosConfig());
      } catch (error) {
        const axiosError = error as AxiosError<ApiResponse<null>>;
        const errorMessage = axiosError.response?.data?.message || 'Erreur lors de la suppression du magasin';
        toast.error('Erreur', {
          description: errorMessage,
          duration: 5000,
          position: 'top-right',
        });
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.stores });
      toast.success('Succès', {
        description: 'Magasin supprimé avec succès',
        duration: 3000,
        position: 'top-right',
        icon: '✅',
      });
      router.push('/admin/magasin');
    },
  });
};

/**
 * Hook pour récupérer les magasins d'un administrateur
 */
export const useAdminStores = (userId: string | undefined) => {
  return useQuery<Store[], AxiosError>({
    queryKey: QUERY_KEYS.adminStores(userId || ''),
    queryFn: async () => {
      try {
        const response = await axios.get<Store[]>(
          `${API_URL}/api/stores/user/${userId}`,
          axiosConfig()
        );
        return response.data;
      } catch (error) {
        const axiosError = error as AxiosError<{ message: string }>;
        const errorMessage = axiosError.response?.data?.message || 'Erreur lors de la récupération des magasins';
        toast.error('Erreur', {
          description: errorMessage,
          duration: 5000,
          position: 'top-right',
        });
        throw error;
      }
    },
    enabled: !!userId,
  });
};
