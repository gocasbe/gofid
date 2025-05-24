/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Home,
  Scan,
  History,
  User,
  Settings,
  X,
  Menu,
  Search,
  Bell,
  Badge,
  UserCog,
  Store,
  Loader2
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { GofidLogoLongLigth, GofidLogoShortLigth } from "../Gofid-logo";
import { useAuth, useLogout } from "@/services/auth.apis";
import { toast } from "sonner";
import { formatDistanceWithOptions } from 'date-fns/fp';

// Définition des éléments de navigation
const navItems = [
  { name: "Tableau de bord", href: "/dashboard", icon: Home },
  { name: "Scanner votre facture", href: "/scan", icon: Scan },
  { name: "Transactions", href: "/transactions", icon: History },
  { name: "Profil", href: "/profile", icon: User },
];

const navItemsMobile = [
  { name: "Tableau de bord", href: "/admin/dashboard", icon: Home },
  { name: "Scanner votre facture", href: "/scan", icon: Scan },
  { name: "Transactions", href: "/transactions", icon: History },
  { name: "Profil", href: "/profile", icon: User },
  { name: "Paramètres", href: "/parametres", icon: Settings },
];
const navItemsMobileAdmin = [
  { name: "Tableau de bord", href: "/admin/dashboard", icon: Home },
  // { name: "Transactions", href: "/transactions", icon: History },
  // { name: "Notifications", href: "/notifications", icon: Bell },
  { name: "Fidélité", href: "/admin/fidelite", icon: Badge },
  { name: "Clients", href: "/admin/users", icon: UserCog },
  { name: "Magasins", href: "/admin/store", icon: Store },
];

