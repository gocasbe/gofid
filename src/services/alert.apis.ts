import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import {
  Notification,
  UpdateNotificationStatusPayload,
  NotificationResponse,
} from "@/types/types.interface";
import { API_URL, axiosConfig } from "@/lib/axios-config";
import { getToken } from "@/lib/session";

//const API_URL = process.env.BACKEND_URL;

// Hook pour récupérer les notifications d'un utilisateur
export const useUserNotifications = () => {
  const hasToken = Boolean(getToken());

  return useQuery<Notification[]>({
    queryKey: ["notifications", "user"],
    queryFn: async () => {
      if (!getToken()) {
        return [];
      }

      try {
        const res = await axios.get(
          `${API_URL}/api/notifications/user`,
          axiosConfig()
        );
        return Array.isArray(res.data)
          ? res.data
          : Array.isArray(res.data?.notifications)
            ? res.data.notifications
            : [];
      } catch (error) {
        console.error("Erreur lors de la récupération des notifications utilisateur :", error);
        throw error;
      }
    },
    enabled: hasToken,
    refetchInterval: 30000,
    retry: false,
  });
};

export const useUnreadNotificationCount = () => {
  const hasToken = Boolean(getToken());

  return useQuery<{ unread: number }>({
    queryKey: ["notifications", "user", "unread-count"],
    queryFn: async () => {
      if (!getToken()) {
        return { unread: 0 };
      }

      const res = await axios.get(
        `${API_URL}/api/notifications/user/unread-count`,
        axiosConfig()
      );
      return { unread: Number(res.data?.unread || 0) };
    },
    enabled: hasToken,
    refetchInterval: 30000,
    retry: false,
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

export const useMarkAllNotificationsAsRead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const res = await axios.patch(
        `${API_URL}/api/notifications/read-all`,
        {},
        axiosConfig()
      );
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
};
