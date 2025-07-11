//import axios from 'axios';

export const API_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

export const axiosConfig = () => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('authToken') : null;
  return {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    }
  };
};

// Interfaces principales

export interface User {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  type_utilisateur: 'CLIENT' | 'ADMIN' | 'SUPER_ADMIN';
  telephone?: string;
  photo_profil?: string;
  actif: boolean;
  sku?: string;
  createdAt: Date;
  updatedAt: Date;
  address?: string;
  
  // Champs relationnels
  points?: {
    total: number;
    evolution: string; // ex: "12% vs mois dernier"
  };
  
  transactions?: {
    total: number;
    nouvelles: string; // ex: "3 nouvelles cette semaine"
    historique: Transaction[];
  };
}


// Types additionnels utiles
export type UserRole = 'CLIENT' | 'ADMIN' | 'SUPER_ADMIN';

export interface UserUpdateDTO {
  nom?: string;
  prenom?: string;
  email?: string;
  telephone?: string;
  photo_profil?: string;
  type_utilisateur?: UserRole;
  actif?: boolean;
  address?: string;
}

export interface UserPasswordUpdate {
  ancien_mot_de_passe: string;
  nouveau_mot_de_passe: string;
  confirmation_mot_de_passe: string;
}



// export interface LoyaltyProgram {
//   id: number;
//   magasin_id: number;
//   nom: string;
//   description: string;
//   taux_conversion: number; // euros vers points
//   seuil_palier: number;
//   bonus_palier: number;
//   actif: boolean;
//   date_debut: Date;
//   date_fin?: Date;
//   createdAt: Date;
//   updatedAt: Date;
//   store?: Store;
// }
//interface pour les stores
export interface LoyaltyProgram {
  id: string;
  magasin_id: string;
  seuil_points: number;
  montant_declenchement: number;
  points_attribues: number;
  date_debut: string;
  date_fin?: string; // Null signifies "no end date"
  description?: string;
  actif: boolean;
  nom?: string;
}
export interface LoyaltyProgramUpdateDTO {
  seuil_points?: number;
  montant_declenchement?: number;
  points_attribues?: number;
  date_debut?: string;
  date_fin?: string | null;
  description?: string;
  actif?: boolean;
  nom?: string;
}

export interface Store {
  id: string;
  nom: string;
  adresse: string;
  code_postal: string;
  ville: string;
  pays: string;
  telephone: string;
  email: string;
  logo: string | null;
  site_web?: string;
  admin_id: number;
  actif: boolean;
  createdAt: string;
  updatedAt: string;
  loyaltyProgram: LoyaltyProgram | null;
  clients?: number;
}
// DTOs (Data Transfer Objects)
export interface StoreCreateDTO {
  nom: string;
  adresse: string;
  code_postal: string;
  ville: string;
  pays: string;
  telephone: string;
  email: string;
  logo?: string | null;
  site_web?: string;
  admin_id?: number;
  actif: boolean;
}

export interface Invoice {
  id: number;
  client_id: number;
  magasin_id: number;
  numero_facture: string;
  date_emission: Date;
  montant_total: number;
  statut: 'EN_ATTENTE' | 'VALIDEE' | 'ANNULEE';
  points_gagnes?: number;
  createdAt: Date;
  updatedAt: Date;
  client?: User;
  store?: Store;
}

export interface CustomerLoyalty {
  id: number;
  client_id: number;
  magasin_id: number;
  points: number;
  niveau: string;
  date_derniere_visite: Date;
  createdAt: Date;
  updatedAt: Date;
  client?: User;
  store?: Store;
}

export interface PointTransaction {
  id: number;
  client_id: number;
  magasin_id: number;
  facture_id?: number;
  points: number;
  type: 'GAIN' | 'UTILISATION';
  description: string;
  createdAt: Date;
  updatedAt: Date;
  client?: User;
  store?: Store;
  invoice?: Invoice;
}




export interface DeleteResponse {
  message: string;
  success: boolean;
}




export interface Reward {
  id: number;
  magasin_id: number;
  nom: string;
  description: string;
  points_requis: number;
  stock: number;
  date_debut: Date;
  date_fin?: Date;
  actif: boolean;
  createdAt: Date;
  updatedAt: Date;
  store?: Store;
}




