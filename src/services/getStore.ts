import axios from 'axios';
import { Store } from '@/types/types.interface';
import {API_URL, getUserId, axiosConfig } from '@/lib/axios-config';

export const getUserStores2 = async (): Promise<Store[]> => {
  const userId = getUserId();
  if (!userId) {
    throw new Error('User ID is not available');
  }else{
    console.log('User ID:', userId);
  }
  try {
    const response = await axios.get(`${API_URL}/api/stores/user/${userId}`, axiosConfig());
    return response.data;
  } catch (error) {
    console.error('Erreur lors de la récupération des magasins:', error);
    throw error;
  }
};

export const getUserStores = async (): Promise<Store[]> => {
  const options = {
    method: 'GET',
    url: `${API_URL}/api/stores/user/7`,
    ...axiosConfig()
  };

  try {
    const response = await axios.request(options);
    // console.log(response.data);
    return response.data;
  } catch (error) {
    console.error(error);
    throw error;
  }
};