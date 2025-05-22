// /* eslint-disable react-hooks/rules-of-hooks */
// /* eslint-disable @typescript-eslint/no-explicit-any */
// /* eslint-disable @typescript-eslint/no-unused-vars */
// "use client";

// import { useEffect, useState } from "react";
// import Image from "next/image";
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
//   Bell, 
//   ChevronRight, 
//   TrendingUp, 
//   Calendar, 
//   Award,
//   Sparkles,
//   ArrowUpRight,
//   Settings,
//   User,
//   BarChart4,
//   Shield
// } from "lucide-react";
// import Link from "next/link";
// import { IconType } from "react-icons";
// import { Badge } from "@/components/ui/badge";
// import { Button } from "@/components/ui/button";
// import { Progress } from "@/components/ui/progress";
// import { useRouter } from "next/navigation";
// import useAutoLogin from "@/hooks/usecheckLogin";
// import axios from "axios";
// import { Transaction, TransactionResponse } from "@/types/types.interface";
// import QRDisplay from "@/components/QRDisplay";
// import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
// import { useTransactionHistory, useUserById } from "@/services/user.api";
// import Loader from "@/components/loader/loader";




// // types/User.ts
// interface UseTransactionsParams {
//     clientId: string;
//     magasinId?: string;
//     setTransaction():void
// }

// // fonction pour fetch les transaction

// export interface User {
//   id: string;
//   nom: string;
//   prenom: string;
//   email: string;
//   telephone: string | null;
//   type_utilisateur: "ADMIN" | "CLIENT" | string;
//   photo_profil: string | null;
//   actif: boolean;
//   createdAt: string;
//   updatedAt: string;
// }

// interface ErrorPageProps {
//   error: string | Error;
// }

// function QuickAction({
//   icon: Icon,
//   title,
//   description,
//   href,
//   color = "primary",
// }: {
//   icon: IconType;
//   title: string;
//   description: string;
//   href: string;
//   color?: string;
// }) {
//   const [isHovered, setIsHovered] = useState(false);

//   const colorClasses = {
//     primary: {
//       bg: "bg-primary/10",
//       hover: "group-hover:bg-primary/20",
//       text: "text-primary",
//     },
//     blue: {
//       bg: "bg-blue-100",
//       hover: "group-hover:bg-blue-200",
//       text: "text-blue-600",
//     },
//     purple: {
//       bg: "bg-purple-100",
//       hover: "group-hover:bg-purple-200",
//       text: "text-purple-600",
//     },
//     green: {
//       bg: "bg-green-100",
//       hover: "group-hover:bg-green-200",
//       text: "text-green-600",
//     },
//     amber: {
//       bg: "bg-amber-100",
//       hover: "group-hover:bg-amber-200",
//       text: "text-amber-600",
//     },
//   };

//   const colorClass = colorClasses[color as keyof typeof colorClasses] || colorClasses.primary;
 
//   return (
//     <Link 
//       href={href} 
//       className="block h-full"
//       onMouseEnter={() => setIsHovered(true)}
//       onMouseLeave={() => setIsHovered(false)}
//     >
//       <Card className="hover:scale-[1.02] transition-all duration-300 cursor-pointer h-full group hover:shadow-lg rounded-xl border border-stroke overflow-hidden">
//         <div className="p-4 sm:p-6 flex items-center gap-3 sm:gap-4 relative">
//           <div className={`p-3 sm:p-4 rounded-lg ${colorClass.bg} ${colorClass.hover} transition-colors duration-300`}>
//             <Icon className={`w-6 h-6 sm:w-8 sm:h-8 ${colorClass.text}`} />
//           </div>
//           <div className="flex-1">
//             <span className="font-semibold text-base sm:text-lg text-gray-900">
//               {title}
//             </span>
//             <p className="text-xs sm:text-sm text-muted-foreground mt-1">
//               {description}
//             </p>
//           </div>
//           <div className={`transition-all duration-300 ${isHovered ? 'translate-x-0 opacity-100' : 'translate-x-2 opacity-0'}`}>
//             <ChevronRight className={`w-5 h-5 ${colorClass.text}`} />
//           </div>
//         </div>
//       </Card>
//     </Link>
//   );
// }

// export default function DashboardPage() {
//   useAutoLogin(); // Vérifie automatiquement si l'utilisateur est connecté
//   // variables =======================================================
//   const [points, setPoints] = useState<number | null>(null);
//   const [nbreTrans, setNbreTrans] = useState<number | null>(null);
//   const router = useRouter();
//   const [isLoading, setIsLoading] = useState({
//     leaderboard: false,
//     scan: false,
//     rewards: false,
//     transactions: false,
//   });
//   const [isPageLoaded, setIsPageLoaded] = useState(false);
//   const [selectedTab, setSelectedTab] = useState("overview");

//   const progressValue = points ? (points / 1000) * 100 : 0;
//   const [user, setUser] = useState<User | null>(null);
//   const [error, setError] = useState<string | null>(null);
//   const [notifications, setNotifications] = useState(3); // Exemple de notifications
//   const [showNotificationPanel, setShowNotificationPanel] = useState(false);

//   // Animation delay function
//   const getAnimationDelay = (index: number) => {
//     return `${100 + (index * 100)}ms`;
//   };

//   // Effet pour activer les animations après chargement de la page
//   useEffect(() => {
//     const timer = setTimeout(() => {
//       setIsPageLoaded(true);
//     }, 100);
//     return () => clearTimeout(timer);
//   }, []);

//   // effet pour récupérer les informations utilisateur========================================
//   useEffect(() => {
//     const fetchUser = async () => {
//       try {
//         // Récupérer le token JWT depuis le localStorage ou un cookie
//         const token = localStorage.getItem("authToken"); // Ou utilisez un cookie si nécessaire

//         if (!token) {
//           throw new Error("Token non disponible");
//         }

//         // Effectuer la requête GET vers /api/auth/me
//         const response = await axios.get(
//           `${process.env.BACKEND_URL}/api/auth/me`,
//           {
//             headers: {
//               Authorization: `Bearer ${token}`, // Ajouter le token dans les en-têtes
//             },
//           }
//         );

//         // Mettre à jour l'état avec les données utilisateur
//         setUser(response.data.user);
//         localStorage.setItem("userId", response.data.id)
//         console.log("Informations utilisateur :", response.data.user);
//       } catch (err) {
//         console.error(
//           "Erreur lors de la récupération des informations utilisateur:",
//           err
//         );
//         if (typeof err === "object" && err !== null && "response" in err) {
//           const errorWithResponse = err as {
//             response?: { data?: { message?: string } };
//           };
//           setError(
//             errorWithResponse.response?.data?.message || "Erreur inconnue"
//           );
//         } else {
//           setError("Erreur inconnue");
//         }
//       }
//     };
  
//     fetchUser();
//   }, []);

//   // effet pour récupérer le nombre de transactions et les points =========================================

//   useEffect(() => {
//     if (!user?.id) return;
    
//     const fetchNumberTransactions = async () => {
//       try {
//         const response = await axios.get(
//           `${process.env.BACKEND_URL}/api/users/${user.id}/number_transactions`,
//           {
//             headers: {
//               Authorization: `Bearer ${localStorage.getItem("authToken")}`,
//             },
//           }
//         );
//         console.log("Nombre de transactions :", response.data.transactionCount);
//         setNbreTrans(response.data.transactionCount);
//       } catch (error) {
//         console.error(
//           "Erreur lors de la récupération du nombre de transactions:",
//           error
//         );
//       }
//     };
    
//     const fetchPoints = async () => {
//       try {
//         const response = await axios.get(
//           `${process.env.BACKEND_URL}/api/users/${user.id}/points`,
//           {
//             headers: {
//               Authorization: `Bearer ${localStorage.getItem("authToken")}`,
//             },
//           }
//         );
//         console.log("Points récupérés :", response.data.totalPoints);
//         setPoints(response.data.totalPoints);
//       } catch (error) {
//         console.error("Erreur lors de la récupération des points:", error);
//       }
//     };
    
//     fetchNumberTransactions();
//     fetchPoints();
//   }, [user?.id]);



//   // Exemple de données récentes pour les transactions



