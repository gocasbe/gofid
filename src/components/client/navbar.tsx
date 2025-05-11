/* eslint-disable @typescript-eslint/no-unused-vars */
'use client';

import { Bell, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { useRouter } from "next/navigation";

import { useUserNotifications } from '@/services/alert.apis';
import { Notification } from '@/types/types.interface';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Eye, InfoIcon, AlertCircle, CheckCircle } from 'lucide-react';


export function Navbar() {
  const {
    data: notificationsData,
    isLoading,
    isError,
    refetch,
  } = useUserNotifications();
  // eslint-disable-next-line @typescript-eslint/no-unused-vars

  const [showNotificationPanel, setShowNotificationPanel] = useState(false);
  // Notifications fictives
  const mockNotifications = [
    { id: 1, title: "Nouvelle récompense disponible", message: "Vous pouvez maintenant échanger vos points contre une réduction de 10%", time: "Il y a 1 heure" },
    { id: 2, title: "Transaction confirmée", message: "Votre transaction chez Café Express a été confirmée", time: "Il y a 1 jour" },
    { id: 3, title: "Bienvenue sur la plateforme", message: "Découvrez toutes les fonctionnalités de notre application", time: "Il y a 2 jours" }
  ];  // Fonction pour basculer le panneau de notifications
  const toggleNotificationPanel = () => {
    setShowNotificationPanel(!showNotificationPanel);
  };
  const router = useRouter();

  const notifications: Notification[] = Array.isArray(notificationsData) ? notificationsData : [];
  const unreadCount = notifications.filter((n: Notification) => !n.lue).length;
  const getIconForNotification = (notification: Notification) => {
    if (notification.titre.toLowerCase().includes('erreur')) return <AlertCircle className="text-red-500" />;
    if (notification.titre.toLowerCase().includes('succès')) return <CheckCircle className="text-green-500" />;
    return <InfoIcon className="text-blue-500" />;
  };
  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }
  // const handleNotificationClick = (notification: Notification) => {
  //   // Marquer la notification comme lue
  //   if (!notification.lue) {
  //     notification.lue = true;
  //     setNotifications(notifications.filter(n => n.id !== notification.id));
  //   }
  //   // Rediriger vers la page de détails de la notification
  //   router.push(`/notifications/${notification.id}`);
  // };
  return (
    <header className="fixed top-0 right-0 md:left-64 pl-15 md:pl-10 z-20 bg-white border-b h-20 flex items-center px-10">
      <div className="flex items-center justify-between w-full">
        <div className="w-full max-w-md">
          <Input placeholder="Rechercher..." />
        </div>
        <div className="flex items-center gap-4">
          {/* <Link href="/notifications">
            <Button variant="ghost" size="icon" className="hover:bg-gray-100 focus:ring-2 focus:ring-gray-300">
              <Bell className="h-12 w-12 text-gray-600 hover:text-gray-800" />
            </Button>
          </Link> */}

          {/* ==============================================notifications========================================= */}
          <div className="relative">
            <Button
              variant="outline"
              size="icon"
              className="relative p-2 bg-white rounded-full shadow-sm hover:shadow-md transition-all duration-300"
              onClick={toggleNotificationPanel}
            >
              <Bell size={20} className="text-gray-700" />

              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full animate-pulse">
                {unreadCount > 0 ? unreadCount : 0}
              </span>
            </Button>

            {/* Panneau de notifications */}
            {showNotificationPanel && (
              <div className="absolute top-12 right-0 w-80 sm:w-96 bg-white rounded-lg shadow-lg border border-gray-100 z-50 overflow-hidden">
                <div className="p-3 bg-primary/5 border-b border-gray-100 flex justify-between items-center">
                  <h3 className="font-semibold text-gray-800">Notifications</h3>
                  <Badge variant="secondary" className="font-normal">{unreadCount} nouvelles</Badge>
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {notifications?.map((notif, index) => (
                    <div
                      key={notif.id}
                      className="p-3 border-b border-gray-100 hover:bg-gray-50 transition-colors duration-150 cursor-pointer"
                    >
                      <div className="flex justify-between items-start">
                        <h4 className="font-medium text-sm text-gray-800">{notif.titre}</h4>
                        <span className="text-xs text-gray-500">{new Date(notif.date_envoi).toLocaleDateString('fr-FR', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}</span>
                      </div>
                      <p className="text-xs text-gray-600 mt-1">{notif.message}</p>
                    </div>
                  ))}
                </div>
                <div className="p-2 bg-primary/5 border-t border-gray-100 text-center">
                  <Button variant="link" onClick={() => { router.push("/notifications") }} className="text-xs text-primary w-full">Voir toutes les notifications</Button>
                </div>
              </div>
            )}
          </div>

          {/* ==============================================Profil========================================= */}
          <Link href="/profile">
            <Button variant="ghost" size="icon" className="hover:bg-gray-100 focus:ring-2 focus:ring-gray-300">
              <User className="h-20 w-20 text-gray-600 hover:text-gray-800" />
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}