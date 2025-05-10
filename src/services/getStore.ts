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
    headers: {
      'User-Agent': 'insomnia/11.0.2',
      Authorization: 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6NywiZW1haWwiOiJhZG1pbi5tYWR1a2Euc3BAZ21haWwuY29tIiwicm9sZSI6IkFETUlOIiwiaWF0IjoxNzQ2ODAwNTkyLCJleHAiOjE3NzgzMzY1OTJ9.FmqZa-2ban_88POMD4i78UPi4SJOwNiGBld0TaImwEA'
    }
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