
'use client';

import { useUserNotifications, useUpdateNotificationStatus, useDeleteNotification } from '@/services/alert.apis';
import { Notification } from '@/types/types.interface';
import { useEffect, useState } from 'react';
import { Trash2, Eye, Bell, InfoIcon, AlertCircle, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';



export default function NotificationsPage() {
  const {
    data: notificationsData,
    isLoading,
    isError,
    refetch,
  } = useUserNotifications();

const notifications: Notification[] = Array.isArray(notificationsData) ? notificationsData : [];

  const updateStatus = useUpdateNotificationStatus();
  
  const deleteNotif = useDeleteNotification();
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  const handleMarkAsRead = (notification: Notification) => {
    if (!notification.lue) {
      updateStatus.mutate({ id: notification.id, lue: true });
    }
  };

  const handleDelete = (id: number) => {
    deleteNotif.mutate(id);
    setDeleteConfirmId(null);
  };

  useEffect(() => {
    refetch();
  }, [updateStatus.isSuccess, deleteNotif.isSuccess]);

  // const notifications = notificationsData?.notifications || [];
  const unreadCount = notifications.filter(n => !n.lue).length;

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

  if (isError) {
    return (
      <div className="p-4 mx-auto max-w-3xl mt-8">
        <div className="bg-red-50 p-6 rounded-lg shadow border border-red-200">
          <div className="flex items-center mb-3">
            <AlertCircle className="text-red-500 mr-2" />
            <h2 className="text-red-700 font-medium">Erreur de chargement</h2>
          </div>
          <p className="text-red-600">Impossible de charger vos notifications. Veuillez réessayer ultérieurement.</p>
          <button 
            onClick={() => refetch()}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <div className="mb-8">
        <div className="flex justify-between items-center">
          <div className="flex items-center mb-6">
            <Bell className="text-blue-600 mr-3" size={28} />
            <h1 className="text-3xl font-bold text-gray-800">Mes Notifications</h1>
          </div>
          {unreadCount > 0 && (
            <span className="bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-medium">
              {unreadCount} non lue{unreadCount > 1 ? 's' : ''}
            </span>
          )}
        </div>
        
        {notifications.length > 0 && (
          <div className="flex justify-end mb-4">
            <button 
              onClick={() => {
                notifications.forEach(n => {
                  if (!n.lue) handleMarkAsRead(n);
                });
              }}
              className="text-sm text-blue-600 hover:text-blue-800 flex items-center transition-colors"
            >
              <CheckCircle size={16} className="mr-1" /> Tout marquer comme lu
            </button>
          </div>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="flex flex-col items-center justify-center bg-gray-50 rounded-lg p-12 border border-gray-200">
          <Bell size={48} className="text-gray-300 mb-4" />
          <h2 className="text-xl font-medium text-gray-500">Aucune notification</h2>
          <p className="text-gray-400 mt-2">Vous n'avez pas encore reçu de notifications</p>
        </div>
      ) : (
        <AnimatePresence>
          <div className="space-y-4">
            {notifications.map((notification) => (
              <motion.div
                key={notification.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, height: 0, marginTop: 0 }}
                transition={{ duration: 0.3 }}
                className={`rounded-lg border shadow-sm overflow-hidden ${
                  notification.lue ? 'bg-gray-50 border-gray-200' : 'bg-white border-blue-200 shadow-blue-100'
                }`}
              >
                <div className="p-5">
                  <div className="flex justify-between items-start">
                    <div className="flex items-start">
                      <div className="mr-3 mt-1">
                        {getIconForNotification(notification)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center">
                          <h2 className="font-semibold text-gray-800">
                            {notification.titre}
                          </h2>
                          {!notification.lue && (
                            <span className="ml-2 inline-block w-2 h-2 bg-blue-600 rounded-full"></span>
                          )}
                        </div>
                        <p className="text-gray-600 mt-1">{notification.message}</p>
                        <p className="text-xs text-gray-400 mt-2">
                          {/* {new Date(notification.date_envoi).toLocaleString()} */}
                           {new Date(notification.date_envoi).toLocaleDateString('fr-FR', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
})}

                        </p>
                      </div>
                    </div>
                    
                    <div className="flex gap-2 ml-4">
                      {!notification.lue && (
                        <button
                          onClick={() => handleMarkAsRead(notification)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
                          title="Marquer comme lue"
                        >
                          <Eye size={18} />
                        </button>
                      )}
                      
                      {deleteConfirmId === notification.id ? (
                        <div className="flex items-center bg-red-50 rounded-lg px-2">
                          <button
                            onClick={() => handleDelete(notification.id)}
                            className="text-red-600 hover:text-red-800 px-2 py-1"
                          >
                            Confirmer
                          </button>
                          <button
                            onClick={() => setDeleteConfirmId(null)}
                            className="text-gray-600 hover:text-gray-800 px-2 py-1"
                          >
                            Annuler
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setDeleteConfirmId(notification.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-full transition-colors"
                          title="Supprimer"
                        >
                          <Trash2 size={18} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </AnimatePresence>
      )}
    </div>
  );
}





