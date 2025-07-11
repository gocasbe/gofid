import axios from 'axios';
import { API_URL, axiosConfig } from '@/lib/axios-config';
import { PushSubscription, CreatePushSubscriptionPayload } from '@/types/types.interface';

export const pushSubscriptionApi = {
  // Sauvegarder une nouvelle subscription
  async saveSubscription(data: CreatePushSubscriptionPayload): Promise<PushSubscription> {
    const response = await axios.post(
      `${API_URL}/api/push-subscriptions`,
      data,
      axiosConfig()
    );
    return response.data;
  },

  // Récupérer les subscriptions d'un utilisateur
  async getUserSubscriptions(userId: number): Promise<PushSubscription[]> {
    const response = await axios.get(
      `${API_URL}/api/push-subscriptions/user/${userId}`,
      axiosConfig()
    );
    return response.data.subscriptions || response.data;
  },

  // Supprimer une subscription
  async deleteSubscription(subscriptionId: number): Promise<void> {
    await axios.delete(
      `${API_URL}/api/push-subscriptions/${subscriptionId}`,
      axiosConfig()
    );
  },

  // Désactiver une subscription (soft delete)
  async deactivateSubscription(subscriptionId: number): Promise<void> {
    await axios.patch(
      `${API_URL}/api/push-subscriptions/${subscriptionId}/deactivate`,
      {},
      axiosConfig()
    );
  },

  // Envoyer une notification à un utilisateur spécifique
  async sendNotificationToUser(userId: number, notification: {
    title: string;
    body: string;
    icon?: string;
    url?: string;
    data?: any;
  }): Promise<void> {
    await axios.post(
      `${API_URL}/api/push-subscriptions/send-notification`,
      {
        userId,
        notification
      },
      axiosConfig()
    );
  },

  // Envoyer une notification à tous les utilisateurs abonnés
  async sendNotificationToAll(notification: {
    title: string;
    body: string;
    icon?: string;
    url?: string;
    data?: any;
  }): Promise<void> {
    await axios.post(
      `${API_URL}/api/push-subscriptions/send-notification-all`,
      { notification },
      axiosConfig()
    );
  }
}; 