const adminItems = [
  { name: "Tableau de bord", href:
     "/admin/dashboard", icon: Home },
  { name: "Transactions", href: "/transactions", icon: History },
  // { name:"scanner une facture",href:'/scan', icon:Scan},
  
  { name: "Notifications", href: "/notifications", icon: Bell },
  { name: "Programmes de fidélité", href: "/admin/fidelite", icon: Badge },
  { name: "Gestion des utilisateurs", href: "/admin/users", icon: UserCog },
  { name: "Gestion des magasins", href: "/admin/store", icon: Store },
  { name: "Profil", href: "/profile", icon: User },
];
export function ClientSidebar() {
  const router = useRouter();
  const { mutate, data, isPending, isError } = useAuth();
  const { mutate: logout, isPending: isLoggingOut } = useLogout();
  const [loading, setLoading] = useState(false);
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isDesktopSidebarExpanded, setIsDesktopSidebarExpanded] = useState(true);

  // Définition des animations
  const sidebarVariants = {
    expanded: {
      width: "16rem",
      transition: { duration: 0.3, ease: [0.34, 1.56, 0.64, 1] }
    },
    collapsed: {
      width: "4rem",
      transition: { duration: 0.3, ease: [0.34, 1.56, 0.64, 1] }
    }
  };

  const textVariants = {
    visible: {
      opacity: 1,
      x: 0,
      display: "block",
      transition: { delay: 0.1, duration: 0.2 }
    },
    hidden: {
      opacity: 0,
      x: -10,
      transitionEnd: { display: "none" },
      transition: { duration: 0.2 }
    }
  };

  const mobileSidebarVariants = {
    hidden: { x: "-100%" },
    visible: { 
      x: 0,
      transition: { 
        type: "spring", 
        damping: 25, 
        stiffness: 300 
      }
    },
    exit: { 
      x: "-100%",
      transition: {
        ease: "easeInOut",
        duration: 0.3
      }
    }
  };

  const fadeInVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { duration: 0.3 }
    },
    exit: { 
      opacity: 0,
      transition: { duration: 0.2 }
    }
  };

  // Vérification si l'utilisateur est un admin
  const isAdmin = data?.data?.user?.type_utilisateur === "ADMIN";

  // Détecter la taille de l'écran
  useEffect(() => {
    const checkScreenSize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      
      // Si on n'est pas sur mobile, fermer le sidebar mobile
      if (!mobile) {
        setIsOpen(false);
      }
    };

    // Vérifier immédiatement
    checkScreenSize();

    // Ajouter un listener pour les changements de taille
    window.addEventListener('resize', checkScreenSize);

    // Nettoyer le listener
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  // Déclencher la requête d'authentification au montage
  useEffect(() => {
    mutate();
  }, [mutate]);

  const handleNavigation = (href: string) => {
    setLoading(true);
    setIsOpen(false);
    router.push(href);
    // setLoading(false);
  };

 // Masquer le loader une fois le changement de route terminé
  // Arrêter le loader une fois que la route a changé
  useEffect(() => {
    if (loading) {
      setLoading(false);
    }
  }, [pathname]);

  return (
    <>
      {loading && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70">
          <div className="flex flex-col items-center space-y-4 animate-pulse">
            <Loader2 className="h-10 w-10 text-white animate-spin" />
            <p className="text-white text-sm">Chargement en cours...</p>
          </div>
        </div>
      )}

      {/* Header principal mobile avec recherche et notifications */}
      <header className="md:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b z-30 px-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <motion.div whileTap={{ scale: 0.95 }}>
            <Button
              onClick={() => setIsOpen(true)}
              className="h-10 w-10 p-0 flex items-center justify-center"
              size="icon"
              variant="outline"
            >
              <Menu className="h-5 w-5" />
            </Button>
          </motion.div>

          <motion.div 
            onClick={() => handleNavigation("/")} 
            className="flex items-center cursor-pointer"
            whileTap={{ scale: 0.95 }}
          >
            <GofidLogoShortLigth width={30} height={30} />
            <span className="font-bold text-lg ml-1">GoFid</span>
          </motion.div>
        </div>

        <div className="flex items-center space-x-2">
          <motion.div whileTap={{ scale: 0.95 }} className="relative flex items-center bg-gray-100 rounded-full h-10 w-10">
            <Button 
              onClick={() => setIsOpen(true)} 
              variant="ghost" 
              size="icon" 
              className="h-10 w-10 rounded-full p-0"
            >
              <Search className="h-5 w-5 text-gray-500" />
            </Button>
          </motion.div>
          
          <motion.div whileTap={{ scale: 0.95 }}>
            <Button 
              onClick={() => handleNavigation("/notifications")} 
              variant="ghost" 
              size="icon" 
              className="h-10 w-10 rounded-full p-0"
            >
              <Bell className="h-5 w-5" />
            </Button>
          </motion.div>

          <motion.div whileTap={{ scale: 0.95 }}>
            <Button 
              onClick={() => handleNavigation("/profile")} 
              variant="ghost" 
              size="icon" 
              className="h-10 w-10 rounded-full p-0"
            >
              <User className="h-5 w-5" />
            </Button>
          </motion.div>
        </div>
      </header>

      {/* Sidebar Desktop */}
      <motion.aside
        variants={sidebarVariants}
        initial="expanded"
        animate={isDesktopSidebarExpanded ? "expanded" : "collapsed"}
        className="hidden md:flex fixed inset-y-0 left-0 z-30 border-r bg-white flex-col"
      >
        <div className="p-4 border-b h-20 flex items-center justify-between">
          <motion.div 
            onClick={() => handleNavigation("/")} 
            className="flex items-center space-x-2 cursor-pointer"
            whileTap={{ scale: 0.95 }}
          >
            {!isDesktopSidebarExpanded ? (
              <GofidLogoShortLigth width={40} height={40} />
            ) : (
              <motion.div
                variants={textVariants}
                initial="visible"
                animate={isDesktopSidebarExpanded ? "visible" : "hidden"}
              >
                <GofidLogoLongLigth width={150} height={50} />
              </motion.div>
            )}
          </motion.div>
          
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => setIsDesktopSidebarExpanded(!isDesktopSidebarExpanded)}
            className="rounded-full h-8 w-8 flex items-center justify-center hover:bg-gray-100"
          >
            {isDesktopSidebarExpanded ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </motion.button>
        </div>

        {/* Navigation items pour le CLIENT */}
        {!isAdmin && (
          <nav className="flex-1 overflow-y-auto p-2">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              
              return (
                <motion.div
                  key={item.name}
                  onClick={() => handleNavigation(item.href)}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 my-0.5 text-sm font-medium transition-colors cursor-pointer",
                    isActive
                      ? "bg-[#1E93D1] text-white font-bold"
                      : "hover:bg-[#1e92d169]",
                    isDesktopSidebarExpanded ? "justify-start" : "justify-center"
                  )}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                >
                  {/* Indicateur d'activité */}
                  {isActive && (
                    <motion.div
                      layoutId="activeIndicator"
                      className="absolute left-0 w-1 h-8 bg-white rounded-r-full"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.3 }}
                    />
                  )}
                  
                  <item.icon className="h-5 w-5" />
                  
                  <motion.span
                    variants={textVariants}
                    initial="visible"
                    animate={isDesktopSidebarExpanded ? "visible" : "hidden"}
                    className="whitespace-nowrap"
                  >
                    {item.name}
                  </motion.span>
                </motion.div>
              );
            })}
          </nav>
        )}

        {/* Navigation items pour l'ADMIN */}
        {isAdmin && (
          <nav className="flex-1 overflow-y-auto p-2">
            {adminItems.map((item) => {
              const isActive = pathname === item.href;
              
              return (
                <motion.div
                  key={item.name}
                  onClick={() => handleNavigation(item.href)}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 my-0.5 text-sm font-medium transition-colors cursor-pointer",
                    isActive
                      ? "bg-[#1E93D1] text-white font-bold"
                      : "hover:bg-[#1e92d169]",
                    isDesktopSidebarExpanded ? "justify-start" : "justify-center"
                  )}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                >
                  {/* Indicateur d'activité */}
                  {isActive && (
                    <motion.div
                      layoutId="activeIndicator"
                      className="absolute left-0 w-1 h-8 bg-white rounded-r-full"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.3 }}
                    />
                  )}
                  
                  <item.icon className="h-5 w-5" />
                  
                  <motion.span
                    variants={textVariants}
                    initial="visible"
                    animate={isDesktopSidebarExpanded ? "visible" : "hidden"}
                    className="whitespace-nowrap"
                  >
                    {item.name}
                  </motion.span>
                </motion.div>
              );
            })}
          </nav>
        )}

        {/* Pied de la sidebar */}
        <div className="p-4 border-t">
          <motion.div
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            <Button
              onClick={() => {
                setLoading(true);
                logout();
                toast.success("Déconnexion réussie!", {
                  description: "Vous avez été déconnecté.",
                  className: "bg-green-500 text-white",
                });
                setTimeout(() => setLoading(false), 500);
              }}
              variant="secondary"
              className={cn(
                "hover:bg-red-400 flex items-center mb-3",
                isDesktopSidebarExpanded ? "w-full justify-start" : "w-10 h-10 p-0 justify-center"
              )}
              disabled={isLoggingOut}
            >
              <X className="h-5 w-5" />
              {isDesktopSidebarExpanded && (
                <motion.span 
                  variants={textVariants}
                  initial="visible"
                  animate={isDesktopSidebarExpanded ? "visible" : "hidden"}
                  className="ml-2"
                >
                  {isLoggingOut ? "Déconnexion..." : "Déconnexion"}
                </motion.span>
              )}
            </Button>
          </motion.div>

          <div className="p-1 border-t"></div>
          
          <motion.div
            onClick={() => handleNavigation("/parametres")}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium hover:bg-gray-100 cursor-pointer",
              isDesktopSidebarExpanded ? "justify-start" : "justify-center"
            )}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            <Settings className="h-5 w-5" />
            <motion.span
              variants={textVariants}
              initial="visible"
              animate={isDesktopSidebarExpanded ? "visible" : "hidden"}
              className="whitespace-nowrap"
            >
              Paramètres
            </motion.span>
          </motion.div>
        </div>
      </motion.aside>

      {/* Mobile Sidebar avec animation */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Overlay avec animation de fondu */}
            <motion.div 
              className="md:hidden fixed inset-0 z-40 bg-black/50"
              variants={fadeInVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={() => setIsOpen(false)}
            />

            {/* Sidebar mobile avec animation de glissement */}
            <motion.div 
              className="md:hidden fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg"
              variants={mobileSidebarVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <div className="flex items-center justify-between p-4 border-b">
                <motion.div 
                  onClick={() => handleNavigation("/")} 
                  className="flex items-center space-x-1 cursor-pointer"
                  whileTap={{ scale: 0.95 }}
                >
                  <GofidLogoShortLigth width={35} height={35} />
                  <h2 className="font-bold text-xl">GoFid</h2>
                </motion.div>
                
                <motion.div whileTap={{ scale: 0.9 }}>
                  <Button
                    onClick={() => setIsOpen(false)}
                    size="icon"
                    variant="ghost"
                    className="h-10 w-10 p-0"
                  >
                    <X className="h-5 w-5" />
                  </Button>
                </motion.div>
              </div>

              <div className="p-4 border-b">
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                    <Search className="h-4 w-4 text-gray-500" />
                  </div>
                  <input
                    type="search"
                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-sm"
                    placeholder="Rechercher..."
                  />
                </div>
              </div>

              <nav className="p-2 overflow-y-auto max-h-[calc(100vh-180px)]">
                {!isAdmin && (
                  <motion.nav 
                    className="mt-4"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ staggerChildren: 0.05, delayChildren: 0.05 }}
                  >
                    {!isAdmin && navItemsMobile.map((item, index) => {
                      const isActive = pathname === item.href;
                      
                      return (
                        <motion.div
                          key={item.name}
                          onClick={() => handleNavigation(item.href)}
                          className={cn(
                            "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium cursor-pointer",
                            isActive
                              ? "bg-[#1E93D1] text-white"
                              : "hover:bg-[#1e92d169]"
                          )}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.05 }}
                          whileHover={{ scale: 1.03 }}
                          whileTap={{ scale: 0.97 }}
                        >
                          <item.icon className="h-5 w-5" />
                          {item.name}
                        </motion.div>
                      );
                    })}
                     {isAdmin && navItemsMobileAdmin.map((item, index) => {
                      const isActive = pathname === item.href;
                      
                      return (
                        <motion.div
                          key={item.name}
                          onClick={() => handleNavigation(item.href)}
                          className={cn(
                            "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium cursor-pointer",
                            isActive
                              ? "bg-[#1E93D1] text-white"
                              : "hover:bg-[#1e92d169]"
                          )}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.05 }}
                          whileHover={{ scale: 1.03 }}
                          whileTap={{ scale: 0.97 }}
                        >
                          <item.icon className="h-5 w-5" />
                          {item.name}
                        </motion.div>
                      );
                    })}

                    
                  </motion.nav>
                )}
                
                {/* Admin Items */}
                {isAdmin && (
                  <motion.nav 
                    className="mt-4"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ staggerChildren: 0.05, delayChildren: 0.05 }}
                  >
                    {adminItems.map((item, index) => {
                      const isActive = pathname === item.href;
                      
                      return (
                        <motion.div
                          key={item.name}
                          onClick={() => handleNavigation(item.href)}
                          className={cn(
                            "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium cursor-pointer",
                            isActive
                              ? "bg-[#1E93D1] text-white"
                              : "hover:bg-[#1e92d169]"
                          )}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.05 }}
                          whileHover={{ scale: 1.03 }}
                          whileTap={{ scale: 0.97 }}
                        >
                          <item.icon className="h-5 w-5" />
                          {item.name}
                        </motion.div>
                      );
                    })}
                  </motion.nav>
                )}
              </nav>

              <motion.div 
                className="absolute bottom-0 left-0 right-0 p-4 border-t bg-white"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <motion.div
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                >
                  <Button
                    onClick={() => {
                      setLoading(true);
                      logout();
                      toast.success("Déconnexion réussie!", {
                        description: "Vous avez été déconnecté.",
                        className: "bg-green-500 text-white",
                      });
                      setTimeout(() => setLoading(false), 500);
                    }}
                    variant="secondary"
                    className="w-full mb-3 hover:bg-red-400 flex items-center justify-center"
                    disabled={isLoggingOut}
                  >
                    {isLoggingOut ? "Déconnexion..." : "Déconnexion"}
                  </Button>
                </motion.div>

                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                    <User className="h-5 w-5 text-gray-700" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Utilisateur</p>
                    {isPending && <p className="text-xs text-gray-500">Chargement...</p>}
                    {isError && <p className="text-xs text-red-500">Erreur de chargement</p>}
                    {!isPending && !isError && (
                      <p className="text-xs text-gray-500">
                        {data?.data?.user?.email || "Email non disponible"}
                      </p>
                    )}
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Bottom Navigation pour mobile avec animations */}
      <motion.nav 
        className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t z-30 h-16"
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        transition={{ type: "spring", damping: 20, stiffness: 300 }}
      >
        <div className="grid grid-cols-4 h-full">
          {!isAdmin && navItems.map((item) => {
            const isActive = pathname === item.href;
            
            return (
              <motion.div
                key={item.name}
                onClick={() => handleNavigation(item.href)}
                className={cn(
                  "flex flex-col items-center justify-center text-xs text-center px-1 cursor-pointer",
                  isActive
                    ? "text-[#1E93D1] font-medium"
                    : "text-gray-500"
                )}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                {isActive && (
                  <motion.div
                    layoutId="bottomNavIndicator"
                    className="absolute top-0 h-0.5 w-12 bg-[#1E93D1] rounded-b-full"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  />
                )}
                <item.icon className="h-5 w-5 mb-1" />
                <span className="text-center w-full">{item.name}</span>
              </motion.div>
            );
          })}
            {/* {isAdmin && navItemsAdmin.map((item) => {
            const isActive = pathname === item.href;
            
            return (
              <motion.div
                key={item.name}
                onClick={() => handleNavigation(item.href)}
                className={cn(
                  "flex flex-col items-center justify-center text-xs text-center px-1 cursor-pointer",
                  isActive
                    ? "text-[#1E93D1] font-medium"
                    : "text-gray-500"
                )}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                {isActive && (
                  <motion.div
                    layoutId="bottomNavIndicator"
                    className="absolute top-0 h-0.5 w-12 bg-[#1E93D1] rounded-b-full"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  />
                )}
                <item.icon className="h-5 w-5 mb-1" />
                <span className="text-center w-full">{item.name}</span>
              </motion.div>
            );
          })} */}
          
        </div>
      </motion.nav>

      {/* Espace pour compenser la hauteur du header mobile et de la navigation du bas */}
      <div className="md:hidden h-16"></div>
      <div className="md:hidden h-16 pb-16"></div>
    </>
  );
}




















