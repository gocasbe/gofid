'use client';

import { useUserNotifications, useUpdateNotificationStatus, useDeleteNotification } from '@/services/alert.apis';
import { Notification } from '@/types/types.interface';
import { useEffect, useState } from 'react';
import { Trash2, Eye, Bell, InfoIcon, AlertCircle, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import  Loader  from '@/components/loader/loader';
import { colors } from '@/utils/colors';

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

  
// Mark all notifications as read when entering the page
  useEffect(() => {
    if (notifications.length > 0) {
      notifications.forEach(notification => {
        if (!notification.lue) {
          updateStatus.mutate({ id: notification.id, lue: true });
        }
      });
    }
  }, [notifications]);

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
      <div className="min-h-screen bg-gradient-to-b from-[#F25828]/5 via-white to-white">
        <div className="container mx-auto p-4 sm:p-6 space-y-6">
          {/* En-tête avec animation */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-xl shadow-sm border border-gray-100"
          >
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-[#2093d1] to-[#F25828] bg-clip-text text-transparent">
                Notifications
              </h1>
              <p className="text-sm mt-1" style={{ color: colors.darkGray }}>
                {unreadCount} notification{unreadCount !== 1 ? 's' : ''} non lue{unreadCount !== 1 ? 's' : ''}
              </p>
            </div>
          </motion.div>

          {isLoading ? (
            <div className="flex justify-center p-8">
              <Loader size="sm" message="Chargement des notifications..." />
            </div>
          ) : notifications.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="flex flex-col items-center justify-center bg-white rounded-xl p-12 border border-gray-100"
            >
              <div className="w-16 h-16 rounded-full bg-[#F25828]/10 flex items-center justify-center mb-4">
                <Bell className="h-8 w-8 text-[#F25828]" />
              </div>
              <h2 className="text-xl font-medium mb-2" style={{ color: colors.darkGray }}>Aucune notification</h2>
              <p style={{ color: colors.gray }}>Vous n'avez pas encore reçu de notifications</p>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="space-y-4"
            >
              {notifications.map((notification) => (
                <motion.div
                  key={notification.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, height: 0, marginTop: 0 }}
                  transition={{ duration: 0.3 }}
                  className={`bg-white rounded-xl border shadow-sm overflow-hidden ${
                    notification.lue ? 'border-gray-100' : 'border-[#F25828]/20'
                  }`}
                >
                  <div className="p-4 sm:p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4">
                        <div className={`p-2 rounded-lg ${
                          notification.titre.toLowerCase().includes('erreur') ? 'bg-red-100' :
                          notification.titre.toLowerCase().includes('succès') ? 'bg-green-100' :
                          'bg-[#F25828]/10'
                        }`}>
                          {getIconForNotification(notification)}
                        </div>
                        <div>
                          <h3 className="font-medium mb-1" style={{ color: colors.darkGray }}>
                            {notification.titre}
                          </h3>
                          <p className="text-sm" style={{ color: colors.gray }}>
                            {notification.message}
                          </p>
                          <p className="text-xs mt-2" style={{ color: colors.gray }}>
                            {new Date(notification.createdAt).toLocaleDateString('fr-FR', {
                              day: 'numeric',
                              month: 'long',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                      </div>

                      <div className="flex gap-2 ml-4">
                        {!notification.lue && (
                          <button
                            onClick={() => handleMarkAsRead(notification)}
                            className="p-2 text-[#F25828] hover:bg-[#F25828]/10 rounded-full transition-colors"
                            title="Marquer comme lue"
                          >
                            <Eye size={18} />
                          </button>
                        )}
                        
                        {deleteConfirmId === notification.id ? (
                          <div className="flex items-center bg-red-50 rounded-lg px-2">
                            <button
                              onClick={() => handleDelete(notification.id)}
                              className="text-red-600 hover:text-red-800 px-2 py-1 text-sm"
                            >
                              Confirmer
                            </button>
                            <button
                              onClick={() => setDeleteConfirmId(null)}
                              className="text-gray-600 hover:text-gray-800 px-2 py-1 text-sm"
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
            </motion.div>
          )}
        </div>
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
    <div className="min-h-screen bg-gradient-to-b from-[#F25828]/5 via-white to-white">
      <div className="container mx-auto p-4 sm:p-6 space-y-6">
        {/* En-tête avec animation */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-xl shadow-sm border border-gray-100"
        >
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-[#2093d1] to-[#F25828] bg-clip-text text-transparent">
              Notifications
            </h1>
            <p className="text-sm mt-1" style={{ color: colors.darkGray }}>
              {unreadCount} notification{unreadCount !== 1 ? 's' : ''} non lue{unreadCount !== 1 ? 's' : ''}
            </p>
          </div>
        </motion.div>

        {isLoading ? (
          <div className="flex justify-center p-8">
            <Loader size="sm" message="Chargement des notifications..." />
          </div>
        ) : notifications.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="flex flex-col items-center justify-center bg-white rounded-xl p-12 border border-gray-100"
          >
            <div className="w-16 h-16 rounded-full bg-[#F25828]/10 flex items-center justify-center mb-4">
              <Bell className="h-8 w-8 text-[#F25828]" />
            </div>
            <h2 className="text-xl font-medium mb-2" style={{ color: colors.darkGray }}>Aucune notification</h2>
            <p style={{ color: colors.gray }}>Vous n'avez pas encore reçu de notifications</p>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="space-y-4"
          >
            {[...notifications]
              .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
              .map((notification) => (
              <motion.div
                key={notification.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, height: 0, marginTop: 0 }}
                transition={{ duration: 0.3 }}
                className={`bg-white rounded-xl border shadow-sm overflow-hidden ${
                  notification.lue ? 'border-gray-100' : 'border-[#F25828]/20'
                }`}
              >
                <div className="p-4 sm:p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className={`p-2 rounded-lg ${
                        notification.titre.toLowerCase().includes('erreur') ? 'bg-red-100' :
                        notification.titre.toLowerCase().includes('succès') ? 'bg-green-100' :
                        'bg-[#F25828]/10'
                      }`}>
                        {getIconForNotification(notification)}
                      </div>
                      <div>
                        <h3 className="font-medium mb-1" style={{ color: colors.darkGray }}>
                          {notification.titre}
                        </h3>
                        <p className="text-sm" style={{ color: colors.gray }}>
                          {notification.message}
                        </p>
                        <p className="text-xs mt-2" style={{ color: colors.gray }}>
                          {new Date(notification.createdAt).toLocaleDateString('fr-FR', {
                            day: 'numeric',
                            month: 'long',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-2 ml-4">
                      {!notification.lue && (
                        <button
                          onClick={() => handleMarkAsRead(notification)}
                          className="p-2 text-[#F25828] hover:bg-[#F25828]/10 rounded-full transition-colors"
                          title="Marquer comme lue"
                        >
                          <Eye size={18} />
                        </button>
                      )}
                      
                      {deleteConfirmId === notification.id ? (
                        <div className="flex items-center bg-red-50 rounded-lg px-2">
                          <button
                            onClick={() => handleDelete(notification.id)}
                            className="text-red-600 hover:text-red-800 px-2 py-1 text-sm"
                          >
                            Confirmer
                          </button>
                          <button
                            onClick={() => setDeleteConfirmId(null)}
                            className="text-gray-600 hover:text-gray-800 px-2 py-1 text-sm"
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
          </motion.div>
        )}
      </div>
    </div>
  );
}





