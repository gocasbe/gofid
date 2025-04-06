'use client';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { ClientSidebar } from '@/components/client/sidebar';
import { CheckCircle2, Clock, XCircle, ArrowLeft, CreditCard, ShoppingBag } from 'lucide-react';

type Transaction = {
  id: number;
  date: string;
  amount: number;
  points: number;
  status: 'validé' | 'en attente' | 'rejeté';
  description: string;
  paymentMethod: string;
  merchant: string;
  location?: string;
};

const mockTransactionDetails: Transaction = {
  id: 1,
  date: '2023-05-15',
  amount: 42.50,
  points: 42,
  status: 'validé',
  description: 'Achat de produits électroniques',
  paymentMethod: 'Carte bancaire •••• 4242',
  merchant: 'ElectroShop',
  location: 'Paris, France'
};

export default function TransactionDetailPage() {
  const router = useRouter();

  const getStatusIcon = () => {
    switch(mockTransactionDetails.status) {
      case 'validé':
        return <CheckCircle2 className="h-5 w-5 text-green-500" />;
      case 'en attente':
        return <Clock className="h-5 w-5 text-yellow-500" />;
      case 'rejeté':
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <ClientSidebar />
      
      <div className="ml-64 flex-1 p-8">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center gap-4 mb-6">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => router.back()}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Retour
            </Button>
            <h1 className="text-2xl font-bold text-gray-900">Détails de la transaction</h1>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  {getStatusIcon()}
                  <span className={`text-sm font-medium px-3 py-1 rounded-full ${
                    mockTransactionDetails.status === 'validé' ? 'bg-green-50 text-green-700' :
                    mockTransactionDetails.status === 'en attente' ? 'bg-yellow-50 text-yellow-700' :
                    'bg-red-50 text-red-700'
                  }`}>
                    {mockTransactionDetails.status}
                  </span>
                </div>
                <span className="text-sm text-gray-500">
                  {new Date(mockTransactionDetails.date).toLocaleDateString('fr-FR', { 
                    weekday: 'long', 
                    day: 'numeric', 
                    month: 'long', 
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </span>
              </div>
            </div>

            <div className="p-6 space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-bold">{mockTransactionDetails.merchant}</h2>
                  <p className="text-gray-500">{mockTransactionDetails.location}</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold">{mockTransactionDetails.amount.toFixed(2)} €</p>
                  <p className="text-primary font-medium">+{mockTransactionDetails.points} points</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-2">Description</h3>
                    <p className="text-gray-800">{mockTransactionDetails.description}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-2">Moyen de paiement</h3>
                    <div className="flex items-center gap-2">
                      <CreditCard className="h-5 w-5 text-gray-400" />
                      <span>{mockTransactionDetails.paymentMethod}</span>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-2">Catégorie</h3>
                    <div className="flex items-center gap-2">
                      <ShoppingBag className="h-5 w-5 text-gray-400" />
                      <span>Électronique</span>
                    </div>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-2">Référence</h3>
                    <p className="text-gray-800">TX-{mockTransactionDetails.id.toString().padStart(6, '0')}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 bg-gray-50 border-t border-gray-200 flex justify-end">
              <Button variant="outline" onClick={() => router.push('/support')}>
                Signaler un problème
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}