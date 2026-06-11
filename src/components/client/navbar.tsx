'use client';

import { Bell, User, Search, X, Menu, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { Badge } from "@/components/ui/badge";
import { useRouter, usePathname } from "next/navigation";
import { useUnreadNotificationCount, useUpdateNotificationStatus, useUserNotifications } from '@/services/alert.apis';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Eye, InfoIcon, AlertCircle, CheckCircle } from 'lucide-react';
import { colors } from "@/utils/colors";
import Image from "next/image";
import styles from './navbar.module.css';
import { useAuth } from "@/services/auth.apis";
import { initializeOneSignal } from "@/services/onesignal.service";

interface NavbarProps {
  onMobileMenuToggle: () => void;
}

export function Navbar({ onMobileMenuToggle }: NavbarProps) {
// initialize notification
useEffect(() => {
  initializeOneSignal();
  const handleConsentUpdate = () => initializeOneSignal();
  window.addEventListener("gofid-cookie-consent-updated", handleConsentUpdate);
  return () => {
    window.removeEventListener("gofid-cookie-consent-updated", handleConsentUpdate);
  };
}, []);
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
  const { data: unreadData } = useUnreadNotificationCount();
  const updateNotification = useUpdateNotificationStatus();
  
  const [showNotificationPanel, setShowNotificationPanel] = useState(false);
  const notifications = Array.isArray(notificationsData) ? notificationsData : [];
  const unreadCount = unreadData?.unread ?? notifications.filter((n) => !n.lue).length;
  const visibleNotifications = notifications.slice(0, 6);
  const notificationPanelRef = useRef<HTMLDivElement>(null);


  // recuperation des users infos=================================
  const { mutate, data, isPending, isError: isErrorUser } = useAuth();
 useEffect(() => {
    mutate(); // déclenche la requête quand le composant est monté
  }, []);
  // const { toast } = useToast();

  // Ferme le menu mobile quand on change de page
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setShowNotificationPanel(false);
  }, [pathname]);

  // Gestionnaire de clic à l'extérieur
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationPanelRef.current && !notificationPanelRef.current.contains(event.target as Node)) {
        setShowNotificationPanel(false);
      }
    };

    if (showNotificationPanel) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showNotificationPanel]);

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
    return <InfoIcon style={{ color: colors.orange }} />;
  };

  return (
    <header className="fixed top-0 right-0 left-0 md:left-64 z-20 bg-white border-b border-gray-100 shadow-sm">
      {isLoading ? (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70">
          <div className="flex flex-col items-center space-y-4 animate-pulse">
            <Loader2 className="h-10 w-10 text-white animate-spin" />
            <p className="text-white text-sm">Chargement en cours...</p>
          </div>
        </div>
      ) : (
        <>
          {/* Barre principale */}
          <div className="h-16 md:h-20 px-4 md:px-10 flex items-center justify-between">
            <div className="flex items-center gap-2">
              {/* Bouton menu mobile */}
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden hover:bg-gray-100"
                onClick={onMobileMenuToggle}
              >
                <Menu className="h-6 w-6" style={{ color: colors.darkGray }} />
              </Button>

              {/* Logo - visible uniquement sur mobile */}
             {data?.data?.user?.type_utilisateur === "CLIENT" ?( <div className="md:hidden" onClick={()=>router.push('/')}>
                <Image
                  src="/images/logoMaduka2.png"
                  alt="Logo"
                  width={120}
                  height={120}
                  className="object-contain"
                  style={{ width: 'auto', height: 'auto' }}
                />
              </div>):( <div className="md:hidden" onClick={()=>router.push('/')}>
                <Image
                  src="/images/logoMaduka2.png"
                  alt="Logo"
                  width={50}
                  height={50}
                  className="object-contain"
                  style={{ width: 'auto', height: 'auto' }}
                />
              </div>)}
            </div>

            {/* Bouton carte de fidélité centré et responsive */}
            {data?.data?.user?.type_utilisateur === "CLIENT" && <div className="flex justify-center items-center w-full">
              <Link href="/carte" className="group">
                <Button
                  variant="ghost"
                  size="lg"
                  className="relative flex flex-row items-center gap-1 md:gap-2 px-2 py-1 md:px-4 md:py-2 rounded-xl bg-gradient-to-r from-orange-400 via-orange-300 to-yellow-200 shadow-md hover:scale-105 hover:shadow-lg transition-all duration-200 border border-orange-200 focus:ring-2 focus:ring-orange-500 min-w-0"
                  aria-label="Accéder à ma carte de fidélité"
                >
                  {/* Icône de carte */}
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 md:h-6 md:w-6 text-white drop-shadow-md group-hover:text-orange-700 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <rect x="2" y="5" width="20" height="14" rx="3" fill="#fff7ed" stroke="#fb923c" />
                    <rect x="2" y="9" width="20" height="2" fill="#fdba74" stroke="none" />
                  </svg>
                  {/* Miniature de la carte */}
                  <Image
                    src="/images/carteFideliteMadukasp.png"
                    alt="Miniature carte de fidélité"
                    width={32}
                    height={20}
                    className="object-contain rounded shadow-sm border border-orange-200 bg-white"
                  />
                  <span className="text-[10px] md:text-xs font-semibold text-orange-900 group-hover:text-orange-700 transition-colors ml-1 md:ml-2 whitespace-nowrap">
                    Ma carte
                  </span>
                </Button>
              </Link>
            </div>}

            {/* Actions (recherche mobile, notifications et profil) */}
            <div className="flex items-center gap-2 md:gap-4">
             

              <div className="relative">
                <Button
                  variant="outline"
                  size="icon"
                  className="relative w-10 h-10 md:p-2 bg-white rounded-full shadow-sm hover:shadow-md transition-all duration-300 border-gray-200 hover:border-orange-500"
                  onClick={() => setShowNotificationPanel(!showNotificationPanel)}
                >
                  <Bell size={20} style={{ color: colors.darkGray }} />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full animate-pulse" style={{ backgroundColor: colors.orange }}>
                      {unreadCount}
                    </span>
                  )}
                </Button>

                {/* Panel notifications - adaptatif */}
                {showNotificationPanel && (
                  <div ref={notificationPanelRef} className="absolute top-12 right-0 md:w-[90vw] w-auto max-w-xs md:max-w-md lg:max-w-lg bg-white rounded-lg shadow-lg border border-gray-100 z-50">
                    <div className="p-3 bg-orange-50/50 border-b border-gray-100 flex justify-between items-center">
                      <h3 className="font-semibold" style={{ color: colors.darkGray }}>Notifications</h3>
                      <Badge variant="secondary" className="font-normal" style={{ backgroundColor: colors.orange, color: 'white' }}>{unreadCount} </Badge>
                    </div>
                    <div className="max-h-[60vh] md:max-h-80 overflow-y-auto">
                      {visibleNotifications.length === 0 && (
                        <div className="p-4 text-center text-sm text-gray-500">
                          Aucune notification pour le moment
                        </div>
                      )}
                      {visibleNotifications.map((notif) => (
                        <div
                          key={notif.id}
                          className={`p-3 border-b border-gray-100 hover:bg-gray-50 transition-colors duration-150 cursor-pointer ${
                            notif.lue ? "" : "bg-orange-50/40"
                          }`}
                          onClick={() => {
                            if (!notif.lue) {
                              updateNotification.mutate({ id: notif.id, lue: true });
                            }
                            router.push("/notifications");
                            setShowNotificationPanel(false);
                          }}
                        >
                          <div className="flex justify-between items-start">
                            <h4 className="font-medium text-sm" style={{ color: colors.darkGray }}>{notif.titre}</h4>
                            <span className="text-xs" style={{ color: colors.darkGray }}>
                              {new Date(notif.date_envoi).toLocaleDateString('fr-FR', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric',
                              })}
                            </span>
                          </div>
                          <p className="text-xs mt-1" style={{ color: colors.darkGray }}>{notif.message}</p>
                        </div>
                      ))}
                    </div>
                    <div className="p-2 bg-orange-50/50 border-t border-gray-100 text-center">
                      <Button 
                        variant="link" 
                        onClick={() => {router.push("/notifications"); setShowNotificationPanel(false);}} 
                        className="text-xs w-full hover:text-orange-700"
                        style={{ color: colors.orange }}
                      >
                        Voir toutes les notifications
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              <Link href="/profile">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="w-10 h-10 hover:bg-gray-100 focus:ring-2 focus:ring-orange-500"
                >
                  <User className="h-5 w-5 md:h-6 md:w-6 hover:text-orange-600" style={{ color: colors.darkGray }} />
                </Button>
              </Link>
            </div>
          </div>
        </>
      )}
    </header>
  );
}
