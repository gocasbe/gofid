// 'use client';

// import { useState } from 'react';
// import { useStore } from "@/store/use-store";
// import {
//   Card,
//   CardContent,
//   CardHeader,
//   CardTitle,
//   CardDescription,
// } from "@/components/ui/card";
// import {
//   Scan,
//   Gift,
//   History,
//   Zap,
//   Star,
// } from "lucide-react";
// import Link from "next/link";
// import { IconType } from "react-icons";
// //import { ClientSidebar } from "@/components/client/sidebar";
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
// import { Badge } from "@/components/ui/badge";
// import { Button } from "@/components/ui/button";
// import { Progress } from "@/components/ui/progress";
// import { useRouter } from 'next/navigation';
// // import { toast } from 'sonner';

// const COLORS = ["#5750F1", "#00C49F", "#FFBB28", "#FF8042"];

// function QuickAction({
//   icon: Icon,
//   title,
//   href,
// }: {
//   icon: IconType;
//   title: string;
//   href: string;
// }) {
//   return (
//     <Link href={href}>
//       <Card className="hover:scale-105 transition-transform cursor-pointer h-full group hover:shadow-2xl rounded-2xl border border-stroke">
//         <div className="p-6 flex items-center space-x-4">
//           <div className="p-4 rounded-xl bg-primary/10 group-hover:bg-primary/20 transition-colors">
//             <Icon className="w-8 h-8 text-primary" />
//           </div>
//           <div>
//             <span className="font-semibold text-lg text-gray-900 dark:text-white">
//               {title}
//             </span>
//             <p className="text-sm text-muted-foreground mt-1">Cliquez pour accéder</p>
//           </div>
//         </div>
//       </Card>
//     </Link>
//   );
// }

// const monthlyData = [
//   { name: "Jan", points: 120 },
//   { name: "Fév", points: 210 },
//   { name: "Mar", points: 180 },
//   { name: "Avr", points: 280 },
//   { name: "Mai", points: 190 },
//   { name: "Jun", points: 320 },
// ];

// const categoryData = [
//   { name: "Alimentation", value: 35 },
//   { name: "Électronique", value: 25 },
//   { name: "Mode", value: 20 },
//   { name: "Autres", value: 20 },
// ];

// export default function DashboardPage() {
//   const { points, user } = useStore();
//   const router = useRouter();
//   const [isLoading, setIsLoading] = useState({
//     leaderboard: false,
//     scan: false,
//     rewards: false,
//     transactions: false
//   });
//   const progressValue = (points / 1000) * 100;

//   const handleLeaderboardClick = async () => {
//     setIsLoading(prev => ({ ...prev, leaderboard: true }));
//     // Simuler un chargement
//     await new Promise(resolve => setTimeout(resolve, 1500));
//     setIsLoading(prev => ({ ...prev, leaderboard: false }));
//     router.push('/leaderboard');
//   };

//   const handleQuickAction = async (action: string) => {
//     setIsLoading(prev => ({ ...prev, [action]: true }));
//     // Simuler un chargement
//     await new Promise(resolve => setTimeout(resolve, 1000));
//     setIsLoading(prev => ({ ...prev, [action]: false }));
//     router.push(`/${action}`);
//   };

//   return (
   

//       <main className="w-full flex-1 p-4 sm:p-6 md:p-10 bg-white dark:bg-black/10 rounded-tl-3xl">
//         <div className="max-w-7xl mx-auto space-y-10">
//           <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
//         <div className="flex flex-col justify-between items-start">
//           <h1 className="text-xl sm:text-2xl md:text-4xl lg:text-5xl font-bold text-gray-800 dark:text-white">
//             Bonjour, {user.name} 👋
//           </h1>
//           <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-base">
//             Voici votre activité récente
//           </p>
//         </div>
//         <div className="flex flex-wrap items-center gap-3">
//           <Badge variant="outline" className="flex items-center gap-2 px-3 py-2 text-sm">
//             <Star className="h-5 w-5 text-yellow-500" /> Niveau Gold
//           </Badge>
//           <Button 
//             variant="default" 
//             size="sm" 
//             className="px-4 py-2"
//             onClick={handleLeaderboardClick}
//             disabled={isLoading.leaderboard}
//           >
//             {isLoading.leaderboard ? (
//           <>
//             <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
//               <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
//               <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
//             </svg>
//             Chargement...
//           </>
//             ) : (
//           'Voir le classement'
//             )}
//           </Button>
//         </div>
//           </div>

