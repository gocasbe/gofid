import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { Notification } from '@/types/types.interface';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const useUserNotifications = (userId: string | undefined) => {
  return useQuery<Notification[]>({
    queryKey: ['notifications', 'user', userId],
    queryFn: async () => {
      const response = await axios.get(
        `${API_URL}/api/notifications/user/${userId}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('authToken')}`,
          },
        }
      );
      return response.data;
    },
    enabled: !!userId, // La requête ne s'exécute que si userId est défini
    refetchInterval: 30000, // Rafraîchit toutes les 30 secondes
  });
};