/* eslint-disable react-hooks/rules-of-hooks */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useEffect, useState } from "react";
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
  Shield,
  Loader2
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useTransactionHistory, useUserById } from "@/services/user.api";
import { colors } from "@/utils/colors";
import { motion } from "framer-motion";
import { axiosConfig, API_URL } from "@/lib/axios-config";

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

  return (
    <Link 
      href={href} 
      className="block h-full"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Card className="hover:scale-[1.02] transition-all duration-300 cursor-pointer h-full group hover:shadow-lg rounded-xl border border-gray-100 overflow-hidden">
        <div className="p-4 sm:p-6 flex items-center gap-3 sm:gap-4 relative">
          <div className={`p-3 sm:p-4 rounded-lg bg-orange-50 group-hover:bg-orange-100 transition-colors duration-300`}>
            <Icon className="w-6 h-6 sm:w-8 sm:h-8" style={{ color: colors.orange }} />
          </div>
          <div className="flex-1">
            <span className="font-semibold text-base sm:text-lg" style={{ color: colors.darkGray }}>
              {title}
            </span>
            <p className="text-xs sm:text-sm mt-1" style={{ color: colors.darkGray }}>
              {description}
            </p>
          </div>
          <div className={`transition-all duration-300 ${isHovered ? 'translate-x-0 opacity-100' : 'translate-x-2 opacity-0'}`}>
            <ChevronRight className="w-5 h-5" style={{ color: colors.orange }} />
          </div>
        </div>
      </Card>
    </Link>
  );
}