// "use client";

// import {
//   Home,
//   Scan,
//   History,
//   User,
//   Settings,
//   X,
//   Menu,
//   Search,
//   Bell,
//   Badge,
//   UserCog,
//   Store
// } from "lucide-react";
// import Link from "next/link";
// import { usePathname, useRouter } from "next/navigation";
// import { useState, useEffect } from "react";
// import { Button } from "@/components/ui/button";
// import { cn } from "@/lib/utils";
// import { GofidLogoLongLigth, GofidLogoShortLigth } from "../Gofid-logo";
// import { useAuth, useLogout } from "@/services/auth.apis";
// import { toast } from "sonner";
// import  Loader  from "@/components/loader/loader";

// // definition des éléments de navigation ==========================================
// const navItems = [
//   { name: "Tableau de bord", href: "/dashboard", icon: Home },
//   { name: "scanner votre facture", href: "/scan", icon: Scan },
//   { name: "Transactions", href: "/transactions", icon: History },
//   { name: "Profil", href: "/profile", icon: User },
// ];

// const navItemsMobile = [
//   { name: "Tableau de bord", href: "/dashboard", icon: Home },
//   { name: "scanner votre facture", href: "/scan", icon: Scan },
//   { name: "Transactions", href: "/transactions", icon: History },
//   { name: "Profil", href: "/profile", icon: User },
//   { name: "Paramètres", href: "/parametres", icon: Settings },
// ];
// // eslint-disable-next-line @typescript-eslint/no-unused-vars
// const adminItems = [
//   { name: "Tableau de bord", href: "/dashboard", icon: Home },
//   { name: "Transactions", href: "/transactions", icon: History },
//   { name: "Notifications", href: "/notifications", icon: Bell },
//   //{ name: "scanner votre facture", href: "/scan", icon: Scan },
//   // { name: "Paramètres", href: "/parametres", icon: Settings },
//   { name: "Programmes de fidélité", href: "/admin/fidelite", icon: Badge },
//   { name: "Gestion des utilisateurs", href: "/admin/users", icon: UserCog },
//   { name: "Gestion des magasins", href: "/admin/store", icon: Store },
//   { name: "Profil", href: "/profile", icon: User },
//   // { name: "Déconnexion", href: "/logout", icon: X },
// ]
// // 
// export function ClientSidebar() {
//   const router = useRouter();
//   // Utiliser le hook useAuth pour récupérer les informations de l'utilisateur
//   // eslint-disable-next-line @typescript-eslint/no-unused-vars
//   const { mutate, data, isPending, isError } = useAuth();
//   const { mutate: logout, isPending: isLoggingOut } = useLogout();
//   const [isLoading, setIsLoading] = useState(false);

