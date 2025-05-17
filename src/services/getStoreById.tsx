/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios, { AxiosError } from 'axios';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { Store, StoreCreateDTO } from '@/types/types.interface';
import { API_URL, axiosConfig } from '@/lib/axios-config';
import { useEffect, useState } from 'react';

// ... existing code ...

/**
 * Hook personnalisé pour récupérer les magasins d'un administrateur avec useEffect
 * @param adminId - L'ID de l'administrateur
 * @returns Un objet contenant les magasins, l'état de chargement et les erreurs
 */
export const useAdminStoresEffect = (adminId: string | undefined) => {
  const [stores, setStores] = useState<Store[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStores = async () => {
      if (!adminId) {
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);
        
        const response = await axios.get<Store[]>(
          `${API_URL}/api/stores/user/${adminId}`,
          axiosConfig()
        );

        setStores(response.data || []);
      } catch (error) {
        const axiosError = error as AxiosError<{message?: string}>;
        const errorMessage = axiosError.response?.data?.message || 'Erreur lors de la récupération des magasins';
        setError(errorMessage);
        toast.error('Erreur de récupération', {
          description: errorMessage,
          duration: 5000,
          position: 'top-right',
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchStores();
  }, [adminId]); // Dépendance à adminId pour relancer l'effet si l'ID change

  return { stores, isLoading, error };
};

// ... rest of the existing code ...