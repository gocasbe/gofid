'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Star, Gift, Award, Crown, Sparkles, Check, Download } from 'lucide-react';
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
import { useUserQRCode } from '@/services/user.api';
// @ts-ignore: No types for dom-to-image-more
import * as htmlToImage from 'html-to-image';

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
interface QRCodeResponse {
  data: {
    userId: number;
    hash: string;
    nom: string;
    email?: string;
    timestamp: string;
  }
}

const LoyaltyCard = () => {
  const [clientData, setClientData] = useState<ClientData | null>(null);
  const [program, setProgram] = useState<LoyaltyProgram | null>(null);
  const [loading, setLoading] = useState(true);
  const [showBadgeAnimation, setShowBadgeAnimation] = useState(false);
  const [newBadge, setNewBadge] = useState<Badge | null>(null);
  const [badges, setBadges] = useState<Badge[]>([]);
  const [isDownloading, setIsDownloading] = useState(false);

 const [qrCodeInfo, setQrCodeInfo] = useState<QRCodeResponse|null>(null);

  // Ref pour capturer la carte
  const cardRef = useRef<HTMLDivElement>(null);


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
        setStore(response.data.store)
        localStorage.setItem("userId", response.data.id)
        // console.log("Informations utilisateur :", response.data.user);
        // console.log("StoreData:",response.data.store)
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

 // Récupérer l'ID utilisateur depuis le localStorage (ou autre source)

// console.log("USERID:", user?.id);
// Utiliser le hook pour récupérer les infos du QR code
const { data: qrData, isLoading: qrLoading, error: qrError } = useUserQRCode(user?.id ? String(user.id) : undefined);

useEffect(() => {
  if (qrData) {
    // console.log("Qr data:", qrData);
    setQrCodeInfo(qrData);
  }
}, [qrData]);

  useEffect(() => {
    if (!user?.id) return;
    
    const fetchPoints = async () => {
      try {
        const response = await axios.get(
          `${API_URL}/api/users/${user.id}/points`,axiosConfig()
        );
        // console.log("Points récupérés :", response.data.totalPoints);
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

//====================================================
useEffect(() => {
  if (store?.loyaltyProgram) {
    setProgram(store.loyaltyProgram);
  }
  // console.log('Programm: ', store?.loyaltyProgram);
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

  // Fonction pour télécharger la carte
  const downloadCard = async () => {
    if (!cardRef.current) return;
    setIsDownloading(true);
    try {
      const node = cardRef.current;
      const scale = 2;
      const style = {
        transform: `scale(${scale})`,
        transformOrigin: 'top left',
        width: `${node.offsetWidth}px`,
        height: `${node.offsetHeight}px`,
      };
      const dataUrl = await htmlToImage.toPng(node, {
        backgroundColor: '#ffffff',
        cacheBust: true,
        width: node.offsetWidth * scale,
        height: node.offsetHeight * scale,
        style,
      });
      const link = document.createElement('a');
      link.download = `carte-fidelite-${clientData?.prenom}-${clientData?.nom}.png`;
      link.href = dataUrl;
      link.click();
      toast.success('Carte téléchargée avec succès !');
    } catch (error) {
      console.error('Erreur lors du téléchargement:', error);
      toast.error('Erreur lors du téléchargement de la carte');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      {/* Bouton de téléchargement */}
      <div className="flex justify-end">
        <button
          onClick={downloadCard}
          disabled={isDownloading}
          className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white px-4 py-2 rounded-lg font-medium transition-colors duration-200 shadow-md"
        >
          <Download className="w-4 h-4" />
          {isDownloading ? 'Téléchargement...' : 'Télécharger ma carte'}
        </button>
      </div>

      {/* Contenu de la carte à capturer */}
      <div ref={cardRef} className="space-y-6 bg-white p-6 rounded-xl shadow-lg">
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

              {/* qrcode */}
             
               
              <div  className="relative rright-20 md:right-0 top-0  flex justify-end md:justify-center items-center p-0 md:p-0"
                   style={{ minWidth: 0 }}>
                <CardContent className="flex justify-end md:justify-center items-center p-0" >
                  <QRDisplay userId={JSON.stringify(qrCodeInfo)} size={100} dialogSize={300} borderColor='#f26142' bgColor='#fff' dialogBgColor='none' />
                </CardContent>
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
    </div>
  );

};

export default LoyaltyCard;

function handleError(err: unknown) {
            throw new Error('Function not implemented.');
        }