//           {/* Statistiques principales */}
//           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
//         {[{ title: "Points accumulés", value: points, icon: <Zap />, subtitle: "12% vs mois dernier" },
//           { title: "Transactions", value: 24, icon: <History />, subtitle: "3 nouvelles cette semaine" },
//           { title: "Récompenses", value: 5, icon: <Gift />, subtitle: "2 disponibles" },
//           { title: "Objectif mensuel", value: "70%", icon: null, subtitle: "300 points restants" },
//         ].map((item, i) => (
//           <Card key={i} className="shadow-md hover:shadow-xl border border-stroke rounded-xl">
//             <CardHeader className="flex flex-row items-center justify-between pb-3">
//           <CardTitle className="text-sm font-medium text-gray-700 dark:text-gray-200">
//             {item.title}
//           </CardTitle>
//           {item.icon && item.icon}
//             </CardHeader>
//             <CardContent>
//           <div className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white">{item.value}</div>
//           <div className="text-sm text-muted-foreground mt-2">{item.subtitle}</div>
//           {i === 3 && (
//             <Progress value={progressValue} className="mt-3 h-2 bg-gray-200 dark:bg-gray-700 rounded-full" />
//           )}
//             </CardContent>
//           </Card>
//         ))}
//           </div>

//           {/* Graphiques et actions */}
//           <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
//         <div className="lg:col-span-2 space-y-8">
//           {/* Bar chart */}
//           <Card className="shadow-md border border-stroke rounded-xl">
//             <CardHeader>
//           <CardTitle className="text-base sm:text-lg font-semibold text-gray-800 dark:text-white">
//             Vos points par mois
//           </CardTitle>
//           <CardDescription className="text-sm text-muted-foreground">
//             Évolution de vos points fidélité
//           </CardDescription>
//             </CardHeader>
//             <CardContent className="h-64 sm:h-80">
//           <ResponsiveContainer width="100%" height="100%">
//             <BarChart data={monthlyData}>
//               <CartesianGrid strokeDasharray="3 3" vertical={false} />
//               <XAxis dataKey="name" />
//               <YAxis />
//               <Tooltip />
//               <Bar dataKey="points" fill="#5750F1" radius={[4, 4, 0, 0]} />
//             </BarChart>
//           </ResponsiveContainer>
//             </CardContent>
//           </Card>

//           {/* Pie chart */}
//           <Card className="shadow-md border border-stroke rounded-xl">
//             <CardHeader>
//           <CardTitle className="text-base sm:text-lg font-semibold text-gray-800 dark:text-white">
//             Répartition par catégorie
//           </CardTitle>
//           <CardDescription className="text-sm text-muted-foreground">
//             Vos achats par type de commerce
//           </CardDescription>
//             </CardHeader>
//             <CardContent className="h-64 sm:h-80">
//           <ResponsiveContainer width="100%" height="100%">
//             <PieChart>
//               <Pie
//             data={categoryData}
//             cx="50%"
//             cy="50%"
//             innerRadius={60}
//             outerRadius={80}
//             paddingAngle={5}
//             dataKey="value"
//               >
//             {categoryData.map((entry, index) => (
//               <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
//             ))}
//               </Pie>
//               <Tooltip />
//             </PieChart>
//           </ResponsiveContainer>
//             </CardContent>
//           </Card>
//         </div>

//         {/* Actions rapides */}
//         <div className="space-y-8">
//           <Card className="shadow-md border border-stroke rounded-xl">
//             <CardHeader>
//           <CardTitle className="text-base sm:text-lg font-semibold text-gray-800 dark:text-white">
//             Actions rapides
//           </CardTitle>
//             </CardHeader>
//             <CardContent className="grid gap-6">
//           <QuickAction
//             icon={Scan}
//             title="Scanner une facture"
//             href="/scan"
//           />

