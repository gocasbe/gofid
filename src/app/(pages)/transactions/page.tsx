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
import { CheckCircle2, Clock, Filter, ArrowRight, AlertCircle } from "lucide-react";
import useAutoLogin from "@/hooks/usecheckLogin";
import axios from "axios";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Card, CardContent } from "@/components/ui/card";
import Loader from "@/components/loader/loader";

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
          `${process.env.BACKEND_URL}/api/auth/me`,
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
          `${process.env.BACKEND_URL}/api/transactions/history/${user.id}`,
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
    <div className="flex-1 w-full p-4 md:p-6 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col space-y-4 md:space-y-6">
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Historique des transactions
              </h1>
              <p className="text-gray-500 mt-1">
                Vos achats et points accumulés
              </p>
            </div>

            {/* Filtres */}
            <div className="w-full md:w-auto">
              <div className="flex items-center gap-2 mb-2">
                <Filter className="h-4 w-4 text-gray-500" />
                <span className="text-sm text-gray-500">Filtrer :</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant={filter === "all" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setFilter("all")}
                >
                  Toutes
                </Button>
                <Button
                  variant={filter === "validated" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setFilter("validated")}
                >
                  Validées
                </Button>
                <Button
                  variant={filter === "pending" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setFilter("pending")}
                >
                  En attente
                </Button>
                <Button
                  variant={filter === "rejected" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setFilter("rejected")}
                >
                  Rejetées
                </Button>
              </div>
            </div>
          </div>

          {/* Afficher un message d'erreur si nécessaire */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg flex items-center">
              <AlertCircle className="h-5 w-5 mr-2" />
              {error}
            </div>
          )}

          {/* État de chargement */}
          {isLoading ? (
            <div className="text-center py-12">
              {/* <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-gray-500">Chargement des transactions...</p> */}
            </div>
          ) : (
            <>
              {/* Affichage mobile des transactions (cartes) */}
              <div className="md:hidden space-y-4">
                {transactions.length > 0 ? (
                  transactions.map(renderMobileCard)
                ) : (
                  <div className="bg-white rounded-lg border border-gray-200 p-8 text-center text-gray-500">
                    Aucune transaction trouvée pour ce filtre
                  </div>
                )}
              </div>

              {/* Affichage desktop (tableau) */}
              <div className="hidden md:block">
                <ScrollArea className="w-full whitespace-nowrap rounded-lg border bg-white shadow-sm">
                  <div className="p-1">
                    <Table>
                      <TableHeader className="bg-gray-50">
                        <TableRow>
                          <TableHead className="w-[120px]">Date</TableHead>
                          <TableHead>Commerçant</TableHead>
                          <TableHead className="text-right">Montant</TableHead>
                          <TableHead className="text-right">Points</TableHead>
                          <TableHead>Statut</TableHead>
                          <TableHead className="w-[50px]"></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {transactions.map((tx) => (
                          <TableRow key={tx.id} className="hover:bg-gray-50">
                            <TableCell className="font-medium">
                              {new Date(tx.date).toLocaleDateString("fr-FR")}
                            </TableCell>
                            <TableCell>{tx.magasin || "N/A"}</TableCell>
                            <TableCell className="text-right">
                              {formatMontant(tx.montant)}
                            </TableCell>
                            <TableCell className="text-right text-primary font-medium">
                              +{tx.points}
                            </TableCell>
                            <TableCell>{getStatusBadge(tx.statut)}</TableCell>
                            <TableCell>
                              <Button variant="ghost" size="sm">
                                <ArrowRight className="h-4 w-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                  <ScrollBar orientation="horizontal" />
                  {transactions.length === 0 && (
                    <div className="p-8 text-center text-gray-500">
                      Aucune transaction trouvée pour ce filtre
                    </div>
                  )}
                </ScrollArea>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}