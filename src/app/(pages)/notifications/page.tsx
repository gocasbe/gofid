// 'use client';

// import { useUserNotifications, useUpdateNotificationStatus, useDeleteNotification } from '@/services/alert.apis';
// import { Notification } from '@/types/types.interface';
// import { useEffect } from 'react';
// import { Trash2, Eye } from 'lucide-react';

// export default function NotificationsPage() {
//   const {
//     data: notificationsData,
//     isLoading,
//     isError,
//     refetch,
//   } = useUserNotifications();

//   const updateStatus = useUpdateNotificationStatus();
//   const deleteNotif = useDeleteNotification();

//   const handleMarkAsRead = (notification: Notification) => {
//     if (!notification.lue) {
//       updateStatus.mutate({ id: notification.id, lue: true });
//     }
//   };

//   const handleDelete = (id: number) => {
//     if (window.confirm('Confirmer la suppression de cette notification ?')) {
//       deleteNotif.mutate(id);
//     }
//   };

//   useEffect(() => {
//     refetch(); // Refresh notifications after mutation
//   }, [updateStatus.isSuccess, deleteNotif.isSuccess]);

//   if (isLoading) return <p className="p-4">Chargement des notifications...</p>;
//   if (isError) return <p className="p-4 text-red-500">Erreur lors du chargement des notifications.</p>;

//   const notifications = notificationsData?.notifications || [];

//   return (
//     <div className="p-4 max-w-3xl mx-auto">
//       <h1 className="text-2xl font-bold mb-4">Mes Notifications</h1>

//       {notifications.length === 0 ? (
//         <p>Aucune notification.</p>
//       ) : (
//         <ul className="space-y-4">
//           {notifications.map((notification) => (
//             <li
//               key={notification.id}
//               className={`p-4 rounded shadow-md border ${notification.lue ? 'bg-gray-100' : 'bg-white'}`}
//             >
//               <div className="flex justify-between items-start">
//                 <div>
//                   <h2 className="font-semibold">{notification.titre}</h2>
//                   <p className="text-sm text-gray-700">{notification.message}</p>
//                   <p className="text-xs text-gray-400 mt-1">
//                     {new Date(notification.date_envoi).toLocaleString()}
//                   </p>
//                 </div>
//                 <div className="flex gap-2 items-center">
//                   {!notification.lue && (
//                     <button
//                       onClick={() => handleMarkAsRead(notification)}
//                       className="text-blue-600 hover:text-blue-800"
//                       title="Marquer comme lue"
//                     >
//                       <Eye size={18} />
//                     </button>
//                   )}
//                   <button
//                     onClick={() => handleDelete(notification.id)}
//                     className="text-red-600 hover:text-red-800"
//                     title="Supprimer"
//                   >
//                     <Trash2 size={18} />
//                   </button>
//                 </div>
//               </div>
//             </li>
//           ))}
//         </ul>
//       )}
//     </div>
//   );
// }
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














// 'use client';
// import { useState } from 'react';
// import { useRouter } from 'next/navigation';
// import { Button } from "@/components/ui/button";
// import { Bell, BellRing, CheckCircle2, Clock, XCircle, ArrowRight, Trash2 } from 'lucide-react';
// import { Badge } from "@/components/ui/badge";
// import { Card } from "@/components/ui/card";
// import useAutoLogin from "@/hooks/usecheckLogin";
// import {
//     useUserNotifications,
//     useUpdateNotificationStatus,
//     useDeleteNotification,
//     useDeleteUserNotifications
// } from '@/services/alert.apis'; // adjust path as needed

// const typeIcons = {
//     success: <CheckCircle2 className="h-4 w-4" />,
//     warning: <Clock className="h-4 w-4" />,
//     error: <XCircle className="h-4 w-4" />,
//     info: <Bell className="h-4 w-4" />
// };

// const typeColors = {
//     success: 'bg-green-50 text-green-700',
//     warning: 'bg-yellow-50 text-yellow-700',
//     error: 'bg-red-50 text-red-700',
//     info: 'bg-blue-50 text-blue-700'
// };

// export default function NotificationsPage() {
//     useAutoLogin({ path: "/notifications" });
//     const router = useRouter();
//     const [filter, setFilter] = useState<'all' | 'unread'>('all');

//     // Fetch notifications
//     const { data: notifications = [], isLoading, isError } = useUserNotifications();

//     // Mutations
//     const updateStatus = useUpdateNotificationStatus();
//     const deleteNotification = useDeleteNotification();
//     const deleteAll = useDeleteUserNotifications();

//     // Filter notifications
//     const filteredNotifications = notifications.filter(notif => {
//         if (filter === 'unread') return !notif.statut ;
//         return true;
//     });

//     // Mark as read
//     const markAsRead = (id: string) => {
//         updateStatus.mutate({ id, lue });
//     };

//     // Mark all as read
//     const markAllAsRead = () => {
//         notifications
//             .filter(n => !n.isRead)
//             .forEach(n => updateStatus.mutate({ id: n.id, statut: 'read' }));
//     };