//           <Button
//             variant="outline"
//             size="lg"
//             className="h-auto py-4 px-6 justify-start gap-4"
//             onClick={() => handleQuickAction('rewards')}
//             disabled={isLoading.rewards}
//           >
//             <div className="p-3 rounded-lg bg-primary/10">
//               <Gift className="w-6 h-6 text-primary" />
//             </div>
//             <div className="text-left">
//               <div className="font-semibold">Échanger des points</div>
//               <div className="text-sm text-muted-foreground">
//             {isLoading.rewards ? 'Chargement...' : 'Obtenez des récompenses'}
//               </div>
//             </div>
//             {isLoading.rewards && (
//               <svg className="animate-spin ml-auto h-5 w-5 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
//             <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
//             <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
//               </svg>
//             )}
//           </Button>

//           <Button
//             variant="outline"
//             size="lg"
//             className="h-auto py-4 px-6 justify-start gap-4"
//             onClick={() => handleQuickAction('transactions')}
//             disabled={isLoading.transactions}
//           >
//             <div className="p-3 rounded-lg bg-primary/10">
//               <History className="w-6 h-6 text-primary" />
//             </div>
//             <div className="text-left">
//               <div className="font-semibold">Voir l'historique</div>
//               <div className="text-sm text-muted-foreground">
//             {isLoading.transactions ? 'Chargement...' : 'Consultez vos transactions'}
//               </div>
//             </div>
//             {isLoading.transactions && (
//               <svg className="animate-spin ml-auto h-5 w-5 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
//             <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
//             <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
//               </svg>
//             )}
//           </Button>
//             </CardContent>
//           </Card>
//         </div>
//           </div>
//         </div>
//       </main>
//   );
// }


'use client';

import {  useState } from 'react';
import { useStore } from "@/store/use-store";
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
} from "lucide-react";
import Link from "next/link";
import { IconType } from "react-icons";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useRouter } from 'next/navigation';
import useAutoLogin from "@/hooks/useAutoLogin";

const COLORS = ["#5750F1", "#00C49F", "#FFBB28", "#FF8042"];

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
            <p className="text-xs sm:text-sm text-muted-foreground mt-1">Cliquez pour accéder</p>
          </div>
        </div>
      </Card>
    </Link>
  );
}

const monthlyData = [
  { name: "Jan", points: 120 },
  { name: "Fév", points: 210 },
  { name: "Mar", points: 180 },
  { name: "Avr", points: 280 },
  { name: "Mai", points: 190 },
  { name: "Jun", points: 320 },
];

const categoryData = [
  { name: "Alimentation", value: 35 },
  { name: "Électronique", value: 25 },
  { name: "Mode", value: 20 },
  { name: "Autres", value: 20 },
];

