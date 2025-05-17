/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Search, Edit, Trash2, ToggleLeft, ToggleRight, Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogAction, AlertDialogCancel } from '@/components/ui/alert-dialog'
import { Store, LoyaltyProgram, LoyaltyProgramUpdateDTO, LoyaltyProgramCreateDTO, DeleteResponse, User } from '@/types/types.interface'
import { ProgramForm } from '@/components/fidelite/client-component'
import { getUserStores, useStores, useStoreById, useCreateStore, useUpdateStore, useDeleteStore, useAdminStores } from '@/services/getStore'
import axios from 'axios'
import { API_URL, axiosConfig } from '@/lib/axios-config'
import Loader from '@/components/loader/loader'
import { toast } from 'sonner'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

// Hooks pour la gestion des programmes de fidélité
const useLoyaltyPrograms = (storeId?: string) => {
  return useQuery({
    queryKey: ['loyaltyPrograms', storeId],
    queryFn: async () => {
      const response = await axios.get(`${API_URL}/api/loyalty-programs/store/${storeId}`, axiosConfig())
      return response.data
    },
    enabled: !!storeId
  })
}

const useCreateLoyaltyProgram = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (programData: LoyaltyProgramCreateDTO) => {
      const response = await axios.post(`${API_URL}/api/loyalty-programs`, programData, axiosConfig())
      return response.data
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['loyaltyPrograms', variables.magasin_id] })
      toast.success('Programme créé avec succès')
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la création du programme')
    }
  })
}

const useUpdateLoyaltyProgram = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async ({ programId, data }: { programId: string, data: LoyaltyProgramUpdateDTO }) => {
      const response = await axios.put(`${API_URL}/api/loyalty-programs/${programId}`, data, axiosConfig())
      return response.data
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['loyaltyPrograms'] })
      toast.success('Programme mis à jour avec succès')
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la mise à jour du programme')
    }
  })
}

const useDeleteLoyaltyProgram = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (programId: string) => {
      const response = await axios.delete(`${API_URL}/api/loyalty-programs/${programId}`, axiosConfig())
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['loyaltyPrograms'] })
      toast.success('Programme supprimé avec succès')
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la suppression du programme')
    }
  })
}

// Fonction pour mettre à jour un programme
const updateLoyaltyProgram = async (
  programId: string, 
  updateData: LoyaltyProgramUpdateDTO 
): Promise<{
  message: string;
  loyaltyProgram: LoyaltyProgram;
}> => {
  try {
    const response = await axios.put(
      `${API_URL}/api/loyalty-programs/${programId}`,
      updateData, axiosConfig() )
    return response.data
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erreur lors de la mise à jour du programme')
  }
}

// Fonction pour créer un programme
const createLoyaltyProgram = async (programData: LoyaltyProgramCreateDTO) => {
  try {
    const response = await axios.post(`${API_URL}/api/loyalty-programs`, programData, axiosConfig())
    return response.data
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erreur lors de la création du programme')
  }
}
//delete program
const deleteLoyaltyProgram = async (programId: string): Promise<DeleteResponse> => {
  try {
    const response = await axios.delete(
      `${API_URL}/api/loyalty-programs/${programId}`,axiosConfig());
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erreur lors de la suppression du programme');
  }
};

// create store by admin
// Exemple d'utilisation pour créer un magasin
// import { storeApi, StoreCreateDTO } from '@/api/store.api';

// // Dans votre composant ou fonction
// const createNewStore = async () => {
//   try {
//     const newStoreData: StoreCreateDTO = {
//       nom: "Mon Magasin",
//       adresse: "123 Rue du Commerce",
//       code_postal: "75001",
//       ville: "Paris",
//       pays: "France",
//       telephone: "0123456789",
//       email: "contact@monmagasin.com",
//       logo: "https://example.com/logo.png",
//       admin_id: 1 // ID de l'administrateur
//     };

//     const createdStore = await storeApi.create(newStoreData);
//     console.log('Magasin créé avec succès:', createdStore);
    
//   } catch (error) {
//     if (error instanceof StoreApiError) {
//       // Gestion des erreurs spécifiques
//       console.error(`Erreur (${error.statusCode}):`, error.message);
//     } else {
//       console.error('Erreur inattendue:', error);
//     }
//   }
// };
//

