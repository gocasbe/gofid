import axios from 'axios';
import { API_URL, axiosConfig } from '@/lib/axios-config';
import {
  QRCodeData,
  PointTransaction,
  AddPointsRequest,
  UpdatePointsRequest,
  ApiResponse,
  CustomerLoyalty
} from '@/types/points.interfaces';

export class PointsService {
  private static instance: PointsService;
  private baseUrl: string;

  private constructor() {
    this.baseUrl = `${API_URL}/api/points`;
  }

  public static getInstance(): PointsService {
    if (!PointsService.instance) {
      PointsService.instance = new PointsService();
    }
    return PointsService.instance;
  }

  /**
   * Générer un QR code pour un client
   */
  async generateQRCode(userId: string): Promise<ApiResponse<QRCodeData>> {
    try {
      const response = await axios.get<ApiResponse<QRCodeData>>(
        `${this.baseUrl}/qrcode/${userId}`,
        axiosConfig()
      );
      return response.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }

  /**
   * Ajouter des points via QR code
   */
  async addPointsByQRCode(data: AddPointsRequest): Promise<ApiResponse<{
    points_added: number;
    new_balance: number;
    transaction: PointTransaction;
  }>> {
    try {
      const response = await axios.post<ApiResponse<{
        points_added: number;
        new_balance: number;
        transaction: PointTransaction;
      }>>(
        `${this.baseUrl}/add-by-qrcode`,
        data,
        axiosConfig()
      );
      return response.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }

  /**
   * Modifier une transaction de points
   */
  async updatePointTransaction(
    transactionId: number,
    data: UpdatePointsRequest
  ): Promise<ApiResponse<PointTransaction>> {
    try {
      const response = await axios.put<ApiResponse<PointTransaction>>(
        `${this.baseUrl}/transaction/${transactionId}`,
        data,
        axiosConfig()
      );
      return response.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }

  /**
   * Supprimer une transaction de points
   */
  async deletePointTransaction(transactionId: number): Promise<ApiResponse<void>> {
    try {
      const response = await axios.delete<ApiResponse<void>>(
        `${this.baseUrl}/transaction/${transactionId}`,
        axiosConfig()
      );
      return response.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }

  /**
   * Gestion des erreurs
   */
  private handleError(error: any): Error {
    if (error.response?.data?.message) {
      throw new Error(error.response.data.message);
    }
    throw new Error('Une erreur est survenue lors de la communication avec le serveur');
  }
}

// Export une instance unique du service
export const pointsService = PointsService.getInstance();

// Exemples d'utilisation :
/*
// Générer un QR code
try {
  const qrCode = await pointsService.generateQRCode('123');
  console.log('QR Code généré:', qrCode.data);
} catch (error) {
  console.error('Erreur:', error.message);
}

// Ajouter des points
try {
  const result = await pointsService.addPointsByQRCode({
    qrData: {
      userId: '123',
      hash: 'abc...',
      timestamp: Date.now()
    },
    points: 100,
    magasin_id: 1,
    raison: 'Bonus fidélité'
  });
  console.log('Points ajoutés:', result.data);
} catch (error) {
  console.error('Erreur:', error.message);
}

// Modifier une transaction
try {
  const updated = await pointsService.updatePointTransaction(1, {
    points: 150,
    raison: 'Correction du montant'
  });
  console.log('Transaction mise à jour:', updated.data);
} catch (error) {
  console.error('Erreur:', error.message);
}

// Supprimer une transaction
try {
  await pointsService.deletePointTransaction(1);
  console.log('Transaction supprimée');
} catch (error) {
  console.error('Erreur:', error.message);
}
*/