export interface QRCodeData {
    userId: string;
    hash: string;
    timestamp: number;
  }
  
  export interface PointTransaction {
    id: number;
    client_id: number;
    magasin_id: number;
    points: number;
    type_transaction: 'GAIN' | 'AJOUT_ADMIN' | 'DEPENSE' | 'ANNULEE';
    date_transaction: string;
    description: string;
    operateur_id: number | null;
    date_modification?: string;
    operateur_modification_id?: number;
    date_suppression?: string;
    operateur_suppression_id?: number;
    statut?: 'ACTIVE' | 'ANNULEE';
  }
  
  export interface CustomerLoyalty {
    id: number;
    client_id: number;
    magasin_id: number;
    points: number;
    niveau: 'STANDARD' | 'BRONZE' | 'SILVER' | 'GOLD';
  }
  
  export interface AddPointsRequest {
    qrData: QRCodeData;
    points: number;
    magasin_id: number;
    raison?: string;
  }
  
  export interface UpdatePointsRequest {
    points: number;
    raison?: string;
  }
  
  export interface ApiResponse<T> {
    message: string;
    data?: T;
    error?: string;
    error_code?: string;
  }