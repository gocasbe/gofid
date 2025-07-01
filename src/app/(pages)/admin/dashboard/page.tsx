/* eslint-disable react-hooks/rules-of-hooks */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import { colors } from '@/utils/colors';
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
  Camera,
  X,
  Plus,
  Check,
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
import { Store, Transaction, TransactionResponse } from "@/types/types.interface";
import QRDisplay from "@/components/QRDisplay";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useTransactionHistory, useUserById } from "@/services/user.api";
import QRScanner2 from "@/components/client/QRScanner";
import Loader from "@/components/loader/loader";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { motion } from "framer-motion";
import {API_URL} from "@/lib/axios-config";
import { useAdminDashboardStats, useMonthlyTransactions } from '@/services/adminStat.api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import {ChartAreaTransactions as TransactionPerHourChart} from "@/components/dashboard/admin/TransactionPerHourChart";

// Schema de validation pour le formulaire d'ajout de points
const addPointsSchema = z.object({
  points: z.number().min(1, "Le nombre de points doit être supérieur à 0"),
  montant: z.number().min(0.01, "Le montant doit être supérieur à 0"),
  raison: z.string().optional(),
  magasin_id: z.string().min(1, "Sélectionnez un magasin"),
});

type AddPointsFormData = z.infer<typeof addPointsSchema>;

