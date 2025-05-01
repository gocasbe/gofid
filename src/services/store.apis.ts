import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Store, StoreCreateDTO } from '@/types/types.interface';
import { API_URL, axiosConfig } from '@/lib/axios-config';
import axios from 'axios';

export const useStores = () => {
  return useQuery<Store[]>({
    queryKey: ['stores'],
    queryFn: async () => {
      const res = await axios.get(`${API_URL}/stores`, axiosConfig());
      return res.data;
    }
  });
};

export const useStoreById = (id: string | undefined) => {
  return useQuery<Store>({
    queryKey: ['store', id],
    queryFn: async () => {
      const res = await axios.get(`${API_URL}/stores/${id}`, axiosConfig());
      return res.data;
    },
    enabled: !!id
  });
};

export const useCreateStore = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: StoreCreateDTO) =>
      axios.post(`${API_URL}/stores`, data, axiosConfig()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stores'] });
    }
  });
};