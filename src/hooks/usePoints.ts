// import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
// import axios from 'axios';
// import { toast } from 'sonner';
// import { pointsService } from '@/services/points.api';
// import type {
//   QRCodeData,
//   AddPointsRequest,
//   UpdatePointsRequest,
//   PointTransaction
// } from '@/types/points.types';

// const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

// // Types
// interface User {
//   id: string;
//   // autres champs utilisateur
// }

// interface QRCodeData {
//   userId: string;
//   timestamp: number;
//   signature: string;
// }

// interface PointTransaction {
//   id: string;
//   client_id: string;
//   magasin_id: string;
//   points: number;
//   type_transaction: string;
//   date_transaction: string;
//   description: string;
//   statut: string;
//   operateur_id?: string;
//   date_modification?: string;
//   operateur_modification_id?: string;
//   date_suppression?: string;
//   operateur_suppression_id?: string;
// }

// interface CustomerLoyalty {
//   client_id: string;
//   magasin_id: string;
//   points: number;
//   niveau: string;
// }

// interface AddPointsPayload {
//   qrData: QRCodeData;
//   points: number;
//   magasin_id: string;
//   raison?: string;
// }

// interface UpdateTransactionPayload {
//   points: number;
//   raison?: string;
// }

// interface ApiResponse<T> {
//   message: string;
//   data: T;
//   error_code?: string;
// }

// // Configuration axios
// const axiosConfig = () => ({
//   headers: {
//     'Content-Type': 'application/json',
//     Authorization: `Bearer ${localStorage.getItem('token')}`
//   }
// });

// // Clés de query pour React Query
// const QUERY_KEYS = {
//   qrCode: (userId: string) => ['qrCode', userId],
//   clientPoints: (clientId: string) => ['points', clientId],
//   clientTransactions: (clientId: string) => ['transactions', clientId],
//   transaction: (transactionId: string) => ['transaction', transactionId],
// };

// /**
//  * Hook pour générer un QR code
//  */
// export const useGenerateQRCode = (userId: string | undefined) => {
//   return useQuery<ApiResponse<QRCodeData>>({
//     queryKey: QUERY_KEYS.qrCode(userId || ''),
//     queryFn: async () => {
//       const response = await axios.get(`${API_URL}/points/qrcode/${userId}`, axiosConfig());
//       return response.data;
//     },
//     enabled: !!userId,
//     staleTime: 4 * 60 * 1000, // 4 minutes
//   });
// };

// /**
//  * Hook pour ajouter des points via QR code
//  */
// export const useAddPointsByQRCode = () => {
//   const queryClient = useQueryClient();

//   return useMutation<ApiResponse<{ points_added: number; new_balance: number; transaction: PointTransaction }>, Error, AddPointsPayload>({
//     mutationFn: async (data) => {
//       const response = await axios.post(`${API_URL}/points/add-by-qrcode`, data, axiosConfig());
//       return response.data;
//     },
//     onSuccess: (data, variables) => {
//       queryClient.invalidateQueries({ queryKey: QUERY_KEYS.clientPoints(variables.qrData.userId) });
//       queryClient.invalidateQueries({ queryKey: QUERY_KEYS.clientTransactions(variables.qrData.userId) });
//       toast.success('Points ajoutés avec succès', {
//         description: `${data.data.points_added} points ont été ajoutés. Nouveau solde: ${data.data.new_balance} points.`
//       });
//     },
//     onError: (error) => {
//       toast.error('Erreur lors de l\'ajout des points', {
//         description: error.message
//       });
//     }
//   });
// };

// /**
//  * Hook pour modifier une transaction de points
//  */
// export const useUpdatePointTransaction = () => {
//   const queryClient = useQueryClient();

//   return useMutation<ApiResponse<{ transaction: PointTransaction; new_balance: number }>, Error, { transactionId: string; data: UpdateTransactionPayload }>({
//     mutationFn: async ({ transactionId, data }) => {
//       const response = await axios.put(`${API_URL}/points/transaction/${transactionId}`, data, axiosConfig());
//       return response.data;
//     },
//     onSuccess: (data) => {
//       queryClient.invalidateQueries({ queryKey: QUERY_KEYS.clientPoints(data.data.transaction.client_id) });
//       queryClient.invalidateQueries({ queryKey: QUERY_KEYS.clientTransactions(data.data.transaction.client_id) });
//       toast.success('Transaction modifiée avec succès', {
//         description: `Nouveau solde: ${data.data.new_balance} points.`
//       });
//     },
//     onError: (error) => {
//       toast.error('Erreur lors de la modification', {
//         description: error.message
//       });
//     }
//   });
// };

// /**
//  * Hook pour supprimer une transaction de points
//  */
// export const useDeletePointTransaction = () => {
//   const queryClient = useQueryClient();

//   return useMutation<ApiResponse<{ transaction: PointTransaction; new_balance: number }>, Error, string>({
//     mutationFn: async (transactionId) => {
//       const response = await axios.delete(`${API_URL}/points/transaction/${transactionId}`, axiosConfig());
//       return response.data;
//     },
//     onSuccess: (data) => {
//       queryClient.invalidateQueries({ queryKey: QUERY_KEYS.clientPoints(data.data.transaction.client_id) });
//       queryClient.invalidateQueries({ queryKey: QUERY_KEYS.clientTransactions(data.data.transaction.client_id) });
//       toast.success('Transaction supprimée avec succès', {
//         description: `Nouveau solde: ${data.data.new_balance} points.`
//       });
//     },
//     onError: (error) => {
//       toast.error('Erreur lors de la suppression', {
//         description: error.message
//       });
//     }
//   });
// };

// export const useClientPoints = (clientId: string | undefined) => {
//   return useQuery<ApiResponse<CustomerLoyalty>>({
//     queryKey: QUERY_KEYS.clientPoints(clientId || ''),
//     queryFn: async () => {
//       const response = await axios.get(`${API_URL}/points/client/${clientId}`, axiosConfig());
//       return response.data;
//     },
//     enabled: !!clientId
//   });
// };

// export const useClientTransactions = (clientId: string | undefined) => {
//   return useQuery<ApiResponse<PointTransaction[]>>({
//     queryKey: QUERY_KEYS.clientTransactions(clientId || ''),
//     queryFn: async () => {
//       const response = await axios.get(`${API_URL}/points/transactions/${clientId}`, axiosConfig());
//       return response.data;
//     },
//     enabled: !!clientId
//   });
// };

// // Exemple d'utilisation dans un composant React :
// /*
// import { useGenerateQRCode, useAddPointsByQRCode } from '@/hooks/usePoints';

// const PointsManagement = () => {
//   const userId = '123';
//   const { data: qrCode, isLoading } = useGenerateQRCode(userId);
//   const addPointsMutation = useAddPointsByQRCode();

//   const handleAddPoints = async () => {
//     if (!qrCode?.data) return;

//     try {
//       await addPointsMutation.mutateAsync({
//         qrData: qrCode.data,
//         points: 100,
//         magasin_id: 1,
//         raison: 'Bonus fidélité'
//       });
//     } catch (error) {
//       console.error('Erreur lors de l\'ajout des points:', error);
//     }
//   };

//   if (isLoading) return <div>Chargement...</div>;

//   return (
//     <div>
//       {qrCode?.data && (
//         <>
//           <div>QR Code généré pour l'utilisateur {userId}</div>
//           <button onClick={handleAddPoints}>Ajouter 100 points</button>
//         </>
//       )}
//     </div>
//   );
// };
// */ 