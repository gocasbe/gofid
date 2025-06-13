'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Star, Gift, Award, Crown, Sparkles, Check } from 'lucide-react';
import { colors } from '@/utils/colors';
import axios from 'axios';
import { API_URL, axiosConfig } from '@/lib/axios-config';
import { toast } from 'sonner';
import Loader from '@/components/loader/loader';
import { useAutoLogin } from '@/hooks/useAutoLogin';
import { useRouter } from 'next/navigation';
import { LoyaltyProgram, Store, Transaction, TransactionResponse, User } from '@/types/types.interface';
import { useStores } from '@/services/store.apis';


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
  points: number;
}

// Interface pour le SKU
interface SKUData {
  sku: string;
  points: number;
}

const LoyaltyCard = () => {
  const [clientData, setClientData] = useState<ClientData | null>(null);
  const [program, setProgram] = useState<LoyaltyProgram | null>(null);
  const [loading, setLoading] = useState(true);
  const [showBadgeAnimation, setShowBadgeAnimation] = useState(false);
  const [newBadge, setNewBadge] = useState<Badge | null>(null);
  const [badges, setBadges] = useState<Badge[]>([]);


 // useAutoLogin(); // Vérifie automatiquement si l'utilisateur est connecté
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
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);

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
        
       

        // Fetch les fichiers de l'API=========================================
  

          setClientData({
            id: userData.id,
            nom: userData.nom,
            prenom: userData.prenom,
            pointsActuels: pointsResponse.data.totalPoints || 0,
            badgesObtenus: [] // À implémenter si vous avez un endpoint pour les badges
          });

        
        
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

// Recuperation des magasins===================================
const [store, setStore] = useState<Store | undefined>();
const { data: stores, isLoading: storesLoading, error: storesError } = useStores();

useEffect(() => {
    const handleStores = () => {
      if (storesError) {
        toast.error("Erreur lors de la récupération des magasins.", {
          duration: 4000,
          position: "bottom-left",
          icon: "❌",
          description: "Veuillez vérifier votre connexion ou réessayer plus tard.",
        });
        return;
      }
      
      toast.dismiss();
      
      if (stores) {
        const storeData = stores.find((store) =>store.nom.includes("MADUKA"));
        setStore(storeData)
        console.log("StoreData",storeData?.loyaltyProgram)
        
      }
    };
    
    handleStores();
    console.log("program", program);
  }, [stores, storesError]);
//====================================================
useEffect(() => {
  if (store?.loyaltyProgram) {
    setProgram(store.loyaltyProgram);
  }
  console.log('Programm: ', store?.loyaltyProgram);
}, [store]);

// Fonction pour calculer les badges en fonction des points
const calculateBadges = (points: number) => {
  const badges: Badge[] = [];
  const badgeThreshold = 10; // Un badge tous les 10 points
  const numberOfBadges = Math.floor(points / badgeThreshold);
  
  for (let i = 1; i <= numberOfBadges; i++) {
    badges.push({
      id: `badge-${i}`,
      nom: `Badge ${i}`,
      montantRemise: 2.5, // Montant de remise par badge
      dateObtention: new Date().toISOString(),
      points: i * badgeThreshold
    });
  }
  
  return badges;
};

