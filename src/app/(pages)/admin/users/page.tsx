/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
"use client"

import { useEffect, useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import dynamic from 'next/dynamic'
import { 
  Search, Edit, Trash2, ToggleLeft, ToggleRight, User as IconUser, QrCode, Plus, 
  ArrowUpRight, History, BarChart2, Download, ChevronDown, Filter, 
  User, ArrowLeft
} from 'lucide-react'
import { 
  useAllUsers, useUserById, useUpdateUserInfo, useUserPoints,
  useTransactionHistory, useUserTransactionCount 
} from '@/services/user.api';
import { User as UserType } from '@/types/types.interface';
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogAction, AlertDialogCancel } from '@/components/ui/alert-dialog'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
import { toast } from 'sonner'
import axios from 'axios'
import { API_URL, axiosConfig } from '@/lib/axios-config'
import { colors } from '@/utils/colors'
import { motion } from 'framer-motion'

// Dynamically import QRCode with no SSR
const QRCodeComponent = dynamic(() => import('react-qr-code'), {
  ssr: false,
})

// Définir l'interface pour la map des points
interface PointsMap {
  [key: number]: number;
}

// Helper function to safely get auth token
const getAuthToken = () => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem("authToken")
  }
  return null
}

// Helper function to safely check if we're on client side
const isClient = typeof window !== 'undefined'

export default function ClientManagementPage() {
  const router = useRouter()

  const queryClient = useQueryClient()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState('all')
  const [isAddPointsOpen, setIsAddPointsOpen] = useState(false)
  const [pointsToAdd, setPointsToAdd] = useState(0)
  const [qrCodeValue, setQrCodeValue] = useState('')
  const [nbreTrans, setNbreTrans] = useState<number | null>(null);
  const [points, setPoints] = useState<number | null>(null);
  const [pointsMap, setPointsMap] = useState<Record<number, number>>({});
  const updateUserMutation = useUpdateUserInfo();

  const { data: usersResponse, isLoading } = useAllUsers()
  const users = (usersResponse || []) as UserType[]

  const { data: selectedUser } = useUserById(selectedUserId ?? undefined) as { data: UserType | null }
  const { data: userPoints } = useUserPoints(selectedUserId ?? undefined)
  const { data: transactionCount } = useUserTransactionCount(selectedUserId ?? undefined)
  const { data: transactionHistory } = useTransactionHistory(selectedUserId ?? null)

  // Mutations
  const filteredUsers = (Array.isArray(users) ? users : []).filter((user: any) => {
    if (!user || user.type_utilisateur !== "CLIENT") return false;
    if (statusFilter === 'active' && !user.actif) return false;
    if (statusFilter === 'inactive' && user.actif) return false;
    return `${user.prenom} ${user.nom}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.telephone?.toLowerCase().includes(searchTerm.toLowerCase());
  });

  // Modify the loadPoints function
  const loadPoints = async (userIds: number[]) => {
    if (!isClient) return

    const newPointsMap: Record<number, number> = {}
    setPointsMap(newPointsMap)
  }

  useEffect(() => {
    if (!isClient || !filteredUsers.length) return
    
    const userIds = filteredUsers.map((user: { id: number }) => user.id)
    loadPoints(userIds)
  }, []) // Add filteredUsers as dependency

  // Handle status toggle
  const toggleUserStatus = (userId: number) => {
    const user = users.find(u => u.id === userId)
    if (!user) return

    updateUserMutation.mutate({
      id: userId,
      userData: { actif: !user.actif }
    }, {
      onSuccess: () => {
        toast.success("Statut mis à jour avec succès!", {
          description: "Le statut de l'utilisateur a été modifié.",
          duration: 3000,
          position: "top-right",
          icon: "✅",
          style: { backgroundColor: "green", color: "white" },
        });
        queryClient.invalidateQueries({ queryKey: ["users"] });
      },
      onError: (error: any) => {
        console.error("Erreur lors de la mise à jour du statut :", error);
        toast.error("Erreur de mise à jour!", {
          description: error.response?.data?.message || "Une erreur interne est survenue.",
          duration: 3000,
          position: "top-right",
          icon: "❌",
          style: { backgroundColor: "red", color: "white" },
        });
      }
    });
  }

  // Handle QR code generation
  const generateUserQR = (userId: number) => {
    setSelectedUserId(userId.toString());
    setQrCodeValue(`user:${userId}`);
    setIsAddPointsOpen(true);
  }

  // Handle points addition
  const handleAddPoints = () => {
    try {
      // Ici vous implémenteriez l'API pour ajouter des points
      toast.success("Points ajoutés avec succès!", {
        description: `${pointsToAdd} points ont été ajoutés à l'utilisateur.`,
        duration: 3000,
        position: "top-right",
        icon: "✅",
        style: { backgroundColor: "green", color: "white" },
      });
      setIsAddPointsOpen(false);
      setPointsToAdd(0);
    } catch (error: any) {
      console.error("Erreur lors de l'ajout des points :", error);
      toast.error("Erreur d'ajout de points!", {
        description: error.response?.data?.message || "Une erreur interne est survenue.",
        duration: 3000,
        position: "top-right",
        icon: "❌",
        style: { backgroundColor: "red", color: "white" },
      });
    }
  }

  // Modify fetchNumberTransactions function
  const fetchNumberTransactions = async (selectedUserId: any) => {
    try {
      const response = await axios.get(
        `${API_URL}/api/users/${selectedUserId}/number_transactions`,
        {
          headers: {
            Authorization: `Bearer ${getAuthToken()}`,
          },
        }
      );
      console.log("Nombre de transactions :", response.data.transactionCount);
      return response.data.transactionCount;
    } catch (error) {
      console.error(
        "Erreur lors de la récupération du nombre de transactions:",
        error
      );
    }
  };

  // Modify fetchPoints function
  const fetchPoints = async (selectedUserId: any) => {
    try {
      const response = await axios.get(
        `${API_URL}/api/users/${selectedUserId}/points`, axiosConfig()
      );
      console.log("Points récupérés :", response.data.totalPoints);
      return response.data.totalPoints;
    } catch (error) {
      console.error("Erreur lors de la récupération des points:", error);
    }
  };
  const stableFilteredUsers = useMemo(() => filteredUsers, [filteredUsers]);

