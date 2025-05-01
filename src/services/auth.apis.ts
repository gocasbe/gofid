import { useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { API_URL, axiosConfig } from '@/lib/axios-config';

interface LoginPayload {
  email: string;
  mot_de_passe: string;
}

interface RegisterPayload {
  nom: string;
  prenom: string;
  email: string;
  mot_de_passe: string;
  telephone?: string;
  type_utilisateur?: 'CLIENT' | 'ADMIN' | 'SUPER_ADMIN';
}

export const useLogin = () => {
  return useMutation({
    mutationFn: (data: LoginPayload) =>
      axios.post(`${API_URL}/auth/login`, data),
  });
};

export const useRegister = () => {
  return useMutation({
    mutationFn: (data: RegisterPayload) =>
      axios.post(`${API_URL}/auth/register`, data),
  });
};

export const useLogout = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => axios.post(`${API_URL}/auth/logout`, {}, axiosConfig()),
    onSuccess: () => {
      queryClient.clear();
      localStorage.removeItem('token');
    }
  });
};