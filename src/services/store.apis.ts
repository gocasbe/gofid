/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { Store, StoreCreateDTO } from '@/types/types.interface';
import { API_URL, axiosConfig } from '@/lib/axios-config';

export const useStores = () => {
  const { toast } = useToast();

   return useQuery<Store[], Error, Store[], ['stores']>({
    queryKey: ['stores'],
    queryFn: async () => {
      try {
        const response = await axios.get<Store[]>(`${API_URL}/api/stores`, axiosConfig());
        return response.data;
      } catch (error: any) {
        const errorMessage = error.response?.data?.message || 'Failed to fetch stores';
        toast({
          variant: 'destructive',
          title: 'Erreur de récupération',
          description: errorMessage,
        });
        if (!error.response) {
          toast({
            variant: 'destructive',
            title: 'Connection Error',
            description: 'Could not connect to stores service',
          });
        }
        throw error;
      }
    },
    // onError: () => {
    //     toast({
    //       variant: 'destructive',
    //       title: 'Connection Error',
    //       description: 'Could not connect to stores service',
    //     });
    // },
  });
};

export const useStoreById = (id: string | undefined) => {
  const { toast } = useToast();

  return useQuery<Store>({
    queryKey: ['store', id],
    queryFn: async () => {
      try {
        const response = await axios.get<Store>(`${API_URL}/api/stores/${id}`, axiosConfig());
        return response.data;
      } catch (error: any) {
        const errorMessage = error.response?.data?.message || `Failed to fetch store with ID ${id}`;
        toast({
          variant: 'destructive',
          title: 'Error',
          description: errorMessage,
        });
        throw error;
      }
    },
    enabled: !!id,
  });
};

export const useCreateStore = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const router = useRouter();

  return useMutation({
    mutationFn: async (data: StoreCreateDTO) => {
      try {
        const response = await axios.post<Store>(`${API_URL}/api/stores`, data, axiosConfig());
        return response.data;
      } catch (error: any) {
        const errorMessage = error.response?.data?.message || 'Failed to create store';
        toast({
          variant: 'destructive',
          title: 'Error',
          description: errorMessage,
        });
        throw error;
      }
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['stores'] });
      toast({
        variant: 'default',
        title: 'Success',
        description: 'Store created successfully',
        className: 'bg-green-500 text-white',
      });
      router.push(`/stores/${data.id}`);
    },
  });
};

export const useUpdateStore = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<StoreCreateDTO> }) => {
      try {
        const response = await axios.put<Store>(`${API_URL}/api/stores/${id}`, data, axiosConfig());
        return response.data;
      } catch (error: any) {
        const errorMessage = error.response?.data?.message || 'Failed to update store';
        toast({
          variant: 'destructive',
          title: 'Error',
          description: errorMessage,
        });
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stores'] });
      toast({
        variant: 'default',
        title: 'Success',
        description: 'Store updated successfully',
        className: 'bg-green-500 text-white',
      });
    },
  });
};

export const useDeleteStore = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const router = useRouter();

  return useMutation({
    mutationFn: async (id: string) => {
      try {
        await axios.delete(`${API_URL}/api/stores/${id}`, axiosConfig());
      } catch (error: any) {
        const errorMessage = error.response?.data?.message || 'Failed to delete store';
        toast({
          variant: 'destructive',
          title: 'Error',
          description: errorMessage,
        });
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stores'] });
      toast({
        variant: 'default',
        title: 'Success',
        description: 'Store deleted successfully',
        className: 'bg-green-500 text-white',
      });
      router.push('/stores');
    },
  });
};

export const useAdminStores = (userId: string | undefined) => {
  return useQuery<Store[]>({
    queryKey: ['stores', 'user', userId],
    queryFn: async () => {
      const res = await axios.get(
        `${API_URL}/api/stores/user/${userId}`, axiosConfig()
      );
      return res.data;
    },
    //enabled: !!userId // La requête ne s'exécute que si userId est défini
  });
};
export const useAdminStores2 = (userId: number) => {
  const { toast } = useToast();

  return useQuery<Store, Error,  ['stores']>({
    queryKey: ["stores"],
    queryFn: async () => {
      try {
        const response = await axios.get<Store>(
            `${API_URL}/api/stores/user/${userId}`, axiosConfig()
          );
        return response.data;
      } catch (error: any) {
        const errorMessage = error.response?.data?.message || 'Failed to fetch admin stores';
        toast({
          variant: 'destructive',
          title: 'Error',
          description: errorMessage,
        });
        throw error;
      }
    },
  });
};