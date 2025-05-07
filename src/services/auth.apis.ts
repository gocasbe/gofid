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
interface AuthResponse {
  user: {
    id: string;
    nom: string;
    prenom: string;
    email: string;
    telephone?: string;
    type_utilisateur: 'CLIENT' | 'ADMIN' | 'SUPER_ADMIN';
    photo_profil?: string;
    actif: boolean;
    createdAt: string;
    updatedAt: string;
  };
}
// 🔐 Connexion
export const useLogin = () => {
  return useMutation({
    mutationFn: (data: LoginPayload) =>
      axios.post(`${API_URL}/api/auth/login`, data),
  });
};
// 🧾 Inscription
export const useRegister = () => {
  return useMutation({
    mutationFn: (data: RegisterPayload) =>
      axios.post(`${API_URL}/api/auth/register`, data),
  });
};
// 🚪 Déconnexion
export const useLogout = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => axios.post(`${API_URL}/api/auth/logout`, axiosConfig()),
    onSuccess: () => {
      queryClient.clear();
      localStorage.removeItem('authToken');
    }
  });
};
// 👤 Récupérer l'utilisateur connecté
export const useAuth = () => {
  return useMutation({
    mutationFn: () =>
      axios.get<AuthResponse>(`${API_URL}/api/auth/me`, axiosConfig()),
  });
};






// import { useMutation, useQueryClient } from '@tanstack/react-query';
// import axios from 'axios';
// import { API_URL, axiosConfig } from '@/lib/axios-config';

// interface LoginPayload {
//   email: string;
//   mot_de_passe: string;
// }

// interface RegisterPayload {
//   nom: string;
//   prenom: string;
//   email: string;
//   mot_de_passe: string;
//   telephone?: string;
//   type_utilisateur?: 'CLIENT' | 'ADMIN' | 'SUPER_ADMIN';
// }

// interface AuthResponse {
//   user: {
//     id: string;
//     nom: string;
//     prenom: string;
//     email: string;
//     telephone?: string;
//     type_utilisateur: 'CLIENT' | 'ADMIN' | 'SUPER_ADMIN';
//     photo_profil?: string;
//     actif: boolean;
//     createdAt: string;
//     updatedAt: string;
//   };
// }

// // 🔐 Connexion
// export const useLogin = () => {
//   return useMutation({
//     mutationFn: (data: LoginPayload) =>
//       axios.post<AuthResponse>(`${API_URL}/api/auth/login`, data),
//   });
// };

// // 🧾 Inscription
// export const useRegister = () => {
//   return useMutation({
//     mutationFn: (data: RegisterPayload) =>
//       axios.post<AuthResponse>(`${API_URL}/api/auth/register`, data),
//   });
// };

// // 🚪 Déconnexion
// export const useLogout = () => {
//   const queryClient = useQueryClient();
//   return useMutation({
//     mutationFn: () =>
//       axios.post(`${API_URL}/api/auth/logout`, {}, axiosConfig()),
//     onSuccess: () => {
//       queryClient.clear();
//       localStorage.removeItem('authToken');
//     },
//   });
// };

// // 👤 Récupérer l'utilisateur connecté
// export const useAuth = () => {
//   return useMutation({
//     mutationFn: () =>
//       axios.post<AuthResponse>(`${API_URL}/api/auth/me`, {}, axiosConfig()),
//   });
// };
