/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CheckCircle2, Clock, Filter, ArrowRight, AlertCircle, History } from "lucide-react";
import useAutoLogin from "@/hooks/usecheckLogin";
import axios from "axios";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Card, CardContent } from "@/components/ui/card";
import Loader from "@/components/loader/loader";
import { mainColor } from "@/utils/colors";
import { motion } from "framer-motion";
import { colors } from "@/utils/colors";
import { API_URL } from "@/lib/axios-config";

interface Transaction {
  id: number;
  date: string;
  magasin: string;
  magasin_logo: string | null;
  montant: string;
  points: string;
  statut: string;
  facture_id: number | null;
  description: string;
}

interface TransactionResponse {
  data: Transaction[];
}

export interface User {
  id: number;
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

export default function TransactionsPage() {
  useAutoLogin({ path: "/transactions" });
  const [filter, setFilter] = useState<"all" | "validated" | "pending" | "rejected">("all");
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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
      
      setIsLoading(true);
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
        console.log(response.data.data);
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
        setIsLoading(false);
      }
    };

    fetchTransactions();
  }, [user, filter]);

  const handleError = (err: unknown) => {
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
  };

  const getStatusBadge = (status: Transaction["statut"]) => {
    const baseClasses =
      "px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1";

    switch (status) {
      case "VALIDEE":
        return (
          <span className={`${baseClasses} bg-green-50 text-green-700`}>
            <CheckCircle2 className="h-3 w-3" /> Validé
          </span>
        );
      case "EN_ATTENTE":
        return (
          <span className={`${baseClasses} bg-yellow-50 text-yellow-700`}>
            <Clock className="h-3 w-3" /> En attente
          </span>
        );
      case "REJETEE":
        return (
          <span className={`${baseClasses} bg-red-50 text-red-700`}>
            <AlertCircle className="h-3 w-3" /> Rejeté
          </span>
        );
      default:
        return <span className={`${baseClasses} bg-gray-100`}>{status}</span>;
    }
  };



  
  // Format montant pour l'affichage
  const formatMontant = (montant: string) => {
    return parseFloat(montant).toFixed(2) + " €";
  };

  // Rendre une carte pour l'affichage mobile
  const renderMobileCard = (tx: Transaction) => (
    <Card key={tx.id} className="mb-4">
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-2">
          <p className="font-medium text-sm">
            {new Date(tx.date).toLocaleDateString("fr-FR")}
          </p>
          {getStatusBadge(tx.statut)}
        </div>
        <h3 className="font-semibold text-base mb-1">{tx.magasin || "N/A"}</h3>
        <div className="flex justify-between items-center mt-3">
          <div>
            <p className="text-gray-500 text-sm">Montant</p>
            <p className="font-medium">{formatMontant(tx.montant)}</p>
          </div>
          <div className="text-right">
            <p className="text-gray-500 text-sm">Points</p>
            <p className="font-medium text-primary">+{tx.points}</p>
          </div>
          <Button variant="ghost" size="sm" className="ml-auto">
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
// loader si isLoading
if (isLoading) {
  return <Loader message="Chargement des transactions..." />;
}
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
            <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-[#2093d1] to-[#F25828] bg-clip-text text-transparent">
              Historique des transactions
            </h1>
            <p className="text-sm mt-1" style={{ color: colors.darkGray }}>
              Consultez l'historique de vos transactions et leur statut
            </p>
          </div>

          {/* <div className="flex flex-wrap gap-2">
            <Button
              variant={filter === "all" ? "default" : "outline"}
              size="sm"
              className={filter === "all" ? "bg-[#F25828] hover:bg-[#F25828]/90 text-white" : "hover:bg-[#F25828]/10"}
              onClick={() => setFilter("all")}
            >
              Toutes
            </Button>
            <Button
              variant={filter === "validated" ? "default" : "outline"}
              size="sm"
              className={filter === "validated" ? "bg-[#F25828] hover:bg-[#F25828]/90 text-white" : "hover:bg-[#F25828]/10"}
              onClick={() => setFilter("validated")}
            >
              Validées
            </Button>
            <Button
              variant={filter === "pending" ? "default" : "outline"}
              size="sm"
              className={filter === "pending" ? "bg-[#F25828] hover:bg-[#F25828]/90 text-white" : "hover:bg-[#F25828]/10"}
              onClick={() => setFilter("pending")}
            >
              En attente
            </Button>
            <Button
              variant={filter === "rejected" ? "default" : "outline"}
              size="sm"
              className={filter === "rejected" ? "bg-[#F25828] hover:bg-[#F25828]/90 text-white" : "hover:bg-[#F25828]/10"}
              onClick={() => setFilter("rejected")}
            >
              Rejetées
            </Button>
          </div> */}
        </motion.div>

        {/* État de chargement */}
        {isLoading ? (
          <div className="flex justify-center p-8">
            <Loader size="sm" message="Chargement des transactions..." />
          </div>
        ) : transactions.length === 0 ? (
          <div className="text-center p-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#F25828]/10 mb-4">
              <History className="w-8 h-8 text-[#F25828]" />
            </div>
            <h3 className="text-lg font-medium mb-2" style={{ color: colors.darkGray }}>Aucune transaction</h3>
            <p style={{ color: colors.gray }}>Vous n'avez pas encore effectué de transaction.</p>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Card className="border-gray-100 overflow-hidden">
              <div className="h-1 bg-gradient-to-r from-[#2093d1] to-[#F25828] rounded-t-xl" />
              <CardContent className="p-0">
                <ScrollArea className="w-full">
                  <div className="p-1">
                    <Table>
                      <TableHeader className="bg-gray-50">
                        <TableRow>
                          <TableHead className="w-[120px]" style={{ color: colors.darkGray }}>Date</TableHead>
                          <TableHead style={{ color: colors.darkGray }}>Commerçant</TableHead>
                          {/* <TableHead className="text-right" style={{ color: colors.darkGray }}>Montant</TableHead> */}
                          <TableHead className="text-right" style={{ color: colors.darkGray }}>Points</TableHead>
                          {/* <TableHead style={{ color: colors.darkGray }}>Statut</TableHead> */}
                          <TableHead className="w-[50px]"></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {transactions.map((tx) => (
                          <TableRow key={tx.id} className="hover:bg-gray-50">
                            <TableCell className="font-medium" style={{ color: colors.darkGray }}>
                              {new Date(tx.date).toLocaleDateString("fr-FR")}
                                </TableCell>
                                {tx.magasin && <TableCell style={{ color: colors.darkGray }}>{tx.magasin || "N/A"}</TableCell>}
                            {tx.montant && tx.montant !== "N/A" && <TableCell className="text-right" style={{ color: colors.darkGray }}>
                              {formatMontant(tx.montant)}
                            </TableCell>}
                            <TableCell className="text-right font-medium text-[#F25828]">
                              +{tx.points}
                            </TableCell>
                            {tx.statut && tx.statut !== 'N/A' && <TableCell>{getStatusBadge(tx.statut)}</TableCell>}
                            <TableCell>
                              <Button 
                                variant="ghost" 
                                size="sm"
                                className="hover:bg-[#F25828]/10 hover:text-[#F25828]"
                              >
                                {/* <ArrowRight className="h-4 w-4" /> */}
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                  <ScrollBar orientation="horizontal" />
                </ScrollArea>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </div>
  );
}