//   // Exemple de données récentes pour les transactions
//   const [recentTransactions, setRecentTransaction] = useState<Transaction[]>([
//     {
//       id: 1,
//       date: "09/05/2025",
//       magasin: "Café Express",
//       magasin_logo: null,
//       montant: "15,50 €",
//       points: "15",
//       statut: "Confirmé",
//       facture_id: null,
//       description: "Achat de boissons",
//     },
//     {
//       id: 2,
//       date: "07/05/2025",
//       magasin: "Supermarché Bio",
//       magasin_logo: null,
//       montant: "45,20 €",
//       points: "45",
//       statut: "Confirmé",
//       facture_id: null,
//       description: "Courses alimentaires",
//     }
//   ]);














//   const [filter, setFilter] = useState<"all" | "validated" | "pending" | "rejected">("all");
//   const [transactions, setTransactions] = useState<Transaction[]>([]);

//   const [isLoadin2, setIsLoading2] = useState(true);
//   useEffect(() => {
//     const fetchUser = async () => {
//       try {
//         const token = localStorage.getItem("authToken");

//         if (!token) {
//           throw new Error("Token non disponible");
//         }

//         const response = await axios.get(
//           `${process.env.BACKEND_URL}/api/auth/me`,
//           {
//             headers: {
//               Authorization: `Bearer ${token}`,
//             },
//           }
//         );

//         setUser(response.data.user);
//         localStorage.setItem("userId", response.data.id);
//       } catch (err) {
//         console.error(
//           "Erreur lors de la récupération des informations utilisateur:",
//           err
//         );
//         handleError(err);
//       }
//     };

//     fetchUser();
//   }, []);

//   useEffect(() => 
//     {
//     const fetchTransactions = async () => {
//       if (!user?.id) return;
      
//       setIsLoading2(true);
//       try {
//         const token = localStorage.getItem("authToken");

//         if (!token) {
//           throw new Error("Token non disponible");
//         }

//         const response = await axios.get<TransactionResponse>(
//           `${process.env.BACKEND_URL}/api/transactions/history/${user.id}`,
//           {
//             headers: {
//               Authorization: `Bearer ${token}`,
//             },
//           }
//         );

//         // Filtrer les transactions selon le filtre actif
//         const allTransactions = response.data.data;
//         let filteredTransactions = allTransactions;
        
//         if (filter === "validated") {
//           filteredTransactions = allTransactions.filter(tx => tx.statut === "VALIDEE");
//         } else if (filter === "pending") {
//           filteredTransactions = allTransactions.filter(tx => tx.statut === "EN_ATTENTE");
//         } else if (filter === "rejected") {
//           filteredTransactions = allTransactions.filter(tx => tx.statut === "REJETEE");
//         }
        
//         setTransactions(filteredTransactions);
//         setError(null);
//       } catch (err) {
//         console.error(
//           "Erreur lors de la récupération des transactions:",
//           err
//         );
//         handleError(err);
//       } finally {
//         setIsLoading2(false);
//       }
//     };

//     fetchTransactions();
//   }, [user, filter]);


























 
// //  if(user?.id && magasinId?id )
// //     useEffect(() => {
// //       const fetchTransactionHistory = async () => {
// //         if (!user?.id) return;

// //         try {
// //           const response = useTransactionHistory(user?.id ?? null);
// //           if (response && Array.isArray(response)) {
// //             const formattedTransactions = response.map((transaction: Transaction) => ({
// //               id: transaction.id,
// //               date: transaction.date,
// //               magasin: transaction.magasin,
// //               magasin_logo: transaction.magasin_logo || null,
// //               montant: transaction.montant,
// //               points: transaction.points.toString(),
// //               statut: transaction.statut || "Confirmé",
// //               facture_id: transaction.id || null,
// //               description: transaction.description || "",
// //             }));
// //             setRecentTransaction(formattedTransactions);
// //           }
// //         } catch (error) {
// //           console.error("Erreur lors de la récupération des transactions :", error);
// //         }
// //       };

// //       fetchTransactionHistory();
// //     },[]);


//   // Page d'erreur= ===============================================
//   const ErrorPage = ({ error }: ErrorPageProps) => {
//     // Convertir l'erreur en string si elle est de type Error
//     const errorMessage = error instanceof Error ? error.message : error;

//     return (
//       <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4 py-12">
//         <div className="max-w-md w-full bg-white rounded-lg shadow-lg overflow-hidden">
//           <div className="bg-red-600 h-2"></div>
          
//           <div className="p-6">
//             <div className="flex items-center justify-center mb-6">
//               <div className="bg-red-100 rounded-full p-3">
//                 <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
//                 </svg>
//               </div>
//             </div>
            
//             <h2 className="text-center text-2xl font-bold text-gray-800 mb-2">Une erreur est survenue</h2>
            
//             <div className="bg-red-50 border border-red-100 rounded-md p-4 mb-6">
//               <p className="text-red-700 text-sm font-medium break-words">{errorMessage}</p>
//             </div>
            
//             <button 
//               onClick={() => window.location.reload()} 
//               className="w-full bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded transition duration-150 ease-in-out"
//             >
//               Réessayer
//             </button>
//           </div>
          
//           <div className="bg-gray-50 px-6 py-4 border-t border-gray-100">
//             <p className="text-sm text-gray-600 text-center">
//               Si le problème persiste, veuillez contacter le support technique.
//             </p>
//           </div>
//         </div>
//       </div>
//     );
//   };

//   // Utilisation dans votre code
//   if (error) {
//     return <ErrorPage error={error} />;
//   }

//   // Composant de loader plein écran=========================================================
// if (!user) {
//     return  <Loader 
//     message="Patientez..." 
//     size="lg" 
//     className="backdrop-blur-sm"
//   />;
//   }

//   // Fonction pour gérer les actions rapides==================================================
//   const handleQuickAction = async (action: string) => {
//     setIsLoading((prev) => ({ ...prev, [action]: true }));
//     await new Promise((resolve) => setTimeout(resolve, 1000));
//     setIsLoading((prev) => ({ ...prev, [action]: false }));
//     router.push(`/${action}`);
//   };

//   // Fonction pour basculer le panneau de notifications
//   const toggleNotificationPanel = () => {
//     setShowNotificationPanel(!showNotificationPanel);
//   };

//   // Définition du niveau utilisateur basé sur les points
//   const getUserLevel = () => {
//     if (!points) return { level: "Bronze", color: "text-amber-600", bg: "bg-amber-100" };
//     if (points < 100) return { level: "Bronze", color: "text-amber-600", bg: "bg-amber-100" };
//     if (points < 500) return { level: "Silver", color: "text-gray-500", bg: "bg-gray-100" };
//     return { level: "Gold", color: "text-yellow-500", bg: "bg-yellow-100" };
//   };

//   const userLevel = getUserLevel();

//   // Notifications fictives
//   const mockNotifications = [
//     { id: 1, title: "Nouvelle récompense disponible", message: "Vous pouvez maintenant échanger vos points contre une réduction de 10%", time: "Il y a 1 heure" },
//     { id: 2, title: "Transaction confirmée", message: "Votre transaction chez Café Express a été confirmée", time: "Il y a 1 jour" },
//     { id: 3, title: "Bienvenue sur la plateforme", message: "Découvrez toutes les fonctionnalités de notre application", time: "Il y a 2 jours" }
//   ];