// Mettre à jour les badges quand les points changent
useEffect(() => {
  if (clientData?.pointsActuels) {
    const newBadges = calculateBadges(clientData.pointsActuels);
    setBadges(newBadges);
  }
}, [clientData?.pointsActuels]);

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
  const pointsRestants = clientData.pointsActuels % 10;
  const pourcentageProgression = (pointsRestants / 10) * 100;

  // Générer les cases de la carte
  const genererCases = () => {
    const cases = [];
    for (let i = 1; i <= 10; i++) {
      const estRempli = i <= pointsRestants;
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
    <div className="max-w-2xl mx-auto p-6 space-y-6">

      {/* En-tête élégante */}
      <Card className="bg-gradient-to-r from-orange-50 to-gray-50 border-0 shadow-lg">
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <CardTitle className="text-xl sm:text-2xl font-bold text-gray-800">Carte de Fidélité</CardTitle>
              <p className="text-sm text-gray-500 mt-1">{clientData.prenom} {clientData.nom}</p>
            </div>
            <div className="text-left sm:text-right">
              <div className="flex items-center gap-1 text-orange-500">
                <Star className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
                <span className="text-lg sm:text-xl font-bold">{clientData.pointsActuels % 10}</span>
                <span className="text-xs sm:text-sm text-gray-500">/ 10 pts</span>
              </div>
              <p className="text-xs sm:text-sm text-gray-400">
                {10 - (clientData.pointsActuels % 10)} points restants </p>
              <p className={`text-xs sm:text-sm text-gray-500 mt-1 text-[${colors.orange}]`} >
                {Math.floor(clientData.pointsActuels / 10)} badges obtenus
              </p>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Grille des cachets */}
      <Card className="shadow-xl border-0 bg-white rounded-xl">
        <CardContent className="p-4 sm:p-6">
          {/* Barre de progression */}
          <div className="mb-4 sm:mb-6">
            <div className="flex justify-between text-xs sm:text-sm font-medium text-gray-600 mb-2">
              <span>Progression</span>
              <span className="text-orange-500">{Math.round((clientData.pointsActuels % 10) * 10)}%</span>
            </div>
            <div className="w-full bg-gray-200 h-2 sm:h-3 rounded-full">
              <div
                className="bg-gradient-to-r from-orange-400 to-orange-600 h-2 sm:h-3 rounded-full transition-all duration-1000"
                style={{ width: `${(clientData.pointsActuels % 10) * 10}%` }}
              />
            </div>
          </div>

          {/* Cases de fidélité */}
          <div className="grid grid-cols-5 gap-2 sm:gap-4 mb-4 sm:mb-6">
            {Array.from({ length: 10 }).map((_, index) => (
              <div
                key={index}
                className={`p-2 sm:p-4 rounded-lg border-2 ${
                  index < (clientData.pointsActuels % 10)
                    ? 'bg-orange-500 border-orange-600'
                    : 'bg-gray-100 border-gray-200'
                }`}
              >
                <div className="aspect-square flex items-center justify-center">
                  {index < (clientData.pointsActuels % 10) ? (
                    <div className="flex flex-col items-center justify-center">
                      <Check className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
                      <span className="text-white text-[10px] sm:text-xs mt-1">10€</span>
                    </div>
                  ) : (
                    <span className="text-gray-400 text-xl sm:text-2xl">+</span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Message d'avantage */}
          <div className="bg-orange-50 border-l-4 border-orange-500 rounded-lg p-3 sm:p-4 text-center">
            <Gift className="w-5 h-5 sm:w-6 sm:h-6 mx-auto mb-2 text-orange-500" />
            <p className="text-xs sm:text-sm text-gray-700 font-semibold">
              Recevez un cachet par tranche d'achat de {program.montant_declenchement}€
            </p>
            <p className="text-[10px] sm:text-xs text-gray-500">
              Une carte complétée donne droit à une remise de {2.5}€ sur votre prochain achat
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Badges obtenus */}
      <Card className="shadow-xl border-0 bg-white rounded-xl">
        <CardHeader>
          <CardTitle className="text-lg sm:text-xl font-bold text-gray-800 flex items-center gap-2">
            <Award className="w-4 h-4 sm:w-5 sm:h-5 text-orange-500" />
            Badges Obtenus ({badges.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
            {badges.map((badge) => (
              <div
                key={badge.id}
                className="bg-orange-50 rounded-lg p-3 sm:p-4 border border-orange-100 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center gap-2 mb-2">
                  <Crown className="w-4 h-4 sm:w-5 sm:h-5 text-orange-500" />
                  <span className="font-semibold text-sm sm:text-base text-gray-800">{badge.nom}</span>
                </div>
                <p className="text-orange-600 font-bold text-sm sm:text-base">{badge.montantRemise}€ de remise</p>
                <p className="text-xs sm:text-sm text-gray-500">Obtenu à {badge.points} points</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );

};

export default LoyaltyCard;

function handleError(err: unknown) {
            throw new Error('Function not implemented.');
        }





          // return (
  //   <div className="max-w-4xl mx-auto p-6 space-y-6">
  //     {/* Animation de nouveau badge */}
  //     {showBadgeAnimation && newBadge && (
  //       <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-in fade-in duration-300">
  //         <div className="bg-white rounded-2xl p-8 text-center shadow-2xl transform animate-in zoom-in duration-500">
  //           <div className="mb-4">
  //             <Crown className="w-16 h-16 text-yellow-500 mx-auto animate-bounce" />
  //           </div>
  //           <h3 className="text-2xl font-bold text-gray-800 mb-2">🎉 Félicitations !</h3>
  //           <p className="text-gray-600 mb-4">Vous avez obtenu un nouveau badge !</p>
  //           <div className={`bg-gradient-to-r from-[${colors.orange}] to-[${colors.orangeDark}] text-white px-6 py-3 rounded-full font-bold`}>
  //             {newBadge.montantRemise}€ de remise
  //           </div>
  //         </div>
  //       </div>
  //     )}

  //     {/* En-tête avec informations client */}
  //     <Card className={`bg-gradient-to-r from-[${colors.orange}]/5 to-[${colors.gray}]/5 border-0 shadow-lg`}>
  //       <CardHeader>
  //         <div className="flex items-center justify-between">
  //           <div>
  //             <CardTitle className="text-2xl font-bold" style={{ color: colors.darkGray }}>
  //               Carte de Fidélité
  //             </CardTitle>
  //             <p className="mt-1" style={{ color: colors.gray }}>
  //               {clientData.prenom} {clientData.nom}
  //             </p>
  //           </div>
  //           <div className="text-right">
  //             <div className="flex items-center gap-2" style={{ color: colors.orange }}>
  //               <Star className="w-5 h-5 fill-current" />
  //               <span className="text-xl font-bold">{clientData.pointsActuels}</span>
  //               <span className="text-sm">/ {program.seuil_points} points</span>
  //             </div>
  //             <div className="text-sm mt-1" style={{ color: colors.gray }}>
  //               {program.seuil_points - clientData.pointsActuels} points restants
  //             </div>
  //           </div>
  //         </div>
  //       </CardHeader>
  //     </Card>

  //     {/* Carte principale avec les cases */}
  //     <Card className="shadow-xl border-0 bg-gradient-to-br from-white to-[${colors.orange}]/5">
  //       <CardContent className="p-8">
  //         {/* Barre de progression */}
  //         <div className="mb-8">
  //           <div className="flex items-center justify-between mb-2">
  //             <span className="text-sm font-medium" style={{ color: colors.gray }}>Progression</span>
  //             <span className="text-sm font-medium" style={{ color: colors.orange }}>
  //               {Math.round(pourcentageProgression)}%
  //             </span>
  //           </div>
  //           <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
  //             <div 
  //               className={`bg-gradient-to-r from-[${colors.orange}] to-[${colors.orangeDark}] h-3 rounded-full transition-all duration-1000 ease-out relative`}
  //               style={{ width: `${pourcentageProgression}%` }}
  //             >
  //               <div className="absolute inset-0 bg-white/20 animate-pulse rounded-full" />
  //             </div>
  //           </div>
  //         </div>

  //         {/* Grille des cases */}
  //         <div className="grid grid-cols-5 gap-4 mb-8">
  //           {genererCases()}
  //         </div>

  //         {/* Informations sur la récompense */}
  //         <div className={`bg-gradient-to-r from-[${colors.orange}]/10 to-[${colors.orangeDark}]/10 rounded-xl p-6 text-center`}>
  //           <Gift className="w-8 h-8 mx-auto mb-3" style={{ color: colors.orange }} />
  //           <p className="font-medium mb-2" style={{ color: colors.darkGray }}>
  //             Recevez un cachet par tranche d'achat de {program.montant_declenchement}€
  //           </p>
  //           <p className="text-sm" style={{ color: colors.gray }}>
  //             Une carte complétée donne droit à une remise de {program.points_attribues}€ sur votre prochain achat
  //           </p>
  //         </div>
  //       </CardContent>
  //     </Card>

     
  //     {/* Historique des badges obtenus */}
  //     <Card className="shadow-lg">
  //       <CardHeader>
  //         <CardTitle className="flex items-center gap-2">
  //           <Award className="w-5 h-5" style={{ color: colors.orange }} />
  //           <span style={{ color: colors.darkGray }}>Badges Obtenus ({clientData.badgesObtenus.length})</span>
  //         </CardTitle>
  //       </CardHeader>
  //       <CardContent>
  //         {clientData.badgesObtenus.length > 0 ? (
  //           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  //             {clientData.badgesObtenus.map((badge) => (
  //               <div
  //                 key={badge.id}
  //                 className={`bg-gradient-to-br from-[${colors.orange}]/5 to-[${colors.orangeDark}]/5 border border-[${colors.orange}]/20 rounded-lg p-4 hover:shadow-md transition-shadow`}
  //               >
  //                 <div className="flex items-center gap-3 mb-2">
  //                   <Sparkles className="w-5 h-5" style={{ color: colors.orange }} />
  //                   <span className="font-semibold" style={{ color: colors.darkGray }}>{badge.nom}</span>
  //                 </div>
  //                 <div className="text-lg font-bold mb-1" style={{ color: colors.orange }}>
  //                   {badge.montantRemise}€ de remise
  //                 </div>
  //                 <div className="text-sm" style={{ color: colors.gray }}>
  //                   Obtenu le {new Date(badge.dateObtention).toLocaleDateString('fr-FR')}
  //                 </div>
  //               </div>
  //             ))}
  //           </div>
  //         ) : (
  //           <div className="text-center py-8" style={{ color: colors.gray }}>
  //             <Award className="w-12 h-12 mx-auto mb-3 opacity-50" />
  //             <p>Aucun badge obtenu pour le moment</p>
  //             <p className="text-sm">Continuez à accumuler des points !</p>
  //           </div>
  //         )}
  //       </CardContent>
  //     </Card>

    
  //   </div>
  // );