//   useEffect(() => {
//     mutate(); // déclenche la requête quand le composant est monté
//   }, []);
  
//   const pathname = usePathname();
//   const [isOpen, setIsOpen] = useState(false);
//   // eslint-disable-next-line @typescript-eslint/no-unused-vars
//   const [isMobile, setIsMobile] = useState(false);

//   // Détecter la taille de l'écran
//   useEffect(() => {
//     const checkScreenSize = () => {
//       setIsMobile(window.innerWidth < 768);
//     };

//     // Vérifier immédiatement
//     checkScreenSize();

//     // Ajouter un listener pour les changements de taille
//     window.addEventListener('resize', checkScreenSize);

//     // Nettoyer le listener
//     return () => window.removeEventListener('resize', checkScreenSize);
//   }, []);

//   const handleNavigation = async (href: string) => {
//     setIsLoading(true);
//     setIsOpen(false);
//     try {
//       await router.push(href);
//     } finally {
//       setTimeout(() => {
//         setIsLoading(false);
//       }, 500);
//     }
//   };

//   if (isLoading) {console.log(" chargement...")
//   }

//   return (
//     <>
//       {/* Header principal mobile avec recherche et notifications */}
//       <header className="md:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b z-30 px-4 flex items-center justify-between">
//         <div className="flex items-center space-x-3">
//           <Button
//             onClick={() => setIsOpen(true)}
//             className="h-10 w-10 p-0 flex items-center justify-center"
//             size="icon"
//             variant="outline"
//           >
//             <Menu className="h-5 w-5" />
//           </Button>

