'use client';

import { Bell, User, Search, X, Menu, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { Badge } from "@/components/ui/badge";
import { useRouter, usePathname } from "next/navigation";
import { useUserNotifications } from '@/services/alert.apis';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Eye, InfoIcon, AlertCircle, CheckCircle } from 'lucide-react';

export function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  
  const {
    data: notificationsData,
    isLoading,
    isError,
    refetch,
  } = useUserNotifications();
  
  const [showNotificationPanel, setShowNotificationPanel] = useState(false);
  const notifications = Array.isArray(notificationsData) ? notificationsData : [];
  const unreadCount = notifications.filter((n) => !n.lue).length;

  // Ferme le menu mobile quand on change de page
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      if (searchInputRef.current) {
        searchInputRef.current.blur();
      }
    }
  };

  const clearSearch = () => {
    setSearchQuery('');
    if (searchInputRef.current) {
      searchInputRef.current.focus();
    }
  };

  const getIconForNotification = (notification: { titre: string; }) => {
    if (notification.titre.toLowerCase().includes('erreur')) return <AlertCircle className="text-red-500" />;
    if (notification.titre.toLowerCase().includes('succès')) return <CheckCircle className="text-green-500" />;
    return <InfoIcon className="text-blue-500" />;
  };

  // if (isLoading) {
  //   return (
  //     <div className="flex justify-center items-center h-64">
  //       <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
  //     </div>
  //   );
  // }

  return (
    <header className="fixed top-0 right-0 left-0 md:left-64 z-20 bg-white border-b">
      {isLoading ? (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70">
          <div className="flex flex-col items-center space-y-4 animate-pulse">
            <Loader2 className="h-10 w-10 text-white animate-spin" />
            <p className="text-white text-sm">Chargement en cours...</p>
          </div>
        </div>
      ):(
        <>
      {/* Barre principale */}
      <div className="h-16 md:h-20 px-4 md:px-10 flex items-center justify-between">
        {/* Bouton menu mobile */}
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          <Menu className="h-6 w-6" />
        </Button>

        {/* Barre de recherche - cachée sur mobile par défaut */}
        <div className={`hidden md:block flex-grow max-w-2xl ${isMobileMenuOpen ? 'hidden' : ''}`}>
          <form 
            onSubmit={handleSearch}
            className="relative"
          >
            <div className="relative">
              <Input
                ref={searchInputRef}
                placeholder="Rechercher..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setIsSearchFocused(false)}
                className="pl-10 pr-8 h-12 rounded-full w-full"
              />
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              {searchQuery && (
                <button
                  type="button"
                  onClick={clearSearch}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X className="h-5 w-5" />
                </button>
              )}
            </div>
            
            <AnimatePresence>
              {isSearchFocused && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="absolute top-full left-0 right-0 mt-2 bg-white rounded-lg shadow-lg border border-gray-200 z-50 p-2"
                >
                  <div className="text-sm text-gray-500 p-2">
                    Suggestions de recherche
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        </div>

        {/* Actions (notifications et profil) */}
        <div className="flex items-center gap-2 md:gap-4">
          <div className="relative">
            <Button
              variant="outline"
              size="icon"
              className="relative w-10 h-10 md:p-2 bg-white rounded-full shadow-sm hover:shadow-md transition-all duration-300"
              onClick={() => setShowNotificationPanel(!showNotificationPanel)}
            >
              <Bell size={20} className="text-gray-700" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full animate-pulse">
                  {unreadCount}
                </span>
              )}
            </Button>

            {/* Panel notifications - adaptatif */}
            {showNotificationPanel && (
              <div className="absolute top-12 right-0 w-screen md:w-96 max-w-[95vw] md:max-w-none bg-white rounded-lg shadow-lg border border-gray-100 z-50">
                <div className="p-3 bg-primary/5 border-b border-gray-100 flex justify-between items-center">
                  <h3 className="font-semibold text-gray-800">Notifications</h3>
                  <Badge variant="secondary" className="font-normal">{unreadCount} nouvelles</Badge>
                </div>
                <div className="max-h-[60vh] md:max-h-80 overflow-y-auto">
                  {notifications.map((notif) => (
                    <div
                      key={notif.id}
                      className="p-3 border-b border-gray-100 hover:bg-gray-50 transition-colors duration-150 cursor-pointer"
                    >
                      <div className="flex justify-between items-start">
                        <h4 className="font-medium text-sm text-gray-800">{notif.titre}</h4>
                        <span className="text-xs text-gray-500">
                          {new Date(notif.date_envoi).toLocaleDateString('fr-FR', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 mt-1">{notif.message}</p>
                    </div>
                  ))}
                </div>
                <div className="p-2 bg-primary/5 border-t border-gray-100 text-center">
                  <Button 
                    variant="link" 
                    onClick={() => router.push("/notifications")} 
                    className="text-xs text-primary w-full"
                  >
                    Voir toutes les notifications
                  </Button>
                </div>
              </div>
            )}
          </div>

          <Link href="/profile">
            <Button variant="ghost" size="icon" className="w-10 h-10 hover:bg-gray-100 focus:ring-2 focus:ring-gray-300">
              <User className="h-5 w-5 md:h-6 md:w-6 text-gray-600 hover:text-gray-800" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Barre de recherche mobile - visible uniquement quand le menu est ouvert */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden border-t border-gray-200 p-4 bg-white"
          >
            <form onSubmit={handleSearch} className="relative">
              <Input
                placeholder="Rechercher..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-8 h-12 rounded-full w-full"
              />
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              {searchQuery && (
                <button
                  type="button"
                  onClick={clearSearch}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X className="h-5 w-5" />
                </button>
              )}
            </form>
          </motion.div>
        )}
      </AnimatePresence>
      </>
      )}
    </header>
  );
}