const { data: usersWithPoints } = useQuery({
  queryKey: ['usersPoints', stableFilteredUsers.map(user => user.id)],
  queryFn: async () => {
    if (!stableFilteredUsers || stableFilteredUsers.length === 0) return [];

    const usersWithTheirPoints = await Promise.all(
      stableFilteredUsers.map(async (user) => {
        const points = await fetchPoints(user.id);
        const transactionCount = await fetchNumberTransactions(user.id);
        return { ...user, points, transactionCount };
      })
    );
    return usersWithTheirPoints;
  },
  enabled: !!stableFilteredUsers?.length,
  staleTime: 30000,
  gcTime: 300000,
  refetchOnWindowFocus: false,
  refetchOnMount: false,
  refetchInterval: false,
  placeholderData: (previousData) => previousData
});

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F25828]/5 via-white to-white">
      <div className="container mx-auto p-4 sm:p-6 space-y-6">
        {/* En-tête */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-xl shadow-sm border border-gray-100"
        >
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              onClick={() => window.history.back()}
              className="p-2 hover:bg-gray-100 rounded-full"
            >
              <ArrowLeft className="h-5 w-5" style={{ color: colors.darkGray }} />
            </Button>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold" style={{ color: colors.darkGray }}>
                Gestion des Clients
              </h1>
              <p className="text-sm mt-1" style={{ color: colors.gray }}>
                Gérez les clients et leurs points de fidélité
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              className="flex items-center gap-2"
              style={{ borderColor: colors.orange, color: colors.orange }}
            >
              <Download className="h-4 w-4" />
              Exporter
            </Button>
          </div>
        </motion.div>

        {/* Barre de recherche et filtres */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="flex flex-col sm:flex-row gap-4 bg-white p-4 rounded-xl shadow-sm border border-gray-100"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4" style={{ color: colors.gray }} />
            <Input
              placeholder="Rechercher un client..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value)}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="Filtrer par statut" />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value="all">Tous les clients</SelectItem>
                <SelectItem value="active">Clients actifs</SelectItem>
                <SelectItem value="inactive">Clients inactifs</SelectItem>
              </SelectContent>
            
            </Select>
          </motion.div>

	        {/* Liste des clients */}
        <div className="space-y-3 md:hidden">
          {(usersWithPoints || []).map((user: any) => (
            <Card key={user.id} className="border-gray-100 shadow-sm">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={user.photo_profil || ''} />
                      <AvatarFallback style={{ backgroundColor: `${colors.orange}20`, color: colors.orange }}>
                        {user.prenom?.[0]}{user.nom?.[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="truncate font-medium text-gray-800">{user.prenom} {user.nom}</p>
                      <p className="truncate text-sm text-gray-500">{user.email}</p>
                      <p className="text-sm text-gray-500">{user.telephone || '-'}</p>
                    </div>
                  </div>
                  <Badge
                    variant={user.actif ? "default" : "secondary"}
                    style={{
                      backgroundColor: user.actif ? `${colors.orange}20` : 'rgb(243 244 246)',
                      color: user.actif ? colors.orange : colors.gray
                    }}
                  >
                    {user.actif ? "Actif" : "Inactif"}
                  </Badge>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-md bg-gray-50 p-3">
                    <p className="text-gray-500">Points</p>
                    <p className="font-semibold text-orange-500">{user.points || 0}</p>
                  </div>
                  <div className="rounded-md bg-gray-50 p-3">
                    <p className="text-gray-500">Transactions</p>
                    <p className="font-semibold text-gray-800">{user.transactionCount || 0}</p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  className="mt-4 w-full"
                  onClick={() => toggleUserStatus(user.id)}
                >
                  {user.actif ? "Désactiver" : "Activer"}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.5, delay: 0.2 }}
  className="hidden md:block bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto max-w-full"
>
  <div className="min-w-[700px] w-full">
    <Table className="w-full">
      <TableHeader>
        <TableRow className="bg-gray-50">
          <TableHead className="text-gray-700 whitespace-nowrap">Client</TableHead>
          <TableHead className="text-gray-700 whitespace-nowrap">Contact</TableHead>
          <TableHead className="text-gray-700 whitespace-nowrap">Points</TableHead>
          <TableHead className="text-gray-700 whitespace-nowrap">Transactions</TableHead>
          <TableHead className="text-gray-700 whitespace-nowrap">Statut</TableHead>
          <TableHead className="text-gray-700 whitespace-nowrap">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {usersWithPoints?.map((user: any) => (
          <TableRow key={user.id} className="hover:bg-gray-50">
            <TableCell>
              <div className="flex items-center gap-3">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={user.photo_profil || ''} />
                  <AvatarFallback style={{ backgroundColor: `${colors.orange}20`, color: colors.orange }}>
                    {user.prenom?.[0]}{user.nom?.[0]}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <div className="font-medium text-gray-800">
                    {user.prenom} {user.nom}
                  </div>
                  <div className="text-sm text-gray-500">
                    Client depuis {new Date(user.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </div>
            </TableCell>
            <TableCell>
              <div className="space-y-1">
                <div className="text-sm text-gray-500">{user.email}</div>
                <div className="text-sm text-gray-500">{user.telephone || '-'}</div>
              </div>
            </TableCell>
            <TableCell>
              <div className="flex items-center gap-1">
                <span className="font-semibold text-orange-500">{user.points || 0}</span>
                <span className="text-sm text-gray-500">points</span>
              </div>
            </TableCell>
            <TableCell>
              <div className="text-sm text-gray-500">
                {user.transactionCount || 0} transactions
              </div>
            </TableCell>
            <TableCell>
              <Badge
                variant={user.actif ? "default" : "secondary"}
                style={{
                  backgroundColor: user.actif ? `${colors.orange}20` : 'rgb(243 244 246)',
                  color: user.actif ? colors.orange : colors.gray
                }}
              >
                {user.actif ? "Actif" : "Inactif"}
              </Badge>
            </TableCell>
            <TableCell>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  className="hover:bg-gray-100"
                  onClick={() => toggleUserStatus(user.id)}
                >
                  {user.actif ? (
                    <ToggleRight className="h-4 w-4 text-orange-500" />
                  ) : (
                    <ToggleLeft className="h-4 w-4 text-gray-400" />
                  )}
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </div>
</motion.div>


        {/* <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden"
        >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead style={{ color: colors.darkGray }}>Client</TableHead>
                <TableHead style={{ color: colors.darkGray }}>Contact</TableHead>
                <TableHead style={{ color: colors.darkGray }}>Points</TableHead>
                <TableHead style={{ color: colors.darkGray }}>Transactions</TableHead>
                <TableHead style={{ color: colors.darkGray }}>Statut</TableHead>
                <TableHead style={{ color: colors.darkGray }}>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {usersWithPoints?.map((user: any) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={user.photo_profil || ''} />
                        <AvatarFallback style={{ backgroundColor: `${colors.orange}20`, color: colors.orange }}>
                          {user.prenom?.[0]}{user.nom?.[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium" style={{ color: colors.darkGray }}>
                          {user.prenom} {user.nom}
                        </div>
                        <div className="text-sm" style={{ color: colors.gray }}>
                          Client depuis {new Date(user.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="text-sm" style={{ color: colors.gray }}>{user.email}</div>
                      <div className="text-sm" style={{ color: colors.gray }}>{user.telephone || '-'}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span className="font-medium" style={{ color: colors.orange }}>{user.points || 0}</span>
                      <span className="text-sm" style={{ color: colors.gray }}>points</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm" style={{ color: colors.gray }}>
                      {user.transactionCount || 0} transactions
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge 
                      variant={user.actif ? "default" : "secondary"}
                      style={{ 
                        backgroundColor: user.actif ? `${colors.orange}20` : 'rgb(243 244 246)',
                        color: user.actif ? colors.orange : colors.gray
                      }}
                    >
                      {user.actif ? "Actif" : "Inactif"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {/* <Button 
                        variant="ghost" 
                        size="icon"
                        className="hover:bg-gray-100"
                        onClick={() => generateUserQR(user.id)}
                      >
                        <QrCode className="h-4 w-4" style={{ color: colors.orange }} />
                      </Button> */}
                      {/* <Button 
                        variant="ghost" 
                        size="icon"
                        className="hover:bg-gray-100"
                        onClick={() => router.push(`/admin/users/${user.id}`)}
                      >
                        <Edit className="h-4 w-4" style={{ color: colors.orange }} />
                      </Button> *
                      <Button 
                        variant="ghost" 
                        size="icon"
                        className="hover:bg-gray-100"
                        onClick={() => toggleUserStatus(user.id)}
                      >
                        {user.actif ? (
                          <ToggleRight className="h-4 w-4" style={{ color: colors.orange }} />
                        ) : (
                          <ToggleLeft className="h-4 w-4" style={{ color: colors.gray }} />
                        )}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </motion.div> */}


        {/* Modal QR Code */}
        <Dialog open={isAddPointsOpen} onOpenChange={setIsAddPointsOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle style={{ color: colors.darkGray }}>
                Code QR Client
              </DialogTitle>
              <DialogDescription style={{ color: colors.gray }}>
                Scannez ce code pour identifier rapidement le client
              </DialogDescription>
            </DialogHeader>
            <div className="flex justify-center p-4 bg-white rounded-lg">
              {qrCodeValue && (
                <QRCodeComponent
                  value={qrCodeValue}
                  size={200}
                  style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                />
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddPointsOpen(false)}>
                Fermer
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
