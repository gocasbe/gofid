export const API_URL = process.env.BACKEND_URL;
// Description: This file contains the configuration for axios requests, including the base URL and headers.
export const axiosConfig = () => {
  const token = localStorage.getItem('authToken');
  return {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  };
};