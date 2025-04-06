'use client';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { ClientSidebar } from '@/components/client/sidebar';
import { CheckCircle2, Clock, XCircle, Bell, ArrowLeft } from 'lucide-react';
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

type NotificationType = 'success' | 'warning' | 'error' | 'info';

const notificationDetails = {
  id: 1,
  title: "Points crédités",
  message: "Vous avez reçu 150 points pour votre achat chez ElectroShop",
  fullMessage: "Félicitations ! Votre achat du 15 juin 2023 chez ElectroShop d'un montant de 89,99 € vous a rapporté 150 points fidélité. Ces points ont été crédités sur votre compte et sont désormais disponibles pour être utilisés. Vous pouvez les échanger contre des récompenses dans la section 'Mes récompenses' de votre espace client.",
  date: '2023-06-15T14:30:00',
  isRead: false,
  type: 'success' as NotificationType,
  relatedTransaction: {
    id: 45678,
    amount: 89.99,
    merchant: 'ElectroShop',
    date: '2023-06-15T14:28:00'
  }
};

const typeDetails = {
  success: {
    icon: <CheckCircle2 className="h-6 w-6" />,
    color: 'bg-green-50 text-green-700',
    label: 'Succès'
  },
  warning: {
    icon: <Clock className="h-6 w-6" />,
    color: 'bg-yellow-50 text-yellow-700',
    label: 'Attention'
  },
  error: {
    icon: <XCircle className="h-6 w-6" />,
    color: 'bg-red-50 text-red-700',
    label: 'Erreur'
  },
  info: {
    icon: <Bell className="h-6 w-6" />,
    color: 'bg-blue-50 text-blue-700',
    label: 'Information'
  }
};

export default function NotificationDetailPage() {
  const router = useRouter();
  const { icon, color, label } = typeDetails[notificationDetails.type];

  return (
    <div className="flex min-h-screen bg-gray-50/50">
      <ClientSidebar />
      
      <main className="flex-1 p-4 md:p-8 ml-0 md:ml-64">
        <div className="max-w-4xl mx-auto">
          <Button 
            variant="ghost" 
            className="mb-6 -ml-2"
            onClick={() => router.back()}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour aux notifications
          </Button>

          <Card className="overflow-hidden">
            <div className={`p-4 ${color} flex items-center gap-3`}>
              <div className="p-2 bg-white rounded-full">
                {icon}
              </div>
              <div>
                <h2 className="text-xl font-bold">{notificationDetails.title}</h2>
                <p className="text-sm">{label}</p>
              </div>
            </div>

            <div className="p-6">
              <div className="mb-6">
                <p className="text-gray-700 whitespace-pre-line">
                  {notificationDetails.fullMessage}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="p-4">
                  <h3 className="font-medium mb-3">Détails</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Date :</span>
                      <span>
                        {new Date(notificationDetails.date).toLocaleDateString('fr-FR', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Statut :</span>
                      <Badge className={color}>
                        {label}
                      </Badge>
                    </div>
                  </div>
                </Card>

                {notificationDetails.relatedTransaction && (
                  <Card className="p-4">
                    <h3 className="font-medium mb-3">Transaction associée</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-500">Commerçant :</span>
                        <span>{notificationDetails.relatedTransaction.merchant}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Montant :</span>
                        <span>
                          {notificationDetails.relatedTransaction.amount.toLocaleString('fr-FR', {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2
                          })} €
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Date :</span>
                        <span>
                          {new Date(notificationDetails.relatedTransaction.date).toLocaleDateString('fr-FR', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric'
                          })}
                        </span>
                      </div>
                    </div>
                  </Card>
                )}
              </div>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}