export default function LoyaltyProgramDashboard() {
  const [store, setStore] = useState<Store | null>(null)
  const [program, setProgram] = useState<LoyaltyProgram | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [currentProgram, setCurrentProgram] = useState<LoyaltyProgram>({
    id: '',
    magasin_id: '',
    seuil_points: 0,
    montant_declenchement: 0,
    points_attribues: 0,
    date_debut: '',
    date_fin: undefined,
    description: '',
    actif: false,
    nom: '',
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  // État du formulaire
  const [formData, setFormData] = useState<LoyaltyProgramCreateDTO>({
    magasin_id: '0',
    seuil_points: 0,
    montant_declenchement: 0,
    points_attribues: 0,
    date_debut: new Date().toISOString(),
    date_fin: undefined,
    description: '',
    actif: true,
    nom: '',
  })

  // Responsive breakpoints
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768)
    }
    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])
  // effet pour récupérer les informations utilisateur========================================
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        // Récupérer le token JWT depuis le localStorage ou un cookie
        const token = localStorage.getItem("authToken"); // Ou utilisez un cookie si nécessaire

        if (!token) {
          throw new Error("Token non disponible");
        }

        // Effectuer la requête GET vers /api/auth/me
        const response = await axios.get(
          `${process.env.BACKEND_URL}/api/auth/me`,
          {
            headers: {
              Authorization: `Bearer ${token}`, // Ajouter le token dans les en-têtes
            },
          }
        );

        // Mettre à jour l'état avec les données utilisateur
        setUser(response.data.user);
        localStorage.setItem("userId", response.data.id)
        console.log("Informations utilisateur :", response.data.user);
      } catch (err) {
        console.error(
          "Erreur lors de la récupération des informations utilisateur:",
          err
        );
        if (typeof err === "object" && err !== null && "response" in err) {
          const errorWithResponse = err as {
            response?: { data?: { message?: string } };
          };
          setError(
            errorWithResponse.response?.data?.message || "Erreur inconnue"
          );
        } else {
          setError("Erreur inconnue");
        }
      }
    };
  
    fetchUser();
  }, []);
  useEffect(() => {
    const fetchStores = async () => {
      try {
        if (!user?.id) return;
        const data = await getUserStores(user.id.toString())
        if (data.length > 0) {
          const storeData = data[0]
          console.log("Programme de fidelite:", storeData.loyaltyProgram)
          setStore(storeData)
          setProgram(storeData.loyaltyProgram)
          setFormData(prev => ({
            ...prev,
            magasin_id: storeData.id.toString()
          }))
        }
      } catch (err) {
        setError('Erreur lors du chargement des magasins')
      } finally {
        setLoading(false)
      }
    }
    fetchStores()
  },[user])

  // Gestion de la création
  const handleCreate = async () => {
    if (!store?.id){
      console.log("Aucun magasin trouvé")
      toast.error("Aucun magasin trouvé. Veuillez créer un magasin d'abord.")
      return
    }

    try {
      const programData: LoyaltyProgramCreateDTO = {
        ...formData,
        magasin_id: store.id.toString(),
        // date_debut: new Date().toISOString(),
        //actif: true
      }

      const createdProgram = await createLoyaltyProgram(programData)
      
      setIsCreateDialogOpen(false)
      // setProgram(response.loyaltyProgram)
      setProgram(createdProgram)
      setFormData({
        magasin_id: store.id.toString(),
        seuil_points: 0,
        montant_declenchement: 0,
        points_attribues: 0,
        date_debut: new Date().toISOString(),
        date_fin: undefined,
        description: '',
        actif: true,
        nom: '',
      })
    } catch (error: any) {
      console.error('Erreur:', error.message)
    }
  }

  // Gestion de la mise à jour
  useEffect(()=>{
    if(program!=null){
      setCurrentProgram(program)
    }
  },[program])