// /* eslint-disable @typescript-eslint/no-unused-vars */
// 'use client';

// import { Bell, User } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import Link from "next/link";
// import { useState } from "react";
// import { Badge } from "@/components/ui/badge";
// import { useRouter } from "next/navigation";

// import { useUserNotifications } from '@/services/alert.apis';
// import { Notification } from '@/types/types.interface';
// import { motion, AnimatePresence } from 'framer-motion';
// import { Trash2, Eye, InfoIcon, AlertCircle, CheckCircle } from 'lucide-react';


// export function Navbar() {
//   const {
//     data: notificationsData,
//     isLoading,
//     isError,
//     refetch,
//   } = useUserNotifications();
//   // eslint-disable-next-line @typescript-eslint/no-unused-vars

//   const [showNotificationPanel, setShowNotificationPanel] = useState(false);
//   // Notifications fictives
//   const mockNotifications = [
//     { id: 1, title: "Nouvelle récompense disponible", message: "Vous pouvez maintenant échanger vos points contre une réduction de 10%", time: "Il y a 1 heure" },
//     { id: 2, title: "Transaction confirmée", message: "Votre transaction chez Café Express a été confirmée", time: "Il y a 1 jour" },
//     { id: 3, title: "Bienvenue sur la plateforme", message: "Découvrez toutes les fonctionnalités de notre application", time: "Il y a 2 jours" }
//   ];  // Fonction pour basculer le panneau de notifications
//   const toggleNotificationPanel = () => {
//     setShowNotificationPanel(!showNotificationPanel);
//   };
//   const router = useRouter();

//   const notifications: Notification[] = Array.isArray(notificationsData) ? notificationsData : [];
//   const unreadCount = notifications.filter((n: Notification) => !n.lue).length;
//   const getIconForNotification = (notification: Notification) => {
//     if (notification.titre.toLowerCase().includes('erreur')) return <AlertCircle className="text-red-500" />;
//     if (notification.titre.toLowerCase().includes('succès')) return <CheckCircle className="text-green-500" />;
//     return <InfoIcon className="text-blue-500" />;
//   };
//   if (isLoading) {
//     return (
//       <div className="flex justify-center items-center h-64">
//         <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
//       </div>
//     );
//   }
//   // const handleNotificationClick = (notification: Notification) => {
//   //   // Marquer la notification comme lue
//   //   if (!notification.lue) {
//   //     notification.lue = true;
//   //     setNotifications(notifications.filter(n => n.id !== notification.id));
//   //   }
//   //   // Rediriger vers la page de détails de la notification
//   //   router.push(`/notifications/${notification.id}`);
//   // };
//   return (
//     <header className="fixed top-0 right-0 md:left-64 pl-15 md:pl-10 z-20 bg-white border-b h-20 flex items-center px-10">
//       <div className="flex items-center justify-between w-full">
//         <div className="w-full max-w-md">
//           <Input placeholder="Rechercher..." />
//         </div>
//         <div className="flex items-center gap-4">
//           {/* <Link href="/notifications">
//             <Button variant="ghost" size="icon" className="hover:bg-gray-100 focus:ring-2 focus:ring-gray-300">
//               <Bell className="h-12 w-12 text-gray-600 hover:text-gray-800" />
//             </Button>
//           </Link> */}

//           {/* ==============================================notifications========================================= */}
//           <div className="relative">
//             <Button
//               variant="outline"
//               size="icon"
//               className="relative p-2 bg-white rounded-full shadow-sm hover:shadow-md transition-all duration-300"
//               onClick={toggleNotificationPanel}
//             >
//               <Bell size={20} className="text-gray-700" />

//               <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full animate-pulse">
//                 {unreadCount > 0 ? unreadCount : 0}
//               </span>
//             </Button>

//             {/* Panneau de notifications */}
//             {showNotificationPanel && (
//               <div className="absolute top-12 right-0 w-80 sm:w-96 bg-white rounded-lg shadow-lg border border-gray-100 z-50 overflow-hidden">
//                 <div className="p-3 bg-primary/5 border-b border-gray-100 flex justify-between items-center">
//                   <h3 className="font-semibold text-gray-800">Notifications</h3>
//                   <Badge variant="secondary" className="font-normal">{unreadCount} nouvelles</Badge>
//                 </div>
//                 <div className="max-h-80 overflow-y-auto">
//                   {notifications?.map((notif, index) => (
//                     <div
//                       key={notif.id}
//                       className="p-3 border-b border-gray-100 hover:bg-gray-50 transition-colors duration-150 cursor-pointer"
//                     >
//                       <div className="flex justify-between items-start">
//                         <h4 className="font-medium text-sm text-gray-800">{notif.titre}</h4>
//                         <span className="text-xs text-gray-500">{new Date(notif.date_envoi).toLocaleDateString('fr-FR', {
//                           day: '2-digit',
//                           month: 'short',
//                           year: 'numeric',
//                         })}</span>
//                       </div>
//                       <p className="text-xs text-gray-600 mt-1">{notif.message}</p>
//                     </div>
//                   ))}
//                 </div>
//                 <div className="p-2 bg-primary/5 border-t border-gray-100 text-center">
//                   <Button variant="link" onClick={() => { router.push("/notifications") }} className="text-xs text-primary w-full">Voir toutes les notifications</Button>
//                 </div>
//               </div>
//             )}
//           </div>

//           {/* ==============================================Profil========================================= */}
//           <Link href="/profile">
//             <Button variant="ghost" size="icon" className="hover:bg-gray-100 focus:ring-2 focus:ring-gray-300">
//               <User className="h-20 w-20 text-gray-600 hover:text-gray-800" />
//             </Button>
//           </Link>
//         </div>
//       </div>
//     </header>
//   );
// }