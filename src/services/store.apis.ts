/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { Store, StoreCreateDTO } from '@/types/types.interface';
import { API_URL, axiosConfig } from '@/lib/axios-config';

export const useStores = () => {
  return useQuery<Store[], Error, Store[], ['stores']>({
    queryKey: ['stores'],
    queryFn: async () => {
      try {
        const response = await axios.get<Store[]>(`${API_URL}/api/stores`, axiosConfig());
        return response.data;
      } catch (error: any) {
        const errorMessage = error.response?.data?.message || 'Failed to fetch stores';
        toast.error('Erreur de récupération', {
          description: errorMessage,
          duration: 5000,
          position: 'top-right',
        });
        if (!error.response) {
          toast.error('Connection Error', {
            description: 'Could not connect to stores service',
            duration: 5000,
            position: 'top-right',
          });
        }
        throw error;
      }
    },
  });
};

export const useStoreById = (id: string | undefined) => {
  return useQuery<Store>({
    queryKey: ['store', id],
    queryFn: async () => {
      try {
        const response = await axios.get<Store>(`${API_URL}/api/stores/${id}`, axiosConfig());
        return response.data;
      } catch (error: any) {
        const errorMessage = error.response?.data?.message || `Failed to fetch store with ID ${id}`;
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

export const useCreateStore = () => {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: async (data: StoreCreateDTO) => {
      try {
        const response = await axios.post<Store>(`${API_URL}/api/stores`, data, axiosConfig());
        return response.data;
      } catch (error: any) {
        const errorMessage = error.response?.data?.message || 'Failed to create store';
        toast.error('Erreur', {
          description: errorMessage,
          duration: 5000,
          position: 'top-right',
        });
        throw error;
      }
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['stores'] });
      toast.success('Succès', {
        description: 'Store created successfully',
        duration: 3000,
        position: 'top-right',
        icon: '✅',
      });
      router.push(`/stores/${data.id}`);
    },
  });
};

export const useUpdateStore = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<StoreCreateDTO> }) => {
      try {
        const response = await axios.put<Store>(`${API_URL}/api/stores/${id}`, data, axiosConfig());
        return response.data;
      } catch (error: any) {
        const errorMessage = error.response?.data?.message || 'Failed to update store';
        toast.error('Erreur', {
          description: errorMessage,
          duration: 5000,
          position: 'top-right',
        });
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stores'] });
      toast.success('Succès', {
        description: 'Store updated successfully',
        duration: 3000,
        position: 'top-right',
        icon: '✅',
      });
    },
  });
};

export const useDeleteStore = () => {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: async (id: string) => {
      try {
        await axios.delete(`${API_URL}/api/stores/${id}`, axiosConfig());
      } catch (error: any) {
        const errorMessage = error.response?.data?.message || 'Failed to delete store';
        toast.error('Erreur', {
          description: errorMessage,
          duration: 5000,
          position: 'top-right',
        });
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stores'] });
      toast.success('Succès', {
        description: 'Store deleted successfully',
        duration: 3000,
        position: 'top-right',
        icon: '✅',
      });
      router.push('/stores');
    },
  });
};

export const useAdminStores = (userId: string | undefined) => {
  return useQuery<Store[]>({
    queryKey: ['stores', 'user', userId],
    queryFn: async () => {
      try {
        const res = await axios.get(`${API_URL}/api/stores/user/${userId}`, axiosConfig());
        return res.data;
      } catch (error: any) {
        const errorMessage = error.response?.data?.message || 'Failed to fetch admin stores';
        toast.error('Erreur', {
          description: errorMessage,
          duration: 5000,
          position: 'top-right',
        });
        throw error;
      }
    },
  });
};

export const useAdminStores2 = (userId: number) => {
  return useQuery<Store, Error, ['stores']>({
    queryKey: ['stores'],
    queryFn: async () => {
      try {
        const response = await axios.get<Store>(
          `${API_URL}/api/stores/user/${userId}`,
          axiosConfig()
        );
        return response.data;
      } catch (error: any) {
        const errorMessage = error.response?.data?.message || 'Failed to fetch admin stores';
        toast.error('Erreur', {
          description: errorMessage,
          duration: 5000,
          position: 'top-right',
        });
        throw error;
      }
    },
  });
};
