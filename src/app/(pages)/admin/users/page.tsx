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
  User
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
  const [isAddPointsOpen, setIsAddPointsOpen] = useState(false)
  const [pointsToAdd, setPointsToAdd] = useState(0)
  const [qrCodeValue, setQrCodeValue] = useState('')
  const [nbreTrans, setNbreTrans] = useState<number | null>(null);
  const [points, setPoints] = useState<number | null>(null);
  const [pointsMap, setPointsMap] = useState<Record<number, number>>({});

  const { data: usersResponse, isLoading } = useAllUsers()
  const users = (usersResponse || []) as UserType[]

  const { data: selectedUser } = useUserById(selectedUserId ?? undefined) as { data: UserType | null }
  const { data: userPoints } = useUserPoints(selectedUserId ?? undefined)
  const { data: transactionCount } = useUserTransactionCount(selectedUserId ?? undefined)
  const { data: transactionHistory } = useTransactionHistory(selectedUserId ?? null)

  // Mutations
  const updateUserMutation = useUpdateUserInfo()
  const filteredUsers = (Array.isArray(users) ? users : []).filter((user: any) => {
    if (!user || user.type_utilisateur !== "CLIENT") return false;
    return `${user.prenom} ${user.nom}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.telephone?.toLowerCase().includes(searchTerm.toLowerCase());
  });

  // Modify the loadPoints function
  const loadPoints = async (userIds: number[]) => {
    if (!isClient) return

    const newPointsMap: Record<number, number> = {}
    // await Promise.all(
    //   userIds.map(async (id) => {
    //     try {
    //       const response = await axios.get(
    //         `${API_URL}/api/users/${id}/points`, axiosConfig()
    //       )
    //       newPointsMap[id] = response.data.totalPoints
    //     } catch (error) {
    //       console.error(`Erreur lors de la récupération des points pour l'utilisateur ${id}:`, error)
    //       newPointsMap[id] = 0
    //     }
    //   })
    // )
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
        router.push("/dashboard");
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
        `${process.env.BACKEND_URL}/api/users/${selectedUserId}/number_transactions`,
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
        return { ...user, points };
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


  // // Utiliser React Query pour gérer les points des clients avec une meilleure gestion du cache
  // const { data: usersWithPoints } = useQuery({
  //   queryKey: ['usersPoints', JSON.stringify(filteredUsers)], // Stringify pour éviter les références changeantes
  //   queryFn: async () => {
  //     if (!filteredUsers?.length) return [];
  //     const usersWithTheirPoints = await Promise.all(
  //       filteredUsers.map(async (user) => {
  //         const points = await fetchPoints(user.id);
  //         return { ...user, points };
  //       })
  //     );
  //     return usersWithTheirPoints;
  //   },
  //   enabled: !!filteredUsers?.length,
  //   staleTime: 30000,
  //   gcTime: 300000,
  //   refetchOnWindowFocus: false,
  //   refetchOnMount: false,
  //   refetchInterval: false // Désactive le refetch automatique
  // });

  return (
    <div className="min-h-screen bg-gray-50 p-2 sm:p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-4 sm:space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">Gestion des Clients</h1>
            <p className="text-sm sm:text-base text-muted-foreground">Gérez les clients et leurs points de fidélité</p>
          </div>
          <div className="w-full sm:w-auto">
            <Button variant="outline" className="w-full sm:w-auto">
              <Download className="mr-2 h-4 w-4" />
              Exporter
            </Button>
          </div>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="clients" className="w-full">
          <TabsList className="w-full sm:w-auto flex">
            <TabsTrigger value="clients" className="flex-1 sm:flex-none items-center gap-2">
              <User className="h-4 w-4" />
              <span className="hidden sm:inline">Clients</span>
            </TabsTrigger>
            <TabsTrigger value="statistics" className="flex-1 sm:flex-none items-center gap-2">
              <BarChart2 className="h-4 w-4" />
              <span className="hidden sm:inline">Statistiques</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="clients">
            <Card>
              <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                {/* <div className="w-full sm:max-w-md">
                  {/* <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /> */}
                  {/* <Input
                    placeholder="Rechercher un client..."
                    className="pl-10 w-full"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div> */} 
                <div className="w-full sm:w-auto">
                  <Select>
                    <SelectTrigger className="w-full sm:w-[180px]">
                      <Filter className="mr-2 h-4 w-4" />
                      <SelectValue placeholder="Filtrer" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tous</SelectItem>
                      <SelectItem value="active">Actifs</SelectItem>
                      <SelectItem value="inactive">Inactifs</SelectItem>
                      <SelectItem value="highPoints">Haut points</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Client</TableHead>
                      <TableHead className="hidden md:table-cell">Email</TableHead>
                      <TableHead className="hidden lg:table-cell">Téléphone</TableHead>
                      <TableHead>Points</TableHead>
                      <TableHead className="hidden sm:table-cell">Statut</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {usersWithPoints?.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell>
                          <div className="flex items-center gap-2 sm:gap-3">
                            <Avatar className="h-8 w-8 sm:h-10 sm:w-10">
                              <AvatarImage src={user.photo_profil} />
                              <AvatarFallback>
                                {user.prenom.charAt(0)}{user.nom.charAt(0)}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium text-sm sm:text-base">{user.prenom} {user.nom}</p>
                              <p className="text-xs sm:text-sm text-muted-foreground hidden sm:block">
                                Membre depuis {new Date(user.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="hidden md:table-cell">{user.email}</TableCell>
                        <TableCell className="hidden lg:table-cell">{user.telephone || '-'}</TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="text-xs sm:text-sm">
                            {user.points || 0} pts
                          </Badge>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">
                          <Badge variant={user.actif ? 'default' : 'secondary'}>
                            {user.actif ? 'Actif' : 'Inactif'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1 sm:gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => toggleUserStatus(user.id)}
                              className="p-1 sm:p-2"
                            >
                              {user.actif ? (
                                <ToggleRight className="h-4 w-4 text-green-500" />
                              ) : (
                                <ToggleLeft className="h-4 w-4 text-gray-400" />
                              )}
                            </Button>
                            {/* <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => generateUserQR(user.id)}
                              className="p-1 sm:p-2"
                            >
                              <QrCode className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => router.push(`/admin/clients/${user.id}`)}
                              className="p-1 sm:p-2"
                            >
                              <Edit className="h-4 w-4" />
                            </Button> */}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
              <CardFooter className="flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="text-sm text-muted-foreground">
                  {usersWithPoints?.length} client(s) trouvé(s)
                </div>
                {/* Pagination pourrait être ajoutée ici */}
              </CardFooter>
            </Card>
          </TabsContent>

          <TabsContent value="statistics">
            <Card>
              <CardHeader>
                <CardTitle>Statistiques des Clients</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm font-medium">Clients Actifs</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl sm:text-3xl font-bold">
                        {users.filter(u => u.actif).length}
                      </div>
                      <p className="text-xs sm:text-sm text-muted-foreground mt-2">
                        +12% par rapport au mois dernier
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm font-medium">Points Moyens</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl sm:text-3xl font-bold">
                        {Math.round(users.reduce((acc, user) => acc + (user.points?.total || 0), 0) / users.length) || 0}
                      </div>
                      <p className="text-xs sm:text-sm text-muted-foreground mt-2">
                        +8% par rapport au mois dernier
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm font-medium">Nouveaux Clients</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl sm:text-3xl font-bold">
                        {users.filter(u => 
                          new Date(u.createdAt) > new Date(Date.now() - 30*24*60*60*1000)
                        ).length}
                      </div>
                      <p className="text-xs sm:text-sm text-muted-foreground mt-2">
                        Ce mois-ci
                      </p>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Add Points Dialog */}
      <Dialog open={isAddPointsOpen} onOpenChange={setIsAddPointsOpen}>
        <DialogContent className="sm:max-w-[600px] w-[95%] mx-auto">
          <DialogHeader>
            <DialogTitle>Ajouter des Points</DialogTitle>
            <DialogDescription>
              Scannez le QR code du client ou ajoutez manuellement des points
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 sm:gap-6">
            <div className="flex flex-col items-center gap-4">
              {isClient && qrCodeValue && (
                <QRCodeComponent value={qrCodeValue} size={Math.min(200, window.innerWidth - 80)} className="p-4 bg-white rounded-lg border" />
              )}
              <p className="text-sm text-muted-foreground">
                ID: {selectedUserId}
              </p>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Points à ajouter</label>
              <Input
                type="number"
                value={pointsToAdd}
                onChange={(e) => setPointsToAdd(Number(e.target.value))}
                placeholder="Entrez le nombre de points"
              />
            </div>
            {selectedUser && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Total actuel:</span>
                  <span className="font-medium">{userPoints || 0} points</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Nouveau total:</span>
                  <span className="font-medium">{(userPoints || 0) + pointsToAdd} points</span>
                </div>
                <Progress 
                  value={Math.min(100, ((userPoints || 0) + pointsToAdd) / 10)} 
                  className="h-2 mt-2"
                />
              </div>
            )}
          </div>
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button variant="outline" onClick={() => setIsAddPointsOpen(false)} className="w-full sm:w-auto">
              Annuler
            </Button>
            <Button onClick={handleAddPoints} className="w-full sm:w-auto">Confirmer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* User Details Modal */}
      {selectedUserId && (
        <Dialog open={!!selectedUserId} onOpenChange={(open) => !open && setSelectedUserId(null)}>
          <DialogContent className="sm:max-w-[800px] w-[95%] mx-auto">
            <DialogHeader>
              <DialogTitle>Détails du Client</DialogTitle>
              <DialogDescription>
                Informations complètes et historique des activités
              </DialogDescription>
            </DialogHeader>
            {selectedUser && (
              <Tabs defaultValue="info" className="w-full">
                <TabsList className="w-full flex">
                  <TabsTrigger value="info" className="flex-1">Informations</TabsTrigger>
                  <TabsTrigger value="history" className="flex-1">Historique</TabsTrigger>
                  <TabsTrigger value="stats" className="flex-1">Statistiques</TabsTrigger>
                </TabsList>
                <TabsContent value="info">
                  <div className="grid gap-4 sm:gap-6">
                    <div className="flex flex-col sm:flex-row items-center gap-4">
                      <Avatar className="h-16 w-16">
                        <AvatarImage src={selectedUser.photo_profil} />
                        <AvatarFallback>
                          {selectedUser.prenom.charAt(0)}{selectedUser.nom.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="text-center sm:text-left">
                        <h3 className="text-xl font-bold">
                          {selectedUser.prenom} {selectedUser.nom}
                        </h3>
                        <p className="text-muted-foreground">{selectedUser.email}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <h4 className="text-sm font-medium text-muted-foreground">Téléphone</h4>
                        <p>{selectedUser.telephone || '-'}</p>
                      </div>
                      <div>
                        <h4 className="text-sm font-medium text-muted-foreground">Statut</h4>
                        <Badge variant={selectedUser.actif ? 'default' : 'secondary'}>
                          {selectedUser.actif ? 'Actif' : 'Inactif'}
                        </Badge>
                      </div>
                      <div>
                        <h4 className="text-sm font-medium text-muted-foreground">Date d'inscription</h4>
                        <p>{new Date(selectedUser.createdAt).toLocaleDateString()}</p>
                      </div>
                      <div>
                        <h4 className="text-sm font-medium text-muted-foreground">Dernière activité</h4>
                        <p>{new Date(selectedUser.updatedAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </div>
                </TabsContent>
                <TabsContent value="history">
                  <div className="space-y-4">
                    <h4 className="font-medium">Historique des transactions</h4>
                    {transactionHistory?.length ? (
                      <div className="border rounded-lg">
                        {transactionHistory.map((transaction) => (
                          <div key={transaction.id} className="p-4 border-b flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                            <div>
                              <p className="font-medium">{transaction.description}</p>
                              <p className="text-sm text-muted-foreground">
                                {new Date(transaction.date).toLocaleDateString()}
                              </p>
                            </div>
                            <Badge variant="outline">
                              {transaction.amount} pts
                            </Badge>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted-foreground text-center py-8">
                        Aucun historique disponible
                      </p>
                    )}
                  </div>
                </TabsContent>
                <TabsContent value="stats">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-sm font-medium">Points de fidélité</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl sm:text-3xl font-bold">
                          {userPoints || 0}
                        </div>
                        <p className="text-xs sm:text-sm text-muted-foreground mt-2">
                          +15% par rapport au mois dernier
                        </p>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-sm font-medium">Transactions</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl sm:text-3xl font-bold">
                          {transactionCount || 0}
                        </div>
                        <p className="text-xs sm:text-sm text-muted-foreground mt-2">
                          Fréquence: 2.5/mois
                        </p>
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>
              </Tabs>
            )}
            <DialogFooter className="flex-col sm:flex-row gap-2">
              <Button variant="outline" onClick={() => setSelectedUserId(null)} className="w-full sm:w-auto">
                Fermer
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}