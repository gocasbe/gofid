// import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
// import { toast } from 'sonner';
// import { PointsService } from '@/services/points.apis';
// import type {
//   QRCodeData,
//   AddPointsRequest,
//   UpdatePointsRequest,
//   PointTransaction
// } from '@/types/points.interfaces';

// // Clés de query pour React Query
// const QUERY_KEYS = {
//   qrCode: (userId: string) => ['qrCode', userId],
//   pointTransaction: (transactionId: number) => ['pointTransaction', transactionId],
// };

// /**
//  * Hook pour générer un QR code
//  */
// export const useGenerateQRCode = (userId: string) => {
//   return useQuery({
//     queryKey: QUERY_KEYS.qrCode(userId),
//     queryFn: () => PointsService.getInstance().generateQRCode(userId),
//     staleTime: 4 * 60 * 1000, // 4 minutes (le QR code expire après 5 minutes)
//   });
// };

// /**
//  * Hook pour ajouter des points via QR code
//  */
// export const useAddPointsByQRCode = () => {
//   const queryClient = useQueryClient();

//   return useMutation({
//     mutationFn: (data: AddPointsRequest) => PointsService.getInstance().addPointsByQRCode(data),
//     onSuccess: (response) => {
//       toast.success('Points ajoutés', {
//         description: `${response.data?.points_added} points ont été ajoutés avec succès.`,
//       });
//     },
//     onError: (error: Error) => {
//       toast.error('Erreur', {
//         description: error.message,
//       });
//     },
//   });
// };

// /**
//  * Hook pour modifier une transaction de points
//  */
// export const useUpdatePointTransaction = () => {
//   const queryClient = useQueryClient();

//   return useMutation({
//     mutationFn: ({
//       transactionId,
//       data,
//     }: {
//       transactionId: number;
//       data: UpdatePointsRequest;
//     }) => PointsService.getInstance().updatePointTransaction(transactionId, data),
//     onSuccess: (response, variables) => {
//       queryClient.invalidateQueries({
//         queryKey: QUERY_KEYS.pointTransaction(variables.transactionId),
//       });
//       toast.success('Transaction modifiée', {
//         description: 'La transaction a été modifiée avec succès.',
//       });
//     },
//     onError: (error: Error) => {
//       toast.error('Erreur', {
//         description: error.message,
//       });
//     },
//   });
// };

// /**
//  * Hook pour supprimer une transaction de points
//  */
// export const useDeletePointTransaction = () => {
//   const queryClient = useQueryClient();

//   return useMutation({
//     mutationFn: (transactionId: number) => PointsService.getInstance().deletePointTransaction(transactionId),
//     onSuccess: (_, transactionId) => {
//       queryClient.invalidateQueries({
//         queryKey: QUERY_KEYS.pointTransaction(transactionId),
//       });
//       toast.success('Transaction supprimée', {
//         description: 'La transaction a été supprimée avec succès.',
//       });
//     },
//     onError: (error: Error) => {
//       toast.error('Erreur', {
//         description: error.message,
//       });
//     },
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