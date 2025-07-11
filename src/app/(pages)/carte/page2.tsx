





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
import QRDisplay from "@/components/QRDisplay";
interface QRCodeResponse {
  data: {
    userId: number;
    hash: string;
    nom: string;
    email?: string;
    timestamp: string;
  }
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
  const [showQRModal, setShowQRModal] = useState(false);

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
  // QR code data is now a string (the QR code value), not an object
  const [qrCodeData, setQRCodeData] = useState<QRCodeResponse | null>(null);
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
          `${API_URL}/api/auth/me`, axiosConfig()
        );

        // Mettre à jour l'état avec les données utilisateur
        setUser(response.data.user);
        setStore(response.data.store)
        localStorage.setItem("userId", response.data.id)
        console.log("Informations utilisateur :", response.data.user);
        console.log("StoreData:", response.data.store)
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
          `${API_URL}/api/users/${user.id}/points`, axiosConfig()
        );
        console.log("Points récupérés :", response.data.totalPoints);
        setPoints(response.data.totalPoints);
      } catch (error) {
        console.error("Erreur lors de la récupération des points:", error);
      }
    };

    fetchPoints();
  }, [user?.id]);

  // Effet pour récupérer les informations utilisateur, le programme de fidélité et le QR code
  useEffect(() => {
    const fetchUserAndProgramAndQR = async () => {
      try {
        // Récupérer les infos utilisateur
        const userResponse = await axios.get(`${API_URL}/api/auth/me`, axiosConfig());
        const userData = userResponse.data.user;

        // Récupérer les points de l'utilisateur
        const pointsResponse = await axios.get(
          `${API_URL}/api/users/${userData.id}/points`,
          axiosConfig()
        );

        // Récupérer les données QR code
        const qrResponse = await axios.get(
          `${API_URL}/api/users/${userData.id}/qr-code`,
          axiosConfig()
        );
        // On suppose que la réponse est { qrCode: string }
        setQRCodeData(qrResponse.data.qrCode);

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

    fetchUserAndProgramAndQR();
  }, []);







// // Effet pour récupérer le QR code de l'utilisateur

useEffect(() => {
  const fetchUserAndQRCode = async () => {
    try {
      // Récupération des données utilisateur
      const userResponse = await axios.get(`${API_URL}/api/auth/me`, axiosConfig());

      const userData = userResponse.data?.user;
      setUser(userData);
     
      localStorage.setItem('userId', userData?.id);

      // Récupération du QR code avec l'ID utilisateur
      if (userData?.id) {
        const qrResponse = await axios.get(`${API_URL}/api/points/qrcode/${userData.id}`, axiosConfig());

        if (qrResponse.data?.data) {
          const qrData = {
            data: {
              userId: qrResponse.data.data.userId,
              hash: qrResponse.data.data.hash,
              nom: qrResponse.data.data.nom,
              email: qrResponse.data.data.email || '', // Assurez-vous que l'email est toujours une chaîne
              timestamp: qrResponse.data.data.timestamp
            }
          };
          setQRCodeData(qrData);
          console.log("qrData.hash", qrData);
        }
      }
    } catch (err) {
      console.error('Erreur lors de la récupération des données:', err);
      setError('Impossible de récupérer les données');
      toast.error('Erreur lors du chargement des données');
    } finally {
      setIsLoading({
        leaderboard: false,
        scan: false,
        rewards: false,
        transactions: false,
      });
    }
  };

  // Initial fetch
  fetchUserAndQRCode();

  // Set up interval to fetch new QR code every 5 minutes
  const interval = setInterval(() => {
    if (user?.id) {
      axios.get(`${API_URL}/api/points/qrcode/${user.id}`, axiosConfig())
        .then(qrResponse => {
          if (qrResponse.data?.data) {
            const qrData = {
              data: {
                userId: qrResponse.data.data.userId,
                hash: qrResponse.data.data.hash,
                nom: qrResponse.data.data.nom,
                email: qrResponse.data.data.email,
                timestamp: qrResponse.data.data.timestamp
              }
            };
            setQRCodeData(qrData);
            console.log("qr data:qrResponse.data?.data")
          }
        })
        .catch(err => {
          console.error('Erreur lors du rafraîchissement du QR code:', err);
        });
    }
  }, 5 * 60 * 1000); // 5 minutes in milliseconds

  // Cleanup interval on component unmount
  return () => clearInterval(interval);
}, [user?.id]);






  // Recuperation des magasins===================================
  const [store, setStore] = useState<Store | undefined>();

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
        montantRemise: 5, // Montant de remise par badge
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
            <div className="flex items-center gap-4">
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
              {qrCodeData && (
                <div className="hidden sm:block">
                  {/* Affichage correct du QR code */}
                  <QRDisplay userId={String(qrCodeData?.data?.userId)} size={80} />
                </div>
              )}
            </div>
          </div>
          {/* QR Code mobile */}
          {qrCodeData && (
            <div className="sm:hhidden flex justify-end mt-4">
              <button
                onClick={() => setShowQRModal(true)}
                className="p-2 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow"
              >
                <QRDisplay userId={String(qrCodeData?.data?.userId)} size={60} />
              </button>
            </div>
          )}
        </CardHeader>
      </Card>

      {/* Modal QR Code pour mobile */}
      {showQRModal && qrCodeData && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-800">Votre QR Code</h3>
              <button
                onClick={() => setShowQRModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="flex justify-center">
              <QRDisplay userId={String(qrCodeData?.data?.userId)} size={200} />
            </div>
            <p className="text-center text-sm text-gray-600 mt-4">
              Présentez ce QR code lors de vos achats
            </p>
          </div>
        </div>
      )}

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
                      <span className="text-white text-[10px] sm:text-xs mt-1">20€</span>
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
              Recevez un cachet par tranche d'achat de {program.montant_declenchement} €
            </p>
            <p className="text-[10px] sm:text-xs text-gray-500">
              Une carte complétée donne droit à une remise de {5}€ sur votre prochain achat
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

