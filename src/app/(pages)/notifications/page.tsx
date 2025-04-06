'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { ClientSidebar } from '@/components/client/sidebar';
import { Bell, BellRing, CheckCircle2, Clock, XCircle, ArrowRight } from 'lucide-react';
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

type Notification = {
    id: number;
    title: string;
    message: string;
    date: string;
    isRead: boolean;
    type: 'success' | 'warning' | 'error' | 'info';
};

const mockNotifications: Notification[] = [
    {
        id: 1,
        title: "Points crédités",
        message: "Vous avez reçu 150 points pour votre achat chez ElectroShop",
        date: '2023-06-15T14:30:00',
        isRead: false,
        type: 'success'
    },
    {
        id: 2,
        title: "Transaction en attente",
        message: "Votre achat de 65,30 € chez SuperMarket est en cours de validation",
        date: '2023-06-10T09:15:00',
        isRead: true,
        type: 'warning'
    },
    {
        id: 3,
        title: "Offre spéciale",
        message: "Profitez de -20% cette semaine chez nos partenaires",
        date: '2023-06-05T16:45:00',
        isRead: true,
        type: 'info'
    },
    {
        id: 4,
        title: "Transaction rejetée",
        message: "Votre achat de 120,00 € chez TechZone n'a pas pu être validé",
        date: '2023-05-28T11:20:00',
        isRead: false,
        type: 'error'
    },
];

const typeIcons = {
    success: <CheckCircle2 className="h-4 w-4" />,
    warning: <Clock className="h-4 w-4" />,
    error: <XCircle className="h-4 w-4" />,
    info: <Bell className="h-4 w-4" />
};

const typeColors = {
    success: 'bg-green-50 text-green-700',
    warning: 'bg-yellow-50 text-yellow-700',
    error: 'bg-red-50 text-red-700',
    info: 'bg-blue-50 text-blue-700'
};

export default function NotificationsPage() {
    const router = useRouter();
    const [notifications, setNotifications] = useState<Notification[]>(mockNotifications);
    const [filter, setFilter] = useState<'all' | 'unread'>('all');

    const filteredNotifications = notifications.filter(notif => {
        if (filter === 'unread') return !notif.isRead;
        return true;
    });

    const markAsRead = (id: number) => {
        setNotifications(notifications.map(notif => 
            notif.id === id ? { ...notif, isRead: true } : notif
        ));
    };

    const markAllAsRead = () => {
        setNotifications(notifications.map(notif => ({ ...notif, isRead: true })));
    };

    return (
        <div className="flex flex-col md:flex-row min-h-screen bg-gray-50/50">
            <ClientSidebar />
            
            <main className="flex-1 p-4 md:p-8 ml-0 md:ml-64">
                <div className="max-w-4xl mx-auto">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                        <div className="flex items-center gap-3">
                            <BellRing className="h-8 w-8 text-primary" />
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
                                <p className="text-gray-500 mt-1">
                                    {notifications.filter(n => !n.isRead).length} non lues
                                </p>
                            </div>
                        </div>
                        
                        <div className="flex flex-wrap gap-2">
                            <Button 
                                variant={filter === 'all' ? 'default' : 'outline'}
                                size="sm"
                                onClick={() => setFilter('all')}
                            >
                                Toutes
                            </Button>
                            <Button 
                                variant={filter === 'unread' ? 'default' : 'outline'}
                                size="sm"
                                onClick={() => setFilter('unread')}
                            >
                                Non lues
                            </Button>
                            <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={markAllAsRead}
                                disabled={notifications.every(n => n.isRead)}
                            >
                                Tout marquer comme lu
                            </Button>
                        </div>
                    </div>

                    <div className="space-y-3">
                        {filteredNotifications.length > 0 ? (
                            filteredNotifications.map((notif) => (
                                <Card 
                                    key={notif.id} 
                                    className={`p-4 hover:shadow-md transition-shadow cursor-pointer ${!notif.isRead ? 'border-l-4 border-primary' : ''}`}
                                    onClick={() => {
                                        markAsRead(notif.id);
                                        router.push(`/notifications/${notif.id}`);
                                    }}
                                >
                                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                                        <div className="flex gap-3">
                                            <div className={`p-2 rounded-full ${typeColors[notif.type]}`}>
                                                {typeIcons[notif.type]}
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <h3 className="font-medium">{notif.title}</h3>
                                                    {!notif.isRead && (
                                                        <Badge variant="default" className="h-5 px-1.5">
                                                            Nouveau
                                                        </Badge>
                                                    )}
                                                </div>
                                                <p className="text-sm text-gray-600 mt-1">{notif.message}</p>
                                                <p className="text-xs text-gray-400 mt-2">
                                                    {new Date(notif.date).toLocaleDateString('fr-FR', {
                                                        day: 'numeric',
                                                        month: 'long',
                                                        year: 'numeric',
                                                        hour: '2-digit',
                                                        minute: '2-digit'
                                                    })}
                                                </p>
                                            </div>
                                        </div>
                                        <Button 
                                            variant="ghost" 
                                            size="sm" 
                                            className="mt-1 sm:mt-0"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                router.push(`/notifications/${notif.id}`);
                                            }}
                                        >
                                            <ArrowRight className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </Card>
                            ))
                        ) : (
                            <Card className="p-8 text-center">
                                <Bell className="h-10 w-10 mx-auto text-gray-300 mb-4" />
                                <h3 className="text-lg font-medium text-gray-500">
                                    Aucune notification {filter === 'unread' ? 'non lue' : ''}
                                </h3>
                                {filter === 'unread' && (
                                    <Button 
                                        variant="ghost" 
                                        size="sm"
                                        className="mt-4"
                                        onClick={() => setFilter('all')}
                                    >
                                        Voir toutes les notifications
                                    </Button>
                                )}
                            </Card>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}