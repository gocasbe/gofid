import OneSignal from 'react-onesignal';
import { API_URL } from '@/types/types.interface';
import 'axios'
import { axiosConfig } from '@/lib/axios-config';
const ONESIGNAL_APP_ID = process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID;

export const initializeOneSignal = async () => {
  try {
    await OneSignal.init({
      appId: ONESIGNAL_APP_ID,
      allowLocalhostAsSecureOrigin: true,
      notifyButton: {
        enable: true,
      },
    });

    // Obtenir le player ID
    const deviceState = await OneSignal.getDeviceState();
    if (deviceState?.userId) {
      // Envoyer le player ID au backend
      await updateOneSignalPlayerId(deviceState.userId);
    }

    // Écouter les changements de player ID
    OneSignal.addListener('subscriptionChange', async (isSubscribed) => {
      if (isSubscribed) {
        const deviceState = await OneSignal.getDeviceState();
        if (deviceState?.userId) {
          await updateOneSignalPlayerId(deviceState.userId);
        }
      }
    });
  } catch (error) {
    console.error('Erreur lors de l\'initialisation de OneSignal:', error);
  }
};

const updateOneSignalPlayerId = async (playerId) => {
  try {
    const response = await axios.put(`${API_URL}/api/users/updade-player-id`, 
      { onesignal_player_id: playerId },axiosConfig()
    );

    if (!response.ok) {
      throw new Error('Erreur lors de la mise à jour du player ID');
    }
  } catch (error) {
    console.error('Erreur lors de la mise à jour du player ID:', error);
  }
};