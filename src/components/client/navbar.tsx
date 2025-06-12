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
import { colors } from "@/utils/colors";
import Image from "next/image";
import styles from './navbar.module.css';

interface NavbarProps {
  onMobileMenuToggle: () => void;
}

export function Navbar({ onMobileMenuToggle }: NavbarProps) {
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
  const notificationPanelRef = useRef<HTMLDivElement>(null);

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
              <div className="md:hidden" onClick={()=>router.push('/')}>
                <Image
                  src="/images/logoMaduka2.png"
                  alt="Logo"
                  width={40}
                  height={40}
                  className="object-contain"
                />
              </div>
            </div>

            {/* Barre de recherche - cachée sur mobile */}
            {/* <div className="hidden md:block flex-grow max-w-2xl">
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
                    className="pl-10 pr-8 h-12 rounded-full w-full bg-gray-50 border-gray-200 focus:border-orange-500 focus:ring-orange-500"
                  />
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5" style={{ color: colors.darkGray }} />
                    <button
                      type="button"
                      onClick={clearSearch}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 hover:text-gray-600 dark-gray-text"
                      title="Effacer la recherche"
                    >
                      <X className="h-5 w-5" />
                    </button>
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
                      <div className="text-sm p-2" style={{ color: colors.darkGray }}>
                        Suggestions de recherche
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </form>
            </div> */}

            {/* Actions (recherche mobile, notifications et profil) */}
            <div className="flex items-center gap-2 md:gap-4">
              {/* Bouton de recherche sur mobile */}
              {/* <Button
                variant="ghost"
                size="icon"
                className="md:hidden hover:bg-gray-100"
                onClick={() => router.push('/search')}
              >
                <Search className="h-5 w-5" style={{ color: colors.darkGray }} />
              </Button> */}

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
                      {notifications.map((notif) => (
                        <div
                          key={notif.id}
                          className="p-3 border-b border-gray-100 hover:bg-gray-50 transition-colors duration-150 cursor-pointer"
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