//   return (
//     <main className="w-full flex-1 p-4 sm:p-6 md:p-8 lg:p-10 bg-gradient-to-b from-gray-50 to-white rounded-tl-none lg:rounded-tl-3xl">
//       <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8 md:space-y-10">
//         {/* Header Section */}
//         <div 
//           className={`flex flex-col md:flex-row justify-between items-start md:items-center gap-4 sm:gap-6 transition-all duration-700 ${isPageLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
//         >
//           <div className="flex-1">
//             <div className="flex items-center gap-3 mb-2">
//                 <div className="flex items-center gap-4">
//                 <Avatar className="w-14 h-14 border-2 border-primary shadow-md">
//                   <AvatarImage src={user.photo_profil || ""} alt={user.nom} />
//                   <AvatarFallback className="bg-primary/10 text-primary font-bold text-lg">
//                     {user.photo_profil && user.photo_profil.startsWith("http") ? (
//                       <Image src={user.photo_profil} alt={user.nom} width={56} height={56} />
//                     ) : (
//                       user.nom.charAt(0).toUpperCase()
//                     )}
//                   </AvatarFallback>
//                 </Avatar>
//                 <div>
//                   <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-800 flex items-center">
//                   <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
//                     Bonjour, {user.nom}
//                   </span>
//                   <span className="ml-2 animate-wave">👋</span>
//                   </h1>
//                   <p className="text-gray-600 text-sm sm:text-base">
//                   Voici votre activité récente
//                   </p>
//                 </div>
//                 </div>
//               {/* <div>
//                 <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-800 flex items-center">
//                   <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
//                     Bonjour, {user.nom}
//                   </span>
//                   <span className="ml-2 animate-wave">👋</span>
//                 </h1>
//                 <p className="text-gray-600 text-sm sm:text-base">
//                   Voici votre activité récente
//                 </p>
//               </div> */}
//             </div>
//             <div className="mt-3 border-l-4 border-primary shadow-sm">
//               <p className="text-gray-600 font-medium text-sm sm:text-base italic p-4 rounded-r-lg bg-gray-50">
//                 {user.type_utilisateur === "CLIENT"
//                   ? "Merci de votre fidélité ! Continuez à accumuler des points en effectuant des transactions et profitez de nos récompenses exclusives."
//                   : "Bienvenue sur le tableau de bord administrateur. Gérez les utilisateurs, suivez les transactions et optimisez les performances de la plateforme."}
//               </p>
//             </div>
//           </div>
//           <div className="flex flex-wrap items-center gap-3 sm:gap-4">
//             <div className="flex flex-col items-center w-full md:w-auto">
//               <div className="flex justify-center w-full">
//                 <QRDisplay userId={String(user.id)} />
//               </div>
//               <Badge 
//                 variant="outline" 
//                 className={`flex items-center gap-1 mt-2 px-2 py-1 ${userLevel.color} ${userLevel.bg} border-none`}
//               >
//                 <Star className="h-3 w-3" /> Niveau {userLevel.level}
//               </Badge>
//             </div>
//             {/* <div className="relative">
//               <Button
//                 variant="outline"
//                 size="icon"
//                 className="relative p-2 bg-white rounded-full shadow-sm hover:shadow-md transition-all duration-300"
//                 onClick={toggleNotificationPanel}
//               >
//                 <Bell size={20} className="text-gray-700" />
//                 {notifications > 0 && (
//                   <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full animate-pulse">
//                     {notifications}
//                   </span>
//                 )}
//               </Button>
              
//               {showNotificationPanel && (
//                 <div className="absolute top-12 right-0 w-80 sm:w-96 bg-white rounded-lg shadow-lg border border-gray-100 z-50 overflow-hidden">
//                   <div className="p-3 bg-primary/5 border-b border-gray-100 flex justify-between items-center">
//                     <h3 className="font-semibold text-gray-800">Notifications</h3>
//                     <Badge variant="secondary" className="font-normal">{mockNotifications.length} nouvelles</Badge>
//                   </div>
//                   <div className="max-h-80 overflow-y-auto">
//                     {mockNotifications.map((notif, index) => (
//                       <div 
//                         key={notif.id} 
//                         className="p-3 border-b border-gray-100 hover:bg-gray-50 transition-colors duration-150 cursor-pointer"
//                       >
//                         <div className="flex justify-between items-start">
//                           <h4 className="font-medium text-sm text-gray-800">{notif.title}</h4>
//                           <span className="text-xs text-gray-500">{notif.time}</span>
//                         </div>
//                         <p className="text-xs text-gray-600 mt-1">{notif.message}</p>
//                       </div>
//                     ))}
//                   </div>
//                   <div className="p-2 bg-primary/5 border-t border-gray-100 text-center">
//                     <Button variant="link" className="text-xs text-primary w-full">Voir toutes les notifications</Button>
//                   </div>
//                 </div>
//               )}
//             </div> */}
//           </div>
//         </div>

//         {/* Navigation Tabs */}
//         <div 
//           className={`transition-all duration-700 delay-100 ${isPageLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
//         >
//           {/* <div className="flex gap-1 sm:gap-2 border-b border-gray-200 overflow-x-auto no-scrollbar">
//             {[
//               { id: "overview", label: "Vue d'ensemble", icon: <BarChart4 className="w-4 h-4 mr-1" /> },
//               { id: "transactions", label: "Transactions", icon: <History className="w-4 h-4 mr-1" /> },
//               { id: "rewards", label: "Récompenses", icon: <Gift className="w-4 h-4 mr-1" /> },
//               { id: "profile", label: "Profil", icon: <User className="w-4 h-4 mr-1" /> },
//               user.type_utilisateur === "ADMIN" && { id: "admin", label: "Administration", icon: <Shield className="w-4 h-4 mr-1" /> },
//             ].filter(Boolean).map((tab) => (
//               <Button
//                 key={tab?.id || undefined}
//                 variant="ghost"
//                 className={`rounded-none border-b-2 px-3 py-2 ${
//                   selectedTab === tab?.id
//                     ? "border-primary text-primary font-medium"
//                     : "border-transparent text-gray-600 hover:text-gray-800 hover:border-gray-300"
//                 }`}
//                 onClick={() => setSelectedTab(tab?.id || "")}
//               >
//                 <div className="flex items-center">
//                   {tab?.icon}
//                   <span>{tab?.label}</span>
//                 </div>
//               </Button>
//             ))}
//           </div> */}
//         </div>

//         {/* Stats Cards */}
//         <div 
//           className={`grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-6 transition-all duration-700 delay-200 ${isPageLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
//         >
//           {[
//             {
//               title: "Points accumulés",
//               value: points || 0,
//               icon: <Zap className="h-4 w-4 sm:h-5 sm:w-5 text-purple-500" />,
//               subtitle: `${progressValue.toFixed(0)}% de votre objectif`,
//               color: "from-purple-500 to-blue-500",
//               progress: progressValue
//             },
//             {
//               title: "Transactions",
//               value: nbreTrans || 0,
//               icon: <History className="h-4 w-4 sm:h-5 sm:w-5 text-blue-500" />,
//               subtitle: `${nbreTrans} nouvelle${nbreTrans === 1 ? "" : "s"} cette semaine`,
//               color: "from-blue-500 to-cyan-500",
//               change: "+5%"
//             },
//             {
//               title: "Récompenses",
//               value: 0,
//               icon: <Gift className="h-4 w-4 sm:h-5 sm:w-5 text-amber-500" />,
//               subtitle: "0 disponibles",
//               color: "from-amber-500 to-yellow-500",
//               badge: "Bientôt disponible"
//             },
//           ].map((item, i) => (
//             <Card
//               key={i}
//               className="shadow-sm hover:shadow-md border border-stroke rounded-lg overflow-hidden group transition-all duration-300 hover:scale-[1.01]"
//               style={{ transitionDelay: getAnimationDelay(i) }}
//             >
//               <div className={`h-1 bg-gradient-to-r ${item.color}`}></div>
//               <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
//                 <CardTitle className="text-sm font-medium text-gray-700 flex items-center gap-2">
//                   {item.icon}
//                   {item.title}
//                 </CardTitle>
//                 {item.change && (
//                   <span className="text-xs font-medium px-1.5 py-0.5 rounded-full bg-green-100 text-green-700 flex items-center">
//                     {item.change}
//                     <TrendingUp className="ml-1 w-3 h-3" />
//                   </span>
//                 )}
//                 {item.badge && (
//                   <span className="text-xs font-medium px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-700">
//                     {item.badge}
//                   </span>
//                 )}
//               </CardHeader>
//               <CardContent>
//                 <div className="text-2xl sm:text-3xl font-bold">
//                   {item.value}
//                 </div>
//                 <div className="text-xs sm:text-sm text-muted-foreground mt-1">
//                   {item.subtitle}
//                 </div>
//                 {item.progress !== undefined && (
//                   <div className="mt-3">
//                     <div className="flex justify-between items-center mb-1 text-xs">
//                       <span>Progression</span>
//                       <span>{item.progress}%</span>
//                     </div>
//                     <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
//                       <div 
//                         className={`h-full bg-gradient-to-r ${item.color} transition-all duration-1000 ease-out`} 
//                         style={{ width: `${isPageLoaded ? item.progress : 0}%` }}
//                       ></div>
//                     </div>
//                   </div>
//                 )}
//               </CardContent>
//             </Card>
//           ))}
//         </div>

