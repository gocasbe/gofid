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
  Loader2,
  MessageCircle,
  Gift,
  RemoveFormatting,
  LogOut,
  ChevronLeft,
  ChevronRight,
  BadgeEuro
} from "lucide-react";

import { Award } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { GofidLogoLongLigth, GofidLogoShortLigth } from "../Gofid-logo";
import { useAuth, useLogout } from "@/services/auth.apis";
import { toast } from "sonner";
import { colors } from "@/utils/colors";
import Image from "next/image";

// Définition des éléments de navigation
const NAV_LABELS = {
  dashboard: "Tableau de bord",
  loyaltyCard: "Carte de fidélité",
  scan: "Scanner",
  transactions: "Transactions",
  profile: "Profil",
  contact: "Support",
  loyaltyPrograms: "Programmes de fidélité",
  clients: "Gestion des clients",
  stores: "Gestion des magasins",
  addPoints: "Ajouter points",
  removePoints: "Retirer points",
  notifications: "Notifications",
};

const navItems = [
  { name: NAV_LABELS.dashboard, href: "/dashboard", icon: Home },
  { name: NAV_LABELS.loyaltyCard, href: "/carte", icon: BadgeEuro },
  { name: NAV_LABELS.transactions, href: "/transactions", icon: History },
  { name: NAV_LABELS.profile, href: "/profile", icon: User },
  { name: NAV_LABELS.contact, href: "/contact", icon: MessageCircle },
];

const navItemsMobile = [
  { name: "Tableau de bord", href: "/admin/dashboard", icon: Home },
  { name: "Scanner votre facture", href: "/scan", icon: Scan },
  { name: "Transactions", href: "/transactions", icon: History },
  { name: "Profil", href: "/profile", icon: User },
  { name: "Paramètres", href: "/parametres", icon: Settings },
  { name: "Contacter Admin", href: "/contact", icon: MessageCircle },
];
const navItemsMobileAdmin = [
  { name: "Tableau de bord", href: "/admin/dashboard", icon: Home },
  { name: "Fidélité", href: "/admin/fidelite", icon: Badge },
  { name: "Clients", href: "/admin/users", icon: UserCog },
  { name: "Magasins", href: "/admin/magasin", icon: Store },
  { name: "Ajouter points", href: "/admin/add-points", icon: User },
];

const adminItems = [
  { name: NAV_LABELS.dashboard, href: "/admin/dashboard", icon: Home },
  { name: NAV_LABELS.addPoints, href: "/admin/add-points", icon: Gift },
  { name: NAV_LABELS.removePoints, href: "/admin/remove-points", icon: Award },
  { name: NAV_LABELS.transactions, href: "/transactions", icon: History },
  { name: NAV_LABELS.notifications, href: "/notifications", icon: Bell },
  { name: NAV_LABELS.loyaltyPrograms, href: "/admin/fidelite", icon: Badge },
  { name: NAV_LABELS.clients, href: "/admin/users", icon: UserCog },
  { name: NAV_LABELS.stores, href: "/admin/magasin", icon: Store },
  { name: NAV_LABELS.profile, href: "/profile", icon: User },
];

const cashierItems = [
  { name: NAV_LABELS.addPoints, href: "/admin/add-points", icon: Gift },
  { name: NAV_LABELS.transactions, href: "/transactions", icon: History },
  { name: NAV_LABELS.profile, href: "/profile", icon: User },
];

interface ClientSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ClientSidebar({ isOpen, onClose }: ClientSidebarProps) {
  const router = useRouter();
  const { mutate, data, isPending, isError } = useAuth();
  const { mutate: logout, isPending: isLoggingOut } = useLogout();
  const [loading, setLoading] = useState(false);
  const pathname = usePathname();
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
  const role = data?.data?.user?.type_utilisateur;
  const isAdmin = role === "ADMIN" || role === "SUPER_ADMIN";
  const isCashier = role === "CAISSIER";
  const items = isAdmin ? adminItems : isCashier ? cashierItems : navItems;

  // Détecter la taille de l'écran
  useEffect(() => {
    const checkScreenSize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      
      if (!mobile) {
        onClose();
      }
    };

    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, [onClose]);

  useEffect(() => {
    mutate();
  }, [mutate]);

  const handleNavigation = (href: string) => {
    if (pathname === href) {
      onClose();
      return;
    }
    setLoading(true);
    onClose();
    router.push(href);
  };

  useEffect(() => {
    if (loading) {
      setLoading(false);
    }
  }, [pathname]);

  const handleLogout = async () => {
    try {
      await logout();
      router.push('/login');
      //toast.success("Déconnexion réussie");
    } catch (error) {
      toast.error("Erreur lors de la déconnexion");
    }
  };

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

