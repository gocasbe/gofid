/* eslint-disable @typescript-eslint/no-explicit-any */
// hooks/useTransactions.ts
import { useState, useEffect } from "react";
import axios from "axios";
import { API_URL } from "@/lib/axios-config"; // Assurez-vous que le chemin est correct
export interface Transaction {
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

type FilterType = "all" | "validated" | "pending" | "rejected";

export function useTransactions(userId: number | undefined, filter: FilterType) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTransactions = async () => {
      if (!userId) return;

      try {
        setLoading(true);
        const token = localStorage.getItem("authToken");
        if (!token) throw new Error("Token non disponible");

        const response = await axios.get(
          `${API_URL}/api/transactions/history/${userId}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        const allTx = response.data.data;

        const filtered = allTx.filter((tx: Transaction) => {
          if (filter === "validated") return tx.statut === "VALIDEE";
          if (filter === "pending") return tx.statut === "EN_ATTENTE";
          if (filter === "rejected") return tx.statut === "REJETEE";
          return true;
        });

        setTransactions(filtered);
        setError(null);
      } catch (err: any) {
        setError(err?.response?.data?.message || "Erreur inconnue");
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, [userId, filter]);

  return { transactions, error, loading };
}