//         {/* Main Content Area */}
//         <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
//           {/* Transactions récentes */}
//           <div 
//             className={`lg:col-span-2 transition-all duration-700 delay-300 ${isPageLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
//           >
//             <Card className="shadow-sm border border-stroke rounded-lg overflow-hidden">
//               <CardHeader className="bg-gray-50">
//                 <div className="flex justify-between items-center">
//                   <CardTitle className="text-base font-semibold flex items-center gap-2">
//                     <History className="h-4 w-4 text-gray-600" />
//                     Transactions récentes
//                   </CardTitle>
//                   <Button variant="ghost" size="sm" className="text-xs">
//                     Voir tout
//                     <ChevronRight className="h-4 w-4 ml-1" />
//                   </Button>
//                 </div>
//               </CardHeader>
//               <CardContent className="p-0">
//                 <div className="divide-y divide-gray-100">
//                   {transactions.map((transaction, index) => (
//                     <div 
//                       key={transaction.id}
//                       className="p-4 flex justify-between items-center hover:bg-gray-50 transition-colors duration-150"
//                     >
//                       <div className="flex items-center gap-3">
//                         <div className="bg-blue-100 w-10 h-10 rounded-full flex items-center justify-center text-blue-600 font-bold text-xs">
//                           {transaction.magasin.slice(0, 2).toUpperCase()}
//                         </div>
//                         <div>
//                           <p className="font-medium text-sm">{transaction.magasin}</p>
//                           <p className="text-xs text-gray-500">{transaction.date}</p>
//                         </div>
//                       </div>
//                       <div className="text-right">
//                         <p className="font-medium">{transaction.montant}</p>
//                         <p className="text-xs text-green-600 flex items-center justify-end">
//                           <Sparkles className="w-3 h-3 mr-1" />
//                           +{transaction.points} points
//                         </p>
//                       </div>
//                     </div>
//                   ))}
//                   {recentTransactions.length === 0 && (
//                     <div className="p-6 text-center text-gray-500">
//                       <p>Aucune transaction récente.</p>
//                     </div>
//                   )}
//                 </div>
//               </CardContent>
//             </Card>
//           </div>

//           {/* Quick Actions */}
//           <div 
//             className={`space-y-4 sm:space-y-6 transition-all duration-700 delay-400 ${isPageLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
//           >
//             <Card className="shadow-sm border border-stroke rounded-lg overflow-hidden">
//               <CardHeader className="bg-gray-50">
//                 <CardTitle className="text-base font-semibold flex items-center gap-2">
//                   <Zap className="h-4 w-4 text-gray-600" /> 
//                   Actions rapides
//                 </CardTitle>
//               </CardHeader>
//               <CardContent className="p-3 grid gap-3">
//                 <QuickAction
//                   icon={Scan}
//                   title="Scanner une facture"
//                   description="Capturez votre reçu pour obtenir des points"
//                   href="/scan"
//                   color="blue"
//                 />

//                 <QuickAction
//                   icon={Gift}
//                   title="Échanger vos points"
//                   description="Découvrez nos offres exclusives"
//                   href="/rewards"
//                   color="purple"
//                 />

//                 <QuickAction
//                   icon={History}
//                   title="Historique"
//                   description="Consultez vos transactions passées"
//                   href="/transactions"
//                   color="green"
//                 />

//                 {user.type_utilisateur === "ADMIN" && (
//                   <QuickAction
//                     icon={Settings}
//                     title="Administration"
//                     description="Gérez les utilisateurs et paramètres"
//                     href="/admin"
//                     color="amber"
//                   />
//                 )}
//               </CardContent>
//             </Card>

//             {/* Votre niveau */}
//             <Card className="shadow-sm border border-stroke rounded-lg overflow-hidden">
//                             <CardHeader className="bg-gray-50">
//                 <CardTitle className="text-base font-semibold flex items-center gap-2">
//                   <Award className="h-4 w-4 text-gray-600" />
//                   Votre niveau
//                 </CardTitle>
//               </CardHeader>
//               <CardContent className="p-4 sm:p-6">
//                 <div className="flex items-center justify-between mb-4">
//                   <div className="flex items-center gap-3">
//                     <div className={`p-2 rounded-full ${userLevel.bg}`}>
//                       <Star className={`h-5 w-5 ${userLevel.color}`} />
//                     </div>
//                     <div>
//                       <h3 className="font-medium text-gray-900">Niveau {userLevel.level}</h3>
//                       <p className="text-xs text-gray-500">
//                         {points || 0} points accumulés
//                       </p>
//                     </div>
//                   </div>
//                   <Badge variant="outline" className={`${userLevel.color} ${userLevel.bg} border-none`}>
//                     {userLevel.level}
//                   </Badge>
//                 </div>

//                 <div className="space-y-2">
//                   <div className="flex justify-between text-xs text-gray-500">
//                     <span>Bronze (0 pts)</span>
//                     <span>Gold (500 pts)</span>
//                   </div>
//                   <div className="relative h-2 bg-gray-200 rounded-full overflow-hidden">
//                     <div 
//                       className={`absolute top-0 left-0 h-full bg-gradient-to-r from-amber-500 via-gray-400 to-yellow-500 transition-all duration-1000 ease-out`}
//                       style={{ width: `${isPageLoaded ? Math.min(100, progressValue * 2) : 0}%` }}
//                     ></div>
//                   </div>
//                   <div className="flex justify-between text-xs text-gray-500">
//                     <span>Silver (100 pts)</span>
//                     <span className="flex items-center">
//                       <ArrowUpRight className="w-3 h-3 mr-1 text-primary" />
//                       {1000 - (points || 0)} pts restants
//                     </span>
//                   </div>
//                 </div>

//                 <div className="mt-6 grid grid-cols-3 gap-2 text-center">
//                   {[
//                     { level: "Bronze", icon: "🥉", points: 0, active: userLevel.level === "Bronze" },
//                     { level: "Silver", icon: "🥈", points: 100, active: userLevel.level === "Silver" },
//                     { level: "Gold", icon: "🥇", points: 500, active: userLevel.level === "Gold" },
//                   ].map((item, i) => (
//                     <div 
//                       key={i} 
//                       className={`p-2 rounded-lg border ${item.active ? 'border-primary bg-primary/5' : 'border-gray-200'}`}
//                     >
//                       <span className="text-2xl block mb-1">{item.icon}</span>
//                       <p className="text-xs font-medium">{item.level}</p>
//                       <p className="text-xs text-gray-500">{item.points}+ pts</p>
//                     </div>
//                   ))}
//                 </div>
//               </CardContent>
//             </Card>

//             {/* Prochaines récompenses */}
//             {/* <Card className="shadow-sm border border-stroke rounded-lg overflow-hidden">
//               <CardHeader className="bg-gray-50">
//                 <CardTitle className="text-base font-semibold flex items-center gap-2">
//                   <Gift className="h-4 w-4 text-gray-600" />
//                   Prochaines récompenses
//                 </CardTitle>
//               </CardHeader>
//               <CardContent className="p-4 sm:p-6">
//                 <div className="space-y-4">
//                   {[
//                     { 
//                       id: 1, 
//                       title: "10% de réduction", 
//                       description: "Sur votre prochain achat", 
//                       points: 100, 
//                       currentPoints: points || 0,
//                       color: "bg-purple-100 text-purple-600" 
//                     },
//                     { 
//                       id: 2, 
//                       title: "Cadeau surprise", 
//                       description: "Offert par nos partenaires", 
//                       points: 250, 
//                       currentPoints: points || 0,
//                       color: "bg-blue-100 text-blue-600" 
//                     },
//                     { 
//                       id: 3, 
//                       title: "VIP Experience", 
//                       description: "Accès exclusif à des événements", 
//                       points: 500, 
//                       currentPoints: points || 0,
//                       color: "bg-amber-100 text-amber-600" 
//                     },
//                   ].map((reward) => {
//                     const progress = Math.min(100, (reward.currentPoints / reward.points) * 100);
//                     const isUnlocked = reward.currentPoints >= reward.points;
                    