//           <div onClick={() => handleNavigation("/")} className="flex items-center cursor-pointer">
//             <GofidLogoShortLigth width={30} height={30} />
//             <span className="font-bold text-lg ml-1">GoFid</span>
//           </div>
//         </div>

//         <div className="flex items-center space-x-2">
//           <div className="relative flex items-center bg-gray-100 rounded-full h-10 w-10">
//             <Button onClick={() => { setIsOpen(true) }} variant="ghost" size="icon" className="h-10 w-10 rounded-full p-0">
//               <Search className="h-5 w-5 text-gray-500" />
//             </Button>
//           </div>
//           <Button onClick={() => handleNavigation("/notifications")} variant="ghost" size="icon" className="h-10 w-10 rounded-full p-0">
//             <Bell className="h-5 w-5" />
//           </Button>

//           <Button onClick={() => handleNavigation("/profile")} variant="ghost" size="icon" className="h-10 w-10 rounded-full p-0">
//             <User className="h-5 w-5" />
//           </Button>
//         </div>
//       </header>

//       {/* Sidebar Desktop */}
//       <aside className="hidden md:flex fixed inset-y-0 left-0 z-30 w-16 lg:w-64 border-r bg-white flex-col transition-all duration-300 ease-in-out">
//         <div className="p-4 border-b h-20 flex items-center justify-center lg:justify-start">
//           <div onClick={() => handleNavigation("/")} className="flex items-center space-x-2 cursor-pointer">
//             <span className="lg:hidden">
//               <GofidLogoShortLigth width={40} height={40} />
//             </span>
//             <span className="hidden lg:block">
//               <GofidLogoLongLigth width={150} height={50} />
//             </span>
//           </div>
//         </div>
//         {/* ============================Navigation items POUR LE CLIENT============================ */}
//         {data?.data?.user?.type_utilisateur === "CLIENT" && (<nav className="flex-1 overflow-y-auto p-2">
//           {navItems.map((item) => (
//             <div
//               key={item.name}
//               onClick={() => handleNavigation(item.href)}
//               className={cn(
//                 "flex items-center gap-3 rounded-lg px-3 py-2.5 my-0.5 text-sm font-medium transition-colors cursor-pointer",
//                 pathname === item.href
//                   ? "bg-[#1E93D1] text-white font-bold"
//                   : "hover:bg-[#1e92d169]",
//                 "lg:justify-start justify-center"
//               )}
//             >
//               <item.icon className="h-5 w-5" />
//               <span className="hidden lg:block">{item.name}</span>
//             </div>
//           ))}
//         </nav>)}

