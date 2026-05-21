/* eslint-disable react-hooks/rules-of-hooks */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { 
  Scan, 
  Gift, 
  History, 
  Zap, 
  Star, 
  Bell, 
  ChevronRight, 
  TrendingUp, 
  Calendar, 
  Award,
  Sparkles,
  ArrowUpRight,
  Settings,
  User,
  BarChart4,
  Shield
} from "lucide-react";
import Link from "next/link";
import { IconType } from "react-icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useRouter } from "next/navigation";
import useAutoLogin from "@/hooks/usecheckLogin";
import axios from "axios";
import { Transaction, TransactionResponse } from "@/types/types.interface";
import QRDisplay from "@/components/QRDisplay";
import * as Dialog from '@radix-ui/react-dialog';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Loader from "@/components/loader/loader";
import { motion } from "framer-motion";
import { colors } from "@/utils/colors";
import { API_URL, axiosConfig } from "@/lib/axios-config";
import { toast } from "sonner";
interface QRCodeResponse {
  data: {
    userId: number;
    hash: string;
    nom: string;
    email?: string;
    timestamp: string;
  }
}




// types/User.ts
interface UseTransactionsParams {
    clientId: string;
    magasinId?: string;
    setTransaction():void
}

// fonction pour fetch les transaction

export interface User {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  telephone: string | null;
  type_utilisateur: "ADMIN" | "CLIENT" | string;
  photo_profil: string | null;
  actif: boolean;
  createdAt: string;
  updatedAt: string;
}

interface ErrorPageProps {
  error: string | Error;
}

function QuickAction({
  icon: Icon,
  title,
  description,
  href,
  color = "primary",
}: {
  icon: IconType;
  title: string;
  description: string;
  href: string;
  color?: string;
}) {
  const [isHovered, setIsHovered] = useState(false);

  const colorClasses = {
    primary: {
      bg: "bg-[#F25828]/10",
      hover: "group-hover:bg-[#F25828]/20",
      text: "text-[#F25828]",
    },
    blue: {
      bg: "bg-[#2093d1]/10",
      hover: "group-hover:bg-[#2093d1]/20",
      text: "text-[#2093d1]",
    },
    purple: {
      bg: "bg-purple-100",
      hover: "group-hover:bg-purple-200",
      text: "text-purple-600",
    },
    green: {
      bg: "bg-[#008000]/10",
      hover: "group-hover:bg-[#008000]/20",
      text: "text-[#008000]",
    },
    amber: {
      bg: "bg-[#F25828]/10",
      hover: "group-hover:bg-[#F25828]/20",
      text: "text-[#F25828]",
    },
  };

  const colorClass = colorClasses[color as keyof typeof colorClasses] || colorClasses.primary;
 
  return (
    <Link 
      href={href} 
      className="block h-full"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Card className="hover:scale-[1.02] transition-all duration-300 cursor-pointer h-full group hover:shadow-lg rounded-xl border border-stroke overflow-hidden">
        <div className="p-4 sm:p-6 flex items-center gap-3 sm:gap-4 relative">
          <div className={`p-3 sm:p-4 rounded-lg ${colorClass.bg} ${colorClass.hover} transition-colors duration-300`}>
            <Icon className={`w-6 h-6 sm:w-8 sm:h-8 ${colorClass.text}`} />
          </div>
          <div className="flex-1">
            <span className="font-semibold text-base sm:text-lg text-gray-900">
              {title}
            </span>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1">
              {description}
            </p>
          </div>
          <div className={`transition-all duration-300 ${isHovered ? 'translate-x-0 opacity-100' : 'translate-x-2 opacity-0'}`}>
            <ChevronRight className={`w-5 h-5 ${colorClass.text}`} />
          </div>
        </div>
      </Card>
    </Link>
  );
}

