/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */


import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { LoyaltyProgram, LoyaltyProgramCreateDTO } from '@/types/types.interface';
import axios from 'axios';
// import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { API_URL, axiosConfig } from '@/lib/axios-config';

type LoyaltyProgramUpdateDTO = Partial<LoyaltyProgramCreateDTO>

// Créer un programme de fidélité
// export const useCreateLoyaltyProgram = () => {
//   const queryClient = useQueryClient();
  // const { toast } = useToast();
//   const router = useRouter();

//   return useMutation({
//     mutationFn: async (data: LoyaltyProgramCreateDTO) => {
//       try {
//         const response = await axios.post<{ 
//           message: string; 
//           loyaltyProgram: LoyaltyProgram 
//         }>(
//           `${API_URL}/api/loyalty-programs`,
//           data,
//           axiosConfig()
//         );
//         return response.data;
//       } catch (error: any) {
//         const errorMessage = error.response?.data?.message || 'Échec de la création du programme';
//         toast({
//           variant: 'destructive',
//           title: 'Erreur',
//           description: errorMessage,
//         });
//         throw error;
//       }
//     },
//     onSuccess: (data) => {
//       queryClient.invalidateQueries({ queryKey: ['loyaltyPrograms'] });
//       toast({
//         variant: 'default',
//         title: 'Succès',
//         description: data.message,
//         className: 'bg-green-500 text-white',
//       });
//       router.push(`/loyalty-programs/${data.loyaltyProgram.id}`);
//     },
//   });
// };


export const useCreateLoyaltyProgram = (options?: {
  onSuccess?: (data: { message: string; loyaltyProgram: LoyaltyProgram }) => void;
  onError?: (error: unknown) => void;
}) => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (programData: LoyaltyProgramCreateDTO) => {
      const response = await axios.post<{
        message: string;
        loyaltyProgram: LoyaltyProgram;
      }>(`${API_URL}/api/loyalty-programs`, programData, axiosConfig());
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['loyaltyPrograms'] });
      options?.onSuccess?.(data);
    },
    onError: (error) => {
      options?.onError?.(error);
    },
  });
  return mutation;
};


// Mettre à jour un programme de fidélité
export const useUpdateLoyaltyProgram = () => {
  const queryClient = useQueryClient();
  // const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: LoyaltyProgramUpdateDTO }) => {
      try {
        const response = await axios.put<{ 
          message: string; 
          loyaltyProgram: LoyaltyProgram 
        }>(
          `${API_URL}/api/loyalty-programs/${id}`,
          data,
          axiosConfig()
        );
        return response.data;
      } catch (error: any) {
        const errorMessage = error.response?.data?.message || 'Échec de la mise à jour du programme';
        // toast({
        //   variant: 'destructive',
        //   title: 'Erreur',
        //   description: errorMessage,
        // });
        throw error;
      }
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['loyaltyPrograms'] });
      // toast({
      //   variant: 'default',
      //   title: 'Succès',
      //   description: data.message,
      //   className: 'bg-green-500 text-white',
      // });
    },
  });
};

// Supprimer un programme de fidélité
export const useDeleteLoyaltyProgram = () => {
  const queryClient = useQueryClient();
  // const { toast } = useToast();
  const router = useRouter();

  return useMutation({
    mutationFn: async (id: string) => {
      try {
        const response = await axios.delete<{ message: string }>(
          `${API_URL}/api/loyalty-programs/${id}`,
          axiosConfig()
        );
        return response.data;
      } catch (error: any) {
        const errorMessage = error.response?.data?.message || 'Échec de la suppression du programme';
        // toast({
        //   variant: 'destructive',
        //   title: 'Erreur',
        //   description: errorMessage,
        // });
        throw error;
      }
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['loyaltyPrograms'] });
      // toast({
      //   variant: 'default',
      //   title: 'Succès',
      //   description: data.message,
      //   className: 'bg-green-500 text-white',
      // });
      router.push('/loyalty-programs');
    },
  });
};

// Récupérer tous les programmes de fidélité
export const useAllLoyaltyPrograms = () => {
  // const { toast } = useToast();

  return useQuery<LoyaltyProgram[]>({
    queryKey: ['loyaltyPrograms'],
    queryFn: async () => {
      try {
        const response = await axios.get<{ 
          message: string; 
          loyaltyPrograms: LoyaltyProgram[] 
        }>(
          `${API_URL}/api/loyalty-programs`,
          axiosConfig()
        );
        return response.data.loyaltyPrograms;
      } catch (error: any) {
        const errorMessage = error.response?.data?.message || 'Échec de la récupération des programmes';
        // toast({
        //   variant: 'destructive',
        //   title: 'Erreur',
        //   description: errorMessage,
        // });
        throw error;
      }
    },
  });
};

// Récupérer un programme par ID
export const useLoyaltyProgramById = (id: string | undefined) => {
  // const { toast } = useToast();

  return useQuery<LoyaltyProgram>({
    queryKey: ['loyaltyProgram', id],
    queryFn: async () => {
      try {
        const response = await axios.get<{ 
          message: string; 
          loyaltyProgram: LoyaltyProgram 
        }>(
          `${API_URL}/api/loyalty-programs/${id}`,
          axiosConfig()
        );
        return response.data.loyaltyProgram;
      } catch (error: any) {
        const errorMessage = error.response?.data?.message || 'Échec de la récupération du programme';
        // toast({
        //   variant: 'destructive',
        //   title: 'Erreur',
        //   description: errorMessage,
        // });
        throw error;
      }
    },
    enabled: !!id,
  });
};

// Récupérer le programme d'un magasin
export const useLoyaltyProgramByStoreId = (magasin_id: string) => {
  // const { toast } = useToast();

  return useQuery<LoyaltyProgram>({
    queryKey: ['loyaltyProgram', 'store', magasin_id],
    queryFn: async () => {
      try {
        const response = await axios.get<{ 
          message: string; 
          loyaltyProgram: LoyaltyProgram 
        }>(
          `${API_URL}/api/loyalty-programs/store/${magasin_id}`,
          axiosConfig()
        );
        return response.data.loyaltyProgram;
      } catch (error: any) {
        // Ne pas afficher d'erreur si c'est une 404 (magasin sans programme)
        if (error.response?.status !== 404) {
          const errorMessage = error.response?.data?.message || 'Échec de la récupération du programme';
          // toast({
          //   variant: 'destructive',
          //   title: 'Erreur',
          //   description: errorMessage,
          // });
        }
        throw error;
      }
    },
    enabled: !!magasin_id,
  });
};

// Récupérer les programmes actifs
export const useActiveLoyaltyPrograms = () => {
  // const { toast } = useToast();

  return useQuery<LoyaltyProgram[]>({
    queryKey: ['loyaltyPrograms', 'active'],
    queryFn: async () => {
      try {
        const response = await axios.get<{ 
          message: string; 
          loyaltyPrograms: LoyaltyProgram[] 
        }>(
          `${API_URL}/api/loyalty-programs/active`,
          axiosConfig()
        );
        return response.data.loyaltyPrograms;
      } catch (error: any) {
        const errorMessage = error.response?.data?.message || 'Échec de la récupération des programmes actifs';
        // toast({
        //   variant: 'destructive',
        //   title: 'Erreur',
        //   description: errorMessage,
        // });
        throw error;
      }
    },
  });
};