//                     return (
//                       <div key={reward.id} className="group">
//                         <div className="flex items-start gap-3 mb-2">
//                           <div className={`p-2 rounded-lg ${reward.color} ${isUnlocked ? 'opacity-100' : 'opacity-60'}`}>
//                             <Gift className="h-4 w-4" />
//                           </div>
//                           <div className="flex-1">
//                             <h3 className={`font-medium ${isUnlocked ? 'text-gray-900' : 'text-gray-600'}`}>
//                               {reward.title}
//                               {isUnlocked && (
//                                 <span className="ml-2 inline-block px-1.5 py-0.5 text-xs font-medium rounded-full bg-green-100 text-green-800">
//                                   Disponible
//                                 </span>
//                               )}
//                             </h3>
//                             <p className="text-xs text-gray-500">{reward.description}</p>
//                           </div>
//                           <div className="text-xs font-medium text-gray-500">
//                             {reward.points} pts
//                           </div>
//                         </div>
//                         <div className="flex items-center gap-2">
//                           <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
//                             <div 
//                               className={`h-full ${isUnlocked ? 'bg-green-500' : 'bg-gray-400'} transition-all duration-1000 ease-out`}
//                               style={{ width: `${isPageLoaded ? progress : 0}%` }}
//                             ></div>
//                           </div>
//                           <span className={`text-xs ${isUnlocked ? 'text-green-600 font-bold' : 'text-gray-500'}`}>
//                             {Math.floor(progress)}%
//                           </span>
//                         </div>
//                       </div>
//                     );
//                   })}
//                 </div>
//                 <Button variant="outline" className="w-full mt-4" disabled={points === null || points < 100}>
//                   Voir toutes les récompenses
//                 </Button>
//               </CardContent>
//             </Card> */}
//           </div>
//         </div>

//         {/* Événements à venir (seulement pour les admins) */}
//         {user.type_utilisateur === "ADMIN" && (
//           <div 
//             className={`transition-all duration-700 delay-500 ${isPageLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
//           >
//             <Card className="shadow-sm border border-stroke rounded-lg overflow-hidden">
//               <CardHeader className="bg-gray-50">
//                 <div className="flex justify-between items-center">
//                   <CardTitle className="text-base font-semibold flex items-center gap-2">
//                     <Calendar className="h-4 w-4 text-gray-600" />
//                     Événements à venir
//                   </CardTitle>
//                   <Button variant="ghost" size="sm" className="text-xs">
//                     Créer un événement
//                     <ChevronRight className="h-4 w-4 ml-1" />
//                   </Button>
//                 </div>
//               </CardHeader>
//               <CardContent>
//                 <div className="space-y-4">
//                   <div className="p-3 border border-gray-100 rounded-lg hover:shadow-sm transition-all duration-200">
//                     <div className="flex items-start gap-3">
//                       <div className="bg-blue-100 p-2 rounded-lg text-blue-600">
//                         <Calendar className="h-5 w-5" />
//                       </div>
//                       <div className="flex-1">
//                         <h3 className="font-medium">Formation des partenaires</h3>
//                         <p className="text-xs text-gray-500">15 Mai 2025 - 10:00</p>
//                         <p className="text-sm text-gray-600 mt-1">Session de formation sur les nouvelles fonctionnalités</p>
//                       </div>
//                       <Badge variant="secondary" className="ml-2">Confirmé</Badge>
//                     </div>
//                   </div>
//                   <div className="p-3 border border-gray-100 rounded-lg hover:shadow-sm transition-all duration-200">
//                     <div className="flex items-start gap-3">
//                       <div className="bg-purple-100 p-2 rounded-lg text-purple-600">
//                         <Calendar className="h-5 w-5" />
//                       </div>
//                       <div className="flex-1">
//                         <h3 className="font-medium">Réunion mensuelle</h3>
//                         <p className="text-xs text-gray-500">22 Mai 2025 - 14:30</p>
//                         <p className="text-sm text-gray-600 mt-1">Revue des performances et objectifs</p>
//                       </div>
//                       <Badge variant="outline" className="ml-2">Planifié</Badge>
//                     </div>
//                   </div>
//                 </div>
//               </CardContent>
//             </Card>
//           </div>
//         )}
//       </div>
//     </main>
//   );
// }

// function handleError(err: unknown) {
//   throw new Error("Function not implemented.");
// }


/* eslint-disable react-hooks/rules-of-hooks */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useEffect, useState, useRef } from "react";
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
  Camera,
  X,
  Plus,
  Check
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

interface QRScannerProps {
  isOpen: boolean;
  onClose: () => void;
  onScanSuccess: (qrData: any) => void;
}