export default function DashboardPage() {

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
 const [qrCodeData, setQRCodeData] = useState<QRCodeResponse | null>(null);
  const progressValue = points ? (points / 1000) * 100 : 0;
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notifications, setNotifications] = useState(3); // Exemple de notifications
  const [showNotificationPanel, setShowNotificationPanel] = useState(false);
 const [showQRModal, setShowQRModal] = useState(false);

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
          `${API_URL}/api/auth/me`,
          {
            headers: {           
              Authorization: `Bearer ${token}`, // Ajouter le token dans les en-têtes
            },
          }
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
    
    const fetchNumberTransactions = async () => {
      try {
        const response = await axios.get(
          `${API_URL}/api/users/${user.id}/number_transactions`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("authToken")}`,
            },
          }
        );
        console.log("Nombre de transactions :", response.data.transactionCount);
        setNbreTrans(response.data.transactionCount);
      } catch (error) {
        console.error(
          "Erreur lors de la récupération du nombre de transactions:",
          error
        );
      }
    };
    
    const fetchPoints = async () => {
      try {
        const response = await axios.get(
          `${API_URL}/api/users/${user.id}/points`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("authToken")}`,
            },
          }
        );
        console.log("Points récupérés :", response.data.totalPoints);
        setPoints(response.data.totalPoints);
      } catch (error) {
        console.error("Erreur lors de la récupération des points:", error);
      }
    };
    
    fetchNumberTransactions();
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
        handleError(err);
      }
    };

    fetchUser();
  }, []);

  useEffect(() => 
    {
    const fetchTransactions = async () => {
      if (!user?.id) return;
      
      setIsLoading2(true);
      try {
        const token = localStorage.getItem("authToken");

        if (!token) {
          throw new Error("Token non disponible");
        }

        const response = await axios.get<TransactionResponse>(
          `${API_URL}/api/transactions/history/${user.id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        // Filtrer les transactions selon le filtre actif
        const allTransactions = response.data.data;
        let filteredTransactions = allTransactions;
        
        if (filter === "validated") {
          filteredTransactions = allTransactions.filter(tx => tx.statut === "VALIDEE");
        } else if (filter === "pending") {
          filteredTransactions = allTransactions.filter(tx => tx.statut === "EN_ATTENTE");
        } else if (filter === "rejected") {
          filteredTransactions = allTransactions.filter(tx => tx.statut === "REJETEE");
        }
        
        setTransactions(filteredTransactions);
        setError(null);
      } catch (err) {
        console.error(
          "Erreur lors de la récupération des transactions:",
          err
        );
        handleError(err);
      } finally {
        setIsLoading2(false);
      }
    };

    fetchTransactions();
  }, [user, filter]);










// // Effet pour récupérer le QR code de l'utilisateur
  const profileInputRef = useRef<HTMLInputElement>(null);
  // Récupération des données utilisateur et du QR code à l'ouverture de la page
   const [profilePreview, setProfilePreview] = useState<string>('');
  useEffect(() => {
    const fetchUserAndQRCode = async () => {
      try {
        // Récupération des données utilisateur
        const userResponse = await axios.get(`${API_URL}/api/auth/me`, axiosConfig());

        const userData = userResponse.data?.user;
        setUser(userData);
        setProfilePreview(userData?.photo_profil || '');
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

  // Effet pour ouvrir automatiquement le modal QR Code après connexion
  useEffect(() => {
    if (qrCodeData && user?.type_utilisateur === "CLIENT") {
      // Ouvrir le modal après un court délai pour laisser l'animation de la page se terminer
      const timer = setTimeout(() => {
        setShowQRModal(true);
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [qrCodeData, user?.type_utilisateur]);

  












  // Page d'erreur= ===============================================
  const ErrorPage = ({ error }: ErrorPageProps) => {
    // Convertir l'erreur en string si elle est de type Error
    const errorMessage = error instanceof Error ? error.message : error;

    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4 py-12">
        <div className="max-w-md w-full bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="bg-red-600 h-2"></div>
          
          <div className="p-6">
            <div className="flex items-center justify-center mb-6">
              <div className="bg-red-100 rounded-full p-3">
                <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
              </div>
            </div>
            
            <h2 className="text-center text-2xl font-bold text-gray-800 mb-2">Une erreur est survenue</h2>
            
            <div className="bg-red-50 border border-red-100 rounded-md p-4 mb-6">
              <p className="text-red-700 text-sm font-medium break-words">{errorMessage}</p>
            </div>
            
            <button 
              onClick={() => window.location.reload()} 
              className="w-full bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded transition duration-150 ease-in-out"
            >
              Réessayer
            </button>
          </div>
          
          <div className="bg-gray-50 px-6 py-4 border-t border-gray-100">
            <p className="text-sm text-gray-600 text-center">
              Si le problème persiste, veuillez contacter le support technique.
            </p>
          </div>
        </div>
      </div>
    );
  };

  // Utilisation dans votre code
  if (error) {
    return <ErrorPage error={error} />;
  }

  // Composant de loader plein écran=========================================================
if (!user) {
    return  <Loader 
    message="Patientez..." 
    size="lg" 
    className="backdrop-blur-sm"
  />;
  }

  // Fonction pour gérer les actions rapides==================================================
  const handleQuickAction = async (action: string) => {
    setIsLoading((prev) => ({ ...prev, [action]: true }));
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsLoading((prev) => ({ ...prev, [action]: false }));
    router.push(`/${action}`);
  };

  // Fonction pour basculer le panneau de notifications
  const toggleNotificationPanel = () => {
    setShowNotificationPanel(!showNotificationPanel);
  };

  // Définition du niveau utilisateur basé sur les points
  const getUserLevel = () => {
    if (!points) return { level: "Bronze", color: "text-amber-600", bg: "bg-amber-100" };
    if (points < 100) return { level: "Bronze", color: "text-amber-600", bg: "bg-amber-100" };
    if (points < 500) return { level: "Silver", color: "text-gray-500", bg: "bg-gray-100" };
    return { level: "Gold", color: "text-yellow-500", bg: "bg-yellow-100" };
  };

  const userLevel = getUserLevel();

  // Notifications fictives
  const mockNotifications = [
    { id: 1, title: "Nouvelle récompense disponible", message: "Vous pouvez maintenant échanger vos points contre une réduction de 10%", time: "Il y a 1 heure" },
    { id: 2, title: "Transaction confirmée", message: "Votre transaction chez Café Express a été confirmée", time: "Il y a 1 jour" },
    { id: 3, title: "Bienvenue sur la plateforme", message: "Découvrez toutes les fonctionnalités de notre application", time: "Il y a 2 jours" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F25828]/5 via-white to-white">
      <div className="container mx-auto p-4 sm:p-6 space-y-6">
        {/* En-tête du dashboard avec animation */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-xl shadow-sm border border-gray-100"
        >
          <div className="flex items-center gap-4">
            <Avatar className="w-16 h-16 border-2 border-[#F25828] shadow-md">
              <AvatarImage src={user.photo_profil || ""} alt={user.nom} />
              <AvatarFallback className="bg-[#F25828]/10 text-[#F25828] font-bold text-xl">
                {user.nom.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-[#2093d1] to-[#F25828] bg-clip-text text-transparent">
                Bonjour, {user.nom} {user.prenom} 👋
              </h1>
              <p className="text-sm mt-1" style={{ color: colors.darkGray }}>
                Bienvenue sur votre tableau de bord
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              className="flex items-center gap-2 border-gray-200 hover:bg-[#F25828]/5 transition-colors duration-300"
              onClick={() => router.push('/profile')}
            >
              <User className="w-4 h-4 text-[#F25828]" />
              <span style={{ color: colors.darkGray }}>Profil</span>
            </Button>
            
            <Button
              variant="outline"
              className="flex items-center gap-2 border-gray-200 hover:bg-[#F25828]/5 transition-colors duration-300"
              onClick={() => router.push('/parametres')}
            >
              <Settings className="w-4 h-4 text-[#F25828]" />
              <span style={{ color: colors.darkGray }}>Paramètres</span>
            </Button>
          </div>
        </motion.div>

         {/* Message de bienvenue avec animation */}
         <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="bg-white p-6 rounded-xl shadow-sm border border-gray-100"
        >
          <div className="border-l-4 border-[#F25828] pl-4">
            <p className="text-[#6C6D71] font-medium">
              {user.type_utilisateur === "CLIENT"
                ? "Merci de votre fidélité ! Continuez à accumuler des points en effectuant des transactions et profitez de nos récompenses exclusives."
                : "Bienvenue sur le tableau de bord administrateur. Gérez les utilisateurs, suivez les transactions et optimisez les performances de la plateforme."}
            </p>
          </div>
        </motion.div>

        
        {/* affiche le qrcode de l'utilisateur ici en etant responsive */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mt-6"
        >
              {/* QR Code */}
                        {user?.type_utilisateur === "CLIENT" && (
                          <Card className="border-gray-100 overflow-hidden">
                            <div className={`h-1 bg-gradient-to-r from-[${colors.orange}] to-[${colors.orangeDark}] rounded-t-xl`} />
                            <CardHeader>      
                              <CardTitle className="text-lg" style={{ color: colors.darkGray }}>Mon QR Code</CardTitle>
                              <p className="text-sm" style={{ color: colors.gray }}>
                                Présentez ce QR code lors de vos achats pour cumuler des points
                              </p>
                            </CardHeader>
                            <CardContent>
                              <div className="flex flex-col items-center space-y-4">
                                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                                  <QRDisplay userId={JSON.stringify(qrCodeData)} />
                                </div>
                                <div className="text-center">
                                  <p className="text-sm font-medium" style={{ color: colors.darkGray }}>
                                    {user.prenom} {user.nom}
                                  </p>
                                  <p className="text-xs" style={{ color: colors.gray }}>
                                    Code mis à jour toutes les 5 minutes
                                  </p>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        )}
        </motion.div>


       
       

        {/* Cartes de statistiques avec animation */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <Card className="border-gray-100 hover:shadow-md transition-shadow duration-300">
              <div className="h-1 bg-gradient-to-r from-[#F25828] to-[#2093d1] rounded-t-xl" />
              <CardHeader>
                <CardTitle className="text-lg" style={{ color: colors.darkGray }}>Points de fidélité</CardTitle>
                <CardDescription style={{ color: colors.gray }}>Total accumulé</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <Star className="w-5 h-5 text-[#F25828]" />
                  <span className="text-2xl font-bold" style={{ color: colors.darkGray }}>{points || 0}</span>
                </div>
                <div className="mt-4 h-2 bg-gray-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progressValue}%` }}
                    transition={{ duration: 1, delay: 0.5 }}
                    className="h-full bg-gradient-to-r from-[#F25828] to-[#2093d1]"
                  />
                </div>
                <p className="text-xs mt-2" style={{ color: colors.gray }}>
                  {1000 - (points || 0)} points jusqu'au prochain niveau
                </p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <Card className="border-gray-100 hover:shadow-md transition-shadow duration-300">
              <div className="h-1 bg-gradient-to-r from-[#2093d1] to-[#F25828] rounded-t-xl" />
              <CardHeader>
                <CardTitle className="text-lg" style={{ color: colors.darkGray }}>Transactions</CardTitle>
                <CardDescription style={{ color: colors.gray }}>Ce mois</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <History className="w-5 h-5 text-[#2093d1]" />
                  <span className="text-2xl font-bold" style={{ color: colors.darkGray }}>{nbreTrans || 0}</span>
                </div>
                <div className="flex items-center gap-2 mt-4">
                  <TrendingUp className="w-4 h-4 text-green-500" />
                  <span className="text-sm" style={{ color: colors.gray }}>+12% par rapport au mois dernier</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            <Card className="border-gray-100 hover:shadow-md transition-shadow duration-300">
              <div className="h-1 bg-gradient-to-r from-[#F25828] to-[#2093d1] rounded-t-xl" />
              <CardHeader>
                <CardTitle className="text-lg" style={{ color: colors.darkGray }}>Niveau actuel</CardTitle>
                <CardDescription style={{ color: colors.gray }}>Basé sur vos points</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-[#F25828]" />
                  <span className="text-2xl font-bold" style={{ color: colors.darkGray }}>
                    {userLevel.level}
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-4">
                  <Sparkles className="w-4 h-4 text-[#F25828]" />
                  <span className="text-sm" style={{ color: colors.gray }}>
                    {points && points >= 1000 
                      ? "Profitez des avantages Gold!" 
                      : "Plus que quelques points pour le niveau Gold"}
                  </span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>


                       

        {/* Actions rapides avec animation */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-4"
        >
          {user.type_utilisateur === "CLIENT" && (
            <>
              <QuickAction
                icon={Scan}
                title="Scanner une facture"
                description="Gagnez des points en scannant vos factures"
                href="/scan"
                color="blue"
              />
              {/* <QuickAction
                icon={Gift}
                title="Récompenses disponibles"
                description="Découvrez les récompenses que vous pouvez obtenir"
                href="/rewards"
                color="primary"
              /> */}
            </>
          )}
          <QuickAction
            icon={History}
            title="Historique des transactions"
            description="Consultez vos transactions récentes"
            href="/transactions"
            color="green"
          />
          {user.type_utilisateur === "ADMIN" && (
            <QuickAction
              icon={Settings}
              title="Administration"
              description="Gérez les utilisateurs et paramètres"
              href="/admin"
              color="amber"
            />
          )}
        </motion.div>

        {/* Code QR avec animation */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.7 }}
        >
          <Card className="border-gray-100 hover:shadow-md transition-shadow duration-300">
            <div className="h-1 bg-gradient-to-r from-[#2093d1] to-[#F25828] rounded-t-xl" />
            <CardHeader>
              <CardTitle className="text-lg" style={{ color: colors.darkGray }}>Dernières transactions</CardTitle>
              <CardDescription style={{ color: colors.gray }}>
                Vos 10 transactions les plus récentes
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadin2 ? (
                <div className="flex justify-center p-8">
                  <Loader size="sm" message="Chargement des transactions..." />
                </div>
              ) : transactions.length === 0 ? (
                <div className="text-center p-8 text-gray-500">
                  Aucune transaction à afficher
                </div>
              ) : (
                <div className="space-y-4">
                  {transactions.slice(0, 10).map((transaction, index) => (
                    <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-full ${
                          transaction.statut === "VALIDEE" ? "bg-green-100" :
                          transaction.statut === "EN_ATTENTE" ? "bg-yellow-100" : "bg-red-100"
                        }`}>
                          <TrendingUp className={`w-4 h-4 ${
                            transaction.statut === "VALIDEE" ? "text-green-600" :
                            transaction.statut === "EN_ATTENTE" ? "text-yellow-600" : "text-red-600"
                          }`} />
                        </div>
                        
                        <div>
                          {transaction.montant && transaction.montant !== "N/A" && <p className="font-medium text-sm">{transaction.montant} </p>}
                          <p className="text-xs text-gray-500">{transaction.points} Points</p>

                          {/* <p className="text-xs text-gray-500">{new Date(transaction.createdAt).toLocaleDateString()}</p> */}
                        </div>
                       
                      </div>
                    
                       <p className="text-xs text-gray-500">{transaction.magasin} </p>
  {/* <Badge className={`bg-[${colors.orange}]`} variant={
                        transaction.statut === "VALIDEE" ? "default" :
                        transaction.statut === "EN_ATTENTE" ? "outline" : "destructive"
                      }>
                        {transaction.statut}
                      </Badge> */}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
      
      {/* Bouton WhatsApp flottant */}
      <Link href="/contact" className="fixed bottom-6 right-6 z-50">
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, delay: 1 }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          className="bg-green-500 hover:bg-green-600 text-white p-4 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer"
        >
          <Image 
            src="/images/wa.png" 
            alt="WhatsApp Contact" 
            width={24} 
            height={24}
            className="w-6 h-6"
          />
        </motion.div>
      </Link>

      {/* Modal plein écran pour le QR Code */}
      <Dialog.Root open={showQRModal} onOpenChange={setShowQRModal}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/80 z-50 backdrop-blur-sm" />
          <Dialog.Content className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4 bg-gradient-to-b from-[#F25828]/5 to-white">
            <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl overflow-hidden">
              <div className="h-2 bg-gradient-to-r from-[#F25828] to-[#2093d1]" />
              <div className="p-8 text-center">
                <Dialog.Title className="text-2xl font-bold mb-2" style={{ color: colors.darkGray }}>
                  🎫 Ma Carte de Fidélité
                </Dialog.Title>
                <Dialog.Description className="text-sm mb-6" style={{ color: colors.gray }}>
                  Présentez ce QR code lors de vos achats pour cumuler des points
                </Dialog.Description>

                {qrCodeData?.data?.hash && (
                  <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-200 mb-6">
                    <QRDisplay 
                      userId={JSON.stringify(qrCodeData)} 
                      size={300}
                      dialogSize={340}
                    />
                  </div>
                )}

                <div className="mb-6">
                  <p className="text-lg font-bold" style={{ color: colors.darkGray }}>
                    {user?.prenom} {user?.nom}
                  </p>
                  <p className="text-sm" style={{ color: colors.gray }}>
                    Code mis à jour automatiquement toutes les 5 minutes
                  </p>
                </div>

                <Dialog.Close asChild>
                  <Button 
                    className="w-full bg-[#F25828] hover:bg-[#F25828]/90 text-white font-medium py-3 px-6 rounded-lg transition-all duration-300"
                  >
                    Fermer
                  </Button>
                </Dialog.Close>
              </div>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}

function handleError(err: unknown) {
  throw new Error("Function not implemented.");
}