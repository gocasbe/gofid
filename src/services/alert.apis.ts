import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  Notification,
  CreateNotificationPayload,
  UpdateNotificationStatusPayload,
  NotificationResponse,
  NotificationsResponse,
} from "@/types/types.interface";
import { API_URL, axiosConfig } from "@/lib/axios-config";

//const API_URL = process.env.BACKEND_URL;

// Hook pour récupérer les notifications d'un utilisateur
export const useUserNotifications = () => {
  return useQuery<NotificationsResponse>({
    queryKey: ["notifications", "user"],
    queryFn: async () => {
      try {
        const res = await axios.get(
          `${API_URL}/api/notifications/user`,
          axiosConfig()
        );
        return res.data;
      } catch (error) {
        console.error("Erreur lors de la récupération des notifications utilisateur :", error);
        throw error;
      }
    },
  });
};

// Hook pour marquer une notification comme lue
export const useUpdateNotificationStatus = () => {
  const queryClient = useQueryClient();

  return useMutation<
    NotificationResponse,
    Error,
    UpdateNotificationStatusPayload
  >({
    mutationFn: async ({ id, lue }) => {
      const res = await axios.put(
        `${API_URL}/api/notifications/${id}/status`,
          { lue },
          axiosConfig()
      );
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
};


// mark all read


// Hook pour supprimer une notification
export const useDeleteNotification = () => {
  const queryClient = useQueryClient();

  return useMutation<void, Error, number>({
    mutationFn: async (id) => {
      await axios.delete(`${API_URL}/api/notifications/${id}`, axiosConfig());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
};