// types/User.ts
interface UseTransactionsParams {
  clientId: string;
  magasinId?: string;
  setTransaction(): void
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

interface QRScannerProps {
  isOpen: boolean;
  onClose: () => void;
  onScanSuccess: (qrData: any) => void;
}




// Composant formulaire d'ajout de points
function AddPointsDialog({
  isOpen,
  onClose,
  qrData,
  onSubmit
}: {
  isOpen: boolean;
  onClose: () => void;
  qrData: any;
  onSubmit: (data: AddPointsFormData) => void;
}) {
  const form = useForm<AddPointsFormData>({
    resolver: zodResolver(addPointsSchema),
    defaultValues: {
      points: 0,
      montant: 0,
      raison: "",
      magasin_id: "",
    },
  });

  const [magasins] = useState([
    { id: "1", nom: "Café Express" },
    { id: "2", nom: "Supermarché Bio" },
    { id: "3", nom: "Boutique Mode" },
  ]);

  const handleSubmit = (data: AddPointsFormData) => {
    onSubmit(data);
    form.reset();
  };

  // Calculer automatiquement les points basés sur le montant (1€ = 1 point)
  const montant = form.watch("montant");
  useEffect(() => {
    if (montant > 0) {
      form.setValue("points", Math.floor(montant));
    }
  }, [montant, form]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2" style={{ color: colors.darkGray }}>
            <Plus className="h-5 w-5" style={{ color: colors.orange }} />
            Ajouter des points
          </DialogTitle>
          <DialogDescription style={{ color: colors.gray }}>
            QR Code scanné avec succès. Ajoutez les points pour ce client.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <div className="bg-green-50 border border-green-200 rounded-lg p-3">
              <div className="flex items-center gap-2 text-green-700">
                <Check className="h-4 w-4" />
                <span className="text-sm font-medium">
                  Client ID: {qrData?.userId}
                </span>
              </div>
            </div>

            <FormField
              control={form.control}
              name="magasin_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel style={{ color: colors.darkGray }}>Magasin</FormLabel>
                  <FormControl>
                    <select
                      {...field}
                      className="w-full px-3 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#F25828]"
                    >
                      <option value="">Sélectionnez un magasin</option>
                      {magasins.map((magasin) => (
                        <option key={magasin.id} value={magasin.id}>
                          {magasin.nom}
                        </option>
                      ))}
                    </select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="montant"
              render={({ field }) => (
                <FormItem>
                  <FormLabel style={{ color: colors.darkGray }}>Montant d'achat (€)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0,00"
                      {...field}
                      onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                      className="border-gray-200 focus:border-[#F25828] focus:ring-[#F25828]"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="points"
              render={({ field }) => (
                <FormItem>
                  <FormLabel style={{ color: colors.darkGray }}>Points à ajouter</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min="1"
                      placeholder="0"
                      {...field}
                      onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                      className="border-gray-200 focus:border-[#F25828] focus:ring-[#F25828]"
                    />
                  </FormControl>
                  <div className="text-xs" style={{ color: colors.gray }}>
                    Calculé automatiquement : 1€ = 1 point
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="raison"
              render={({ field }) => (
                <FormItem>
                  <FormLabel style={{ color: colors.darkGray }}>Raison (optionnel)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Description de la transaction..."
                      className="resize-none border-gray-200 focus:border-[#F25828] focus:ring-[#F25828]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className="gap-2">
              <Button 
                type="button" 
                variant="outline" 
                onClick={onClose}
                className={`border-[${colors.orange}] text-[${colors.orange}] hover:bg-[${colors.orange}]/10`}
              >
                Annuler
              </Button>
              <Button
                type="submit"
                className={`bg-[${colors.orange}] hover:bg-[${colors.orangeDark}] text-white`}
              >
                <Plus className="h-4 w-4 mr-1" />
                Ajouter les points
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

function QuickAction({
  icon: Icon,
  title,
  description,
  href,
  color = "primary",
  onClick,
}: {
  icon: IconType;
  title: string;
  description: string;
  href?: string;
  color?: string;
  onClick?: () => void;
}) {
  const [isHovered, setIsHovered] = useState(false);

  const content = (
    <Card className="hover:scale-[1.02] transition-all duration-300 cursor-pointer h-full group hover:shadow-lg rounded-xl border border-gray-100">
      <div className="p-4 sm:p-6 flex items-center gap-3 sm:gap-4 relative">
        <div className={`p-3 sm:p-4 rounded-lg bg-[${colors.orange}]/10 group-hover:bg-[${colors.orange}]/20 transition-colors duration-300`}>
          <Icon className={`w-6 h-6 sm:w-8 sm:h-8 text-[${colors.orange}]`} />
        </div>
        <div className="flex-1">
          <span className="font-semibold text-base sm:text-lg" style={{ color: colors.darkGray }}>
            {title}
          </span>
          <p className="text-xs sm:text-sm mt-1" style={{ color: colors.gray }}>
            {description}
          </p>
        </div>
        <div className={`transition-all duration-300 ${isHovered ? 'translate-x-0 opacity-100' : 'translate-x-2 opacity-0'}`}>
          <ChevronRight className={`w-5 h-5 text-[${colors.orange}]`} />
        </div>
      </div>
    </Card>
  );

  if (onClick) {
    return (
      <div
        className="block h-full"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={onClick}
      >
        {content}
      </div>
    );
  }

  return (
    <Link
      href={href || "#"}
      className="block h-full"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {content}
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

  // États pour le scanner QR et l'ajout de points
  const [showQRScanner, setShowQRScanner] = useState(false);
  const [showAddPointsDialog, setShowAddPointsDialog] = useState(false);
  const [scannedQRData, setScannedQRData] = useState<any>(null);
  const [isAddingPoints, setIsAddingPoints] = useState(false);

  const progressValue = points ? (points / 1000) * 100 : 0;
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notifications, setNotifications] = useState(3); // Exemple de notifications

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




  //scan
  const handleQRScanSuccess2 = (qrData: string) => {
    console.log("QR Code scanné:", qrData);
    try {
      // Essayez de parser les données JSON si le QR contient un JSON
      const parsedData = JSON.parse(qrData);
      setScannedQRData(parsedData);
    } catch {
      // Si ce n'est pas du JSON, stockez directement la string
      setScannedQRData(qrData);
    }
    setShowQRScanner(false);
    // Ouvrez ici votre dialogue d'ajout de points ou autre traitement
    setShowAddPointsDialog(true);
  };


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



  const [filter, setFilter] = useState<"all" | "validated" | "pending" | "rejected">("all");
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoadin2, setIsLoading2] = useState(true);
const[store, setStore]= useState<Store>()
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
        setStore(response.data.store);
        localStorage.setItem("userId", response.data.id);
      } catch (err) {
        console.error(
          "Erreur lors de la récupération des informations utilisateur:",
          err
        );
        console.error(err);
      }
    };

    fetchUser();
  }, []);

  useEffect(() => {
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
        console.error(err);
      } finally {
        setIsLoading2(false);
      }
    };

    fetchTransactions();
  }, [user, filter]);

  // Fonction pour gérer le scan QR réussi
  const handleQRScanSuccess = (qrData: any) => {
    console.log("QR Code scanné:", qrData);
    setScannedQRData(qrData);
    setShowQRScanner(false);
    setShowAddPointsDialog(true);
  };

  // Fonction pour ajouter les points
  const handleAddPoints = async (formData: AddPointsFormData) => {
    setIsAddingPoints(true);

    try {
      const token = localStorage.getItem("authToken");

      if (!token) {
        throw new Error("Token non disponible");
      }

      const response = await axios.post(
        `${API_URL}/api/points/add-by-qr`,
        {
          qrData: scannedQRData,
          points: formData.points,
          magasin_id: formData.magasin_id,
          raison: formData.raison,
          montant: formData.montant,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("Points ajoutés avec succès:", response.data);

      // Fermer le dialogue et afficher un message de succès
      setShowAddPointsDialog(false);
      setScannedQRData(null);

      // Actualiser les données (transactions, points, etc.)
      // Ici vous pouvez rafraîchir les données nécessaires

      // Afficher une notification de succès
      alert(`${formData.points} points ajoutés avec succès !`);

    } catch (error) {
      console.error("Erreur lors de l'ajout des points:", error);

      if (axios.isAxiosError(error)) {
        const errorMessage = error.response?.data?.message || "Erreur lors de l'ajout des points";
        alert(errorMessage);
      } else {
        alert("Une erreur inattendue s'est produite");
      }
    } finally {
      setIsAddingPoints(false);
    }
  };



  // Toujours appeler les hooks custom tout en haut du composant !
  const { data: adminStats, isLoading: statsLoading, error: statsError } = useAdminDashboardStats();
  const { data: monthlyTransactions, isLoading: monthlyLoading, error: monthlyError } = useMonthlyTransactions(store?.id);




  // Page d'erreur
  const ErrorPage = ({ error }: ErrorPageProps) => {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4" style={{ color: colors.darkGray }}>
            Une erreur est survenue
          </h1>
          <p className="mb-4" style={{ color: colors.gray }}>
            {error instanceof Error ? error.message : String(error)}
          </p>
          <Button 
            onClick={() => router.push('/')}
            className={`bg-[${colors.orange}] hover:bg-[${colors.orangeDark}] text-white`}
          >
            Retour à l'accueil
          </Button>
        </div>
      </div>
    );
  };

  // if (!isPageLoaded) {
  //   return (
  //     <div className="min-h-screen flex items-center justify-center bg-gray-50">
  //       <div className="text-center">
  //         <div className="mb-4">
  //           <Loader2 className="w-10 h-10 animate-spin mx-auto" style={{ color: colors.orange }} />
  //         </div>
  //         <p className="text-sm" style={{ color: colors.gray }}>Chargement en cours...</p>
  //       </div>
  //     </div>
  //   );
  // }

  // Composant de loader plein écran
  if (!user) {
    return <Loader
      message="Patientez..."
      size="lg"
      className="backdrop-blur-sm"
    />;
  }

  // Fonction pour gérer les actions rapides
  const handleQuickAction = async (action: string) => {
    setIsLoading((prev) => ({ ...prev, [action]: true }));
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsLoading((prev) => ({ ...prev, [action]: false }));
    router.push(`/${action}`);
  };

  // Définition du niveau utilisateur basé sur les points
  const getUserLevel = () => {
    if (!points) return "Bronze";
    if (points < 100) return "Bronze";
    if (points < 500) return "Silver";
    return "Gold";
  };

  // 
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F25828]/5 via-white to-white">
      <div className="container mx-auto p-4 sm:p-6 space-y-6">
        {/* En-tête avec animation */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-xl shadow-sm border border-gray-100"
        >
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold" style={{ color: colors.darkGray }}>
              Tableau de bord administrateur
            </h1>
            <p className="text-sm mt-1" style={{ color: colors.gray }}>
              Gérez votre programme de fidélité
            </p>
          </div>
        </motion.div>

        {/* Statistiques Admin */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg" style={{ color: colors.darkGray }} >Clients</CardTitle>
              <CardDescription className="text-sm mt-1" style={{ color: colors.gray }}>Total clients</CardDescription>
            </CardHeader>
            <CardContent>
              <span className="text-3xl font-bold" style={{ color: colors.orange }}>{statsLoading ? '...' : adminStats?.totalClients ?? '-'}</span>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg" style={{ color: colors.darkGray }} >Transactions</CardTitle>
              <CardDescription className="text-sm mt-1" style={{ color: colors.gray }}>Total transactions</CardDescription>
            </CardHeader>
            <CardContent>
              <span className="text-3xl font-bold" style={{ color: colors.orange }}>{statsLoading ? '...' : adminStats?.totalTransactions ?? '-'}</span>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg" style={{ color: colors.darkGray }} >Points cumulés</CardTitle>
              <CardDescription className="text-sm mt-1" style={{ color: colors.gray }}>Total points</CardDescription>
            </CardHeader>
            <CardContent>
              <span className="text-3xl font-bold" style={{ color: colors.orange }}>{statsLoading ? '...' : adminStats?.totalPointsGiven ?? '0'}</span>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg" style={{ color: colors.darkGray }} >Dépenses</CardTitle>
              <CardDescription className="text-sm mt-1" style={{ color: colors.gray }}>Total Montant </CardDescription>
            </CardHeader>
            <CardContent>
              <span className="text-3xl font-bold" style={{ color: colors.orange }}>{statsLoading ? '...' : adminStats?.totalRewardsGiven ?? '-'}</span>
            </CardContent>
          </Card>
          
        </div>
         {/* Actions rapides */}
         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <QuickAction
            icon={Scan}
            title="Ajouter des points"
            description="Ajoutez des points à un client"
            color="primary"
            onClick={() => handleQuickAction('admin/add-points')}
    />
          <QuickAction
            icon={Scan}
            title="Retirer des points"
            description="Retirez des points à un client"
            color="primary"
            onClick={() => handleQuickAction('admin/remove-points')}
          />
          {/* <QuickAction
            icon={Gift}
            title="Récompenses"
            description="Gérez les récompenses disponibles"
            color="primary"
            href="/rewards"
          /> */}
          <QuickAction
            icon={History}
            title="Historique"
            description="Consultez l'historique des transactions"
            color="primary"
            href="/transactions"
          />
        </div>
        {/* Graphe évolution mensuelle des transactions */}
        {Array.isArray(monthlyTransactions) && monthlyTransactions.length > 0 && (
          <div className="bg-white rounded-xl shadow p-6 mb-8">
            <h2 className="text-lg font-semibold mb-4">Évolution mensuelle des transactions</h2>
            {monthlyLoading ? (
              <div>Chargement du graphe...</div>
            ) : monthlyError ? (
            <div className="text-red-500">Erreur lors du chargement du graphe</div>
          ) : (
            <TransactionPerHourChart transactions={monthlyTransactions} />


            // <ResponsiveContainer width="100%" height={300}>
            //   <LineChart data={monthlyTransactions || []} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            //     <CartesianGrid strokeDasharray="3 3" />
            //     <XAxis dataKey="month" />
            //     <YAxis />
            //     <Tooltip />
            //     <Legend />
            //     <Line type="monotone" dataKey="transactionCount" stroke="#F25828" name="Transactions" />
            //     <Line type="monotone" dataKey="revenue" stroke="#8884d8" name="Revenu (€)" />
            //   </LineChart>
            // </ResponsiveContainer>
          )}
        </div>)}

       

        {/* Statistiques */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4">
          {/* <Card className="hover:shadow-md transition-shadow border border-gray-100">
            <CardHeader>
              <CardTitle className="text-lg" style={{ color: colors.darkGray }}>Points totaux</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" style={{ color: colors.orange }}>{points || 0}</div>
              <p className="text-sm mt-1" style={{ color: colors.gray }}>Points accumulés</p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow border border-gray-100">
            <CardHeader>
              <CardTitle className="text-lg" style={{ color: colors.darkGray }}>Transactions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" style={{ color: colors.orange }}>{nbreTrans || 0}</div>
              <p className="text-sm mt-1" style={{ color: colors.gray }}>Transactions totales</p>
            </CardContent>
          </Card> */}

          {/* <Card className="hover:shadow-md transition-shadow border border-gray-100">
            <CardHeader>
              <CardTitle className="text-lg" style={{ color: colors.darkGray }}>Niveau</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" style={{ color: colors.orange }}>{getUserLevel()}</div>
              <p className="text-sm mt-1" style={{ color: colors.gray }}>Niveau actuel</p>
            </CardContent>
          </Card> */}

          {/* <Card className="hover:shadow-md transition-shadow border border-gray-100">
            <CardHeader>
              <CardTitle className="text-lg" style={{ color: colors.darkGray }}>Récompenses</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" style={{ color: colors.orange }}>3</div>
              <p className="text-sm mt-1" style={{ color: colors.gray }}>Disponibles</p>
            </CardContent>
          </Card> */}
        </div>

        {/* Boutons d'action */}
        {/* <div className="flex flex-wrap gap-4">
          <Button 
            onClick={() => setShowQRScanner(true)}
            className={`flex items-center gap-2 bg-[${colors.orange}] hover:bg-[${colors.orangeDark}] text-white`}
          >
            <Scan className="w-4 h-4" />
            Scanner un QR Code
          </Button>

          <Button 
            onClick={() => router.push('/rewards')}
            className={`flex items-center gap-2 bg-[${colors.darkGray}] hover:bg-[${colors.darkGray}]/90 text-white`}
          >
            <Gift className="w-4 h-4" />
            Gérer les récompenses
          </Button>

          <Button 
            onClick={() => router.push('/transactions')}
            className={`flex items-center gap-2 border border-[${colors.orange}] text-[${colors.orange}] hover:bg-[${colors.orange}]/10`}
            variant="outline"
          >
            <History className="w-4 h-4" />
            Voir l'historique
          </Button>
        </div> */}

        {/* ... rest of the code ... */}
      </div>

      {/* Dialogs */}
      <QRScanner2
        isOpen={showQRScanner}
        onClose={() => setShowQRScanner(false)}
        onScanSuccess={handleQRScanSuccess2}
      />

      <AddPointsDialog
        isOpen={showAddPointsDialog}
        onClose={() => {
          setShowAddPointsDialog(false);
          setScannedQRData(null);
        }}
        qrData={scannedQRData}
        onSubmit={handleAddPoints}
      />

      {/* ... rest of the code ... */}
      
    </div>
  );
}