export default function DashboardPage() {
  useAutoLogin();
  const router = useRouter();
  
  // État global du composant
  const [user, setUser] = useState<User | null>(null);
  const [isLoadingUser, setIsLoadingUser] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [points, setPoints] = useState<number | null>(null);
  const [nbreTrans, setNbreTrans] = useState<number | null>(null);
  const [selectedTab, setSelectedTab] = useState("overview");
  const [showNotificationPanel, setShowNotificationPanel] = useState(false);

  // État des chargements spécifiques
  const [loadingStates, setLoadingStates] = useState({
    leaderboard: false,
    scan: false,
    rewards: false,
    transactions: false
  });

  // Effet pour récupérer les informations utilisateur
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const token = localStorage.getItem("authToken");

        if (!token) {
          setError("Session expirée. Veuillez vous reconnecter.");
          router.push('/login');
          return;
        }

        const response = await axios.get(
          `${API_URL}/api/auth/me`, axiosConfig()
        );

        // Validation détaillée des données utilisateur
        if (!response.data) {
          throw new Error("Réponse invalide du serveur");
        }

        if (!response.data.data) {
          throw new Error("Structure de données invalide");
        }

        const userData = response.data.data.user;
        if (!userData) {
          throw new Error("Données utilisateur non trouvées");
        }

        // Vérification des champs requis
        if (!userData.id || !userData.nom || !userData.prenom || !userData.type_utilisateur) {
          throw new Error("Informations utilisateur incomplètes");
        }

        setUser(userData);
        
        if (response.data.id) {
          localStorage.setItem("userId", response.data.id);
        }

      } catch (err) {
        console.error("Erreur lors de la récupération des informations utilisateur:", err);
        
        // Gestion spécifique des erreurs
        if (axios.isAxiosError(err)) {
          if (err.response?.status === 401) {
            setError("Session expirée. Veuillez vous reconnecter.");
            localStorage.removeItem("authToken");
            router.push('/login');
          } else if (err.response?.status === 404) {
            setError("Utilisateur non trouvé. Veuillez vous reconnecter.");
            localStorage.removeItem("authToken");
            router.push('/login');
          } else {
            setError(err.response?.data?.message || "Erreur de connexion au serveur");
          }
        } else if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("Une erreur inattendue est survenue");
        }
      } finally {
        setIsLoadingUser(false);
      }
    };

    fetchUser();
  }, [router]);

  // Effet pour récupérer les points et transactions
  useEffect(() => {
    const fetchUserData = async () => {
      if (!user?.id) return;

      try {
        const [pointsResponse, transResponse] = await Promise.all([
          axios.get(`${API_URL}/api/users/${user.id}/points`, {
            headers: { Authorization: `Bearer ${localStorage.getItem("authToken")}` },
          }),
          axios.get(`${API_URL}/api/users/${user.id}/number_transactions`, {
            headers: { Authorization: `Bearer ${localStorage.getItem("authToken")}` },
          }),
        ]);

        setPoints(pointsResponse.data.totalPoints);
        setNbreTrans(transResponse.data.transactionCount);
      } catch (err) {
        handleError(err, setError, router);
      }
    };

    if (user) {
      fetchUserData();
    }
  }, [user, router]);

  // Affichage du loader pendant le chargement
  if (isLoadingUser) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin" style={{ color: colors.orange }} />
          <p className="text-sm" style={{ color: colors.darkGray }}>Chargement...</p>
        </div>
      </div>
    );
  }

  // Affichage de l'erreur si présente
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4">
        <div className="text-center">
          <Shield className="w-16 h-16 mx-auto mb-4" style={{ color: colors.orange }} />
          <h1 className="text-2xl font-bold mb-2" style={{ color: colors.darkGray }}>Une erreur est survenue</h1>
          <p className="text-sm mb-4" style={{ color: colors.darkGray }}>{error}</p>
          <Button 
            onClick={() => router.push('/login')}
            className="bg-orange-500 hover:bg-orange-600 text-white"
          >
            Retourner à la connexion
          </Button>
        </div>
      </div>
    );
  }

  // Protection contre l'absence de données utilisateur
  if (!user) {
    router.push('/login');
    return null;
  }

  const progressValue = points ? (points / 1000) * 100 : 0;
  const [notifications, setNotifications] = useState(3);

  // variables =======================================================
  const [isLoading, setIsLoading] = useState({
    leaderboard: false,
    scan: false,
    rewards: false,
    transactions: false,
  });
  const [isPageLoaded, setIsPageLoaded] = useState(false);
  const [recentTransactions, setRecentTransaction] = useState<Transaction[]>([
    {
      id: 1,
      date: "09/05/2025",
      magasin: "Café Express",
      magasin_logo: null,
      montant: "25.00",
      points: "250",
      statut: "Validée",
      facture_id: null,
      description: "Achat café et viennoiseries"
    }
  ]);

  const [filter, setFilter] = useState<"all" | "validated" | "pending" | "rejected">("all");
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  const [isLoadin2, setIsLoading2] = useState(true);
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
        handleError(err, setError, router);
      } finally {
        setIsLoading2(false);
      }
    };

    fetchTransactions();
  }, [user, filter, router]);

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
    <div className="container mx-auto p-4 sm:p-6 space-y-6">
      {/* En-tête du dashboard */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold" style={{ color: colors.darkGray }}>
            Tableau de bord
          </h1>
          <p className="text-sm mt-1" style={{ color: colors.gray }}>
            Bienvenue, {user.nom} {user.prenom}
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            className="flex items-center gap-2 border-gray-200 hover:bg-orange-50"
            onClick={() => router.push('/profile')}
          >
            <User className="w-4 h-4" style={{ color: colors.darkGray }} />
            <span style={{ color: colors.darkGray }}>Profil</span>
          </Button>
          
          <Button
            variant="outline"
            className="flex items-center gap-2 border-gray-200 hover:bg-orange-50"
            onClick={() => router.push('/parametres')}
          >
            <Settings className="w-4 h-4" style={{ color: colors.darkGray }} />
            <span style={{ color: colors.darkGray }}>Paramètres</span>
          </Button>
        </div>
      </div>

      {/* Cartes de statistiques */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card className="border-gray-100">
          <CardHeader>
            <CardTitle className="text-lg" style={{ color: colors.darkGray }}>Points de fidélité</CardTitle>
            <CardDescription style={{ color: colors.gray }}>Total accumulé</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Star className="w-5 h-5" style={{ color: colors.orange }} />
              <span className="text-2xl font-bold" style={{ color: colors.darkGray }}>{points || 0}</span>
            </div>
            <Progress value={progressValue} className="mt-4 bg-gray-100">
              <div className="h-2 rounded-full" style={{ width: `${progressValue}%`, backgroundColor: colors.orange }} />
            </Progress>
            <p className="text-xs mt-2" style={{ color: colors.gray }}>
              {1000 - (points || 0)} points jusqu'au prochain niveau
            </p>
          </CardContent>
        </Card>

        <Card className="border-gray-100">
          <CardHeader>
            <CardTitle className="text-lg" style={{ color: colors.darkGray }}>Transactions</CardTitle>
            <CardDescription style={{ color: colors.gray }}>Ce mois</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <History className="w-5 h-5" style={{ color: colors.orange }} />
              <span className="text-2xl font-bold" style={{ color: colors.darkGray }}>{nbreTrans || 0}</span>
            </div>
            <div className="flex items-center gap-2 mt-4">
              <TrendingUp className="w-4 h-4" style={{ color: colors.green }} />
              <span className="text-sm" style={{ color: colors.gray }}>+12% par rapport au mois dernier</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-gray-100 sm:col-span-2 lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-lg" style={{ color: colors.darkGray }}>Niveau actuel</CardTitle>
            <CardDescription style={{ color: colors.gray }}>Basé sur vos points</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5" style={{ color: colors.orange }} />
              <span className="text-2xl font-bold" style={{ color: colors.darkGray }}>
                {points && points >= 1000 ? "Gold" : "Silver"}
              </span>
            </div>
            <div className="flex items-center gap-2 mt-4">
              <Sparkles className="w-4 h-4" style={{ color: colors.orange }} />
              <span className="text-sm" style={{ color: colors.gray }}>
                {points && points >= 1000 
                  ? "Profitez des avantages Gold!" 
                  : "Plus que quelques points pour le niveau Gold"}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Actions rapides */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <QuickAction
          icon={Scan}
          title="Scanner une facture"
          description="Gagnez des points en scannant vos factures"
          href="/scan"
        />
        <QuickAction
          icon={Gift}
          title="Récompenses disponibles"
          description="Découvrez les récompenses que vous pouvez obtenir"
          href="/rewards"
        />
        <QuickAction
          icon={History}
          title="Historique des transactions"
          description="Consultez vos transactions récentes"
          href="/transactions"
        />
      </div>

      {/* Code QR */}
      <Card className="border-gray-100">
        <CardHeader>
          <CardTitle className="text-lg" style={{ color: colors.darkGray }}>Votre code QR</CardTitle>
          <CardDescription style={{ color: colors.gray }}>
            Présentez ce code lors de vos achats pour gagner des points
          </CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center">
          <QRDisplay userId={user.id} />
        </CardContent>
      </Card>
    </div>
  );
}

function handleError(
  err: unknown,
  setError: (error: string) => void,
  router: { push: (path: string) => void }
) {
  if (typeof err === "object" && err !== null && "response" in err) {
    const errorWithResponse = err as {
      response?: { data?: { message?: string } };
    };
    setError(errorWithResponse.response?.data?.message || "Erreur inconnue");
  } else if (err instanceof Error) {
    setError(err.message);
  } else {
    setError("Une erreur inattendue est survenue");
  }
  
  // Rediriger vers la page de connexion en cas d'erreur d'authentification
  if (axios.isAxiosError(err) && err.response?.status === 401) {
    router.push('/login');
  }
}