//     // Delete all notifications
//     const handleDeleteAll = () => {
//         deleteAll.mutate('me'); // or userId if needed
//     };

//     if (isLoading) return <div>Chargement...</div>;
//     if (isError) return <div>Erreur lors du chargement des notifications.</div>;

//     return (
//         <main className="flex-1 p-4 md:p-0 ml-0 ">
//             <div className="max-w-4xl mx-auto">
//                 <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
//                     <div className="flex items-center gap-3">
//                         <BellRing className="h-8 w-8 text-primary" />
//                         <div>
//                             <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
//                             <p className="text-gray-500 mt-1">
//                                 {notifications.filter(n => !n.isRead).length} non lues
//                             </p>
//                         </div>
//                     </div>
//                     <div className="flex flex-wrap gap-2">
//                         <Button 
//                             variant={filter === 'all' ? 'default' : 'outline'}
//                             size="sm"
//                             onClick={() => setFilter('all')}
//                         >
//                             Toutes
//                         </Button>
//                         <Button 
//                             variant={filter === 'unread' ? 'default' : 'outline'}
//                             size="sm"
//                             onClick={() => setFilter('unread')}
//                         >
//                             Non lues
//                         </Button>
//                         <Button 
//                             variant="ghost" 
//                             size="sm"
//                             onClick={markAllAsRead}
//                             disabled={notifications.every(n => n.isRead)}
//                         >
//                             Tout marquer comme lu
//                         </Button>
//                         <Button
//                             variant="destructive"
//                             size="sm"
//                             onClick={handleDeleteAll}
//                             disabled={notifications.length === 0}
//                         >
//                             <Trash2 className="h-4 w-4 mr-1" /> Tout supprimer
//                         </Button>
//                     </div>
//                 </div>

//                 <div className="space-y-3">
//                     {filteredNotifications.length > 0 ? (
//                         filteredNotifications.map((notif) => (
//                             <Card 
//                                 key={notif.id} 
//                                 className={`p-4 hover:shadow-md transition-shadow cursor-pointer ${!notif.isRead ? 'border-l-4 border-primary' : ''}`}
//                                 onClick={() => {
//                                     if (!notif.isRead) markAsRead(notif.id);
//                                     router.push(`/notifications/${notif.id}`);
//                                 }}
//                             >
//                                 <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
//                                     <div className="flex gap-3">
//                                         <div className={`p-2 rounded-full ${typeColors[notif.type]}`}>
//                                             {typeIcons[notif.type]}
//                                         </div>
//                                         <div>
//                                             <div className="flex items-center gap-2">
//                                                 <h3 className="font-medium">{notif.title}</h3>
//                                                 {!notif.isRead && (
//                                                     <Badge variant="default" className="h-5 px-1.5">
//                                                         Nouveau
//                                                     </Badge>
//                                                 )}
//                                             </div>
//                                             <p className="text-sm text-gray-600 mt-1">{notif.message}</p>
//                                             <p className="text-xs text-gray-400 mt-2">
//                                                 {new Date(notif.date).toLocaleDateString('fr-FR', {
//                                                     day: 'numeric',
//                                                     month: 'long',
//                                                     year: 'numeric',
//                                                     hour: '2-digit',
//                                                     minute: '2-digit'
//                                                 })}
//                                             </p>
//                                         </div>
//                                     </div>
//                                     <div className="flex gap-2">
//                                         <Button 
//                                             variant="ghost" 
//                                             size="sm" 
//                                             className="mt-1 sm:mt-0"
//                                             onClick={(e) => {
//                                                 e.stopPropagation();
//                                                 router.push(`/notifications/${notif.id}`);
//                                             }}
//                                         >
//                                             <ArrowRight className="h-4 w-4" />
//                                         </Button>
//                                         <Button
//                                             variant="ghost"
//                                             size="sm"
//                                             className="mt-1 sm:mt-0 text-red-500"
//                                             onClick={e => {
//                                                 e.stopPropagation();
//                                                 deleteNotification.mutate(notif.id);
//                                             }}
//                                         >
//                                             <Trash2 className="h-4 w-4" />
//                                         </Button>
//                                     </div>
//                                 </div>
//                             </Card>
//                         ))
//                     ) : (
//                         <Card className="p-8 text-center">
//                             <Bell className="h-10 w-10 mx-auto text-gray-300 mb-4" />
//                             <h3 className="text-lg font-medium text-gray-500">
//                                 Aucune notification {filter === 'unread' ? 'non lue' : ''}
//                             </h3>
//                             {filter === 'unread' && (
//                                 <Button 
//                                     variant="ghost" 
//                                     size="sm"
//                                     className="mt-4"
//                                     onClick={() => setFilter('all')}
//                                 >
//                                     Voir toutes les notifications
//                                 </Button>
//                             )}
//                         </Card>
//                     )}
//                 </div>
//             </div>
//         </main>
//     );
// }
