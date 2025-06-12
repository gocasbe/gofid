'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Star, Gift, Award, Crown, Sparkles } from 'lucide-react';
import { colors } from '@/utils/colors';
import axios from 'axios';
import { API_URL, axiosConfig } from '@/lib/axios-config';
import { toast } from 'sonner';
import Loader from '@/components/loader/loader';
import { useAutoLogin } from '@/hooks/useAutoLogin';
import { useRouter } from 'next/navigation';
import { Transaction, TransactionResponse } from '@/types/types.interface';

// Interface pour le programme de fidélité
interface LoyaltyProgram {
  id: string;
  nom: string;
  seuil_points: number;
  montant_declenchement: number;
  points_attribues: number;
  date_debut: string;
  date_fin?: string;
  description: string;
  actif: boolean;
  magasin_id: string;
}

// Interface pour les données client
interface ClientData {
  id: string;
  nom: string;
  prenom: string;
  pointsActuels: number;
  badgesObtenus: Badge[];
}

interface Badge {
  id: string;
  nom: string;
  montantRemise: number;
  dateObtention: string;
}

const LoyaltyCard = () => {
  const [clientData, setClientData] = useState<ClientData | null>(null);
  const [program, setProgram] = useState<LoyaltyProgram | null>(null);
  const [loading, setLoading] = useState(true);
  const [showBadgeAnimation, setShowBadgeAnimation] = useState(false);
  const [newBadge, setNewBadge] = useState<Badge | null>(null);



  useAutoLogin(); // Vérifie automatiquement si l'utilisateur est connecté
  // variables =======================================================
  const [points, setPoints] = useState<number | null>(null);
  const [nbreTrans, setNbreTrans] = useState<number | null>(null);
  const router = useRouter();
  const [isLoading, setIsLoading] = useState({
    leaderboard: false,
    scan: false,
    rewards: false,
    transactions: false,
  });
  const [isPageLoaded, setIsPageLoaded] = useState(false);
  const [selectedTab, setSelectedTab] = useState("overview");
  const [qrCodeData, setQRCodeData] = useState<{ data: string } | null>(null);
  const progressValue = points ? (points / 1000) * 100 : 0;
  const [user, setUser] = useState<{ id: string; name: string; email: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notifications, setNotifications] = useState(3); // Exemple de notifications
  const [showNotificationPanel, setShowNotificationPanel] = useState(false);

  // Animation delay function
  const getAnimationDelay = (index: number) => {
    return `${100 + (index * 100)}ms`;
  };

  // Effet pour activer les animations après chargement de la page
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsPageLoaded(true);
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  // effet pour récupérer les informations utilisateur========================================
  useEffect(() => {
    const fetchUser = async () => {
      try {
        // Récupérer le token JWT depuis le localStorage ou un cookie
        const token = localStorage.getItem("authToken"); // Ou utilisez un cookie si nécessaire

        if (!token) {
          throw new Error("Token non disponible");
        }

        // Effectuer la requête GET vers /api/auth/me
        const response = await axios.get(
          `${API_URL}/api/auth/me`,axiosConfig()
        );

        // Mettre à jour l'état avec les données utilisateur
        setUser(response.data.user);
        localStorage.setItem("userId", response.data.id)
        console.log("Informations utilisateur :", response.data.user);
      } catch (err) {
        console.error(
          "Erreur lors de la récupération des informations utilisateur:",
          err
        );
        if (typeof err === "object" && err !== null && "response" in err) {
          const errorWithResponse = err as {
            response?: { data?: { message?: string } };
          };
          setError(
            errorWithResponse.response?.data?.message || "Erreur inconnue"
          );
        } else {
          setError("Erreur inconnue");
        }
      }
    };
  
    fetchUser();
  }, []);

  // effet pour récupérer le nombre de transactions et les points =========================================

  useEffect(() => {
    if (!user?.id) return;
    
    const fetchPoints = async () => {
      try {
        const response = await axios.get(
          `${API_URL}/api/users/${user.id}/points`,axiosConfig()
        );
        console.log("Points récupérés :", response.data.totalPoints);
        setPoints(response.data.totalPoints);
      } catch (error) {
        console.error("Erreur lors de la récupération des points:", error);
      }
    };
    
    fetchPoints();
  }, [user?.id]);



  // Exemple de données récentes pour les transactions

  const [filter, setFilter] = useState<"all" | "validated" | "pending" | "rejected">("all");
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  const [isLoadin2, setIsLoading2] = useState(true);
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const token = localStorage.getItem("authToken");

        if (!token) {
          throw new Error("Token non disponible");
        }

        const response = await axios.get(
          `${API_URL}/api/auth/me`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setUser(response.data.user);
        localStorage.setItem("userId", response.data.id);
      } catch (err) {
        console.error(
          "Erreur lors de la récupération des informations utilisateur:",
          err
        );
        console.error("Erreur lors de la récupération des informations utilisateur:", err);
      }
    };

    fetchUser();
  }, []);









  // Effet pour récupérer les informations utilisateur et le programme de fidélité
  useEffect(() => {
    const fetchUserAndProgram = async () => {
      try {
        // Récupérer les infos utilisateur
        const userResponse = await axios.get(`${API_URL}/api/auth/me`, axiosConfig());
        const userData = userResponse.data.user;
        
        // Récupérer les points de l'utilisateur
        const pointsResponse = await axios.get(
          `${API_URL}/api/users/${userData.id}/points`,
          axiosConfig()
        );
        
        // Récupérer le programme de fidélité du magasin
        const storeResponse = await axios.get(
          `${API_URL}/api/stores/user/${userData.id}`,
          axiosConfig()
        );

        if (Array.isArray(storeResponse.data) && storeResponse.data.length > 0) {
          const storeData = storeResponse.data[0];
          const loyaltyProgram = storeData.loyaltyProgram;

          setClientData({
            id: userData.id,
            nom: userData.nom,
            prenom: userData.prenom,
            pointsActuels: pointsResponse.data.totalPoints || 0,
            badgesObtenus: [] // À implémenter si vous avez un endpoint pour les badges
          });

          setProgram(loyaltyProgram);
        }
      } catch (err) {
        console.error("Erreur lors de la récupération des données:", err);
        if (axios.isAxiosError(err) && err.response?.data?.message) {
          setError(err.response.data.message);
        } else {
          setError("Erreur inconnue");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchUserAndProgram();
  }, []);

//   // Fonction pour ajouter des points
//   const ajouterPoints = async (points: number) => {
//     if (!clientData || !program) return;

//     try {
//       // Appel API pour ajouter des points
//       const response = await axios.post(
//         `${API_URL}/api/points/add`,
//         {
//           userId: clientData.id,
//           points: points,
//           magasinId: program.magasin_id
//         },
//         axiosConfig()
//       );

//       // Mise à jour des points
//       setClientData(prev => {
//         if (!prev) return null;
//         const nouveauxPoints = prev.pointsActuels + points;
        
//         // Vérifier si un nouveau badge doit être attribué
//         if (nouveauxPoints >= program.seuil_points) {
//           const badge: Badge = {
//             id: Date.now().toString(),
//             nom: `Badge ${program.nom}`,
//             montantRemise: program.montant_declenchement,
//             dateObtention: new Date().toISOString().split('T')[0]
//           };

//           setNewBadge(badge);
//           setShowBadgeAnimation(true);
          
//           setTimeout(() => {
//             setShowBadgeAnimation(false);
//             setNewBadge(null);
//           }, 3000);

//           return {
//             ...prev,
//             pointsActuels: nouveauxPoints - program.seuil_points,
//             badgesObtenus: [...prev.badgesObtenus, badge]
//           };
//         }

//         return {
//           ...prev,
//           pointsActuels: nouveauxPoints
//         };
//       });

//       toast.success(`${points} points ajoutés avec succès`);
//     } catch (error) {
//       console.error('Erreur lors de l\'ajout des points:', error);
//       toast.error('Erreur lors de l\'ajout des points');
//     }
//   };

  if (loading) return <Loader message="Chargement de votre carte de fidélité..." />;

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#F25828]/5 via-white to-white p-4">
        <Card className="border border-gray-100 shadow-sm">
          <CardHeader>
            <CardTitle className="text-center" style={{ color: colors.orange }}>Erreur</CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <p style={{ color: colors.gray }}>{error}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!clientData || !program) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#F25828]/5 via-white to-white p-4">
        <Card className="border border-gray-100 shadow-sm">
          <CardHeader>
            <CardTitle className="text-center" style={{ color: colors.orange }}>Information</CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <p style={{ color: colors.gray }}>Aucun programme de fidélité disponible</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Calculer le pourcentage de progression
  const pourcentageProgression = (clientData.pointsActuels / program.seuil_points) * 100;

  // Générer les cases de la carte
  const genererCases = () => {
    const cases = [];
    for (let i = 1; i <= program.seuil_points; i++) {
      const estRempli = i <= clientData.pointsActuels;
      cases.push(
        <div
          key={i}
          className={`
            relative w-16 h-16 border-2 rounded-lg flex items-center justify-center font-bold text-lg transition-all duration-500
            ${estRempli 
              ? `bg-gradient-to-br from-[${colors.orange}] to-[${colors.orangeDark}] border-[${colors.orange}] text-white shadow-lg transform scale-105` 
              : `bg-white border-[${colors.orange}]/30 text-[${colors.orange}]/30 hover:border-[${colors.orange}]/40`
            }
          `}
        >
          {i}
          {estRempli && (
            <div className={`absolute inset-0 rounded-lg bg-gradient-to-br from-[${colors.orange}]/20 to-[${colors.orangeDark}]/20 animate-pulse`} />
          )}
        </div>
      );
    }
    return cases;
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Animation de nouveau badge */}
      {showBadgeAnimation && newBadge && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-in fade-in duration-300">
          <div className="bg-white rounded-2xl p-8 text-center shadow-2xl transform animate-in zoom-in duration-500">
            <div className="mb-4">
              <Crown className="w-16 h-16 text-yellow-500 mx-auto animate-bounce" />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">🎉 Félicitations !</h3>
            <p className="text-gray-600 mb-4">Vous avez obtenu un nouveau badge !</p>
            <div className={`bg-gradient-to-r from-[${colors.orange}] to-[${colors.orangeDark}] text-white px-6 py-3 rounded-full font-bold`}>
              {newBadge.montantRemise}€ de remise
            </div>
          </div>
        </div>
      )}

      {/* En-tête avec informations client */}
      <Card className={`bg-gradient-to-r from-[${colors.orange}]/5 to-[${colors.gray}]/5 border-0 shadow-lg`}>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl font-bold" style={{ color: colors.darkGray }}>
                Carte de Fidélité
              </CardTitle>
              <p className="mt-1" style={{ color: colors.gray }}>
                {clientData.prenom} {clientData.nom}
              </p>
            </div>
            <div className="text-right">
              <div className="flex items-center gap-2" style={{ color: colors.orange }}>
                <Star className="w-5 h-5 fill-current" />
                <span className="text-xl font-bold">{clientData.pointsActuels}</span>
                <span className="text-sm">/ {program.seuil_points} points</span>
              </div>
              <div className="text-sm mt-1" style={{ color: colors.gray }}>
                {program.seuil_points - clientData.pointsActuels} points restants
              </div>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Carte principale avec les cases */}
      <Card className="shadow-xl border-0 bg-gradient-to-br from-white to-[${colors.orange}]/5">
        <CardContent className="p-8">
          {/* Barre de progression */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium" style={{ color: colors.gray }}>Progression</span>
              <span className="text-sm font-medium" style={{ color: colors.orange }}>
                {Math.round(pourcentageProgression)}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
              <div 
                className={`bg-gradient-to-r from-[${colors.orange}] to-[${colors.orangeDark}] h-3 rounded-full transition-all duration-1000 ease-out relative`}
                style={{ width: `${pourcentageProgression}%` }}
              >
                <div className="absolute inset-0 bg-white/20 animate-pulse rounded-full" />
              </div>
            </div>
          </div>

          {/* Grille des cases */}
          <div className="grid grid-cols-5 gap-4 mb-8">
            {genererCases()}
          </div>

          {/* Informations sur la récompense */}
          <div className={`bg-gradient-to-r from-[${colors.orange}]/10 to-[${colors.orangeDark}]/10 rounded-xl p-6 text-center`}>
            <Gift className="w-8 h-8 mx-auto mb-3" style={{ color: colors.orange }} />
            <p className="font-medium mb-2" style={{ color: colors.darkGray }}>
              Recevez un cachet par tranche d'achat de {program.montant_declenchement}€
            </p>
            <p className="text-sm" style={{ color: colors.gray }}>
              Une carte complétée donne droit à une remise de {program.points_attribues}€ sur votre prochain achat
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Historique des badges obtenus */}
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="w-5 h-5" style={{ color: colors.orange }} />
            <span style={{ color: colors.darkGray }}>Badges Obtenus ({clientData.badgesObtenus.length})</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {clientData.badgesObtenus.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {clientData.badgesObtenus.map((badge) => (
                <div
                  key={badge.id}
                  className={`bg-gradient-to-br from-[${colors.orange}]/5 to-[${colors.orangeDark}]/5 border border-[${colors.orange}]/20 rounded-lg p-4 hover:shadow-md transition-shadow`}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <Sparkles className="w-5 h-5" style={{ color: colors.orange }} />
                    <span className="font-semibold" style={{ color: colors.darkGray }}>{badge.nom}</span>
                  </div>
                  <div className="text-lg font-bold mb-1" style={{ color: colors.orange }}>
                    {badge.montantRemise}€ de remise
                  </div>
                  <div className="text-sm" style={{ color: colors.gray }}>
                    Obtenu le {new Date(badge.dateObtention).toLocaleDateString('fr-FR')}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8" style={{ color: colors.gray }}>
              <Award className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>Aucun badge obtenu pour le moment</p>
              <p className="text-sm">Continuez à accumuler des points !</p>
            </div>
          )}
        </CardContent>
      </Card>

    
    </div>
  );
};

export default LoyaltyCard;

function handleError(err: unknown) {
            throw new Error('Function not implemented.');
        }