const handleUpdate = async () => {
  if (!currentProgram || !currentProgram.id) {
  console.error("Aucun programme sélectionné pour la mise à jour");
  return;
}



  try {
    const updateData: LoyaltyProgramUpdateDTO = {
      nom: formData.nom,
      description: formData.description,
      montant_declenchement: formData.montant_declenchement,
      points_attribues: formData.points_attribues,
      seuil_points: formData.seuil_points,
      actif: formData.actif,
      ...(formData.date_fin && { date_fin: formData.date_fin })
    };

    // const response = await updateLoyaltyProgram(program.id, updateData);
    const response = await updateLoyaltyProgram(currentProgram.id, updateData);
    // Mise à jour de l'état avec le programme modifié
    setProgram(response.loyaltyProgram);
    setIsEditDialogOpen(false);
    
    console.log('Programme mis à jour avec succès:', response.message);
  } catch (error: any) {
    console.error('Erreur lors de la mise à jour:', error.message);
  }
};

  if (loading) return <Loader message='Chargement des programmes...'  />
  if (error) return <div className="p-4 text-red-500">{error}</div>

  // Handle delete program
  const handleDelete = async (programId: string) => {
    try {
      await deleteLoyaltyProgram(programId);
      setProgram(null); // Remove the program from the state
      console.log('Programme supprimé avec succès');
    } catch (error: any) {
      console.error('Erreur lors de la suppression du programme:', error.message);
    }
  };
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4 sm:py-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900">Programme de Fidélité</h1>
            <p className="text-sm sm:text-base text-gray-600">Gérez les programmes de fidélité de votre magasin</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            <Button variant="outline" className="flex items-center gap-2 w-full sm:w-auto">
              <Download className="h-4 w-4" />
              <span className="sr-only sm:not-sr-only">Exporter</span>
            </Button>
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button className="flex items-center gap-2 w-full sm:w-auto">
                  <Plus className="h-4 w-4" />
                  <span className="sr-only sm:not-sr-only">Nouveau Programme</span>
                </Button>
              </DialogTrigger>
              <DialogContent className="w-full max-w-[95vw] sm:max-w-[600px]">
                <DialogHeader>
                  <DialogTitle>Créer un nouveau programme</DialogTitle>
                  <DialogDescription>
                    Remplissez les détails de votre nouveau programme de fidélité.
                  </DialogDescription>
                </DialogHeader>
                <ProgramForm 
                  formData={formData} 
                  handleChange={(e) => {
                    const { name, value } = e.target
                    setFormData(prev => ({
                      ...prev,
                      [name]: ['seuil_points', 'montant_declenchement', 'points_attribues'].includes(name) 
                        ? Number(value) 
                        : value
                    }))
                  }} 
                  setFormData={setFormData} 
                />
                <DialogFooter className="flex flex-col sm:flex-row gap-2">
                  <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)} className="w-full sm:w-auto">
                    Annuler
                  </Button>
                  <Button onClick={handleCreate} className="w-full sm:w-auto">
                    Créer
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        {/* Store Info Card */}
        {store && (
          <Card className="mb-6 sm:mb-8">
            <CardHeader className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4">
              <CardTitle>Informations du Magasin</CardTitle>
              <Button variant="outline" size="sm" onClick={() => router.push('/admin/store-settings')}>
                Modifier
              </Button>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                <div className="flex items-center gap-4">
                  <img
                    src={store.logo || '/default-logo.png'}
                    alt={`Logo ${store.nom}`}
                    className="h-12 w-12 sm:h-16 sm:w-16 rounded-md object-cover"
                  />
                  <div>
                    <h3 className="text-base sm:text-lg font-medium">{store.nom}</h3>
                    <p className="text-xs sm:text-sm text-gray-500">
                      {store.adresse}, {store.code_postal} {store.ville}
                    </p>
                  </div>
                </div>
                <div className="space-y-1 sm:space-y-2">
                  <p className="text-xs sm:text-sm">
                    <span className="font-medium">Email:</span> {store.email}
                  </p>
                  <p className="text-xs sm:text-sm">
                    <span className="font-medium">Téléphone:</span> {store.telephone}
                  </p>
                  <span className="text-xs sm:text-sm">
                    <span className="font-medium">Statut:</span>
                    <Badge variant={store.actif ? 'default' : 'secondary'} className="ml-2">
                      {store.actif ? 'Actif' : 'Inactif'}
                    </Badge>
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Programs Section */}
        <Card>
          <CardHeader className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4">
            <CardTitle>Programmes de Fidélité</CardTitle>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Rechercher..."
                className="pl-10 w-full"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table className="min-w-full">
                <TableHeader>
                  <TableRow>
                    {!isMobile && (
                      <>
                        <TableHead>Nom</TableHead>
                        <TableHead>Montant</TableHead>
                        <TableHead>Points</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Début</TableHead>
                        <TableHead>Fin</TableHead>
                        <TableHead>Statut</TableHead>
                        <TableHead>Actions</TableHead>
                      </>
                    )}
                    {isMobile && (
                      <TableHead colSpan={2}>Programme</TableHead>
                    )}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {program ? (
                    <TableRow key={program.id}>
                      {!isMobile && (
                        <>
                          <TableCell className="font-medium">{program.nom}</TableCell>
                          <TableCell>{program.montant_declenchement}€</TableCell>
                          <TableCell>{program.points_attribues}</TableCell>
                          <TableCell className="max-w-xs truncate">
                            {program.description || '-'}
                          </TableCell>
                          <TableCell>
                            {new Date(program.date_debut).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            {program.date_fin ? new Date(program.date_fin).toLocaleDateString() : 'Indéfinie'}
                          </TableCell>
                          <TableCell>
                            <Badge variant={program.actif ? 'default' : 'secondary'}>
                              {program.actif ? 'Actif' : 'Inactif'}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  const newStatus = !program.actif
                                  handleUpdate()
                                }}
                              >
                                {program.actif ? (
                                  <ToggleRight className="h-5 w-5 text-green-500" />
                                ) : (
                                  <ToggleLeft className="h-5 w-5 text-gray-400" />
                                )}
                              </Button>
                              <Dialog
                                open={isEditDialogOpen}
                                onOpenChange={(open) => {
                                  if (open && program) {
                                    setCurrentProgram(program)
                                    setFormData({
                                      magasin_id: currentProgram?.magasin_id,
                                      nom: program.nom || '',
                                      description: program.description || '',
                                      montant_declenchement: program.montant_declenchement,
                                      points_attribues: program.points_attribues,
                                      seuil_points: program.seuil_points,
                                      date_debut: program.date_debut,
                                      date_fin: program.date_fin,
                                      actif: program.actif
                                    })
                                  }
                                  setIsEditDialogOpen(open)
                                }}
                              >
                                <DialogTrigger asChild>
                                  <Button variant="ghost" size="sm">
                                    <Edit className="h-4 w-4" />
                                  </Button>
                                </DialogTrigger>
                                <DialogContent className="w-full max-w-[95vw] sm:max-w-[600px]">
                                  <DialogHeader>
                                    <DialogTitle>Modifier le programme</DialogTitle>
                                    <DialogDescription>
                                      Modifiez les détails de votre programme de fidélité.
                                    </DialogDescription>
                                  </DialogHeader>
                                  <ProgramForm 
                                    formData={formData} 
                                    handleChange={(e) => {
                                      const { name, value } = e.target
                                      setFormData(prev => ({
                                        ...prev,
                                        [name]: ['seuil_points', 'montant_declenchement', 'points_attribues'].includes(name) 
                                          ? Number(value) 
                                          : value
                                      }))
                                    }} 
                                    setFormData={setFormData} 
                                  />
                                  <DialogFooter className="flex flex-col sm:flex-row gap-2">
                                    <Button variant="outline" onClick={() => setIsEditDialogOpen(false)} className="w-full sm:w-auto">
                                      Annuler
                                    </Button>
                                    <Button onClick={handleUpdate} className="w-full sm:w-auto">
                                      Enregistrer
                                    </Button>
                                  </DialogFooter>
                                </DialogContent>
                              </Dialog>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-600">
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Êtes-vous sûr ?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Cette action supprimera définitivement le programme "{program.nom}".
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Annuler</AlertDialogCancel>
                                    <AlertDialogAction 
                                      className="bg-red-600 hover:bg-red-700"
                                      onClick={() =>handleDelete(program.id)}
                                    >
                                      Supprimer
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </div>
                          </TableCell>
                        </>
                      )}
                      {isMobile && (
                        <TableCell colSpan={2}>
                          <div className="flex flex-col gap-2">
                            <div className="font-medium">{program.nom}</div>
                            <div className="text-sm text-gray-500">
                              {program.montant_declenchement}€ → {program.points_attribues} pts
                            </div>
                            <div className="flex justify-between items-center">
                              <Badge variant={program.actif ? 'default' : 'secondary'}>
                                {program.actif ? 'Actif' : 'Inactif'}
                              </Badge>
                              <div className="flex gap-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => {
                                    const newStatus = !program.actif
                                    handleUpdate()
                                  }}
                                >
                                  {program.actif ? (
                                    <ToggleRight className="h-5 w-5 text-green-500" />
                                  ) : (
                                    <ToggleLeft className="h-5 w-5 text-gray-400" />
                                  )}
                                </Button>
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  onClick={() => {
                                    setCurrentProgram(program)
                                    setFormData({
                                      magasin_id: currentProgram?.magasin_id,
                                      nom: program.nom || '',
                                      description: program.description || '',
                                      montant_declenchement: program.montant_declenchement,
                                      points_attribues: program.points_attribues,
                                      seuil_points: program.seuil_points,
                                      date_debut: program.date_debut,
                                      date_fin: program.date_fin,
                                      actif: program.actif
                                    })
                                    setIsEditDialogOpen(true)
                                  }}
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                                <Button variant="ghost" size="sm" className="text-red-500">
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        </TableCell>
                      )}
                    </TableRow>
                  ) : (
                    <TableRow>
                      <TableCell colSpan={isMobile ? 2 : 8} className="text-center py-8 text-gray-500">
                        Aucun programme trouvé
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
          <CardFooter className="flex justify-between">
            <div className="text-sm text-gray-500">
              {program ? 1 : 0} programme(s) affiché(s)
            </div>
          </CardFooter>
        </Card>
      </main>
    </div>
  )
}