//         {/* ====================== NAVIGATION ITEMS POUR L'ADMIN===================== */}
//         {data?.data?.user?.type_utilisateur === "ADMIN" && (<nav className="flex-1 overflow-y-auto p-2">
//           {adminItems.map((item) => (
//             <div
//               key={item.name}
//               onClick={() => handleNavigation(item.href)}
//               className={cn(
//                 "flex items-center gap-3 rounded-lg px-3 py-2.5 my-0.5 text-sm font-medium transition-colors cursor-pointer",
//                 pathname === item.href
//                   ? "bg-[#1E93D1] text-white font-bold"
//                   : "hover:bg-[#1e92d169]",
//                 "lg:justify-start justify-center"
//               )}
//             >
//               <item.icon className="h-5 w-5" />
//               <span className="hidden lg:block">{item.name}</span>
//             </div>
//           ))}
//         </nav>)}

//         {/* ============================Navigation items POUR LE CLIENT============================ */}
//         <div className="p-4 border-t">
//           <Button
//             onClick={() => {
//               setIsLoading(true);
//               logout();
//               setTimeout(() => setIsLoading(false), 500);
//             }}
//             variant="secondary"
//             className="w-5/6 mb-3 hover:bg-red-400 flex items-center"
//             disabled={isLoggingOut}
//           >
//             <X className="h-5 w-5 mr-2" />
//             {isLoggingOut ? "Déconnexion..." : "Déconnexion"}
//           </Button>
//           <div className="p-1 border-t">  </div>
//           <div
//             onClick={() => handleNavigation("/parametres")}
//             className={cn(
//               "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium hover:bg-gray-100 cursor-pointer",
//               "lg:justify-start justify-center"
//             )}
//           >
//             <Settings className="h-5 w-5" />
//             <span className="hidden lg:block">Paramètres</span>
//           </div>
//         </div>
//       </aside>
//       {/* 
//       /* Mobile Sidebar */ }
//       {isOpen && (
//         <div className="md:hidden fixed inset-0 z-50 bg-black/50">
//           <div className="fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg">
//             <div className="flex items-center justify-between p-4 border-b">
//               <div onClick={() => handleNavigation("/")} className="flex items-center space-x-1 cursor-pointer">
//                 <GofidLogoShortLigth width={35} height={35} />
//                 <h2 className="font-bold text-xl">GoFid</h2>
//               </div>
//               <Button
//                 onClick={() => setIsOpen(false)}
//                 size="icon"
//                 variant="ghost"
//                 className="h-10 w-10 p-0"
//               >
//                 <X className="h-5 w-5" />
//               </Button>
//             </div>