      {/* Sidebar mobile */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial="hidden"
              animate="visible"
              exit="exit"
              variants={fadeInVariants}
              className="fixed inset-0 bg-black/50 z-40 md:hidden"
              onClick={onClose}
            />
            <motion.aside
              initial="hidden"
              animate="visible"
              exit="exit"
              variants={mobileSidebarVariants}
              className="fixed top-0 left-0 h-full w-64 bg-white z-50 md:hidden shadow-xl"
            >
              <div className="flex flex-col h-full">
                <div className="flex items-center justify-between p-4 border-b border-gray-100">
                  <div className="flex justify-center" onClick={() => router.push('/')}>
                    <Image
                      src="/images/logoMaduka2.png"
                      alt="Logo"
                      width={120}
                      height={120}
                      className="ml-0"
                      style={{ width: 'auto', height: 'auto' }}
                    />
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={onClose}
                    className="hover:bg-gray-100"
                  >
                    <X className="h-6 w-6" style={{ color: colors.darkGray }} />
                  </Button>
                </div>

                <nav className="flex-1 overflow-y-auto p-4">
                  <div className="space-y-2">
                    {items.map((item) => (
                      <Button
                        key={item.href}
                        variant="ghost"
                        className={cn(
                          "w-full justify-start gap-4 hover:bg-orange-50",
                          pathname === item.href ? "bg-orange-50" : ""
                        )}
                        onClick={() => handleNavigation(item.href)}
                      >
                        <item.icon className="h-5 w-5" style={{ color: pathname === item.href ? colors.orange : colors.darkGray }} />
                        <span style={{ color: pathname === item.href ? colors.orange : colors.darkGray }}>
                          {item.name}
                        </span>
                      </Button>
                    ))}
                  </div>
                </nav>

                <div className="p-4 border-t border-gray-100">
                  <Button
                    variant="ghost"
                    className="w-full justify-start gap-4 hover:bg-orange-50 text-red-500"
                    onClick={handleLogout}
                  >
                    <LogOut className="h-5 w-5" />
                    <span>Se déconnecter</span>
                  </Button>
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Sidebar desktop */}
      <motion.aside
        variants={sidebarVariants}
        initial={false}
        animate={isDesktopSidebarExpanded ? "expanded" : "collapsed"}
        className="hidden md:flex flex-col fixed top-0 left-0 h-full bg-white border-r border-gray-100 z-30"
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-100">
          <motion.div
            variants={textVariants}
            initial={false}
            animate={isDesktopSidebarExpanded ? "visible" : "hidden"}
            className="flex justify-center"
          >
            <Image
              src="/images/logoMaduka2.png"
              alt="Logo"
              width={120}
              height={120}
              style={{ width: 'auto', height: 'auto' }}
            />
          </motion.div>
          {/* <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsDesktopSidebarExpanded(!isDesktopSidebarExpanded)}
            className="hover:bg-gray-100"
          >
            {isDesktopSidebarExpanded ? (
              <ChevronLeft className="h-5 w-5" style={{ color: colors.darkGray }} />
            ) : (
              <ChevronRight className="h-5 w-5" style={{ color: colors.darkGray }} />
            )}
          </Button> */}
        </div>

        <nav className="flex-1 overflow-y-auto p-4">
          <div className="space-y-2">
            {items.map((item) => (
              <Button
                key={item.href}
                variant="ghost"
                className={cn(
                  "w-full justify-start gap-4 hover:bg-orange-50",
                  pathname === item.href ? "bg-orange-50" : "",
                  !isDesktopSidebarExpanded && "justify-center p-2"
                )}
                onClick={() => handleNavigation(item.href)}
              >
                <item.icon className="h-5 w-5" style={{ color: pathname === item.href ? colors.orange : colors.darkGray }} />
                <motion.span
                  variants={textVariants}
                  initial={false}
                  animate={isDesktopSidebarExpanded ? "visible" : "hidden"}
                  style={{ color: pathname === item.href ? colors.orange : colors.darkGray }}
                >
                  {item.name}
                </motion.span>
              </Button>
            ))}
          </div>
        </nav>

        <div className="p-4 border-t border-gray-100">
          <Button
            variant="ghost"
            className={cn(
              "w-full justify-start gap-4 hover:bg-orange-50 text-red-500",
              !isDesktopSidebarExpanded && "justify-center p-2"
            )}
            onClick={handleLogout}
          >
            <LogOut className="h-5 w-5" />
            <motion.span
              variants={textVariants}
              initial={false}
              animate={isDesktopSidebarExpanded ? "visible" : "hidden"}
            >
              Se déconnecter
            </motion.span>
          </Button>
        </div>
      </motion.aside>
    </>
  );
}
