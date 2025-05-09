/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  // CardDescription,
} from "@/components/ui/card";
// import { Scan, Gift, History, Zap, Star } from "lucide-react";
import { Scan, Gift, History, Zap} from "lucide-react";
import Link from "next/link";
import { IconType } from "react-icons";
// import {
//   BarChart,
//   Bar,
//   XAxis,
//   YAxis,
//   CartesianGrid,
//   Tooltip,
//   ResponsiveContainer,
//   PieChart,
//   Pie,
//   Cell,
// } from "recharts";
//import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useRouter } from "next/navigation";
import useAutoLogin from "@/hooks/usecheckLogin";
import axios from "axios";
import QRDisplay from "@/components/QRDisplay";

// types/User.ts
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
interface ErrorPageProps {
  error: string | Error;
}
function QuickAction({
  icon: Icon,
  title,
  href,
}: {
  icon: IconType;
  title: string;
  href: string;
}) {
  return (
    <Link href={href} className="block h-full">
      <Card className="hover:scale-[1.02] transition-transform cursor-pointer h-full group hover:shadow-lg rounded-xl border border-stroke">
        <div className="p-4 sm:p-6 flex items-center gap-3 sm:gap-4">
          <div className="p-3 sm:p-4 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
            <Icon className="w-6 h-6 sm:w-8 sm:h-8 text-primary" />
          </div>
          <div>
            <span className="font-semibold text-base sm:text-lg text-gray-900">
              {title}
            </span>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1">
              Cliquez pour accéder
            </p>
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

  const progressValue = points ? (points / 1000) * 100 : 0;
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);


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
          `${process.env.BACKEND_URL}/api/auth/me`,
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
      const fetchNumberTransactions = async () => {
      try {
        const response = await axios.get(
          `${process.env.BACKEND_URL}/api/users/${user?.id}/number_transactions`,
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
          `${process.env.BACKEND_URL}/api/users/${user?.id}/points`,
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
  }, [user]);


// Page d'erreur================================================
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
const FullScreenLoader = () => {
  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-8 shadow-lg flex flex-col items-center">
        <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-lg font-medium text-gray-700">Chargement des informations utilisateur...</p>
      </div>
    </div>
  );
};

// Utilisation dans votre code============================================================
if (!user) {
  return <FullScreenLoader />;
}


// Fonction pour gérer les actions rapides==================================================
  const handleQuickAction = async (action: string) => {
    setIsLoading((prev) => ({ ...prev, [action]: true }));
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsLoading((prev) => ({ ...prev, [action]: false }));
    router.push(`/${action}`);
  };

  //

  return (
    <main className="w-full flex-1 p-4 sm:p-6 md:p-8 lg:p-10 bg-white rounded-tl-none lg:rounded-tl-3xl">
      <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8 md:space-y-10">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 sm:gap-6">
          <div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-800">
              Bonjour, {user.nom} 👋
            </h1>
            <p className="text-gray-600 text-sm sm:text-base">
              Voici votre activité récente
            </p>
            <p className="text-gray-600 font-bold w-xl text-sm sm:text-base italic p-5 rounded-b-lg bg-gray-100">
              {user.type_utilisateur === "CLIENT"
              ? "“Merci de votre fidélité ! Continuez à accumuler des points en effectuant des transactions et profitez de nos récompenses exclusives.”"
              : "“Bienvenue sur le tableau de bord administrateur. Gérez les utilisateurs, suivez les transactions et optimisez les performances de la plateforme.”"}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <QRDisplay userId={String(user.id)} />

            {/* <Badge
              variant="outline"
              className="flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-1 sm:py-2 text-xs sm:text-sm"
            >
              <Star className="h-4 w-4 sm:h-5 sm:w-5 text-yellow-500" /> Niveau
              Gold
            </Badge> */}
            {/* <Button
              variant="default"
              size="sm"
              className="px-3 sm:px-4 py-1 sm:py-2"
              onClick={handleLeaderboardClick}
              disabled={isLoading.leaderboard}
            >
              {isLoading.leaderboard ? (
                <>
                  <svg
                    className="animate-spin -ml-1 mr-2 h-3 w-3 sm:h-4 sm:w-4 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Chargement...
                </>
              ) : (
                "Voir le classement"
              )}
            </Button> */}
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-6">
          {[
            {
              title: "Points accumulés",
              value: points,
              icon: <Zap className="h-4 w-4 sm:h-5 sm:w-5" />,
              subtitle: "0% vs mois dernier",
            },
            {
              title: "Transactions",
              value: nbreTrans,
              icon: <History className="h-4 w-4 sm:h-5 sm:w-5" />,
              subtitle: `${nbreTrans} nouvelle${
                nbreTrans === 1 ? "" : "s"
              } cette semaine`,
            },
            {
              title: "Récompenses",
              value: 0,
              icon: <Gift className="h-4 w-4 sm:h-5 sm:w-5" />,
              subtitle: "0 disponibles",
            },
            // { title: "Objectif mensuel", value: "70%", icon: null, subtitle: "300 points restants" },
          ].map((item, i) => (
            <Card
              key={i}
              className="shadow-sm hover:shadow-md border border-stroke rounded-lg"
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs sm:text-sm font-medium text-gray-700">
                  {item.title}
                </CardTitle>
                {item.icon && item.icon}
              </CardHeader>
              <CardContent>
                <div className="text-2xl sm:text-3xl font-bold">
                  {item.value}
                </div>
                <div className="text-xs sm:text-sm text-muted-foreground mt-1">
                  {item.subtitle}
                </div>
                {i === 3 && (
                  <Progress
                    value={progressValue}
                    className="mt-2 h-2 bg-gray-200 rounded-full"
                  />
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Charts and Quick Actions */}
        {/* <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8"> */}
          {/* <div className="lg:col-span-2 space-y-4 sm:space-y-6 md:space-y-8">
            {/* Bar Chart */}
            {/* <Card className="shadow-sm border border-stroke rounded-lg">
              <CardHeader>
                <CardTitle className="text-sm sm:text-base font-semibold">
                  Vos points par mois
                </CardTitle>
                <CardDescription className="text-xs sm:text-sm">
                  Évolution de vos points fidélité
                </CardDescription>
              </CardHeader>
              <CardContent className="h-64 xs:h-72 sm:h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar
                      dataKey="points"
                      fill="#5750F1"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card> */}

            {/* Pie Chart */}
            {/* <Card className="shadow-sm border border-stroke rounded-lg">
              <CardHeader>
                <CardTitle className="text-sm sm:text-base font-semibold">
                  Répartition par catégorie
                </CardTitle>
                <CardDescription className="text-xs sm:text-sm">
                  Vos achats par type de commerce
                </CardDescription>
              </CardHeader>
              <CardContent className="h-64 xs:h-72 sm:h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {categoryData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div> 
          
          {/* Quick Actions */}
          <div className="space-y-4 sm:space-y-6 md:space-y-8">
            <Card className="shadow-sm border border-stroke rounded-lg">
              <CardHeader>
                <CardTitle className="text-sm sm:text-base font-semibold">
                  Actions rapides
                </CardTitle>
              </CardHeader>
              <CardContent className="grid gap-3 sm:gap-4">
                <QuickAction
                  icon={Scan}
                  title="Scanner une facture"
                  href="/scan"
                />

                {/* <Button
                  variant="outline"
                  size="lg"
                  className="h-auto py-3 px-4 sm:py-4 sm:px-6 justify-start gap-3 sm:gap-4"
                  onClick={() => handleQuickAction("rewards")}
                  disabled={isLoading.rewards}
                >
                  <div className="p-2 sm:p-3 rounded-lg bg-primary/10">
                    <Gift className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
                  </div>
                  <div className="text-left">
                    <div className="font-semibold text-sm sm:text-base">
                      Échanger des points
                    </div>
                    <div className="text-xs sm:text-sm text-muted-foreground">
                      {isLoading.rewards
                        ? "Chargement..."
                        : "Obtenez des récompenses"}
                    </div>
                  </div>
                  {isLoading.rewards && (
                    <svg
                      className="animate-spin ml-auto h-4 w-4 sm:h-5 sm:w-5 text-primary"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                  )}
                </Button> */}

                <Button
                  variant="outline"
                  size="lg"
                  className="h-auto py-3 px-4 sm:py-4 sm:px-6 justify-start gap-3 sm:gap-4"
                  onClick={() => handleQuickAction("transactions")}
                  disabled={isLoading.transactions}
                >
                  <div className="p-2 sm:p-3 rounded-lg bg-primary/10">
                    <History className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
                  </div>
                  <div className="text-left">
                    <div className="font-semibold text-sm sm:text-base">
                      Voir l'historique
                    </div>
                    <div className="text-xs sm:text-sm text-muted-foreground">
                      {isLoading.transactions
                        ? "Chargement..."
                        : "Consultez vos transactions"}
                    </div>
                  </div>
                  {isLoading.transactions && (
                    <svg
                      className="animate-spin ml-auto h-4 w-4 sm:h-5 sm:w-5 text-primary"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      {/* </div> */}
    </main>
  );
}
