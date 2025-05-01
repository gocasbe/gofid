import { useQuery } from '@tanstack/react-query';
import { LoyaltyProgram } from '@/types/types.interface';
import { API_URL, axiosConfig } from '@/lib/axios-config';
import axios from 'axios';

export const useLoyaltyPrograms = () => {
  return useQuery<LoyaltyProgram[]>({
    queryKey: ['loyalty-programs'],
    queryFn: async () => {
      const res = await axios.get(`${API_URL}/loyalty-programs`, axiosConfig());
      return res.data;
    }
  });
};

export const useLoyaltyProgramByStore = (storeId: string | undefined) => {
  return useQuery<LoyaltyProgram>({
    queryKey: ['loyalty-program', storeId],
    queryFn: async () => {
      const res = await axios.get(
        `${API_URL}/loyalty-programs/store/${storeId}`,
        axiosConfig()
      );
      return res.data;
    },
    enabled: !!storeId
  });
};
export const useLoyaltyProgramById = (id: string | undefined) => {
  return useQuery<LoyaltyProgram>({
    queryKey: ['loyalty-program', id],
    queryFn: async () => {
      const res = await axios.get(`${API_URL}/loyalty-programs/${id}`, axiosConfig());
      return res.data;
    },
    enabled: !!id
  });
};