export default function DashboardPage() {
  useAutoLogin(); // Vérifie automatiquement si l'utilisateur est connecté
  const { points, user } = useStore();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState({
    leaderboard: false,
    scan: false,
    rewards: false,
    transactions: false
  });
  const progressValue = (points / 1000) * 100;


  // useEffect(() => {
  //   const token = localStorage.getItem("authToken");
  //   if (!token) {
  //     router.push("/login"); // Rediriger si l'utilisateur n'est pas connecté
  //   }
  // }, [router]);

  
  const handleLeaderboardClick = async () => {
    setIsLoading(prev => ({ ...prev, leaderboard: true }));
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsLoading(prev => ({ ...prev, leaderboard: false }));
    router.push('/leaderboard');
  };

  const handleQuickAction = async (action: string) => {
    setIsLoading(prev => ({ ...prev, [action]: true }));
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsLoading(prev => ({ ...prev, [action]: false }));
    router.push(`/${action}`);
  };

  return (
    <main className="w-full flex-1 p-4 sm:p-6 md:p-8 lg:p-10 bg-white rounded-tl-none lg:rounded-tl-3xl">
      <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8 md:space-y-10">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 sm:gap-6">
          <div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-800">
              Bonjour, {user.name} 👋
            </h1>
            <p className="text-gray-600 text-sm sm:text-base">
              Voici votre activité récente
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <Badge variant="outline" className="flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-1 sm:py-2 text-xs sm:text-sm">
              <Star className="h-4 w-4 sm:h-5 sm:w-5 text-yellow-500" /> Niveau Gold
            </Badge>
            <Button 
              variant="default" 
              size="sm" 
              className="px-3 sm:px-4 py-1 sm:py-2"
              onClick={handleLeaderboardClick}
              disabled={isLoading.leaderboard}
            >
              {isLoading.leaderboard ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-3 w-3 sm:h-4 sm:w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Chargement...
                </>
              ) : 'Voir le classement'}
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
          {[
            { title: "Points accumulés", value: points, icon: <Zap className="h-4 w-4 sm:h-5 sm:w-5" />, subtitle: "12% vs mois dernier" },
            { title: "Transactions", value: 24, icon: <History className="h-4 w-4 sm:h-5 sm:w-5" />, subtitle: "3 nouvelles cette semaine" },
            { title: "Récompenses", value: 5, icon: <Gift className="h-4 w-4 sm:h-5 sm:w-5" />, subtitle: "2 disponibles" },
            { title: "Objectif mensuel", value: "70%", icon: null, subtitle: "300 points restants" },
          ].map((item, i) => (
            <Card key={i} className="shadow-sm hover:shadow-md border border-stroke rounded-lg">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs sm:text-sm font-medium text-gray-700">
                  {item.title}
                </CardTitle>
                {item.icon && item.icon}
              </CardHeader>
              <CardContent>
                <div className="text-2xl sm:text-3xl font-bold">{item.value}</div>
                <div className="text-xs sm:text-sm text-muted-foreground mt-1">{item.subtitle}</div>
                {i === 3 && (
                  <Progress value={progressValue} className="mt-2 h-2 bg-gray-200 rounded-full" />
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Charts and Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
          <div className="lg:col-span-2 space-y-4 sm:space-y-6 md:space-y-8">
            {/* Bar Chart */}
            <Card className="shadow-sm border border-stroke rounded-lg">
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
                    <Bar dataKey="points" fill="#5750F1" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Pie Chart */}
            <Card className="shadow-sm border border-stroke rounded-lg">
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
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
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

                <Button
                  variant="outline"
                  size="lg"
                  className="h-auto py-3 px-4 sm:py-4 sm:px-6 justify-start gap-3 sm:gap-4"
                  onClick={() => handleQuickAction('rewards')}
                  disabled={isLoading.rewards}
                >
                  <div className="p-2 sm:p-3 rounded-lg bg-primary/10">
                    <Gift className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
                  </div>
                  <div className="text-left">
                    <div className="font-semibold text-sm sm:text-base">Échanger des points</div>
                    <div className="text-xs sm:text-sm text-muted-foreground">
                      {isLoading.rewards ? 'Chargement...' : 'Obtenez des récompenses'}
                    </div>
                  </div>
                  {isLoading.rewards && (
                    <svg className="animate-spin ml-auto h-4 w-4 sm:h-5 sm:w-5 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  )}
                </Button>

                <Button
                  variant="outline"
                  size="lg"
                  className="h-auto py-3 px-4 sm:py-4 sm:px-6 justify-start gap-3 sm:gap-4"
                  onClick={() => handleQuickAction('transactions')}
                  disabled={isLoading.transactions}
                >
                  <div className="p-2 sm:p-3 rounded-lg bg-primary/10">
                    <History className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
                  </div>
                  <div className="text-left">
                    <div className="font-semibold text-sm sm:text-base">Voir l'historique</div>
                    <div className="text-xs sm:text-sm text-muted-foreground">
                      {isLoading.transactions ? 'Chargement...' : 'Consultez vos transactions'}
                    </div>
                  </div>
                  {isLoading.transactions && (
                    <svg className="animate-spin ml-auto h-4 w-4 sm:h-5 sm:w-5 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </main>
  );
}