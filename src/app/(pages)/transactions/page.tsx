"use client";
import { useState, useEffect } from "react";
//import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
//import { ClientSidebar } from '@/components/client/sidebar';
import { CheckCircle2, Clock, Filter, ArrowRight } from "lucide-react";
import useAutoLogin from "@/hooks/usecheckLogin";
import axios from "axios";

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
// interface ErrorPageProps {
//   error: string | Error;
// }

export default function TransactionsPage() {
  useAutoLogin({ path: "/transactions" });
  //const router = useRouter();
  // const [filter, setFilter] = useState<
  //   "all" | "validated" | "pending" | "rejected"
  // >("all");
  const [filter, setFilter] = useState<
    "all"
  >("all");
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [user, setUser] = useState<User | null>(null);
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
          `${process.env.BACKEND_URL}/api/auth/me`,
          {
            headers: {
              Authorization: `Bearer ${token}`, // Ajouter le token dans les en-têtes
            },
          }
        );

        // Mettre à jour l'état avec les données utilisateur
        setUser(response.data.user);
        localStorage.setItem("userId", response.data.id);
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

  // Requette de recupereration de l'historique des transactions
  useEffect(() => {
    const fetchTransactions = async () => {
      //  const userIdString = localStorage.getItem("userId");
      //   const userId = userIdString ? parseInt(userIdString) : null;
      try {
        // Récupérer le token JWT depuis le localStorage ou un cookie
        const token = localStorage.getItem("authToken"); // Ou utilisez un cookie si nécessaire

        if (!token) {
          throw new Error("Token non disponible");
        }

        // Effectuer la requête GET vers /api/auth/me
        const response = await axios.get<TransactionResponse>(
          `${process.env.BACKEND_URL}/api/transactions/history/${user?.id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`, // Ajouter le token dans les en-têtes
            },
          }
        );

        // Mettre à jour l'état avec les données des transactions
        setTransactions(response.data.data);
        // setPointsAwarded(response.data.pointsAwarded);
        // const dataString = JSON.stringify(response.data.data);
        //router.push(`/transactions/detail?data=${encodeURIComponent(dataString)}`);

        console.log("Transactions :", response.data.data);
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

    fetchTransactions();
  }, [user]);

  // const filteredTransactions = mockTransactions.filter(tx => {
  //   if (filter === 'validated') return tx.status === 'validé';
  //   if (filter === 'pending') return tx.status === 'en attente';
  //   if (filter === 'rejected') return tx.status === 'rejeté';
  //   return true;
  // });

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
            Rejeté
          </span>
        );
      default:
        return <span className={`${baseClasses} bg-gray-100`}>{status}</span>;
    }
  };

  return (
    <div className="flex-1 p-4 md:p-0">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-center md:items-start mb-8 gap-4">
          <div className="text-center md:text-left">
            <h1 className="text-xl md:text-2xl font-bold text-gray-900">
              Historique des transactions
            </h1>
            <p className="text-sm md:text-base text-gray-500">
              Vos achats et points accumulés
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 text-sm text-gray-500">
              <Filter className="h-4 w-4" />
              <span>Filtrer :</span>
            </div>
            <div className="flex flex-wrap space-x-2">
              <Button
                variant={filter === "all" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilter("all")}
              >
                Toutes
              </Button>
              {/* <Button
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
              </Button> */}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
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
                      {parseFloat(tx.montant).toFixed(2)} €
                    </TableCell>
                    <TableCell className="text-right text-primary font-medium">
                      +{tx.points}
                    </TableCell>
                    <TableCell>{getStatusBadge(tx.statut)}</TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                      // onClick={() => router.push(`/transactions/${tx.id}`)}
                      >
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {transactions.length === 0 && (
            <div className="p-8 text-center text-gray-500">
              Aucune transaction trouvée pour ce filtre
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function setError(arg0: string) {
  throw new Error("Function not implemented." + arg0);
}