//             <div className="p-4 border-b">
//               <div className="relative">
//                 <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
//                   <Search className="h-4 w-4 text-gray-500" />
//                 </div>
//                 <input
//                   type="search"
//                   className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-sm"
//                   placeholder="Rechercher..."
//                 />
//               </div>
//             </div>

//             <nav className="p-2 overflow-y-auto max-h-[calc(100vh-180px)]">
//               {data?.data?.user?.type_utilisateur === "CLIENT" && (
//                 <nav className="mt-4">
//                   {navItemsMobile.map((item) => (
//                     <div
//                       key={item.name}
//                       onClick={() => handleNavigation(item.href)}
//                       className={cn(
//                         "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium cursor-pointer",
//                         pathname === item.href
//                           ? "bg-[#1E93D1] text-white"
//                           : "hover:bg-[#1e92d169]"
//                       )}
//                     >
//                       <item.icon className="h-5 w-5" />
//                       {item.name}
//                     </div>
//                   ))}
//                 </nav>
//               )}
//               {/* Admin Items */}
//               {data?.data?.user?.type_utilisateur === "ADMIN" && (
//                 <nav className="mt-4">
//                   {adminItems.map((item) => (
//                     <div
//                       key={item.name}
//                       onClick={() => handleNavigation(item.href)}
//                       className={cn(
//                         "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium cursor-pointer",
//                         pathname === item.href
//                           ? "bg-[#1E93D1] text-white"
//                           : "hover:bg-[#1e92d169]"
//                       )}
//                     >
//                       <item.icon className="h-5 w-5" />
//                       {item.name}
//                     </div>
//                   ))}
//                 </nav>
//               )}
//             </nav>

