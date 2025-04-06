'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ClientSidebar } from '@/components/client/sidebar';
import { CheckCircle2, Clock, Filter, ArrowRight } from 'lucide-react';

type Transaction = {
  id: number;
  date: string;
  amount: number;
  points: number;
  status: 'validé' | 'en attente' | 'rejeté';
  merchant?: string;
};

const mockTransactions: Transaction[] = [
  { id: 1, date: '2023-05-15', amount: 42.50, points: 42, status: 'validé', merchant: 'ElectroShop' },
  { id: 2, date: '2023-05-10', amount: 18.90, points: 18, status: 'validé', merchant: 'Bistro Café' },
  { id: 3, date: '2023-05-05', amount: 65.30, points: 65, status: 'en attente', merchant: 'SuperMarket' },
  { id: 4, date: '2023-04-28', amount: 120.00, points: 120, status: 'rejeté', merchant: 'TechZone' },
];

export default function TransactionsPage() {
  const router = useRouter();
  const [filter, setFilter] = useState<'all' | 'validated' | 'pending' | 'rejected'>('all');

  const filteredTransactions = mockTransactions.filter(tx => {
    if (filter === 'validated') return tx.status === 'validé';
    if (filter === 'pending') return tx.status === 'en attente';
    if (filter === 'rejected') return tx.status === 'rejeté';
    return true;
  });

  const getStatusBadge = (status: Transaction['status']) => {
    const baseClasses = 'px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1';
    
    switch(status) {
      case 'validé':
        return <span className={`${baseClasses} bg-green-50 text-green-700`}><CheckCircle2 className="h-3 w-3" /> Validé</span>;
      case 'en attente':
        return <span className={`${baseClasses} bg-yellow-50 text-yellow-700`}><Clock className="h-3 w-3" /> En attente</span>;
      case 'rejeté':
        return <span className={`${baseClasses} bg-red-50 text-red-700`}>Rejeté</span>;
      default:
        return <span className={`${baseClasses} bg-gray-100`}>{status}</span>;
    }
  };

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-gray-50">
      <ClientSidebar />
      
      <div className="md:ml-64 flex-1 p-4 md:p-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center md:items-start mb-8 gap-4">
            <div className='text-center md:text-left'>
              <h1 className="text-xl md:text-2xl font-bold text-gray-900">Historique des transactions</h1>
              <p className="text-sm md:text-base text-gray-500">Vos achats et points accumulés</p>
            </div>
            
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 text-sm text-gray-500">
                <Filter className="h-4 w-4" />
                <span>Filtrer :</span>
              </div>
              <div className="flex flex-wrap space-x-2">
                <Button 
                  variant={filter === 'all' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilter('all')}
                >
                  Toutes
                </Button>
                <Button 
                  variant={filter === 'validated' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilter('validated')}
                >
                  Validées
                </Button>
                <Button 
                  variant={filter === 'pending' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilter('pending')}
                >
                  En attente
                </Button>
                <Button 
                  variant={filter === 'rejected' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilter('rejected')}
                >
                  Rejetées
                </Button>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-gray-50">
                  <TableRow>
                    <TableHead className="w-[120px]">Date</TableHead>
                    <TableHead>Commerçant</TableHead>
                    <TableHead className="text-right">Montant</TableHead>
                    <TableHead className="text-right">Points</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTransactions.map((tx) => (
                    <TableRow key={tx.id} className="hover:bg-gray-50">
                      <TableCell className="font-medium">{new Date(tx.date).toLocaleDateString('fr-FR')}</TableCell>
                      <TableCell>{tx.merchant || 'N/A'}</TableCell>
                      <TableCell className="text-right">{tx.amount.toFixed(2)} €</TableCell>
                      <TableCell className="text-right text-primary font-medium">+{tx.points}</TableCell>
                      <TableCell>{getStatusBadge(tx.status)}</TableCell>
                      <TableCell>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => router.push(`/transactions/${tx.id}`)}
                        >
                          <ArrowRight className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {filteredTransactions.length === 0 && (
              <div className="p-8 text-center text-gray-500">
                Aucune transaction trouvée pour ce filtre
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}