export interface LoyaltyProgramCreateDTO {
  magasin_id: string;
  seuil_points: number;
  montant_declenchement: number;
  points_attribues: number;
  date_debut: string;
  date_fin?: string; // Null signifies "no end date"
  description?: string;
  actif: boolean;
  nom: string;
}
// export interface LoyaltyProgramCreateDTO {
//   nom: string
//   montant_declenchement: number
//   description?: string
//   points_attribues: number
//   seuil_points: number
//   date_debut?: string
//   date_fin?: string
// }
export interface InvoiceCreateDTO {
  client_id: number;
  magasin_id: number;
  numero_facture: string;
  montant_total: number;
  points_gagnes?: number;
}

// Interfaces de réponse
export interface UserStatsResponse {
  totalPoints: number;
  pointsEvolution: string;
  totalTransactions: number;
  newTransactions: string;
  lastTransactions: Transaction[];
}

export interface StoreSummaryResponse {
  store: Store;
  totalCustomers: number;
  totalPoints: number;
  monthlyRevenue: number;
  activeRewards: Reward[];
}

export interface LoyaltyStatusResponse {
  points: number;
  niveau: string;
  prochaineRecompense: {
    nom: string;
    pointsManquants: number;
  };
  historiqueTransactions: PointTransaction[];
}

// Interfaces de pagination
export interface PaginationParams {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}


// export interface Notification {
//   id: number;
//   message: string;
//   statut: 'LU' | 'NON_LU';
//   utilisateur_id: number;
//   magasin_id: number;
//   createdAt: Date;
//   magasin?: {
//     id: number;
//     nom: string;
//   };
// }
export type NotificationType = 'SYSTEM' | 'STORE' | 'REWARD' | 'TRANSACTION';

export interface Notification {
  id: number;
  utilisateur_id: number;
  titre: string;
  message: string;
  date_envoi: Date;
  date_lecture?: Date | null;
  type_notification: NotificationType;
  lien?: string | null;
  lue: boolean;
  createdAt: Date;
  updatedAt: Date;
  utilisateur?: UserN;
  magasin?: StoreN;
}

export interface UserN {
  id: number;
  nom: string;
  prenom: string;
  email: string;
}

export interface StoreN {
  id: number;
  nom: string;
}

export interface CreateNotificationPayload {
  utilisateur_id: number;
  titre: string;
  message: string;
  type_notification: NotificationType;
  lien?: string;
}

export interface UpdateNotificationStatusPayload {
  id: number;
  lue: boolean;
}

// Réponses API
export interface NotificationResponse {
  message: string;
  notification: Notification;
}

export interface NotificationsResponse {
  notifications: Notification[];
  total?: number;  // Pour la pagination
  unread?: number; // Nombre de notifications non lues
}

// Types utilitaires
export type TransactionType = 'GAIN' | 'UTILISATION';
export type InvoiceStatus = 'EN_ATTENTE' | 'VALIDEE' | 'ANNULEE';
export type StoreStatus = 'ACTIF' | 'INACTIF' | 'EN_ATTENTE';

export interface UpdateUserInfoPayload {
  id: number;
  userData: Partial<User>;
}

export interface UpdatePasswordPayload {
  id: string;
  passwordData: { oldPassword: string; newPassword: string };
}
export interface Transaction {
  id: number;
  date: string;
  magasin: string;
  magasin_logo: string | null;
  montant: string;
  points: string;
  statut: string;
  facture_id: number | null;
  description: string;
  [key: string]: string | number | null; // Index signature pour les propriétés supplémentaires
}

export interface TransactionResponse {
    success: boolean;
    count: number;
    data: Transaction[];
}

export interface PushSubscription {
  id: number;
  utilisateur_id: number;
  endpoint: string;
  p256dh: string;
  auth: string;
  user_agent?: string;
  device_type?: 'mobile' | 'desktop' | 'tablet';
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
  utilisateur?: UserN;
}

export interface CreatePushSubscriptionPayload {
  utilisateur_id: number;
  endpoint: string;
  p256dh: string;
  auth: string;
  user_agent?: string;
  device_type?: 'mobile' | 'desktop' | 'tablet';
}