//             <div className="absolute bottom-0 left-0 right-0 p-4 border-t bg-white">
//               {/* / bouton de deconnexion */}
//               <Button
//                 onClick={() => {
//                   setIsLoading(true);
//                   logout();
//                   toast.success("Déconnexion réussie!", {
//                     description: "Vous avez été déconnecté.",
//                     className: "bg-green-500 text-white",
//                   });
//                   setTimeout(() => setIsLoading(false), 500);
//                 }}
//                 variant="secondary"
//                 className="w-full mb-3 hover:bg-red-400 flex items-center justify-center"
//                 disabled={isLoggingOut}
//               >
//                 {isLoggingOut ? "Déconnexion..." : "Déconnexion"}
//               </Button>

//               <div className="flex items-center gap-3">
//                 <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
//                   <User className="h-5 w-5 text-gray-700" />
//                 </div>
//                 <div>
//                   <p className="font-medium text-sm">Utilisateur</p>
//                   {isPending && <p className="text-xs text-gray-500">Chargement...</p>}
//                   {isError && <p className="text-xs text-red-500">Erreur de chargement</p>}
//                   {!isPending && !isError && (
//                     <p className="text-xs text-gray-500">
//                       {data?.data?.user?.email || "Email non disponible"}
//                     </p>
//                   )}
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Bottom Navigation pour mobile */}
//       <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t z-30 h-16">
//         <div className="grid grid-cols-4 h-full">
//           {navItems.map((item) => (
//             <div
//               key={item.name}
//               onClick={() => handleNavigation(item.href)}
//               className={cn(
//                 "flex flex-col items-center justify-center text-xs text-center px-1 cursor-pointer",
//                 pathname === item.href
//                   ? "text-[#1E93D1] font-medium"
//                   : "text-gray-500"
//               )}
//             >
//               <item.icon className="h-5 w-5 mb-1" />
//               <span className="text-center w-full">{item.name}</span>
//             </div>
//           ))}
//         </div>
//       </nav>

//       {/* Espace pour compenser la hauteur du header mobile et de la navigation du bas */}
//       <div className="md:hidden h-16"></div>
//       <div className="md:hidden h-16 pb-16"></div>
//     </>
//   );
// }