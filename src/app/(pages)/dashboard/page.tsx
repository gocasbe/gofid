"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Bell,
  Gift,
  History,
  Star,
  TrendingUp,
  UserRound,
} from "lucide-react";
import QRDisplay from "@/components/QRDisplay";
import Loader from "@/components/loader/loader";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import ThemeToggle from "@/components/ThemeToggle";
import { apiClient } from "@/lib/axios-config";
import {
  AuthUser,
  clearSession,
  getHomeForRole,
  getStoredUser,
  saveSession,
} from "@/lib/session";
import useAutoLogin from "@/hooks/usecheckLogin";

type QRCodeResponse = {
  data: {
    userId: number;
    hash: string;
    nom: string;
    email?: string;
    timestamp: string;
  };
};

type Transaction = {
  id: number;
  date?: string;
  magasin?: string;
  montant?: string;
  points?: string | number;
  statut?: string;
  description?: string;
};

type Notification = {
  id: number;
  titre: string;
  message: string;
  type_notification?: string;
  lue?: boolean;
  date_envoi?: string;
  createdAt?: string;
};

function firstLetter(user?: AuthUser | null) {
  return (user?.prenom?.[0] || user?.nom?.[0] || "U").toUpperCase();
}

export default function DashboardPage() {
  useAutoLogin();

  const [user, setUser] = useState<AuthUser | null>(getStoredUser());
  const [points, setPoints] = useState(0);
  const [transactionCount, setTransactionCount] = useState(0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [qrCodeData, setQRCodeData] = useState<QRCodeResponse | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function loadDashboard() {
      try {
        const session = await apiClient.get("/api/auth/verify-token");
        const currentUser = session.data.user as AuthUser;
        const token = localStorage.getItem("authToken");
        if (token) saveSession(token, currentUser);
        if (!mounted) return;
        setUser(currentUser);

        const requests = [
          apiClient.get(`/api/users/${currentUser.id}/points`).catch(() => null),
          apiClient.get(`/api/users/${currentUser.id}/number_transactions`).catch(() => null),
          apiClient.get(`/api/transactions/history/${currentUser.id}`).catch(() => null),
          apiClient.get(`/api/notifications/user`).catch(() => null),
        ];

        if (currentUser.type_utilisateur === "CLIENT") {
          requests.push(apiClient.get(`/api/points/qrcode/${currentUser.id}`).catch(() => null));
        }

        const [pointsRes, countRes, txRes, notifRes, qrRes] = await Promise.all(requests);

        if (!mounted) return;
        setPoints(Number(pointsRes?.data?.totalPoints || 0));
        setTransactionCount(Number(countRes?.data?.transactionCount || 0));
        setTransactions(Array.isArray(txRes?.data?.data) ? txRes.data.data : []);

        const rawNotifications = notifRes?.data;
        setNotifications(
          Array.isArray(rawNotifications)
            ? rawNotifications
            : Array.isArray(rawNotifications?.notifications)
              ? rawNotifications.notifications
              : [],
        );

        if (qrRes?.data?.data) {
          setQRCodeData({
            data: {
              userId: qrRes.data.data.userId,
              hash: qrRes.data.data.hash,
              nom: qrRes.data.data.nom,
              email: qrRes.data.data.email || "",
              timestamp: qrRes.data.data.timestamp,
            },
          });
        }
      } catch {
        clearSession();
        window.location.href = "/login";
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadDashboard();
    return () => {
      mounted = false;
    };
  }, []);

  const latestTransaction = transactions[0];
  const activePromotion = useMemo(
    () =>
      notifications.find(
        (notification) =>
          notification.type_notification === "PROMOTION" ||
          notification.titre?.toLowerCase().includes("promo"),
      ),
    [notifications],
  );
  const progressValue = Math.min(100, Math.round((points / 1000) * 100));
  const unreadCount = notifications.filter((notification) => !notification.lue).length;

  if (loading || !user) {
    return <Loader message="Chargement du tableau de bord..." />;
  }

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-[#fbfaf7] text-gray-900 transition-colors dark:bg-[#171717] dark:text-white">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(242,88,40,0.08)_1px,transparent_0)] [background-size:30px_30px] dark:bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.05)_1px,transparent_0)]" />
      <div className="relative mx-auto flex w-full max-w-7xl flex-col gap-4 px-3 py-3 sm:gap-6 sm:px-4 sm:py-5 lg:px-6">
        <section className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
          <Card className="min-w-0 border-black/5 bg-white/90 shadow-sm backdrop-blur dark:border-white/10 dark:bg-[#232323]/90">
            <CardContent className="flex min-w-0 flex-col gap-5 p-4 sm:p-6">
              <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-4">
                <Avatar className="h-14 w-14 border border-[#F25828]/30">
                  <AvatarFallback className="bg-[#F25828]/10 text-lg font-bold text-[#F25828]">
                    {firstLetter(user)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="text-sm text-gray-500 dark:text-white/60">Tableau de bord</p>
                  <h1 className="truncate text-2xl font-bold text-gray-900 dark:text-white">
                    {user.prenom} {user.nom}
                  </h1>
                </div>
                </div>
                <ThemeToggle className="h-10 w-full sm:w-auto" />
              </div>

              <div className="grid min-w-0 gap-3 sm:grid-cols-3">
                <div className="min-w-0 rounded-md border border-black/5 bg-white p-4 dark:border-white/10 dark:bg-white/5">
                  <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-white/60">
                    <Star className="h-4 w-4 text-[#F25828]" />
                    Points
                  </div>
                  <p className="mt-2 break-words text-3xl font-bold text-gray-900 dark:text-white">
                    {points}
                  </p>
                </div>
                <div className="min-w-0 rounded-md border border-black/5 bg-white p-4 dark:border-white/10 dark:bg-white/5">
                  <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-white/60">
                    <History className="h-4 w-4 text-[#2093d1]" />
                    Transactions
                  </div>
                  <p className="mt-2 break-words text-3xl font-bold text-gray-900 dark:text-white">
                    {transactionCount}
                  </p>
                </div>
                <div className="min-w-0 rounded-md border border-black/5 bg-white p-4 dark:border-white/10 dark:bg-white/5">
                  <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-white/60">
                    <Bell className="h-4 w-4 text-[#F25828]" />
                    Non lues
                  </div>
                  <p className="mt-2 break-words text-3xl font-bold text-gray-900 dark:text-white">
                    {unreadCount}
                  </p>
                </div>
              </div>

              <div className="min-w-0 rounded-md border border-black/5 bg-white p-4 dark:border-white/10 dark:bg-white/5">
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="font-medium text-gray-700 dark:text-white/80">
                    Progression récompense
                  </span>
                  <span className="text-gray-500 dark:text-white/60">{progressValue}%</span>
                </div>
                <Progress value={progressValue} />
                <p className="mt-2 text-xs text-gray-500 dark:text-white/50">
                  Objectif indicatif: 1000 points.
                </p>
              </div>
            </CardContent>
          </Card>

          {user.type_utilisateur === "CLIENT" ? (
            <Card className="min-w-0 border-black/5 bg-white/90 shadow-sm backdrop-blur dark:border-white/10 dark:bg-[#232323]/90">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg text-gray-900 dark:text-white">Mon QR code</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col items-center gap-3 p-4 pt-0 sm:p-6 sm:pt-0">
                <div className="grid w-full max-w-full place-items-center overflow-hidden">
                  <QRDisplay
                    userId={JSON.stringify(qrCodeData || { userId: user.id })}
                    size={210}
                    dialogSize={340}
                  />
                </div>
                <p className="text-center text-sm text-gray-500 dark:text-white/60">
                  Présentez ce code en caisse pour cumuler vos points.
                </p>
                <p className="max-w-full break-all rounded bg-gray-100 px-3 py-1 font-mono text-sm text-gray-700 dark:bg-white/10 dark:text-white/80">
                  {user.sku || "SKU indisponible"}
                </p>
              </CardContent>
            </Card>
          ) : (
            <Card className="min-w-0 border-black/5 bg-white/90 shadow-sm backdrop-blur dark:border-white/10 dark:bg-[#232323]/90">
              <CardContent className="flex h-full flex-col justify-center gap-3 p-6">
                <UserRound className="h-8 w-8 text-[#F25828]" />
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Espace équipe</h2>
                <p className="text-sm text-gray-500 dark:text-white/60">
                  Votre rôle vous donne accès aux outils de gestion dans le menu latéral.
                </p>
                <Button asChild className="w-fit bg-[#F25828] text-white hover:bg-[#d94a20]">
                  <Link href={getHomeForRole(user.type_utilisateur)}>Continuer</Link>
                </Button>
              </CardContent>
            </Card>
          )}
        </section>

        <section className="grid min-w-0 gap-4 lg:grid-cols-2">
          <Card className="min-w-0 border-black/5 bg-white/90 shadow-sm backdrop-blur dark:border-white/10 dark:bg-[#232323]/90">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg text-gray-900 dark:text-white">
                <TrendingUp className="h-5 w-5 text-[#2093d1]" />
                Dernière transaction
              </CardTitle>
            </CardHeader>
            <CardContent>
              {latestTransaction ? (
                <div className="min-w-0 rounded-md bg-gray-50 p-4 dark:bg-white/5">
                  <div className="flex min-w-0 items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-gray-900 dark:text-white">
                        {latestTransaction.magasin || "Magasin"}
                      </p>
                      <p className="break-words text-sm text-gray-500 dark:text-white/60">
                        {latestTransaction.description || latestTransaction.statut || "Transaction"}
                      </p>
                    </div>
                    <p className="shrink-0 font-semibold text-[#F25828]">
                      {latestTransaction.points || 0} pts
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-gray-500 dark:text-white/60">Aucune transaction pour le moment.</p>
              )}
            </CardContent>
          </Card>

          <Card className="min-w-0 border-black/5 bg-white/90 shadow-sm backdrop-blur dark:border-white/10 dark:bg-[#232323]/90">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg text-gray-900 dark:text-white">
                <Gift className="h-5 w-5 text-[#F25828]" />
                Promotion active
              </CardTitle>
            </CardHeader>
            <CardContent>
              {activePromotion ? (
                <div className="min-w-0 rounded-md border border-[#F25828]/20 bg-[#F25828]/5 p-4 dark:bg-[#F25828]/10">
                  <p className="break-words font-medium text-gray-900 dark:text-white">{activePromotion.titre}</p>
                  <p className="mt-1 break-words text-sm text-gray-600 dark:text-white/70">{activePromotion.message}</p>
                </div>
              ) : (
                <p className="text-sm text-gray-500 dark:text-white/60">
                  Aucune promotion active pour le moment.
                </p>
              )}
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}
