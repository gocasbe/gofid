"use client"

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Users as UsersIcon,
  Star as StarIcon,
  CreditCard as CreditCardIcon,
  Euro as CurrencyEuroIcon,
  TrendingUp,
  TrendingDown,
  Store as StoreIcon,
  Award,
  UserCheck,
  ShoppingBag
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';

// Fonction utilitaire pour formater les montants en euros
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR'
  }).format(amount);
};

// Composant pour afficher une carte de statistique
const StatCard = ({ title, value, trend, icon: Icon, description }: {
  title: string;
  value: string | number;
  trend: number;
  icon: React.ElementType;
  description?: string;
}) => {
  const isPositive = trend >= 0;
  const TrendIcon = isPositive ? TrendingUp : TrendingDown;

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold">{value}</p>
          </div>
          <div className={`p-3 rounded-full ${isPositive ? 'bg-green-100' : 'bg-red-100'}`}>
            <Icon className={`h-5 w-5 ${isPositive ? 'text-green-700' : 'text-red-700'}`} />
          </div>
        </div>
        <div className="mt-4 flex items-center gap-2">
          <TrendIcon
            className={`h-4 w-4 ${isPositive ? 'text-green-500' : 'text-red-500'}`}
          />
          <span className={`text-sm ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
            {Math.abs(trend)}%
          </span>
          <span className="text-sm text-muted-foreground">vs mois dernier</span>
        </div>
        {description && (
          <p className="mt-2 text-sm text-muted-foreground">{description}</p>
        )}
      </CardContent>
    </Card>
  );
};

// Composant pour afficher un tableau de transactions
const TransactionsTable = ({ transactions }: { transactions: any[] }) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Dernières Transactions</h2>
        <Button variant="outline" size="sm">
          Voir tout
        </Button>
      </div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Client</TableHead>
              <TableHead>Magasin</TableHead>
              <TableHead>Points</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Statut</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactions.map((transaction, index) => (
              <TableRow key={index}>
                <TableCell>{transaction.client}</TableCell>
                <TableCell>{transaction.magasin}</TableCell>
                <TableCell>{transaction.points}</TableCell>
                <TableCell>{transaction.type}</TableCell>
                <TableCell>{transaction.date}</TableCell>
                <TableCell>
                  <Badge
                    variant={transaction.statut === 'Complété' ? 'default' : 'secondary'}
                  >
                    {transaction.statut}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

// Composant pour afficher les meilleurs clients
const TopClientsTable = ({ clients }: { clients: any[] }) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Clients les Plus Actifs</h2>
        <Button variant="outline" size="sm">
          Voir tout
        </Button>
      </div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Client</TableHead>
              <TableHead>Niveau</TableHead>
              <TableHead>Points</TableHead>
              <TableHead>Transactions</TableHead>
              <TableHead>Dernière activité</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {clients.map((client, index) => (
              <TableRow key={index}>
                <TableCell className="font-medium">{client.nom}</TableCell>
                <TableCell>
                  <Badge variant="outline">{client.niveau}</Badge>
                </TableCell>
                <TableCell>{client.points}</TableCell>
                <TableCell>{client.transactions}</TableCell>
                <TableCell>{client.derniereActivite}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

// Composant pour afficher les performances des magasins
const StorePerformance = ({ stores }: { stores: any[] }) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Performance des Magasins</h2>
        <Button variant="outline" size="sm">
          Voir détails
        </Button>
      </div>
      <div className="grid gap-4">
        {stores.map((store, index) => (
          <Card key={index}>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-semibold">{store.nom}</h3>
                  <p className="text-sm text-muted-foreground">{store.adresse}</p>
                </div>
                <Badge variant={store.performance >= 75 ? "default" : "secondary"}>
                  {store.performance}% objectif
                </Badge>
              </div>
              <Progress value={store.performance} className="h-2" />
              <div className="grid grid-cols-3 gap-4 mt-4">
                <div>
                  <p className="text-sm font-medium">Clients</p>
                  <p className="text-2xl font-bold">{store.clients}</p>
                </div>
                <div>
                  <p className="text-sm font-medium">Points</p>
                  <p className="text-2xl font-bold">{store.points}</p>
                </div>
                <div>
                  <p className="text-sm font-medium">CA</p>
                  <p className="text-2xl font-bold">{formatCurrency(store.chiffreAffaires)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

// Page principale du dashboard administrateur
export default function AdminDashboard() {
  // Données mockées pour la démo
  const mockData = {
    stats: {
      totalClients: 1234,
      pointsDistribues: 45678,
      transactions: 890,
      chiffreAffaires: 123456,
    },
    transactions: [
      {
        client: "Jean Dupont",
        magasin: "Store Paris",
        points: 100,
        type: "Achat",
        date: "2024-03-20",
        statut: "Complété"
      },
      {
        client: "Marie Martin",
        magasin: "Store Lyon",
        points: 50,
        type: "Utilisation",
        date: "2024-03-19",
        statut: "En cours"
      },
      {
        client: "Pierre Durand",
        magasin: "Store Marseille",
        points: 75,
        type: "Achat",
        date: "2024-03-18",
        statut: "Complété"
      },
    ],
    clients: [
      {
        nom: "Jean Dupont",
        niveau: "GOLD",
        points: 1500,
        transactions: 25,
        derniereActivite: "2024-03-20"
      },
      {
        nom: "Marie Martin",
        niveau: "SILVER",
        points: 750,
        transactions: 15,
        derniereActivite: "2024-03-19"
      },
      {
        nom: "Pierre Durand",
        niveau: "BRONZE",
        points: 300,
        transactions: 8,
        derniereActivite: "2024-03-18"
      },
    ],
    stores: [
      {
        nom: "Store Paris",
        adresse: "123 Rue de Paris",
        performance: 85,
        clients: 500,
        points: 15000,
        chiffreAffaires: 50000
      },
      {
        nom: "Store Lyon",
        adresse: "456 Rue de Lyon",
        performance: 70,
        clients: 300,
        points: 9000,
        chiffreAffaires: 30000
      },
    ],
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* En-tête du dashboard */}
      <header className="bg-white shadow">
        <div className="px-4 py-6">
          <h1 className="text-3xl font-bold">Dashboard Administrateur</h1>
          <p className="text-muted-foreground mt-2">
            Vue d'ensemble des performances et statistiques
          </p>
        </div>
      </header>

      {/* Contenu principal */}
      <main className="flex-1 p-6 space-y-6">
        {/* Statistiques générales */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total Clients"
            value={mockData.stats.totalClients}
            trend={5}
            icon={UsersIcon}
            description="Nombre total de clients inscrits"
          />
          <StatCard
            title="Points Distribués"
            value={mockData.stats.pointsDistribues}
            trend={12}
            icon={StarIcon}
            description="Points de fidélité distribués"
          />
          <StatCard
            title="Transactions"
            value={mockData.stats.transactions}
            trend={-2}
            icon={CreditCardIcon}
            description="Nombre total de transactions"
          />
          <StatCard
            title="Chiffre d'Affaires"
            value={formatCurrency(mockData.stats.chiffreAffaires)}
            trend={8}
            icon={CurrencyEuroIcon}
            description="Chiffre d'affaires total"
          />
        </section>

        {/* Performances des magasins */}
        <section>
          <StorePerformance stores={mockData.stores} />
        </section>

        {/* Dernières transactions et clients actifs */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-white rounded-lg shadow">
            <CardHeader>
              <CardTitle>Activité Récente</CardTitle>
            </CardHeader>
            <CardContent>
              <TransactionsTable transactions={mockData.transactions} />
            </CardContent>
          </section>

          <section className="bg-white rounded-lg shadow">
            <CardHeader>
              <CardTitle>Clients Actifs</CardTitle>
            </CardHeader>
            <CardContent>
              <TopClientsTable clients={mockData.clients} />
            </CardContent>
          </section>
        </div>
      </main>
    </div>
  );
} 