// Composant Scanner QR
function QRScanner({ isOpen, onClose, onScanSuccess }: QRScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && !isScanning) {
      startCamera();
    } else if (!isOpen && isScanning) {
      stopCamera();
    }

    return () => {
      stopCamera();
    };
  }, [isOpen]);

  const startCamera = async () => {
    try {
      setError(null);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setIsScanning(true);
        
        // Simuler la détection QR (dans un vrai projet, utilisez une bibliothèque comme qr-scanner)
        setTimeout(() => {
          simulateQRDetection();
        }, 3000);
      }
    } catch (err) {
      setError("Impossible d'accéder à la caméra");
      console.error('Erreur caméra:', err);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsScanning(false);
  };

  // Simulation de détection QR (remplacer par une vraie bibliothèque de scan)
  const simulateQRDetection = () => {
    const mockQRData = {
      userId: "123",
      timestamp: Date.now(),
      hash: "abc123def456"
    };
    
    onScanSuccess(mockQRData);
    stopCamera();
  };

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Camera className="h-5 w-5" />
            Scanner le QR Code
          </DialogTitle>
          <DialogDescription>
            Pointez la caméra vers le QR code du client pour scanner
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          {error ? (
            <div className="text-center p-8">
              <div className="bg-red-50 text-red-600 p-4 rounded-lg">
                <p>{error}</p>
                <Button onClick={startCamera} className="mt-2" size="sm">
                  Réessayer
                </Button>
              </div>
            </div>
          ) : (
            <div className="relative bg-black rounded-lg overflow-hidden">
              <video
                ref={videoRef}
                className="w-full h-64 object-cover"
                playsInline
                muted
              />
              
              {/* Overlay de scan */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="border-2 border-white border-dashed w-48 h-48 rounded-lg flex items-center justify-center">
                  <div className="text-white text-center">
                    <Scan className="h-8 w-8 mx-auto mb-2 animate-pulse" />
                    <p className="text-sm">Positionnez le QR code ici</p>
                  </div>
                </div>
              </div>
              
              {isScanning && (
                <div className="absolute top-4 left-4 bg-green-500 text-white px-2 py-1 rounded text-xs flex items-center gap-1">
                  <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                  En cours de scan...
                </div>
              )}
            </div>
          )}
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Annuler
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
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
          <DialogTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Ajouter des points
          </DialogTitle>
          <DialogDescription>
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
                  <FormLabel>Magasin</FormLabel>
                  <FormControl>
                    <select 
                      {...field} 
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                  <FormLabel>Montant d'achat (€)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0,00"
                      {...field}
                      onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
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
                  <FormLabel>Points à ajouter</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min="1"
                      placeholder="0"
                      {...field}
                      onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                    />
                  </FormControl>
                  <div className="text-xs text-gray-500">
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
                  <FormLabel>Raison (optionnel)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Description de la transaction..."
                      className="resize-none"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className="gap-2">
              <Button type="button" variant="outline" onClick={onClose}>
                Annuler
              </Button>
              <Button 
                type="submit"
                className="bg-green-600 hover:bg-green-700"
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

  const colorClasses = {
    primary: {
      bg: "bg-primary/10",
      hover: "group-hover:bg-primary/20",
      text: "text-primary",
    },
    blue: {
      bg: "bg-blue-100",
      hover: "group-hover:bg-blue-200",
      text: "text-blue-600",
    },
    purple: {
      bg: "bg-purple-100",
      hover: "group-hover:bg-purple-200",
      text: "text-purple-600",
    },
    green: {
      bg: "bg-green-100",
      hover: "group-hover:bg-green-200",
      text: "text-green-600",
    },
    amber: {
      bg: "bg-amber-100",
      hover: "group-hover:bg-amber-200",
      text: "text-amber-600",
    },
  };

  const colorClass = colorClasses[color as keyof typeof colorClasses] || colorClasses.primary;

  const content = (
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
    if (!user?.id) return;
    
    const fetchNumberTransactions = async () => {
      try {
        const response = await axios.get(
          `${process.env.BACKEND_URL}/api/users/${user.id}/number_transactions`,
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
          `${process.env.BACKEND_URL}/api/users/${user.id}/points`,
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
  const [recentTransactions, setRecentTransaction] = useState<Transaction[]>([
    {
      id: 1,
      date: "09/05/2025",
      magasin: "Café Express",
      magasin_logo: null,
      montant: "15,50 €",
      points: "15",
      statut: "Confirmé",
      facture_id: null,
      description: "Achat de boissons",
    },
    {
      id: 2,
      date: "07/05/2025",
      magasin: "Supermarché Bio",
      magasin_logo: null,
      montant: "45,20 €",
      points: "45",
      statut: "Confirmé",
      facture_id: null,
      description: "Courses alimentaires",
    }
  ]);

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
        `${process.env.BACKEND_URL}/api/points/add-by-qr`,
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

  // Page d'erreur
  const ErrorPage = ({ error }: ErrorPageProps) => {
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
    if (!points) return { level: "Bronze", color: "text-amber-600", bg: "bg-amber-100" };
    if (points < 100) return { level: "Bronze", color: "text-amber-600", bg: "bg-amber-100" };
    if (points < 500) return { level: "Silver", color: "text-gray-500", bg: "bg-gray-100" };
    return { level: "Gold", color: "text-yellow-500", bg: "bg-yellow-100" };
  };

  const userLevel = getUserLevel();

  return (
    <main className="w-full flex-1 p-4 sm:p-6 md:p-8 lg:p-10 bg-gradient-to-b from-gray-50 to-white rounded-tl-none lg:rounded-tl-3xl">
      <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8 md:space-y-10">
        {/* Header Section */}
        <div 
          className={`flex flex-col md:flex-row justify-between items-start md:items-center gap-4 sm:gap-6 transition-all duration-700 ${isPageLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
        >
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
                <div className="flex items-center gap-4">
                <Avatar className="w-14 h-14 border-2 border-primary shadow-md">
                  <AvatarImage src={user.photo_profil || ""} alt={user.nom} />
                  <AvatarFallback className="bg-primary/10 text-primary font-bold text-lg">
                    {user.photo_profil && user.photo_profil.startsWith("http") ? (
                      <Image src={user.photo_profil} alt={user.nom} width={56} height={56} />
                    ) : (
                      user.nom.charAt(0).toUpperCase()
                    )}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-800 flex items-center">
                  <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    Bonjour, {user.nom}
                  </span>
                  <span className="ml-2 animate-wave">👋</span>
                  </h1>
                  <p className="text-gray-600 text-sm sm:text-base">
                  Voici votre activité récente
                  </p>
                </div>
                </div>
            </div>
            {/* <div className="mt-3 border-l-4 border-primary shadow-sm">
              <p className="text-gray-600 font-medium text-sm sm:text-base italic p-4 rounded-r-lg bg-gray-50">
                {user.type_utilisateur === "CLIENT"
                  ? "Merci de votre fidélité ! Continuez à accumuler des points en effectuant des transactions et profitez de nos récompenses exclusives."
                  : "Bienvenue sur le tableau de bord administrateur. Gérez les utilisateurs, suivez les transactions et optimisez les performances de la plateforme."}
              </p>
            </div> */}
          </div>
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <div className="flex flex-col items-center w-full md:w-auto">
              <div className="flex justify-center w-full">
                <QRDisplay userId={String(user.id)} />
              </div>
              <Badge 
                variant="outline" 
                className={`flex items-center gap-1 mt-2 px-2 py-1 ${userLevel.color} ${userLevel.bg} border-none`}
              >
                <Star className="h-3 w-3" /> Niveau {userLevel.level}
              </Badge>
            </div>
          </div>
        </div>

        {/* Bouton Scanner QR très visible - seulement pour les admins */}
        {user.type_utilisateur === "ADMIN" && (
          <div 
            className={`transition-all duration-700 delay-100 ${isPageLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
          >
            <Card className="border-2 border-blue-500 bg-gradient-to-r from-blue-50 to-indigo-50 shadow-lg hover:shadow-xl transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="bg-blue-500 p-4 rounded-full shadow-lg">
                      <Scan className="h-8 w-8 text-white" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-gray-900">Scanner un QR Code</h2>
                      <p className="text-gray-600">Ajoutez des points aux clients en scannant leur QR code</p>
                    </div>
                  </div>
                  <Button
                    onClick={() => setShowQRScanner(true)}
                    size="lg"
                    className="bg-blue-500 hover:bg-blue-600 text-white px-8 py-3 text-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                  >
                    <Camera className="h-6 w-6 mr-2" />
                    SCAN QR CODE
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Stats Cards */}
        <div 
          className={`grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-6 transition-all duration-700 delay-200 ${isPageLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
        >
          {[
            {
              title: "Clients",
              value: points || 0,
              icon: <Zap className="h-4 w-4 sm:h-5 sm:w-5 text-purple-500" />,
              subtitle: `${progressValue.toFixed(0)}% de votre objectif`,
              color: "from-purple-500 to-blue-500",
              progress: progressValue
            },
            {
              title: "Transactions",
              value: nbreTrans || 0,
              icon: <History className="h-4 w-4 sm:h-5 sm:w-5 text-blue-500" />,
              subtitle: `${nbreTrans} nouvelle${nbreTrans === 1 ? "" : "s"} cette semaine`,
              color: "from-blue-500 to-cyan-500",
              change: "+5%"
            },
            {
              title: "Points Attribués",
              value: 0,
              icon: <Gift className="h-4 w-4 sm:h-5 sm:w-5 text-amber-500" />,
              subtitle: "0 disponibles",
              color: "from-amber-500 to-yellow-500",
              badge: "Bientôt disponible"
            },
          ].map((item, i) => (
            <Card
              key={i}
              className="shadow-sm hover:shadow-md border border-stroke rounded-lg overflow-hidden group transition-all duration-300 hover:scale-[1.01]"
              style={{ transitionDelay: getAnimationDelay(i) }}
            >
              <div className={`h-1 bg-gradient-to-r ${item.color}`}></div>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-700 flex items-center gap-2">
                  {item.icon}
                  {item.title}
                </CardTitle>
                {item.change && (
                  <span className="text-xs font-medium px-1.5 py-0.5 rounded-full bg-green-100 text-green-700 flex items-center">
                    {item.change}
                    <TrendingUp className="ml-1 w-3 h-3" />
                  </span>
                )}
                {item.badge && (
                  <span className="text-xs font-medium px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-700">
                    {item.badge}
                  </span>
                )}
              </CardHeader>
              <CardContent>
                <div className="text-2xl sm:text-3xl font-bold">
                  {item.value}
                </div>
                <div className="text-xs sm:text-sm text-muted-foreground mt-1">
                  {item.subtitle}
                </div>
                {item.progress !== undefined && (
                  <div className="mt-3">
                    <div className="flex justify-between items-center mb-1 text-xs">
                      <span>Progression</span>
                      <span>{item.progress}%</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div 
                        className={`h-full bg-gradient-to-r ${item.color} transition-all duration-1000 ease-out`} 
                        style={{ width: `${isPageLoaded ? item.progress : 0}%` }}
                      ></div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Main Content Area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
          {/* Transactions récentes */}
          <div 
            className={`lg:col-span-2 transition-all duration-700 delay-300 ${isPageLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
          >
            <Card className="shadow-sm border border-stroke rounded-lg overflow-hidden">
              <CardHeader className="bg-gray-50">
                <div className="flex justify-between items-center">
                  <CardTitle className="text-base font-semibold flex items-center gap-2">
                    <History className="h-4 w-4 text-gray-600" />
                    Transactions récentes
                  </CardTitle>
                  <Button variant="ghost" size="sm" className="text-xs">
                    Voir tout
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-gray-100">
                  {transactions.slice(0, 5).map((transaction, index) => (
                    <div 
                      key={transaction.id}
                      className="p-4 flex justify-between items-center hover:bg-gray-50 transition-colors duration-150"
                    >
                      <div className="flex items-center gap-3">
                        <div className="bg-blue-100 w-10 h-10 rounded-full flex items-center justify-center text-blue-600 font-bold text-xs">
                          {transaction.magasin.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium text-sm">{transaction.magasin}</p>
                          <p className="text-xs text-gray-500">{transaction.date}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{transaction.montant}</p>
                        <p className="text-xs text-green-600 flex items-center justify-end">
                          <Sparkles className="w-3 h-3 mr-1" />
                          +{transaction.points} points
                        </p>
                      </div>
                    </div>
                  ))}
                  {recentTransactions.map((transaction, index) => (
                    <div 
                      key={`recent-${transaction.id}`}
                      className="p-4 flex justify-between items-center hover:bg-gray-50 transition-colors duration-150"
                    >
                      <div className="flex items-center gap-3">
                        <div className="bg-blue-100 w-10 h-10 rounded-full flex items-center justify-center text-blue-600 font-bold text-xs">
                          {transaction.magasin.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium text-sm">{transaction.magasin}</p>
                          <p className="text-xs text-gray-500">{transaction.date}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{transaction.montant}</p>
                        <p className="text-xs text-green-600 flex items-center justify-end">
                          <Sparkles className="w-3 h-3 mr-1" />
                          +{transaction.points} points
                        </p>
                      </div>
                    </div>
                  ))}
                  {transactions.length === 0 && recentTransactions.length === 0 && (
                    <div className="p-6 text-center text-gray-500">
                      <p>Aucune transaction récente.</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <div 
            className={`space-y-4 sm:space-y-6 transition-all duration-700 delay-400 ${isPageLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
          >
            <Card className="shadow-sm border border-stroke rounded-lg overflow-hidden">
              <CardHeader className="bg-gray-50">
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <Zap className="h-4 w-4 text-gray-600" /> 
                  Actions rapides
                </CardTitle>
              </CardHeader>
              <CardContent className="p-3 grid gap-3">
                {user.type_utilisateur == "ADMIN" && (
                  <QuickAction
                    icon={Scan}
                    title="Scanner QR Code"
                    description="Ajouter des points via scan QR"
                    color="blue"
                    onClick={() => setShowQRScanner(true)}
                  />
                )}

                {/* <QuickAction
                  icon={Scan}
                  title="Scanner une facture"
                  description="Capturez votre reçu pour obtenir des points"
                  href="/scan"
                  color="purple"
                />

                <QuickAction
                  icon={Gift}
                  title="Échanger vos points"
                  description="Découvrez nos offres exclusives"
                  href="/rewards"
                  color="green"
                /> */}

                <QuickAction
                  icon={History}
                  title="Historique"
                  description="Consultez vos transactions passées"
                  href="/transactions"
                  color="amber"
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
              </CardContent>
            </Card>

            {/* Votre niveau */}
            <Card className="shadow-sm border border-stroke rounded-lg overflow-hidden">
              <CardHeader className="bg-gray-50">
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <Award className="h-4 w-4 text-gray-600" />
                  Votre niveau
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 sm:p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-full ${userLevel.bg}`}>
                      <Star className={`h-5 w-5 ${userLevel.color}`} />
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900">Niveau {userLevel.level}</h3>
                      <p className="text-xs text-gray-500">
                        {points || 0} points accumulés
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline" className={`${userLevel.color} ${userLevel.bg} border-none`}>
                    {userLevel.level}
                  </Badge>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>Bronze (0 pts)</span>
                    <span>Gold (500 pts)</span>
                  </div>
                  <div className="relative h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className={`absolute top-0 left-0 h-full bg-gradient-to-r from-amber-500 via-gray-400 to-yellow-500 transition-all duration-1000 ease-out`}
                      style={{ width: `${isPageLoaded ? Math.min(100, progressValue * 2) : 0}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>Silver (100 pts)</span>
                    <span className="flex items-center">
                      <ArrowUpRight className="w-3 h-3 mr-1 text-primary" />
                      {1000 - (points || 0)} pts restants
                    </span>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-3 gap-2 text-center">
                  {[
                    { level: "Bronze", icon: "🥉", points: 0, active: userLevel.level === "Bronze" },
                    { level: "Silver", icon: "🥈", points: 100, active: userLevel.level === "Silver" },
                    { level: "Gold", icon: "🥇", points: 500, active: userLevel.level === "Gold" },
                  ].map((item, i) => (
                    <div 
                      key={i} 
                      className={`p-2 rounded-lg border ${item.active ? 'border-primary bg-primary/5' : 'border-gray-200'}`}
                    >
                      <span className="text-2xl block mb-1">{item.icon}</span>
                      <p className="text-xs font-medium">{item.level}</p>
                      <p className="text-xs text-gray-500">{item.points}+ pts</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Événements à venir (seulement pour les admins) */}
        {/* {user.type_utilisateur === "ADMIN" && (
          <div 
            className={`transition-all duration-700 delay-500 ${isPageLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
          >
            <Card className="shadow-sm border border-stroke rounded-lg overflow-hidden">
              <CardHeader className="bg-gray-50">
                <div className="flex justify-between items-center">
                  <CardTitle className="text-base font-semibold flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-gray-600" />
                    Événements à venir
                  </CardTitle>
                  <Button variant="ghost" size="sm" className="text-xs">
                    Créer un événement
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-3 border border-gray-100 rounded-lg hover:shadow-sm transition-all duration-200">
                    <div className="flex items-start gap-3">
                      <div className="bg-blue-100 p-2 rounded-lg text-blue-600">
                        <Calendar className="h-5 w-5" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium">Formation des partenaires</h3>
                        <p className="text-xs text-gray-500">15 Mai 2025 - 10:00</p>
                        <p className="text-sm text-gray-600 mt-1">Session de formation sur les nouvelles fonctionnalités</p>
                      </div>
                      <Badge variant="secondary" className="ml-2">Confirmé</Badge>
                    </div>
                  </div>
                  <div className="p-3 border border-gray-100 rounded-lg hover:shadow-sm transition-all duration-200">
                    <div className="flex items-start gap-3">
                      <div className="bg-purple-100 p-2 rounded-lg text-purple-600">
                        <Calendar className="h-5 w-5" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium">Réunion mensuelle</h3>
                        <p className="text-xs text-gray-500">22 Mai 2025 - 14:30</p>
                        <p className="text-sm text-gray-600 mt-1">Revue des performances et objectifs</p>
                      </div>
                      <Badge variant="outline" className="ml-2">Planifié</Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )} */}
      </div>

      {/* Dialogs */}
      <QRScanner
        isOpen={showQRScanner}
        onClose={() => setShowQRScanner(false)}
        onScanSuccess={handleQRScanSuccess}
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
    </main>
  );
}

function handleError(err: unknown) {
  throw new Error("Function not implemented.");
}




// /* eslint-disable react-hooks/rules-of-hooks */
// /* eslint-disable @typescript-eslint/no-explicit-any */
// /* eslint-disable @typescript-eslint/no-unused-vars */
// "use client"

// import React from 'react';
// import {
//   Users as UsersIcon,
//   Star as StarIcon,
//   CreditCard as CreditCardIcon,
//   Euro as CurrencyEuroIcon,
//   TrendingUp,
//   TrendingDown,
//   Store as StoreIcon,
//   Award,
//   UserCheck,
//   ShoppingBag,
//   QrCodeIcon
// } from 'lucide-react';
// import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
// import { Button } from '@/components/ui/button';
// import { Progress } from '@/components/ui/progress';
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from '@/components/ui/table';
// import { Badge } from '@/components/ui/badge';
// import { useDashboardStats, useRecentTransactions, useTopClients, useStorePerformance } from '@/hooks/useDashboard';
// import Loader from '@/components/loader/loader';

// // Fonction utilitaire pour formater les montants en euros
// const formatCurrency = (amount: number) => {
//   return new Intl.NumberFormat('fr-FR', {
//     style: 'currency',
//     currency: 'EUR'
//   }).format(amount);
// };

// // Composant pour afficher une carte de statistique
// const StatCard = ({ title, value, trend, icon: Icon, description }: {
//   title: string;
//   value: string | number;
//   trend: number;
//   icon: React.ElementType;
//   description?: string;
// }) => {
//   const isPositive = trend >= 0;
//   const TrendIcon = isPositive ? TrendingUp : TrendingDown;

//   return (
//     <Card>
//       <CardContent className="pt-6">
//         <div className="flex items-center justify-between">
//           <div className="space-y-1">
//             <p className="text-sm font-medium text-muted-foreground">{title}</p>
//             <p className="text-2xl font-bold">{value}</p>
//           </div>
//           <div className={`p-3 rounded-full ${isPositive ? 'bg-green-100' : 'bg-red-100'}`}>
//             <Icon className={`h-5 w-5 ${isPositive ? 'text-green-700' : 'text-red-700'}`} />
//           </div>
//         </div>
//         <div className="mt-4 flex items-center gap-2">
//           <TrendIcon
//             className={`h-4 w-4 ${isPositive ? 'text-green-500' : 'text-red-500'}`}
//           />
//           <span className={`text-sm ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
//             {Math.abs(trend)}%
//           </span>
//           <span className="text-sm text-muted-foreground">vs mois dernier</span>
//         </div>
//         {description && (
//           <p className="mt-2 text-sm text-muted-foreground">{description}</p>
//         )}
//       </CardContent>
//     </Card>
//   );
// };

// // Composant pour afficher un tableau de transactions
// const TransactionsTable = ({ transactions }: { transactions: any[] }) => {
//   return (
//     <div className="space-y-4">
//       <div className="flex items-center justify-between">
//         <h2 className="text-xl font-semibold">Dernières Transactions</h2>
//         <Button variant="outline" size="sm">
//           Voir tout
//         </Button>
//       </div>
//       <div className="rounded-md border">
//         <Table>
//           <TableHeader>
//             <TableRow>
//               <TableHead>Client</TableHead>
//               <TableHead>Magasin</TableHead>
//               <TableHead>Points</TableHead>
//               <TableHead>Type</TableHead>
//               <TableHead>Date</TableHead>
//               <TableHead>Statut</TableHead>
//             </TableRow>
//           </TableHeader>
//           <TableBody>
//             {transactions.map((transaction) => (
//               <TableRow key={transaction.id}>
//                 <TableCell>{transaction.client}</TableCell>
//                 <TableCell>{transaction.magasin}</TableCell>
//                 <TableCell>{transaction.points}</TableCell>
//                 <TableCell>{transaction.type}</TableCell>
//                 <TableCell>{new Date(transaction.date).toLocaleDateString()}</TableCell>
//                 <TableCell>
//                   <Badge
//                     variant={transaction.statut === 'ACTIVE' ? 'default' : 'secondary'}
//                   >
//                     {transaction.statut}
//                   </Badge>
//                 </TableCell>
//               </TableRow>
//             ))}
//           </TableBody>
//         </Table>
//       </div>
//     </div>
//   );
// };

// // Composant pour afficher les meilleurs clients
// const TopClientsTable = ({ clients }: { clients: any[] }) => {
//   return (
//     <div className="space-y-4">
//       <div className="flex items-center justify-between">
//         <h2 className="text-xl font-semibold">Clients les Plus Actifs</h2>
//         <Button variant="outline" size="sm">
//           Voir tout
//         </Button>
//       </div>
//       <div className="rounded-md border">
//         <Table>
//           <TableHeader>
//             <TableRow>
//               <TableHead>Client</TableHead>
//               <TableHead>Niveau</TableHead>
//               <TableHead>Points</TableHead>
//               <TableHead>Transactions</TableHead>
//               <TableHead>Dernière activité</TableHead>
//             </TableRow>
//           </TableHeader>
//           <TableBody>
//             {clients.map((client) => (
//               <TableRow key={client.id}>
//                 <TableCell className="font-medium">{client.nom}</TableCell>
//                 <TableCell>
//                   <Badge variant="outline">{client.niveau}</Badge>
//                 </TableCell>
//                 <TableCell>{client.points}</TableCell>
//                 <TableCell>{client.transactions}</TableCell>
//                 <TableCell>{new Date(client.derniereActivite).toLocaleDateString()}</TableCell>
//               </TableRow>
//             ))}
//           </TableBody>
//         </Table>
//       </div>
//     </div>
//   );
// };

// // Composant pour afficher les performances des magasins
// const StorePerformance = ({ stores }: { stores: any[] }) => {
//   return (
//     <div className="space-y-4">
//       <div className="flex items-center justify-between">
//         <h2 className="text-xl font-semibold">Performance des Magasins</h2>
//         <Button variant="outline" size="sm">
//           Voir détails
//         </Button>
//       </div>
//       <div className="grid gap-4">
//         {stores.map((store) => (
//           <Card key={store.id}>
//             <CardContent className="pt-6">
//               <div className="flex items-center justify-between mb-4">
//                 <div>
//                   <h3 className="font-semibold">{store.nom}</h3>
//                   <p className="text-sm text-muted-foreground">{store.adresse}</p>
//                 </div>
//                 <Badge variant={store.performance >= 75 ? "default" : "secondary"}>
//                   {store.performance}% objectif
//                 </Badge>
//               </div>
//               <Progress value={store.performance} className="h-2" />
//               <div className="grid grid-cols-3 gap-4 mt-4">
//                 <div>
//                   <p className="text-sm font-medium">Clients</p>
//                   <p className="text-2xl font-bold">{store.clients}</p>
//                 </div>
//                 <div>
//                   <p className="text-sm font-medium">Points</p>
//                   <p className="text-2xl font-bold">{store.points}</p>
//                 </div>
//                 <div>
//                   <p className="text-sm font-medium">CA</p>
//                   <p className="text-2xl font-bold">{formatCurrency(store.chiffreAffaires)}</p>
//                 </div>
//               </div>
//             </CardContent>
//           </Card>
//         ))}
//       </div>
//     </div>
//   );
// };

// // Page principale du dashboard administrateur
// export default function AdminDashboard() {
//   const { data: stats, isLoading: isLoadingStats } = useDashboardStats();
//   const { data: transactions, isLoading: isLoadingTransactions } = useRecentTransactions();
//   const { data: topClients, isLoading: isLoadingClients } = useTopClients();
//   const { data: stores, isLoading: isLoadingStores } = useStorePerformance();

//   if (isLoadingStats || isLoadingTransactions || isLoadingClients || isLoadingStores) {
//     return <Loader />;
//   }

//   return (
//     <div className="flex flex-col min-h-screen">
//       {/* En-tête du dashboard */}
//       <header className="bg-white shadow">
//         <div className="px-4 py-6">
//           <h1 className="text-3xl font-bold">Dashboard Administrateur</h1>
//           <p className="text-muted-foreground mt-2">
//             Vue d'ensemble des performances et statistiques
//           </p>
//         </div>
//       </header>

//       {/* Contenu principal */}
//       <main className="flex-1 p-6 space-y-6">
//         {/* Statistiques générales */}
//         <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//           <StatCard
//             title="Total Clients"
//             value={stats?.totalClients || 0}
//             trend={5}
//             icon={UsersIcon}
//             description="Nombre total de clients inscrits"
//           />
//           <StatCard
//             title="Points Distribués"
//             value={stats?.pointsDistribues || 0}
//             trend={12}
//             icon={StarIcon}
//             description="Points de fidélité distribués"
//           />
//           <StatCard
//             title="Transactions"
//             value={stats?.transactions || 0}
//             trend={-2}
//             icon={CreditCardIcon}
//             description="Nombre total de transactions"
//           />
//           <StatCard
//             title="Scanner QR Code"
//             value="Ajouter des points"
//             icon={QrCodeIcon}
//             description="Scanner un QR code pour ajouter des points"
//             trend={0}
//           />
//           {/* <StatCard
//             title="Chiffre d'Affaires"
//             value={formatCurrency(stats?.chiffreAffaires || 0)}
//             trend={8}
//             icon={CurrencyEuroIcon}
//             description="Chiffre d'affaires total"
//           /> */}
//         </section>

//         {/* Performances des magasins */}
//         <section>
//           <StorePerformance stores={stores || []} />
//         </section>

//         {/* Dernières transactions et clients actifs */}
//         <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//           <section className="bg-white rounded-lg shadow">
//             <CardHeader>
//               <CardTitle>Activité Récente</CardTitle>
//             </CardHeader>
//             <CardContent>
//               <TransactionsTable transactions={transactions || []} />
//             </CardContent>
//           </section>

//           <section className="bg-white rounded-lg shadow">
//             <CardHeader>
//               <CardTitle>Clients Actifs</CardTitle>
//             </CardHeader>
//             <CardContent>
//               <TopClientsTable clients={topClients || []} />
//             </CardContent>
//           </section>
//         </div>
//       </main>
//     </div>
//   );
// }